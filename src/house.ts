// house.svg: a Saigon tube house cut in half. One floor per job, the newest on top, university as the foundation.
// The lift starts at the top and stops at every floor on the way down, the way the page is read. Skyline behind the roof: GitHub activity, one building per week.
import { BLUE, INK, PINK, RED, W, WHITE, YELLOW, at, box, disc, fit, lines, n1, shape, stroke, svg, text, width, wrap } from './draw.ts';
import { scenes } from './scenes.ts';
import type { Activity, CV, Floor, Room } from './types.ts';

const ROOF = 540;                         // top of the building
const L = 32, R = W - 32;                 // outer walls
const SHAFT = [46, 132], ROOM = [148, R - 12];
const PAD = 22, HEAD = 112, SLAB = 30;    // room padding, name strip, thickness of each floor
const FOUNDATION = 408;
const WALLS: Record<string, { wall: string; ink: string; sub: string; tile: [string, string] }> = {
  plaster: { wall: '#d5d3d8', ink: INK, sub: '#4a3557', tile: ['#17856b', '#d6f2e6'] },
  yellow: { wall: '#ffcb52', ink: INK, sub: '#573a3a', tile: ['#ff5533', '#ffe9b8'] },
  indigo: { wall: '#2d3277', ink: WHITE, sub: '#cfd2f5', tile: ['#f29bb7', '#3f458f'] },
  coral: { wall: '#ff9a82', ink: INK, sub: '#552536', tile: ['#1c4fb0', '#ffe3d8'] },
  sky: { wall: '#a9d7f2', ink: INK, sub: '#3b3560', tile: ['#ffc53d', '#1c4fb0'] },
};
const roomHeight = { scene: 214, wide: 236, half: 308, race: 306 };

/** Pair up consecutive half rooms; everything else gets a row of its own. */
export function rows(rooms: Room[]): Room[][] {
  const out: Room[][] = [];
  for (const r of rooms) {
    const last = out.at(-1);
    if (r.size === 'half' && last?.length === 1 && last[0].size === 'half') last.push(r);
    else out.push([r]);
  }
  return out;
}
export const floorHeight = (f: Floor) => HEAD + rows(f.rooms).reduce((h, r) => h + roomHeight[r[0].size], 0) + SLAB;

function sky(cv: CV, act: Activity | null): string {
  const o = [`<path d="M0 0H${W}V${ROOF + 60}H0Z" fill="#ffd3dc"/>`, disc(226, 250, 150, '#ffeab3', 0)];
  // Weeks of GitHub activity as rooftops. Without data, a plain low skyline that claims nothing.
  const weeks = act?.weeks ?? Array(52).fill(0);
  const top = Math.max(1, ...weeks), step = W / weeks.length;
  const bars = weeks.map((n, i) => { const h = 34 + 190 * Math.sqrt(n / top); return `M${n1(i * step)} ${ROOF + 10}v${n1(-h)}h${n1(step + .2)}v${n1(h)}z`; }).join('');
  o.push(`<path d="${bars}" fill="${PINK}"/>`);
  const [head, ...rest] = cv.tagline, room = 530;   // the crane starts at x = 590
  o.push(text(head, 'sign', fit(head, 'sign', 40, room), 40, 62, INK));
  rest.forEach((s, i) => o.push(text(s, i ? 'regular' : 'semi', fit(s, i ? 'regular' : 'semi', 26, room), 40, 102 + i * 36, INK)));
  if (act) o.push(text(`${act.total.toLocaleString('en-US')} GitHub contributions in a year`, 'regular', 23, 40, 102 + rest.length * 36, '#6b2f52'));
  return o.join('');
}

