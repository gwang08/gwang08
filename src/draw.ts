// Shared drawing helpers. A README image cannot load web fonts, so every piece of text becomes an outline.
import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';

export const W = 840;
export const INK = '#2a1436', WHITE = '#fff9f2', RED = '#ff5533', YELLOW = '#ffc53d', BLUE = '#1c4fb0', GREEN = '#17856b', PINK = '#f29bb7';

const load = (file: string) => {
  const b = readFileSync(new URL(`../fonts/${file}`, import.meta.url));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const FONTS = {
  sign: load('Bungee-Regular.ttf'),
  regular: load('BeVietnamPro-Regular.ttf'),
  semi: load('BeVietnamPro-SemiBold.ttf'),
  bold: load('BeVietnamPro-Bold.ttf'),
};
export type Face = keyof typeof FONTS;
type Anchor = 'start' | 'middle' | 'end';

export const n1 = (v: number) => String(Math.round(v * 10) / 10);
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const width = (s: string, face: Face, size: number): number => FONTS[face].getAdvanceWidth(s, size);

/** Outlined text. `y` is the baseline. */
export function text(s: string, face: Face, size: number, x: number, y: number, fill: string, anchor: Anchor = 'start', extra = ''): string {
  for (const ch of s) if (ch !== ' ' && FONTS[face].charToGlyphIndex(ch) === 0) throw new Error(`"${ch}" is missing from the ${face} font (in "${s}")`);
  const w = width(s, face, size);
  const left = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
  return `<path transform="translate(${n1(left)} ${n1(y)})" d="${FONTS[face].getPath(s, 0, 0, size).toPathData(1)}" fill="${fill}" ${extra}/>`;
}

export function wrap(s: string, face: Face, size: number, limit: number): string[] {
  const lines: string[] = [];
  for (const word of s.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && width(`${last} ${word}`, face, size) <= limit) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export const lines = (ls: string[], face: Face, size: number, x: number, y: number, lead: number, fill: string) =>
  ls.map((l, i) => text(l, face, size, x, y + i * lead, fill)).join('');

/** Largest size, up to `size`, at which the text fits in `limit`. */
export function fit(s: string, face: Face, size: number, limit: number): number {
  return Math.min(size, (size * limit) / width(s, face, size));
}

// Shapes: filled and outlined in ink unless told otherwise.
const line = (w: number, c = INK) => (w ? `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '');
export const box = (x: number, y: number, w: number, h: number, fill: string, r = 0, s = 3) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" ${r ? `rx="${r}"` : ''} fill="${fill}" ${line(s)}/>`;
export const disc = (x: number, y: number, r: number, fill: string, s = 3) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" ${line(s)}/>`;
export const ring = (x: number, y: number, r: number, c: string, s: number) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" ${line(s, c)}/>`;
export const shape = (d: string, fill: string, s = 3) => `<path d="${d}" fill="${fill}" ${line(s)}/>`;
export const stroke = (d: string, c = INK, w = 3) => `<path d="${d}" fill="none" ${line(w, c)}/>`;
export const at = (x: number, y: number, body: string) => `<g transform="translate(${n1(x)} ${n1(y)})">${body}</g>`;

/** `css` animations stop for people who ask for reduced motion. */
export function svg(w: number, h: number, title: string, body: string, css = '', defs = ''): string {
  const style = css ? `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n1(w)}" height="${h}" viewBox="0 0 ${n1(w)} ${h}" preserveAspectRatio="none" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${style}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
}
