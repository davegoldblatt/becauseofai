// Read-only evidence about registration, separate from the publication gate.
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import { isValidCalendarDate, type Entry } from "../../src/schema.ts";
import { latestDay } from "../../src/lib/entries.ts";
import { htmlToText, UA } from "./source-text.ts";

export const trialId = /^(?:NCT\d{8}|AEARCTR-\d{7})$/;
export function trialIds(entry: Partial<Entry>): string[] {
  const { history, verification, held, drafted, ...e } = entry;
  // Scan the text itself. An escaped newline in JSON hides the next word boundary.
  const text = (v: unknown): string => typeof v === "string" ? v
    : v && typeof v === "object" ? Object.values(v).map(text).join("\n") : "";
  const ids = new Set(text(e).toUpperCase().match(/\b(?:NCT\d{8}|AEARCTR-\d{7})\b/g) ?? []);
  for (const s of e.sources ?? []) {
    const m = /^https?:\/\/(?:www\.)?socialscienceregistry\.org\/trials\/(\d{1,7})(?:[/?#]|$)/i.exec(s.url);
    if (m) ids.add("AEARCTR-" + m[1].padStart(7, "0"));
  }
  return [...ids];
}

const day = (s?: string) => s && s.length === 10 && isValidCalendarDate(s) ? s : null;
type Registration = {
  title: string; submitted: string | null; firstPublic: string | null;
  start: string | null; startBasis: "enrollment" | "intervention" | "estimated-or-unknown"; outcomes: string[];
  lastPublicUpdate?: string | null;
  originalOutcomes: string[] | null; originalStart?: string | null;
};
const dated = z.object({ date: z.string(), type: z.string().optional() });
const clinical = z.object({
  identificationModule: z.object({ nctId: z.string(), briefTitle: z.string() }),
  statusModule: z.object({
    studyFirstSubmitDate: z.string().optional(), studyFirstPostDateStruct: dated.optional(),
    startDateStruct: dated.optional(), lastUpdatePostDateStruct: dated.optional(),
  }),
  outcomesModule: z.object({ primaryOutcomes: z.array(z.object({
    measure: z.string().trim().min(1), timeFrame: z.string().optional(),
  })).optional() }).optional(),
});
export function clinicalRegistration(id: string, body: string): Registration {
  const { identificationModule: ident, statusModule: s, outcomesModule } = clinical.parse(JSON.parse(body).protocolSection);
  if (ident.nctId !== id) throw Error("ClinicalTrials.gov returned a different trial");
  const firstPublic = s.studyFirstPostDateStruct?.type === "ACTUAL" ? day(s.studyFirstPostDateStruct.date) : null;
  const outcomes = (outcomesModule?.primaryOutcomes ?? []).map(o => o.measure + (o.timeFrame ? ` (${o.timeFrame})` : ""));
  // The v2 record is mutable. Even two versions on the same day may differ.
  return { title: ident.briefTitle, submitted: day(s.studyFirstSubmitDate), firstPublic,
    start: s.startDateStruct?.date ?? null, startBasis: s.startDateStruct?.type === "ACTUAL" ? "enrollment" : "estimated-or-unknown",
    lastPublicUpdate: day(s.lastUpdatePostDateStruct?.date), outcomes, originalOutcomes: null };
}

function aeaDay(value: string) {
  const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})(?:,|$)/.exec(value);
  if (!m) return null;
  const month = "January February March April May June July August September October November December".split(" ").indexOf(m[1]) + 1;
  return day(`${m[3]}-${String(month).padStart(2,"0")}-${m[2].padStart(2,"0")}`);
}

