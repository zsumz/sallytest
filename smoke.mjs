import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const tarball = process.env.SALLYPORT_TARBALL;
assert.ok(tarball, 'SALLYPORT_TARBALL is required.');
assert.ok(path.isAbsolute(tarball), 'SALLYPORT_TARBALL must be absolute.');

const fixture = mkdtempSync(path.join(tmpdir(), 'sallytest-'));
try {
    writeFileSync(
        path.join(fixture, 'package.json'),
        `${JSON.stringify({ private: true, type: 'module' }, null, 2)}\n`,
    );
    execFileSync('npm', [
        'install',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--cache',
        path.join(fixture, '.npm-cache'),
        tarball,
    ], { cwd: fixture, stdio: 'inherit' });
    execFileSync(process.execPath, [
        '--input-type=module',
        '--eval',
        "import { fixture } from 'sallytest'; if (fixture !== 'sallytest') process.exit(1);",
    ], { cwd: fixture, stdio: 'inherit' });
} finally {
    rmSync(fixture, { force: true, recursive: true });
}
