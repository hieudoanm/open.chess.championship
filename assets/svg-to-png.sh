#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SVG_DIR="$ROOT_DIR/assets/branding/svg"
OUTPUT_DIR="$ROOT_DIR/assets/branding/png"
DEFAULT_SIZES=(512 256 192 128 96 48)

if [[ $# -gt 0 ]]; then
    SIZES=("$@")
else
    SIZES=("${DEFAULT_SIZES[@]}")
fi

if command -v rsvg-convert >/dev/null 2>&1; then
    RENDERER=rsvg
elif command -v magick >/dev/null 2>&1; then
    RENDERER=magick
else
    printf 'error: install rsvg-convert or ImageMagick to generate PNG assets\n' >&2
    exit 1
fi

[[ -d "$SVG_DIR" ]] || {
    printf 'error: SVG directory not found at %s\n' "$SVG_DIR" >&2
    exit 1
}

mkdir -p "$OUTPUT_DIR"
shopt -s nullglob
svg_files=("$SVG_DIR"/*.svg)

if [[ ${#svg_files[@]} -eq 0 ]]; then
    printf 'error: no SVG files found in %s\n' "$SVG_DIR" >&2
    exit 1
fi

for svg_path in "${svg_files[@]}"; do
    name="$(basename "$svg_path" .svg)"
    if [[ -n "${SVG_FILTER:-}" && "$name" != "$SVG_FILTER" ]]; then
        continue
    fi
    # The social card has fixed 1200×630 Open Graph dimensions; render it
    # only when explicitly selected instead of at square icon sizes.
    if [[ "$name" == "og" && "${SVG_FILTER:-}" != "og" ]]; then
        continue
    fi
    for size in "${SIZES[@]}"; do
        [[ "$size" =~ ^[1-9][0-9]*$ ]] || {
            printf 'error: invalid size %s\n' "$size" >&2
            exit 1
        }
        output="$OUTPUT_DIR/${name}-${size}.png"
        if [[ "$RENDERER" == "rsvg" ]]; then
            rsvg-convert --width "$size" --output "$output" "$svg_path"
        else
            magick -background none "$svg_path" -resize "${size}x${size}" "$output"
        fi
        printf 'generated %s\n' "$output"
    done
done