function roof(cv: CV, css: string[]): string {
  const o: string[] = [];
  // Crane, still lifting things up to the new floor.
  const mx = 776, jy = 92;
  let lattice = '';
  for (let y = jy; y < ROOF - 20; y += 30) lattice += `M${mx - 13} ${y}L${mx + 13} ${y + 30}M${mx + 13} ${y}L${mx - 13} ${y + 30}`;
  for (let x = 596; x < mx - 20; x += 28) lattice += `M${x} ${jy}l14 -20l14 20`;
  o.push(stroke(lattice, BLUE, 3), stroke(`M${mx - 13} ${ROOF}V${jy}M${mx + 13} ${ROOF}V${jy}M590 ${jy}H${W}M604 ${jy - 20}H${mx}V38L660 ${jy - 20}M${mx} 38L${W} ${jy - 10}`, BLUE, 6), box(mx - 26, jy, 42, 36, YELLOW, 4));
  css.push(`.hook{transform-origin:654px ${jy}px;animation:sway 5s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}`);
  o.push(`<g class="hook">${stroke(`M654 ${jy}V166M654 166L618 198M654 166L690 198`, INK, 3)}${box(612, 198, 84, 62, '#d9a066', 2)}<path d="M645 200h18v20h-18z" fill="#f4dcae"/></g>`);
  // The name, as rooftop letters on a steel frame.
  const [a, b] = cv.sign, sa = fit(a, 'sign', 104, 490), sb = fit(b, 'sign', 212, 690);
  const by = ROOF - 34, ay = by - sb * .72 - 30;
  let frame = '';
  for (let x = 60; x <= 50 + width(b, 'sign', sb); x += 84) frame += `M${x} ${ROOF}V${by + 10}`;
  o.push(stroke(`${frame}M44 ${by + 10}H${n1(52 + width(b, 'sign', sb))}M44 ${n1(ay + 10)}H${n1(50 + width(a, 'sign', sa))}`, INK, 6));
  for (const [s, size, y, fill] of [[a, sa, ay, WHITE], [b, sb, by, RED]] as const) {
    const edge = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
    for (let k = 8; k > 0; k -= 2) o.push(text(s, 'sign', size, 44 + k, y + k, INK, 'start', edge));
    o.push(text(s, 'sign', size, 44, y, fill, 'start', `${edge} paint-order="stroke"`));
  }
  return o.join('');
}

