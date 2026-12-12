// PubMed is a lead, never a substitute for checking the registry itself.
import { setTimeout as delay } from "node:timers/promises";
import { extractDoi } from "./source-text.ts";
import { evidenceReader } from "./preregistration.ts";
import type { Entry } from "../../src/schema.ts";

export const primaryDois = (e: Entry) => [...new Set(e.sources.filter(s => s.type === "primary")
  .map(s => extractDoi(s.url)?.toLowerCase()).filter((d): d is string => !!d && /^10\.\d{4,9}\/[a-z0-9._():/-]{1,120}$/.test(d)))];

export function pubmedLinks(xml: string, requested: string[], expected: string[]) {
  if (!xml.includes("</PubmedArticleSet>") || /<ERROR\b/i.test(xml)) throw Error("Incomplete PubMed response");
  const links = [];
  const pending = new Set(expected);
  for (const [article] of xml.matchAll(/<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g)) {
    // ReferenceList also carries DOIs and PMIDs. Only the article's own IDs count.
    const ids = /<PubmedData>([\s\S]*?)<\/PubmedData>/.exec(article)?.[1].split(/<ReferenceList\b/)[0];
    const doi = /<ArticleId IdType="doi">([^<]+)<\/ArticleId>/.exec(ids ?? "")?.[1].toLowerCase();
    const pmid = /<MedlineCitation\b[^>]*>\s*<PMID\b[^>]*>(\d+)<\/PMID>/.exec(article)?.[1];
    if (!pmid || !pending.delete(pmid) || !doi || !requested.includes(doi)) continue;
    const accessions = new Set<string>();
    for (const [bank] of article.matchAll(/<DataBank>[\s\S]*?<\/DataBank>/g)) {
      if (!bank.includes("<DataBankName>ClinicalTrials.gov</DataBankName>")) continue;
      for (const [,id] of bank.matchAll(/<AccessionNumber>(NCT\d{8})<\/AccessionNumber>/g)) accessions.add(id);
    }
    const abstract = /<Abstract>([\s\S]*?)<\/Abstract>/.exec(article)?.[1] ?? "";
    const mentions = abstract.match(/\bNCT\d{8}\b/g) ?? [];
    for (const id of new Set([...accessions, ...mentions])) {
      links.push({ doi, id, article: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`, via: accessions.has(id) ? "accession" : "abstract" });
    }
  }
  if (pending.size) throw Error("PubMed omitted an article");
  return links;
}

export async function findTrials(dois: string[]) {
  const links: ReturnType<typeof pubmedLinks> = [];
  const reader = evidenceReader();
  const errors = [];
  async function get(method: string, params: Record<string,string>) {
    await delay(400); // E-utilities allows three requests per second without a key.
    const query = new URLSearchParams({ db: "pubmed", tool: "becauseofai", ...params });
    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/${method}.fcgi?${query}`;
    return reader.get(url, 25000);
  }
  for (let i = 0; i < dois.length; i += 12) {
    const batch = dois.slice(i, i + 12);
    try {
      const term = batch.map(d => `"${d}"[AID]`).join(" OR ");
      const result = JSON.parse(await get("esearch", { term, retmode: "json", retmax: "100" })).esearchresult;
      const ids: string[] = result.idlist;
      if (result.ERROR || ids.length !== Number(result.count) || !ids.every(s => /^\d+$/.test(s))) throw Error("Incomplete PubMed search");
      if (ids.length) links.push(...pubmedLinks(await get("efetch", { id: ids.join(","), retmode: "xml" }), batch, ids));
    } catch (err) { errors.push({ batch, error: (err as Error).message }); }
  }
  return { sources: reader.sources, errors, links };
}
