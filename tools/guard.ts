// Refuses anything that must never reach this public repository.
//   node tools/guard.ts     checks every file as it is about to be committed
import { execFileSync, spawnSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PRIVATE_FOLDERS = new Set(['private', '.claude', '.scratch']);

const EMAIL_ADDRESS = /[\w.%+-]+@(?:[a-z\d-]+\.)+[a-z]{2,}/gi;
// Not a person's address: a version, a double-size picture, a git link and the example domains.
// An address that is meant to be public can be added here.
const HARMLESS_ADDRESS = /@\d+\.\d|@\dx\.|^git@|@example\.(?:com|org|net)$/i;

// Zip, which is also what .xlsx and .numbers are, then old Excel, then gzip.
const PACKED = ['PK\u0003\u0004', '\u00D0\u00CF\u0011\u00E0', '\u001F\u008B'];

// A row of a member export is a day, a time and a class, in any format. The timetable and the
// picks of the invented members have a T between the day and the time, so they are not rows.
const DAY_AND_TIME = /\d[-/. ](?:\d{1,2}|[a-z]{3})[-/. ]\d{2,4},?\s+\d{1,2}:\d\d/i;
const CLASS = /jiu.?jitsu|muay.?thai|\bmma\b|open mat|wrestling/i;
// If a spreadsheet turned the times into something else, the names of the columns give it away.
const HEADER = /(^|[,;\t])\s*"?checkin_datetime"?\s*([,;\t]|$)/;
// tools/persona.mjs marks every row of an invented member with this.
const INVENTED = /\bsim_[\da-f]{24}\b/;

function findAddress(text: string): string | undefined {
  return text.match(EMAIL_ADDRESS)?.find((address) => !HARMLESS_ADDRESS.test(address));
}

function hasExportRows(text: string): boolean {
  let header: { separator: string; width: number } | undefined;
  // Code holds a whole file on one line, with `\n` written out.
  for (const line of text.split(/[\r\n]+|\\r|\\n/)) {
    const [, before, after] = HEADER.exec(line) ?? [];
    const separator = before || after;
    if (separator) {
      header = { separator, width: line.split(separator).length };
      continue;
    }
    // Rows follow their header directly, and are at least as wide.
    if (header && line.split(header.separator).length < header.width) header = undefined;
    const isRow = header !== undefined || (DAY_AND_TIME.test(line) && CLASS.test(line));
    if (isRow && !INVENTED.test(line)) return true;
  }
  return false;
}

function problemsInPath(file: string): string[] {
  const problems = [];
  if (file.split('/').some((name) => PRIVATE_FOLDERS.has(name.toLowerCase()))) {
    problems.push(`${file} is in a folder that is not public`);
  }
  if (findAddress(file)) problems.push(`${file} has an email address in its name`);
  return problems;
}

function problemsInContents(file: string, bytes: Buffer): string[] {
  const start = bytes.toString('latin1', 0, 4);
  if (PACKED.some((mark) => start.startsWith(mark))) {
    return [`${file} is a zip or a spreadsheet file, and nobody can see what is in it`];
  }

  // Text saved as UTF-16 is plain text with a zero in every other byte. Pictures and fonts have
  // zeros too, and their bytes can look like an address by chance.
  const hasZeros = bytes.includes(0);
  const isBinary = hasZeros && !/^(?:\u00FF\u00FE|\u00FE\u00FF)/.test(start);
  const text = hasZeros ? bytes.toString('latin1').replaceAll('\0', '') : bytes.toString('utf8');

  const problems = [];
  if (hasExportRows(text)) problems.push(`${file} has rows of a member export`);
  if (!isBinary) {
    for (const [i, line] of text.split('\n').entries()) {
      if (findAddress(line)) problems.push(`${file}:${i + 1} has an email address`);
    }
  }
  return problems;
}

function hasKeys(folder: string): boolean {
  const { error, status } = spawnSync(
    'betterleaks',
    ['filesystem', '.', '--redact', '--no-banner', '--no-allow-signatures', '--log-level=error'],
    { cwd: folder, stdio: 'inherit' },
  );
  if (error) throw new Error('Betterleaks did not start. Run `mise run setup`.', { cause: error });
  return status !== 0;
}

// Reads what is staged, not what is on disk, because the two can differ. All of it, not only what
// changed, so that the same command also checks a finished commit.
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);
const staged = mkdtempSync(path.join(tmpdir(), 'innov8-staged-'));
try {
  // Without core.symlinks a link is written as a file that holds its target.
  const checkout = ['-c', 'core.symlinks=false', 'checkout-index', '--all'];
  execFileSync('git', [...checkout, `--prefix=${staged}/`]);

  const problems = files.flatMap((file) => {
    const stagedFile = path.join(staged, file);
    // A repository inside this one is staged as a bare name, without any files.
    const contents = lstatSync(stagedFile).isFile() ? readFileSync(stagedFile) : Buffer.alloc(0);
    return [...problemsInPath(file), ...problemsInContents(file, contents)];
  });
  for (const problem of problems) console.error(`Refused: ${problem}`);
  if (hasKeys(staged) || problems.length > 0) process.exitCode = 1;
} finally {
  rmSync(staged, { recursive: true, force: true });
}
