#!/bin/bash
set -euo pipefail

INPUT_DIR="${1:-/data/input}"
OUTPUT_DIR="${2:-/data/output}"

if [ ! -d "$INPUT_DIR" ]; then
  echo "Input directory not found: $INPUT_DIR" >&2
  exit 1
fi

mkdir -p "$OUTPUT_DIR"

count=0
while IFS= read -r -d '' src; do
  rel="${src#$INPUT_DIR/}"
  dst="$OUTPUT_DIR/${rel%.docx}.md"
  dst_dir="$(dirname "$dst")"
  media_dir="$dst_dir/media/${rel%.docx}"

  mkdir -p "$dst_dir"

  echo "→ convert $rel"
  pandoc "$src" \
    -f docx \
    -t gfm \
    --wrap=none \
    --extract-media="$media_dir" \
    -o "$dst"

  count=$((count + 1))
done < <(find "$INPUT_DIR" -type f -name '*.docx' -print0)

echo "Converted $count file(s)."
