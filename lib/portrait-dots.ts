// Engine for the dot portrait: plain TypeScript, no React. It owns the canvases, observers and animation loop,
// and is started/stopped by <PortraitDots>. Kept out of the component so the component stays small.

// ---- tuning -------------------------------------------------------------
const STEP = 6; // px between dot centres (the portrait box is large, so keep the dot count reasonable)
const MAX_DELAY_MS = 1000; // dots leave at random times within this window
const FLY_MS = 1500; // base flight time per dot
const LAND_FADE_MS = 140; // a dot melts away over this long once it lands, as its piece of the photo appears
const LAYER_DPR_CAP = 1.5; // the full-screen layer is big; don't render it at more than this density
const HANDOFF_MS = 160; // the live photo (with the hover colour effect) fades in under the finished canvas photo
// Dark theme: each dot is a grey taken from that spot in the photo (dim suit, lighter face), not flat white.
const GREYS = Array.from({ length: 12 }, (_, i) => { const v = Math.round(70 + (i / 11) * 150); return `rgb(${v},${v},${v})`; });

interface Dots {
  n: number; // number of dots drawn
  tx: Float32Array; ty: Float32Array; // where each dot ends up (px inside the portrait box)
  sx: Float32Array; sy: Float32Array; // where it starts (off in the distance, viewport px)
  r: Float32Array; // radius
  delay: Float32Array; dur: Float32Array;
  lvl: Uint8Array; // brightness bucket of the photo at that dot (0..11), picks the grey in dark mode
  // Pieces of the photo, sorted by the moment they are revealed. Every spot inside the outline is one —
  // including bright spots (shirt, skin) that get no dot — so the finished photo has no holes.
  cn: number;
  cx: Float32Array; cy: Float32Array; ct: Float32Array;
  maxT: number; // when the last piece appears (ms)
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (e0: number, e1: number, v: number) => { const t = clamp((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

/**
 * Fallback outline for photos WITHOUT transparency: a soft head-and-shoulders shape in the photo's own
 * coordinates (u, v in 0..1). Skin and a busy backdrop are about equally bright, so brightness alone can't
 * separate them. Photos with a transparent background (cut-outs) don't use this: their alpha channel is the mask.
 */
function subject(u: number, v: number): number {
  const head = 1 - smooth(0.85, 1.15, Math.hypot((u - 0.5) / 0.2, (v - 0.38) / 0.18));
  const half = 0.17 + 0.21 * clamp((v - 0.5) / 0.18); // shoulders widen quickly below the neck
  const body = (1 - smooth(0.88, 1.1, Math.abs(u - 0.52) / half)) * smooth(0.47, 0.57, v);
  return Math.max(head, body);
}

const randomArrival = () => Math.random() * MAX_DELAY_MS + FLY_MS + Math.random() * 600;

function sampleDots(img: HTMLImageElement, w: number, h: number): Dots {
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const g = off.getContext("2d", { willReadFrequently: true })!;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight); // object-cover, anchored to the top
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale, ox = (w - dw) / 2;
  g.drawImage(img, ox, 0, dw, dh);
  const px = g.getImageData(0, 0, w, h).data;

  // A cut-out PNG has a transparent backdrop; its alpha channel is then the exact outline of the person.
  let see = 0;
  for (let q = 3; q < px.length; q += 4) if (px[q] < 200) see++;
  const hasAlpha = see > (px.length / 4) * 0.005;

  const cols = Math.ceil(w / STEP), rows = Math.ceil(h / STEP), cap = cols * rows;
  const d: Dots = {
    n: 0, tx: new Float32Array(cap), ty: new Float32Array(cap), sx: new Float32Array(cap), sy: new Float32Array(cap),
    r: new Float32Array(cap), delay: new Float32Array(cap), dur: new Float32Array(cap), lvl: new Uint8Array(cap),
    cn: 0, cx: new Float32Array(0), cy: new Float32Array(0), ct: new Float32Array(0), maxT: 0,
  };
  const cells: { x: number; y: number; t: number }[] = [];

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = clamp((i + 0.5) * STEP + (Math.random() - 0.5) * STEP * 0.7, 0, w - 1);
      const y = clamp((j + 0.5) * STEP + (Math.random() - 0.5) * STEP * 0.7, 0, h - 1);
      const o = (Math.floor(y) * w + Math.floor(x)) * 4;
      const lum = (0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2]) / 255;
      const inside = hasAlpha ? smooth(0.3, 0.9, px[o + 3] / 255) : subject((x - ox) / dw, y / dh);
      if (inside < 0.08) continue;

      // Dark suit/hair -> big dots, skin -> medium, bright shirt -> small (or none). Only inside the outline.
      const tone = Math.pow(clamp((0.95 - lum) * 1.6), 0.9);
      const dark = tone * inside;
      let arrive: number;
      if (dark >= 0.09) {
        const k = d.n++;
        d.tx[k] = x; d.ty[k] = y;
        d.r[k] = STEP * 0.52 * (0.34 + 0.66 * dark);
        d.delay[k] = Math.random() * MAX_DELAY_MS; d.dur[k] = FLY_MS + Math.random() * 600;
        d.lvl[k] = Math.round(clamp(lum) * 11);
        arrive = d.delay[k] + d.dur[k]; // the photo piece appears exactly when its dot lands
      } else {
        arrive = randomArrival(); // no dot here (e.g. the white shirt); still revealed at a random moment
      }
      cells.push({ x, y, t: arrive });
    }
  }

