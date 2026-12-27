/* حفظ التقدم على هذا الجهاز فقط (LocalStorage) */
(function (root) {
  'use strict';
  const KEY = 'math-review.v1';
  const fresh = () => ({ v: 1, answers: {}, review: {}, extra: {}, settings: { size: 20, rate: 0.85, voice: '', sound: true, speak: true } });
  let ok = true, data = fresh();
  try {
    const raw = root.localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw), f = fresh(); data = Object.assign(f, d, { settings: Object.assign(f.settings, d.settings) }); }
    root.localStorage.setItem(KEY + '.test', '1'); root.localStorage.removeItem(KEY + '.test');
  } catch (e) { ok = false; }
  const save = () => { try { root.localStorage.setItem(KEY, JSON.stringify(data)); ok = true; } catch (e) { ok = false; } };
  /* answers[id] = {tries, hints, r: 'ok1'|'ok2'|'wrong'|undefined} — r تظهر بعد اكتمال السؤال */
  /* رمز التقدم: خانة لكل سؤال (النتيجة + 4 إن طُلب تلميح + 8 إن كان في المراجعة)، والأصفار المتتالية تُختصر */
  const R = ['', 'ok1', 'ok2', 'wrong'], CODE = 'G3A-';
  const ids = () => root.MathData.questions.map(q => q.id);
  function exportCode() {
    return CODE + ids().map(id => { const a = data.answers[id] || {}, r = Math.max(0, R.indexOf(a.r || '')); return (r + (r && a.asked ? 4 : 0) + (data.review[id] ? 8 : 0)).toString(16); }).join('').replace(/0+$/, '').replace(/0{3,}/g, z => `z${z.length}.`);
  }
  function importCode(text) {
    const t = String(text).replace(/\s/g, ''); if (!t.startsWith(CODE)) return -1;
    const s = t.slice(CODE.length).replace(/z(\d{1,3})\./g, (_, n) => '0'.repeat(+n)), list = ids();
    if (!/^[0-9a-f]+$/.test(s) || s.length > list.length) return -1;
    let n = 0; data.answers = {}; data.review = {};
    s.split('').forEach((c, i) => { const v = parseInt(c, 16), r = R[v & 3]; if (r) { n++; data.answers[list[i]] = { tries: r === 'ok1' ? 1 : 2, hints: v & 4 ? 1 : 0, r }; if (v & 4) data.answers[list[i]].asked = 1; } if (v & 8) data.review[list[i]] = 1; });
    save(); return n;
  }
  try { if (root.navigator.storage && root.navigator.storage.persist) root.navigator.storage.persist().catch(() => {}); } catch (e) { /* طلب حفظ دائم، وليس متاحًا في كل المتصفحات */ }
  root.Store = {
    exportCode, importCode,
    get data() { return data; }, get works() { return ok; }, save,
    answer: id => data.answers[id],
    set(id, rec) { data.answers[id] = rec; save(); },
    clear(ids) { ids.forEach(id => { delete data.answers[id]; }); save(); },
    addReview(id) { data.review[id] = 1; save(); },
    fixReview(id) { delete data.review[id]; save(); },
    reset() { const s = data.settings; data = fresh(); data.settings = s; save(); }
  };
})(window);
