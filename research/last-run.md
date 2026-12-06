# Last research run — 2026-12-06

Window: 2025-12-06 to 2026-12-06. Inputs: `npm run validate` (148 held before this run), `.scout/candidates.json` (228 candidates over 2026-11-28 to 2026-12-06: 13 flagged randomized, 13 announcements, 2 alerts, 115 source errors, mostly Crossref 429s), the inbox, and the existing entries. Every receipt I wrote or touched was checked against the reader's text with the gate's own `findQuote`.

## Added (0)
The daily scouts had already drafted this week's few qualifying candidates. The three I read in full or in part are below: one was already an entry, and two are rejected.

## Changed (14 entry files; no rank changed; one grade set)
- **ai-pet-ct … dalian** (deep-verified, the strongest candidate): the Methods place the trial in the 2024-2025 academic year, so I re-graded window from ungraded to **pre**. The paper declares no conflicts, so I removed the caveat's unsupported claim that the vendor supplied the platform. Attribution stays bundled (a whole commercial platform against a plain workstation). The verifier said isolated, which now publishes at speculative rather than holding.
- **Missing receipts, no value changed**: adapt2quit (impact; the headline's 6-month quote did not match the registry JSON, so it now quotes the primary outcome title), ai-assisted-digital-orthodontics (impact), ai-computer-vision rotator cuff (impact), t2coach (impact), richmond-va (reach), screentrustmri (headline, impact).
- **Wrong arm sizes in headlines**: chatgpt-simulated-patient Yangzhou (20 per arm, not 40 in the AI arm) and llm discharge summaries Wuppertal (64 per arm, not 128).
- **nyu-ml MAGE**: reach is now 41 started and 38 completed in the personalized arm (the registry's participant flow). The note's arm sizes were also wrong.
- **nostra-biome**: dropped "three months or more", because Table 1 gives 0–18 months against the paper's own Methods. The caveat now states the discrepancy.
- **mdga300**: the biopsy rate is now 16.2% → 9.7% of examinations (was 13.8% → 8.5%). The counts 242/1,491 and 81/838 give 16.2% and 9.7%, so the abstract's figures use another denominator. The caveat says so.
- **givedirectly-kogi**: 3,250 is unchanged. The caveat now says the page's summary line ("over 4,600 … before the flood peak") contradicts its own body: 1,400 of those were paid on 24 October, after the 21 October peak.
- **numi**: the poster number and headline are now the arm rates 40.2% vs 37.0%. The paper gives the difference as 0.032 in its tables and 3.1 points in its text, and the effect line states both.

## Placed below strict, and what would raise them
- ai-pet-ct dalian: unregistered, and the outcome is an exam score, so evidence stays B with window pre. Nothing in the paper would raise it.
- richmond-va, givedirectly-kogi: these are an organisation's own pages, so they stay speculative. An independent evaluation would raise them.
- nostra-biome: single-arm with no dates, so it stays speculative.

## Rejected (reached humans · measured against something · AI made the difference · we know when)
- **RADAR kidney-cancer CT** (Nature Health; "100% of cancers" in the press): a retrospective read of Yorkshire Kidney Screening Trial scans. It fails **reached humans**. Inbox.
- **GenAI colorectal surgery teaching** (Int J Colorectal Dis): four clusters, and the cluster-level analysis is null (P = 0.333). The AI arm was a blended model, so it fails **AI made the difference**. Pre-window (June–September 2025). Inbox.
- **Thyroid ultrasound AI draft reporting** (JACR, 164,529 reports): abstract only, with no periods and a process measure only. It fails **we know when**, and benefit to patients is unshown. Inbox.
- The NBER "Jeeves" inflation-advice experiment, scoping reviews, protocols (the medRxiv MBC depression trial, the AEA Haiti registration), and model-development papers fail **reached humans**. Announcements (Scripps charting 31%, the CaRi-Heart approval, GCC hospitals, surveys) fail **measured against something** or are not primary.

## Searched, empty
- Not-yet checks: **FireSat** has no documented detection with an agency response. **Every Cure** has no patient outcome from a MATRIX match; the OpenEvidence partnership is for trial recruitment. **Flood Hub** has no independent alert-level evaluation. **GB-0895** and **rentosertib Phase III** have no readouts.
- **Waymo**: the hub is still at June 2026 (271.3M miles), so there is no new quarter.
- Nulls: none of the candidates was a clean null that reached patients.

## Needs a human
- **Stale window, columbia-star-birth and fortell-ai-hearing-aids**: both are graded `in` with achieved 2025-11, which is now before the window. Both are legacy-grandfathered, and any edit ends the grandfathering. Columbia's only primary source (the Lancet letter) returns 403, so re-grading it to `pre` would hold the flagship entry. Decide whether to re-grade now and accept the hold, or add a readable primary first.
- **young-cade** is still held: the paper's Table 3 (adjusted IRR 0.79) and abstract (control ADR 55.8%) disagree with its own Results prose. This needs a reading of the full table before any value changes.
- **pdftotext** was missing on this runner until installed mid-run. If the gate runner lacks it, every PDF source (numi and others) reads as NOT READ.
- Carried over: catalyze-ai gate re-run, waymo `achieved_start` receipt, rosie (403), oman (no primary), link-hf2 16-vs-17, and the 15 legacy entries without receipts.
