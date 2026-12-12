# Read-only evidence checks

Run these commands from the repository root with Node 24 and the dependencies installed. They print JSON to standard output.
Neither calls a model, edits an entry, lifts a hold, comments on an issue or transfers funds.

## When was a trial registered?

```sh
node scripts/preregistration.ts --grade-splits
node scripts/preregistration.ts --grade-splits --pubmed
node scripts/preregistration.ts --entry sierra-leone-gemini-math,china-ai-cal-null
node scripts/preregistration.ts --trial NCT06610630
node scripts/preregistration.ts --trial AEARCTR-0016651 --outcome 'Exact primary outcome text to check'
```

- Entry scans collect explicit ClinicalTrials.gov and AEA IDs and AEA trial links. A citation can describe another experiment. Check the title, population, dates and outcome against the paper. Missing IDs leave registration unknown.
- Optional `--pubmed` sends primary paper DOIs to PubMed only for entries without a supported ID. It checks each paper's own DOI and distinguishes linked trial records from IDs mentioned in the abstract. Both are leads. Failed batches are marked incomplete.
- The tool constructs registry URLs from IDs. Each successful response carries a URL, retrieval time and SHA-256 digest. A failed lookup leaves the other results available and exits with code 2.
- Submission and first public availability are compared separately. A same-day posting, partial date or estimated enrollment date cannot establish which came first. A start after the reported work ended flags a conflict.
- [ClinicalTrials.gov](https://clinicaltrials.gov/data-api/api) reports actual enrollment dates and current outcomes. An early posting still requires checking the [record history](https://clinicaltrials.gov/study-basics/how-to-read-study-record) for the original endpoint. The output includes that link.
- For [AEA](https://www.socialscienceregistry.org/), the tool checks version 1.0 against the intervention start and flags a changed start. It reports changes in outcome text separately. An optional comparison requires the entire original field to match after whitespace normalization.
- Early listing establishes timing only. A missing outcome, a text difference or an inaccessible history cannot independently establish what the researchers planned.

## Primary-source bounty protocol

**Preview only. No funded pool, reward offer, escrow or payment.** A candidate is a record for review. The amount payable is always zero.

```sh
node scripts/dispute.ts --bounty 42
```

Use a **merged pull request number** with a current, full checkout of `origin/main` and GitHub CLI read access.
The example is an ordinary gate run and returns an ineligible decision. Missing access or history returns `unavailable` and exit code 2.
The separate `--issue` command handles live disputes and can write.

1. A reader identifies a published grade and links directly to the primary source in the [dispute form](../.github/ISSUE_TEMPLATE/dispute-entry.yml). The preview reads the recorded claim and never visits the reader's URL.
2. The preview checks that the repository's gate bot merged the correction into main. It compares the merge with its first parent and requires one new dispute record tied to the earlier published entry.
3. Both vendors must uphold the challenge and agree on the changed grade and source. The new verification must publish the correction and independently agree with that grade.
4. The exact primary URL must appear in the recorded claim and the merged entry. The new verifier must have read it in full. Existing sources need matching text digests across both checks. The live writer retains a new reader link only when a corrected receipt uses it. A grade-only edit citing an unretained URL cannot qualify.
5. A correction produces one review key per issue, even when several grades change. An earlier upheld decision on that entry blocks a repeat. A closed issue, unmerged edit or wording change alone earns no candidate.
6. Any future program would need published terms, a funded cap and independent checks of priority, duplicate reports, eligibility and conflicts. No such review or award is performed here.

Issue handling can close a dispute before the correction reaches readers. Comparing the published versions prevents a closed issue from standing in for a verified correction.
