// House style for everything a reader sees: no dash joins and no semicolons.
// Both read as machine-written in German prose, and both crept back in more than
// once. The check runs on the source, so it also covers JSX text and strings that
// only appear for rare profiles. Comments are skipped, they are not shown.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...sources(path));
    else if (/\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry)) out.push(path);
  }
  return out;
}

/** Source with comments blanked out, line numbers kept. */
function withoutComments(src: string): string[] {
  const noBlocks = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  return noBlocks.split('\n').map((line) => line.replace(/(^|\s)\/\/.*$/, '$1'));
}

const DASH = /—|\s–\s/;
/** A semicolon between words inside a string literal or JSX text, not code. */
const PROSE_SEMICOLON = /[A-Za-zÄÖÜäöüß)“"]; [A-Za-zÄÖÜäöüß„]/;

function findings() {
  const hits: string[] = [];
  for (const file of sources(ROOT)) {
    const rel = relative(ROOT, file);
    withoutComments(readFileSync(file, 'utf8')).forEach((line, i) => {
      if (DASH.test(line)) hits.push(`${rel}:${i + 1} dash: ${line.trim().slice(0, 90)}`);
      const literals = [...line.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => m[1] ?? m[2]);
      const jsxText = /^\s*[A-ZÄÖÜa-zäöü„(][^=<>{}]*$/.test(line) ? [line] : [];
      for (const text of [...literals, ...jsxText]) {
        if (PROSE_SEMICOLON.test(text)) hits.push(`${rel}:${i + 1} semicolon: ${text.trim().slice(0, 90)}`);
      }
    });
  }
  return hits;
}

describe('copy style', () => {
  it('has no dash joins or semicolons in anything shown to readers', () => {
    expect(findings()).toEqual([]);
  });
});
