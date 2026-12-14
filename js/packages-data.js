/* أسعار وحدود صفحة الباقات: كل الأرقام هنا، وأي تعديل هنا ينعكس على الصفحة كلها. */
window.BINTO = {
  whatsapp: '966534189330',
  vatNote: 'السعر لا يشمل ضريبة القيمة المضافة.',
  /* خصم 3 أشهر عند السداد الكامل مقدماً، وخصم السداد الشهري المبكر. ما يجتمعون. */
  term: { months: 3, off: 0.15 },
  early: { days: 5, off: 0.05 },
  plans: [
    { id: 'start', name: 'باقة البداية', price: 1200, design: 4, carousel: 1, slides: 5, video: 1, motion: false, story: 6, platforms: 1, post: false, planning: 'مبسطة', report: 'مختصر',
      fit: 'للمشاريع التي تحتاج إلى حضور منتظم ومحتوى أساسي واضح.',
      say: 'بداية مرتّبة!',
      has: ['كتابة المحتوى والكابشن', 'خطة محتوى مبسطة', 'تقرير مختصر', 'نسلّمك المحتوى جاهزًا، والنشر عليك'] },
    { id: 'grow', name: 'باقة النمو', price: 1900, design: 6, carousel: 2, slides: 6, video: 3, motion: true, story: 10, platforms: 2, post: true, planning: 'شهرية', report: 'أداء', pick: 'نرشّحها',
      fit: 'للمشاريع التي ترغب في تنويع محتواها وتنشيط حضورها على أكثر من منصة.',
      say: 'هنا يبدأ الحماس!',
      has: ['كتابة المحتوى والكابشن', 'خطة محتوى شهرية', 'النشر والجدولة على منصتين', 'تكييف المحتوى لكل منصة', 'تقرير أداء'] },
    { id: 'shine', name: 'باقة التميز', price: 2800, design: 8, carousel: 3, slides: 7, video: 4, motion: true, story: 15, platforms: 3, post: true, planning: 'شهرية', report: 'أداء وتوصيات',
      fit: 'للمشاريع التي تحتاج إلى إنتاج محتوى أكبر وحضور أكثر كثافة.',
      say: 'شهر كامل يتكلم عنك!',
      has: ['كتابة المحتوى والسيناريوهات', 'خطة محتوى شهرية', 'النشر والجدولة على 3 منصات', 'تكييف المحتوى لكل منصة', 'تقرير أداء وتحليل وتوصيات'] }
  ],
  /* أقصى كمية يقدر العميل يختارها */
  max: { design: 30, carousel: 10, montage: 15, motion: 15, shoot: 5, story: 40 },
  slides: [5, 6, 7, 10],
  /* سعر القطعة شهرياً بالريال. ما دام فيها null، الصفحة ما تخترع سعر:
     تعرض سعر الباقة الجاهزة إذا غطّت الاختيارات، وإلا تطلب مراجعة وعرض سعر. */
  unit: { design: null, slide: null, montage: null, motion: null, story: null, platform: null },
  extra: { copy: null, plan: null, post: null, adapt: null, report: null },
  minOrder: 0,
  vat: 0
};
