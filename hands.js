// =====================
// HAND GESTURES
// - Xòe 5 ngón => bung cây (openFactor)
// - Nắm tay => thu cây
// - Chụm ngón cái + trỏ (pinch) => mở ảnh (photoFactor)
// - Mở pinch => thu ảnh
// - Xoay cây luôn luôn (kể cả xòe / nắm)
// - Xoay tới đâu giữ nguyên tới đó (không tự quay về)
// =====================

const MIRROR_X = true;

// Tune (nhạy hơn một chút)
const OPEN_MIN = 1.25;
const OPEN_MAX = 2.15;
const PINCH_CLOSE = 0.16;
const PINCH_OPEN = 0.46;

const OPEN_SMOOTH = 0.18;
const PHOTO_SMOOTH = 0.22;

// rotation power (dx is normalized 0..1)
const ROT_POWER_MIN = 220;
const ROT_POWER_MAX = 320;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function palmX(lm) {
  const idx = [0, 5, 9, 13, 17];
  let s = 0;
  for (const i of idx) s += lm[i].x;
  const x = s / idx.length;
  return MIRROR_X ? 1 - x : x;
}

function fingerExtendedByY(lm, tip, pip, mcp) {
  // MediaPipe: y tăng từ trên xuống dưới
  return lm[tip].y < lm[pip].y && lm[pip].y < lm[mcp].y;
}

function opennessScore(lm) {
  const wrist = lm[0];
  const palmRef = lm[9]; // middle_mcp
  const palm = dist(wrist, palmRef) + 1e-6;

  // continuous ratio (robust)
  const tips = [4, 8, 12, 16, 20];
  let sum = 0;
  for (const t of tips) sum += dist(wrist, lm[t]) / palm;
  const ratio = sum / tips.length; // ~1.2 fist -> ~2.2 open
  const ratioMapped = clamp01((ratio - OPEN_MIN) / (OPEN_MAX - OPEN_MIN));

  // discrete extended count (more stable for true fist)
  const ext =
    (fingerExtendedByY(lm, 8, 6, 5) ? 1 : 0) +
    (fingerExtendedByY(lm, 12, 10, 9) ? 1 : 0) +
    (fingerExtendedByY(lm, 16, 14, 13) ? 1 : 0) +
    (fingerExtendedByY(lm, 20, 18, 17) ? 1 : 0);
  const extScore = ext / 4;

  return clamp01(0.55 * ratioMapped + 0.45 * extScore);
}

function pinchScore(lm) {
  const wrist = lm[0];
  const palmRef = lm[9];
  const palm = dist(wrist, palmRef) + 1e-6;

  const d = dist(lm[4], lm[8]) / palm; // thumb_tip to index_tip
  // pinchStrength = 1 when closed, 0 when open
  const t = clamp01((d - PINCH_CLOSE) / (PINCH_OPEN - PINCH_CLOSE));
  return 1 - t;
}

const videoElement = document.getElementsByClassName("input_video")[0];
let lastPalmX = null;

function onResults(results) {
  const hasHand =
    results.multiHandLandmarks && results.multiHandLandmarks.length > 0;

  if (hasHand) {
    const lm = results.multiHandLandmarks[0];

    const openTarget = opennessScore(lm);
    const pinch = pinchScore(lm);

    // Tree open/close by "5 fingers" (open)
    const prevOpen = typeof window.openFactor === "number" ? window.openFactor : 0;
    window.openFactor = prevOpen * (1 - OPEN_SMOOTH) + openTarget * OPEN_SMOOTH;

    // Photo open/close by pinch (only when hand is fairly open)
    const photoTarget = openTarget > 0.35 ? pinch : 0;
    const prevPhoto =
      typeof window.photoFactor === "number" ? window.photoFactor : 0;
    window.photoFactor =
      prevPhoto * (1 - PHOTO_SMOOTH) + photoTarget * PHOTO_SMOOTH;

    // Rotate always (open or fist). Keep rotation where it is.
    const x = palmX(lm);
    if (lastPalmX !== null) {
      const dx = x - lastPalmX;
      // ignore huge jumps
      if (Math.abs(dx) < 0.28) {
        const photoNow = window.photoFactor || 0;
        let power = lerp(ROT_POWER_MIN, ROT_POWER_MAX, openTarget);
        // when opening photo, reduce rotation a bit to make snap stable
        power *= 1 - 0.55 * photoNow;
        window.rotDeg = (window.rotDeg || 0) + dx * power;
      }
    }
    lastPalmX = x;
  } else {
    // No hand: keep rotDeg, just gently close tree + photo.
    const o = typeof window.openFactor === "number" ? window.openFactor : 0;
    const p = typeof window.photoFactor === "number" ? window.photoFactor : 0;
    window.openFactor = o * 0.9;
    window.photoFactor = p * 0.85;
    lastPalmX = null;
  }
}

// Expose for main.js
window.__noel_onResults = onResults;
