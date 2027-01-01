// panel.svg: skills as the house's breaker panel, and the paper pinned below it. link-*.svg: enamel house-number plates.
import { BLUE, GREEN, INK, RED, W, WHITE, YELLOW, box, disc, lines, shape, stroke, svg, text, width, wrap } from './draw.ts';
import type { CV } from './types.ts';

export function panel(cv: CV): string {
  const x = 44, w = W - 88, tx = x + 156, tw = w - 156 - 30, o: string[] = [];
  const colors = [RED, BLUE, YELLOW, GREEN, '#b9a5ff'];
  const rows = cv.skills.map((s) => { const body = wrap(s.items, 'regular', 23, tw); return { s, body, h: 62 + body.length * 31 + 14 }; });
  const top = 104, h = rows.reduce((a, r) => a + r.h, 0);
  o.push(text('What powers the house', 'sign', 32, x, 68, WHITE), box(x, top, w, h, '#efe6ee', 10, 0));
  let y = top;
  rows.forEach(({ s, body, h: rh }, i) => {
    if (i) o.push(stroke(`M${x + 20} ${y}H${x + w - 20}`, '#c9b8cc', 2));
    const by = y + rh / 2 - 36;
    o.push(box(x + 28, by, 96, 72, INK, 8, 0), box(x + 38, by + 10, 76, 52, '#4d3560', 5, 0), box(x + 74, by + 8, 42, 56, colors[i % colors.length], 5, 3), stroke(`M${x + 95} ${by + 24}v24`, INK, 4));
    o.push(text(s.name, 'bold', 28, tx, y + 46, INK), lines(body, 'regular', 23, tx, y + 80, 31, '#4a3557'));
    y += rh;
  });
  // The paper
  const pt = wrap(cv.paper.title, 'semi', 25, w - 76), ph = 74 + pt.length * 34 + 22, py = y + 44;
  o.push(shape(`M${x} ${py}H${x + w}V${py + ph - 26}L${x + w - 26} ${py + ph}H${x}Z`, '#ffe08a', 0), shape(`M${x + w} ${py + ph - 26}H${x + w - 26}V${py + ph}Z`, '#d9a93a', 0));
  o.push(disc(x + w / 2, py + 4, 11, RED, 3));
  o.push(text(cv.paper.venue, 'regular', 23, x + 34, py + 52, '#573a3a'), lines(pt, 'semi', 25, x + 34, py + 90, 34, INK));
  const H = py + ph + 44;
  const title = `Skills. ${cv.skills.map((s) => `${s.name}: ${s.items}`).join('. ')}. Paper: ${cv.paper.title}, ${cv.paper.venue}.`;
  return svg(W, H, title, `<path d="M0 0H${W}V${H}H0Z" fill="${INK}"/>${o.join('')}`);
}

/** Widths of the plates in percent, sharing the row in proportion to their labels. */
export function plateWidths(labels: string[]): number[] {
  const natural = labels.map((l) => width(l, 'sign', 27) + 84), sum = natural.reduce((a, b) => a + b, 0);
  return natural.map((n) => Math.floor((n / sum) * 10000) / 100);   // rounded down, so the row never wraps
}
export function plate(label: string, percent: number): string {
  const w = (W * percent) / 100, h = 104;
  return svg(w, h, label, `<path d="M0 0H${n(w)}V${h}H0Z" fill="${INK}"/>` + box(10, 8, w - 20, h - 24, BLUE, 8, 0)
    + `<rect x="17" y="15" width="${n(w - 34)}" height="${h - 38}" rx="4" fill="none" stroke="${WHITE}" stroke-width="3"/>` + text(label, 'sign', Math.min(27, (w - 60) / width(label, 'sign', 1)), w / 2, 57, WHITE, 'middle'));
}
const n = (v: number) => v.toFixed(1);
