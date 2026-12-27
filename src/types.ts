export type Severity = 'error' | 'warn' | 'off';

export interface Diagnostic {
  ruleId: string;
  severity: Exclude<Severity, 'off'>;
  message: string;
  line: number;
  column: number;
  suggestion?: string;
  docUrl?: string;
}

export interface RuleMeta {
  summary: string;
  rationale: string;
  badExample: string;
  goodExample: string;
  defaultSeverity: Severity;
}

export interface Rule {
  id: string;
  meta: RuleMeta;
  check(doc: DocumentModel, options: RuleOptions): Diagnostic[];
}

export interface Line {
  number: number;
  text: string;
}

export interface Heading {
  level: number;
  text: string;
  line: number;
}

export interface ListItem {
  text: string;
  line: number;
  depth: number;
}

export interface CodeBlockRange {
  startLine: number;
  endLine: number;
}

export interface DocumentModel {
  raw: string;
  lines: Line[];
  headings: Heading[];
  listItems: ListItem[];
  codeBlocks: CodeBlockRange[];
  isInCodeBlock(line: number): boolean;
  filePath?: string;
}

export interface RuleOptions {
  maxTokens?: number;
  maxShouting?: number;
  maxNestingDepth?: number;
  phrases?: string[];
}

export interface FileResult {
  path: string;
  diagnostics: Diagnostic[];
}
