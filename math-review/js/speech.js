/* القراءة الصوتية عبر Web Speech API.
   الحالات: ready (يوجد صوت عربي) | none (أصوات بلا عربي) | unsupported | unknown (المتصفح لم يعلن أصواته) */
(function (root) {
  'use strict';
  const synth = root.speechSynthesis, supported = !!(synth && root.SpeechSynthesisUtterance);
  let voices = [], token = 0, keep = [], prefer = '', rate = 0.85, listeners = [], speaking = false, timer = 0;

  const isArabic = v => /^ar([-_]|$)/i.test(v.lang || '');
  function score(v) {
    const n = (v.name + ' ' + v.voiceURI).toLowerCase(); let s = 0;
    if (/natural|neural|online|premium|enhanced|siri/.test(n)) s += 50;
    if (/google/.test(n)) s += 30;
    if (/ar[-_]sa/i.test(v.lang)) s += 20; else if (/ar[-_](001|xa)/i.test(v.lang)) s += 12;
    if (/compact|eloquence|espeak/.test(n)) s -= 25;
    if (v.default) s += 1;
    return s;
  }
  function load() { if (!supported) return; const v = synth.getVoices() || []; if (v.length) { voices = v; emit(); } }
  function emit() { listeners.forEach(f => f()); }
  const arabic = () => voices.filter(isArabic).sort((a, b) => score(b) - score(a));
  const best = () => { const a = arabic(); return a.find(v => v.voiceURI === prefer) || a[0] || null; };
  const status = () => !supported ? 'unsupported' : best() ? 'ready' : voices.length ? 'none' : 'unknown';
  if (supported) {
    load(); if (synth.addEventListener) synth.addEventListener('voiceschanged', load); else synth.onvoiceschanged = load;
    let n = 0; const p = setInterval(() => { load(); if (best() || ++n > 20) clearInterval(p); }, 250); // Safari قد لا يطلق الحدث
    root.addEventListener('pagehide', stop);
  }

  /* جمل قصيرة: Chrome يقطع النص الطويل، والجمل القصيرة أوضح للطفل */
  function split(t) {
    const out = [];
    (t.match(/[^.؟!:؛]+[.؟!:؛]*/g) || []).forEach(s => { while (s.length > 150) { let i = s.lastIndexOf('،', 150); if (i < 40) i = s.lastIndexOf(' ', 150); if (i < 1) i = 150; out.push(s.slice(0, i + 1)); s = s.slice(i + 1); } if (/[ء-ي]/.test(s)) out.push(s.trim()); });
    return out;
  }
  function stop() { token++; clearInterval(timer); keep = []; speaking = false; if (supported) synth.cancel(); }

  /* parts: [{text, on}]، on يُستدعى عند بدء قراءة الجزء. cb: {start, end, error} */
  function speak(parts, cb) {
    cb = cb || {};
    const st = status();
    if (st === 'none' || st === 'unsupported') { cb.error && cb.error(st); return; }
    const busy = supported && (synth.speaking || synth.pending);
    stop(); const my = token, voice = best(), queue = [];
    parts.forEach(p => split(p.text).forEach((t, i) => queue.push({ t, on: i ? null : p.on })));
    if (!queue.length) { cb.end && cb.end(); return; }
    let started = false, left = queue.length, idle = 0;
    const finish = err => { if (my !== token) return; token++; clearInterval(timer); keep = []; speaking = false; if (err) synth.cancel(); err ? cb.error && cb.error(err) : cb.end && cb.end(); };
    const go = () => {
      if (my !== token) return;
      speaking = true;
      queue.forEach(({ t, on }) => {
        const u = new SpeechSynthesisUtterance(t);
        if (voice) { u.voice = voice; u.lang = voice.lang.replace('_', '-'); } else u.lang = 'ar-SA';
        u.rate = rate; u.pitch = 1;
        u.onstart = () => { if (my !== token) return; if (!started) { started = true; cb.start && cb.start(); } on && on(); };
        u.onend = () => { if (my === token && --left === 0) finish(); };
        u.onerror = e => { if (my !== token || e.error === 'interrupted' || e.error === 'canceled') return; finish(e.error === 'not-allowed' ? 'blocked' : /language|voice/.test(e.error || '') ? 'none' : 'failed'); };
        keep.push(u); // مرجع يمنع حذفها قبل النهاية (خطأ معروف في Safari وChrome)
        synth.speak(u);
      });
      if (synth.paused) synth.resume();
      const t0 = Date.now();
      timer = setInterval(() => {
        if (!started && Date.now() - t0 > 6000) return finish('silent');
        if (started && !synth.speaking && !synth.pending) { if (++idle > 3) finish(); } else idle = 0;
      }, 400);
    };
    if (busy) setTimeout(go, 80); else go(); // أول تشغيل يبقى داخل الضغطة نفسها، وهذا شرط iPad
  }
  root.Speech = { speak, stop, status, voices: arabic, current: best, isSpeaking: () => speaking, onChange: f => listeners.push(f), config(c) { if (c.voice !== undefined) prefer = c.voice; if (c.rate) rate = c.rate; } };
})(window);
