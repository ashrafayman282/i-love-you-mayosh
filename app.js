/* ══════════════════════════════════════════════
   تشغيل الموقع: البوابة، الأرقام، التنقّل
   ══════════════════════════════════════════════ */
(function () {
  var G = window.GIFT;
  var $ = function (s) { return document.querySelector(s); };
  var body = document.body;
  var gate = $("#gate"), stage = $("#stage"), pinEl = $("#pin"), padEl = $("#pad"), wrongEl = $("#wrong");
  var typed = "", busy = false, pinLen = String(G.PIN).length;

  function set(id, val) {
    var el = document.getElementById(id);
    if (el && typeof val === "string") el.textContent = val;
  }

  /* ── النصوص من الإعدادات ── */
  function bind() {
    set("introLine", G.INTRO_LINE);
    set("introTitle", G.INTRO_TITLE);
    set("codeTitle", G.CODE_TITLE);
    set("codeHint", G.CODE_HINT);
    set("greetDate", G.GREET_DATE);
    set("greetLine", G.GREET_LINE);
    set("startTitle", G.START_TITLE);
    set("startLine", G.START_LINE);
    set("startDate", G.START_LABEL);
    set("sinceLine", G.SINCE_LINE);
    set("letterTitle", G.LETTER_TITLE);
    set("heartTitle", G.HEART_TITLE);
    set("heartHint", G.HEART_HINT);
    set("harpTitle", G.HARP_TITLE);
    set("harpHint", G.HARP_HINT);
    set("wishTitle", G.WISH_TITLE);
    set("wishHint", G.WISH_HINT);
    set("wishLabel", G.WISH_LABEL);
    set("wishBtn", G.WISH_BTN);
    set("songTitle", G.SONG_TITLE);
    set("songName", G.SONG_NAME);
    set("songArtist", G.SONG_ARTIST);
    set("songHint", G.SONG_HINT);
    set("endTitle", G.END_TITLE);
    set("envHint", G.END_OPEN);
    set("endLine", G.END_LINE);
    set("endLine2", G.END_LINE2);
    set("endName", G.FULL_NAME);
    set("again", G.END_AGAIN);
    set("countLabel", G.COUNT_CAPTION);
    var wi = $("#wishInput");
    if (wi) wi.placeholder = G.WISH_PLACEHOLDER || "";
    document.title = G.INTRO_TITLE;
  }

  /* ── الرمز ── */
  function buildPin() {
    pinEl.innerHTML = "";
    for (var i = 0; i < pinLen; i++) pinEl.appendChild(document.createElement("i"));
    pinEl.setAttribute("aria-label", "الرمز فاضي");
  }

  function paintPin() {
    var kids = pinEl.children;
    for (var i = 0; i < kids.length; i++) kids[i].classList.toggle("on", i < typed.length);
    pinEl.setAttribute("aria-label", typed ? "الرمز " + typed.split("").join(" ") : "الرمز فاضي");
  }

  function buildPad() {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
    keys.forEach(function (k) {
      if (!k) {
        var sp = document.createElement("span");
        sp.className = "pad__spacer";
        padEl.appendChild(sp);
        return;
      }
      var b = document.createElement("button");
      b.type = "button";
      if (k === "del") {
        b.setAttribute("aria-label", "امسح");
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
      } else {
        b.textContent = k;
        b.setAttribute("aria-label", k);
      }
      b.addEventListener("click", function () { key(k); });
      padEl.appendChild(b);
    });
  }

  function key(k) {
    if (busy) return;
    if (k === "del") typed = typed.slice(0, -1);
    else if (typed.length < pinLen) typed += k;
    wrongEl.classList.remove("on");
    paintPin();
    if (typed.length === pinLen) {
      if (typed === String(G.PIN)) unlock();
      else fail();
    }
  }

  function fail() {
    busy = true;
    pinEl.classList.add("is-bad");
    wrongEl.textContent = G.CODE_WRONG;
    wrongEl.classList.add("on");
    setTimeout(function () {
      pinEl.classList.remove("is-bad");
      typed = "";
      paintPin();
      busy = false;
    }, 720);
  }

  /* ── الدخول ── */
  function unlock() {
    busy = true;
    if (window.Sound) window.Sound.unlock();
    gate.classList.add("is-leaving");
    setTimeout(function () {
      gate.hidden = true;
      stage.hidden = false;
      body.setAttribute("data-state", "open");
      window.scrollTo(0, 0);
      window.Scenes.start();
      initNav();
      setTimeout(function () {
        if (window.Burst) window.Burst.fire(innerWidth * 0.5, innerHeight * 0.28, { count: 70, power: 6.4 });
      }, 520);
    }, 880);
  }

  /* ── التنقّل والنقط والتقدّم ── */
  function initNav() {
    var scenes = [].slice.call(document.querySelectorAll(".scene"));
    var dots = $("#dots");
    dots.innerHTML = "";
    scenes.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", s.getAttribute("data-name") || ("قسم " + (i + 1)));
      b.addEventListener("click", function () {
        s.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      dots.appendChild(b);
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var idx = scenes.indexOf(e.target);
          [].forEach.call(dots.children, function (d, i) { d.classList.toggle("is-on", i === idx); });
        });
      }, { threshold: 0.42 });
      scenes.forEach(function (s) { io.observe(s); });
    }

    var flow = $(".flow");
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      document.documentElement.style.setProperty("--p", p.toFixed(4));
      if (flow) flow.style.setProperty("--progress", (p * 100).toFixed(2) + "%");
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();

    [].forEach.call(document.querySelectorAll("[data-next]"), function (btn) {
      btn.addEventListener("click", function () {
        var sec = btn.closest(".scene");
        var next = sec && sec.nextElementSibling;
        if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    var again = $("#again");
    if (again) {
      again.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ── تكات الساعة في اللوحة ── */
  function panelTicks() {
    var g = document.getElementById("artTicks");
    if (!g) return;
    var NS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 60; i++) {
      var a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      var major = i % 5 === 0;
      var r1 = 150, r2 = major ? 160 : 155;
      var l = document.createElementNS(NS, "line");
      l.setAttribute("x1", (200 + Math.cos(a) * r1).toFixed(2));
      l.setAttribute("y1", (200 + Math.sin(a) * r1).toFixed(2));
      l.setAttribute("x2", (200 + Math.cos(a) * r2).toFixed(2));
      l.setAttribute("y2", (200 + Math.sin(a) * r2).toFixed(2));
      if (major) l.setAttribute("class", "major");
      g.appendChild(l);
    }
  }

  /* ── لوحة المفاتيح ── */
  addEventListener("keydown", function (e) {
    if (gate.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Backspace") { e.preventDefault(); key("del"); return; }
    var ar = "٠١٢٣٤٥٦٧٨٩".indexOf(e.key);
    if (ar >= 0) { key(String(ar)); return; }
    if (/^[0-9]$/.test(e.key)) key(e.key);
  });

  bind();
  buildPin();
  buildPad();
  panelTicks();
  paintPin();
})();