  cells.sort((a, b) => a.t - b.t);
  d.cn = cells.length;
  d.cx = Float32Array.from(cells, (c) => c.x);
  d.cy = Float32Array.from(cells, (c) => c.y);
  d.ct = Float32Array.from(cells, (c) => c.t);
  d.maxT = d.cn ? d.ct[d.cn - 1] : 0;
  return d;
}

/** The photo as it will look when finished: greyscale (matches PortraitReveal). */
function buildPhoto(img: HTMLImageElement, w: number, h: number, dpr: number): HTMLCanvasElement {
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  const work = document.createElement("canvas"); // CPU-backed scratch canvas, only used to edit pixels
  work.width = pw; work.height = ph;
  const g = work.getContext("2d", { willReadFrequently: true })!;
  const scale = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  g.drawImage(img, (pw - dw) / 2, 0, dw, dh);
  const data = g.getImageData(0, 0, pw, ph);
  const px = data.data;
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const o = (y * pw + x) * 4;
      const grey = 0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2];
      px[o] = px[o + 1] = px[o + 2] = grey;
    }
  }
  g.putImageData(data, 0, 0);
  const out = document.createElement("canvas"); // the canvas we keep is not read back, so it can stay on the GPU
  out.width = pw; out.height = ph;
  out.getContext("2d")!.drawImage(work, 0, 0);
  work.width = work.height = 0;
  return out;
}

/** Give every dot a starting point just outside the screen, in a random direction (viewport coordinates). */
function scatterStarts(d: Dots, vw: number, vh: number) {
  const reach = Math.hypot(vw, vh);
  for (let k = 0; k < d.n; k++) {
    const a = Math.random() * Math.PI * 2, dist = reach * (0.55 + Math.random() * 0.55); // > half the diagonal = off-screen
    d.sx[k] = vw / 2 + Math.cos(a) * dist;
    d.sy[k] = vh / 2 + Math.sin(a) * dist;
  }
}

export interface PortraitEngineOptions {
  host: HTMLElement; // the portrait box on the page
  canvas: HTMLCanvasElement; // full-screen layer the dots are drawn on
  src: string;
  onSolid: (solid: boolean) => void; // the real photo should be shown (true) / hidden (false)
  onFailed: () => void; // the animation can't run: just show the photo
}

