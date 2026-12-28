import type { Diagnostic, Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

const COMMON_ACRONYMS = new Set([
  'AI',
  'API',
  'CI',
  'CLI',
  'CPU',
  'CSS',
  'CSV',
  'DNS',
  'DOM',
  'ESM',
  'EU',
  'FAQ',
  'GPU',
  'HTML',
  'HTTP',
  'HTTPS',
  'ID',
  'IDE',
  'IP',
  'JS',
  'JSON',
  'JWT',
  'OK',
  'OS',
  'PDF',
  'PR',
  'RAM',
  'REST',
  'SDK',
  'SQL',
  'SSL',
  'SVG',
  'TCP',
  'TLS',
  'TS',
  'TTL',
  'UI',
  'URI',
  'URL',
  'US',
  'USB',
  'UTC',
  'UTF',
  'UX',
  'XML',
  'YAML'
]);

const COMMON_WORDS = new Set([
  'ALL',
  'AND',
  'ANY',
  'ARE',
  'AS',
  'AT',
  'BE',
  'BUT',
  'BY',
  'CAN',
  'DO',
  'FOR',
  'FROM',
  'IF',
  'IN',
  'INTO',
  'IS',
  'IT',
  'NO',
  'NOT',
  'OF',
  'ON',
  'OR',
  'SO',
  'THE',
  'TO',
  'UP',
  'USE',
  'WE',
  'YES'
]);

const PARENTHETICAL_DEFINITION = /\(\s*([A-Z]{2,})\s*\)/g;
const EXPANSION_DEFINITION = /([A-Z]{2,})\s*\(([^()]*)\)/g;
const COLON_DEFINITION =
  /^\s*(?:[-*+]\s+|\d+[.)]\s+)?(?:\*\*)?([A-Z]{2,})(?:\*\*)?\s*:\s+[A-Z][a-z]/;
const ACRONYM_USE = /[A-Z]{2,}s?/g;
const JOINED_CHARACTER = /[A-Za-z0-9_/\\-]/;

function isJoined(text: string, index: number): boolean {
  const character = text[index];
  if (character === undefined) return false;
  if (JOINED_CHARACTER.test(character)) return true;
  return character === '.' && /[A-Za-z0-9]/.test(text[index + 1] ?? '');
}

function maskComments(text: string, state: { inComment: boolean }): string {
  let result = '';
  let index = 0;
  while (index < text.length) {
    if (state.inComment) {
      const end = text.indexOf('-->', index);
      if (end === -1) {
        result += ' '.repeat(text.length - index);
        index = text.length;
      } else {
        result += ' '.repeat(end + 3 - index);
        index = end + 3;
        state.inComment = false;
      }
      continue;
    }
    const start = text.indexOf('<!--', index);
    if (start === -1) {
      result += text.slice(index);
      index = text.length;
    } else {
      result += text.slice(index, start) + '    ';
      index = start + 4;
      state.inComment = true;
    }
  }
  return result;
}

function maskLine(text: string, state: { inComment: boolean }): string {
  return maskComments(text, state)
    .replace(/`[^`]*`/g, (match) => ' '.repeat(match.length))
    .replace(/\b(?:https?:\/\/|www\.)[^\s)>]+/gi, (match) => ' '.repeat(match.length))
    .replace(/\]\([^)]*\)/g, (match) => ' '.repeat(match.length));
}

function definitionsOnLine(line: string): string[] {
  const terms = new Set<string>();
  for (const match of line.matchAll(PARENTHETICAL_DEFINITION)) terms.add(match[1]);
  for (const match of line.matchAll(EXPANSION_DEFINITION)) {
    if (/^[A-Z][a-z]/.test(match[2].trim())) terms.add(match[1]);
  }
  const colon = line.match(COLON_DEFINITION);
  if (colon) terms.add(colon[1]);
  return [...terms];
}

function acronymUses(line: string): { term: string; column: number }[] {
  const uses = [];
  for (const match of line.matchAll(ACRONYM_USE)) {
    const raw = match[0];
    const start = match.index ?? 0;
    const end = start + raw.length;
    if (isJoined(line, start - 1) || isJoined(line, end)) continue;
    const term = raw.endsWith('s') ? raw.slice(0, -1) : raw;
    uses.push({ term, column: start + 1 });
  }
  return uses;
}

export const meta = JSON.parse(
  '{"summary": "Detect uppercase acronyms used without a nearby definition.", "rationale": "Undefined acronyms make instructions ambiguous. This opt-in rule asks for a definition on or before the first use; it ignores common acronyms and words, fenced code blocks, inline code, links and HTML comments, and tokens joined to paths, file names, digits, underscores or hyphens.", "badExample": "Use the RAG pipeline to answer questions.", "goodExample": "Retrieval Augmented Generation (RAG) retrieves context; use the RAG pipeline to answer questions.", "defaultSeverity": "off"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'undefined-term',
  meta,
  check(doc) {
    const defined = new Set<string>();
    const reported = new Set<string>();
    const output: Diagnostic[] = [];
    const commentState = { inComment: false };
    for (const line of doc.lines) {
      if (doc.isInCodeBlock(line.number)) continue;
      const masked = maskLine(line.text, commentState);
      if (masked.trim().length === 0) continue;
      for (const term of definitionsOnLine(masked)) defined.add(term);
      for (const use of acronymUses(masked)) {
        if (defined.has(use.term) || reported.has(use.term)) continue;
        if (COMMON_ACRONYMS.has(use.term) || COMMON_WORDS.has(use.term)) continue;
        reported.add(use.term);
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Acronym "${use.term}" is used without a definition.`,
            line.number,
            use.column,
            `Spell out "${use.term}" on first use, for example "Full Term (${use.term})" or "${use.term}: Full Term".`
          )
        );
      }
    }
    return output;
  }
};
