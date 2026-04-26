count=0
while IFS= read -r -d '' src; do
  rel="${src#$INPUT_DIR/}"
  dst="$OUTPUT_DIR/${rel%.docx}.md"
  dst_dir="$(dirname "$dst")"
  media_dir="$dst_dir/media/${rel%.docx}"

  mkdir -p "$dst_dir"

  echo "→ $rel"
  pandoc "$src" \
    -f docx \
    -t gfm \
    --wrap=none \
    --extract-media="$media_dir" \
    -o "$dst"

  count=$((count + 1))
done < <(find "$INPUT_DIR" -type f -name '*.docx' -print0)

echo "Done. Converted $count file(s)."
