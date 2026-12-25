// Canvas drawing for the hero. All numbers are pixels of /images/hero-scene.webp
export const W = 1672, H = 941;
type P = [number, number];
type Ctx = CanvasRenderingContext2D;

// each glass pane: top-left, top-right, bottom-right, bottom-left
const PANES: P[][] = [
  [[896, 207], [1169, 96], [1171, 747], [897, 745]],
  [[1195, 72], [1571, -74], [1574, 756], [1197, 751]],
];
// where each pane's sunlight lands on the floor: [window top] ... [window sill]
const FLOOR: P[][] = [
  [[330, 975], [705, 985], [1080, 800], [800, 795]],
  [[745, 987], [1290, 1000], [1530, 812], [1110, 801]],
];
const PILLAR: P[] = [[790, 250], [874, 190], [874, 690], [790, 735]];
// furniture stands in front of the light
const BLOCK: P[][] = [
  [[0, 660], [120, 665], [240, 700], [600, 710], [645, 760], [640, 838], [460, 845], [440, 941], [0, 941]],
  [[614, 765], [660, 755], [665, 660], [700, 550], [870, 550], [860, 640], [780, 690], [775, 760], [905, 765], [908, 845], [830, 862], [680, 862], [614, 848]],
];

const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function poly(g: Ctx, pts: P[], fill: string | CanvasGradient) {
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.fillStyle = fill;
  g.fill();
}
// a horizontal band of a quad between heights a and b (0 = top, 1 = sill), in perspective
const band = (g: Ctx, p: P[], a: number, b: number, fill: string | CanvasGradient) =>
  poly(g, [mix(p[0], p[3], a), mix(p[1], p[2], a), mix(p[1], p[2], b), mix(p[0], p[3], b)], fill);

// one blind's coverage, used to cast the sunlight so it always matches the window
function fabric(g: Ctx, p: P[], d: number, tune: number, kind: number, paint: (alpha: number) => string) {
  const n = SLATS[kind], step = 1 / n;
  if (kind !== 2) band(g, p, 0, d, paint(0.3));
  for (let k = 0; k * step < d; k++) {
    const a = k * step, end = (x: number) => Math.min(d, x);
    if (kind === 2) band(g, p, a, end(a + step * (0.95 - 0.6 * tune)), paint(1));
    else if (kind === 1) {
      band(g, p, a, end(a + step * 0.55), paint(0.72));
      const b = a + step * 0.45 * (1 - tune);
      if (b < d) band(g, p, b, end(b + step * 0.55), paint(0.55));
    } else band(g, p, a, end(a + step), paint(0.3 + 0.4 * (1 - tune)));
  }
}

export const TEXTURES = ["linen", "sheer", "ivory", "walnut"].map((n) => `/images/tex-${n}.webp`);
const SLATS = [13, 13, 24];
const CW = 420, CH = 920; // flat cloth, before it is put into perspective
const cloths: HTMLCanvasElement[] = [];
const keys: string[] = [];

// vertical light-to-dark shading for one stripe or slat
function shade(c: Ctx, y: number, h: number, stops: [number, string][]) {
  const gr = c.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  c.fillStyle = gr;
  c.fillRect(0, y, CW, h);
}