function floor(cv: CV, i: number, top: number, defs: string[]): string {
  const f = cv.floors[i], c = WALLS[f.wall], h = floorHeight(f), [x0, x1] = ROOM, base = top + h - SLAB;
  if (!c) throw new Error(`Unknown wall "${f.wall}" on ${f.company}. Use one of: ${Object.keys(WALLS).join(', ')}`);
  const o = [`<path d="M${x0} ${top}H${x1}V${base}H${x0}Z" fill="${c.wall}"/>`];
  // Name strip
  const dates = `${f.from} – ${f.to}`, dw = width(dates, 'semi', 23);
  o.push(text(f.company, 'sign', fit(f.company, 'sign', 42, x1 - x0 - PAD * 2 - dw - 20), x0 + PAD, top + 56, c.ink));
  if (f.to === 'Present') o.push(box(x1 - PAD - dw - 12, top + 25, dw + 24, 38, WHITE, 5), text(dates, 'semi', 23, x1 - PAD, top + 52, INK, 'end'));
  else o.push(text(dates, 'semi', 23, x1 - PAD, top + 52, c.ink, 'end'));
  o.push(text(f.role, 'semi', fit(f.role, 'semi', 25, x1 - x0 - PAD * 2), x0 + PAD, top + 92, c.ink));

  let y = top + HEAD;
  const all = rows(f.rooms), mid = (x0 + x1) / 2;
  all.forEach((row, r) => {
    const rh = roomHeight[row[0].size], ground = y + rh;
    row.forEach((room, k) => {
      const title = room.title ?? '', draw = scenes[room.scene];
      if (room.size !== 'race' && !draw) throw new Error(`Unknown scene "${room.scene}". Use one of: ${Object.keys(scenes).join(', ')}`);
      if (room.size === 'scene') o.push(at(x0 + 4, ground, draw()));
      else if (room.size === 'wide') {
        const tx = x0 + 312, tw = x1 - PAD - tx, body = wrap(room.text ?? '', 'regular', 23, tw);
        const ty = y + Math.max(40, (rh - body.length * 31) / 2 + 2);
        o.push(at(x0 + PAD, ground, draw()), text(title, 'bold', fit(title, 'bold', 28, tw), tx, ty, c.ink), lines(body, 'regular', 23, tx, ty + 36, 31, c.sub));
      } else if (room.size === 'half') {
        const left = k === 0 ? x0 + 14 : mid + 14, tw = mid - x0 - 30, body = wrap(room.text ?? '', 'regular', 22, tw);
        if (body.length > 3) throw new Error(`"${title}": the text needs ${body.length} lines and a half room holds 3. Shorten it in cv.json.`);
        o.push(text(title, 'bold', fit(title, 'bold', 25, tw), left, y + 34, c.ink), lines(body, 'regular', 22, left, y + 64, 29, c.sub), at(left, ground, draw()));
        if (k === 1) o.push(stroke(`M${mid} ${y}V${ground}`, INK, 6));
      } else {
        const bars = room.bars ?? [], max = Math.max(...bars.map((b) => b.before)), bx = x0 + PAD, full = x1 - PAD - bx - 92;
        o.push(text(title, 'bold', 28, bx, y + 42, c.ink));
        bars.forEach((b, j) => {
          const yy = y + 80 + j * 75, wb = full * b.before / max, wa = Math.max(3, full * b.after / max);
          o.push(text(b.label, 'regular', 22, bx, yy, c.sub));
          o.push(`<path d="M${bx} ${yy + 10}h${n1(wb)}v11h${n1(-wb)}z" fill="#6b70bd"/>`, text(b.was, 'regular', 22, bx + wb + 12, yy + 23, c.sub));
          o.push(`<path d="M${bx} ${yy + 24}h${n1(wa)}v11h${n1(-wa)}z" fill="${YELLOW}"/>`, text(b.now, 'bold', 22, bx + wa + 12, yy + 39, YELLOW));
        });
      }
    });
    y = ground;
    if (r < all.length - 1) o.push(stroke(`M${x0} ${y}H${x1}`, INK, 6));
  });

  // Floor slab, faced with patterned cement tiles
  const id = `tile${i}`, [t1, t2] = c.tile;
  defs.push(`<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse" y="${base + 4}"><path d="M0 0H22V22H0Z" fill="${t2}"/><path d="M11 2L20 11L11 20L2 11Z" fill="${t1}"/><circle cx="11" cy="11" r="3.4" fill="${t2}"/><path d="M0 0h5a5 5 0 0 1 -5 5zM22 0v5a5 5 0 0 1 -5 -5zM22 22h-5a5 5 0 0 1 5 -5zM0 22v-5a5 5 0 0 1 5 5z" fill="${t1}"/></pattern>`);
  o.push(`<path d="M${L} ${base}H${R}V${base + SLAB}H${L}Z" fill="${INK}"/><path d="M${x0} ${base + 4}H${x1}v22H${x0}z" fill="url(#${id})"/>`);
  return o.join('');
}

