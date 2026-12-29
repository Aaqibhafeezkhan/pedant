const placeholderPattern =
  /\{\{\s*[\w.-]+\s*\}\}|\$\{\s*[\w.-]+\s*\}|<[A-Z][A-Z0-9_ -]*>|\[INSERT[^\]]*\]/g;

export function findUnresolvedPlaceholders(text: string): RegExpMatchArray[] {
  return [...text.matchAll(placeholderPattern)];
}
