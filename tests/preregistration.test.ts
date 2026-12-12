import test from "node:test";
import assert from "node:assert/strict";
import { aeaFirstPath, aeaRegistration, clinicalRegistration, compareRegistration, trialIds } from "../scripts/lib/preregistration.ts";
import { pubmedLinks } from "../scripts/lib/pubmed-trials.ts";

const nct = "NCT12345678", aea = "AEARCTR-0000789";
const report = (start: string, type = "ACTUAL") => JSON.stringify({ protocolSection: {
  identificationModule: { nctId: nct, briefTitle: "Reading study" },
  statusModule: { studyFirstSubmitDate: "2024-02-27", startDateStruct: { type, date: start },
    studyFirstPostDateStruct: { type: "ACTUAL", date: "2024-03-01" } },
  outcomesModule: { primaryOutcomes: [{ measure: "Reading score", timeFrame: "one month" }] },
} });

test("extracts registration IDs from notes and registry URLs without guessing from publication dates", () => {
  assert.deepEqual(trialIds({ notes: "nct12345678, NCT123456789, AEARCTR-0000789.", sources: [
    { type: "primary", url: "https://www.socialscienceregistry.org/trials/789", title: "Registry" },
    { type: "secondary", url: "https://socialscienceregistry.org.evil.example/trials/777", title: "Link" },
    { type: "primary", url: "https://socialscienceregistry.org/trials/88/history", title: "History" },
  ] }), [nct, aea, "AEARCTR-0000088"]);
  assert.deepEqual(trialIds({ notes: "ISRCTN12345678, 2025-01" }), []);
  assert.deepEqual(trialIds({ notes: "Source\nNCT12345678\tAEARCTR-0000789" }), [nct, aea]);
});

test("a submission may precede enrollment while public posting follows it", () => {
  const r = clinicalRegistration(nct, report("2024-02-29"));
  assert.equal(compareRegistration(r).submittedVsStart, "before");
  assert.equal(compareRegistration(r).publicVsStart, "after");
  assert.equal(compareRegistration(r).primary, "timing-not-established");
  assert.throws(() => clinicalRegistration("NCT87654321", report("2024-02-29")));
});

test("current outcomes cannot prove registration of that endpoint before enrollment", () => {
  const r = clinicalRegistration(nct, report("2024-03-02"));
  assert.equal(compareRegistration(r).publicVsStart, "before");
  assert.deepEqual(r.outcomes, ["Reading score (one month)"]);
  assert.equal(compareRegistration(r, null, r.outcomes[0]).primary, "history-needed");
  assert.equal(compareRegistration(r).outcomeTextChanged, null);
});

test("same-day, estimated, invalid and incomplete start dates cannot establish precedence", () => {
  assert.equal(compareRegistration(clinicalRegistration(nct, report("2024-03-01"))).publicVsStart, "same-day");
  for (const body of [report("2024-03-25", "ESTIMATED"), report("2024-03"), report("2024-02-30")]) {
    assert.equal(compareRegistration(clinicalRegistration(nct, body)).publicVsStart, "unknown");
  }
});

const field = (label: string, value: string) => `<div class='field-label'>${label}</div>\n<div class='field'>${value}</div>`;
const aeaPage = field("RCT ID", aea) + field("Initial registration date", "June 9, 2025") +
  field("First published", "June 10, 2025, 10:02 AM EDT") + field("Intervention Start Date", "2025-07-01") +
  field("Primary Outcomes (end points)", "Math &amp; reading");

test("AEA uses intervention dates and the original outcome, respecting conflicting dates and missing history", () => {
  const current = aeaRegistration(aea, aeaPage);
  assert.equal(current.submitted, "2025-06-09");
  assert.equal(current.firstPublic, "2025-06-10");
  assert.equal(compareRegistration(current).primary, "history-needed");
  const first = { ...current, originalOutcomes: ["Math"], originalStart: "2025-07-01" };
  assert.equal(compareRegistration(first, null, "Math").primary, "exact-text-before-start");
  assert.equal(compareRegistration(first, null, "MATH").primary, "text-differs");
  assert.equal(compareRegistration(first).outcomeTextChanged, true);
  assert.equal(compareRegistration({ ...first, outcomes: ["  Math\n"] }).outcomeTextChanged, false);
  assert.equal(compareRegistration(first, null, current.outcomes[0]).primary, "text-differs");
  assert.equal(compareRegistration(first, "2025-06").primary, "conflict");
  assert.equal(compareRegistration({ ...first, originalStart: "2025-07-09" }).primary, "conflict");
  assert.equal(compareRegistration({ ...first, originalOutcomes: [] }).primary, "missing-in-original");
  assert.throws(() => aeaRegistration("AEARCTR-0000001", aeaPage));
});

test("only the trial's own AEA version 1.0 can supply original outcomes", () => {
  const row = (ver: string, link: string) => `<td>\n${ver}\n</td><td><a href="${link}">View Full Trial</a></td>`;
  assert.equal(aeaFirstPath(789, row("2.0","/trials/789") + row("1.0","/trials/789/history/12")), "/trials/789/history/12");
  assert.equal(aeaFirstPath(789, row("1.0", "/trials/789")), "/trials/789");
  for (const link of ["/trials/700", "/trials/789/history/12/changes", "https://example.org/trials/789"]) {
    assert.throws(() => aeaFirstPath(789, row("1.0", link)));
  }
});

test("PubMed separates linked trial IDs from abstract mentions and ignores the bibliography", () => {
  const xml = `<PubmedArticleSet>
    <PubmedArticle><MedlineCitation Owner="NLM"><PMID Version="1">41</PMID><Article>
      <Abstract><AbstractText>NCT12345678 and NCT10000001</AbstractText></Abstract>
      <DataBank><DataBankName>ClinicalTrials.gov</DataBankName><AccessionNumber>NCT12345678</AccessionNumber></DataBank>
      <DataBank><DataBankName>Other</DataBankName><AccessionNumber>NCT10000002</AccessionNumber></DataBank>
    </Article></MedlineCitation>
    <PubmedData><ArticleIdList><ArticleId IdType="doi">10.1234/Main</ArticleId></ArticleIdList>
      <ReferenceList><Reference><ArticleIdList><ArticleId IdType="doi">10.1234/cited</ArticleId></ArticleIdList></Reference></ReferenceList>
    </PubmedData></PubmedArticle>
  </PubmedArticleSet>`;
  const links = pubmedLinks(xml, ["10.1234/main"], ["41"]);
  assert.deepEqual(links.map(l => [l.id, l.via]), [[nct, "accession"], ["NCT10000001", "abstract"]]);
  assert.equal(links[0].article, "https://pubmed.ncbi.nlm.nih.gov/41/");
  assert.deepEqual(pubmedLinks(xml, ["10.1234/cited"], ["41"]), []);
  assert.deepEqual(pubmedLinks(xml.replace('IdType="doi"', 'IdType="pii"'), ["10.1234/cited"], ["41"]), []);
  assert.throws(() => pubmedLinks(xml, ["10.1234/main"], ["41", "42"]));
  assert.throws(() => pubmedLinks("<ERROR>bounced</ERROR>", ["10.1234/main"], ["41"]));
});
