#!/bin/sh
# Publish a fresh build of the committed HEAD to gh-pages, or --rollback <tip>.
# PAGES_REMOTE overrides the target (default: origin). The build reads no env vars
# (checked: vite.config.ts, svelte.config.js, src/), so none are passed on.
set -eu
remote=${PAGES_REMOTE:-origin}
tmp=$(mktemp -d)
trap 'git worktree remove --force "$tmp/wt" 2>/dev/null || true; rm -rf "$tmp"' EXIT

tip=$(git ls-remote "$remote" refs/heads/gh-pages | cut -f1)
echo "gh-pages tip before publish (last known good): ${tip:-none}"
echo "${tip:-none}" > "$(git rev-parse --git-common-dir)/publish-last-tip"

if [ "${1:-}" = "--rollback" ]; then
  [ -n "${2:-}" ] || { echo "usage: $0 [--rollback <tip>]" >&2; exit 2; }
  git fetch -q "$remote" gh-pages
  mkdir "$tmp/out"
  git archive "$2" | tar -x -C "$tmp/out"   # exact tree of that commit
  msg="Rollback to $2"
else
  git diff --quiet HEAD || { echo "tracked files have changes; commit or revert first" >&2; exit 1; }
  sha=$(git rev-parse HEAD)
  git worktree add -q --detach "$tmp/wt" "$sha"
  (cd "$tmp/wt" && npm ci && npm run build)
  mv "$tmp/wt/build" "$tmp/out"
  msg="Deploy $sha"
fi
npx gh-pages -d "$tmp/out" -t ${PAGES_REMOTE:+-r "$PAGES_REMOTE"} -m "$msg"
echo "published: $msg (check the served site before calling it live)"
