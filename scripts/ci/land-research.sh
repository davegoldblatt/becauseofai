#!/usr/bin/env bash
# The gate has checked the draft, staged only allowed data and run CI on
# this tree. A PR opened by GITHUB_TOKEN otherwise waits for approval and
# expires on the immediate merge, before ci.yml can even evaluate a job.
set -euo pipefail
case "${BRANCH:?}" in scout/*|editor/*|backfill/*) ;; *) echo "unexpected research branch"; exit 1 ;; esac
draft=$(git rev-parse HEAD)
[ "$(git rev-parse "origin/$BRANCH")" = "$draft" ] || { echo "unexpected draft commit"; exit 1; }
git diff --quiet || { echo "unstaged changes after build"; exit 1; }

# Capture the actual draft summary before adding the PR-only skip instruction.
title=$(git log -1 --format=%s)
body_file="$RUNNER_TEMP/pr-body.md"
git log "$BASE_SHA..HEAD" --format=%B > "$body_file"
git config user.name "becauseofai gate"
git config user.email "gate@becauseofai.org"
# A log-only day still needs a marked PR head. Never rewrite the drafter's commit.
git commit --allow-empty -m "Gate: checked the research run" -m "[skip ci]"
git push origin "HEAD:$BRANCH"
sha=$(git rev-parse HEAD)
[ "$(git rev-parse "origin/$BRANCH")" = "$sha" ] || { echo "unexpected gate commit"; exit 1; }

# A fork may use the same branch name. Only land the local PR at this exact SHA.
n=$(gh pr list --head "$BRANCH" --base main --state open --json number,isCrossRepository,headRefOid -q '[.[] | select(.isCrossRepository == false)] | .[0].number // empty')
if [ -z "$n" ]; then
  if url=$(gh pr create --head "$BRANCH" --base main --title "$title" --body-file "$body_file" 2>&1); then
    n=$(printf '%s' "$url" | grep -o 'pull/[0-9]*' | cut -d/ -f2)
  else
    # Preserve the existing direct-push fallback without forwarding the skip.
    echo "pull request refused ($url); landing the branch on main directly"
    git commit --amend --allow-empty -m "Gate: checked the research run"
    git fetch origin main
    git rebase origin/main
    git push origin HEAD:main
    git push origin --delete "$BRANCH" || true
    exit 0
  fi
fi
# GitHub normally copies all commit bodies to the squash commit. Keep the
# skip off main so deployments and main's own checks can run normally.
gh pr merge "$n" --squash --delete-branch --match-head-commit "$sha" --body-file "$body_file"
echo "merged #$n from $BRANCH at $sha"
