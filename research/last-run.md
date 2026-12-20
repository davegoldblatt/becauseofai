# Last research run — 2026-12-20

Window: 2025-12-20 to 2026-12-20. Inputs:
- `npm run validate`: 215 held before this run.
- `.scout/candidates.json`: 258 candidates over 2026-12-12 to 2026-12-20 (32 flagged randomized, 16 announcements, 3 alerts, 173 source errors).
- The inbox and the existing entries.

I checked every receipt I wrote against the reader's text with the gate's own `findQuote`.

## Added (0)
Nothing new cleared the bar. The strongest new candidate, the Finnish nurse AI-scribe crossover, had already been drafted by the 12-19 scout, so I fixed that entry instead (below).

## Changed (11 entry files; no rank changed)
- **waymo-injury-crashes** (deep-verified). The hub now runs through September 2026: 84% fewer injury crashes (1,080 fewer), 95% fewer serious-or-worse (71 fewer), 0.63 vs 4.00 per million miles, over 339.1M rider-only miles. Before, it was 82% and 841 over 271M. The Q3 increment is about 239 avoided injury crashes over about 68M miles. All receipts were replaced. Grades are unchanged (C / isolated / ongoing).
- **ai-scribe-nurse … finland** (deep-verified; held, no headline receipt). Changes:
  - Headline receipted; it now gives 0.77 overall and 1.60 by phone vs none by chat.
  - Registry NCT07750600 added as a source.
  - Window graded `in`: the trial was registered on 2026-08-02 while not yet recruiting, and the preprint was posted on 2026-12-18. Dates are left empty because the registry's are estimates.
  - The registry says the vendor took part in study design, and that is now stated in the conflicts.
- **cade-fit-positive … italy** (held, conflict unstated). The full text is PMC12822568, and the registry is NCT04441580. Changes:
  - Medtronic's loan of the devices and the first author's Medtronic fees are now stated.
  - Dates set to March 2020 to December 2023, with window `pre`.
  - Evidence stays B: the trial was registered on 2020-06-09, after enrolment began.
- **ai-adaptive-cognitive-telerehabilitation korea**: Mindhub's role (funding-scheme partner, helped categorise the data) is now in the conflicts.
- **Missing receipts, no value changed**: campos-chyn NBER (headline), deepseek radiology chatbot (impact), ulcer-care (impact).
- **Reach**:
  - **vuno-deepcars**: corrected to 36,797 screened and 35,627 included.
  - **jpdc30**: receipt now quotes N=56 and the 37/19 split.
  - **unicef-eduten uzbekistan**: re-quoted as printed ("Tashkent—527"); the em dash with no space hid the number from the matcher.
- **ai-motion-assessment ACL** (the only `because` entry without one) now has a poster number: Lysholm 68.54 vs 66.08 at four months.

## Below strict, and what would raise them
- **Nurse scribe**: abstract only and no calendar dates, so speculative or reasonable. The full text with the study period would raise it.
- **Campos-Chyn**: the NBER PDF is a 403 to the reader and to WebFetch, so there is no period and the window stays ungraded (held). A readable copy would fix it.
- **DeepSeek radiology**: no trial period in the paper. It ran between registration (May 2025) and publication (March 2026), which straddles the window start, so the window stays ungraded.

## Rejected (reached humans · measured against something · AI made the difference · we know when)
- **RADAR kidney-cancer CT (Nature Health)** fails *reached humans*: a retrospective read of Yorkshire screening scans.
- **Surgery virtual-patient RCT** fails *we know when*: the abstract gives no dates.
- **Clinical Arena and the npj three-country trial** fail *reached humans*: vignettes.
- **CATALYST (NCT06184867)** fails *AI made the difference* (the record doesn't say it is AI) and is pre-window (ended 2025-06). **Coach McLungs** also fails *AI made the difference*: it is decision support with no AI stated.
- **IISc Aarogya Aarohan** fails *measured against something*: counts only.
- **Maharashtra sugarcane** fails *measured against something*: self-reported and bundled with drip irrigation.
- AEA registrations and medRxiv model papers fail *reached humans*.

## Searched, empty
- **Not-yet checks**:
  - **FireSat**: no agency-response outcome found.
  - **Rentosertib Phase 3**: dosing since July 2026, no readout.
  - **Every Cure**: no MATRIX-origin patient outcome; the ARPA-H award is funding, not an outcome.
  - **Flood Hub and GB-0895**: nothing new since 12-14.
- **Nulls search**: LungIMPACT, the Kenya consult trial and the gastric CADe null are all existing entries.

## Needs a human
- **columbia-star-birth and fortell-ai-hearing-aids**: the stale window is still unresolved (achieved 2025-11, now a month or more before the window). See the 12-14 note.
- **Waymo**: now `verification-unavailable` until the gate re-runs. The hub has no update date, so `published` is set to the date I read it (2026-12-20). The 2019-01 achieved start still has no receipt.
- About 150 held entries are still `grade-split` with "verifier could not grade" on evidence.
- Carried over: catalyze-ai, ml-psa, givedirectly-kogi, link-hf2, rosie (403), oman (no primary source), and the vertebral-fracture date quotes.
