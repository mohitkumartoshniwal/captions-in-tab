import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testArtifactsRoot } from '../tests/artifact-paths.ts';

const cli = fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url));
const result = spawnSync(
  process.execPath,
  [cli, 'show-report', join(testArtifactsRoot, 'e2e', 'report'), ...process.argv.slice(2)],
  { stdio: 'inherit' }
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