// paint the flat blind with the real fabric / wood photos
function weave(i: number, d: number, tune: number, kind: number, tex: HTMLImageElement[]) {
  const cv = (cloths[i] ||= Object.assign(document.createElement("canvas"), { width: CW, height: CH }));
  const key = `${kind}|${d.toFixed(4)}|${tune.toFixed(3)}`;
  if (keys[i] === key) return cv;
  keys[i] = key;
  const [linen, sheer, ivory, walnut] = tex;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, CW, CH);
  const bottom = d * CH, step = CH / SLATS[kind];
  const cloth = (img: HTMLImageElement, y: number, h: number, alpha = 1, scale = 0.75) => {
    if (h <= 0) return;
    const pat = c.createPattern(img, "repeat")!;
    c.save();
    c.globalAlpha = alpha;
    c.scale(scale, scale);
    c.fillStyle = pat;
    c.fillRect(0, y / scale, CW / scale, h / scale);
    c.restore();
  };
  const clip = (y: number, h: number) => Math.max(0, Math.min(h, bottom - y));

  if (kind === 0) cloth(ivory, 0, bottom, 0.9 + 0.08 * (1 - tune), 0.65);
  if (kind === 1) {
    cloth(sheer, 0, bottom, 0.72, 1);
    for (let k = 0; k * step < bottom; k++) {
      // back layer slides behind the front layer
      const back = k * step + step * 0.45 * (1 - tune), h = clip(back, step * 0.55);
      cloth(linen, back, h, 0.86);
      if (h) shade(c, back, h, [[0, "rgba(40,22,10,.3)"], [1, "rgba(40,22,10,.15)"]]);
      const y = k * step, f = clip(y, step * 0.55);
      cloth(linen, y, f, 0.95);
      if (f) shade(c, y, f, [[0, "rgba(255,230,195,.22)"], [0.3, "rgba(255,230,195,0)"], [0.82, "rgba(0,0,0,0)"], [1, "rgba(30,15,5,.3)"]]);
    }
  }
  if (kind === 2) {
    for (let k = 0; k * step < bottom; k++) {
      const y = k * step, h = clip(y, step * (0.97 - 0.62 * tune));
      if (!h) continue;
      // every slat takes its own slice of the grain
      c.drawImage(walnut, 0, (k * 97) % 590, 640, 46, 0, y, CW, h);
      shade(c, y, h, [[0, "rgba(255,215,165,.4)"], [0.18, "rgba(255,215,165,.08)"], [0.7, "rgba(0,0,0,.05)"], [1, "rgba(0,0,0,.6)"]]);
    }
    for (const x of [CW * 0.16, CW * 0.84]) {
      c.fillStyle = "#3a2314";
      c.fillRect(x - 2, 0, 4, bottom);
    }
  } else if (bottom > 1) {
    // gentle waves in the hanging cloth
    const wave = c.createLinearGradient(0, 0, CW, 0);
    [0.05, -0.02, 0.07, -0.01, 0.05, 0].forEach((v, k) => wave.addColorStop(k / 5, v > 0 ? `rgba(0,0,0,${v})` : `rgba(255,240,215,${0.03 - v})`));
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = wave;
    c.fillRect(0, 0, CW, bottom);
    c.globalCompositeOperation = "source-over";
  }

  // bottom rail and cassette
  const bar = (y: number, h: number) => {
    if (kind === 2) c.drawImage(walnut, 0, 300, 640, 60, 0, y, CW, h);
    else cloth(kind === 0 ? ivory : linen, y, h);
    shade(c, y, h, [[0, "rgba(255,235,205,.45)"], [0.35, "rgba(255,235,205,.05)"], [1, "rgba(0,0,0,.55)"]]);
  };
  bar(bottom - 4, 17);
  bar(0, 30);
  return cv;
}

// lay the flat cloth into the window's perspective, one thin column at a time
function hang(g: Ctx, cloth: HTMLCanvasElement, p: P[]) {
  const x0 = Math.floor(p[0][0]), x1 = Math.ceil(p[1][0]);
  for (let x = x0; x < x1; x += 2) {
    const t = (x - x0) / (x1 - x0);
    const top = mix(p[0], p[1], t)[1], foot = mix(p[3], p[2], t)[1];
    g.drawImage(cloth, t * (CW - 2), 0, Math.max(1, (2 / (x1 - x0)) * CW), CH, x, top, 2, foot - top);
  }
}

export function drawScene(g: Ctx, sun: HTMLCanvasElement, room: HTMLImageElement, drop: number[], tune: number, kind: number, tex: HTMLImageElement[], phone = false) {
  const d = (drop[0] + drop[1]) / 2;
  const open = 1 - d * [0.55, 0.65, 0.85][kind] * (1 - 0.4 * tune); // 1 = full daylight
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.drawImage(room, 0, 0, W, H);

  PANES.forEach((p, i) => {
    g.save();
    g.beginPath();
    p.forEach(([x, y]) => g.lineTo(x, y));
    g.clip();
    hang(g, weave(i, drop[i], tune, kind, tex), p);
    // daylight warming the fabric from behind
    const glow = g.createLinearGradient(0, 80, 0, 750);
    glow.addColorStop(0, "rgba(255,225,185,.45)");
    glow.addColorStop(1, "rgba(60,35,18,.25)");
    g.globalCompositeOperation = "soft-light";
    band(g, p, 0, drop[i], glow);
    g.restore();
  });

  // the phone layout adds furniture first, then applies the mood itself
  if (!phone) mood(g, open, W, H);
  // sunlight: drawn small then scaled up, which gives soft edges in every browser
  const l = sun.getContext("2d")!;
  l.setTransform(1, 0, 0, 1, 0, 0);
  l.clearRect(0, 0, sun.width, sun.height);
  l.setTransform(sun.width / W, 0, 0, sun.height / H, 0, 0);
  const cast = (q: P[], i: number, colour: string | CanvasGradient) => {
    l.globalCompositeOperation = "source-over";
    band(l, q, 0, 1, colour);
    l.globalCompositeOperation = "destination-out";
    fabric(l, q, drop[i], tune, kind, (a) => `rgba(0,0,0,${Math.min(1, a * 1.3)})`);
  };
  (phone ? [] : FLOOR).forEach((q, i) => {
    // strongest by the window, fading as it travels into the room
    const fade = l.createLinearGradient(0, 795, 0, 985);
    fade.addColorStop(0, "rgba(255,196,128,1)");
    fade.addColorStop(1, "rgba(255,180,110,.3)");
    cast(q, i, fade);
  });
  cast(PILLAR, 0, "rgba(255,196,128,.45)");
  l.globalCompositeOperation = "destination-out";
  if (!phone) BLOCK.forEach((b) => poly(l, b, "#000"));

  // soft-light keeps the floor texture, screen adds the brightness
  for (const [mode, alpha] of [["soft-light", 1], ["screen", 0.2]] as const) {
    g.globalCompositeOperation = mode;
    g.globalAlpha = alpha;
    g.drawImage(sun, 0, 0, W, H);
  }
  g.globalAlpha = 1;

  if (!phone) arch(g, [[575, 0], [390, 75], [262, 250], [261, 420], [261, 530], [300, 630], [368, 704]], 430, 702);
  g.globalCompositeOperation = "source-over";
}

