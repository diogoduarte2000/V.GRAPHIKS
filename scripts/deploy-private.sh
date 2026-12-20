#!/usr/bin/env bash
# Run on the V.GRAPHIKS private VPS (not on the client PC).
# Builds from the bilingual GitHub release and atomically switches the existing
# Caddy document-root symlink. The previous release is retained for rollback.
set -Eeuo pipefail
ROOT=/var/www/vgraphiks
CURRENT="$ROOT/current"
REPO=https://github.com/diogoduarte2000/V.GRAPHIKS.git
BRANCH=release/downloads-2026-12-17
for command in git node npm sudo curl; do
  command -v "$command" >/dev/null || { echo "Missing command: $command" >&2; exit 1; }
done
sudo -v
sudo test -L "$CURRENT" || { echo "Expected existing symlink $CURRENT; nothing changed." >&2; exit 1; }
OLD=$(sudo readlink -f "$CURRENT")
case "$OLD" in "$ROOT"/*) ;; *) echo "Unexpected release path: $OLD; nothing changed." >&2; exit 1;; esac
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
git clone --depth 1 --branch "$BRANCH" "$REPO" "$TMP/source"
cd "$TMP/source"
# Reuse the site's existing Vite configuration if it has CMS/analytics settings.
# An explicitly chosen static-only build is allowed, but never silently disables them.
if [[ -n "${VGRAPHIKS_ENV_FILE:-}" ]]; then
  [[ "$VGRAPHIKS_ENV_FILE" = /* && -r "$VGRAPHIKS_ENV_FILE" ]] || { echo "VGRAPHIKS_ENV_FILE must be an absolute readable path." >&2; exit 1; }
  install -m 600 "$VGRAPHIKS_ENV_FILE" .env.production.local
elif [[ -z "${VITE_SANITY_PROJECT_ID:-}" && "${VGRAPHIKS_STATIC_ONLY:-0}" != 1 ]]; then
  echo "Pass VGRAPHIKS_ENV_FILE=/absolute/path/to/existing/Vite.env to preserve CMS/analytics configuration." >&2
  echo "Only if the site has no settings, explicitly use VGRAPHIKS_STATIC_ONLY=1." >&2
  exit 1
fi
SHA=$(git rev-parse --short HEAD)
npm ci --no-audit --no-fund
npm test
npm run build
test -f dist/index.html
test -f dist/projects/overseas/index.html
test -f dist/projects/overseas/case-study/index.html
test -f dist/images/kairos-ai-orchestration.webp
grep -q 'overseas-project' dist/index.html
grep -q 'kairos-ai-orchestration.webp' dist/index.html
RELEASE="$ROOT/releases/$(date -u +%Y%m%dT%H%M%SZ)-$SHA-$$"
sudo install -d -m 755 "$ROOT/releases"
sudo test ! -e "$RELEASE" || { echo "Release already exists; nothing changed." >&2; exit 1; }
sudo cp -a dist "$RELEASE"
sudo chmod -R a+rX "$RELEASE"
switch_release() {
  local target="$1" link="$ROOT/.current-next-$$"
  sudo ln -s "$target" "$link"
  sudo mv -Tf "$link" "$CURRENT"
}
switch_release "$RELEASE"
if ! curl --noproxy '*' -fsS --max-time 10 http://100.83.9.113:8088/ -o "$TMP/live.html" ||
   ! grep -q 'overseas-project' "$TMP/live.html" ||
   ! grep -q 'kairos-ai-orchestration.webp' "$TMP/live.html"; then
  echo "Live verification failed. Restoring previous release." >&2
  switch_release "$OLD"
  exit 1
fi
printf 'Deployment verified: %s\nPrevious release retained: %s\n' "$RELEASE" "$OLD"
