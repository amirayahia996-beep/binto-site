/* سجل الأسئلة: كل ملف في مجلد data/ يضيف نموذجًا واحدًا عبر MathData.exam(...) */
(function (root) {
  'use strict';
  const SKILLS = {
    patterns: 'الأنماط العددية',
    place: 'القيمة المنزلية',
    forms: 'صيغ كتابة العدد',
    compare: 'المقارنة والترتيب',
    round: 'التقريب',
    estimate: 'التقدير',
    add: 'الجمع',
    sub: 'الطرح',
    props: 'خصائص الجمع والضرب',
    mult: 'الضرب',
    factor: 'العامل المفقود في الضرب',
    div: 'القسمة',
    models: 'تمثيل الضرب بالشبكات والمجموعات',
    strategy: 'خطوات حل المسألة'
  };
  const exams = [], questions = [], byId = {};
  root.MathData = {
    SKILLS, exams, questions, byId,
    exam(meta, list) {
      const ex = Object.assign({}, meta, { count: list.length });
      exams.push(ex);
      list.forEach(q => { q.exam = ex; questions.push(q); byId[q.id] = q; });
    },
    /* دفعات متتابعة بترتيب المصدر. الباقي القليل يُضم إلى آخر دفعة */
    batches(size) {
      const out = [];
      for (let i = 0; i < questions.length; i += size) out.push(questions.slice(i, i + size));
      if (out.length > 1 && out[out.length - 1].length <= size / 3) { const tail = out.pop(); out[out.length - 1] = out[out.length - 1].concat(tail); }
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
