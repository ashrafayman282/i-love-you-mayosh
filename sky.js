/* ══════════════════════════════════════════════
   السما: نجوم بتلمع، وشهاب كل شوية
   ══════════════════════════════════════════════ */
(function () {
  var cv = document.getElementById("sky");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, stars = [], shooters = [], raf = 0, t0 = performance.now();
  var ptrX = 0, ptrY = 0, aimX = 0, aimY = 0, nextShoot = 5200;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function build() {
    var n = Math.round(Math.min(460, Math.max(110, (W * H) / 3400)));
    stars = [];
    for (var i = 0; i < n; i++) {
      var depth = Math.random();
      var warm = Math.random();
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.3 + depth * 0.95 + (Math.random() < 0.03 ? 0.8 : 0),
        a: 0.14 + Math.random() * 0.5,
        tw: rand(0.4, 1.9),
        ph: Math.random() * 6.283,
        d: depth,
        c: warm > 0.72 ? [255, 232, 190] : warm > 0.4 ? [226, 232, 255] : [255, 248, 236]
      });
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    if (still) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = still ? 1 : 0.55 + 0.45 * Math.sin(t * s.tw + s.ph);
      var a = s.a * tw;
      var x = s.x + ptrX * (8 + s.d * 26);
      var y = s.y + ptrY * (8 + s.d * 26);
      var r = s.r;
      var glow = r * 2.1;
      var g = ctx.createRadialGradient(x, y, 0, x, y, glow);
      g.addColorStop(0, "rgba(" + s.c[0] + "," + s.c[1] + "," + s.c[2] + "," + (a * 0.95) + ")");
      g.addColorStop(0.28, "rgba(" + s.c[0] + "," + s.c[1] + "," + s.c[2] + "," + (a * 0.3) + ")");
      g.addColorStop(1, "rgba(" + s.c[0] + "," + s.c[1] + "," + s.c[2] + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, glow, 0, 6.2832);
      ctx.fill();
      if (r > 1.5) {
        ctx.fillStyle = "rgba(255,246,225," + (a * 0.9) + ")";
        ctx.beginPath();
        ctx.arc(x, y, r * 0.55, 0, 6.2832);
        ctx.fill();
      }
    }
    for (var k = shooters.length - 1; k >= 0; k--) {
      var sh = shooters[k];
      sh.life -= 0.016;
      sh.x += sh.vx; sh.y += sh.vy;
      var fade = Math.max(0, sh.life / sh.max);
      var lg = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 22, sh.y - sh.vy * 22);
      lg.addColorStop(0, "rgba(255,244,214," + (0.85 * fade) + ")");
      lg.addColorStop(1, "rgba(255,244,214,0)");
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.vx * 22, sh.y - sh.vy * 22);
      ctx.stroke();
      if (sh.life <= 0) shooters.splice(k, 1);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function spawnShooter() {
    var fromLeft = Math.random() < 0.5;
    var x = fromLeft ? rand(-40, W * 0.45) : rand(W * 0.55, W + 40);
    var y = rand(H * 0.02, H * 0.42);
    var vx = (fromLeft ? 1 : -1) * rand(5.5, 9);
    var vy = rand(1.6, 3.2);
    shooters.push({ x: x, y: y, vx: vx, vy: vy, life: rand(0.5, 0.9), max: 0.9 });
  }

  function loop(now) {
    var t = (now - t0) / 1000;
    ptrX += (aimX - ptrX) * 0.045;
    ptrY += (aimY - ptrY) * 0.045;
    if (now > nextShoot) { spawnShooter(); nextShoot = now + rand(6000, 14000); }
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", function () {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 160);
  }, { passive: true });

  window.addEventListener("pointermove", function (e) {
    aimX = (e.clientX / window.innerWidth - 0.5) * -1;
    aimY = (e.clientY / window.innerHeight - 0.5) * -1;
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else if (!still) { raf = requestAnimationFrame(loop); }
  });

  resize();
  if (!still) raf = requestAnimationFrame(loop);
  window.Sky = { redraw: function () { if (still) draw(0); } };
})();
