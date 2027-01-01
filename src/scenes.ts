// One small drawing per room. Each is drawn with its floor at y = 0 and its left edge at x = 0;
// a "half" scene is about 290 x 150, a "wide" one 270 x 190, and "scene" fills the whole room (620 x 190).
import { BLUE, GREEN, INK, PINK, RED, WHITE, YELLOW, at, box, disc, ring, shape, stroke, text } from './draw.ts';

const SCREEN = '#171a3d', CARD = '#d9a066', WOOD = '#b8683c';
const plant = (x: number, s = 1) => `<g transform="translate(${x} 0) scale(${s})">${stroke('M0 -28C-4 -50 -20 -58 -30 -60M0 -28C2 -56 8 -70 14 -80M0 -28C8 -46 22 -50 32 -50', GREEN, 8)}${shape('M-18 -30H18L13 0H-13Z', RED)}</g>`;
const desk = (x: number, w: number, h = 62) => box(x, -h, w, 9, WOOD, 2) + stroke(`M${x + 12} ${-h + 9}V0M${x + w - 12} ${-h + 9}V0`, INK, 5);
const monitor = (x: number, y: number, w: number, h: number, body: string) =>
  stroke(`M${x + w / 2} ${y + h}v12M${x + w / 2 - 16} ${y + h + 12}h32`, INK, 5) + box(x, y, w, h, SCREEN, 6, 4) + at(x, y, body);
const carton = (x: number, y: number, w: number, h: number) =>
  box(x, y - h, w, h, CARD, 2) + `<path d="M${x + w / 2 - 7} ${y - h + 2}h14v18h-14z" fill="#f4dcae"/>` + stroke(`M${x + 9} ${y - 9}h14`, INK, 2.5);
const person = (x: number, y: number, shirt: string, hair = INK) =>
  at(x, y, shape('M-30 0C-30 -34 -18 -42 0 -42S30 -34 30 0Z', shirt) + disc(0, -60, 19, '#f2c29b') + shape('M-20 -62C-20 -88 20 -88 20 -62C10 -70 -8 -74 -20 -62Z', hair, 2));
const candles = (w: number, h: number) => {
  const c = [[.7, .2], [.58, .18], [.62, .12], [.44, .22], [.5, .1], [.34, .2], [.4, .12], [.2, .24]];
  return c.map(([top, len], i) => {
    const x = 14 + i * ((w - 28) / (c.length - 1)), col = i % 3 !== 2 ? '#4fd1a5' : '#ff7a66';
    return `<path d="M${x.toFixed(1)} ${(top * h - 7).toFixed(1)}v${(len * h + 14).toFixed(1)}" stroke="${col}" stroke-width="2"/><rect x="${(x - 5).toFixed(1)}" y="${(top * h).toFixed(1)}" width="10" height="${(len * h).toFixed(1)}" fill="${col}"/>`;
  }).join('');
};
const robot = (x: number, y: number, c: string, i: number) =>
  at(x, y, stroke('M0 -40v-9', INK, 3) + disc(0, -51, 3.5, RED, 2) + box(-17, -40, 34, 24, c, 7) + disc(-7, -28, 3, INK, 0) + disc(7, -28, 3, INK, 0)
    + (i % 2 ? stroke('M-5 -21h10', INK, 2) : stroke('M-5 -22q5 4 10 0', INK, 2)) + box(-11, -16, 22, 16, c, 3));