/** The shaft, a lamp at each landing, and the car. `stops` holds the floor level of each job, top floor first. */
function lift(top: number, ground: number, stops: number[], css: string[]): string {
  const [a, b] = SHAFT, mid = (a + b) / 2, carH = 104, n = stops.length;
  const o = [`<path d="M${a} ${top}H${b}V${ground}H${a}Z" fill="#1a0b24"/>`, stroke(`M${a + 9} ${top}V${ground}M${b - 9} ${top}V${ground}`, '#4d3560', 4)];
  let ties = '';
  for (let y = top + 50; y < ground; y += 64) ties += `M${a + 9} ${y}H${b - 9}`;
  o.push(stroke(ties, '#38234a', 3));
  // Timetable, in seconds. The ride starts at the newest job, goes down to the street, then straight back up.
  const MOVE = 1.5, STAY = 3, BACK = 3, T = n * STAY + (n - 1) * MOVE + BACK;
  const pct = (t: number) => `${(t / T * 100).toFixed(2)}%`, offset = (f: number) => `{transform:translateY(${n1(stops[f] - stops[0])}px)}`;
  const ride = [...stops.keys()];
  css.push(`.car{animation:ride ${T}s ease-in-out infinite}@keyframes ride{${ride.map((f, k) => `${pct(k * (STAY + MOVE))},${pct(k * (STAY + MOVE) + STAY)}${offset(f)}`).join('')}100%${offset(0)}}`);
  const lamps: string[] = [];
  ride.forEach((f, k) => {
    const t = k * (STAY + MOVE), y = stops[f] - 138, lamp = `lamp${f}`, label = f === n - 1 ? 'G' : String(n - 1 - f);
    css.push(`.${lamp}{opacity:0;animation:${lamp} ${T}s step-end infinite}@keyframes ${lamp}{0%{opacity:${k ? 0 : 1}}${k ? `${pct(t)}{opacity:1}` : ''}${pct(t + STAY)}{opacity:0}}`);
    lamps.push(disc(mid, y, 20, '#4d3560', 0), text(label, 'sign', 20, mid, y + 7, WHITE, 'middle'), `<g class="${lamp}">${disc(mid, y, 20, YELLOW, 0)}${text(label, 'sign', 20, mid, y + 7, INK, 'middle')}</g>`);
  });
  o.push(stroke(`M${b + 8} ${top}V${ground}`, INK, 16));
  for (const y of stops) o.push(`<path d="M${b - 1} ${y - 108}H${ROOM[0] + 1}V${y}H${b - 1}Z" fill="#6b4a7d"/>`);   // landing doors
  const y = stops[0];
  // The rope is longer than the ride, so the shaft clips it at the roof.
  o.push(`<clipPath id="shaft"><path d="M${a} ${top}H${b}V${ground}H${a}Z"/></clipPath><g clip-path="url(#shaft)"><g class="car">${stroke(`M${mid} ${y - carH}V${y - carH - (ground - top)}`, '#a88bb8', 3)}`
    + box(a + 7, y - carH, b - a - 14, carH, RED, 5, 4) + box(a + 17, y - carH + 12, b - a - 34, carH - 20, '#ffeab3', 3, 3)
    + at(mid, y - 9, shape('M-17 0V-26Q-17 -40 0 -40T17 -26V0Z', BLUE) + disc(0, -52, 12, '#f2c29b') + shape('M-13 -53C-13 -70 13 -70 13 -53C6 -59 -6 -60 -13 -53Z', INK, 1) + box(-4, -24, 24, 16, '#d9a066', 2, 2.5))
    + '</g></g>', ...lamps);
  return o.join('');
}

