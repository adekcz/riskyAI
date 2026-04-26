#!/bin/bash
set -euo pipefail

INPUT_DIR="${1:-/data/output}"
OUTPUT_DIR="${2:-/data/content}"

mkdir -p "$OUTPUT_DIR"

while IFS= read -r -d '' src; do
  rel="${src#$INPUT_DIR/}"
  dst="$OUTPUT_DIR/$rel"
  mkdir -p "$(dirname "$dst")"

  base=$(basename "$src" .md)
  title=$(echo "$base" | sed 's/[-_]/ /g' | awk '{ for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2); print }')

  {
    printf -- "---\ntitle: \"%s\"\n---\n\n" "$title"
    sed '/^<!-- -->$/d' "$src"
  } > "$dst"

  echo "→ fixup   $rel"
done < <(find "$INPUT_DIR" -type f -name '*.md' -print0)
