/**
 * The geometry of a page being turned by its corner, in a frame whose origin is the book's spine (x grows
 * across the page, y down it). The corner is carried to a point; the paper folds along the line halfway between
 * where the corner was and where it is now. The part beyond that line is the flap: it lies on the far side of
 * the fold as the mirror image of where it was.
 */
export interface Pt { readonly x: number; readonly y: number }

export interface Curl {
  readonly base: readonly Pt[]; // the part of the page still lying flat
  readonly source: readonly Pt[]; // the part that is folded over, where it was
  readonly reflect: string; // CSS matrix that carries the folded part to where it now lies
  readonly shade: string; // CSS matrix that sets a gradient along the fold, running into the folded-away side
  readonly reach: number; // how far the fold line is worth drawing, in pixels
}

const dot = (a: Pt, b: Pt): number => a.x * b.x + a.y * b.y;

/** The polygon `shape` cut to the side where `side(point) >= 0` (Sutherland–Hodgman against one line). */
function cut(shape: readonly Pt[], side: (p: Pt) => number): Pt[] {
  const out: Pt[] = [];
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length];
    const fa = side(a), fb = side(b);
    if (fa >= 0) out.push(a);
    if (fa * fb < 0) { const k = fa / (fa - fb); out.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }); }
  });
  return out;
}

/** Keeps the corner's new place where paper could really carry it: no further from the spine than the page is wide. */
export function limitCorner(p: Pt, w: number, h: number, cornerY: number): Pt {
  let x = Math.min(p.x, w);
  let y = cornerY > 0 ? Math.min(p.y, h) : Math.max(p.y, 0);
  const dx = x, dy = y - cornerY, reach = Math.hypot(dx, dy);
  if (reach > w) { x = (dx / reach) * w; y = cornerY + (dy / reach) * w; }
  return { x, y };
}

/** The fold for a page `w` by `h` whose corner (`w`, `cornerY`) has been carried to `p`; null while it has barely moved. */
export function curl(w: number, h: number, cornerY: number, p: Pt): Curl | null {
  const corner: Pt = { x: w, y: cornerY };
  const length = Math.hypot(p.x - corner.x, p.y - corner.y);
  if (length < 1.5) return null;
  const n: Pt = { x: (p.x - corner.x) / length, y: (p.y - corner.y) / length };
  const m: Pt = { x: (p.x + corner.x) / 2, y: (p.y + corner.y) / 2 };
  const page: Pt[] = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
  const side = (q: Pt): number => dot({ x: q.x - m.x, y: q.y - m.y }, n);
  const base = cut(page, side);
  const source = cut(page, (q) => -side(q));
  const mn = dot(m, n);
  const reach = Math.hypot(w, h) * 2;
  const t: Pt = { x: -n.y, y: n.x };
  const matrix = (a: number, b: number, c: number, d: number, e: number, f: number) => `matrix(${a},${b},${c},${d},${e},${f})`;
  return {
    base,
    source,
    reflect: matrix(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.y, 1 - 2 * n.y * n.y, 2 * mn * n.x, 2 * mn * n.y),
    // an element 2*reach wide, whose middle sits on the fold, its x along the fold and its y running away from the page's flat side
    shade: matrix(t.x, t.y, -n.x, -n.y, m.x - t.x * reach, m.y - t.y * reach),
    reach,
  };
}

export const polygon = (points: readonly Pt[]): string => `polygon(${points.map((q) => `${q.x}px ${q.y}px`).join(",")})`;
