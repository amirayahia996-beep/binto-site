/* عرض النصوص والعمليات من اليمين إلى اليسار، وتحويلها إلى كلام عربي للقراءة الصوتية */
(function (root) {
  'use strict';
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const ar = s => String(s).replace(/\d/g, d => AR[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hasLetters = s => /[ء-ي]/.test(s);
  const OPS = { '+': '+', '-': '−', '×': '×', '÷': '÷', '=': '=', '>': '>', '<': '<', '(': '(', ')': ')', '،': '،' };

  /* كل رمز في صندوق معزول داخل سياق rtl: الترتيب يُحفظ، والأقواس وإشارات المقارنة تنعكس كما في الكتاب */
  function math(expr) {
    const toks = expr.trim().split(/\s+/), out = toks.map(t => {
      if (t === '_') return '<span class="blank" role="img" aria-label="فراغ"></span>';
      const slot = t.match(/^#(\d?)(=?)$/);
      if (slot) return `<span class="${slot[2] ? 'mirror' : 'slot'}" data-slot="${(slot[1] || 1) - 1}"></span>`;
      if (/^\d*_\d*$/.test(t)) return `<span class="num gap" dir="ltr">${t.split('').map(d => d === '_' ? '<span class="blank"></span>' : `<span>${ar(d)}</span>`).join('')}</span>`; // عدد ينقصه رقم
      if (t === '…') return '<span class="dots">……</span>';
      if (OPS[t]) return `<span class="op${t === '،' ? ' sep' : ''}">${esc(OPS[t])}</span>`;
      return `<span class="num">${ar(esc(t))}</span>`;
    });
    /* لا ينكسر السطر داخل عملية قصيرة ولا داخل قوسين، ولا بين الإشارة والعدد الذي بعدها */
    let units = [], open = false, glue = false;
    if (expr.length <= 20) units = [out.join(' ')];
    else toks.forEach((t, i) => {
      if ((open || glue || t === '،') && units.length) units[units.length - 1] += (t === '،' ? '' : ' ') + out[i]; else units.push(out[i]);
      if (t === '(') open = true; if (t === ')') open = false;
      glue = !!OPS[t] && t !== ')' && t !== '،';
    });
    return '<bdi class="math" dir="rtl">' + units.map(u => `<span class="nb">${u}</span>`).join(' ') + '</bdi>';
  }
  function html(s) {
    s = String(s);
    if (!s.includes('[[') && !hasLetters(s)) return math(s);
    return s.split(/(\[\[.*?\]\])/).map(p => {
      if (p.startsWith('[[')) return math(p.slice(2, -2));
      return ar(esc(p))
        .replace(/([٠-٩]*)\{([٠-٩])\}([٠-٩]*)/g, '<bdi class="num" dir="ltr">$1<u>$2</u>$3</bdi>')
        .replace(/(^|\s)_(?=\s|$)/g, '$1<span class="blank"></span>')
        .replace(/…/g, '<span class="dots">........</span>');
    }).join('');
  }

  /* ---- الأعداد بالكلمات ---- */
  const M = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const Fm = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const HUND = ['', 'مئة', 'مئتان', 'ثلاث مئة', 'أربع مئة', 'خمس مئة', 'ست مئة', 'سبع مئة', 'ثمان مئة', 'تسع مئة'];
  function below1000(n, f) {
    const out = [], h = Math.floor(n / 100), r = n % 100;
    if (h) out.push(HUND[h]);
    if (r) {
      if (r <= 10) out.push((f ? Fm : M)[r]);
      else if (r < 20) out.push(f ? ({ 11: 'إحدى عشرة', 12: 'اثنتا عشرة' }[r] || Fm[r - 10] + ' عشرة') : ({ 11: 'أحد عشر', 12: 'اثنا عشر' }[r] || M[r - 10] + ' عشر'));
      else { const u = r % 10; out.push((u ? (f ? (u === 1 ? 'إحدى' : Fm[u]) : M[u]) + ' و' : '') + TENS[Math.floor(r / 10)]); }
    }
    return out.join(' و');
  }
  function words(n, f) {
    n = Number(n); if (n === 0) return 'صفر';
    const t = Math.floor(n / 1000), r = n % 1000, out = [];
    if (t) out.push(t === 1 ? 'ألف' : t === 2 ? 'ألفان' : below1000(t) + (t <= 10 ? ' آلاف' : t % 100 > 10 ? ' ألفًا' : ' ألف'));
    if (r) out.push(below1000(r, f));
    return out.join(' و');
  }
  /* معدودات مؤنثة وردت في الأسئلة، ليُقرأ العدد معها صحيحًا: «تسع زهرات» */
  const FEM = new Set('زهرات زهرة نافذة لوحة سيارات سيارة عجلات عجلة دورات دورة قطع قطعة علب علبة صفحات صفحة نجمات نجمة صدفة فطيرة كرة صورة جزرات جزرة تفاحة سورة بذرة كعكة شطيرة وردات وردة قفزات قفزة جولات مرات مرة مجموعات مجموعة طاولات حشرات حشرة شجرات شجيرات شجرة ربطة مسائل مسألة مجلة مجلات درجة شقق شقة قصص حبة حبات منازل صديقات'.split(' '));
  const bare = w => w.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[^ء-ي]/g, '');

  const SAY = { '+': 'زائد', '-': 'ناقص', '×': 'ضرب', '÷': 'تقسيم', '=': 'يساوي', '>': 'أكبر من', '<': 'أصغر من', '(': '،', ')': '،', '،': '،', '_': 'فراغ', '…': '' };
  const sayMath = e => e.trim().split(/\s+/).map((t, i, a) => /^#\d?=?$/.test(t) || t === '_' ? 'فراغ' : t === '=' && i === a.length - 1 ? 'كم يساوي؟' : t in SAY ? SAY[t] : /^\d+$/.test(t) ? words(t) : t).join(' ');
  function speech(s) {
    s = String(s);
    if (!s.includes('[[') && !hasLetters(s)) return sayMath(s);
    return s.split(/(\[\[.*?\]\])/).map(p => p.startsWith('[[') ? ' ' + sayMath(p.slice(2, -2)) + ' ' :
      p.replace(/[{}]/g, '').replace(/(^|\s)_(?=\s|$)/g, '$1 الفراغ ').replace(/…/g, ' ').replace(/[×÷=+<>]/g, c => ' ' + SAY[c] + ' ').replace(/كجم/g, 'كيلوجرام').replace(/لـ (?=\d)/g, 'لـِ ').replace(/بـ (?=\d)/g, 'بـ ')
        .replace(/(\d+) م(?![ء-ي])/g, '$1 متر')
        .replace(/(\d+)(\s+)([^\s\d]+)/g, (_, n, sp, w) => words(n, FEM.has(bare(w))) + sp + w).replace(/\d+/g, n => words(n))
    ).join('').replace(/\s+/g, ' ').trim();
  }
  root.Fmt = { ar, esc, math, html, words, speech, hasLetters };
})(typeof window !== 'undefined' ? window : globalThis);
