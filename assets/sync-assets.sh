#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LANDING_PUBLIC="$ROOT_DIR/packages/landing/public"

# Regenerate PNG rasters from the canonical SVGs.
"$ROOT_DIR/assets/svg-to-png.sh" "$@"

# Sync SVG sources into the landing's public dir.
# logo.svg is the wordmark/logo; icon.svg is the square app mark (favicon).
cp "$ROOT_DIR/assets/branding/svg/logo.svg" "$LANDING_PUBLIC/logo.svg"
cp "$ROOT_DIR/assets/branding/svg/icon.svg" "$LANDING_PUBLIC/favicon.svg"

printf 'synced branding assets to %s\n' "$LANDING_PUBLIC"
