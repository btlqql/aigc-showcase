/* ============ 进入界面：神经网络背景 + 点击「启幕」一线光裂幕 ============ */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains("intro-active")) return;

  var intro = document.getElementById("intro");
  var enterBtn = document.getElementById("intro-enter");
  var canvas = document.getElementById("intro-canvas");
  var seam = document.getElementById("intro-seam");
  var curtainL = document.getElementById("curtain-left");
  var curtainR = document.getElementById("curtain-right");
  if (!intro || !enterBtn || !canvas || !seam || !curtainL || !curtainR) return;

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

  /* ---------- 弹簧：给幕布重量感与自然的收势 ---------- */
  function spring(cfg) {
    var p = cfg.from || 0, v = cfg.v0 || 0, to = cfg.to;
    var k = cfg.k || 120, c = cfg.c || 21;
    var last = performance.now();
    function step(now) {
      var dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      var a = -k * (p - to) - c * v;
      v += a * dt;
      p += v * dt;
      cfg.onUpdate(p, v);
      if (Math.abs(p - to) > 0.5 || Math.abs(v) > 5) {
        requestAnimationFrame(step);
      } else {
        cfg.onUpdate(to, 0);
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------- 点击「启幕」：一线光从按钮处向上下裂开 → 光晕炸开 → 幕布被光推开 ---------- */
  var opening = false;
  var DONE_MS = 1500;

  function open() {
    if (opening) return;
    opening = true;
    enterBtn.disabled = true;

    // 光线的起点对准按钮中心：从你点击的位置向上下裂开
    var rect = enterBtn.getBoundingClientRect();
    seam.style.transformOrigin = "50% " + (rect.top + rect.height / 2).toFixed(1) + "px";

    intro.classList.add("is-opening");    // 前景/画布/水印/颗粒淡出，光效启动
    root.classList.add("intro-opening");  // 主页回落 + 首屏文字依次升起

    // 1) 一道白线从按钮处向上下划出
    setTimeout(function () { seam.classList.add("is-drawing"); }, 60);

    // 2) 线裂成光缝：光晕与横向光束炸开，两扇幕布被光推开
    setTimeout(function () {
      seam.classList.remove("is-drawing");
      seam.classList.add("is-cracking");

      var target = window.innerWidth * 0.51 + 40;
      spring({ from: 0, to: -target, v0: -1700, k: 120, c: 21, onUpdate: function (p) { curtainL.style.transform = "translate3d(" + p + "px,0,0)"; } });
      spring({ from: 0, to: target, v0: 1700, k: 120, c: 21, onUpdate: function (p) { curtainR.style.transform = "translate3d(" + p + "px,0,0)"; } });
    }, 320);

    // 3) 收尾
    setTimeout(function () {
      root.classList.remove("intro-active");
      root.classList.remove("intro-opening");
      intro.setAttribute("aria-hidden", "true");
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    }, DONE_MS);
  }

  enterBtn.addEventListener("click", open);
})();
