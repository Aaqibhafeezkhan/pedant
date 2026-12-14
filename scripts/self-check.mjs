import process from 'node:process';
import { spawnSync } from 'node:child_process';

function run(args, expected) {
  const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
  if (result.status !== expected)
    throw new Error(
      `${args.join(' ')} returned ${result.status}, expected ${expected}\n${result.stdout}\n${result.stderr}`
    );
}
run(['dist/cli.js', 'check', 'AGENTS.md', 'examples/AGENTS.good.md'], 0);
run(['dist/cli.js', 'check', '--no-color', 'examples/AGENTS.bad.md'], 1);
