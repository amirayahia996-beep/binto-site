/* اختبار المتصفح: node tests/e2e.js [right|wrong|flows] [ipad|ipadp|phone|desktop]
   right: يحل كل أسئلة الملف حلًا صحيحًا عبر الأزرار. wrong: يخطئ مرتين في كل سؤال. flows: الصوت والحفظ والتقارير والمراجعة. */
const { chromium } = require('playwright'), path = require('path');
const mode = process.argv[2] || 'right', size = process.argv[3] || 'ipad';
const VP = { ipad: [1180, 820], ipadp: [820, 1180], phone: [390, 844], desktop: [1440, 900] }[size];
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
let bad = 0; const fail = (...a) => { bad++; console.log('✗', ...a); }, ok = (c, m) => c ? console.log('✓', m) : fail(m);

/* أصوات وهمية: لا يوجد في بيئة الاختبار صوت عربي حقيقي */
const mockSpeech = kind => {
  window.__said = []; const L = { voiceschanged: [] };
  if (kind === 'unsupported') { Object.defineProperty(window, 'speechSynthesis', { value: undefined }); return; }
  const V = { ready: [{ name: 'Majed', lang: 'ar-001', voiceURI: 'majed' }, { name: 'Majed (Enhanced)', lang: 'ar-SA', voiceURI: 'majed2' }, { name: 'Samantha', lang: 'en-US', voiceURI: 's' }], none: [{ name: 'Samantha', lang: 'en-US', voiceURI: 's' }], unknown: [], silent: [{ name: 'Majed', lang: 'ar-SA', voiceURI: 'm' }] }[kind];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  let q = [], cur = null, tm;
  const step = () => { if (cur || !q.length || kind === 'silent') return; cur = q.shift(); cur.onstart && cur.onstart({}); tm = setTimeout(() => { const u = cur; cur = null; u.onend && u.onend({}); step(); }, 250); };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => V, speak(u) { window.__said.push({ t: u.text, v: u.voice && u.voice.name, l: u.lang, r: u.rate }); q.push(u); setTimeout(step, 5); }, cancel() { clearTimeout(tm); const u = cur; cur = null; q = []; u && u.onerror && u.onerror({ error: 'interrupted' }); }, resume() {}, get speaking() { return !!cur; }, get pending() { return q.length > 0; }, paused: false, addEventListener() {} } });
};
const layout = () => {
  const out = [], sheet = document.querySelector('.sheet'), S = sheet.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('تمرير أفقي');
  document.querySelectorAll('.sheet *').forEach(e => {
    if (e.closest('svg')) return; const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.left < S.left - 1 || r.right > S.right + 1) out.push('خارج البطاقة ' + e.className);
    const box = e.matches('.nb,.otext,.slot') && e.closest('.opt,.bubble,.fb,.hintbox,.column,.ask');
    if (box) { const b = box.getBoundingClientRect(); if (r.left < b.left - 1 || r.right > b.right + 1) out.push('خارج إطاره ' + e.className); }
    if (e.matches('.tablewrap') && e.scrollWidth > e.clientWidth + 1) out.push('جدول مقصوص');
  });
  const sl = [...document.querySelectorAll('.slot')].map(e => e.getBoundingClientRect());
  sl.forEach((a, i) => sl.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push('خانات متداخلة'); }));
  document.querySelectorAll('.sheet button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && r.height < 43) out.push('زر صغير ' + b.className); });
  if (/undefined|NaN|\[\[|\]\]|[{}#]/.test(sheet.innerText)) out.push('نص غير مكتمل: ' + sheet.innerText.match(/.{0,12}(undefined|NaN|\[\[|\]\]|[{}#]).{0,12}/)[0]);
  if (/[0-9]/.test(sheet.innerText)) out.push('رقم غير عربي: ' + sheet.innerText.match(/.{0,12}[0-9].{0,12}/)[0]);
  return [...new Set(out)];
};
/* الضغط من داخل الصفحة: right=true يجيب صحيحًا، وإلا يختار إجابة خاطئة */
const answer = ({ id, right }) => {
  const q = MathData.byId[id], $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], K = { '>': 'gt', '<': 'lt', '=': 'eq' };
  if (q.type === 'choice' || q.type === 'match') (right ? $(`.opt[data-i="${q.answer}"]`) : $$('.opt').find(o => !o.disabled && +o.dataset.i !== q.answer)).click();
  else if (q.type === 'tf') { const b = $(`.opt[data-v="${(right ? q.answer : !q.answer) ? 1 : 0}"]`); b.click(); }
  else if (q.type === 'compare') (right ? $(`.opt[data-v="${K[q.answer]}"]`) : $$('.opt').find(o => !o.disabled && o.dataset.v !== K[q.answer])).click();
  else if (q.type === 'order') {
    while ($('.oslot.has')) $('.oslot.has').click();
    const a = right ? q.answer : (window.__w = !window.__w) ? q.answer.slice().reverse() : [q.answer[1], q.answer[0], ...q.answer.slice(2)];
    a.forEach(n => $(`.chip[data-n="${n}"]`).click()); $('#check').click();
  } else {
    const wrong = right ? null : q.answer.map(n => String(n === 7 ? 8 : 7));
    (right ? q.answer.map(String) : wrong).forEach((v, i) => { const s = $(`.slot[data-slot="${i}"]`); s.click(); while ($(`.slot[data-slot="${i}"]`).textContent) $('[data-k="del"]').click(); if (!right && window.__alt) v = '99'; [...v].forEach(d => $(`[data-k="${d}"]`).click()); });
    window.__alt = !right && !window.__alt; $('[data-k="ok"]').click();
  }
};
(async () => {
  const b = await chromium.launch();
  const open = async (kind, vp) => { const c = await b.newContext({ viewport: { width: (vp || VP)[0], height: (vp || VP)[1] }, hasTouch: true, reducedMotion: 'reduce' }); if (kind) await c.addInitScript(mockSpeech, kind); const p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => fail('خطأ برمجي', e.message)); p.on('console', m => m.type() === 'error' && fail('console', m.text())); await p.goto(URL); if (kind && mode === 'flows') { await p.evaluate(() => { Store.data.settings.speak = true; Store.save(); }); await p.reload(); } return p; };
  if (mode !== 'flows') {
    const p = await open('ready'), right = mode === 'right'; let n = 0; const seen = new Set();
    const ids = await p.evaluate(() => MathData.batches(20).map(x => x.map(q => q.id)));
    for (let i = 0; i < ids.length; i++) {
      await p.click(`.stop[data-b="${i}"]`);
      for (const id of ids[i]) {
        const lab = `${id} (${size})`;
        for (const m of await p.evaluate(layout)) fail(lab, m);
        if (await p.evaluate(() => !document.querySelector('#next').disabled)) fail(lab, 'زر التالي مفتوح قبل الإجابة');
        await p.evaluate(answer, { id, right });
        if (!right) {
          const s = await p.evaluate(() => ({ retry: !!document.querySelector('.fb.retry'), hint: document.querySelectorAll('.hintbox').length, right: !!document.querySelector('.opt.right,.slot.good'), next: !document.querySelector('#next').disabled }));
          if (!s.retry || !s.hint || s.right || s.next) fail(lab, 'المحاولة الأولى', JSON.stringify(s));
          for (const m of await p.evaluate(layout)) fail(lab, 'بعد المحاولة الأولى:', m);
          await p.evaluate(answer, { id, right: await p.evaluate(() => document.querySelectorAll('.opt').length === 2) });
        }
        const s = await p.evaluate(id => ({ good: !!document.querySelector('.fb.good'), learn: !!document.querySelector('.fb.learn'), next: !document.querySelector('#next').disabled, r: (Store.answer(id) || {}).r, two: ['tf'].includes(MathData.byId[id].type) || (MathData.byId[id].options || []).length === 2, rv: !!Store.data.review[id] }), id);
        if (right ? !(s.good && s.next && s.r === 'ok1' && !s.rv) : !(s.two ? s.good && s.next && s.r === 'ok2' && s.rv : s.learn && s.next && s.r === 'wrong' && s.rv)) fail(lab, 'النتيجة', JSON.stringify(s));
        for (const m of await p.evaluate(layout)) fail(lab, 'بعد الإجابة:', m);
        seen.add(id); n++; await p.evaluate(() => document.querySelector('#next').click());
      }
      const nums = right ? await p.$$eval('.nums dd', x => x.map(e => e.textContent).join('|')) : '', A = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), L = ids[i].length;
      if (right && nums !== A(`${L}|${L}|0|100٪`)) fail('تقرير الدفعة', i + 1, nums);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail('تقرير الدفعة: تمرير أفقي', i + 1);
      await p.click('#r-home');
    }
    ok(seen.size === await p.evaluate(() => MathData.questions.length), `${mode}/${size}: أُجيب عن ${seen.size} سؤالًا مختلفًا`);
    if (!right) { await p.click('#m-review'); ok(await p.$$eval('.rv li', x => x.length) === seen.size, 'كل الأخطاء في «راجع أخطائي»'); }
  } else {
    let p = await open('ready'); const said = () => p.evaluate(() => window.__said.splice(0)), txt = s => p.textContent(s);
    await p.click('#go'); await p.waitForTimeout(400); ok((await said()).length === 0, 'لا قراءة تلقائية عند فتح السؤال');
    await p.click('#say'); await p.waitForTimeout(60); let s = await said();
    ok(s.length > 0 && s[0].v === 'Majed (Enhanced)' && s[0].l === 'ar-SA', 'يقرأ بأفضل صوت عربي: ' + s.map(x => x.t).join(' '));
    ok(await p.isVisible('#hush'), 'زر الإيقاف يظهر أثناء القراءة'); await p.click('#hush'); ok(!await p.isVisible('#hush') && !await p.evaluate(() => speechSynthesis.speaking), 'الإيقاف يعمل');
    await p.click('#say'); await p.waitForTimeout(150); ok((await said()).length > 0, 'إعادة القراءة'); await p.click('#sayopts'); await p.waitForTimeout(150); s = await said();
    ok(s.length >= 4 && await p.$eval('.opt[data-i="0"]', e => e.classList.contains('reading')), 'قراءة الاختيارات مع تمييز الاختيار: ' + s.map(x => x.t).join(' ')); await p.waitForTimeout(1800); ok(!await p.$('.reading'), 'ينتهي التمييز بعد القراءة'); ok((await txt('.ptext b')).includes('١ من'), 'لا انتقال تلقائي بعد القراءة');
    await p.click('#hint'); ok(await p.$$eval('.hintbox', x => x.length) === 1, 'تلميح أول'); await p.click('#hint'); ok(await p.$$eval('.hintbox', x => x.length) === 2 && await p.isDisabled('#hint'), 'تلميح ثانٍ'); await said(); await p.click('[data-h="0"]'); await p.waitForTimeout(60); ok((await said()).length > 0, 'قراءة التلميح');
    const ids = await p.evaluate(() => MathData.batches(20)[0].map(q => q.id));
    await p.evaluate(answer, { id: ids[0], right: false }); await p.reload(); ok((await txt('#go')).includes('ابدأ') || (await txt('#go')).includes('نبدأ'), 'بعد التحديث يبقى زر البدء'); await p.click('#go');
    ok(await p.$$eval('.opt:disabled', x => x.length) === 1, 'المحاولة الأولى محفوظة بعد التحديث'); await p.evaluate(answer, { id: ids[0], right: true }); ok(await p.evaluate(id => Store.answer(id).r, ids[0]) === 'ok2', 'النجاح في المحاولة الثانية');
    await p.click('#next'); await p.click('#prev'); ok(await p.$('.fb.good') && !await p.isDisabled('#next'), 'السابق يعرض السؤال المحلول'); await p.click('#next');
    await p.evaluate(answer, { id: ids[1], right: false }); await p.evaluate(answer, { id: ids[1], right: false }); await p.click('#next'); await p.reload(); await p.click('#go'); ok((await txt('.ptext b')).includes('٣ من'), 'يكمل من السؤال الثالث بعد التحديث');
    for (const id of ids.slice(2)) { await p.evaluate(answer, { id, right: true }); await p.click('#next'); }
    ok(await p.$$eval('.nums dd', x => x.map(e => e.textContent).join('|')) === '٢٠|١٩|١|٩٥٪', 'أرقام التقرير ٢٠، ١٩، ١، ٩٥٪'); const h = await p.$$eval('.rlist h2', x => x.map(e => e.textContent)); ok(h[0].endsWith('١') && h[2].endsWith('١'), 'قوائم التقرير: ' + h.join(' / '));
    await p.screenshot({ path: process.env.SHOT ? process.env.SHOT + '-report.png' : '/dev/null', type: 'png', fullPage: true }).catch(() => {});
    const x = await p.$('[data-x]'); ok(!!x, 'تدريب إضافي معروض'); await x.click(); ok((await txt('.src')).includes('ليس من الملف'), 'التدريب الإضافي مميز بوضوح'); const before = await p.evaluate(() => Object.keys(Store.data.answers).length);
    await p.click('#qhome'); ok(!!await p.$('.rv li'), 'العودة إلى راجع أخطائي'); await p.click('#rv-all'); await p.evaluate(answer, { id: ids[1], right: true }); await p.click('#next'); ok(await p.evaluate(() => Object.keys(Store.data.review).length) === 0, 'يخرج السؤال من المراجعة بعد حله من أول محاولة'); ok(await p.evaluate(() => Object.keys(Store.data.answers).length) === before, 'المراجعة لا تغيّر عدد أسئلة الملف المحلولة'); ok(await p.evaluate(id => Store.answer(id).r, ids[1]) === 'wrong', 'التقرير الأصلي محفوظ كما هو');
    await p.click('#r-home'); await p.click('#m-topics'); ok(await p.$$eval('.topic', x => x.length) === 15, '١٥ موضوعًا'); await p.click('.topic'); ok(!!await p.$('.qtext'), 'فتح موضوع'); await p.click('#qhome'); await p.click('#back');
    await p.click('#m-parents'); await p.selectOption('#size', '10'); await p.selectOption('#rate', '0.7'); await p.click('#back'); ok(await p.$$eval('.stop', x => x.length) === 32, 'تغيير حجم الدفعة إلى ١٠ يعطي ٣٢ دفعة'); ok((await txt('.herotext p')).includes('٢٠ من ٣٢١'), 'التقدم باقٍ بعد تغيير الحجم'); await p.click('#go'); await said(); await p.click('#say'); await p.waitForTimeout(60); ok((await said())[0].r === .7, 'سرعة القراءة تتغير');
    await p.click('#qhome'); await p.click('#m-parents'); await p.click('#reset'); await p.click('#dlg .main'); ok(await p.evaluate(() => Object.keys(Store.data.answers).length) === 0, 'مسح التقدم');
    // رمز التقدم: تصدير ثم مسح ثم استرجاع
    const snap = () => p.evaluate(() => JSON.stringify([MathData.questions.map(q => (Store.answer(q.id) || {}).r || ''), Object.keys(Store.data.review).sort()]));
    await p.evaluate(() => { MathData.questions.slice(0, 60).forEach((q, i) => { Store.set(q.id, { tries: 1, hints: 0, r: i % 9 === 4 ? 'wrong' : 'ok1', asked: i % 5 ? 0 : 1 }); if (i % 9 === 4) Store.addReview(q.id); }); Store.set(MathData.questions[320].id, { tries: 1, hints: 0, r: 'ok1' }); }); const s0 = await snap(); await p.reload(); await p.click('#m-parents'); const code = await p.inputValue('#code');
    await p.click('#reset'); await p.click('#dlg .main'); await p.click('#m-parents'); await p.fill('#incode', 'G3A-xx'); await p.click('#restore'); await p.click('#dlg .main'); ok((await txt('#cmsg')).includes('غير صحيح'), 'رمز خاطئ يُرفض'); await p.fill('#incode', code); await p.click('#restore'); await p.click('#dlg .main'); ok(await snap() === s0 && await p.$$eval('.stop.full', x => x.length) === 3 * 2, 'رمز التقدم يسترجع كل شيء (' + code.length + ' حرفًا)');
    // لوحة المفاتيح والضغط المزدوج
    await p.evaluate(() => { Store.data.settings.size = 20; MathData.questions.some(q => { if (q.type === 'input' && q.answer.length > 1) return true; Store.data.answers[q.id] = { tries: 1, hints: 0, r: 'ok1' }; }); Store.save(); }); await p.reload(); await p.click('#go');
    const q = await p.evaluate(() => { const q = MathData.questions.find(q => q.type === 'input' && q.answer.length > 1); return { id: q.id, a: q.answer }; });
    for (const _ of q.a) { await p.keyboard.type('9'); await p.keyboard.press('Enter'); } await p.keyboard.press('Enter'); ok(await p.$('.fb.retry') && !await p.$('.fb.learn'), 'الضغط المزدوج على «تحقّق» لا يُحسب محاولة ثانية'); await p.evaluate(answer, { id: q.id, right: true }); ok(!!await p.$('.fb.good'), 'إدخال متعدد الخانات ثم التصحيح');
    for (const [k, t] of [['none', 'لا يوجد صوت عربي'], ['unsupported', 'لا يدعم القراءة'], ['silent', 'لم نسمع صوتًا']]) { p = await open(k); await p.click('#go'); await p.click('#say'); await p.waitForTimeout(k === 'silent' ? 7000 : 200); ok((await txt('#dlg')).includes(t), `حالة ${k}: ${t}`); }
    p = await open(); await p.evaluate(() => { Store.data.settings.read = false; Store.save(); }); await p.reload(); await p.click('#go'); ok(await p.isVisible('#say') && await p.isVisible('#sayopts'), 'أزرار القراءة ظاهرة افتراضيًا'); await p.click('#qhome'); await p.click('#m-parents'); ok(await p.isVisible('#try'), 'إعدادات الصوت ظاهرة'); await p.click('#rd'); ok(!await p.$('#try'), 'إخفاء القراءة من لولي الأمر'); await p.click('#back'); await p.click('#go'); ok(!await p.isVisible('#say'), 'زر القراءة يختفي بعد الإيقاف');
    p = await open('ready'); const all = await p.evaluate(() => MathData.questions.flatMap(q => [Fmt.speech(q.say || q.text), ...(q.options || []).map(Fmt.speech), ...q.hints.map(Fmt.speech), Fmt.speech(q.explain)])); const odd = all.filter(t => /[0-9٠-٩\[\]{}#_×÷=<>+]/.test(t)); ok(!odd.length, `النص المنطوق بلا رموز (${all.length} نصًا) ${odd.slice(0, 5).join(' | ')}`);
  }
  await b.close(); console.log(bad ? `فشل: ${bad}` : 'نجح'); process.exit(bad ? 1 : 0);
})();
