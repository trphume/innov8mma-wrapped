import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

// Every test makes a real commit, in a throwaway copy of this project with its hooks on.
// Fake keys and addresses are put together here from parts, or the guard would refuse this file.

const project = process.cwd();
const copy = mkdtempSync(path.join(tmpdir(), 'innov8-guard-'));
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))),
  MISE_TRUSTED_CONFIG_PATHS: copy,
};

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: copy, env, encoding: 'utf8', stdio: 'pipe' });

function write(file: string, content: string | Buffer) {
  mkdirSync(path.dirname(path.join(copy, file)), { recursive: true });
  writeFileSync(path.join(copy, file), content);
}

/** Adds the files by force, as someone in a hurry would, and commits them. */
function commit(...files: string[]) {
  git('add', '--force', '--', ...files);
  const { status, stdout, stderr } = spawnSync('git', ['commit', '-m', 'test'], {
    cwd: copy,
    env,
    encoding: 'utf8',
  });
  return { accepted: status === 0, output: stdout + stderr };
}

type Result = { accepted: boolean; output: unknown };
const ACCEPTED: Result = { accepted: true, output: expect.any(String) };
const refusedFor = (reason: string): Result => ({
  accepted: false,
  output: expect.stringContaining(reason),
});

beforeAll(() => {
  const files = execFileSync('git', ['ls-files', '-z', '-co', '--exclude-standard'], {
    encoding: 'utf8',
  })
    .split('\0')
    .filter((file) => file && existsSync(file));
  for (const file of files) cpSync(path.join(project, file), path.join(copy, file));
  symlinkSync(path.join(project, 'node_modules'), path.join(copy, 'node_modules'));

  git('init', '--quiet');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test');
  execFileSync('node_modules/.bin/lefthook', ['install'], { cwd: copy, env, stdio: 'pipe' });
  git('add', '--force', '--', ...files);
  git('commit', '--quiet', '--no-verify', '-m', 'the project');
}, 30_000);

beforeEach(() => {
  git('reset', '--quiet', '--hard');
  git('clean', '--quiet', '-ffd', '--exclude=node_modules');
});

afterAll(() => rmSync(copy, { recursive: true, force: true }));

test("the project's own files are accepted, with those of every invented member", () => {
  git('rm', '--cached', '--quiet', '-r', 'data/personas');
  git('commit', '--quiet', '--no-verify', '-m', 'without members');

  expect(commit('data/personas')).toEqual(ACCEPTED);
  expect(git('show', '--name-only', '--format=')).toContain('gi-after-work.csv');
});

test('a key is refused, and not repeated on the screen', () => {
  const key = ['ghp', 'x7Kq2mVb9TzR4wLn8YcD3sFh6JgP1aEu5BoX'].join('_');
  write('src/settings.ts', `export const token = '${key}';\n`);

  const result = commit('src/settings.ts');

  expect(result).toEqual(refusedFor('src/settings.ts'));
  expect(result.output).not.toContain(key);
});

test('an email address is refused, in a file or in its name', () => {
  const address = ['somchai.p', 'mail.co.th'].join('@');
  write('docs/contact.md', `# Help\n\nAsk you@example.com or ${address} about it.\n`);
  write(`docs/${address}.md`, '# Help\n');

  const result = commit('docs');

  expect(result).toEqual(refusedFor('docs/contact.md:3 has an email address'));
  expect(result).toEqual(refusedFor(`docs/${address}.md has an email address in its name`));
});

test('what only looks like an email address is accepted', () => {
  write('public/dog@2x.png', 'not really a picture');
  // The bytes of a picture can look like an address by chance.
  write('public/dog.png', Buffer.from(`\u0089PNG\u0000${['x', 'y.co'].join('@')}`, 'latin1'));
  write(
    'docs/links.md',
    '# Links\n\n- git@github.com:someone/something.git\n- you@example.com\n- tool@1.0.0-alpha.beta\n',
  );

  expect(commit('public', 'docs/links.md')).toEqual(ACCEPTED);
});

test('the folders that are not public are refused, even when they are added by force', () => {
  const files = [
    'private/notes.txt',
    'data/Private/notes.txt',
    '.claude/settings.json',
    '.scratch/wrapped-2026/spec.md',
  ];
  for (const file of files) write(file, '{}\n');

  const result = commit(...files);

  for (const file of files) {
    expect(result).toEqual(refusedFor(`${file} is in a folder that is not public`));
  }
});

