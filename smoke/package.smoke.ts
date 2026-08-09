import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';

const tarball = process.env.SALLYPORT_TARBALL;
assert.ok(tarball, 'SALLYPORT_TARBALL is required.');
assert.ok(isAbsolute(tarball), 'SALLYPORT_TARBALL must be absolute.');

const work = mkdtempSync(join(tmpdir(), 'sallytest-'));
const cache = join(work, '.npm-cache');
const require = createRequire(import.meta.url);
const typescript = resolve(dirname(require.resolve('typescript/package.json')), 'bin', 'tsc');

try {
    writeFileSync(
        join(work, 'package.json'),
        `${JSON.stringify({ private: true, type: 'module' }, null, 2)}\n`,
    );
    writeFileSync(
        join(work, 'tsconfig.json'),
        `${JSON.stringify({
            compilerOptions: {
                module: 'NodeNext',
                moduleResolution: 'NodeNext',
                outDir: 'dist',
                strict: true,
                target: 'ES2022',
            },
            include: ['consumer.ts'],
        }, null, 2)}\n`,
    );
    writeFileSync(join(work, 'consumer.ts'), [
        'import { fixture, type SallytestFixture } from \'sallytest\';',
        '',
        'const accepted: SallytestFixture = fixture;',
        'const name: \'sallytest\' = accepted.name;',
        'const protocol: \'sallyport/0.1\' = accepted.protocol;',
        'console.log(`${name}:${protocol}`);',
        '',
    ].join('\n'));

    execFileSync('npm', [
        'install',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--no-package-lock',
        '--cache',
        cache,
        tarball,
    ], { cwd: work, stdio: 'inherit' });
    execFileSync(process.execPath, [typescript, '--project', 'tsconfig.json'], {
        cwd: work,
        stdio: 'inherit',
    });
    const output = execFileSync(process.execPath, ['dist/consumer.js'], {
        cwd: work,
        encoding: 'utf8',
    });
    assert.equal(output, 'sallytest:sallyport/0.1\n');
} finally {
    rmSync(work, { force: true, recursive: true });
}
