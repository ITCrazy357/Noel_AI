// ========== GALLERY (TEXT CARDS) ==========

const wrap = document.getElementById("gallery-wrap");
const carousel = document.getElementById("carousel");

const cards = [];
const N = TEXT_CARDS.length;
const stepDeg = 360 / N;

// radius 3D (được cập nhật trong tree.js/resize())
window.baseRadius = 260;

window.focusIdx = 0;
let lastFocusIdx = -1;

function computeFocusIndex() {
  const rd = typeof window.rotDeg === "number" ? window.rotDeg : 0;
  return mod(Math.round(-rd / stepDeg), N);
}

window.buildCards = function buildCards() {
  carousel.innerHTML = "";
  cards.length = 0;

  for (let i = 0; i < N; i++) {
    const data = TEXT_CARDS[i];
    const tone = TONE_STYLES[data.tone] || TONE_STYLES.gold;

    const card = document.createElement("div");
    card.className = "card";
    card.style.setProperty("--toneA", tone.a);
    card.style.setProperty("--toneB", tone.b);

    const inner = document.createElement("div");
    inner.className = "card-inner text-card";

    const glow = document.createElement("div");
    glow.className = "text-glow";

    const title = document.createElement("div");
    title.className = "text-title";
    title.textContent = data.title;

    const sub = document.createElement("div");
    sub.className = "text-sub";
    sub.textContent = data.sub;

    inner.appendChild(glow);
    inner.appendChild(title);
    inner.appendChild(sub);

    card.appendChild(inner);
    carousel.appendChild(card);

    cards.push({ el: card, ang: i * stepDeg });
  }
};

window.animateCards = function animateCards() {
  const open = typeof window.openFactor === "number" ? window.openFactor : 0;
  const photo = typeof window.photoFactor === "number" ? window.photoFactor : 0;
  const rot = typeof window.rotDeg === "number" ? window.rotDeg : 0;

  // ✅ hiện gallery khi cây mở (5 ngón)
  const vis = open > 0.06;
  wrap.style.opacity = vis ? "1" : "0";
  wrap.style.transform = vis
    ? `translateZ(0) scale(${lerp(0.88, 1.02, open)})`
    : "translateZ(0) scale(0.86)";

  // ✅ SNAP CHỈ KHI PINCH (photoFactor cao)
  // => xoay đến đâu giữ đó, KHÔNG tự quay về
  if (photo > 0.62 && !window.snapLock) {
    window.snapLock = true;
    window.snapLockIdx = computeFocusIndex();
    window.burst = 1;
  }

  if (window.snapLock) {
    const target = -window.snapLockIdx * stepDeg;
    window.rotDeg = lerp(rot, target, 0.35); // bắt rất nhanh
    if (Math.abs(window.rotDeg - target) < 0.15) window.rotDeg = target; // đóng cứng
    if (photo < 0.22) window.snapLock = false; // thả pinch => thôi snap
  }

  carousel.style.transform = `rotateY(${window.rotDeg || 0}deg)`;

  const radius = baseRadius * lerp(0.55, 1.0, open);
  focusIdx = window.snapLock ? window.snapLockIdx : computeFocusIndex();

  const now = performance.now();

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const isActive = i === focusIdx && open > 0.06;

    c.el.classList.toggle("active", isActive);

    // ✅ khi mở “ảnh/chữ” thì giảm rung/float
    const floatY = Math.sin(now / 700 + i) * 4 * (1 - photo);

    // ✅ pinch chỉ phóng to card đang ở trước mặt
    const pop = isActive ? photo : 0;

    const PREVIEW_SCALE = 0.06;
    const ZOOM_MULT = lerp(1.0, 15.0, pop);
    const sc = PREVIEW_SCALE * ZOOM_MULT;

    const z = radius + pop * 180;

    // làm card khác mờ đi khi đang xem
    if (photo > 0.55 && !isActive) {
      c.el.style.opacity = "0.32";
      c.el.style.filter = "blur(0.8px) saturate(0.85)";
    } else {
      c.el.style.opacity = "1";
      c.el.style.filter = "none";
    }

    // ✅ luôn đối diện người xem (đúng thẳng), không xiên:
    c.el.style.transform = `translate(-50%, -50%)
      rotateY(${c.ang}deg) translateZ(${z}px) rotateY(${-c.ang}deg)
      translateY(${floatY}px) scale(${sc})`;
  }

  if (focusIdx !== lastFocusIdx && open > 0.2) {
    lastFocusIdx = focusIdx;
  }
};

// init
buildCards();
