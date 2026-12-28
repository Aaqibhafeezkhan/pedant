import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cli = resolve('dist/cli.js');

function execute(args, cwd = process.cwd()) {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

function run(args, expected, cwd = process.cwd()) {
  const result = execute(args, cwd);
  if (result.status !== expected)
    throw new Error(
      [
        `pedant ${args.join(' ')} returned ${result.status}, expected ${expected}`,
        result.stdout,
        result.stderr
      ].join('\n')
    );
  return result;
}

function diagnosticsOf(result) {
  return JSON.parse(result.stdout).flatMap((file) => file.diagnostics);
}

run(['check', resolve('AGENTS.md'), resolve('examples/AGENTS.good.md')], 0);

const ruleOutput = run(['rules'], 0).stdout;
const ruleDefaults = ruleOutput
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [id, severity] = line.split(/\s+/);
    return { id, severity };
  });
const ruleIds = ruleDefaults.map((rule) => rule.id);
if (ruleIds.length === 0) throw new Error('The rule registry is empty.');

const enabledWorkspace = await mkdtemp(join(tmpdir(), 'pedant-self-check-config-'));
try {
  const enabledConfig = join(enabledWorkspace, 'pedant.config.json');
  const rules = Object.fromEntries(
    ruleDefaults.map(({ id, severity }) => [id, severity === 'off' ? 'warn' : severity])
  );
  await writeFile(enabledConfig, JSON.stringify({ rules }));

  const enabledChecks = run(
    [
      'check',
      '--format',
      'json',
      '--config',
      enabledConfig,
      resolve('AGENTS.md'),
      resolve('examples/AGENTS.good.md')
    ],
    0
  );
  if (JSON.parse(enabledChecks.stdout).some((file) => file.diagnostics.length > 0))
    throw new Error('The good example must stay clean when opt-in rules are enabled.');

  const defaultBadJson = run(['check', '--format', 'json', resolve('examples/AGENTS.bad.md')], 1);
  const optInRules = new Set(
    ruleDefaults.filter((rule) => rule.severity === 'off').map((rule) => rule.id)
  );
  if (diagnosticsOf(defaultBadJson).some((finding) => optInRules.has(finding.ruleId)))
    throw new Error('Opt-in rules must stay off in the default configuration.');

  const badJson = run(
    ['check', '--format', 'json', '--config', enabledConfig, resolve('examples/AGENTS.bad.md')],
    1
  );
  const detectedRules = new Set(diagnosticsOf(badJson).map((finding) => finding.ruleId));
  const missingRules = ruleIds.filter((id) => !detectedRules.has(id));
  if (missingRules.length > 0) {
    throw new Error(
      `The bad example does not exercise every registered rule: ${missingRules.join(', ')}`
    );
  }

  const badText = run(
    ['check', '--no-color', '--config', enabledConfig, resolve('examples/AGENTS.bad.md')],
    1
  ).stdout;
  if (badText.includes('\u001b[')) {
    throw new Error('--no-color output must not contain ANSI escapes.');
  }
} finally {
  await rm(enabledWorkspace, { recursive: true, force: true });
}

const explanation = run(['explain', ruleIds[0]], 0).stdout;
if (!explanation.includes(ruleIds[0])) {
  throw new Error('The explain command did not identify its rule.');
}

const generatorWorkspace = await mkdtemp(join(tmpdir(), 'pedant-rule-generator-'));
try {
  const sourceRules = join(generatorWorkspace, 'src/rules');
  await mkdir(sourceRules, { recursive: true });
  await mkdir(join(generatorWorkspace, 'test/rules'), { recursive: true });
  await mkdir(join(generatorWorkspace, 'docs/rules'), { recursive: true });
  for (const filename of await readdir(resolve('src/rules'))) {
    if (filename.endsWith('.ts'))
      await copyFile(resolve('src/rules', filename), join(sourceRules, filename));
  }
  const generator = spawnSync(
    process.execPath,
    [resolve('scripts/new-rule.mjs'), 'self-check-generated-rule'],
    { cwd: generatorWorkspace, encoding: 'utf8' }
  );
  if (generator.error) throw generator.error;
  if (generator.status !== 0)
    throw new Error(
      `new-rule generator returned ${generator.status}\n${generator.stdout}\n${generator.stderr}`
    );
  const [rule, test, registry, documentation, catalog] = await Promise.all([
    readFile(join(sourceRules, 'self-check-generated-rule.ts'), 'utf8'),
    readFile(join(generatorWorkspace, 'test/rules/self-check-generated-rule.test.ts'), 'utf8'),
    readFile(join(sourceRules, 'index.ts'), 'utf8'),
    readFile(join(generatorWorkspace, 'docs/rules/self-check-generated-rule.md'), 'utf8'),
    readFile(join(generatorWorkspace, 'docs/rules/README.md'), 'utf8')
  ]);
  if (!rule.includes("id: 'self-check-generated-rule'"))
    throw new Error('The new-rule generator did not create the expected rule source.');
  if (!test.includes("describe('self-check-generated-rule'"))
    throw new Error('The new-rule generator did not create the expected rule test.');
  if (!registry.includes('selfCheckGeneratedRule'))
    throw new Error('The new-rule generator did not update the registry.');
  if (!documentation.includes('# self-check-generated-rule'))
    throw new Error('The new-rule generator did not create rule documentation.');
  if (!catalog.includes('[self-check-generated-rule]'))
    throw new Error('The new-rule generator did not update the rule catalog.');
} finally {
  await rm(generatorWorkspace, { recursive: true, force: true });
}

const temporaryDirectory = await mkdtemp(join(tmpdir(), 'pedant-self-check-'));
try {
  run(['init'], 0, temporaryDirectory);
  const configuration = JSON.parse(
    await readFile(join(temporaryDirectory, 'pedant.config.json'), 'utf8')
  );
  if (ruleIds.some((id) => !(id in configuration.rules)))
    throw new Error('The generated configuration must include every registered rule.');
  run(['init'], 2, temporaryDirectory);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