export const scenes: Record<string, () => string> = {
  // A new floor: still being painted, boxes not unpacked, laptop already on.
  moveIn: () =>
    `<path d="M0 -190H430V-176H392V-150H436V-128H376V-98H412V-74H352V0H0Z" fill="#7fd6c2"/>`
    + stroke('M452 0L490 -172M548 0L510 -172M484 -172H516M465 -58H535M474 -100H526M482 -138H518', INK, 6)
    + at(440, -140, stroke('M0 0h22v20', INK, 4) + box(-26, -11, 32, 22, WHITE, 5))
    + carton(20, 0, 92, 62) + carton(30, -62, 66, 46) + carton(118, 0, 58, 42)
    + desk(206, 156, 66)
    + shape('M246 -75L240 -124H318L324 -75Z', SCREEN, 4) + box(232, -75, 104, 7, WHITE, 3)
    + text('>', 'bold', 22, 250, -92, '#7fd6c2') + '<rect class="cursor" x="268" y="-108" width="11" height="18" fill="#fff9f2"/>'
    + plant(590, .95),

  expenseBot: () =>
    box(6, -150, 88, 150, INK, 12) + box(13, -138, 74, 120, '#e7f6e9', 4, 0)
    + box(20, -130, 46, 20, WHITE, 6, 2) + box(34, -104, 46, 34, '#9be3a4', 6, 2) + stroke('M41 -94h20M41 -85h30M41 -77h14', INK, 2) + box(20, -62, 40, 18, WHITE, 6, 2)
    + stroke('M106 -84H132M122 -94L133 -84L122 -74', INK, 5)
    + box(146, -142, 138, 128, WHITE, 4) + '<path d="M146 -142h138v24h-138z" fill="#17856b"/>'
    + stroke('M146 -118H284M146 -92H284M146 -66H284M146 -40H284M192 -142V-14M240 -142V-14', INK, 2)
    + stroke('M153 -105h28M200 -105h26M248 -105h22M153 -79h20M200 -79h30M248 -79h28M153 -53h30M200 -53h18M248 -53h24', '#8a7a92', 4)
    + `<path class="row" d="M149 -38h132v22h-132z" fill="${YELLOW}"/>`,

  translator: () =>
    person(48, 0, BLUE) + person(240, 0, RED, '#4a2b1c')
    + box(122, -72, 44, 72, INK, 8) + box(127, -65, 34, 54, '#bfe9ff', 3, 0) + stroke('M135 -38v-4M141 -32v-16M147 -35v-10M153 -38v-4', BLUE, 3)
    + shape('M70 -142H132V-102H94L80 -90V-102H70Z', WHITE) + text('VI', 'sign', 24, 101, -113, BLUE, 'middle')
    + shape('M156 -142H218V-102H208V-90L194 -102H156Z', WHITE) + text('LO', 'sign', 24, 187, -113, RED, 'middle'),

  tradingDesk: () =>
    desk(0, 266, 60) + monitor(14, -182, 150, 104, candles(150, 104))
    + monitor(178, -150, 78, 72, '<path d="M10 54L24 40L36 46L50 24L68 14" fill="none" stroke="#ffc53d" stroke-width="4" stroke-linejoin="round"/>')
    // The key stays with its owner: it hangs on the wall, out of reach of the machines.
    + ring(216, -186, 9, YELLOW, 4) + stroke('M225 -186H252M244 -186v9M252 -186v9', YELLOW, 4),

  futures: () =>
    desk(30, 230, 54) + monitor(76, -148, 138, 82, '<path d="M0 82V62L22 50L42 58L64 34L88 42L112 18L138 12V82Z" fill="#4fd1a5" fill-opacity=".35"/><path d="M0 62L22 50L42 58L64 34L88 42L112 18L138 12" fill="none" stroke="#4fd1a5" stroke-width="4"/>')
    + [36, 228].map((x) => `${box(x, -82, 24, 28, WHITE, 4)}${stroke(`M${x + 6} -72h12M${x + 6} -64h8`, INK, 2)}`).join(''),

  botShelf: () => {
    const c = [YELLOW, '#8fd8ff', PINK, '#4fd1a5', WHITE, '#ff8a6b', '#b9a5ff', YELLOW];
    return box(8, -80, 272, 8, WOOD, 2) + box(8, -8, 272, 8, WOOD, 2) + c.map((k, i) => robot(44 + (i % 4) * 67, i < 4 ? -80 : -8, k, i)).join('');
  },

  chains: () => {
    const c = [YELLOW, '#8fd8ff', PINK, '#4fd1a5', '#ff8a6b', '#b9a5ff'];
    const pos = c.map((_, i) => [42 + (i % 3) * 103, i < 3 ? -112 : -36]);
    return stroke('M42 -112H248V-36H42ZM145 -112V-36', WHITE, 5)
      + pos.map(([x, y], i) => at(x, y, shape('M0 -30L26 -15V15L0 30L-26 15V-15Z', c[i]) + stroke('M-26 -15L0 0L26 -15M0 0V30', INK, 3))).join('');
  },

  serverRoom: () =>
    box(20, -150, 116, 150, '#4a4f8f', 5, 4)
    + [0, 1, 2, 3].map((r) => box(30, -140 + r * 34, 96, 26, SCREEN, 3, 2) + [0, 1, 2, 3, 4, 5].map((k) => `<circle ${(r + k) % 3 ? '' : `class="led${(r + k) % 2}" `}cx="${42 + k * 14}" cy="${-127 + r * 34}" r="4" fill="${(r * k) % 4 === 3 ? YELLOW : '#4fd1a5'}"/>`).join('')).join('')
    + disc(212, -92, 46, WHITE, 5) + stroke('M212 -130v7M212 -61v7M174 -92h7M243 -92h7', INK, 4) + stroke('M212 -92V-118', INK, 5) + '<path class="hand" d="M212 -92H240" stroke="#ff5533" stroke-width="4" stroke-linecap="round"/>' + disc(212, -92, 5, INK, 0),

  reception: () =>
    box(8, -186, 132, 92, WOOD, 4)
    + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 28 + (i % 4) * 31, y = i < 4 ? -172 : -132; return disc(x, y, 3, INK, 0) + (i === 2 || i === 5 ? '' : ring(x, y + 9, 5, YELLOW, 3) + stroke(`M${x} ${y + 14}v12h5`, YELLOW, 3)); }).join('')
    + person(196, -62, GREEN)
    + box(0, -70, 266, 12, '#ffd9c9', 3) + box(10, -58, 246, 58, RED, 0) + stroke('M30 -44H236V-14H30Z', '#ffb09c', 3)
    + shape('M52 -70a19 17 0 0 1 38 0Z', YELLOW) + disc(71, -90, 3.5, INK, 0),

  rates: () =>
    [0, 1, 2, 3].map((i) => box(10 + i * 50, -150, 38, 34, [YELLOW, '#8fd8ff', WHITE, '#4fd1a5'][i], 4) + stroke(`M${29 + i * 50} -116V-96`, INK, 5)).join('')
    + shape('M10 -96H198L176 -62H32Z', '#7a2d3a') + stroke('M104 -62V-40H206', INK, 9)
    + box(206, -118, 80, 104, SCREEN, 5, 4) + [44, 30, 52].map((w, i) => `<path class="tick${i}" d="M218 ${-102 + i * 28}h${w}v14h${-w}z" fill="${[YELLOW, '#4fd1a5', WHITE][i]}"/>`).join('')
    + stroke('M226 -14V0M266 -14V0', INK, 5),

  toolWall: () => {
    const tool = [
      (x: number) => stroke(`M${x} -52V-96`, WHITE, 9) + stroke(`M${x - 10} -116v12q10 12 20 0v-12`, WHITE, 8),
      (x: number) => stroke(`M${x} -52V-104`, YELLOW, 8) + box(x - 20, -120, 40, 18, WHITE, 3),
      (x: number) => box(x - 7, -84, 14, 34, RED, 5) + stroke(`M${x} -84V-118`, WHITE, 6),
      (x: number) => shape(`M${x - 16} -118H${x + 16}V-50Z`, YELLOW) + disc(x + 6, -102, 5, INK, 0),
      (x: number) => ring(x, -102, 15, '#8fd8ff', 7) + stroke(`M${x} -86V-52`, '#8fd8ff', 7),
    ];
    return box(4, -146, 282, 116, '#a63d45', 5) + tool.map((t, i) => t(36 + i * 54)).join('') + stroke('M20 -30V0M270 -30V0', INK, 5);
  },

  shopfront: () =>
    box(8, -152, 254, 130, WHITE, 6, 4)
    + box(28, -114, 130, 26, '#a9d3f0', 9, 2) + stroke('M40 -101h96', INK, 3) + box(112, -78, 130, 42, YELLOW, 9, 2) + stroke('M126 -65h100M126 -51h62', INK, 3)
    + stroke('M40 -22V0M230 -22V0', INK, 6)
    + shape('M0 -190H270V-164' + 'q-22.5 18 -45 0'.repeat(6) + 'Z', RED) + stroke('M45 -190v26M90 -190v26M135 -190v26M180 -190v26M225 -190v26', INK, 2),
};
