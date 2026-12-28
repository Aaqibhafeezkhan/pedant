import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';
import { rulesById } from '../../src/rules/index.js';

const enabled = { severities: { 'undefined-term': 'warn' } };

function find(text: string) {
  return lintText('undefined-term', text, enabled);
}

describe('undefined-term', () => {
  it('is disabled by default and reports once enabled', () => {
    expect(rulesById.get('undefined-term')?.meta.defaultSeverity).toBe('off');
    expect(lintText('undefined-term', '# Guide\nUse RAG.')).toHaveLength(0);
    const findings = find('# Guide\nUse RAG.');
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: 'undefined-term',
      severity: 'warn',
      line: 2,
      column: 5
    });
    expect(findings[0].message).toContain('"RAG"');
    expect(findings[0].suggestion).toContain('Full Term (RAG)');
  });

  it('reports a heading acronym at its column and reports each term only once', () => {
    const findings = find('# RAG overview\n\nRAG returns answers.\nAnother RAG mention.');
    expect(findings.map((finding) => [finding.line, finding.column])).toEqual([[1, 3]]);
  });

  it('reports each undefined acronym on the same line with its own column', () => {
    const findings = find('# Guide\nUse **RAG** and SEOS here.\nThen SEOS again.');
    expect(findings.map((finding) => [finding.line, finding.column])).toEqual([
      [2, 7],
      [2, 17]
    ]);
  });

  it('reports a plural acronym under its base term', () => {
    const findings = find('# Guide\nUse RAGs for answers.');
    expect(findings).toHaveLength(1);
    expect(findings[0].message).toContain('"RAG"');
    expect(findings[0].column).toBe(5);
  });

  it('accepts definitions on or before the first use', () => {
    const cases = [
      'Retrieval Augmented Generation (RAG) improves answers.\nRAG is fast.',
      'RAG (Retrieval Augmented Generation) improves answers.\nRAG is fast.',
      '- TTL: Time To Live\nTTL limits cache entries.',
      '1. **TTL**: Time To Live\nTTL limits cache entries.',
      'RAG helps. Retrieval Augmented Generation (RAG) explains why.',
      '# Retrieval Augmented Generation (RAG)\n\nRAG finds context.'
    ];
    for (const input of cases) expect(find(input)).toHaveLength(0);
  });

  it('does not accept definitions that come after the first use', () => {
    const findings = find('Use RAG today.\nRetrieval Augmented Generation (RAG) is useful.');
    expect(findings.map((finding) => finding.line)).toEqual([1]);
  });

  it('does not accept incomplete definitions', () => {
    expect(
      find('# Guide\nSLO: service level objective\nSLO limits errors.').map((item) => item.line)
    ).toEqual([2]);
    expect(find('# Guide\nUse RAG (see below) for answers.').map((item) => item.line)).toEqual([2]);
  });

  it('ignores fenced code blocks and does not count definitions inside them', () => {
    expect(find('# Guide\n```\nRAG with LLM\n```\nUse the tool.')).toHaveLength(0);
    const findings = find('# Guide\n```\nRetrieval Augmented Generation (RAG)\n```\nUse RAG.');
    expect(findings.map((item) => [item.line, item.column])).toEqual([[5, 5]]);
  });

  it('ignores inline code, links and HTML comments', () => {
    expect(find('# Guide\nUse `RAG` and `LLM` helpers.')).toHaveLength(0);
    expect(find('# Guide\nSee https://example.com/RAG/LLM for details.')).toHaveLength(0);
    expect(find('# Guide\nRead [the guide](https://example.com/RAG) first.')).toHaveLength(0);
    expect(find('# Guide\n<!-- RAG LLM -->\nText.')).toHaveLength(0);
    expect(find('# Guide\n<!--\nRAG LLM\n-->\nText.')).toHaveLength(0);
  });

  it('ignores common acronyms and common all-caps words', () => {
    expect(
      find(
        '# Guide\nUse the API, CLI and JSON over HTTPS in CI; share a URL and PR, then check YAML, HTML and SQL.'
      )
    ).toHaveLength(0);
    expect(
      find(
        '# Guide\nRun the ESM build with UTF-8, REST, TTL, CSS, XML, HTTP, ID, OS, PDF, CSV, SVG and FAQ docs.'
      )
    ).toHaveLength(0);
    expect(find('# Guide\nDo NOT run this command.')).toHaveLength(0);
    expect(find('# Guide\nUse APIs and URLs safely.')).toHaveLength(0);
  });

  it('ignores words that are not all-caps acronyms', () => {
    expect(find('# Guide\nUse OAuth, Node.js and npm for local checks.')).toHaveLength(0);
  });

  it('ignores tokens joined to paths, file names, digits, underscores or hyphens', () => {
    expect(
      find(
        '# Guide\nEdit AGENTS.md, set NODE_ENV, keep UTF-8, add RAG-based tools and call /API/RAG.'
      )
    ).toHaveLength(0);
  });
});
