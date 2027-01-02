import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('table-row-width', () => {
  it('reports the first row whose width differs from the header', () => {
    const input = [
      '| Name | Value |',
      '| --- | --- |',
      '| alpha | one |',
      '| beta |',
      '| gamma | three | four |'
    ].join('\n');
    expect(lintText('table-row-width', input).map((finding) => finding.line)).toEqual([4]);
  });

  it('reports a separator row with a different width than the header', () => {
    const input = ['| Name | Value |', '| --- |', '| alpha | one |'].join('\n');
    const findings = lintText('table-row-width', input);
    expect(findings.map((finding) => finding.line)).toEqual([2]);
    expect(findings[0].message).toContain('separator');
  });

  it('accepts tables with matching widths and alignment markers', () => {
    const cases = [
      ['| Name | Value |', '| --- | --- |', '| alpha | one |'].join('\n'),
      ['| Name | Value | Count |', '|:---|---:|:---:|', '| alpha | one | 2 |'].join('\n'),
      ['Name | Value', '--- | ---', 'alpha | one'].join('\n'),
      ['| Single |', '| --- |', '| only |'].join('\n')
    ];
    for (const input of cases) expect(lintText('table-row-width', input)).toHaveLength(0);
  });

  it('treats escaped pipes and pipes inside inline code as content', () => {
    const valid = [
      '| Expression | Meaning |',
      '| --- | --- |',
      '| `a | b` | choice |',
      '| a \\| b | escaped pipe |',
      '| ``x | y`` | double ticks |'
    ].join('\n');
    expect(lintText('table-row-width', valid)).toHaveLength(0);

    const invalid = [
      '| Expression | Meaning |',
      '| --- | --- |',
      '| `a | b` | choice | extra |'
    ].join('\n');
    expect(lintText('table-row-width', invalid).map((finding) => finding.line)).toEqual([3]);
  });

  it('does not treat prose or fenced examples as tables', () => {
    const cases = [
      'Use alpha | beta in prose.',
      ['Use alpha | beta in prose.', '---', 'Next paragraph.'].join('\n'),
      ['A paragraph.', '', '| a | b |', '', 'No separator above the row.'].join('\n'),
      ['```md', '| a | b |', '| --- |', '| c |', '```'].join('\n')
    ];
    for (const input of cases) expect(lintText('table-row-width', input)).toHaveLength(0);
  });

  it('checks each table independently in a longer document', () => {
    const input = [
      '# Guide',
      '',
      '| First | Second |',
      '| --- | --- |',
      '| one | two |',
      '',
      'Some prose between tables.',
      '',
      '| First | Second |',
      '| --- | --- |',
      '| one | two | three |',
      '',
      '| Third | Fourth |',
      '| --- | --- |',
      '| ok | ok |'
    ].join('\n');
    expect(lintText('table-row-width', input).map((finding) => finding.line)).toEqual([11]);
  });
});