// evening mood, deepening as the blinds close
function mood(g: Ctx, open: number, w: number, h: number) {
  g.globalCompositeOperation = "multiply";
  g.fillStyle = `rgba(105,80,64,${0.12 + 0.42 * (1 - open)})`;
  g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w * 0.65, 0);
  side.addColorStop(0, "rgba(45,28,18,.55)");
  side.addColorStop(1, "rgba(45,28,18,0)");
  g.fillStyle = side;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-over";
}

// the glowing arch, fading out before it reaches the sofa
function arch(g: Ctx, p: number[][], from: number, to: number, top = 0) {
  g.globalCompositeOperation = "screen";
  for (const [width, colour, alpha] of [[26, "255,170,90", 0.07], [11, "255,180,105", 0.18], [3, "255,220,170", 0.95]] as const) {
    const fade = g.createLinearGradient(0, 0, 0, to);
    fade.addColorStop(0, `rgba(${colour},${top ? 0 : alpha})`);
    if (top) fade.addColorStop(top / to, `rgba(${colour},${alpha})`);
    fade.addColorStop(from / to, `rgba(${colour},${alpha})`);
    fade.addColorStop((from + to) / 2 / to, `rgba(${colour},${alpha * 0.65})`);
    fade.addColorStop(1, `rgba(${colour},0)`);
    g.lineWidth = width;
    g.strokeStyle = fade;
    g.beginPath();
    g.moveTo(p[0][0], p[0][1]);
    g.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
    g.bezierCurveTo(p[4][0], p[4][1], p[5][0], p[5][1], p[6][0], p[6][1]);
    g.stroke();
  }
  g.globalCompositeOperation = "source-over";
}

// phone composition: the window wall moves in from the side, furniture is placed in front
export const PW = 520, PH = 1125;
export function drawPhone(g: Ctx, room: Ctx, sun: HTMLCanvasElement, [bg, sofa, table]: HTMLImageElement[], drop: number[], tune: number, kind: number, tex: HTMLImageElement[]) {
  drawScene(room, sun, bg, drop, tune, kind, tex, true);
  const x = -534, y = 73, src = room.canvas;
  g.drawImage(src, 0, 0, W, 4, x, 0, W, y + 1); // ceiling continues upwards
  g.drawImage(src, 0, H - 60, W, 60, x, y + H - 1, W, PH - y - H + 1); // floor continues down
  g.drawImage(src, x, y);
  // soft contact shadows keep the furniture standing on the floor
  const rest = (cx: number, cy: number, r: number) => {
    g.save();
    g.translate(cx, cy);
    g.scale(1, 0.14);
    const sh = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r);
    sh.addColorStop(0, "rgba(25,14,8,.7)");
    sh.addColorStop(1, "rgba(25,14,8,0)");
    g.fillStyle = sh;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
  };
  rest(410, 972, 130);
  g.drawImage(table, 296, 750, 224, 235);
  g.drawImage(sofa, -185, 790, 565, 270);
  // one smooth shade over floor and sofa together, solid before the sofa's cut edge
  const base = g.createLinearGradient(0, 880, 0, 1056);
  [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((t) => base.addColorStop(t, `rgba(28,16,9,${t * t * (3 - 2 * t)})`));
  g.fillStyle = base;
  g.fillRect(0, 880, PW, PH - 880);
  const d = (drop[0] + drop[1]) / 2;
  mood(g, 1 - d * [0.55, 0.65, 0.85][kind] * (1 - 0.4 * tune), PW, PH);
  arch(g, [[445, 0], [230, 60], [-5, 190], [-10, 385], [-12, 530], [10, 640], [85, 755]], 520, 752, 200);
}
