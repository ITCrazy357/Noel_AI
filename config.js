// ========== CONFIG + STATE DÙNG CHUNG ==========

// “TRANG CHỮ” trong khung
window.TEXT_CARDS = [
  {
    title: "🍀🍀🍀",
    sub: "🌟Chúc em thi tốt nhe🌟Có nhiều sức khỏe, thành công may mắn",
    tone: "gold",
  },
  { title: "🍀🍀🍀", sub: "Ông trời phù hộ em 😀", tone: "ice" },
  {
    title: "🍀🍀🍀",
    sub: "Có nhiều sức khỏe, thành công may mắn",
    tone: "rose",
  },
  { title: "🍀🍀🍀", sub: "Good Luck", tone: "amethyst" },
  { title: "🍀🍀🍀", sub: "Người đẹp thi tốt nha", tone: "sapphire" },
  { title: "🍀🍀🍀", sub: "🍀🍀🍀", tone: "emerald" },
];

window.TONE_STYLES = {
  gold: { a: "rgba(255, 210, 90, 1)", b: "rgba(255, 120, 60, 1)" },
  ice: { a: "rgba(140, 255, 255, 1)", b: "rgba(80, 170, 255, 1)" },
  rose: { a: "rgba(255, 120, 200, 1)", b: "rgba(255, 80, 80, 1)" },
  sapphire: { a: "rgba(90, 170, 255, 1)", b: "rgba(90, 70, 255, 1)" },
  amethyst: { a: "rgba(210, 140, 255, 1)", b: "rgba(255, 90, 220, 1)" },
  emerald: { a: "rgba(100, 255, 170, 1)", b: "rgba(30, 180, 255, 1)" },
};

// Helpers
window.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
window.lerp = (a, b, t) => a + (b - a) * t;
window.mod = (n, m) => ((n % m) + m) % m;

// State (GIỮ NGUYÊN VỊ TRÍ XOAY)
window.rotDeg = 0;

// ✅ mở/thu cây theo 5 ngón
window.openFactor = 0; // 0..1  (tree open)

// ✅ mở/thu “ảnh/chữ” theo pinch
window.photoFactor = 0; // 0..1  (pinch view)

// effect
window.burst = 0;

// snap lock khi pinch view
window.snapLock = false;
window.snapLockIdx = 0;
