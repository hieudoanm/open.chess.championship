#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LANDING_PUBLIC="$ROOT_DIR/packages/landing/public"

# Regenerate PNG rasters from the canonical SVGs.
"$ROOT_DIR/assets/svg-to-png.sh" "$@"

# Generate the social-card raster at its Open Graph dimensions.
SVG_FILTER=og "$ROOT_DIR/assets/svg-to-png.sh" 1200

# Sync SVG sources into the landing's public dir.
# logo.svg is the wordmark/logo; icon.svg is the square app mark (favicon).
cp "$ROOT_DIR/assets/branding/svg/logo.svg" "$LANDING_PUBLIC/logo.svg"
cp "$ROOT_DIR/assets/branding/svg/icon.svg" "$LANDING_PUBLIC/favicon.svg"
cp "$ROOT_DIR/assets/branding/png/icon-192.png" "$LANDING_PUBLIC/icon-192.png"
cp "$ROOT_DIR/assets/branding/png/icon-512.png" "$LANDING_PUBLIC/icon-512.png"
cp "$ROOT_DIR/assets/branding/png/og-1200.png" "$LANDING_PUBLIC/og.png"

printf 'synced branding assets to %s\n' "$LANDING_PUBLIC"
