/* الواجهة: الشاشات والتصحيح والتلميحات والتقارير. لا توجد أسئلة هنا؛ الأسئلة في مجلد data/ */
(function () {
  'use strict';
  const { ar, html, speech, esc } = Fmt, D = MathData, S = Store;
  const app = document.getElementById('app'), $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'], LETTER_SAY = ['ألف', 'باء', 'جيم', 'دال', 'هاء', 'واو', 'زاي', 'حاء'];
  const SIGN = { '>': 'أكبر من', '=': 'يساوي', '<': 'أصغر من' };
  const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
  const batchName = i => ORD[i] ? `الدفعة ${ORD[i]}` : `الدفعة ${ar(i + 1)}`;
  const plural = (n, one, two, few, many) => n === 0 ? `0 ${many}` : n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
  const nQ = n => ar(plural(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا'));
  const PRAISE = ['أحسنت!', 'إجابة صحيحة، ممتاز!', 'رائع!', 'صحيح! عمل جميل.', 'ممتاز، فكّرت جيدًا!'];
  const PRAISE2 = ['أحسنت! حاولت مرة ثانية ونجحت.', 'صحيح! المحاولة تصنع الفرق.', 'رائع! الإصرار يوصل إلى الحل.'];
  const RETRY = ['اقتربت من الحل، حاول مرة ثانية.', 'فكّر بهدوء، عندك فرصة ثانية.', 'محاولة جيدة. اقرأ التلميح وحاول مرة ثانية.'];
  const LEARN = ['لا بأس، نتعلّمها معًا. هذا هو الحل:', 'هذا السؤال يحتاج تدريبًا. انظر كيف نحلّه:'];

  D.exams.forEach(e => { e.title = ar(e.title); e.short = ar(e.short); });

  let sess = null, cur = null; // الجلسة الحالية، وحالة السؤال المعروض
  const batches = () => D.batches(S.data.settings.size);
  const isDone = q => !!(S.answer(q.id) || {}).r;
  const doneIn = qs => qs.filter(isDone).length;
  const reviewList = () => D.questions.filter(q => S.data.review[q.id]);

  /* ---------- أدوات عامة ---------- */
  function show(markup, cls) { Speech.stop(); document.body.className = cls || ''; app.innerHTML = markup; window.scrollTo(0, 0); const h = $('h1', app); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function on(sel, fn, r) { $$(sel, r || app).forEach(b => b.addEventListener('click', e => fn(b, e))); }
  function dialog(title, body, actions) {
    const d = document.getElementById('dlg');
    d.innerHTML = `<h2>${title}</h2><div class="dbody">${body}</div><div class="dact">${actions.map((a, i) => `<button class="btn ${a.main ? 'main' : 'plain'}" data-i="${i}">${a.t}</button>`).join('')}</div>`;
    $$('button', d).forEach(b => b.addEventListener('click', () => { closeDlg(); const a = actions[b.dataset.i]; a.fn && a.fn(); }));
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function closeDlg() { const d = document.getElementById('dlg'); if (d.close) d.close(); else d.removeAttribute('open'); }
  let actx;
  function chime(good) {
    if (!S.data.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      (good ? [523, 659, 784] : [392, 349]).forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .11; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .3); });
    } catch (e) { /* الصوت إضافي فقط */ }
  }

  /* ---------- الصوت ---------- */
  const ua = navigator.userAgent, isIOS = /iPad|iPhone|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  function voiceHelp() {
    if (isIOS) return 'على iPad: افتح «الإعدادات»، ثم «تسهيلات الاستخدام»، ثم «المحتوى المنطوق»، ثم «الأصوات»، ثم «العربية»، ونزّل أحد الأصوات. قد يختلف اسم القائمة حسب إصدار النظام.';
    if (/Android/.test(ua)) return 'على أندرويد: من «الإعدادات» ابحث عن «تحويل النص إلى كلام»، ثم نزّل اللغة العربية.';
    if (/Windows/.test(ua)) return 'على ويندوز: أسهل حل هو فتح الصفحة في متصفح Edge، ففيه أصوات عربية. أو من «الإعدادات»، ثم «الوقت واللغة»، ثم «الكلام»، أضف صوتًا عربيًا.';
    if (/Mac/.test(ua)) return 'على ماك: من «إعدادات النظام»، ثم «تسهيلات الاستخدام»، ثم «المحتوى المنطوق»، نزّل صوتًا عربيًا.';
    return 'أضف صوتًا عربيًا من إعدادات الجهاز، أو جرّب متصفحًا آخر.';
  }
  function voiceError(e) {
    const T = {
      none: ['لا يوجد صوت عربي على هذا الجهاز', `<p>القراءة الصوتية لن تعمل هنا حتى يُضاف صوت عربي.</p><p>${voiceHelp()}</p>`],
      unsupported: ['هذا المتصفح لا يدعم القراءة الصوتية', '<p>افتح الصفحة في Safari على iPad، أو في Edge أو Chrome على الكمبيوتر.</p>'],
      blocked: ['المتصفح منع الصوت', '<p>اضغط زر القراءة مرة ثانية.</p>']
    }[e] || ['لم نسمع صوتًا', `<p>ارفع صوت الجهاز، ثم اضغط زر القراءة مرة ثانية.</p><p>إذا لم يعمل، فقد لا يوجد صوت عربي على الجهاز. ${voiceHelp()}</p>`];
    dialog(T[0], T[1], [{ t: 'حسنًا', main: 1 }]);
  }
  function read(parts, btn) {
    const clear = () => { $$('.reading').forEach(x => x.classList.remove('reading')); document.body.classList.remove('speaking'); };
    clear();
    Speech.speak(parts.map(p => ({ text: p.text, on: () => { $$('.reading').forEach(x => x.classList.remove('reading')); (p.el || btn) && (p.el || btn).classList.add('reading'); } })), {
      start: () => document.body.classList.add('speaking'), end: clear, error: e => { clear(); voiceError(e); }
    });
    if (Speech.isSpeaking()) document.body.classList.add('speaking');
  }
  function hush() { Speech.stop(); $$('.reading').forEach(x => x.classList.remove('reading')); document.body.classList.remove('speaking'); }
  function questionSpeech(q) {
    let t = q.say || (q.type === 'compare' ? 'قارن بين: ' + speech(q.text).replace('فراغ', '، وبين') : q.type === 'order' ? speech(q.text) + ' ' + q.items.map(n => Fmt.words(n)).join('، ') : speech(q.text));
    if (q.say) t = speech(q.say);
    if (q.columns && !q.say) { const c = q.columns[0], op = { '+': 'زائد', '-': 'ناقص', '×': 'ضرب' }[c.op], w = r => /#/.test(r) ? 'عدد ينقصه رقم' : /^\d+$/.test(r) ? Fmt.words(r) : r; t += ' ' + c.rows.map(w).join(` ${op} `) + (/^\d+$/.test(c.result) ? ' يساوي ' + Fmt.words(c.result) : ''); }
    if (q.lines && q.lines.length === 1 && q.anyOrder !== undefined) t += '';
    if (q.visual) { const v = q.visual; if (v.kind === 'table' && !q.say) t += '. ' + v.rows.map(r => speech(r[0]) + ': ' + r.slice(1).map(c => /^[#_]/.test(c) ? 'فراغ' : speech(c)).join('، ')).join('. '); else if (v.kind === 'bubbles') t += '. ' + v.items.map(b => b[0] + ' تقول: ' + speech(b[1])).join('. '); else if (['grid', 'array', 'cubes', 'groups', 'numberline', 'cars'].includes(v.kind)) t += '. انظر إلى الشكل.'; }
    return t;
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    sess = null;
    const B = batches(), all = D.questions.length, done = doneIn(D.questions), next = B.findIndex(b => doneIn(b) < b.length), rev = reviewList().length, pc = Math.round(done / all * 100);
    const started = next >= 0 && doneIn(B[next]) > 0;
    show(`
      <header class="hero">
        ${heroArt(done / all)}
        <div class="herotext"><h1>رحلة الرياضيات للصف الثالث</h1>
        <p>${done ? `حللت ${ar(done)} من ${ar(all)} سؤالًا` : `${ar(all)} سؤالًا في ${ar(B.length)} دفعة. خطوة خطوة.`}</p>
        ${next >= 0 ? `<button class="btn main big" id="go">${started ? 'أكمل' : done ? 'ابدأ' : 'هيا نبدأ'} ${batchName(next)}</button>` : `<p class="fin">أنهيت كل الأسئلة. مبارك!</p>`}</div>
      </header>
      <main class="wrap">
        <nav class="menu" aria-label="الأقسام">
          <button class="mcard" id="m-review">${ic('retry')}<b>راجع أخطائي</b><span>${rev ? nQ(rev) : 'لا توجد أسئلة الآن'}</span></button>
          <button class="mcard" id="m-topics">${ic('list')}<b>حسب الموضوع</b><span>${ar(Object.keys(D.SKILLS).length + 1)} موضوعًا</span></button>
          <button class="mcard" id="m-report">${ic('chart')}<b>تقريري</b><span>${done ? `أنجزت ${ar(pc)}٪` : 'يظهر بعد أول سؤال'}</span></button>
        </nav>
        <h2>محطات الرحلة</h2>
        <div class="road" id="road"><svg id="roadline" aria-hidden="true"></svg><ol>${B.map((b, i) => {
          const d = doneIn(b), full = d === b.length, ok = b.filter(q => /^ok/.test((S.answer(q.id) || {}).r || '')).length, st = full ? (ok / b.length >= .9 ? 3 : ok / b.length >= .7 ? 2 : 1) : 0;
          return `<li><button class="stop ${full ? 'full' : i === next ? 'now' : ''}" data-b="${i}" aria-label="${batchName(i)}، ${ar(d)} من ${ar(b.length)}"><span class="disc">${ar(i + 1)}</span><span class="places">${[...new Set(b.map(q => q.exam.short))].join(' و')}</span><span class="cnt">${full ? '<span class="stars">' + [1, 2, 3].map(k => `<svg class="star ${k <= st ? 'on' : ''}" aria-hidden="true"><use href="#i-star"/></svg>`).join('') + '</span>' : `${ar(d)} من ${ar(b.length)}`}</span></button></li>`; }).join('')}</ol></div>
        ${S.works ? '' : '<p class="notice">هذا المتصفح لا يسمح بالحفظ. التقدم سيضيع عند إغلاق الصفحة.</p>'}
        <button class="btn plain" id="m-parents">${ic('gear')} لولي الأمر</button>
      </main>`, 'home');
    if (next >= 0) on('#go', () => openBatch(next));
    on('.stop', b => openBatch(+b.dataset.b)); on('#m-review', review); on('#m-topics', topics); on('#m-report', () => overall()); on('#m-parents', parents);
    drawRoad();
  }
  function heroArt(p) {
    const x = 1130 - p * 1050; // الرحلة من اليمين إلى اليسار
    return `<svg class="art" viewBox="0 0 1200 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1200" height="340" fill="#bfe3df"/><circle cx="215" cy="92" r="46" fill="var(--sun)"/>
      <g fill="#fff" opacity=".85"><path d="M330 86q4-24 30-20 14-24 40-8 28-4 28 28Z"/><path d="M60 170q4-20 26-16 12-20 34-6 24-4 24 22Z"/></g>
      <path d="M0 236 130 150 220 210 330 118 470 226 590 160 720 236 860 140 1000 222 1100 172 1200 226V340H0Z" fill="#7fbdb8"/>
      <path d="M0 262Q170 206 360 256T760 250 1200 246V340H0Z" fill="#3f918f"/>
      <path d="M0 288Q300 262 600 284T1200 276V340H0Z" fill="var(--teal)"/>
      <path d="M0 316H1200" stroke="#0a444a" stroke-width="30"/><path d="M0 316H1200" stroke="#fff" stroke-width="3" stroke-dasharray="26 22" opacity=".75"/>
      <g transform="translate(${x} 268)"><path d="M-44 34V22q0-6 7-7l12-2 9-12q3-4 9-4h18q6 0 9 5l9 13q14 2 14 11v8q0 4-5 4H-40q-4 0-4-4Z" fill="var(--coral)"/><path d="M-16 12-8 2q1-1 4-1h5v11ZM6 1h6q3 0 5 2l6 9H6Z" fill="#fff"/><g fill="#0a2f34"><circle cx="-22" cy="38" r="11"/><circle cx="27" cy="38" r="11"/></g><g fill="#fff"><circle cx="-22" cy="38" r="4.500"/><circle cx="27" cy="38" r="4.500"/></g></g></svg>`;
  }
  function drawRoad() {
    const box = $('#road'), line = $('#roadline'); if (!box) return;
    const discs = $$('.disc', box), items = $$('li', box), cols = getComputedStyle($('ol', box)).gridTemplateColumns.split(' ').length;
    items.forEach((li, i) => { const r = Math.floor(i / cols), c = i % cols; li.style.gridRow = r + 1; li.style.gridColumn = (r % 2 ? cols - 1 - c : c) + 1; });
    const b = box.getBoundingClientRect(), pts = discs.map(d => { const r = d.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    line.setAttribute('width', b.width); line.setAttribute('height', b.height);
    let p = ''; pts.forEach(([x, y], i) => { if (!i) p = `M${x} ${y}`; else if (Math.abs(y - pts[i - 1][1]) < 4) p += `L${x} ${y}`; else { const y0 = pts[i - 1][1], side = x < b.width / 2 ? -1 : 1, k = Math.min(70, Math.max(30, Math.min(x, b.width - x))); p += `C${x + side * k} ${y0} ${x + side * k} ${y} ${x} ${y}`; } });
    line.innerHTML = `<path d="${p}" class="r1"/><path d="${p}" class="r2"/>`;
  }
  window.addEventListener('resize', drawRoad); if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawRoad);

  /* ---------- الجلسات ---------- */
  function openBatch(i) {
    const qs = batches()[i], s = { kind: 'batch', b: i, title: batchName(i), qs, stored: true };
    if (doneIn(qs) === qs.length) return report(s);
    start(s);
  }
  function start(s) { sess = s; s.res = s.res || {}; const i = s.qs.findIndex(q => !(rec(q) || {}).r); s.i = i < 0 ? 0 : i; question(); }
  function rec(q) { return sess && !sess.stored ? sess.res[q.id] : S.answer(q.id); }
  function setRec(q, r) { if (sess.stored) S.set(q.id, r); else sess.res[q.id] = r; }

  /* ---------- شاشة السؤال ---------- */
  function sourceLine(q) { return q.extra ? '<p class="src extra">تدريب إضافي من التطبيق، ليس من الملف الأصلي</p>' : `<p class="src">${q.exam.title}، ${q.section}، فقرة ${ar(q.num)}، صفحة ${ar(q.page)}</p>`; }
  function question() {
    const q = sess.qs[sess.i], n = sess.qs.length, r = rec(q) || { tries: 0, hints: 0 };
    cur = { q, vals: Array.isArray(q.answer) ? q.answer.map(() => '') : [''], at: 0, order: [], done: !!r.r };
    const input = q.type === 'input' && !q.text.includes('#');
    let text = q.type === 'compare' ? q.text.replace(' _ ', ' # ') : input ? q.text.replace(/\[\[[^\]]*\]\]/g, m => m.replace(/(^|\s|\[)_(?=\s|\])/g, '$1#')) : q.text;
    const vis = (q.visual ? Visuals.draw(q.visual) : '') + (q.columns ? Visuals.columns(q.columns) : '') + (q.lines ? q.lines.map(l => `<p class="line">${html(l)}</p>`).join('') : '');
    const hasSlot = /data-slot/.test(vis + html(text));
    show(`
      <header class="qbar"><button class="round" id="qhome" aria-label="العودة إلى الرئيسية">${ic('home')}</button>
        <div class="prog"><div class="ptext"><b>السؤال ${ar(sess.i + 1)} من ${ar(n)}</b><span>${sess.title}</span></div>
        <div class="pips" role="img" aria-label="اكتمل ${ar(sess.qs.filter(x => (rec(x) || {}).r).length)} من ${ar(n)}">${sess.qs.map((x, i) => `<i class="${(rec(x) || {}).r ? 'd' : ''} ${i === sess.i ? 'c' : ''}"></i>`).join('')}</div></div></header>
      <main class="sheet t-${q.type}">
        <section class="ask">
          ${sourceLine(q)}
          <p class="instr">${q.instruction || ''}${q.group ? ` <span class="grp">${ar(q.group[0])} من ${ar(q.group[1])}</span>` : ''}</p>
          <h1 class="qtext" id="qtext">${html(text)}</h1>
          ${vis ? `<div class="vis">${vis}</div>` : ''}
          ${q.type === 'input' && !hasSlot ? `<p class="line answerline">${html('[[#]]')}${q.unit ? ` <span class="unit">${q.unit}</span>` : ''}</p>` : ''}
          <div class="tools"><button class="tool say" id="say">${ic('speaker')}<span>اقرأ السؤال</span></button>
            <button class="tool hush" id="hush">${ic('stop')}<span>أوقف القراءة</span></button>
            <button class="tool hint" id="hint">${ic('bulb')}<span>أعطني تلميحًا</span></button></div>
          <div id="hints" aria-live="polite"></div>
        </section>
        <section class="reply" id="reply"></section>
      </main>
      <footer class="qnav"><button class="btn plain" id="prev" ${sess.i ? '' : 'disabled'}>${ic('prev')} السابق</button><button class="btn main" id="next">${sess.i === n - 1 ? 'اعرض النتيجة' : 'التالي'} ${ic('next')}</button></footer>`, 'quiz');
    on('#qhome', leave); on('#say', b => read([{ text: questionSpeech(q), el: $('.ask .qtext') }], b)); on('#hush', hush); on('#hint', askHint);
    on('#prev', () => { sess.i--; question(); }); on('#next', next);
    $$('.slot').forEach(s => s.addEventListener('click', () => { if (!cur.done && q.type === 'input') { cur.at = +s.dataset.slot; paint(); } }));
    reply(); drawHints(); if (cur.done) reveal(true);
    navState();
  }
  function navState() { const b = $('#next'); b.disabled = !cur.done; b.classList.toggle('ready', cur.done); }
  function leave() { hush(); ({ review, extra: review, topic: topics }[sess.kind] || home)(); }
  function next() {
    if (!cur.done) return;
    if (sess.i < sess.qs.length - 1) { sess.i++; return question(); }
    const miss = sess.qs.findIndex(q => !(rec(q) || {}).r); if (miss >= 0) { sess.i = miss; return question(); }
    report(sess);
  }

  function reply() {
    const q = cur.q, el = $('#reply'), r = rec(q) || {}, out = r.x || [];
    const optHead = '<div class="ohead"><button class="mini" id="sayopts">' + ic('speaker') + ' اقرأ الاختيارات</button></div>';
    if (q.type === 'choice' || q.type === 'match') {
      const long = q.options.some(o => o.length > 17 && /[ء-ي]/.test(o)) || q.options.some(o => o.length > 12 && !/[ء-ي]/.test(o));
      el.innerHTML = optHead + `<div class="opts ${long ? 'long' : ''} ${q.options.some(o => o.replace(/[\[\]]/g, '').trim().split(/\s+/).length > 4) ? 'wide' : ''} ${q.type === 'match' ? 'mopts' : ''}">${q.options.map((o, i) => `<button class="opt" data-i="${i}" ${out.includes(i) ? 'disabled' : ''}>${q.type === 'match' ? '' : `<span class="let">${LETTERS[i]}</span>`}${q.optionIcons ? Visuals.icon(q.optionIcons[i]) : ''}<span class="otext">${html(o)}</span></button>`).join('')}</div>${q.appOptions ? '<p class="fine">السؤال في الملف بلا اختيارات. الاختيارات هنا من التطبيق.</p>' : ''}<div id="fb" aria-live="polite"></div>`;
      on('.opt', b => judge(+b.dataset.i));
      on('#sayopts', b => read(q.options.map((o, i) => ({ text: (q.type === 'match' ? '' : LETTER_SAY[i] + '، ') + speech(o) + '.', el: $$('.opt')[i] })), b));
    } else if (q.type === 'tf') {
      el.innerHTML = `<div class="opts tf"><button class="opt yes" data-v="1" ${out.includes(true) ? 'disabled' : ''}>${ic('check')}<span class="otext">صح</span></button><button class="opt no" data-v="0" ${out.includes(false) ? 'disabled' : ''}>${ic('x')}<span class="otext">خطأ</span></button></div><div id="fb" aria-live="polite"></div>`;
      on('.opt', b => judge(b.dataset.v === '1'));
    } else if (q.type === 'compare') {
      el.innerHTML = `<div class="opts cmp">${Object.keys(SIGN).map(s => `<button class="opt" data-v="${s === '>' ? 'gt' : s === '<' ? 'lt' : 'eq'}" ${out.includes(s) ? 'disabled' : ''}><span class="sign">${html(s)}</span><span class="otext">${SIGN[s]}</span></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
      on('.opt', b => judge({ gt: '>', lt: '<', eq: '=' }[b.dataset.v]));
    } else if (q.type === 'order') {
      el.innerHTML = `<div class="ordrow" id="ord"></div><p class="fine">اضغط على الأعداد بالترتيب. اضغط على عدد في الأعلى لإرجاعه.</p><div class="chips" id="chips"></div><button class="btn main check" id="check">تحقّق من إجابتي</button><div id="fb" aria-live="polite"></div>`;
      on('#check', () => { if (cur.order.length === q.items.length) judge(cur.order.slice()); });
    } else {
      el.innerHTML = `<div class="pad" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(k => `<button class="key ${k}" data-k="${k}" ${k === 'del' ? 'aria-label="امسح"' : ''}>${k === 'del' ? ic('del') : k === 'ok' ? '<span dir="rtl">تحقّق</span>' : ar(k)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
      on('.key', b => key(b.dataset.k));
    }
    paint();
  }
  function paint() {
    const q = cur.q;
    if (q.type === 'order') {
      const o = $('#ord'), c = $('#chips'), arr = cur.done ? q.answer : cur.order;
      o.innerHTML = `<span class="cap"><b>الأصغر</b><b>الأكبر</b></span>${q.items.map((_, i) => `<button class="oslot ${arr[i] !== undefined ? 'has' : ''}" data-i="${i}" ${arr[i] === undefined || cur.done ? 'disabled' : ''}>${arr[i] !== undefined ? ar(arr[i]) : ''}</button>`).join('')}`;
      c.innerHTML = q.items.map(n => `<button class="chip" data-n="${n}" ${arr.includes(n) ? 'disabled' : ''}>${ar(n)}</button>`).join('');
      on('.oslot.has', b => { if (!cur.done) { cur.order.splice(+b.dataset.i, 1); soft(); paint(); } }, o); on('.chip', b => { cur.order.push(+b.dataset.n); soft(); paint(); }, c);
      $('#check').disabled = cur.order.length < q.items.length;
      return;
    }
    if (q.type !== 'input' && q.type !== 'compare') return;
    $$('.slot').forEach(s => { const i = +s.dataset.slot, v = cur.vals[i] || ''; s.innerHTML = q.type === 'compare' ? (v ? `<span class="op">${esc(v)}</span>` : '') : ar(v); s.classList.toggle('on', q.type === 'input' && !cur.done && i === cur.at); s.classList.toggle('good', cur.done); });
    $$('.mirror').forEach(s => { s.textContent = cur.vals[+s.dataset.slot] ? ar(cur.vals[+s.dataset.slot]) : '؟'; });
    const ok = $('.key.ok'); if (ok) { ok.disabled = !cur.vals.some(v => v !== ''); ok.firstChild.textContent = cur.vals.every(v => v !== '') ? 'تحقّق' : cur.vals.length > 1 ? 'الخانة التالية' : 'تحقّق'; }
  }
  function soft() { $$('.slot.bad').forEach(s => s.classList.remove('bad')); }
  function key(k) {
    if (cur.done || cur.q.type !== 'input') return; const a = cur.at, max = String(Math.max(...cur.q.answer)).length + 1; soft();
    if (k === 'del') { if (cur.vals[a]) cur.vals[a] = cur.vals[a].slice(0, -1); else if (a > 0) cur.at--; }
    else if (k === 'ok') { const e = cur.vals.indexOf(''); if (e >= 0) cur.at = e; else return judge(cur.vals.map(Number)); }
    else if ((cur.vals[a] || '').length < max) cur.vals[a] = cur.vals[a] === '0' ? k : (cur.vals[a] || '') + k;
    paint();
  }
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('quiz') || !cur || document.getElementById('dlg').open || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = '٠١٢٣٤٥٦٧٨٩'.indexOf(e.key), k = /^\d$/.test(e.key) ? e.key : d >= 0 && e.key.length === 1 ? String(d) : null;
    if (cur.q.type === 'input' && !cur.done) { if (k !== null) key(k); else if (e.key === 'Backspace') { e.preventDefault(); key('del'); } else if (e.key === 'Enter' && !(e.target.matches && e.target.matches('button'))) { e.preventDefault(); key('ok'); } }
  });

  function same(q, a) {
    if (q.type === 'order') return String(a) === String(q.answer);
    if (q.type !== 'input') return a === q.answer;
    const srt = x => String(x.slice().sort((m, n) => m - n));
    return String(a) === String(q.answer) || (q.anyOrder && srt(a) === srt(q.answer)) || (q.accept || []).some(x => String(x) === String(a));
  }
  function judge(a) {
    if (cur.done || cur.last === String(a)) return; hush(); // ضغطتان متتاليتان لا تُحسبان محاولتين
    cur.last = String(a);
    const q = cur.q, r = Object.assign({ tries: 0, hints: 0 }, rec(q)); r.tries++;
    const right = same(q, a), choices = q.type === 'tf' ? 2 : q.options ? q.options.length : 9;
    if (q.type === 'compare') { cur.vals = [a]; }
    if (right) {
      r.r = r.tries === 1 ? 'ok1' : 'ok2'; chime(true);
      if (r.r === 'ok1' && sess.kind === 'review') S.fixReview(q.id);
      if (r.r === 'ok2' && choices === 2 && !q.extra) S.addReview(q.id); // بقي خيار واحد: لا يكفي دليلًا على الفهم
      if (q.type === 'input') r.a = a;
    } else if (r.tries >= 2) { r.r = 'wrong'; chime(false); if (!q.extra) S.addReview(q.id); }
    else { chime(false); if (['choice', 'match', 'tf', 'compare'].includes(q.type)) r.x = (r.x || []).concat([a]); r.auto = 1; }
    setRec(q, r);
    if (r.r) { cur.done = true; if (q.extra) { const e = S.data.extra[q.skill] || { n: 0, ok: 0 }; e.n++; if (right) e.ok++; S.data.extra[q.skill] = e; S.save(); } reveal(false, r); navState(); const pip = $$('.pips i')[sess.i]; pip && pip.classList.add('d'); return; }
    // المحاولة الأولى لم تنجح: تشجيع وتلميح وفرصة ثانية
    $$('.opt').forEach((b, i) => { const v = q.type === 'tf' ? b.dataset.v === '1' : q.type === 'compare' ? { gt: '>', lt: '<', eq: '=' }[b.dataset.v] : i; if (v === a) { b.disabled = true; b.classList.add('tried'); } });
    if (q.type === 'compare') setTimeout(() => { if (!cur.done && cur.q === q) { cur.vals = ['']; paint(); } }, 900);
    if (q.type === 'input') { $$('.slot').forEach(s => { const i = +s.dataset.slot; if (q.answer.length === 1 || (!q.anyOrder && a[i] !== q.answer[i])) s.classList.add('bad'); else if (q.anyOrder && !q.answer.includes(a[i])) s.classList.add('bad'); }); if (q.answer.length === 1) { cur.vals = ['']; } }
    paint(); drawHints();
    feedback('retry', pick(RETRY), '');
  }
  function feedback(kind, title, body, sayText) {
    const f = $('#fb'); f.innerHTML = `<div class="fb ${kind}"><div class="fbh">${kind === 'good' ? '<svg class="burst" viewBox="0 0 60 60" aria-hidden="true"><use href="#i-star"/></svg>' : ''}<b>${title}</b></div>${body}${sayText ? `<button class="mini" id="sayfb">${ic('speaker')} اسمع الشرح</button>` : ''}</div>`;
    if (sayText) on('#sayfb', b => read([{ text: sayText, el: $('.fb') }], b));
    if (innerWidth < 900 || kind !== 'retry') setTimeout(() => { const b = f.getBoundingClientRect(); if (b.bottom > innerHeight - 90) f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 60);
  }
  function reveal(back, r) {
    const q = cur.q; r = r || rec(q) || {};
    const right = /^ok/.test(r.r);
    if (q.type === 'input') { cur.vals = (right && r.a || q.answer).map(String); const p = $('.pad'); p && p.remove(); }
    if (q.type === 'compare') cur.vals = [q.answer];
    paint(); $$('.slot').forEach(s => s.classList.remove('bad', 'on'));
    $$('.opt').forEach((b, i) => { b.disabled = true; const v = q.type === 'tf' ? b.dataset.v === '1' : q.type === 'compare' ? { gt: '>', lt: '<', eq: '=' }[b.dataset.v] : i; if (v === q.answer) b.classList.add('right'); });
    const ck = $('#check'); if (ck) ck.remove(); $('#chips') && $('#chips').remove(); $$('.reply > .fine').forEach(x => cur.q.type === 'order' && x.remove());
    $('#hint').disabled = true;
    if (q.type === 'match') link();
    feedback(right ? 'good' : 'learn', back ? (right ? 'أجبت عن هذا السؤال إجابة صحيحة.' : 'تعلّمنا حل هذا السؤال معًا:') : right ? pick(r.r === 'ok1' ? PRAISE : PRAISE2) : pick(LEARN), `<p>${html(q.explain)}</p>${!right && !back && !q.extra ? '<p class="fine">حفظناه في «راجع أخطائي» لتحلّه لاحقًا.</p>' : ''}`, speech(q.explain));
  }
  function link() { // خط التوصيل بين العبارة وإجابتها
    const a = $('.qtext'), b = $('.opt.right'), sh = $('.sheet'); if (!a || !b) return;
    requestAnimationFrame(() => { const s = sh.getBoundingClientRect(), x = a.getBoundingClientRect(), y = b.getBoundingClientRect(), side = innerWidth >= 900; if (!side) return;
      const p = [x.left - s.left, x.top - s.top + x.height / 2], e = [y.right - s.left, y.top - s.top + y.height / 2], m = (p[0] + e[0]) / 2;
      const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('class', 'link'); v.innerHTML = `<path d="M${p[0]} ${p[1]}C${m} ${p[1]} ${m} ${e[1]} ${e[0]} ${e[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="6"/><circle cx="${e[0]}" cy="${e[1]}" r="6"/>`; sh.appendChild(v); });
  }

  /* ---------- التلميحات ---------- */
  const hintsShown = r => Math.min(2, Math.max(r.hints || 0, r.auto ? 1 : 0));
  function askHint() { const q = cur.q, r = Object.assign({ tries: 0, hints: 0 }, rec(q)); if (cur.done) return; r.hints = Math.min(2, hintsShown(r) + 1); r.asked = 1; setRec(q, r); drawHints(); }
  function drawHints() {
    const q = cur.q, r = rec(q) || {}, n = hintsShown(r), box = $('#hints'), btn = $('#hint');
    box.innerHTML = q.hints.slice(0, n).map((h, i) => `<div class="hintbox"><p><b>${i ? 'تلميح ثانٍ' : 'تلميح'}:</b> ${html(h)}</p><button class="mini" data-h="${i}" aria-label="اسمع التلميح">${ic('speaker')}</button></div>`).join('');
    on('[data-h]', b => read([{ text: speech(q.hints[+b.dataset.h]), el: b.parentNode }], b), box);
    $('span', btn).textContent = n === 0 ? 'أعطني تلميحًا' : 'تلميح ثانٍ'; btn.disabled = cur.done || n >= 2;
  }

  /* ---------- التقارير ---------- */
  function stats(qs, get) {
    const s = { done: 0, ok: 0, ok2: 0, wrong: [], hinted: [], second: [], skills: {} };
    qs.forEach(q => { const r = get(q); if (!r || !r.r) return; s.done++; const good = /^ok/.test(r.r); if (good) s.ok++; else s.wrong.push(q); if (r.r === 'ok2') { s.ok2++; s.second.push(q); } if (r.asked) s.hinted.push(q);
      const k = s.skills[q.skill] = s.skills[q.skill] || { n: 0, p: 0 }; k.n++; k.p += r.r === 'ok1' ? 1 : r.r === 'ok2' ? .5 : 0; });
    s.pc = s.done ? Math.round(s.ok / s.done * 100) : 0;
    const ks = Object.keys(s.skills); s.strong = ks.filter(k => s.skills[k].p / s.skills[k].n >= .8); s.weak = ks.filter(k => s.skills[k].p / s.skills[k].n < .8);
    return s;
  }
  const brief = q => html(q.text) + (q.columns ? ' ' + html(`[[${q.columns[0].rows.join(` ${q.columns[0].op} `).replace(/#/g, '_')}]]`) : '') + (q.items ? ' ' + html(`[[${q.items.join(' ، ')}]]`) : '');
  const qItem = q => `<li><details><summary><span>${brief(q)}</span><small>${D.SKILLS[q.skill]}${q.extra ? '' : `، ${q.exam.short}، صفحة ${ar(q.page)}`}</small></summary><p>${html(q.explain)}</p></details></li>`;
  const qList = (t, qs, empty) => `<section class="rlist"><h2>${t} <span class="n">${ar(qs.length)}</span></h2>${qs.length ? `<ul>${qs.map(qItem).join('')}</ul>` : `<p class="fine">${empty}</p>`}</section>`;
  function numbers(s) { return `<dl class="nums"><div><dt>أسئلة أجاب عنها</dt><dd>${ar(s.done)}</dd></div><div class="g"><dt>إجابات صحيحة</dt><dd>${ar(s.ok)}</dd></div><div class="w"><dt>إجابات خاطئة</dt><dd>${ar(s.wrong.length)}</dd></div><div><dt>النسبة</dt><dd>${ar(s.pc)}٪</dd></div></dl>${s.ok2 ? `<p class="fine center">من الإجابات الصحيحة ${ar(s.ok2)} جاءت من المحاولة الثانية.</p>` : ''}`; }
  function skillsBox(s) {
    const row = k => { const v = s.skills[k], p = Math.round(v.p / v.n * 100); return `<li><span>${D.SKILLS[k]}</span><span class="bar"><i style="width:${p}%"></i></span><small>${nQ(v.n)}</small></li>`; };
    return `<div class="two"><section class="sk good"><h2>مهارات أتقنتها</h2>${s.strong.length ? `<ul>${s.strong.map(row).join('')}</ul>` : '<p class="fine">ستظهر هنا بعد المزيد من التدريب.</p>'}</section><section class="sk weak"><h2>مهارات تحتاج إلى مراجعة</h2>${s.weak.length ? `<ul>${s.weak.map(row).join('')}</ul>` : '<p class="fine">لا توجد. عمل ممتاز!</p>'}</section></div>`;
  }
  const back = t => `<header class="bar"><button class="round" id="back" aria-label="العودة إلى الرئيسية">${ic('home')}</button><h1>${t}</h1></header>`;
  function report(s) {
    sess = s; const get = q => rec(q), st = stats(s.qs, get), extra = s.kind === 'extra';
    const nextB = s.kind === 'batch' ? batches().findIndex((b, i) => i !== s.b && doneIn(b) < b.length) : -1;
    const practise = st.weak.filter(k => st.wrong.concat(st.second).some(q => q.skill === k));
    show(`${back('نتيجة ' + s.title)}
      <main class="wrap report">
        <p class="cheer">${st.pc >= 90 ? 'ممتاز! نتيجة رائعة.' : st.pc >= 70 ? 'أحسنت! تقدّم جميل.' : `أكملت المهمة. كل سؤال تراجعه يجعلك أقوى.`}</p>
        ${extra ? '<p class="src extra center">أسئلة تدريب إضافية من التطبيق، لا تُحسب في تقدّم أسئلة الملف</p>' : ''}
        ${numbers(st)}
        <div class="acts">
          ${nextB >= 0 ? `<button class="btn main" id="r-next">ابدأ ${batchName(nextB)}</button>` : ''}
          ${s.kind === 'topic' ? '<button class="btn main" id="r-topics">اختر موضوعًا آخر</button>' : ''}
          ${reviewList().length ? `<button class="btn ${nextB >= 0 ? 'plain' : 'main'}" id="r-review">راجع أخطائي</button>` : ''}
          <button class="btn plain" id="r-home">الرئيسية</button></div>
        ${extra ? '' : skillsBox(st)}
        ${practise.length ? `<section class="prac"><h2>تدريب إضافي على ما يحتاج إلى مراجعة</h2><p class="fine">خمسة أسئلة جديدة من التطبيق، ليست من الملف.</p><div class="tags">${practise.map(k => `<button class="btn plain" data-x="${k}">${D.SKILLS[k]}</button>`).join('')}</div></section>` : ''}
        ${qList('أسئلة أخطأت فيها', st.wrong, 'لا توجد أسئلة.')}
        ${st.second.length ? qList('أسئلة نجحت فيها في المحاولة الثانية', st.second, '') : ''}
        ${qList('أسئلة احتجت فيها إلى تلميح', st.hinted, 'لم تطلب أي تلميح.')}
        ${s.kind === 'batch' ? '<button class="btn plain" id="r-redo">أعد حل هذه الدفعة من البداية</button>' : ''}
      </main>`, 'page');
    on('#back', home); on('#r-home', home); on('#r-review', review); on('#r-topics', topics); on('#r-next', () => openBatch(nextB)); on('[data-x]', b => extraSet(b.dataset.x));
    on('#r-redo', () => dialog('إعادة الدفعة؟', '<p>ستُمسح إجابات هذه الدفعة فقط، وتبدأها من جديد.</p>', [{ t: 'نعم، أعدها', main: 1, fn: () => { S.clear(s.qs.map(q => q.id)); openBatch(s.b); } }, { t: 'لا' }]));
  }
  function overall() {
    const s = stats(D.questions, q => S.answer(q.id)), all = D.questions.length;
    show(`${back('تقريري')}<main class="wrap report">
      <p class="cheer">أنجزت ${ar(s.done)} من ${ar(all)} سؤالًا</p><div class="bar tall"><i style="width:${s.done / all * 100}%"></i></div>
      ${s.done ? numbers(s) + skillsBox(s) + qList('أسئلة أخطأت فيها', s.wrong, 'لا توجد أسئلة.') + qList('أسئلة احتجت فيها إلى تلميح', s.hinted, 'لم تطلب أي تلميح.') : '<p class="fine center">ابدأ أول دفعة، ثم ارجع لترى تقريرك.</p>'}
      <section class="rlist"><h2>النماذج في الملف</h2><ul class="exams">${D.exams.map(e => { const qs = D.questions.filter(q => q.exam === e), d = doneIn(qs); return `<li><span>${e.title}<small>الصفحات ${ar(e.pages[0])} إلى ${ar(e.pages[1])}</small></span><span class="bar"><i style="width:${d / qs.length * 100}%"></i></span><small>${ar(d)} من ${ar(qs.length)}</small></li>`; }).join('')}</ul></section></main>`, 'page');
    on('#back', home);
  }

  /* ---------- راجع أخطائي ---------- */
  function review() {
    const qs = reviewList(), skills = [...new Set(qs.map(q => q.skill))];
    show(`${back('راجع أخطائي')}<main class="wrap">${qs.length ? `
      <p class="cheer">عندك ${nQ(qs.length)} للمراجعة. عندما تحل السؤال من أول محاولة يخرج من القائمة.</p>
      <div class="acts"><button class="btn main big" id="rv-all">حُلّها مرة ثانية</button></div>
      <ul class="rv">${qs.map(q => `<li><span><span class="rvq">${brief(q)}</span><small>${D.SKILLS[q.skill]}، ${q.exam.short}، صفحة ${ar(q.page)}</small></span><button class="btn plain" data-q="${q.id}">حُلّ</button></li>`).join('')}</ul>
      <section class="prac"><h2>تدريب إضافي على هذه المهارات</h2><p class="fine">أسئلة جديدة من التطبيق، ليست من الملف.</p><div class="tags">${skills.map(k => `<button class="btn plain" data-x="${k}">${D.SKILLS[k]}</button>`).join('')}</div></section>` : `
      <p class="cheer">لا توجد أسئلة للمراجعة الآن.</p><p class="fine center">إذا أخطأت في سؤال مرتين، ستجده هنا.</p>`}</main>`, 'page');
    const go = list => start({ kind: 'review', title: 'راجع أخطائي', qs: list.slice(0, 20), stored: false });
    on('#back', home); on('#rv-all', () => go(qs)); on('[data-q]', b => go([D.byId[b.dataset.q]])); on('[data-x]', b => extraSet(b.dataset.x));
  }
  function extraSet(skill) { start({ kind: 'extra', title: 'تدريب: ' + D.SKILLS[skill], qs: Practice.set(skill, 5), stored: false }); }

  /* ---------- حسب الموضوع ---------- */
  function topics() {
    const list = Object.keys(D.SKILLS).map(k => [k, D.SKILLS[k], D.questions.filter(q => q.skill === k)]).concat([['word', 'المسائل اللفظية', D.questions.filter(q => q.word)]]);
    show(`${back('حسب الموضوع')}<main class="wrap"><p class="fine center">أسئلة الملف نفسها مرتبة حسب المهارة. ما تحله هنا يُحسب في الدفعات أيضًا.</p>
      <div class="topics">${list.map(([k, n, qs]) => { const d = doneIn(qs); return `<button class="topic" data-t="${k}"><b>${n}</b><span class="bar"><i style="width:${d / qs.length * 100}%"></i></span><small>${ar(d)} من ${ar(qs.length)}</small></button>`; }).join('')}</div></main>`, 'page');
    on('#back', home);
    on('.topic', b => {
      const [k, n, qs] = list.find(x => x[0] === b.dataset.t), todo = qs.filter(q => !isDone(q)).slice(0, S.data.settings.size);
      if (todo.length) return start({ kind: 'topic', title: n, qs: todo, stored: true });
      dialog(`أكملت كل أسئلة ${n}`, '<p>تستطيع أن تتدرب على أسئلة إضافية من التطبيق.</p>', k === 'word' ? [{ t: 'حسنًا', main: 1 }] : [{ t: 'تدريب إضافي', main: 1, fn: () => extraSet(k) }, { t: 'ليس الآن' }]);
    });
  }

  /* ---------- لولي الأمر ---------- */
  function parents() {
    const c = S.data.settings, vs = Speech.voices(), st = Speech.status(), v = Speech.current(), notes = D.questions.filter(q => q.note);
    const line = { ready: `الصوت العربي متوفر: ${v ? esc(v.name) : ''}`, none: 'لا يوجد صوت عربي على هذا الجهاز، فزر القراءة لن يعمل.', unsupported: 'هذا المتصفح لا يدعم القراءة الصوتية.', unknown: 'لم يعلن المتصفح أصواته بعد. اضغط «جرّب الصوت» للتأكد.' }[st];
    show(`${back('لولي الأمر')}<main class="wrap parents">
      <section><h2>القراءة الصوتية</h2><label class="chk"><input type="checkbox" id="rd" ${c.speak ? 'checked' : ''}> إظهار أزرار القراءة</label>
        <p class="fine">القراءة بصوت الجهاز نفسه، ونطقه للعربية قد لا يكون صحيحًا. اسمع الصوت بنفسك قبل أن يستخدمه الطفل.</p>${c.speak ? `<p class="vstat ${st}">${line}</p>${st === 'ready' ? '' : `<p>${voiceHelp()}</p>`}
        ${vs.length > 1 ? `<label for="voice">الصوت</label><select id="voice">${vs.map(x => `<option value="${esc(x.voiceURI)}" ${x === v ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('')}</select>` : ''}
        <label for="rate">سرعة القراءة</label><select id="rate">${[[.7, 'بطيئة'], [.85, 'هادئة'], [1, 'عادية']].map(([x, n]) => `<option value="${x}" ${x === c.rate ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <button class="btn main" id="try">${ic('speaker')} جرّب الصوت</button>` : ''}</section>
      <section><h2>الدفعات والأصوات</h2><label for="size">عدد الأسئلة في الدفعة</label><select id="size">${[10, 15, 20].map(n => `<option value="${n}" ${n === c.size ? 'selected' : ''}>${ar(n)} ${n === 10 ? 'أسئلة' : 'سؤالًا'}</option>`).join('')}</select>
        <p class="fine">تغيير العدد لا يمسح أي إجابة.</p>
        <label class="chk"><input type="checkbox" id="snd" ${c.sound ? 'checked' : ''}> نغمة قصيرة عند الإجابة</label></section>
      <section><h2>ملاحظات على الملف الأصلي</h2><ul class="notes">${notes.map(q => `<li><b>${q.exam.short}، صفحة ${ar(q.page)}، ${q.section}، فقرة ${ar(q.num)}:</b> ${html(q.note)}</li>`).join('')}</ul></section>
      <section><h2>الحفظ</h2><p>التقدم محفوظ في هذا المتصفح على هذا الجهاز فقط. لا ينتقل إلى جهاز آخر، ويُمسح إذا مُسحت بيانات المتصفح.</p><p>على iPad: افتح الموقع في Safari، ثم «مشاركة»، ثم «إضافة إلى الشاشة الرئيسية»، وافتحه من الأيقونة دائمًا.</p>
        <label for="code">نسخة احتياطية: رمز التقدم</label><textarea id="code" dir="ltr" rows="3" readonly>${S.exportCode()}</textarea>
        <div class="tags"><button class="btn plain" id="copy">انسخ الرمز</button></div>
        <label for="incode">استرجاع التقدم من رمز محفوظ</label><textarea id="incode" dir="ltr" rows="3" autocomplete="off" spellcheck="false"></textarea>
        <button class="btn plain" id="restore">استرجع التقدم</button><p id="cmsg" class="fine" role="status"></p>
        <button class="btn danger" id="reset">امسح كل التقدم</button></section></main>`, 'page');
    on('#back', home); on('#try', () => read([{ text: `مرحبًا. خمسة وثلاثين تقسيم سبعة، كم يساوي؟` }]));
    const sel = (id, f) => { const e = $(id); e && e.addEventListener('change', () => { f(e); S.save(); applyVoice(); }); };
    sel('#voice', e => c.voice = e.value); sel('#rate', e => c.rate = +e.value); sel('#size', e => c.size = +e.value); sel('#snd', e => c.sound = e.checked); sel('#rd', e => { c.speak = e.checked; S.save(); applyVoice(); parents(); $('#rd').focus(); });
    on('#copy', () => {
      const t = $('#code'), done = () => { $('#cmsg').textContent = 'نُسخ الرمز. احفظه في الملاحظات.'; }, old = () => { t.focus(); t.select(); try { document.execCommand('copy') ? done() : 0; } catch (e) { $('#cmsg').textContent = 'انسخ الرمز المحدد يدويًا.'; } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(done, old); else old();
    });
    on('#restore', () => {
      const v = $('#incode').value.trim(); if (!v) { $('#cmsg').textContent = 'الصق الرمز أولًا.'; return; }
      dialog('استرجاع التقدم؟', '<p>سيحل التقدم المحفوظ في الرمز محل التقدم الحالي.</p>', [{ t: 'نعم، استرجع', main: 1, fn: () => { const n = S.importCode(v); if (n < 0) $('#cmsg').textContent = 'الرمز غير صحيح أو ناقص. لم يتغير شيء.'; else home(); } }, { t: 'لا' }]);
    });
    on('#reset', () => dialog('مسح كل التقدم؟', '<p>ستُحذف كل الإجابات والأخطاء المسجلة. لا يمكن التراجع.</p>', [{ t: 'نعم، امسح', main: 1, fn: () => { S.reset(); home(); } }, { t: 'لا' }]));
  }
  function applyVoice() { document.documentElement.classList.toggle('noread', !S.data.settings.speak); Speech.config({ voice: S.data.settings.voice, rate: S.data.settings.rate }); }
  applyVoice();
  let vs0 = Speech.status(); Speech.onChange(() => { const s = Speech.status(); if (s !== vs0) { vs0 = s; if ($('.vstat')) parents(); } });
  home();
})();
