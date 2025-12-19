// =====================
// CANVAS: background + tree dust (sáng/rực hơn)
// =====================
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d", { alpha: false });

let dpr = 1;
let treeHeight = 0;
let treeRadius = 0;
let particleCount = 0;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}

let stars = [];
let particles = [];
// Shared state lives on window (set in config.js)
// window.rotDeg: DEG
// window.openFactor: 0..1 (hand open)
// window.photoFactor: 0..1 (pinch)
// window.burst: 0..1 (spark burst)

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = window.innerWidth;
  const h = window.innerHeight;
  const isMobile = w < 768;

  treeHeight = isMobile ? h * 0.95 : h * 1.05;
  treeRadius = isMobile ? w * 0.68 : Math.min(w * 0.48, h * 0.66);

  // dày vừa phải để không lag quá
  particleCount = isMobile ? 2800 : 5600;

  // radius cho carousel
  baseRadius = isMobile ? Math.min(240, w * 0.34) : Math.min(310, w * 0.28);

  initStars();
  initParticles();
}
window.addEventListener("resize", resize);

function initStars() {
  const w = window.innerWidth,
    h = window.innerHeight;
  const n = Math.floor((w * h) / 6000);
  stars = Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.4 + 0.25,
    p: Math.random() * Math.PI * 2,
    s: 0.008 + Math.random() * 0.03,
  }));
}

let tBack = 0;
function drawBackdrop() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  // ✅ bớt đen + sáng hơn
  const g = ctx.createRadialGradient(
    w * 0.55,
    h * 0.35,
    0,
    w * 0.55,
    h * 0.35,
    Math.max(w, h)
  );
  g.addColorStop(0, "#141a55");
  g.addColorStop(0.55, "#05071a");
  g.addColorStop(1, "#000000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // ✅ aurora mạnh hơn
  tBack += 0.006;
  const ax = w * (0.22 + 0.14 * Math.sin(tBack));
  const ay = h * (0.24 + 0.12 * Math.cos(tBack * 0.9));
  const a1 = ctx.createRadialGradient(ax, ay, 0, ax, ay, Math.max(w, h) * 0.82);
  a1.addColorStop(0, "rgba(210, 150, 255, 0.20)");
  a1.addColorStop(0.45, "rgba(0, 235, 255, 0.14)");
  a1.addColorStop(0.78, "rgba(255, 80, 180, 0.08)");
  a1.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = a1;
  ctx.fillRect(0, 0, w, h);

  // ✅ vignette nhẹ hơn (đỡ tối)
  const v = ctx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.25,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.8
  );
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

function drawStars() {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const st of stars) {
    st.p += st.s;
    const a = 0.18 + 0.55 * ((Math.sin(st.p) + 1) / 2);
    ctx.globalAlpha = a;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ✅ thêm 1 lớp boost sáng ấm
function toneBoost() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.1; // tăng 0.14 nếu muốn sáng hơn nữa
  ctx.fillStyle = "rgb(255, 235, 190)";
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// =====================
// SPRITE CACHE (bụi + halo)
// =====================
const spriteCache = new Map();
function getGlowSprite(color) {
  if (spriteCache.has(color)) return spriteCache.get(color);
  const s = 92; // ✅ to hơn => rực hơn
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const gctx = c.getContext("2d");
  const grd = gctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, color);
  grd.addColorStop(0.12, color.replace("1)", "0.92)"));
  grd.addColorStop(0.32, color.replace("1)", "0.38)"));
  grd.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = grd;
  gctx.fillRect(0, 0, s, s);
  spriteCache.set(color, c);
  return c;
}

// ===== DUST: vàng chủ đạo + accent rực =====
const DUST_COLORS = [
  "rgba(255, 215, 0, 1)",
  "rgba(255, 195, 60, 1)",
  "rgba(255, 240, 140, 1)",
  "rgba(255, 255, 255, 1)",
  "rgba(0, 255, 220, 1)",
  "rgba(255, 70, 200, 1)",
  "rgba(255, 55, 55, 1)",
];
const DUST_WEIGHTS = [0.52, 0.18, 0.12, 0.06, 0.05, 0.04, 0.03];

