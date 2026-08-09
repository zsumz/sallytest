import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

interface PackFile {
    path: string;
}

interface PackReport {
    files: PackFile[];
    name: string;
    version: string;
}

const EXPECTED_FILES = [
    'LICENSE',
    'README.md',
    'SECURITY.md',
    'dist/index.d.ts',
    'dist/index.js',
    'package.json',
] as const;

const manifest = object(JSON.parse(readFileSync('package.json', 'utf8')));
const rawReport: unknown = JSON.parse(execFileSync(
    'npm',
    ['pack', '--dry-run', '--json', '--ignore-scripts'],
    { encoding: 'utf8' },
));
const reports = Array.isArray(rawReport)
    ? rawReport
    : Object.values(object(rawReport));

if (reports.length !== 1) {
    throw new Error(`Expected one npm pack report, received ${String(reports.length)}.`);
}

const report = packReport(reports[0]);
if (report.name !== manifest.name) {
    throw new Error(`Packed name ${report.name} does not match package.json.`);
}
if (report.version !== manifest.version) {
    throw new Error(`Packed version ${report.version} does not match package.json.`);
}

const files = report.files.map((file) => file.path).sort();
if (JSON.stringify(files) !== JSON.stringify(EXPECTED_FILES)) {
    throw new Error(`Packed files differ from the public contract: ${files.join(', ')}.`);
}

function object(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === 'object'
        ? value as Record<string, unknown>
        : {};
}

function packReport(value: unknown): PackReport {
    const candidate = object(value);
    const files = Array.isArray(candidate.files)
        ? candidate.files.map((file) => {
            const entry = object(file);
            return { path: typeof entry.path === 'string' ? entry.path : '' };
        })
        : [];
    return {
        files,
        name: typeof candidate.name === 'string' ? candidate.name : '',
        version: typeof candidate.version === 'string' ? candidate.version : '',
    };
}
