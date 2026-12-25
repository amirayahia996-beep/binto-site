/* الأشكال التوضيحية (SVG وجداول) مرسومة كما في صفحات الملف */
(function (root) {
  'use strict';
  const { html, ar } = root.Fmt;
  const svg = (w, h, body, label, cls) => `<svg class="fig ${cls || ''}" viewBox="0 0 ${w} ${h}" style="--w:${w}px" role="img" aria-label="${label}">${body}</svg>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const SHAPES = {
    dot: '<circle r="13" fill="var(--teal)"/>',
    star: '<path d="M0-20 5.9-6.8 20-5.3 9.5 4.3 12.4 18 0 11-12.4 18-9.5 4.3-20-5.3-5.9-6.8Z" fill="var(--sun-d)"/>',
    bean: '<path d="M-16 2C-18-12-4-16 2-11 8-16 20-10 17 4 14 17-13 17-16 2Z" fill="#7a3b2e"/><path d="M-9-3Q-5-8 0-6" stroke="#fff8" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    butterfly: '<g fill="var(--coral)"><path d="M-2-2C-8-18-24-16-22-5-20 3-8 3-2 0Z"/><path d="M2-2C8-18 24-16 22-5 20 3 8 3 2 0Z"/><path d="M-2 1C-12 3-17 9-12 14-7 17-3 9-2 4Z" opacity=".75"/><path d="M2 1C12 3 17 9 12 14 7 17 3 9 2 4Z" opacity=".75"/></g><path d="M0-8V10M0-8-5-15M0-8 5-15" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" fill="none"/>'
  };
  const V = {
    grid({ rows, cols, fill }) { const s = 40; return svg(cols * s + 4, rows * s + 4, rep(rows, r => rep(cols, c => `<rect x="${c * s + 2}" y="${r * s + 2}" width="${s}" height="${s}" fill="${fill ? '#a9d3d0' : '#fff'}" stroke="var(--ink)" stroke-width="2.5"/>`)), 'شبكة مربعات'); },
    array({ rows, cols, shape }) { const s = shape === 'butterfly' ? 54 : 40, h = shape === 'butterfly' ? 42 : 38; return svg(cols * s, rows * h, rep(rows, r => rep(cols, c => `<g transform="translate(${c * s + s / 2} ${r * h + h / 2})">${SHAPES[shape]}</g>`)), 'أشكال مرتبة في صفوف'); },
    cubes({ rows, cols }) { const s = 36, h = 50; return svg(cols * s + 12, rows * h, rep(rows, r => rep(cols, c => `<rect x="${c * s + 2}" y="${r * h + 6}" width="${s}" height="${s}" rx="3" fill="#a9d3d0" stroke="var(--ink)" stroke-width="2"/><circle cx="${c * s + 2 + s / 2}" cy="${r * h + 24}" r="8" fill="#fff" stroke="var(--ink)" stroke-width="2"/>`) + `<rect x="${cols * s + 2}" y="${r * h + 17}" width="7" height="14" fill="#a9d3d0" stroke="var(--ink)" stroke-width="2"/>`), 'صفوف من المكعبات'); },
    groups({ groups, each, shape }) { const s = 48, w = each * s + 20, gap = 22; return svg(groups * w + (groups - 1) * gap, 72, rep(groups, g => `<g transform="translate(${g * (w + gap)} 0)"><rect x="2" y="2" width="${w - 4}" height="68" rx="30" fill="#fff" stroke="var(--teal)" stroke-width="2.5" stroke-dasharray="7 6"/>${rep(each, i => `<g transform="translate(${10 + s / 2 + i * s} 36)">${SHAPES[shape]}</g>`)}</g>`), 'مجموعات'); },
    cars({ count }) { return svg(count * 92, 56, rep(count, i => `<g transform="translate(${i * 92 + 4} 4)"><path d="M4 34V25q0-5 6-6l10-2L31 5q3-3 8-3h15q5 0 8 4l8 12q12 2 12 9v7q0 3-4 3H7q-3 0-3-3Z" fill="${['var(--coral)', 'var(--teal)', 'var(--sun-d)', '#5b7fa6', '#7a9a4f'][i % 5]}"/><path d="M28 17 35 8q1-1 4-1h5v10ZM49 7h5q3 0 4 2l5 8H49Z" fill="#eaf7f7"/><g fill="var(--ink)"><circle cx="22" cy="37" r="9"/><circle cx="64" cy="37" r="9"/></g><g fill="#fff"><circle cx="22" cy="37" r="3.6"/><circle cx="64" cy="37" r="3.6"/></g></g>`), 'سيارات'); },
    hands() { const h = '<path d="M14 92V62L3 47q-3-5 1-8t8 1l8 9V14q0-5 4.5-5t4.5 5v24-30q0-5 4.500-5t4.500 5v30-26q0-5 4.500-5t4.500 5v28-19q0-5 4.500-5t4.500 5v34q0 13-8 21v11Z" fill="#f2c39b" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>'; return svg(150, 98, `<g>${h}</g><g transform="translate(150 0) scale(-1 1)">${h}</g>`, 'يدان', 'small'); },
    numberline({ from, to, step, points }) {
      const W = 600, x = v => 45 + (v - from) / (to - from) * 510, n = (to - from) / step + 1;
      return svg(W, 108, `<path d="M8 56H592M20 48 8 56 20 64M580 48 592 56 580 64" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
        rep(n, i => `<path d="M${x(from + i * step)} 46V66" stroke="var(--ink)" stroke-width="3"/><text x="${x(from + i * step)}" y="96" text-anchor="middle" class="t">${ar(from + i * step)}</text>`) +
        points.map(p => `<circle cx="${x(p[1])}" cy="56" r="8.5" fill="var(--coral)"/><text x="${x(p[1])}" y="32" text-anchor="middle" class="t b">${p[0]}</text>`).join(''), 'خط الأعداد من 400 إلى 450', 'line');
    },
    table({ rows, title }) {
      const cell = c => html(/^#\d?$|^_$|^\d+$/.test(c) ? `[[${c}]]` : c);
      return `<div class="tablewrap"><table class="figtable">${title ? `<caption>${html(title)}</caption>` : ''}${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${cell(c)}</td>` : `<th scope="row">${cell(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
    },
    bubbles({ items }) { return `<div class="bubbles">${items.map(([n, t]) => `<div class="bubble"><b>${n}</b><p>${html(t)}</p></div>`).join('')}</div>`; }
  };
  /* عملية رأسية: الأرقام تحت بعضها، والإشارة على اليمين كما في الكتاب */
  function columns(list) {
    return `<div class="columns" dir="rtl">${list.map((c, k) => {
      const w = Math.max(2, ...c.rows.concat(c.result || '').map(r => /^\d*#?\d*$/.test(r) && !/^#\d?$/.test(r) ? r.length : 1));
      const row = (r, op) => {
        const slot = r.match(/^#(\d?)$/);
        const cells = slot ? `<span class="slot wide" data-slot="${(slot[1] || 1) - 1}" style="grid-column:2/-1"></span>` :
          /[ء-ي]/.test(r) ? `<span class="d word" style="grid-column:2/-1">${r}</span>` :
            ' '.repeat(w - r.length).split('').concat(r.split('')).reverse().map(d => d === '#' ? '<span class="slot digit" data-slot="0"></span>' : `<span class="d">${ar(d)}</span>`).join('');
        return `<div class="crow" style="--n:${w}"><span class="op">${op}</span>${cells}</div>`;
      };
      const last = c.rows.length - 1;
      return `${k ? '<span class="then" aria-hidden="true">←</span>' : ''}<div class="column">${c.rows.map((r, i) => row(r, i === last ? c.op.replace('-', '−') : '')).join('')}<hr>${c.result === '' ? '' : row(c.result, '')}</div>`;
    }).join('')}</div>`;
  }
  const ICONS = {
    tv: '<path d="M22 4 32 15 42 4" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><rect x="6" y="15" width="52" height="38" rx="6" fill="var(--teal)"/><rect x="12" y="21" width="32" height="26" rx="4" fill="#dff3f1"/><circle cx="51" cy="28" r="3" fill="#fff"/><circle cx="51" cy="38" r="3" fill="#fff"/>',
    fridge: '<rect x="15" y="4" width="34" height="54" rx="5" fill="var(--teal)"/><path d="M15 24H49" stroke="#fff" stroke-width="3"/><path d="M22 12V18M22 31V41" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>',
    washer: '<rect x="9" y="6" width="46" height="52" rx="5" fill="var(--teal)"/><circle cx="32" cy="37" r="15" fill="#fff"/><circle cx="32" cy="37" r="9.5" fill="#9fd0d6"/><path d="M15 14H27" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><circle cx="46" cy="14" r="3" fill="#fff"/>',
    oven: '<rect x="8" y="6" width="48" height="52" rx="5" fill="var(--teal)"/><g fill="#fff"><circle cx="17" cy="14" r="3"/><circle cx="27" cy="14" r="3"/><circle cx="37" cy="14" r="3"/><circle cx="47" cy="14" r="3"/></g><rect x="14" y="24" width="36" height="26" rx="3" fill="#dff3f1"/><path d="M20 30H44" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/>'
  };
  root.Visuals = { draw: v => V[v.kind](v), columns, icon: n => `<svg class="opticon" viewBox="0 0 64 62" aria-hidden="true">${ICONS[n]}</svg>` };
})(window);
