# Last research run — 2026-11-29

Window: 2025-11-29 to 2026-11-29. Inputs: `npm run validate` (113 held before this run), `.scout/candidates.json` (237 candidates over 2026-11-21 to 2026-11-29: 17 flagged randomized, 14 announcements, 0 alerts, 91 source errors, mostly Crossref 429s), the inbox, and the existing entries. I checked every receipt I wrote or touched against the reader's text with the gate's own `findQuote`.

## Added (0)
None of this week's candidates cleared the bar. The three I read in full or in part are under Rejected.

## Held list worked (7 entry files changed; no rank changed, no grade changed)
- **dublin** (held: unstated conflict): the full text is now readable through Europe PMC (PMC13778334). The entry now states one author's payments from Boston Scientific, Actelion, Bayer, Sanofi and Daiichi-Sankyo, and that no author declares ties to Aidoc. It names the tool (Aidoc, February 2023) and gives the counts behind the rates: 17 of 4,888 against 35 of 5,523, and segmental 4 against 23. The receipts now quote the Results sentence instead of the abstract's p-value, because the abstract gives P = .0389 and the Results give P = .04. The caveat now carries the 40 of 52 management changes.
- **albano** (contradicted p-value): the paper gives p = 0.42 in its Abstract and Results and p = 0.36 in its Discussion for the same recall comparison. I removed the p-value from the headline and effect fields and stated the discrepancy in the caveat. The recall counts are unchanged.
- **young-cade** (receipts not found): the Results sentence puts a dash right before "100 patients", so the matcher could not find the quote. Both receipts now quote the abstract's sentence instead.
- **Missing receipts, no value changed**: aitriage (impact), chatgpt4-vs-human-coach (impact), mit-campus (reach: building NW23), nyu-ml MAGE (headline: the six-month assessment).
- **catalyze-ai**: every receipt matches today. The 2026-11-23 failure was the reader being unavailable, not the quotes. I did not edit the file, so the gate needs a manual re-run (`node scripts/verify.ts --entry catalyze-ai-methinks-tele-stroke-transfer-decision-quasi-experimental-null`).
- **concern-ews**: I considered downgrading evidence from A after the RAND/Cedars-Sinai critique (medRxiv, 24 Nov), which raises ICU-bed spillover, EWS-driven exclusions and pre-trial unit imbalance. I kept A: the design still meets the rubric, and the entry already cites the critique in its caveat, sources and conflicts. The hold is the verifier's "could not grade".
- Most other holds are "verifier could not grade" on evidence or window. That outcome belongs to the gate, so I left those entries alone.

## Placed below strict, and what would raise them
- aitriage reads only an accepted-article abstract and has no study period. Its registry, NCT07074808 (2022-11 to 2025-11, 1,120 enrolled), does not match the 560-patient pilot, so the achieved dates stay empty. The full paper would settle the dates.
- mit-campus stays speculative: it is the institution's own announcement, with no baseline and no period.
- dublin could reach strict now that the full text is read, but the gate decides that.

## Rejected (reached humans · measured against something · AI made the difference · we know when)
- **AI assistant vs case manager for home BP monitoring** (Hypertension Research, 27 Nov): non-inferiority only against a post hoc margin, and the BP result is an interim analysis of 292 patients. It fails **AI made the difference**. The trial dates (August–December 2024 in the abstract, a 2025-09 start in the registry) also fail **we know when**. Inbox.
- **CAD EYE procedure-order secondary analysis** (Life, São Paulo): it reports no overall AI effect, so it fails **measured against something** for this question. The parent RCT goes to the inbox.
- **CONCERN-EWS critique**: a commentary on an existing entry, not a new benefit.
- BECA smartwatch loss-of-pulse, ECG amyloid prioritisation, LLM vignette comparisons, RoB-BERT and the other model-development or validation papers fail **reached humans**. The AEA registrations (AI search essays, Gemini causal reasoning, employer AI training) are protocols or lab experiments.
- Announcements fail **measured against something**: the EDITH trial launch (inbox), Lampsy funding, consumer surveys, and SAP and TIDAL news.

## Searched, empty
- Not-yet checks: **FireSat**: no documented detection with an agency response since launch. **Flood Hub**: no independent evaluation of flash-flood alerts. The Bihar 30% medical-cost study concerns river floods and is already in the inbox. **Every Cure**: an OpenEvidence partnership (17 Nov), but no patient outcome from a MATRIX match. **GB-0895** (NCT07276724, NCT07359846) and **rentosertib Phase III** (NCT07687459): still recruiting, with no results.
- **Waymo**: the hub still runs through June 2026 (271.3M miles), so there is no new quarter to add.
- Nulls: none of the candidates was a clean null that reached patients.

## Needs a human
- **catalyze-ai**: re-run the gate on it (see above).
- **dublin**: confirm that the readable full text and the stated conflict clear the hold when the gate re-runs.
- Carried over: the waymo-injury-crashes `achieved_start` receipt (neither the hub nor the September post gives a 2019 start), rosie (403), oman (no primary source), the link-hf2 16-vs-17 choice, the 19-universities "enrollments" wording, the Crossref alert on the jordan nursing entry, and the 15 published entries still lacking receipts.