function pickWeighted(arr, w) {
  let s = 0;
  for (const x of w) s += x;
  let r = Math.random() * s;
  for (let i = 0; i < arr.length; i++) {
    r -= w[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

// ===== BALL PRESETS: rực + kim loại =====
const BALL_PRESETS = {
  emerald: {
    hi: [220, 255, 240],
    mid: [12, 224, 120],
    low: [6, 90, 50],
    rim: [3, 35, 20],
    cap: [230, 215, 190],
  },
  sapphire: {
    hi: [220, 245, 255],
    mid: [35, 130, 255],
    low: [12, 45, 140],
    rim: [6, 18, 60],
    cap: [230, 215, 190],
  },
  amethyst: {
    hi: [250, 230, 255],
    mid: [190, 85, 255],
    low: [80, 25, 135],
    rim: [38, 12, 65],
    cap: [230, 215, 190],
  },
  rose: {
    hi: [255, 225, 245],
    mid: [255, 70, 170],
    low: [135, 18, 78],
    rim: [60, 8, 38],
    cap: [230, 215, 190],
  },
  ice: {
    hi: [240, 255, 255],
    mid: [95, 245, 255],
    low: [10, 100, 150],
    rim: [5, 38, 60],
    cap: [230, 215, 190],
  },
  gold: {
    hi: [255, 240, 170],
    mid: [255, 200, 60],
    low: [140, 85, 18],
    rim: [70, 40, 10],
    cap: [230, 215, 190],
  },
};

const BALL_KEYS = ["emerald", "sapphire", "amethyst", "rose", "ice", "gold"];
const BALL_WEIGHTS = [0.22, 0.2, 0.18, 0.16, 0.14, 0.1];

function pickBallKind() {
  return pickWeighted(BALL_KEYS, BALL_WEIGHTS);
}
function haloColorForKind(kind) {
  const m = BALL_PRESETS[kind].mid;
  return `rgba(${Math.min(255, m[0] + 55)}, ${Math.min(
    255,
    m[1] + 55
  )}, ${Math.min(255, m[2] + 55)}, 1)`;
}

// ===== 3D BALL SPRITE CACHE =====
const ballSpriteCache = new Map();
const ballSpecCache = new Map();

function safeRoundRectPath(g, x, y, w, h, r) {
  if (g.roundRect) return g.roundRect(x, y, w, h, r);
  const rr = Math.min(r, w / 2, h / 2);
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
}

function getBallSprite(kind) {
  if (ballSpriteCache.has(kind)) return ballSpriteCache.get(kind);

  const S = 96;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");

  const r = S / 2;
  const pad = 3;
  const P = BALL_PRESETS[kind] || BALL_PRESETS.emerald;

  g.save();
  g.beginPath();
  g.arc(r, r, r - pad, 0, Math.PI * 2);
  g.clip();

  // base
  g.fillStyle = `rgb(${P.mid[0]},${P.mid[1]},${P.mid[2]})`;
  g.fillRect(0, 0, S, S);

  // shading mạnh hơn
  const grd = g.createRadialGradient(r * 0.28, r * 0.25, r * 0.06, r, r, r);
  grd.addColorStop(0.0, `rgb(${P.hi[0]},${P.hi[1]},${P.hi[2]})`);
  grd.addColorStop(0.22, `rgb(${P.mid[0]},${P.mid[1]},${P.mid[2]})`);
  grd.addColorStop(0.78, `rgb(${P.low[0]},${P.low[1]},${P.low[2]})`);
  grd.addColorStop(1.0, `rgb(${P.rim[0]},${P.rim[1]},${P.rim[2]})`);
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);

  // occlusion nhẹ hơn (đỡ "bùn")
  const occ = g.createRadialGradient(
    r * 0.8,
    r * 0.84,
    0,
    r * 0.8,
    r * 0.84,
    r
  );
  occ.addColorStop(0, "rgba(0,0,0,0.38)");
  occ.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = occ;
  g.fillRect(0, 0, S, S);

  // flakes (metallic)
  g.globalCompositeOperation = "screen";
  const dots = 210;
  for (let i = 0; i < dots; i++) {
    const a = Math.random() * Math.PI * 2;
    const rr = (r - pad - 8) * Math.sqrt(Math.random());
    const x = r + Math.cos(a) * rr;
    const y = r + Math.sin(a) * rr;
    const s = 0.8 + Math.random() * 1.8;
    g.globalAlpha = 0.1 + Math.random() * 0.32;
    g.fillStyle = "rgba(255,255,255,1)";
    g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";

  // clear-coat band 1
  g.save();
  g.translate(r, r);
  g.rotate(-0.55);
  let band = g.createLinearGradient(-r, 0, r, 0);
  band.addColorStop(0.0, "rgba(255,255,255,0)");
  band.addColorStop(0.46, "rgba(255,255,255,0.22)");
  band.addColorStop(0.5, "rgba(255,255,255,0.70)");
  band.addColorStop(0.54, "rgba(255,255,255,0.18)");
  band.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = band;
  g.fillRect(-r * 1.2, -r * 0.22, r * 2.4, r * 0.44);
  g.restore();

  // clear-coat band 2 (narrow, sharp) => cảm giác kim loại hơn
  g.save();
  g.translate(r, r);
  g.rotate(-0.15);
  band = g.createLinearGradient(-r, 0, r, 0);
  band.addColorStop(0.0, "rgba(255,255,255,0)");
  band.addColorStop(0.49, "rgba(255,255,255,0.12)");
  band.addColorStop(0.5, "rgba(255,255,255,0.85)");
  band.addColorStop(0.51, "rgba(255,255,255,0.10)");
  band.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = band;
  g.fillRect(-r * 1.2, -r * 0.07, r * 2.4, r * 0.14);
  g.restore();

  // spec spot
  g.globalCompositeOperation = "screen";
  const spot = g.createRadialGradient(
    r * 0.32,
    r * 0.28,
    0,
    r * 0.32,
    r * 0.28,
    r * 0.55
  );
  spot.addColorStop(0.0, "rgba(255,255,255,0.98)");
  spot.addColorStop(0.18, `rgba(${P.hi[0]},${P.hi[1]},${P.hi[2]},0.55)`);
  spot.addColorStop(0.6, "rgba(255,255,255,0)");
  g.fillStyle = spot;
  g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "source-over";

  g.restore(); // end clip

  // rim light rõ hơn
  g.save();
  g.globalAlpha = 0.9;
  g.lineWidth = 3.4;
  g.strokeStyle = `rgba(${P.hi[0]},${P.hi[1]},${P.hi[2]},0.9)`;
  g.beginPath();
  g.arc(r, r, r - pad - 1.2, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  // cap giữ nguyên như code bạn đang có
  // (bạn có thể giữ phần cap/hook cũ y hệt)

  ballSpriteCache.set(kind, c);
  return c;
}

function getBallSpecSprite(kind) {
  const key = `spec:${kind}`;
  if (ballSpecCache.has(key)) return ballSpecCache.get(key);

  const S = 96;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const r = S / 2;

  const P = BALL_PRESETS[kind] || BALL_PRESETS.emerald;

  // highlight nhỏ + gắt hơn
  const spot = g.createRadialGradient(
    r * 0.32,
    r * 0.28,
    0,
    r * 0.32,
    r * 0.28,
    r * 0.45
  );
  spot.addColorStop(0.0, "rgba(255,255,255,1)");
  spot.addColorStop(0.14, `rgba(${P.hi[0]},${P.hi[1]},${P.hi[2]},0.7)`);
  spot.addColorStop(0.5, `rgba(${P.hi[0]},${P.hi[1]},${P.hi[2]},0.12)`);
  spot.addColorStop(1.0, "rgba(0,0,0,0)");
  g.fillStyle = spot;
  g.fillRect(0, 0, S, S);

  // streak sắc hơn
  g.save();
  g.translate(r, r);
  g.rotate(-0.65);
  const streak = g.createLinearGradient(-r, 0, r, 0);
  streak.addColorStop(0.0, "rgba(255,255,255,0)");
  streak.addColorStop(0.49, "rgba(255,255,255,0.16)");
  streak.addColorStop(0.5, "rgba(255,255,255,0.92)");
  streak.addColorStop(0.51, "rgba(255,255,255,0.14)");
  streak.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = streak;
  g.fillRect(-r * 1.2, -r * 0.06, r * 2.4, r * 0.12);
  g.restore();

  ballSpecCache.set(key, c);
  return c;
}

// ===== phân bố đều hơn + gốc dày hơn =====
let ballSeq = 0;
const GOLDEN_ANGLE = 2.399963229728653;

class Particle {
  constructor() {
    // ✅ gốc dày hơn
    const uY = Math.random();
    const relY = Math.pow(uY, 0.52); // giảm nữa => gốc dày hơn
    const y = (relY - 0.5) * treeHeight;

    this.ty = y;
    const maxR = relY * treeRadius;

    // ✅ ball nhiều hơn ở gốc
    const isMobile = window.innerWidth < 768;
    let ballChance = 0.035 + 0.14 * Math.pow(relY, 1.9);
    if (isMobile) ballChance *= 0.92;

    this.isBall = Math.random() < ballChance;

    // ✅ góc đều hơn cho ball
    let ang;
    if (this.isBall) {
      const jitter = (Math.random() - 0.5) * 0.28;
      ang = (ballSeq++ * GOLDEN_ANGLE + jitter) % (Math.PI * 2);
    } else {
      ang = Math.random() * Math.PI * 2;
    }

    const r = this.isBall
      ? maxR * (0.84 + 0.16 * Math.pow(Math.random(), 0.22))
      : maxR * Math.sqrt(Math.random());

    this.tx = r * Math.cos(ang);
    this.tz = r * Math.sin(ang);

    // sphere shell
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const ss = Math.sqrt(1 - u * u);
    const ux = ss * Math.cos(phi);
    const uy = u;
    const uz = ss * Math.sin(phi);
    const shell = 0.75 + 0.45 * Math.random();
    this.sx = ux * treeRadius * shell;
    this.sy = uy * treeRadius * shell;
    this.sz = uz * treeRadius * shell;

    if (this.isBall) {
      this.ballKind = pickBallKind();
      this.ballSprite = getBallSprite(this.ballKind);
      this.specSprite = getBallSpecSprite(this.ballKind);
    } else {
      this.color = pickWeighted(DUST_COLORS, DUST_WEIGHTS);
      this.sprite = getGlowSprite(this.color);
    }

    this.base = this.isBall
      ? 2.7 + Math.random() * 2.7
      : 0.9 + Math.random() * 2.8;
    this.blink = Math.random() * Math.PI * 2;
    this.bspeed =
      (this.isBall ? 0.012 : 0.016) +
      Math.random() * (this.isBall ? 0.04 : 0.06);

    this.isSquare = !this.isBall && Math.random() < 0.16;
    this.squareSize = 2 + Math.random() * 8;

    this.canGlare = Math.random() < (this.isBall ? 0.68 : 0.07);
    this.depthBias = (Math.random() * 2 - 1) * 0.12;
    this.glareSeed = Math.random() * Math.PI * 2;
  }

  draw(open, rotRad) {
    const w = window.innerWidth;
    const h = window.innerHeight;

    const spread = 1 + 0.95 * open;
    const burstNow = typeof window.burst === "number" ? window.burst : 0;
    const burstScale = 1 + 0.35 * burstNow * open;

    const swirl = open * 0.55;
    const swirlAng =
      rotRad * (1 + this.depthBias) + (this.ty / treeHeight) * swirl;

    const bx = lerp(this.tx, this.sx * spread, open) * burstScale;
    const by = lerp(this.ty, this.sy * spread, open) * burstScale;
    const bz = lerp(this.tz, this.sz * spread, open) * burstScale;

    const cos = Math.cos(swirlAng);
    const sin = Math.sin(swirlAng);
    const rx = bx * cos - bz * sin;
    const rz = bx * sin + bz * cos;

    const fov = 560;
    const scale = fov / (fov + rz + treeRadius);

    const x2 = rx * scale + w / 2;
    const y2 = by * scale + h / 2 + 18;

    this.blink += this.bspeed;
    const tw = (Math.sin(this.blink) + 1) / 2;

    let a = 0.18 + 0.82 * tw;
    const size = this.base * scale * (1 + 0.18 * open);

    // glare
    const nx0 = rx,
      ny0 = by,
      nz0 = rz + treeRadius * 0.25;
    const nlen = Math.sqrt(nx0 * nx0 + ny0 * ny0 + nz0 * nz0) + 1e-6;
    const nx = nx0 / nlen,
      ny = ny0 / nlen,
      nz = nz0 / nlen;

    const lx = -0.35,
      ly = -0.25,
      lz = 0.9;
    const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);

    const specPow = this.isBall ? 16 : 22;
    let spec = this.canGlare ? Math.pow(ndotl, specPow) : 0;
    spec *=
      0.65 + 0.35 * Math.sin(this.glareSeed + rotRad * 1.7 + this.blink * 0.9);
    spec = clamp(spec, 0, 1);

    a = Math.min(1, a + spec * (this.isBall ? 0.58 : 0.3));
    ctx.globalAlpha = a;

    if (this.isBall) {
      const drawS = size * 10.8;

      const haloSpr = getGlowSprite(haloColorForKind(this.ballKind));

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // ✅ halo mạnh hơn + rộng hơn
      ctx.globalAlpha = (0.18 + 0.42 * tw) * (0.6 + 0.4 * open);
      const haloS = drawS * 1.95;
      ctx.drawImage(haloSpr, x2 - haloS / 2, y2 - haloS / 2, haloS, haloS);

      // ball
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1.0;
      ctx.drawImage(
        this.ballSprite,
        x2 - drawS / 2,
        y2 - drawS / 2,
        drawS,
        drawS
      );

      // spec overlay
      if (spec > 0.06 && open > 0.12) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.min(0.98, spec * (0.55 + 0.45 * tw));

        const hx = (-0.12 + 0.1 * Math.sin(rotRad + this.glareSeed)) * drawS;
        const hy =
          (-0.18 + 0.08 * Math.cos(rotRad * 0.7 + this.glareSeed)) * drawS;

        const specS = drawS * 0.98;
        ctx.drawImage(
          this.specSprite,
          x2 - specS / 2 + hx,
          y2 - specS / 2 + hy,
          specS,
          specS
        );

        if (spec > 0.72) {
          ctx.globalAlpha = (spec - 0.72) * 1.65;
          const bloomS = drawS * 2.35;
          ctx.drawImage(
            haloSpr,
            x2 - bloomS / 2,
            y2 - bloomS / 2,
            bloomS,
            bloomS
          );
        }

        if (spec > 0.78) {
          ctx.globalAlpha = (spec - 0.78) * 2.4;
          ctx.strokeStyle = "rgba(255,255,255,0.96)";
          ctx.lineWidth = 1.1;
          const L = (10 + 30 * spec) * scale;
          ctx.beginPath();
          ctx.moveTo(x2 - L, y2);
          ctx.lineTo(x2 + L, y2);
          ctx.moveTo(x2, y2 - L);
          ctx.lineTo(x2, y2 + L);
          ctx.stroke();
        }
      }

      ctx.restore();
    } else {
      if (this.isSquare && open > 0.42) {
        ctx.save();
        ctx.translate(x2, y2);
        ctx.rotate((this.blink + rotRad) * 0.25);
        const s = this.squareSize * scale * (1 + 0.25 * open);
        ctx.fillStyle = this.color;
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      } else {
        const drawS = size * 13.2; // ✅ bụi rực hơn
        ctx.drawImage(
          this.sprite,
          x2 - drawS / 2,
          y2 - drawS / 2,
          drawS,
          drawS
        );
      }

      if ((tw > 0.93 || spec > 0.12) && open > 0.18) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = Math.min(0.62, 0.26 * a + spec * 0.7);
        ctx.strokeStyle = "rgba(255,255,255,0.94)";
        ctx.lineWidth = 1;
        const L = (8 + 22 * spec) * scale;
        ctx.beginPath();
        ctx.moveTo(x2 - L, y2);
        ctx.lineTo(x2 + L, y2);
        ctx.moveTo(x2, y2 - L);
        ctx.lineTo(x2, y2 + L);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function initParticles() {
  particles = [];
  ballSeq = 0;
  for (let i = 0; i < particleCount; i++) particles.push(new Particle());
}

// top star fade
function drawTopStar(alpha) {
  if (alpha <= 0.02) return;
  const w = window.innerWidth;
  const h = window.innerHeight;

  const topY = -treeHeight / 2;
  const fov = 560;
  const scale = fov / (fov + treeRadius);

  const cx = w / 2;
  const cy = topY * scale + h / 2 + 18;

  ctx.save();
  ctx.globalAlpha = alpha;

  const spikes = 5,
    outer = 42 * scale,
    inner = 18 * scale;
  let rot = (Math.PI / 2) * 3;
  let x = cx,
    y = cy;
  const step = Math.PI / spikes;

  ctx.beginPath();
  ctx.moveTo(cx, cy - outer);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outer;
    y = cy + Math.sin(rot) * outer;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * inner;
    y = cy + Math.sin(rot) * inner;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.closePath();

  ctx.fillStyle = "rgba(255, 215, 0, 1)";
  ctx.shadowBlur = 30;
  ctx.shadowColor = "rgba(255, 60, 170, 0.45)";
  ctx.fill();
  ctx.restore();
}

// =====================
// MAIN animate loop
// =====================
function loop() {
  drawBackdrop();
  drawStars();

  // decay burst
  if (typeof window.burst === "number") {
    window.burst *= 0.9;
    if (window.burst < 0.002) window.burst = 0;
  }

  const rotRad = ((window.rotDeg || 0) * Math.PI) / 180;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const open = window.openFactor || 0;
  for (const p of particles) p.draw(open, rotRad);
  ctx.restore();

  toneBoost();
  drawTopStar(1 - (window.openFactor || 0));

  // Call gallery renderer if available (avoid killing the tree loop on errors)
  try {
    if (typeof window.animateCards === "function") window.animateCards();
  } catch (e) {
    // noop
  }
  requestAnimationFrame(loop);
}
