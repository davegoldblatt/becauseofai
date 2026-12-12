// Preview a merged correction using the public record alone. No payouts,
// account details, mutable ledger, model calls or requests to reader URLs.
import { execFileSync } from "node:child_process";
import { parseEntryFiles, type Records } from "../../src/lib/entries.ts";
import { contentSha256 } from "../../src/lib/entry-text.ts";
import { SITE } from "../../src/site.ts";
import { isPressWire } from "./adjudicate.ts";
import { RecordSchema, VerdictSchema } from "./record-schema.ts";
import { DisputeVerdictSchema } from "./verdict-schema.ts";

const repo = new URL(SITE.repo).pathname.slice(1);
type Snapshot = { raw: string; records: Records };
type Pull = {
  merged: boolean; merge_commit_sha: string; user: { login: string };
  base: { ref: string; repo: { full_name: string } };
  head: { ref: string; repo: { full_name: string } | null };
};
export function isGateMerge(pr: Pull) {
  return pr.merged && pr.base.ref === "main" && pr.base.repo.full_name === repo &&
    pr.head.repo?.full_name === repo && pr.head.ref.startsWith("gate/") &&
    pr.user.login === "github-actions[bot]" && /^[a-f0-9]{40}$/.test(pr.merge_commit_sha);
}

const decline = (reason: string) => ({ status: "ineligible" as const, reason });
export function assessBounty(disputePath: string, before: Snapshot, after: Snapshot) {
  const parsed = RecordSchema.safeParse(after.records[disputePath]);
  if (!parsed.success || parsed.data.kind !== "dispute" || !parsed.data.dispute || before.records[disputePath])
    return decline("No new, valid dispute record.");
  const record = parsed.data, d = parsed.data.dispute, id = record.entry;
  if (!disputePath.startsWith(id + "/") || !disputePath.endsWith(`-dispute-${d.issue}.json`) || d.issue < 1 ||
      d.outcome !== "upheld" || record.adjudication.result !== "published")
    return decline("The dispute was not upheld and published for this entry.");
  if (Object.values(before.records).some(r => r.dispute?.issue === d.issue && r.dispute.outcome === "upheld"))
    return decline("An earlier record already upheld this issue.");
  const published = (s: Snapshot) => parseEntryFiles({ [id + ".yaml"]: s.raw }, { records: s.records })
    .publishable.find(e => e.id === id);
  const old = published(before), now = published(after);
  if (!old || !now?.verification || record.entry_sha256 !== contentSha256(before.raw))
    return decline("The dispute must bind to a published entry and its correction must pass the gate.");
  const gate = after.records[now.verification.record];
  if (before.records[now.verification.record] || gate.date !== record.date)
    return decline("A fresh verification must accompany the dispute.");
  const verdict = VerdictSchema.safeParse(gate.verifier?.output);
  if (!verdict.success) return decline("Missing source findings from the new verification.");
  const verified = verdict.data;
  const votes = d.verdicts.map(v => DisputeVerdictSchema.safeParse(v.output));
  if (votes.length !== 2 || new Set(d.verdicts.map(v => v.vendor)).size !== 2 ||
      d.verdicts.some(v => v.error !== null) || !votes.every(v => v.success && v.data.upheld))
    return decline("Two distinct vendors must uphold the dispute.");
  const links = [...d.claim.matchAll(/https?:\/\/[^\s)>\]]+/g)].map(m => m[0].replace(/[.,;]+$/, ""));
  const reader = links.find(url => !old.sources.some(s => s.url.replace(/\/+$/, "") === url.replace(/\/+$/, "")));
  const changes = [];
  for (const grade of ["evidence", "attribution", "window"] as const) {
    const from = old.grades[grade], to = now.grades[grade];
    if (!from || !to || from === to || verified.grades[grade] !== to) continue;
    const agreed = votes.map(v => v.success ? v.data.changes.filter(c => c.field === "grades." + grade) : []);
    if (agreed.some(cs => cs.length !== 1 || cs[0].value !== to)) continue;
    const index = agreed[0][0].source;
    if (index !== agreed[1][0].source || index < -1) continue;
    // -1 denotes a reader's new source. It must survive as a primary source
    // in the merged entry and have been fetched again by the gate.
    const url = index === -1 ? reader : old.sources[index]?.url;
    if (!url || !links.includes(url) || isPressWire(url)) continue;
    const source = now.sources.findIndex(s => s.url === url && s.type === "primary" && !s.announcement);
    const fetched = gate.sources.find(s => s.index === source && s.url === url);
    if (!fetched?.ok || fetched.partial || fetched.truncated || !/^[a-f0-9]{64}$/.test(fetched.sha256 ?? "")) continue;
    if (index >= 0 && !record.sources.some(s => s.index === index && s.url === url && s.ok &&
        !s.partial && !s.truncated && s.sha256 === fetched.sha256)) continue;
    const finding = verified.source_findings?.find(s => s.source === source);
    if (!finding?.full_text || ["news", "press-release", "other"].includes(finding.kind)) continue;
    changes.push({ grade, from, to, url, sha256: fetched.sha256 });
  }
  if (!changes.length) return decline("No agreed grade reversal supported by a linked, verified primary source.");
  return { status: "candidate" as const, key: `${repo}#${d.issue}`, entry: id, issue: d.issue, changes,
    dispute: disputePath, verification: now.verification.record };
}

export function previewBounty(prNumber: number) {
  const pr: Pull = JSON.parse(execFileSync("gh", ["api", "--hostname", "github.com", "--method", "GET",
    `repos/${repo}/pulls/${prNumber}`], { encoding: "utf8", stdio: "pipe" }));
  if (!isGateMerge(pr)) return decline("Expected a merged gate pull request from this repository into main.");
  const sha = pr.merge_commit_sha;
  const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", stdio: "pipe", maxBuffer: 10_000_000 });
  git("merge-base", "--is-ancestor", sha, "origin/main");
  const files = git("diff", "--diff-filter=A", "--name-only", sha + "^1", sha, "--", "data/verifications")
    .split("\n").filter(f => /^data\/verifications\/[a-z0-9-]+\/[\d-]+-dispute-\d+\.json$/.test(f));
  if (files.length !== 1) return decline("Expected one new dispute record in the merge.");
  const path = files[0].slice("data/verifications/".length);
  const id = path.split("/")[0];
  function snapshot(ref: string): Snapshot {
    const raw = git("show", `${ref}:data/entries/${id}.yaml`);
    const records: Records = {};
    for (const file of git("ls-tree", "-r", "--name-only", ref, "--", `data/verifications/${id}/`).split("\n")) {
      if (file.endsWith(".json")) records[file.slice("data/verifications/".length)] = JSON.parse(git("show", ref + ":" + file));
    }
    return { raw, records };
  }
  return { merge: sha, ...assessBounty(path, snapshot(sha + "^1"), snapshot(sha)) };
}
