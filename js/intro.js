/* ============ 进入界面：神经网络背景 + 点击「启幕」大幕左右拉开 ============ */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains("intro-active")) return;

  var intro = document.getElementById("intro");
  var enterBtn = document.getElementById("intro-enter");
  var canvas = document.getElementById("intro-canvas");
  if (!intro || !enterBtn || !canvas) return;

  /* ---------- 背景：缓慢漂移的神经网络节点 ---------- */
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, nodes = [];
  var rafId = 0;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.max(26, Math.min(64, Math.round((W * H) / 24000)));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.2 + 0.6
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var linkDist = Math.min(150, Math.max(110, W * 0.09));
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      if (!reduced) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
      }
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < linkDist) {
          ctx.strokeStyle = "rgba(255, 255, 255, " + (0.09 * (1 - d / linkDist)).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    draw();
    rafId = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  if (reduced) { draw(); } else { loop(); }

  /* ---------- 点击「启幕」：幕布中缝亮起 → 左右拉开 → 进入主页 ---------- */
  var opening = false;
  var OPEN_MS = 1220;

  function open() {
    if (opening) return;
    opening = true;
    enterBtn.disabled = true;
    root.classList.add("intro-opening");
    intro.classList.add("is-opening");
    setTimeout(function () {
      root.classList.remove("intro-active");
      root.classList.remove("intro-opening");
      intro.setAttribute("aria-hidden", "true");
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    }, OPEN_MS);
  }

  enterBtn.addEventListener("click", open);
})();
