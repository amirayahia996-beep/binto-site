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
  root.Store = {
    get data() { return data; }, get works() { return ok; }, save,
    answer: id => data.answers[id],
    set(id, rec) { data.answers[id] = rec; save(); },
    clear(ids) { ids.forEach(id => { delete data.answers[id]; }); save(); },
    addReview(id) { data.review[id] = 1; save(); },
    fixReview(id) { delete data.review[id]; save(); },
    reset() { const s = data.settings; data = fresh(); data.settings = s; save(); }
  };
})(window);
