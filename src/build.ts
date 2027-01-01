// npm run build                    draws from cv.json alone
// GITHUB_TOKEN=... npm run build   also draws the skyline from your last year on GitHub
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { activity } from './github.ts';
import { house } from './house.ts';
import { panel, plate, plateWidths } from './panel.ts';
import { readme } from './readme.ts';
import type { CV } from './types.ts';

const root = new URL('../', import.meta.url);
const cv: CV = JSON.parse(readFileSync(new URL('cv.json', root), 'utf8'));
const user = process.env.GITHUB_REPOSITORY_OWNER ?? 'gwang08', token = process.env.GITHUB_TOKEN;
const act = token ? await activity(user, token) : null;

// Draw everything first, so a mistake in cv.json leaves the old files untouched.
const ws = plateWidths(cv.links.map((l) => l.label));
const files: Record<string, string> = {
  'assets/house.svg': house(cv, act),
  'assets/panel.svg': panel(cv),
  ...Object.fromEntries(cv.links.map((l, i) => [`assets/${l.file}.svg`, plate(l.label, ws[i])])),
  'README.md': readme(cv),
};
mkdirSync(new URL('assets/', root), { recursive: true });
for (const [name, body] of Object.entries(files)) {
  writeFileSync(new URL(name, root), body);
  console.log(`${name}  ${(body.length / 1024).toFixed(0)} KB`);
}