export function aeaRegistration(id: string, html: string): Registration {
  const fields = new Map<string,string>();
  for (const [,label,value] of html.matchAll(/<div class=['"]field-label['"]>\s*([^<]+?)\s*<\/div>\s*<div class=['"]field['"]>([\s\S]*?)<\/div>/gi)) {
    fields.set(label.trim(), htmlToText(value));
  }
  if (fields.get("RCT ID") !== id) throw Error("AEA record missing or wrong RCT ID");
  const outcome = fields.get("Primary Outcomes (end points)");
  return { title: fields.get("Title") ?? id, submitted: aeaDay(fields.get("Initial registration date") ?? ""),
    firstPublic: aeaDay(fields.get("First published") ?? ""), start: day(fields.get("Intervention Start Date")),
    startBasis: "intervention", outcomes: outcome ? [outcome] : [], originalOutcomes: null };
}

// Only a version 1.0 link for this trial, never a link to a change log or another host.
export function aeaFirstPath(number: number, history: string) {
  const row = /<td>\s*1\.0\s*<\/td>\s*<td>\s*<a href=['"](\/trials\/\d+(?:\/history\/\d+)?)['"]/i.exec(history);
  const link = row?.[1];
  if (!link || link.split("/")[2] !== String(number)) throw Error("AEA version 1.0 not found");
  return link;
}

export function compareRegistration(r: Registration, end?: Entry["dates"]["achieved_end"], outcome?: string) {
  const start = r.startBasis === "estimated-or-unknown" ? null : day(r.start ?? undefined);
  const compare = (date: string | null) => !start || !date ? "unknown"
    : date === start ? "same-day" : date < start ? "before" : "after";
  // Even a genuine early registration may belong to a different experiment.
  const conflicts: string[] = [];
  if (start && end && start > latestDay(String(end)).toISOString().slice(0,10)) conflicts.push("trial starts after the entry's achieved end");
  if (r.originalStart !== undefined && r.originalStart !== start) conflicts.push("intervention start differs from version 1.0");
  if (r.firstPublic && r.submitted && r.firstPublic < r.submitted) conflicts.push("record published before submission");
  const original = r.originalOutcomes;
  const exact = (s: string) => s.replace(/\s+/g, " ").trim();
  const matches = outcome && original ? original.some(o => exact(o) === exact(outcome)) : null;
  const outcomeTextChanged = original ? original.length !== r.outcomes.length ||
    original.some((o, i) => exact(o) !== exact(r.outcomes[i])) : null;
  const primary = conflicts.length ? "conflict" : compare(r.firstPublic) !== "before" ? "timing-not-established"
    : !original ? "history-needed" : !original.length ? "missing-in-original"
    : matches === false ? "text-differs" : matches ? "exact-text-before-start" : "listed-before-start";
  return { submittedVsStart: compare(r.submitted), publicVsStart: compare(r.firstPublic), primary, outcomeTextChanged, conflicts };
}

export function evidenceReader() {
  const sources: { url: string; fetchedAt: string; sha256: string }[] = [];
  async function get(url: string, timeout = 15000) {
    const request = () => fetch(url, { headers: { "User-Agent": UA }, redirect: "error", signal: AbortSignal.timeout(timeout) });
    let res = await request();
    if ([502, 503, 504].includes(res.status)) {
      await res.body?.cancel();
      await delay(1500);
      res = await request();
    }
    if (!res.ok) throw Error(`HTTP ${res.status} from ${url}`);
    const raw = await res.text();
    sources.push({ url, fetchedAt: new Date().toISOString(), sha256: createHash("sha256").update(raw).digest("hex") });
    return raw;
  }
  return { sources, get };
}

export async function lookupTrial(id: string) {
  if (!trialId.test(id)) throw Error("unsupported registration ID");
  const { sources, get } = evidenceReader();
  if (id.startsWith("NCT")) {
    const raw = await get(`https://clinicaltrials.gov/api/v2/studies/${id}?format=json`);
    return { id, sources, history: `https://clinicaltrials.gov/study/${id}?tab=history`, ...clinicalRegistration(id, raw) };
  }
  const number = Number(id.slice(8));
  const host = "https://www.socialscienceregistry.org", path = `/trials/${number}`, history = host + path + "/history";
  const current = aeaRegistration(id, await get(host + path));
  let historyError: string | undefined;
  try {
    const first = aeaFirstPath(number, await get(history));
    const original = first === path ? current : aeaRegistration(id, await get(host + first));
    if (!original.firstPublic || original.firstPublic !== current.firstPublic) throw Error("inconsistent first publication dates");
    current.originalOutcomes = original.outcomes;
    current.originalStart = original.start;
  } catch (err) { historyError = (err as Error).message; }
  return { id, sources, history, historyError, ...current };
}
