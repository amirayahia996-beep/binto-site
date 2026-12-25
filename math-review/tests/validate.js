/* يتحقق من قاعدة الأسئلة: node tests/validate.js
   1) البنية  2) كل إجابة مقابل معادلة check المستقلة  3) كل إجابة مقابل نماذج الإجابة المنشورة في الملف
   4) كل عملية كاملة مكتوبة في الشرح صحيحة  5) التلميحات لا تكشف الإجابة  6) الدفعات تغطي كل الأسئلة بلا تكرار */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
require(root + '/js/teach.js'); require(root + '/js/data.js');
fs.readdirSync(root + '/data').filter(f => f.endsWith('.js')).sort().forEach(f => require(root + '/data/' + f));
const D = globalThis.MathData, Q = D.questions;
let errors = 0, warns = 0; const bad = (q, m) => { errors++; console.log('✗', q.id, m); }, warn = (q, m) => { warns++; console.log('!', q.id, m); };
const js = s => s.replace(/×/g, '*').replace(/÷/g, '/').replace(/ /g, '');
const ev = s => Function('return (' + s + ')')();
const isExpr = s => /^[\d\s+\-×÷()]+$/.test(s);

/* عدد الفقرات المعدودة يدويًا من صفحات الملف */
const COUNTS = { jeddah: 40, riyadh: 32, ahsa: 31, baha: 38, tabuk: 35, asir: 31, model7: 35, northern: 39, hail: 40 };
/* نماذج الإجابة كما نُشرت في الملف (جدة 6-9، الرياض 14-17، حائل 40-42) */
const KEYS = {
  jeddah: ['أ','ج','ب','د','ج','ج','ب','أ','د','أ','ب','د','ج','أ','ج','ب','ص','خ','ص','ص','خ','خ','ص','=630','=1','=400','=272','=40','=7','9800','45629','4','261','36','20','18','95','28','18','48'],
  riyadh: ['أ','ج','ب','ب','د','أ','أ','ب','د','ج','ب','د','ج','أ','د','أ','16','50','9','0','ب','36','5,60,300,2000','753','20','=17','=37','=32','=18','257','21','30'],
  hail: ['ب','أ','د','ج','ب','د','ج','ج','د','ج','د','ج','ب','د','ج','ج','د','ب','د','ج','ص','خ','ص','خ','خ','ص','=18','=42','=25','=60','=36','=56','>','=','>','<','12','2,4,8','238,830,832','909']
};
const KEY_ERRORS = { 'riyadh-06': 'الملف يحدد (أ) والصحيح (د)' };
const answerKey = q => ({ choice: () => ['أ','ب','ج','د'][q.answer], tf: () => q.answer ? 'ص' : 'خ', match: () => '=' + q.options[q.answer], input: () => q.answer.join(','), order: () => q.answer.join(','), compare: () => q.answer })[q.type]();

let checked = 0, keyed = 0; const unchecked = [];
for (const [id, n] of Object.entries(COUNTS)) { const c = Q.filter(q => q.exam.id === id).length; if (c !== n) { errors++; console.log('✗ عدد', id, c, n); } }
if (new Set(Q.map(q => q.id)).size !== Q.length) { errors++; console.log('✗ معرّف مكرر'); }

