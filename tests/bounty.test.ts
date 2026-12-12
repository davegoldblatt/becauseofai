import test from "node:test";
import assert from "node:assert/strict";
import { parse, stringify } from "yaml";
import { contentSha256 } from "../src/lib/entry-text.ts";
import { assessBounty, isGateMerge } from "../scripts/lib/bounty.ts";
import type { VerificationRecord } from "../scripts/lib/record.ts";
import type { Records } from "../src/lib/entries.ts";
import type { DisputeVerdict, Verdict } from "../scripts/lib/verdict-schema.ts";

const url = "https://example.org/trial", date = "2026-12-01", path = "reading/2026-12-01-dispute-8.json";
const source = { index: 0, url, ok: true, method: "html", fetched_at: date, sha256: "a".repeat(64) };
const drafter = { vendor: "anthropic", model: "m", date } as const;
const verifier = { vendor: "openai", model: "v", date, via: "api", error: null, tokens: null, duration_ms: 1 } as const;

function snapshot(evidence: string) {
  const record = "reading/" + evidence + ".json";
  const grades = { evidence, attribution: "isolated", window: "pre" };
  const raw = stringify({
    id: "reading", section: "because", rank: 1, domain: "education", ai_type: "classic-ml", grades,
    headline: "Improved reading", impact: "Higher scores", summary: "Reading improved.", comparison: "Usual teaching",
    dates: { added: date, updated: date, published: date, achieved_start: 2020, achieved_end: null },
    sources: [{ title: "Study", url, type: "primary" }], conflicts: "None", history: [{ date, note: "Added." }],
    receipts: [{ field: "dates.achieved_start", source: 0, quote: "Started in 2020", locator: "Methods" }],
    verification: { drafter, verifier: { vendor: verifier.vendor, model: verifier.model, date, verdict: "pass" }, record },
  });
  const output = {
    grades, full_text: true, source_kind: "paper", source_findings: [{ source: 0, kind: "paper", full_text: true }],
    receipts: [{ field: "dates.achieved_start", status: "supported", note: "" }], attribution_rationale: "isolated",
    achieved_dates: { from: "methods", note: "", conflicting: false }, conflict: { in_source: false, stated_in_entry: false, note: "" },
    tests: { reached_people: true, measured_against: true, ai_counterfactual: true, dated: true, note: "" }, summary: "Supported.",
  };
  const gate: VerificationRecord = {
    version: 1, kind: "verification", entry: "reading", entry_sha256: contentSha256(raw), date, as_of: date, drafter,
    sources: [{ ...source }], quote_checks: [{ field: "dates.achieved_start", source: 0, quote: "Started in 2020", found: true, exact: true, status: "supported" }],
    verifier: { ...verifier, output }, adjudication: { result: "published", reason: null, detail: "Supported" },
  };
  const records: Records = { [record]: gate };
  return { raw, records };
}

function correction() {
  const before = snapshot("A"), after = snapshot("B");
  const output = { upheld: true, reasoning: "Observational", changes: [{ field: "grades.evidence", value: "B", source: 0, quote: "", locator: "Methods" }] };
  const dispute: VerificationRecord = {
    ...before.records["reading/A.json"], kind: "dispute", verifier: null, quote_checks: [],
    dispute: { issue: 8, title: "Grade", claim: "See the methods in " + url, outcome: "upheld",
      verdicts: [{ ...verifier, ...drafter, output }, { ...verifier, output: structuredClone(output) }] },
  };
  after.records[path] = dispute;
  return { before, after, dispute, preview: () => assessBounty(path, before, after) };
}

test("a gate merge must originate in the same repository, be merged to main and be opened by the bot", () => {
  const repo = { full_name: "davegoldblatt/becauseofai" };
  const pr = { merged: true, merge_commit_sha: "1".repeat(40), user: { login: "github-actions[bot]" },
    base: { repo, ref: "main" }, head: { repo, ref: "gate/example" } };
  assert.ok(isGateMerge(pr));
  assert.ok(!isGateMerge({ ...pr, merged: false }));
  assert.ok(!isGateMerge({ ...pr, head: { ...pr.head, repo: { full_name: "someone/fork" } } }));
  assert.ok(!isGateMerge({ ...pr, user: { login: "reader" } }));
  assert.ok(!isGateMerge({ ...pr, base: { ...pr.base, ref: "test" } }));
});