test('.scratch is refused as the git repository that it is', () => {
  write('.scratch/spec.md', '# Spec\n');
  const inScratch = ['-C', '.scratch', '-c', 'user.name=Test', '-c', 'user.email=test'];
  git(...inScratch, 'init', '--quiet');
  git(...inScratch, 'add', '.');
  git(...inScratch, 'commit', '--quiet', '-m', 'notes');

  expect(commit('.scratch')).toEqual(refusedFor('.scratch is in a folder that is not public'));
});

// An invented member's file without the mark that says so looks just like a real export.
const invented = readFileSync('data/personas/just-started/just-started.csv', 'utf8');
const unmarked = invented.replaceAll('sim_', '');

test('a member export is refused, whatever its name, place or shape', () => {
  const rows = unmarked.trim().split('\n').slice(1);
  const otherDates = unmarked.replaceAll(
    /2026-(\d\d)-(\d\d) (\d+):(\d\d) [AP]M/g,
    '$2/$1/2026 $3:$4',
  );
  const files: Record<string, string | Buffer> = {
    'my-classes.csv': unmarked,
    'docs/notes.txt': unmarked,
    'data/personas/just-started/just-started.csv': unmarked,

    'saved/semicolons.csv': otherDates.replaceAll(',', ';').replaceAll('\n', '\r\n'),
    'saved/quoted.csv': otherDates.replaceAll(/[^,\n]+/g, '"$&"'),
    'saved/old-mac.csv': unmarked.replaceAll('\n', '\r'),
    'saved/dates-as-numbers.csv': unmarked.replaceAll(/2026-[^,]*M/g, '46336.7'),
    'saved/blank-line.csv': unmarked.replaceAll(/2026-[^,]*M/g, '46336.7').replace('\n', '\n\n'),
    'saved/month-names.csv': rows.join('\n').replaceAll(/2026-[^,]*M/g, '10-Nov-26 4:47 PM'),
    'saved/unicode.txt': Buffer.from(`\uFEFF${otherDates.replaceAll(',', '\t')}`, 'utf16le'),
    'saved/unicode-swapped.txt': Buffer.from(`\uFEFF${otherDates}`, 'utf16le').swap16(),

    'pasted/one-line.ts': `export const csv = ${JSON.stringify(unmarked)};\n`,
    'pasted/rows.json': JSON.stringify(rows.map((row) => row.split(','))),
    'pasted/table.md': rows.map((row) => `| ${row.replaceAll(',', ' | ')} |`).join('\n'),
    'pasted/some-columns.txt': rows.map((row) => row.split(',').slice(1, 4).join('\t')).join('\n'),
  };
  for (const [file, content] of Object.entries(files)) write(file, content);

  const { accepted, output } = commit(...Object.keys(files));

  expect(accepted).toBe(false);
  const missed = Object.keys(files).filter(
    (file) => !output.includes(`${file} has rows of a member export`),
  );
  expect(missed).toEqual([]);
});

test('zips and spreadsheet files are refused, because nobody can see what is in them', () => {
  const files = {
    'classes.xlsx': 'PK\u0003\u0004',
    'classes.xls': '\u00D0\u00CF\u0011\u00E0',
    'classes.csv.gz': '\u001F\u008B',
  };
  for (const [file, start] of Object.entries(files)) {
    write(file, Buffer.from(`${start}\u0000 and the rest`, 'latin1'));
  }

  const result = commit(...Object.keys(files));

  for (const file of Object.keys(files)) {
    expect(result).toEqual(refusedFor(`${file} is a zip or a spreadsheet file`));
  }
});

test('a new invented member, and code that only names the columns, are accepted', () => {
  const header = invented.split('\n', 1).join();
  write('data/personas/new-member/new-member.csv', invented);
  write('tools/columns.mjs', `const columns = '${header}';\nconsole.log('Columns', columns);\n`);

  expect(commit('data/personas/new-member', 'tools/columns.mjs')).toEqual(ACCEPTED);
});

test('changed files are formatted before they are committed', () => {
  write('src/messy.ts', 'export const dog = {name:"Guard dog"}');

  expect(commit('src/messy.ts')).toEqual(ACCEPTED);
  expect(git('show', 'HEAD:src/messy.ts')).toBe("export const dog = { name: 'Guard dog' };\n");
});

test('a change that breaks a lint rule is refused', () => {
  write(
    'src/careless.ts',
    'async function save() {\n  await fetch("/");\n}\n\nexport function done() {\n  save();\n}\n',
  );

  expect(commit('src/careless.ts')).toEqual(refusedFor('no-floating-promises'));
});