function foundation(cv: CV, y: number): string {
  const f = cv.foundation, cx = W / 2;
  const o = [`<path d="M0 ${y}H${W}V${y + FOUNDATION}H0Z" fill="#54233f"/><path d="M0 ${y}H${W}v20H0z" fill="#c9bccb"/>`, stroke(`M0 ${y}H${W}M0 ${y + 20}H${W}`, INK, 4)];
  // Piles under the house
  for (const x of [72, 768]) o.push(shape(`M${x - 17} ${y + 54}H${x + 17}V${y + 150}L${x} ${y + 176}L${x - 17} ${y + 150}Z`, '#a99aae', 4));
  o.push(`<path d="M${L} ${y + 20}H${R}v34H${L}z" fill="#a99aae"/>`, stroke(`M${L} ${y + 20}V${y + 54}H${R}V${y + 20}`, INK, 4));
  o.push(text(f.school, 'sign', 42, cx, y + 112, WHITE, 'middle'), text(f.degree, 'semi', 26, cx, y + 152, WHITE, 'middle'), text(`${f.from} – ${f.to}`, 'regular', 24, cx, y + 186, '#f3cfdc', 'middle'));
  // Results as foundation stones, packed into rows
  const size = 24, gap = 14, packed: string[][] = [[]], sw = (s: string) => width(s, 'semi', size) + 44;
  for (const s of f.stones) {
    const row = packed.at(-1)!;
    if (row.length && [...row, s].reduce((w, t) => w + sw(t) + gap, -gap) > W - 2 * L) packed.push([s]); else row.push(s);
  }
  if (packed.length > 2) throw new Error('The foundation holds two rows of stones. Shorten or remove some in cv.json.');
  const colors = [YELLOW, '#8fd8ff', PINK, '#8fe0c0'];
  let k = 0;
  packed.forEach((row, r) => {
    let x = cx - row.reduce((w, t) => w + sw(t) + gap, -gap) / 2;
    const yy = y + 222 + r * 76;
    for (const s of row) {
      const w = sw(s);
      o.push(shape(`M${n1(x + 7)} ${yy}H${n1(x + w - 4)}L${n1(x + w)} ${yy + 52}L${n1(x + w - 8)} ${yy + 60}H${n1(x + 4)}L${n1(x)} ${yy + 10}Z`, colors[k++ % 4], 4), text(s, 'semi', size, x + w / 2, yy + 39, INK, 'middle'));
      x += w + gap;
    }
  });
  return o.join('');
}

export function house(cv: CV, act: Activity | null): string {
  const css: string[] = [], defs: string[] = [], body: string[] = [];
  const top = ROOF + 18;
  let y = top;
  const tops = cv.floors.map((f) => { const t = y; y += floorHeight(f); return t; });
  const ground = y, stops = cv.floors.map((f, i) => tops[i] + floorHeight(f) - SLAB);
  // Neighbours on both sides
  let win = '';
  for (let q = ROOF + 60; q < ground - 60; q += 92) win += `M0 ${q}h18v44H0zM${W - 18} ${q + 30}h18v44h-18z`;
  body.push(sky(cv, act), `<path d="M0 ${ROOF + 10}H${W}V${ground}H0Z" fill="#c8648c"/><path d="${win}" fill="#a04672"/>`, roof(cv, css));
  body.push(`<path d="M${L} ${ROOF}H${R}V${ground}H${L}Z" fill="${INK}"/><path d="M${L - 10} ${ROOF}H${R + 10}v14H${L - 10}z" fill="${INK}"/>`);
  cv.floors.forEach((_, i) => body.push(floor(cv, i, tops[i], defs)));
  body.push(lift(top, ground, stops, css), foundation(cv, ground));
  css.push('.cursor{animation:blink 1.1s step-end infinite}@keyframes blink{50%{opacity:0}}'
    + '.row{animation:row 4s step-end infinite}@keyframes row{0%{opacity:0}30%{opacity:1}}'
    + '.led0{animation:blink 1.4s step-end infinite}.led1{animation:blink 2.3s step-end -1s infinite}'
    + '.hand{transform-origin:212px -92px;animation:hand 12s steps(12) infinite}@keyframes hand{to{transform:rotate(360deg)}}'
    + '.tick0{animation:blink 3.1s step-end infinite}.tick1{animation:blink 2.6s step-end -1.2s infinite}');
  const title = `${cv.name}'s career as a cross-section of a Saigon tube house. Top to bottom: ${cv.floors.map((f) => `${f.company}, ${f.role}, ${f.from} to ${f.to}`).join('; ')}. Foundation: ${cv.foundation.school}, ${cv.foundation.degree}.`;
  return svg(W, Math.round(ground + FOUNDATION), title, body.join(''), css.join(''), defs.join(''));
}
