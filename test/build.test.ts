import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from '../src/github.ts';
import { house, rows } from '../src/house.ts';
import { panel, plateWidths } from '../src/panel.ts';
import { readme } from '../src/readme.ts';
import type { CV, Room } from '../src/types.ts';

const cv = (): CV => JSON.parse(readFileSync(new URL('../cv.json', import.meta.url), 'utf8'));
const half = { scene: 'futures', size: 'half' } as Room, wide = { scene: 'futures', size: 'wide' } as Room;

test('half rooms share a row, others stand alone', () => {
  assert.deepEqual(rows([wide, half, half, half, wide]).map((r) => r.length), [1, 2, 1, 1]);
});

test('images never contain NaN and load nothing from outside', () => {
  for (const s of [house(cv(), null), panel(cv())]) {
    assert.doesNotMatch(s, /NaN|undefined|href=|<text/);
  }
});

test('the contribution count appears only when GitHub supplied it', () => {
  const act = { total: 1234, weeks: Array.from({ length: 53 }, (_, i) => i) };
  assert.ok(house(cv(), act).length > house(cv(), null).length);
  assert.doesNotMatch(house(cv(), { total: 0, weeks: Array(53).fill(0) }), /NaN/);
});

test('GitHub data is summed by week, and an error stops the build', () => {
  const weeks = [{ contributionDays: [{ contributionCount: 2 }, { contributionCount: 3 }] }, { contributionDays: [{ contributionCount: 4 }] }];
  const ok = { data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 9, weeks } } } } };
  assert.deepEqual(parse(ok), { total: 9, weeks: [5, 4] });
  assert.throws(() => parse({ errors: [{ message: 'nope' }] }), /nope/);
});

test('mistakes in cv.json are named', () => {
  const a = cv(); a.floors[0].wall = 'plaid';
  assert.throws(() => house(a, null), /Unknown wall "plaid" on CTMEDTECH/);
  const b = cv(); b.floors[1].rooms[0].text = 'far too long '.repeat(12);
  assert.throws(() => house(b, null), /WhatsApp expense bot/);
});

test('the README holds every job as text, newest first', () => {
  const md = readme(cv()), at = cv().floors.map((f) => md.indexOf(`### ${f.company}`));
  assert.ok(at.every((n) => n > 0));
  assert.deepEqual(at, [...at].sort((x, y) => x - y));
  assert.ok(plateWidths(['a', 'bb', 'ccc']).reduce((x, y) => x + y, 0) <= 100);
});

test('the lift starts at the top floor, only goes down, then returns', () => {
  const ride = house(cv(), null).match(/@keyframes ride\{(.*?\})\}/)![1];
  const ys = [...ride.matchAll(/translateY\((-?[\d.]+)px\)/g)].map((m) => Number(m[1]));
  assert.equal(ys.length, cv().floors.length + 1);
  assert.equal(ys[0], 0);
  assert.equal(ys.at(-1), 0);
  const down = ys.slice(0, -1);
  assert.ok(down.every((y, i) => !i || y > down[i - 1]));
});
