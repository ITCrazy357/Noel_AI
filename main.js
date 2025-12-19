// ========== MAIN / START CAMERA ==========

window.startApp = function startApp() {
  document.getElementById("start-btn").style.display = "none";
  document.getElementById("loading").style.display = "block";

  const videoElement = document.querySelector(".input_video");
  if (!videoElement) {
    console.warn(".input_video not found");
    return;
  }

  // Lazy init MediaPipe Hands
  if (!window.hands) {
    if (typeof window.Hands !== "function") {
      alert(
        "Không load được MediaPipe Hands (CDN). Hãy kiểm tra mạng và refresh lại trang."
      );
      return;
    }
    const hands = new window.Hands({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    if (typeof window.__noel_onResults === "function") {
      hands.onResults(window.__noel_onResults);
    }

    window.hands = hands;
  }

  const camera = new Camera(videoElement, {
    onFrame: async () => {
      await window.hands.send({ image: videoElement });
    },
    width: 1280,
    height: 720,
  });

  camera.start().then(() => {
    document.getElementById("loading").style.display = "none";
  });
};

// init render (tree.js sẽ có resize() + loop())
resize();
loop();
