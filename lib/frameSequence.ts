/**
 * Scroll-scrub frame player.
 *
 * Seeking a <video> on every scroll tick is what makes scrubbed video stutter
 * (each seek has to find a keyframe and decode forward). Instead the clip is
 * stored as a numbered image sequence and painted onto a <canvas>:
 *
 *  - compressed frames are fetched in a coarse-to-fine order, so the whole
 *    range is scrubbable almost immediately and sharpens as more arrive
 *  - only a small window of frames around the playhead is decoded to bitmaps
 *    (off the main thread, via createImageBitmap) to keep memory low
 *  - every Nth frame stays decoded permanently as a fallback for fast jumps
 *  - the two frames around a fractional playhead are cross-blended, which makes
 *    slow scrolling look like continuous motion instead of 24fps steps
 */

export type FrameSequence = {
  /** Show frame `f` (0 .. count-1, fractional allowed). Cheap; call every tick. */
  setFrame: (f: number) => void;
  /** Re-measure the canvas (call on resize). */
  resize: () => void;
  destroy: () => void;
};

type Options = {
  count: number;
  url: (index: number) => string; // 0-based
  /** max device-pixel-ratio used for the canvas backing store */
  maxDpr?: number;
  /** frames behind / ahead of the playhead that stay decoded */
  windowBehind?: number;
  windowAhead?: number;
  /** every Nth frame is kept decoded permanently */
  keepEvery?: number;
  concurrency?: number;
};

export function createFrameSequence(
  canvas: HTMLCanvasElement,
  opts: Options,
): FrameSequence {
  const {
    count,
    url,
    maxDpr = 1.5,
    windowBehind = 6,
    windowAhead = 18,
    keepEvery = 12,
    concurrency = 6,
  } = opts;

  const blobs: (Blob | null)[] = new Array(count).fill(null);
  const bitmaps = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  const abort = new AbortController();

  let ctx: CanvasRenderingContext2D | null = null;
  let target = 0; // requested (fractional) frame
  let dirty = true;
  let lastKey = "";
  let destroyed = false;
  let w = 0;
  let h = 0;

  /* ---------------- decoding window ---------------- */

  const isKept = (i: number) => i % keepEvery === 0 || i === count - 1;

  const wanted = (i: number, center: number) =>
    isKept(i) || (i >= center - windowBehind && i <= center + windowAhead);

  const decode = (i: number) => {
    const blob = blobs[i];
    if (!blob || bitmaps.has(i) || decoding.has(i) || destroyed) return;
    decoding.add(i);
    createImageBitmap(blob)
      .then((bmp) => {
        decoding.delete(i);
        if (destroyed || !wanted(i, Math.round(target))) {
          bmp.close();
          return;
        }
        bitmaps.set(i, bmp);
        dirty = true; // a better frame may be available now
      })
      .catch(() => decoding.delete(i));
  };

  const syncWindow = () => {
    const c = Math.round(target);
    // evict what fell out of range
    for (const [i, bmp] of bitmaps) {
      if (!wanted(i, c) && Math.abs(i - c) > windowAhead + 12) {
        bmp.close();
        bitmaps.delete(i);
      }
    }
    // decode the nearest missing frames first
    for (let d = 0; d <= windowAhead; d++) {
      if (c + d < count) decode(c + d);
      if (d <= windowBehind && c - d >= 0) decode(c - d);
    }
  };

  /* ---------------- loading ---------------- */

  // 0, then every 16th, 8th, 4th, 2nd, then the rest
  const order = (() => {
    const seen = new Set<number>();
    const out: number[] = [];
    const push = (i: number) => {
      if (i >= 0 && i < count && !seen.has(i)) {
        seen.add(i);
        out.push(i);
      }
    };
    push(0);
    push(count - 1);
    for (const step of [16, 8, 4, 2, 1])
      for (let i = 0; i < count; i += step) push(i);
    return out;
  })();

  let cursor = 0;
  const worker = async () => {
    while (!destroyed && cursor < order.length) {
      const i = order[cursor++];
      try {
        const res = await fetch(url(i), { signal: abort.signal });
        if (!res.ok) continue;
        blobs[i] = await res.blob();
        if (wanted(i, Math.round(target))) decode(i);
      } catch {
        /* aborted or offline: the nearest loaded frame is shown instead */
      }
    }
  };
  for (let k = 0; k < concurrency; k++) worker();

  /* ---------------- drawing ---------------- */

  const nearest = (i: number): ImageBitmap | null => {
    const exact = bitmaps.get(i);
    if (exact) return exact;
    for (let d = 1; d < count; d++) {
      const a = bitmaps.get(i - d);
      if (a) return a;
      const b = bitmaps.get(i + d);
      if (b) return b;
    }
    return null;
  };

  const cover = (bmp: ImageBitmap, alpha: number) => {
    if (!ctx) return;
    const s = Math.max(w / bmp.width, h / bmp.height);
    const dw = bmp.width * s;
    const dh = bmp.height * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(bmp, (w - dw) / 2, (h - dh) / 2, dw, dh);
  };

  const draw = () => {
    if (!w || !h) return;
    const f = Math.min(Math.max(target, 0), count - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(i0 + 1, count - 1);
    // quantise the blend so sub-pixel scroll noise doesn't redraw every tick
    const frac = Math.round((f - i0) * 24) / 24;

    const a = nearest(i0);
    if (!a) return; // nothing decoded yet: the CSS poster stays visible
    const exactA = bitmaps.get(i0) === a;
    const b = frac > 0 && exactA ? bitmaps.get(i1) : undefined;

    const key = `${i0}:${frac}:${exactA ? 1 : 0}:${b ? 1 : 0}:${w}x${h}`;
    if (!dirty && key === lastKey) return;
    dirty = false;
    lastKey = key;

    if (!ctx) {
      // created lazily so the poster behind the canvas shows until frame 1
      ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      ctx.imageSmoothingQuality = "high";
    }
    cover(a, 1);
    if (b && b !== a) cover(b, frac);
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const nw = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const nh = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (nw === w && nh === h) return;
    w = canvas.width = nw;
    h = canvas.height = nh;
    if (ctx) ctx.imageSmoothingQuality = "high";
    dirty = true;
    draw();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Frames can finish decoding between scroll ticks: repaint on the next
  // animation frame while something new is waiting.
  let raf = 0;
  const loop = () => {
    if (destroyed) return;
    if (dirty) draw();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  syncWindow();

  return {
    setFrame(f) {
      const prev = Math.round(target);
      target = f;
      if (Math.round(f) !== prev) syncWindow();
      draw();
    },
    resize,
    destroy() {
      destroyed = true;
      abort.abort();
      cancelAnimationFrame(raf);
      ro.disconnect();
      bitmaps.forEach((b) => b.close());
      bitmaps.clear();
    },
  };
}
