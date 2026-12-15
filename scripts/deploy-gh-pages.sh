#!/usr/bin/env bash
# Publish dist/ to the gh-pages branch.
#
# The branch is generated output, so it is replaced wholesale on every deploy —
# except for CNAME, which GitHub Pages uses to remember a custom domain. Losing
# that file silently drops the site back to the default *.github.io address, so
# it is carried across from the previous deploy.
#
#   scripts/deploy-gh-pages.sh                              # normal deploy
#   DOMAIN=industrychain.in scripts/deploy-gh-pages.sh      # set/keep a custom domain
#   REMOTE=file:///tmp/x.git scripts/deploy-gh-pages.sh     # test against a local remote

set -euo pipefail

# Layout guard: a page wider than a phone screen widens the layout viewport on
# Android and pushes every fixed-position popup off the edge. Skipped only when
# no browser is available (the script says so), never silently ignored.
if [ "${SKIP_LAYOUT_CHECK:-0}" != "1" ]; then
  node scripts/check-layout.mjs || { echo "deploy blocked: layout check failed"; exit 1; }
fi

REMOTE="${REMOTE:-https://github.com/meow21091999-code/industry-bom-registry-spa.git}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT

[ -d "$ROOT/dist" ] || { echo "no dist/ — run npm run build first" >&2; exit 1; }

cp -r "$ROOT/dist/." "$OUT/"
touch "$OUT/.nojekyll"
cd "$OUT"

git init -q -b gh-pages
git config user.email "meow21091999-code@users.noreply.github.com"
git config user.name "meow21091999-code"
git remote add origin "$REMOTE"

# carry the custom domain forward, if the branch already has one
if git fetch -q origin gh-pages 2>/dev/null; then
  if git show origin/gh-pages:CNAME > CNAME 2>/dev/null && [ -s CNAME ]; then
    echo "keeping custom domain: $(cat CNAME)"
  else
    rm -f CNAME   # an empty CNAME is cruft, not a domain
  fi
fi

# DOMAIN=... sets or replaces it (an explicit argument always wins)
if [ -n "${DOMAIN:-}" ]; then
  echo "$DOMAIN" > CNAME
  echo "setting custom domain: $DOMAIN"
fi

git add -A
git commit -qm "${MSG:-Deploy: production build}"
git push -q --force origin gh-pages

if [ -f CNAME ]; then
  echo "deployed → https://$(cat CNAME)"
else
  echo "deployed → default GitHub Pages URL (no custom domain set)"
fi
