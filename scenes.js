/* ══════════════════════════════════════════════
   الأقسام: العدّادات، الرسالة، النجوم، الأغنية
   ══════════════════════════════════════════════ */
window.Scenes = (function () {
  var G = window.GIFT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /* ══════════ ١ · العد التنازلي ══════════ */
  function nextNewYear(now) {
    var y = now.getFullYear();
    var t = new Date(y, 0, 1, 0, 0, 0, 0);
    if (now.getTime() >= t.getTime()) t = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    return t;
  }
  var targetDate = nextNewYear(new Date());
  var target = targetDate.getTime();
  var rangOnce = false;
  window.__nextNewYear = nextNewYear;

  function paintYear() {
    var y = String(targetDate.getFullYear());
    var pd = document.getElementById("panelDate");
    if (pd) pd.textContent = "01 · 01 · " + y;
    var gd = document.getElementById("greetDate");
    if (gd) gd.textContent = "01 Jan " + y;
    var hk = document.getElementById("helloKicker");
    if (hk) hk.textContent = "رسالة السنة الجديدة " + y;
    var ar = document.getElementById("count");
    if (ar) ar.setAttribute("aria-label", "الوقت الفاضل لأول دقيقة من سنة " + y);
  }
  paintYear();
  var cD = $("#cD"), cH = $("#cH"), cM = $("#cM"), cS = $("#cS");
  var countLabel = $("#countLabel"), helloScene = $("#s-hello");

  function tickCount() {
    var left = target - Date.now();
    if (left <= 0) {
      targetDate = nextNewYear(new Date());
      target = targetDate.getTime();
      paintYear();
      left = Math.max(0, target - Date.now());
      if (!rangOnce) {
        rangOnce = true;
        helloScene.classList.add("is-now");
        countLabel.textContent = G.COUNT_CAPTION_NOW || "السنة الجديدة ابتدت";
        if (window.Burst) window.Burst.celebrate();
      }
    }
    var sec = Math.floor(left / 1000);
    var d = Math.floor(sec / 86400);
    cD.textContent = d < 10 ? "0" + d : String(d);
    cH.textContent = pad2(Math.floor(sec / 3600) % 24);
    cM.textContent = pad2(Math.floor(sec / 60) % 60);
    cS.textContent = pad2(sec % 60);
  }

  /* ══════════ ٢ · بدايتنا ══════════ */
  var startAt = Date.parse(G.START_DATE);

  var dotS = $("#dotS"), dotM = $("#dotM"), dotH = $("#dotH");

  (function placeDots() {
    if (!dotS) return;
    var set = function (g, r) { var c = g.firstElementChild; c.setAttribute("cx", 150); c.setAttribute("cy", 150 - r); };
    set(dotS, 74); set(dotM, 103); set(dotH, 132);
  })();

  (function ticks() {
    var g = $("#tickMarks");
    if (!g) return;
    var NS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 60; i++) {
      var a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      var major = i % 5 === 0;
      var r1 = 140, r2 = major ? 145 : 143;
      var l = document.createElementNS(NS, "line");
      l.setAttribute("x1", 150 + Math.cos(a) * r1);
      l.setAttribute("y1", 150 + Math.sin(a) * r1);
      l.setAttribute("x2", 150 + Math.cos(a) * r2);
      l.setAttribute("y2", 150 + Math.sin(a) * r2);
      if (major) l.setAttribute("class", "major");
      g.appendChild(l);
    }
  })();

  function arabicSpan(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + " " + few;
    return n + " " + many;
  }

  function spanText(from, now) {
    var y = now.getFullYear() - from.getFullYear();
    var m = now.getMonth() - from.getMonth();
    var d = now.getDate() - from.getDate();
    if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    var out = [];
    if (y) out.push(arabicSpan(y, "سنة", "سنتين", "سنوات", "سنة"));
    if (m) out.push(arabicSpan(m, "شهر", "شهرين", "شهور", "شهر"));
    if (d) out.push(arabicSpan(d, "يوم", "يومين", "أيام", "يوم"));
    return out.join(" و ");
  }

  function tickSince() {
    var now = new Date();
    var ms = Math.max(0, now.getTime() - startAt);
    var h = Math.floor(ms / 3600000) % 24;
    var m = Math.floor(ms / 60000) % 60;
    var s = Math.floor(ms / 1000) % 60;
    if (!dotS) return;
    var sa = s / 60 * 360, ma = (m + s / 60) / 60 * 360, ha = (h + m / 60) / 24 * 360;
    dotS.style.transform = "rotate(" + sa + "deg)";
    dotM.style.transform = "rotate(" + ma + "deg)";
    dotH.style.transform = "rotate(" + ha + "deg)";
  }

  /* ══════════ ٣ · الرسالة ══════════ */
  var words = [], wi = 0, letterEl = $("#letter");
  function buildLetter() {
    if (!letterEl) return;
    (G.LETTER || []).forEach(function (text) {
      var p = document.createElement("p");
      text.split(" ").forEach(function (w, i) {
        if (i) p.appendChild(document.createTextNode(" "));
        var sp = document.createElement("span");
        sp.className = "w";
        sp.textContent = w;
        p.appendChild(sp);
        words.push(sp);
      });
      letterEl.appendChild(p);
    });
  }
  function revealLetter() {
    if (!words.length) return;
    var limit = innerHeight * 0.9;
    while (wi < words.length && words[wi].getBoundingClientRect().top < limit) {
      words[wi].classList.add("on");
      wi++;
    }
    var sign = $("#sign");
    if (wi >= words.length && sign) sign.classList.add("in");
  }

  /* ══════════ ٣ · بقالنا مع بعض ══════════ */
  var tY = $("#tY"), tMo = $("#tMo"), tD = $("#tD"), tH = $("#tH"), tMi = $("#tMi"), tS = $("#tS");
  var fromDate = new Date(Date.parse(G.START_DATE));

  function tickTogether() {
    if (!tY) return;
    var now = new Date();
    var y = now.getFullYear() - fromDate.getFullYear();
    var mo = now.getMonth() - fromDate.getMonth();
    var d = now.getDate() - fromDate.getDate();
    var h = now.getHours() - fromDate.getHours();
    var mi = now.getMinutes() - fromDate.getMinutes();
    var se = now.getSeconds() - fromDate.getSeconds();
    if (se < 0) { se += 60; mi--; }
    if (mi < 0) { mi += 60; h--; }
    if (h < 0) { h += 24; d--; }
    if (d < 0) { mo--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (mo < 0) { y--; mo += 12; }
    tY.textContent = y;
    tMo.textContent = mo;
    tD.textContent = d;
    tH.textContent = h;
    tMi.textContent = mi;
    tS.textContent = se < 10 ? "0" + se : se;
  }

  /* ══════════ ٤ · النجوم ══════════ */
  var NS = "http://www.w3.org/2000/svg";
  var PTS = [[160, 99], [186.6, 54.7], [272.9, 63.2], [272.9, 155.6], [186.6, 237.3], [160, 279.4], [133.4, 237.3], [47.1, 155.6], [47.1, 63.2], [133.4, 54.7]];
  var next = 0, nodes = [], links = [], constEl = $("#const"), sayEl = $("#say"), sayT;

  function el(n, attrs, parent) {
    var e = document.createElementNS(NS, n);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function buildConst() {
    if (!constEl) return;
    var d = "M" + PTS.map(function (p) { return p.join(" "); }).join("L") + "Z";
    el("path", { "class": "guide", d: d, pathLength: 1 }, constEl);
    el("path", { "class": "fill", d: d }, constEl);
    links = PTS.map(function (p, i) {
      var q = PTS[(i + 1) % PTS.length];
      return el("line", { "class": "link", pathLength: 1, x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, constEl);
    });
    nodes = PTS.map(function (p, i) {
      var g = el("g", { "class": "n", transform: "translate(" + p[0] + "," + p[1] + ")", role: "button", tabindex: -1, "aria-label": "النجمة " + (i + 1) }, constEl);
      el("circle", { "class": "halo", r: 17 }, g);
      el("path", { "class": "st", d: "M0-8 L2-2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2-2 Z" }, g);
      el("circle", { "class": "hit", r: 23 }, g);
      g.addEventListener("click", function () { tap(i); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(i); }
      });
      return g;
    });
    paintNodes(-1);
  }

  function paintNodes(now) {
    nodes.forEach(function (n, i) {
      var can = i <= next;
      n.setAttribute("class", "n" + (i < next ? " lit" : "") + (i === next ? " next" : "") + (can ? " can" : "") + (i === now ? " now" : ""));
      n.setAttribute("tabindex", can ? 0 : -1);
      n.setAttribute("aria-disabled", can ? "false" : "true");
    });
  }

  function tap(i) {
    if (i > next) return;
    var fresh = i === next;
    var r = nodes[i].getBoundingClientRect();
    if (fresh) {
      if (i > 0) links[i - 1].classList.add("on");
      next++;
      if (window.Burst) window.Burst.sparkle(r.left + r.width / 2, r.top + r.height / 2, 18);
      if (window.Sound) window.Sound.note(392 + i * 26, 0.05);
    }
    paintNodes(i);
    sayEl.classList.remove("on");
    clearTimeout(sayT);
    sayT = setTimeout(function () {
      sayEl.firstElementChild.textContent = (G.STARS || [])[i] || "";
      sayEl.classList.add("on");
    }, 220);

    if (fresh && next === PTS.length) {
      setTimeout(function () {
        links[PTS.length - 1].classList.add("on");
        constEl.classList.add("done");
        $("#heartHint").textContent = G.HEART_DONE || "";
        var h = constEl.getBoundingClientRect();
        if (window.Burst) window.Burst.fire(h.left + h.width / 2, h.top + h.height * 0.45, { count: 80, power: 6.6 });
      }, 700);
    }
  }

  /* ══════════ ٥ · النجوم بتعزف ══════════ */
  function buildHarp() {
    var box = $("#harp");
    if (!box) return;
    var n = (G.HARP_NOTES || []).length || 8;
    var line = document.createElementNS(NS, "svg");
    line.setAttribute("class", "harp__line");
    line.setAttribute("viewBox", "0 0 100 100");
    line.setAttribute("preserveAspectRatio", "none");
    var pth = document.createElementNS(NS, "path");
    var d = "";
    for (var k = 0; k < n; k++) {
      var t = n === 1 ? 0.5 : k / (n - 1);
      var x = 8 + t * 84;
      var y = 66 - Math.sin(t * Math.PI) * 34 + (k % 2 ? 2.6 : -2.2);
      d += (k ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    pth.setAttribute("d", d);
    line.appendChild(pth);
    box.appendChild(line);

    for (var i = 0; i < n; i++) {
      var tt = n === 1 ? 0.5 : i / (n - 1);
      var px = 8 + tt * 84;
      var py = 66 - Math.sin(tt * Math.PI) * 34 + (i % 2 ? 2.6 : -2.2);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "harp__star";
      b.style.setProperty("--x", px + "%");
      b.style.setProperty("--y", py + "%");
      b.setAttribute("aria-label", "نجمة " + (i + 1));
      b.innerHTML = '<i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6 L14.6 9.4 L22.4 12 L14.6 14.6 L12 22.4 L9.4 14.6 L1.6 12 L9.4 9.4 Z"/></svg>';
      (function (idx) {
        b.addEventListener("click", function () {
          var freq = (G.HARP_NOTES || [])[idx] || 440;
          if (window.Sound) window.Sound.note(freq, 0.07);
          b.classList.add("hit");
          var r = b.getBoundingClientRect();
          if (window.Burst) window.Burst.sparkle(r.left + r.width / 2, r.top + r.height / 2, 10);
          setTimeout(function () { b.classList.remove("hit"); }, 520);
        });
      })(i);
      box.appendChild(b);
    }
  }

  /* ══════════ ٦ · الأمنية ══════════ */
  var WISH_KEY = "ny_wishes_v1";
  function loadWishes() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); } catch (e) { return []; }
  }
  function addLantern(text, animate) {
    var box = $("#lanterns");
    if (!box || !text) return;
    var d = document.createElement("div");
    d.className = "lantern" + (animate ? " rise" : "");
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6 L14.6 9.4 L22.4 12 L14.6 14.6 L12 22.4 L9.4 14.6 L1.6 12 L9.4 9.4 Z"/></svg><span></span>';
    d.lastElementChild.textContent = text;
    box.appendChild(d);
  }
  function initWish() {
    var form = $("#wishForm"), input = $("#wishInput");
    if (!form) return;
    loadWishes().forEach(function (t) { addLantern(t, false); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (input.value || "").trim();
      if (!v) { input.focus(); return; }
      var list = loadWishes();
      list.push(v);
      try { localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(-12))); } catch (err) {}
      addLantern(v, true);
      input.value = "";
      if (window.Sound) window.Sound.note(523.25, 0.06);
      var r = $("#lanterns").getBoundingClientRect();
      if (window.Burst) window.Burst.sparkle(r.left + r.width / 2, r.top + 20, 16);
    });
  }

  /* ══════════ ٧ · الأغنية (مشغّل يوتيوب الرسمي) ══════════ */
  var fillEl = $("#fill"), knobEl = $("#knob"), barEl = $("#bar"), tNow = $("#tNow"), tAll = $("#tAll");
  var playerEl = $("#player"), songEl = $("#song"), posterEl = $("#songPoster"), embedEl = $("#songEmbed");
  var ytPlayer = null, ytReady = false, apiRequested = false, ticker = 0, failed = false;

  function mmss(t) {
    t = Math.max(0, Math.floor(t || 0));
    return Math.floor(t / 60) + ":" + pad2(t % 60);
  }

  function ytState() {
    try { return ytPlayer && ytReady ? ytPlayer.getPlayerState() : -1; } catch (e) { return -1; }
  }

  function paintProgress() {
    var d = 0, c = 0;
    try {
      if (ytPlayer && ytReady) { d = ytPlayer.getDuration() || 0; c = ytPlayer.getCurrentTime() || 0; }
    } catch (e) {}
    var p = d ? Math.min(1, c / d) : 0;
    if (fillEl) fillEl.style.width = (p * 100).toFixed(2) + "%";
    if (knobEl) knobEl.style.left = (p * 100).toFixed(2) + "%";
    if (barEl) barEl.setAttribute("aria-valuenow", Math.round(p * 100));
    if (tNow) tNow.textContent = mmss(c);
    if (tAll) tAll.textContent = d ? mmss(d) : "0:00";
  }

  function setPlaying(on) {
    if (songEl) songEl.classList.toggle("is-playing", on);
    if (playerEl) playerEl.classList.toggle("is-playing", on);
  }

  function plainEmbed() {
    if (failed) return;
    failed = true;
    if (!embedEl) return;
    embedEl.hidden = false;
    embedEl.innerHTML = "";
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + G.SONG_YT +
      "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    f.title = (G.SONG_NAME || "") + " — " + (G.SONG_ARTIST || "");
    f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
    f.setAttribute("allowfullscreen", "");
    embedEl.appendChild(f);
    if (posterEl) posterEl.hidden = true;
    setPlaying(true);
  }

  function loadApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prev === "function") { try { prev(); } catch (e) {} }
      cb();
    };
    if (!apiRequested) {
      apiRequested = true;
      var tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.onerror = plainEmbed;
      document.head.appendChild(tag);
    }
    setTimeout(function () { if (!(window.YT && window.YT.Player)) plainEmbed(); }, 7000);
  }

  function startSong() {
    if (failed) return;
    if (ytPlayer) { if (ytReady) { try { ytPlayer.playVideo(); } catch (e) {} } return; }
    if (embedEl) embedEl.hidden = false;
    if (posterEl) posterEl.hidden = true;
    setPlaying(true);
    loadApi(function () {
      if (ytPlayer || failed) return;
      try {
        ytPlayer = new window.YT.Player("ytHost", {
          videoId: G.SONG_YT,
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, origin: location.origin },
          events: {
            onReady: function (e) { ytReady = true; try { e.target.playVideo(); } catch (err) {} paintProgress(); },
            onStateChange: function (e) { setPlaying(e.data === 1); paintProgress(); },
            onError: plainEmbed
          }
        });
      } catch (e) { plainEmbed(); }
      window.__ytPlayer = ytPlayer;
    });
  }

  function toggleSong() {
    if (failed) return;
    if (!ytPlayer) { startSong(); return; }
    if (!ytReady) return;
    var st = ytState();
    if (st === 1) { try { ytPlayer.pauseVideo(); } catch (e) {} }
    else { try { ytPlayer.playVideo(); } catch (e) {} }
  }

  function initSong() {
    if (!G.SONG_YT) return;
    if (posterEl) posterEl.addEventListener("click", startSong);
    if (playerEl) {
      var btn = $("#play");
      if (btn) btn.addEventListener("click", toggleSong);
    }
    if (barEl) {
      var seekTo = function (clientX) {
        if (!ytPlayer || !ytReady) { startSong(); return; }
        var r = barEl.getBoundingClientRect();
        var p = Math.min(0.999, Math.max(0, (clientX - r.left) / r.width));
        var d = 0;
        try { d = ytPlayer.getDuration() || 0; } catch (e) {}
        if (d) { try { ytPlayer.seekTo(p * d, true); } catch (e) {} }
        paintProgress();
      };
      barEl.addEventListener("click", function (e) { seekTo(e.clientX); });
      barEl.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        if (!ytPlayer || !ytReady) return;
        var d = 0, c = 0;
        try { d = ytPlayer.getDuration() || 0; c = ytPlayer.getCurrentTime() || 0; } catch (err) {}
        if (!d) return;
        try { ytPlayer.seekTo(Math.min(d - 1, Math.max(0, c + (e.key === "ArrowRight" ? 5 : -5))), true); } catch (err) {}
        paintProgress();
      });
    }
    clearInterval(ticker);
    ticker = setInterval(paintProgress, 500);
    paintProgress();
  }

  /* ══════════ ٨ · الظرف ══════════ */
  function initEnd() {
    var env = $("#env"), card = $("#endcard");
    if (!env) return;
    env.addEventListener("click", function () {
      env.classList.add("is-open");
      env.setAttribute("aria-expanded", "true");
      setTimeout(function () {
        card.hidden = false;
        card.classList.add("reveal");
        requestAnimationFrame(function () { card.classList.add("in"); });
        if (window.Burst) window.Burst.celebrate();
        if (window.Sound) window.Sound.note(659.25, 0.05);
      }, 620);
    });
  }

  /* ══════════ تشغيل ══════════ */
  function start() {
    tickCount();
    tickSince();
    tickTogether();
    setInterval(function () { tickCount(); tickSince(); tickTogether(); }, 250);
    buildLetter();
    buildConst();
    buildHarp();
    initWish();
    initSong();
    initEnd();
    revealLetter();
    addEventListener("scroll", revealLetter, { passive: true });
    addEventListener("resize", revealLetter, { passive: true });
  }

  return { start: start, revealLetter: revealLetter };
})();
