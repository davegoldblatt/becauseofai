# Last research run — 2026-12-14

Window: 2025-12-14 to 2026-12-14. Inputs: `npm run validate` (182 held before this run), `.scout/candidates.json` (214 candidates over 2026-12-06 to 2026-12-14: 21 flagged randomized, 15 announcements, 3 alerts, 74 source errors), the inbox, and the existing entries. Every receipt I wrote or touched was checked against the reader's text with the gate's own `findQuote`.

## Added (1)
- **yueyang-rag-llm-qa-diabetes-inpatient-education-fasting-glucose-rct** (Nursing Open; deep-verified). The inbox had it as abstract-only on 12-10 and 12-11, but the full text is now in Europe PMC. It is an assessor-blinded RCT of 123 inpatients with type 2 diabetes, enrolled June to July 2026. The WHO ICTRP record shows it was prospectively registered (2026-06-15, first enrolment 2026-06-17). Adding an LLM question-answering agent to nurse education lowered fasting glucose at discharge by 1.0 mmol/L (5.50 vs 6.52). Grades: A / isolated / in.
  - Argued in notes: it is single-centre, the arms sat on different sides of the ward, there was no attention control, and the ICTRP page the reader returned does not show the registered outcomes. If the verifier says B, the entry publishes at reasonable.

## Changed (13 entry files; no rank changed, no grade changed)
- **Missing receipts, no value changed**: ai-assisted-physiotherapy low back pain (impact), CADe colonoscopy before/after (impact), Mozambique prisons TB (impact), SGH ambient scribe (impact), LNER PANDAS (reach: the "225" is the InterCity 225 fleet name), and NTT Bonn (reach: "Rhine-Ruhr 1" is the site name).
- **t2coach**: the impact had no number for its receipt to support. It now gives the trial's own figure, HbA1c 0.61 points lower at 12 months.
- **chatgpt4 procrastination**: dropped the p-value receipt that the verifier called unsupported for impact.
- **Source contradicts itself.** In each case the field now says so, the more cautious or table-backed value is kept, and both figures are receipted:
  - **young-cade**: Table 3's adjusted IRR is 0.79 (0.57–1.11), while the text's "IRR = 1.0" matches the unadjusted means. The control ADR of 54.6% is 89/163 in Table 2; the abstract says 55.8%. It is still a null.
  - **madlad**: the author summary says 62.8%; the abstract, results and discussion say 62.5%.
  - **va-syd-siemens**: the body says 8%, the summary says "under 8%".
  - **Turku trauma simulation**: the team ratings 3, 3, 4, 5 give a median of 3.5, so the Results' "3.8" is their mean.
- **braingate QWERTY**: 22 wpm was one participant's peak (T18), and T17 peaked at 47 characters per minute. The headline had claimed it for both.

## Placed below strict, and what would raise them
- va-syd-siemens is a vendor case study with no dates, so it stays speculative. VA SYD's own annual figures would raise it.
- The physiotherapy null has only the abstract (reasonable). The JMIR full text would raise it.

## Rejected (reached humans · measured against something · AI made the difference · we know when)
- **Gen-AI vs group intervention, young adults' distress** (Psychiatry Research): the abstract only, with no numbers to receipt, and the result is mixed. Stays in the inbox.
- **PCAVISION** (Lancet Digital Health): HTTP 403, and it is a paired diagnostic study. Stays in the inbox.
- **RaDaR rare-disease LLM** fails **reached humans** (case records). **Huashan preop workflow** fails **AI made the difference**: the questionnaire is rule-based.
- The medRxiv model, simulation and target-trial papers fail **reached humans**. So do the AEA registrations (monsoon forecasts, democracy, investment), which are not yet run.
- The announcements (Korean isolation wards, hospital-beds roundup, COMMA accuracy, funding and opinion pieces) fail **measured against something**.

## Searched, empty
- **Not-yet checks**:
  - **FireSat**: its latest detection is Big Grass on 28 July, and no agency response is documented.
  - **Every Cure**: no patient outcome from a MATRIX match.
  - **Flood Hub**: the December WMO four-country pilot reports forecast skill, not alerts or evacuations.
  - **GB-0895** (SOLAIRIA-1 still recruiting) and **rentosertib Phase 3** (dosing only): no readout.
- **Waymo**: the hub is still at June 2026.
- **Nature Medicine author correction (GPT-4 physician performance)**: no entry cites it.
- **Nulls**: none new among this week's candidates beyond the scout's physiotherapy null.

## Needs a human
- **Stale window, columbia-star-birth and fortell-ai-hearing-aids**: still unresolved, and both now fall a month before the window. Re-grading to `pre` ends their legacy grandfathering, and Columbia's only primary source (the Lancet letter) is a 403, so it would be held. Please decide.
- About 150 held entries are `grade-split` with "verifier could not grade". The entry cannot fix that; it needs a gate re-run or a look at why the verifier abstains on evidence.
- Carried over:
  - catalyze-ai: quotes not found in source 0.
  - ml-psa: reach quote not found.
  - givedirectly-kogi: effect.absolute receipt 7.
  - link-hf2: 16 vs 17.
  - rosie: 403. oman: no primary source.
  - The 15 published legacy entries without full receipts.
