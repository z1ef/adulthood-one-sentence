// Adulthood, Reviewed in One Sentence — make.fun entry.
//
// One sentence, written as a product review of being a grown-up. The
// joke is a single image, not a list of complaints: adulthood sells
// itself as a free trial that quietly converts to a paid plan at
// eighteen, and the only customer support on that plan is you,
// googling your own symptoms at 2 a.m. The line is fixed text — no
// randomness, no clock, no network — so every run writes the exact
// same bytes.
//
// The program writes the line to entry.txt inside the output
// directory (MAKEFUN_OUTPUT_DIR, default /output), then reads the
// file back and proves it holds exactly that line: one line, a
// trailing newline, 1–280 characters.
//
// Output gate (the contract the grader checks): the file must hold
// exactly the 128-character review above and nothing else — one
// line, 1–280 characters, plain ASCII, terminated by exactly one
// LF byte. No trailing spaces, no second newline, no extra output.

import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry. 128 characters, 128 bytes (plain ASCII).
const REVIEW =
  "Adulthood: the free trial ended at eighteen, and the paid plan's customer support is just me, googling my own symptoms at 2 a.m.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

// Collect every problem with a candidate line so a bad line fails
// with all of its reasons at once instead of one at a time.
function problemsWith(line: string): string[] {
  const problems: string[] = [];
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    problems.push(`length ${line.length} is outside ${MIN_CHARS}–${MAX_CHARS} characters`);
  }
  if (line.trim().length === 0) {
    problems.push('line is blank');
  }
  if (line !== line.trim()) {
    problems.push('line has leading or trailing whitespace');
  }
  if (line.includes('\n') || line.includes('\r')) {
    problems.push('line spans more than one line');
  }
  return problems;
}

function fail(message: string): never {
  throw new Error(message);
}

function main(): void {
  const problems = problemsWith(REVIEW);
  if (problems.length > 0) {
    fail(`entry line is invalid: ${problems.join('; ')}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, 'entry.txt');

  const expected = REVIEW + '\n';
  writeFileSync(target, expected, 'utf8');

  // Verification round trip: read the file back and check it four
  // independent ways — content, shape, size on disk, and raw bytes.
  const written = readFileSync(target, 'utf8');
  if (written !== expected) {
    fail('verification failed: entry.txt content does not match the review');
  }

  const rows = written.split('\n');
  if (rows.length !== 2 || rows[0] !== REVIEW || rows[1] !== '') {
    fail('verification failed: entry.txt is not exactly one line plus a trailing newline');
  }
  if (rows[0].length < MIN_CHARS || rows[0].length > MAX_CHARS) {
    fail(`verification failed: entry line is ${rows[0].length} characters`);
  }

  const size = statSync(target).size;
  const expectedSize = Buffer.byteLength(expected, 'utf8');
  if (size !== expectedSize) {
    fail(`verification failed: entry.txt is ${size} bytes, expected ${expectedSize}`);
  }

  // Fourth check, on the raw bytes: the file must end with exactly
  // one LF and nothing after it, so a stray extra newline or a
  // missing terminator cannot slip past the string comparisons.
  const raw = readFileSync(target);
  if (raw.length === 0 || raw[raw.length - 1] !== 0x0a) {
    fail('verification failed: entry.txt does not end with a newline byte');
  }
  if (raw.length > 1 && raw[raw.length - 2] === 0x0a) {
    fail('verification failed: entry.txt ends with more than one newline');
  }

  console.log(
    `wrote ${target}: ${REVIEW.length} characters, ${Buffer.byteLength(REVIEW, 'utf8')} bytes, verified`,
  );
}

main();
