import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const npmCliCandidates = [
  join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
];
const npmCli = npmCliCandidates.find((candidate) => existsSync(candidate));
const runNpm = (args, options) => {
  if (process.platform !== 'win32') return execFileSync('npm', args, options);
  if (npmCli) return execFileSync(process.execPath, [npmCli, ...args], options);
  throw new Error('npm CLI was not found next to Node.js');
};
const smokeDir = mkdtempSync(join(tmpdir(), 'vue-clampy-smoke-'));

try {
  const archive = process.argv[2];
  let tarball = archive && resolve(archive);
  if (!tarball) {
    const packed = runNpm(['pack', '--json', '--ignore-scripts', '--pack-destination', smokeDir], {
      cwd: projectDir,
      encoding: 'utf8'
    });
    tarball = join(smokeDir, JSON.parse(packed)[0].filename);
  }
  runNpm(['init', '--yes'], { cwd: smokeDir, stdio: 'ignore' });
  runNpm(['install', '--ignore-scripts', '--no-package-lock', tarball], {
    cwd: smokeDir,
    stdio: 'inherit'
  });

  const smokeFile = join(smokeDir, 'api-smoke.cjs');
  writeFileSync(smokeFile, `
    const plugin = require('@clampy-js/vue-clampy');
    if (!plugin || typeof plugin.install !== 'function' || typeof plugin.clampy !== 'function') {
      throw new Error('plugin install/clamp API missing');
    }
    if (typeof plugin.inserted !== 'function' || typeof plugin.unbind !== 'function') {
      throw new Error('directive lifecycle API missing');
    }
    console.log('archive API smoke passed');
  `);
  execFileSync(process.execPath, [smokeFile], { cwd: smokeDir, stdio: 'inherit' });
  const packageJson = JSON.parse(readFileSync(join(smokeDir, 'node_modules/@clampy-js/vue-clampy/package.json')));
  if (packageJson.main !== 'vue-clampy.js') throw new Error('published main path changed');
} finally {
  rmSync(smokeDir, { force: true, recursive: true });
}