/** Starts the animation. Returns a function that stops it and frees everything. */
export function startPortraitDots(opts: PortraitEngineOptions): () => void {
  const { host, canvas: cv, src } = opts;
  const ctx = cv.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let dots: Dots | null = null;
  let vw = 0, vh = 0, raf = 0;
  let boxW = 0, boxH = 0, boxDpr = 1;
  let inView = false, playStart = -1, disposed = false, firstBuild = true;
  let lastW = 0, lastH = 0, roTimer = 0;
  let revealed = 0; // how many photo pieces are already uncovered
  let completed = false, completeAt = 0;
  let base = "#1a1818";
  let isDark = false;

  // Off-screen layers: the finished photo, the mask of uncovered pieces, and their product.
  let photoCv: HTMLCanvasElement | null = null;
  let revCv: HTMLCanvasElement | null = null, revCtx: CanvasRenderingContext2D | null = null;
  let tmpCv: HTMLCanvasElement | null = null, tmpCtx: CanvasRenderingContext2D | null = null;

  const readTheme = () => {
    base = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || base;
    isDark = document.documentElement.dataset.theme === "dark";
  };

  const resetReveal = () => {
    revealed = 0; completed = false;
    revCtx?.clearRect(0, 0, revCv?.width ?? 0, revCv?.height ?? 0);
    tmpCtx?.clearRect(0, 0, tmpCv?.width ?? 0, tmpCv?.height ?? 0);
  };

  const sizeCanvas = () => {
    const nw = window.innerWidth, nh = window.innerHeight;
    if (nw === vw && nh === vh) return; // e.g. the mobile URL bar showing/hiding must not disturb the dots
    const kx = vw ? nw / vw : 1, ky = vh ? nh / vh : 1;
    vw = nw; vh = nh;
    const dpr = Math.min(devicePixelRatio || 1, LAYER_DPR_CAP);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = `${vw}px`; cv.style.height = `${vh}px`; // match the bitmap exactly (100vh can differ from innerHeight)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dots) for (let k = 0; k < dots.n; k++) { dots.sx[k] *= kx; dots.sy[k] *= ky; } // keep flights going, don't re-randomise
  };

  const recompose = () => {
    if (!tmpCtx || !tmpCv || !photoCv || !revCv) return;
    tmpCtx.globalCompositeOperation = "copy";
    tmpCtx.drawImage(photoCv, 0, 0);
    tmpCtx.globalCompositeOperation = "destination-in";
    tmpCtx.drawImage(revCv, 0, 0);
    tmpCtx.globalCompositeOperation = "source-over";
  };

  const frame = (now: number) => {
    raf = 0;
    if (!dots || !revCtx || !tmpCv) return;
    if (!inView || reduced) { ctx.clearRect(0, 0, vw, vh); return; } // scrolled away: nothing to draw, no loop

    const elapsed = playStart < 0 ? 0 : now - playStart;
    const r = host.getBoundingClientRect(); // the portrait box moves as the page scrolls

    // Uncover every piece of the photo whose moment has come.
    if (revealed < dots.cn && dots.ct[revealed] <= elapsed) {
      const rad = STEP * 0.95 * boxDpr;
      revCtx.beginPath();
      while (revealed < dots.cn && dots.ct[revealed] <= elapsed) {
        const x = dots.cx[revealed] * boxDpr, y = dots.cy[revealed] * boxDpr;
        revCtx.moveTo(x + rad, y);
        revCtx.arc(x, y, rad, 0, Math.PI * 2);
        revealed++;
      }
      revCtx.fillStyle = "#fff";
      revCtx.fill();
      recompose();
    }

    if (!completed && revealed >= dots.cn && elapsed >= dots.maxT + LAND_FADE_MS) {
      completed = true; completeAt = now;
      opts.onSolid(true); // fade the live photo in underneath
    }
    if (completed && now - completeAt > HANDOFF_MS + 40) { ctx.clearRect(0, 0, vw, vh); return; } // done; the live photo takes over

    ctx.clearRect(0, 0, vw, vh);
    ctx.drawImage(tmpCv, r.left, r.top, boxW, boxH); // the part of the photo built so far

    // Opaque dots are batched into one path per grey level; only the few still fading in/out are drawn one by one.
    const batches: (Path2D | undefined)[] = [];
    for (let i = 0; i < dots.n; i++) {
      if (elapsed < dots.delay[i]) continue; // hasn't set off yet
      const arrive = dots.delay[i] + dots.dur[i];
      const sinceLanding = elapsed - arrive;
      if (sinceLanding >= LAND_FADE_MS) continue; // this dot has melted into the photo
      const t = clamp((elapsed - dots.delay[i]) / dots.dur[i]);
      const e = 1 - Math.pow(1 - t, 4); // ease-out
      const x = dots.sx[i] + (r.left + dots.tx[i] - dots.sx[i]) * e;
      const y = dots.sy[i] + (r.top + dots.ty[i] - dots.sy[i]) * e;
      const rad = dots.r[i];
      const bucket = isDark ? dots.lvl[i] : 0;

      if (t >= 1 / 3 && sinceLanding <= 0) {
        const path = (batches[bucket] ??= new Path2D());
        path.moveTo(x + rad, y);
        path.arc(x, y, rad, 0, Math.PI * 2);
      } else {
        ctx.globalAlpha = clamp(t * 3) * (sinceLanding > 0 ? 1 - sinceLanding / LAND_FADE_MS : 1);
        ctx.fillStyle = isDark ? GREYS[bucket] : base;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    batches.forEach((path, b) => { if (path) { ctx.fillStyle = isDark ? GREYS[b] : base; ctx.fill(path); } });
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const build = (img: HTMLImageElement) => {
    const r = host.getBoundingClientRect();
    boxW = Math.max(1, Math.round(r.width)); boxH = Math.max(1, Math.round(r.height));
    lastW = boxW; lastH = boxH;
    boxDpr = Math.min(devicePixelRatio || 1, 2);
    const wasCompleted = completed;
    dots = sampleDots(img, boxW, boxH);
    scatterStarts(dots, window.innerWidth, window.innerHeight);

    for (const c of [photoCv, revCv, tmpCv]) if (c) c.width = c.height = 0; // release the old canvases
    photoCv = buildPhoto(img, boxW, boxH, boxDpr);
    revCv = document.createElement("canvas"); revCv.width = photoCv.width; revCv.height = photoCv.height;
    revCtx = revCv.getContext("2d")!;
    tmpCv = document.createElement("canvas"); tmpCv.width = photoCv.width; tmpCv.height = photoCv.height;
    tmpCtx = tmpCv.getContext("2d")!;
    resetReveal();

    if (wasCompleted) { revealed = dots.cn; completed = true; completeAt = -1e9; } // already finished: don't replay on resize
    else if (firstBuild && inView) playStart = performance.now(); // the page may have scrolled here before the photo loaded
    firstBuild = false;
    kick();
  };

  sizeCanvas();
  const img = new Image();
  let ro: ResizeObserver | null = null;
  const onResize = () => {
    window.clearTimeout(roTimer);
    roTimer = window.setTimeout(() => {
      if (disposed) return;
      const r = host.getBoundingClientRect();
      if (Math.round(r.width) !== lastW || Math.round(r.height) !== lastH) build(img);
    }, 150);
  };
  img.onload = () => {
    if (disposed || reduced) return; // reduced motion only needs the plain photo
    try {
      build(img);
      ro = new ResizeObserver(onResize);
      ro.observe(host);
    } catch {
      opts.onFailed(); // e.g. the browser refused to read the image: just show the photo
    }
  };
  img.onerror = () => opts.onFailed();
  img.src = src;
  readTheme();
  window.addEventListener("resize", sizeCanvas);

  // Replay the fly-in every time the portrait scrolls back into view.
  const io = new IntersectionObserver(
    (entries) => {
      const en = entries[entries.length - 1]; // the newest state when several changes arrive together
      if (en.intersectionRatio >= 0.1 && !inView) {
        inView = true;
        if (reduced) { opts.onSolid(true); return; } // no animation: show the photo straight away
        playStart = performance.now(); resetReveal(); kick();
      } else if (!en.isIntersecting && inView) {
        inView = false; playStart = -1; resetReveal(); opts.onSolid(false); kick();
      }
    },
    { threshold: [0, 0.1] },
  );
  io.observe(host);

  const themeObs = new MutationObserver(() => { readTheme(); kick(); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf); window.clearTimeout(roTimer);
    io.disconnect(); ro?.disconnect(); themeObs.disconnect();
    img.onload = img.onerror = null; img.src = "";
    window.removeEventListener("resize", sizeCanvas);
    for (const c of [photoCv, revCv, tmpCv]) if (c) c.width = c.height = 0;
  };
}
