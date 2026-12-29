import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDocument } from '../src/document.js';
import { lintText } from '../src/lint.js';

const corpus = resolve('test/fixtures/instruction-corpus');

describe('licensed instruction fixture corpus', () => {
  it('retains provenance, MIT notices and deterministic offline lint expectations', async () => {
    const manifest = JSON.parse(
      await readFile(resolve(corpus, 'sources.json'), 'utf8')
    ) as {
      retrieved_on: string;
      sources: {
        fixture: string;
        repository: string;
        source_path: string;
        source_url: string;
        license: string;
        license_url: string;
        license_file: string;
        copyright: string;
        expected_rule_ids: string[];
      }[];
    };

    expect(manifest.retrieved_on).toBe('2026-12-29');
    expect(manifest.sources).toHaveLength(3);
    expect(new Set(manifest.sources.map((source) => source.repository)).size).toBe(3);
    for (const source of manifest.sources) {
      expect(source.license).toBe('MIT');
      expect(source.source_url).toBe(
        'https://github.com/' + source.repository + '/blob/main/AGENTS.md'
      );
      expect(source.license_url).toBe(
        'https://github.com/' + source.repository + '/blob/main/LICENSE'
      );
      expect(source.source_path).toBe('AGENTS.md');

      const [content, license] = await Promise.all([
        readFile(resolve(corpus, source.fixture), 'utf8'),
        readFile(resolve(corpus, source.license_file), 'utf8')
      ]);
      expect(license).toContain(source.copyright);
      expect(license).toContain('Permission is hereby granted');
      expect(parseDocument(content).headings[0]?.level).toBe(1);

      const findings = lintText(content).map((finding) => finding.ruleId);
      expect(findings).toEqual(source.expected_rule_ids);
      expect(lintText(content).map((finding) => finding.ruleId)).toEqual(findings);
    }
  });
});