for (const q of Q) {
  if (!D.SKILLS[q.skill]) bad(q, 'مهارة غير معروفة');
  if (!q.text || !q.explain || !q.hints || q.hints.length !== 2) bad(q, 'نص أو تلميح أو شرح ناقص');
  if (q.page < q.exam.pages[0] || q.page > q.exam.pages[1]) bad(q, 'رقم الصفحة خارج النموذج');
  if (['choice', 'match'].includes(q.type)) {
    if (!(q.answer >= 0 && q.answer < q.options.length)) bad(q, 'رقم الخيار');
    if (new Set(q.options).size !== q.options.length) bad(q, 'خيار مكرر');
    if (q.type === 'choice' && !q.appOptions && q.options.length !== 4) bad(q, 'خيارات المصدر يجب أن تكون 4');
  }
  if (q.type === 'order' && String(q.items.slice().sort((a, b) => a - b)) !== String(q.answer)) bad(q, 'الترتيب');
  if (q.type === 'input') {
    const all = JSON.stringify([q.text, q.lines || '', q.columns || '', q.visual || '']);
    const slots = new Set([...all.matchAll(/#(\d?)(?!\d)/g)].map(m => m[1] || '1'));
    if (all.includes('1#5')) { /* رقم داخل عدد */ } else if (q.answer.length > 1 && slots.size !== q.answer.length) bad(q, 'عدد الفراغات ' + slots.size);
  }
  // check
  if (q.check !== undefined) {
    checked++;
    if (q.type === 'input') q.check.forEach((c, i) => { if (ev(c) !== q.answer[i]) bad(q, `check ${c} ≠ ${q.answer[i]}`); });
    else if (q.type === 'tf') { if (ev(q.check) !== q.answer) bad(q, 'check'); }
    else if (q.type === 'compare') { const d = ev(q.check); if ((d > 0 ? '>' : d < 0 ? '<' : '=') !== q.answer) bad(q, 'check'); }
    else {
      const want = ev(q.check);
      const val = o => { const s = o.split('=').map(x => x.trim()); if (isExpr(s[0])) { const v = ev(js(s[0])); return s.length > 1 ? (v === Number(s[1]) ? v : NaN) : v; } const m = o.match(/\d+/); return m ? Number(m[0]) : NaN; };
      if (want === true) { /* شرط منطقي على الخيارات */ }
      else { if (val(q.options[q.answer]) !== want) bad(q, `check ${want} ≠ ${q.options[q.answer]}`);
        q.options.forEach((o, i) => { if (i !== q.answer && val(o) === want && q.skill !== 'models') bad(q, 'خيار آخر صحيح أيضًا: ' + o); }); }
    }
  } else if (q.type !== 'order') unchecked.push(q.id);
  // في الشبكات: الإجابة يجب أن تطابق صفوف الشكل وأعمدته
  if (q.visual && ['grid', 'array', 'cubes'].includes(q.visual.kind) && q.type === 'choice' && q.skill === 'models') { const v = q.visual; if (!q.options[q.answer].startsWith(`${v.rows} × ${v.cols}`)) bad(q, 'الشكل لا يطابق الإجابة'); }
  // المعادلات في الشرح
  for (const m of (q.explain + ' ' + (q.hints || []).join(' ')).matchAll(/\[\[([^\]]+)\]\]/g)) {
    const s = m[1]; if (/[_،#]|\.\.\./.test(s)) continue;
    const parts = s.split('='); if (parts.length > 1 && parts.every(p => p.trim() && isExpr(p))) { const v = parts.map(p => ev(js(p))); if (new Set(v).size > 1) bad(q, 'معادلة غير صحيحة: ' + s); }
    const c = s.match(/^(\d+) ([<>]) (\d+)$/); if (c && !ev(c[0])) bad(q, 'مقارنة غير صحيحة: ' + s);
  }
  // كشف الإجابة
  const num = q.type === 'input' && q.answer.length === 1 ? q.answer[0] : ['choice', 'match'].includes(q.type) ? Number((q.options[q.answer].match(/^\d+/) || [])[0]) : NaN;
  if (num > 10) q.hints.forEach(h => { if (new RegExp('(^|\\D)' + num + '(\\D|$)').test(h) && !new RegExp('(^|\\D)' + num + '(\\D|$)').test(q.text)) warn(q, 'التلميح يحتوي الرقم ' + num + ': ' + h); });
  if (['choice', 'match'].includes(q.type) && /[ء-ي]/.test(q.options[q.answer]) && q.hints.some(h => h.includes(q.options[q.answer].replace(/^ال/, '')) )) warn(q, 'التلميح يذكر الخيار: ' + q.options[q.answer]);
}
for (const [id, keys] of Object.entries(KEYS)) Q.filter(q => q.exam.id === id).forEach((q, i) => {
  keyed++; const a = answerKey(q);
  if (a !== keys[i]) { if (KEY_ERRORS[q.id]) console.log('ⓘ', q.id, KEY_ERRORS[q.id]); else bad(q, `نموذج الإجابة ${keys[i]} ≠ ${a}`); }
});
for (const size of [10, 15, 20]) { const ids = D.batches(size).flat().map(q => q.id); if (String(ids) !== String(Q.map(q => q.id))) { errors++; console.log('✗ الدفعات', size); } }

/* قوالب التدريب الإضافي */
if (fs.existsSync(root + '/js/practice.js')) {
  require(root + '/js/practice.js'); let n = 0;
  for (const s of Object.keys(D.SKILLS)) for (let i = 0; i < 400; i++) {
    const q = globalThis.Practice.make(s); n++;
    if (q.skill !== s || !q.extra || q.hints.length !== 2 || /undefined|NaN/.test(JSON.stringify(q))) bad(q, 'تدريب غير سليم ' + JSON.stringify(q));
    if (q.options && (new Set(q.options).size !== q.options.length || !(q.answer in q.options))) bad(q, 'خيارات التدريب ' + JSON.stringify(q));
    for (const m of q.explain.matchAll(/\[\[([^\]]+)\]\]/g)) { const p = m[1].split('='); if (p.length > 1 && p.every(x => x.trim() && isExpr(x)) && new Set(p.map(x => ev(js(x)))).size > 1) bad(q, m[1]); }
    if (q.check !== undefined) { const v = ev(q.check), got = q.type === 'input' ? q.answer[0] : q.type === 'compare' ? null : Number(q.options[q.answer].match(/\d+/)); if (got !== null && v !== got) bad(q, 'check تدريب ' + JSON.stringify(q)); }
  }
  console.log('تدريب إضافي: فُحص', n, 'سؤالًا مولّدًا');
}
console.log(`الأسئلة ${Q.length} | تحقق حسابي ${checked} | قورنت بنموذج إجابة الملف ${keyed} | أسئلة مفاهيم بلا معادلة ${unchecked.length}`);
console.log('مفاهيم:', unchecked.join(' '));
const by = {}; Q.forEach(q => by[q.skill] = (by[q.skill] || 0) + 1); console.log(by, 'لفظية', Q.filter(q => q.word).length);
const ty = {}; Q.forEach(q => ty[q.type] = (ty[q.type] || 0) + 1); console.log(ty);
console.log(errors ? `فشل: ${errors}` : 'نجح: لا أخطاء', '| تنبيهات', warns); process.exit(errors ? 1 : 0);
