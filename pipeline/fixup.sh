#!/bin/bash
set -euo pipefail

INPUT_DIR="${1:-output}"
OUTPUT_DIR="${2:-content}"

mkdir -p "$OUTPUT_DIR"

while IFS= read -r -d '' src; do
  rel="${src#$INPUT_DIR/}"
  dst="$OUTPUT_DIR/$rel"
  mkdir -p "$(dirname "$dst")"

  # Title from filename: control.md -> "Control", control-of-ai.md -> "Control Of Ai"
  base=$(basename "$src" .md)
  title=$(echo "$base" | tr '-_' '  ' | awk '{ for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2); print }')

  {
    printf -- "---\ntitle: \"%s\"\n---\n\n" "$title"
    # Strip pandoc's empty HTML comments (artifacts of broken-up lists)
    sed '/^<!-- -->$/d' "$src"
  } > "$dst"

  echo "→ $rel"
done < <(find "$INPUT_DIR" -type f -name '*.md' -print0)
