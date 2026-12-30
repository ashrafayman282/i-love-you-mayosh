/* ══════════════════════════════════════════════
   الشهب والفرقعة: نجوم بتتفجّر في السما
   ══════════════════════════════════════════════ */
(function () {
  var cv = document.getElementById("burst");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, parts = [], raf = 0, running = false;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PALETTE = [
    [255, 233, 189], [232, 201, 138], [255, 246, 226],
    [217, 140, 134], [255, 214, 170], [186, 206, 255]
  ];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", function () {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 160);
  }, { passive: true });

  function pick() { return PALETTE[Math.floor(Math.random() * PALETTE.length)]; }

  function fire(x, y, opt) {
    if (still) return;
    opt = opt || {};
    var count = opt.count || 46;
    var power = opt.power || 5.2;
    var base = opt.color || pick();
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * 6.2832;
      var sp = power * (0.35 + Math.pow(Math.random(), 0.6));
      var c = Math.random() < 0.7 ? base : pick();
      parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        size: 0.9 + Math.random() * 1.7,
        c: c
      });
    }
    start();
  }

  function sparkle(x, y, n) {
    if (still) return;
    for (var i = 0; i < (n || 14); i++) {
      var ang = Math.random() * 6.2832;
      var sp = 0.6 + Math.random() * 2.2;
      parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 0.3,
        life: 1, decay: 0.014 + Math.random() * 0.02,
        size: 0.7 + Math.random() * 1.1,
        c: pick()
      });
    }
    start();
  }

  function celebrate() {
    if (still) return;
    var spots = [
      [W * 0.28, H * 0.30], [W * 0.72, H * 0.24], [W * 0.5, H * 0.40],
      [W * 0.18, H * 0.52], [W * 0.82, H * 0.48]
    ];
    spots.forEach(function (p, i) {
      setTimeout(function () { fire(p[0], p[1], { count: 60, power: 6.4 }); }, i * 420);
    });
    setTimeout(function () { fire(W * 0.5, H * 0.34, { count: 90, power: 7.6 }); }, 2300);
  }

  function start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vx *= 0.985; p.vy *= 0.985;
      p.vy += 0.055;
      p.x += p.vx; p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      var a = Math.max(0, p.life);
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 6);
      g.addColorStop(0, "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + (a * 0.95) + ")");
      g.addColorStop(1, "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 6, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + (a * 0.5) + ")";
      ctx.lineWidth = p.size * 0.8;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    if (parts.length) { raf = requestAnimationFrame(loop); }
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  resize();
  window.Burst = { fire: fire, sparkle: sparkle, celebrate: celebrate };
})();
