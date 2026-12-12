// Read-only. Print evidence to stdout. Never run a model, change a grade or lift a hold.
import { parseArgs } from "node:util";
import { loadOrThrow } from "../src/lib/entries.ts";
import { compareRegistration, lookupTrial, trialId, trialIds } from "./lib/preregistration.ts";
import { findTrials, primaryDois } from "./lib/pubmed-trials.ts";

const { values: args } = parseArgs({ options: {
  pubmed: { type: "boolean" },
  entry: { type: "string" }, trial: { type: "string" }, outcome: { type: "string" }, "grade-splits": { type: "boolean" },
} });
if ([args.entry, args.trial, args["grade-splits"]].filter(v => v !== undefined).length !== 1 || args.entry === "" ||
    (args.trial !== undefined && (args.pubmed || !trialId.test(args.trial))) || (args.outcome !== undefined && (!args.outcome.trim() || !args.trial))) {
  console.error("usage: node scripts/preregistration.ts (--entry id[,id] | --grade-splits) [--pubmed] | --trial NCT12345678|AEARCTR-0000001 [--outcome 'exact text']");
  process.exit(1);
}
const selected = args.trial ? [] : (() => {
  const data = loadOrThrow();
  if (args["grade-splits"]) return data.held.filter(e => e.held?.reason === "grade-split");
  return args.entry!.split(",").map(id => {
    const e = data.all.find(e => e.id === id);
    if (!e) throw Error(`unknown entry: ${id}`);
    return e;
  });
})();
const output = [];
const cache = new Map<string, ReturnType<typeof lookupTrial>>();
const pubmed = args.pubmed ? await findTrials([...new Set(selected.filter(e => !trialIds(e).length).flatMap(primaryDois))]) : undefined;
if (pubmed?.errors.length) process.exitCode = 2;
for (const entry of args.trial ? [null] : selected) {
  const ids = entry ? trialIds(entry) : [args.trial!];
  const dois = pubmed && entry && !ids.length ? primaryDois(entry) : [];
  const links = pubmed?.links.filter(link => dois.includes(link.doi));
  if (links) ids.push(...new Set(links.map(l => l.id)));
  const failed = pubmed?.errors.some(e => e.batch.some(d => dois.includes(d)));
  const trials = [];
  for (const id of ids) {
    if (!cache.has(id)) cache.set(id, lookupTrial(id));
    try {
      const r = (await cache.get(id))!;
      if ("historyError" in r && r.historyError) process.exitCode = 2;
      trials.push({ ...r, ...compareRegistration(r, entry?.dates.achieved_end, args.outcome) });
    } catch (err) {
      trials.push({ id, error: (err as Error).message });
      process.exitCode = 2;
    }
  }
  const incomplete = trials.some(t => "error" in t || ("historyError" in t && t.historyError));
  const status = failed ? "pubmed-incomplete" : incomplete ? "registry-incomplete" : ids.length ? "candidates" : "no-supported-id";
  output.push({ entry: entry?.id, achievedEnd: entry?.dates.achieved_end, links, status, trials });
}
console.log(JSON.stringify({ readOnly: true, outcome: args.outcome,
  pubmed: pubmed && { sources: pubmed.sources, errors: pubmed.errors }, results: output }, null, 2));
