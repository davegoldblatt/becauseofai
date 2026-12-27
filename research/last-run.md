# Last research run — 2026-12-27

Window: 2025-12-27 to 2026-12-27. Inputs: `npm run validate` (239 held before this run: 200 grade-split, 26 ungrounded, 9 fails-test, 2 no-full-text, 1 no-primary-source, 1 verification-unavailable), `.scout/candidates.json` (205 candidates over 2026-12-19 to 2026-12-27: 13 flagged randomized, 11 announcements, 3 alerts), the inbox, and the existing entries. Every receipt I wrote was checked against the reader's text with the gate's own `findQuote`.

## Added (0)
No new entry this week. None of the candidates reached people with a measured comparison (see Rejected). The best inbox lead, the JMIR Aging dementia chatbot RCT, turned out to be an entry already (`jpdc30-…`, held), so I fixed it instead.

## Changed (12 entry files; no rank changed)
- **waymo-injury-crashes** (deep-verified): the hub now reports data through September 2026. The new figures are 339.1M rider-only miles, 84% fewer injury crashes (1,080 fewer), 95% fewer serious-or-worse (71 fewer), and 0.63 vs 4.00 injury crashes per million miles. About 239 avoided injury crashes fell in Q3 2026. Every old hub receipt had stopped matching, so all were replaced.
  - The achieved start (2019-01) is removed: neither the hub nor either blog post gives a start date. It now reads "start not yet verified".
  - Changing it ends the legacy grandfathering, so the gate must now pass it. Grades are unchanged (C / isolated / ongoing).
- **Held-list fixes, no value changed:**
  - jpdc30: the reach receipt quoted the 57 recruited, not the 56 randomized. The headline now starts "Because of AI" and the impact is shortened.
  - Missing receipts added: campos-chyn (headline), fine-tuned DeepSeek (impact), ulcer-care (impact).
- **Held-list fixes, value corrected to the source:**
  - circumcision chatbot reach: 475 randomized of 671 eligible, not 671 enrolled.
  - VUNO DeepCARS reach: 36,797 screened, 35,627 included.
  - Dates cut back to the precision the source gives: AINEX (month), AI-led DPP (October 2021; the paper says the 11th, the registry the 1st), Mozambique prisons (end 2024; the source says only "second quarter").
- **ai-scribe nurse crossover (Finland)**: the reader now returns the medRxiv abstract, which words the result differently, so all receipts were re-quoted. The effect line now gives the telephone and chat split (+1.60 vs −0.45). The ClinicalTrials.gov record was added.
  - Window graded **in** (was empty). The trial was registered 2026-08-02 as not yet recruiting, and the preprint was posted 2026-12-18. That holds if the registration was prospective. No exact dates are given.
- **ACL motion-capture rehab RCT**: the window was re-graded to **pre** (recruitment June to December 2024, as the verifier also found), and achieved start 2024-06 added.
  - It also gets a poster number, the last `because` entry without one: "68.54 vs 66.08", the Lysholm score at four months. Lysholm, IKDC and Berg scores are added as the absolute effect, all receipted from Tables 5 to 7.

## Placed below strict, and what would raise them
- **ai-scribe Finland**: abstract only and a preprint (reasonable at best). The full text with calendar dates would raise it.
- **Waymo**: still company data (C). An independent replication would raise it.

## Rejected (reached humans · measured against something · AI made the difference · we know when)
- **RMD Open certified-LLM rheumatology RCT**: fails **reached humans** (vignettes, no patients).
- **NEJM AI paediatric echo measurement, Nature BME robotic ultrasound validation, AI echo for CAD (medRxiv), ACCESS-SHD 1-lead ECG**: accuracy studies. They fail **measured against something** as a benefit to people.
- **Bundibugyo LLM outbreak forecasting, face-score ED photo, ALS survival, dengue and COVID prediction**: fail **reached humans**.
- **Science "abandonment of safe medical advice"**: model behaviour. It is a harm signal, not an entry.
- **Alpha School reporting, Zimbabwe silos, Fast Company roundup, vision-loss feature**: fail **measured against something**.

## Searched, empty
- **Not-yet checks**:
  - FireSat: no detection with an agency response since Big Grass on 28 July.
  - Flood Hub: no impact evaluation of alerts. The Bihar "30% lower medical costs" claim still has no primary report.
  - Every Cure: no MATRIX-originated patient outcome.
  - GB-0895 SOLAIRIA-1 and rentosertib Phase 3: both still recruiting.
- **No other changes**:
  - Jordan nursing chatbot: the Crossref v2 alert is already the version cited, and every receipt still matches.
  - Waymo: no blog post for the September data (`safetydata-december26` returns 404).
- **Nulls**: none new among this week's candidates.

## Needs a human
- **Stale windows, now a month old.**
  - **columbia-star-birth**: the birth (Nov 2025) is now pre-window. Its only primary source, the Lancet letter, gives the reader an 11-character stub, so re-grading to `pre` would hold it.
  - **fortell-ai-hearing-aids**: the evidence page no longer shows "69%→90%" and now gives 17 dB vs 1.9 dB. The IJA abstract gives 9.2 dB SNR-50, and no trial dates are readable.
  - My recommendation: re-grade Columbia to `pre`, and give Fortell `ongoing` with effects rewritten to the IJA abstract. Both would then go through the gate, and Columbia would likely be held. Please decide.
- **Source contradicts itself; not fixed this week**:
  - handheld echo RCT: the abstract gives 152 vs 266 s, the Results 151 vs 267.
  - Korean-medicine OSCE null: 22.2 vs 22.0.
  - mdga300: 16.2/9.7% in the Results, 13.8/8.5% in the abstract and Table 1.
  - Each needs both values written into the fields, as was done for madlad.
- **200 grade-split holds**, most with "verifier could not grade". The entries cannot fix that.
- Carried over: catalyze-ai, ml-psa reach, givedirectly-kogi receipt 7, link-hf2 16 vs 17, rosie 403, oman.
