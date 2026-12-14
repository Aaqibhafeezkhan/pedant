set -eu
for file in docs/seed-issues/*.md; do
  title="$(grep '^title: ' "$file" | cut -d' ' -f2-)"
  label_line="$(grep '^labels: ' "$file" | cut -d' ' -f2-)"
  IFS=',' read -r -a labels <<< "$label_line"
  label_args=()
  for label in "${labels[@]}"; do
    label="$(printf '%s' "$label" | xargs)"
    label_args+=(--label "$label")
  done
  body_file="$(mktemp)"
  tail -n +4 "$file" > "$body_file"
  gh issue create --title "$title" "${label_args[@]}" --body-file "$body_file"
  rm -f "$body_file"
done
