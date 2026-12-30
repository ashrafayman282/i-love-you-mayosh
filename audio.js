/* ══════════════════════════════════════════════
   نغمات صغيرة: عزف النجوم، ولمسة عند فتح الظرف
   ══════════════════════════════════════════════ */
window.Sound = (function () {
  var ctx = null, master = null, verb = null;

  function makeIR(seconds, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * seconds);
    var buf = ctx.createBuffer(2, len, rate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function init() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      verb = ctx.createConvolver();
      verb.buffer = makeIR(2.6, 2.5);
      var vg = ctx.createGain();
      vg.gain.value = 0.5;
      verb.connect(vg);
      vg.connect(master);
      master.connect(ctx.destination);
      return true;
    } catch (e) { ctx = null; return false; }
  }

  function note(freq, gain) {
    if (!init()) return;
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    var t = ctx.currentTime + 0.01;
    var g = gain || 0.07;
    var o = ctx.createOscillator(), env = ctx.createGain(), send = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(g, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    send.gain.value = 0.75;
    o.connect(env);
    env.connect(master);
    env.connect(send);
    send.connect(verb);
    o.start(t);
    o.stop(t + 2.9);

    var o2 = ctx.createOscillator(), env2 = ctx.createGain();
    o2.type = "triangle";
    o2.frequency.value = freq * 2;
    env2.gain.setValueAtTime(0.0001, t);
    env2.gain.linearRampToValueAtTime(g * 0.22, t + 0.008);
    env2.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o2.connect(env2);
    env2.connect(master);
    env2.connect(send);
    o2.start(t);
    o2.stop(t + 1.5);
  }

  return { unlock: init, note: note };
})();