test("a reverified primary-source grade reversal yields one review key, with no award", () => {
  const { preview } = correction();
  const r = preview();
  assert.equal(r.status, "candidate");
  assert.equal(r.key, "davegoldblatt/becauseofai#8");
  assert.deepEqual(r.changes, [{ grade: "evidence", from: "A", to: "B", url, sha256: source.sha256 }]);
  assert.equal(preview().status, "candidate");
});

test("no candidate on a missing, split, mismatched, one-vendor or repeated decision", () => {
  for (const alter of [
    (r: VerificationRecord) => { r.dispute!.outcome = "split"; },
    (r: VerificationRecord) => { r.dispute!.verdicts[1].vendor = "anthropic"; },
    (r: VerificationRecord) => { r.dispute!.verdicts[0].output = null; },
    (r: VerificationRecord) => { r.entry_sha256 = "b".repeat(64); },
    (r: VerificationRecord) => { r.adjudication = { result: "held", reason: "disputed", detail: "Unresolved" }; },
  ]) {
    const c = correction();
    alter(c.dispute);
    assert.equal(c.preview().status, "ineligible");
  }
  const c = correction();
  c.before.records["reading/earlier-dispute-8.json"] = c.dispute;
  assert.equal(c.preview().status, "ineligible");
});

test("closed issues, unsupported links and stale evidence cannot substitute for a verified grade change", () => {
  const link = correction();
  link.dispute.dispute!.claim = "See " + url + "-unrelated";
  assert.equal(link.preview().status, "ineligible");
  const different = correction();
  different.dispute.sources = [{ ...source, sha256: "c".repeat(64) }];
  assert.equal(different.preview().status, "ineligible");
  const unchanged = correction();
  unchanged.after.raw = unchanged.before.raw;
  Object.assign(unchanged.after.records, unchanged.before.records);
  assert.equal(unchanged.preview().status, "ineligible");
  const unbound = correction();
  unbound.after.raw = unbound.after.raw.replace("Higher scores", "Other impact");
  assert.equal(unbound.preview().status, "ineligible");
  const held = correction();
  held.before.raw += "held:\n  reason: disputed\n  detail: Pending\n  since: 2026-12-01\n";
  assert.equal(held.preview().status, "ineligible");
});

test("both verdicts must agree on the grade and on a complete primary source", () => {
  const differentGrade = correction();
  (differentGrade.dispute.dispute!.verdicts[1].output as DisputeVerdict).changes[0].value = "C";
  assert.equal(differentGrade.preview().status, "ineligible");
  const differentSource = correction();
  (differentSource.dispute.dispute!.verdicts[1].output as DisputeVerdict).changes[0].source = -1;
  assert.equal(differentSource.preview().status, "ineligible");
  const partial = correction();
  partial.dispute.sources[0].partial = true;
  assert.equal(partial.preview().status, "ineligible");
  const truncated = correction();
  truncated.after.records["reading/B.json"].sources[0].truncated = true;
  assert.equal(truncated.preview().status, "ineligible");
  const news = correction();
  (news.after.records["reading/B.json"].verifier!.output as Verdict).source_findings[0].kind = "news";
  assert.equal(news.preview().status, "ineligible");
});

test("a reader's new link must be retained and independently checked in full", () => {
  const c = correction();
  const added = "https://example.org/replication";
  c.dispute.dispute!.claim = "See " + added;
  for (const v of c.dispute.dispute!.verdicts) (v.output as DisputeVerdict).changes[0].source = -1;
  assert.equal(c.preview().status, "ineligible");
  const e = parse(c.after.raw);
  e.sources.push({ title: "Replication", url: added, type: "primary" });
  c.after.raw = stringify(e);
  const gate = c.after.records["reading/B.json"];
  gate.entry_sha256 = contentSha256(c.after.raw);
  gate.sources.push({ ...source, index: 1, url: added, sha256: "d".repeat(64) });
  const output = gate.verifier!.output as Verdict;
  output.source_findings.push({ source: 1, kind: "paper", full_text: true });
  const result = c.preview();
  assert.equal(result.status, "candidate");
  assert.equal(result.changes[0].url, added);
  output.source_findings[1].full_text = false;
  assert.equal(c.preview().status, "ineligible");
});
