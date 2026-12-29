{
const D=window.BINTO,$=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=n=>Number(n).toLocaleString('en-US');
const wa=t=>`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`,ev=(n,o)=>window.gtag&&gtag('event',n,{page:'packages',...o});
// صيغة العدد: تصميم واحد، تصميمين، 3 تصاميم، 11 تصميم
const W={design:['تصميم','تصميمين','تصاميم'],carousel:['كاروسيل','2 كاروسيل','كاروسيل'],video:['فيديو','فيديوهين','فيديوهات'],montage:['فيديو مونتاج','فيديوهين مونتاج','فيديوهات مونتاج'],motion:['موشن','2 موشن','موشن'],shoot:['إنتاج خاص','2 إنتاج خاص','إنتاج خاص'],story:['ستوري','2 ستوري','ستوري']};
const say=(k,n)=>n===1?(k==='montage'||k==='shoot'?'1 ':'')+W[k][0]+(k==='montage'||k==='shoot'?'':' واحد'):n===2?W[k][1]:`${n} ${n<11?W[k][2]:W[k][0]}`;

// لوحة الشهر
const L={design:'تصاميم',carousel:'كاروسيل',video:'فيديو',story:'ستوري'};
const board=(el,title,d,plats,live)=>{
  const total=d.design+d.carousel+d.video+d.story,old=live&&el._d||{};el._d=d;
  el.innerHTML=`<h3>${title}<span>${total?`${total} قطعة محتوى`:''}</span></h3>`+Object.keys(L).map(k=>{
    const n=d[k],cap=k==='story'?20:12,keep=Math.min(old[k]||0,n);
    return `<div class="row"><p><b>${n}</b>${L[k]}</p><div class="tiles">${n?Array.from({length:Math.min(n,cap)},(_,i)=>`<i class="t ${k}" style="--i:${i-keep}${i<keep?';animation:none':''}"></i>`).join('')+(n>cap?`<span class="more">+${n-cap}</span>`:''):'<span class="none">ما اخترت بعد</span>'}</div></div>`}).join('')+`<div class="plats">${plats.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`};

// اختيارات الزائر: تنحفظ في المتصفح وتنتقل بين الصفحتين
const blank={step:0,biz:'',kind:'',plat:[],design:0,carousel:0,slides:5,montage:0,motion:0,shoot:0,story:0,extra:['copy','plan'],custom:[],pub:0,term:1,done:false,back:false};
let S={...blank};try{S={...S,...JSON.parse(sessionStorage.getItem('binto-pack')||'{}')}}catch{}S.slides=5;
const save=()=>{try{sessionStorage.setItem('binto-pack',JSON.stringify(S))}catch{}};
let start=()=>{},paint=()=>{};

// محرك السعر: سعر القطعة ينزل كل ما زاد العدد، والأرقام من packages-data.js
const tier=(t,n)=>t.reduce((p,x)=>n>=x[0]?x[1]:p,0);
const pieces=s=>{const u=D.unit,k=s.design+s.story;return s.motion&&u.motion==null?null:k*tier(u.piece,k)+s.carousel*u.carousel+s.montage*tier(u.video,s.montage)+s.motion*(u.motion||0)};
// عرض 3 شهور: عدد المنصات المجانية = ترتيب الباقة
const pub=n=>n?D.unit.post[0]+D.unit.post[1]*(n-1):0;
const deal=p=>`${num(p)} ريال شهرياً`;

// الأبواب (صفحة الباقات)
if($('doors')){
let cur=1;const doors=$('doors'),PN=['بدون نشر','منصة','منصتين','3 منصات'],PL=['بدون نشر','نشر على منصة','نشر على منصتين','نشر على 3 منصات'];
doors.innerHTML=D.plans.map((p,i)=>`<button class="door" type="button" role="radio" data-i="${i}">${p.pick?`<em>${p.pick}</em>`:''}<i aria-hidden="true"></i><b>${p.name}</b><strong></strong><span></span></button>`).join('');
const show=(i,user)=>{cur=i;const p=D.plans[i];
  [...doors.children].forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1});
  board($('pb'),'شكل شهرك',p,['كتابة وملف إكسل',`الكاروسيل حتى ${p.slides} شرائح`,p.motion?'فيديو حتى 30 ثانية أو موشن':'فيديو حتى 30 ثانية']);
  $('pn').textContent=p.name;$('pf').textContent=p.fit;$('ph').innerHTML=p.has.map(h=>`<li>${h}</li>`).join('');
  $('pw').lastElementChild.textContent='اطلب '+p.name;$('bn').textContent=p.name;$('bw').dataset.label=p.id;$('pw').dataset.label=p.id;paint();
  $('s1').dataset.slot=p.say;if(user){hop();place();ev('plan_view',{label:p.id})}};
paint=()=>{const p=D.plans[cur],n=S.pub,t=p.price+pub(n);
  [...doors.children].forEach((b,k)=>{b.querySelector('strong').textContent=num(D.plans[k].price);b.querySelector('span').textContent='ريال / شهر'});
  $('pub').innerHTML=PN.map((x,i)=>`<button type="button" role="radio" data-n="${i}" aria-checked="${i===n}" tabindex="${i===n?0:-1}">${x}${i?`<small><bdi dir="ltr">+${pub(i)}</bdi></small>`:''}</button>`).join('');
  $('pc').innerHTML=`<b>${num(t)} ريال شهريًا</b>`+(n?`<br>${num(p.price)} للباقة + ${pub(n)} للنشر وتقرير الأداء`:'');
  $('bp').textContent=`${num(t)} ريال / شهر${n?' مع النشر':''}`;
  $('pw').href=$('bw').href=wa(`السلام عليكم، أبغى ${p.name}${n?` مع ${PL[n].replace('نشر','النشر')}`:' بدون نشر'} (${deal(t)}).`);
  const q=S.term===3,f=cur+1;$('pbx').hidden=q;
  $('term').innerHTML=[[1,'شهري'],[3,'3 شهور <em>النشر مجانًا</em>']].map(([v,x])=>`<button type="button" role="radio" data-t="${v}" aria-checked="${S.term===v}" tabindex="${S.term===v?0:-1}">${x}</button>`).join('');
  if(q){$('pc').innerHTML=`<b>${num(p.price*3)} ريال لـ 3 شهور</b><br>النشر على ${PN[f]} مجانًا، قيمته ${num(pub(f)*3)} ريال`;$('bp').textContent=`${num(p.price*3)} ريال / 3 شهور`;
    $('pw').href=$('bw').href=wa(`السلام عليكم، أبغى ${p.name}، عرض 3 شهور مع ${PL[f].replace('نشر','النشر')} مجانًا (الإجمالي ${num(p.price*3)} ريال).`)}
  compare()};
// جدول المقارنة: العمود المختار مميّز، والضغط على اسم الباقة يختارها
const YES='<span class="yes" role="img" aria-label="موجود">✓</span>',NO='<span role="img" aria-label="غير موجود">—</span>';
const ROWS=[['التصاميم',p=>p.design],['الستوري',p=>p.story],['الكاروسيل',p=>`${p.carousel}<small>حتى ${p.slides} شرائح</small>`],['الفيديو',p=>`${p.video}<small>حتى 30 ثانية</small>`],['الكتابة وملف الإكسل',p=>YES],['النشر والجدولة',p=>`<small>إضافة من ${pub(1)}</small>`],['جولات التعديل',p=>p.rounds]];
const compare=()=>{const on=k=>k===cur?' class="on"':'';
  $('ct').innerHTML=`<caption class="vh">مقارنة الباقات الثلاث</caption><thead><tr><td></td>${D.plans.map((p,k)=>`<th scope="col"${on(k)}><button type="button" data-i="${k}" aria-pressed="${k===cur}" aria-label="اختيار ${p.name}">${p.pick?`<em>${p.pick}</em>`:''}<b>${p.name.replace('باقة ','')}</b><span>${num(p.price)}</span></button></th>`).join('')}</tr></thead><tbody>${ROWS.map(r=>`<tr><th scope="row">${r[0]}</th>${D.plans.map((p,k)=>`<td${on(k)}>${r[1](p)}</td>`).join('')}</tr>`).join('')}</tbody>`};
$('ct').onclick=e=>{const b=e.target.closest('button');if(b){show(+b.dataset.i,1);$('ct').querySelector(`[data-i="${cur}"]`).focus({preventScroll:true})}};
// شريط الطلب: يظهر بعد الوصول للباقات، ويختفي إذا كان زر طلب ثاني ظاهر
{const see=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight-20&&r.bottom>70},foot=document.querySelector('.foot');
 const bar=()=>{$('bar').classList.toggle('on',doors.getBoundingClientRect().top<innerHeight*.75&&!see($('pw'))&&!see(foot))};
 addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);addEventListener('load',bar)}
// قائمة الجوال
{const m=$('mn'),l=$('links'),set=o=>{l.classList.toggle('open',o);m.setAttribute('aria-expanded',o)};
 m.onclick=()=>set(!l.classList.contains('open'));l.onclick=()=>set(false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&l.classList.contains('open')){set(false);m.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.nav'))set(false)})}
// إضافة النشر على الباقة
const setPub=n=>{S.pub=n;save();paint();ev('publishing',{label:String(n)})};
$('pub').onclick=e=>{const b=e.target.closest('button');if(b){setPub(+b.dataset.n);$('pub').children[S.pub].focus({preventScroll:true})}};
$('pub').onkeydown=e=>{const d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();setPub((S.pub+d+4)%4);$('pub').children[S.pub].focus()}};
const setTerm=t=>{S.term=t;save();paint();$('term').querySelector(`[data-t="${t}"]`).focus({preventScroll:true});ev('term',{label:String(t)})};
$('term').onclick=e=>{const b=e.target.closest('button');if(b)setTerm(+b.dataset.t)};
$('term').onkeydown=e=>{if(/^Arrow/.test(e.key)){e.preventDefault();setTerm(S.term===3?1:3)}};
doors.onclick=e=>{const b=e.target.closest('.door');if(b)show(+b.dataset.i,1)};
doors.onkeydown=e=>{const d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();show((cur+d+D.plans.length)%D.plans.length,1);doors.children[cur].focus()}};
// التعديل على باقة جاهزة: تنتقل كمياتها إلى صفحة التصميم
$('pe').onclick=()=>{const p=D.plans[cur];Object.assign(S,{design:p.design,carousel:p.carousel,slides:p.slides,montage:p.video,motion:0,shoot:0,story:p.story,extra:[...S.extra.filter(x=>x!=='post'),...(S.pub?['post']:[])],step:0,done:false,back:false});save();ev('plan_edit',{label:p.id});location.href='build-package.html#build'};
$('vat').textContent=D.vatNote;start=()=>show(Math.max(0,D.plans.findIndex(p=>p.id===(new URLSearchParams(location.search).get('plan')||'grow'))));
}

// صمّم باقتك (الصفحة الثانية)
if($('lab')){
const X=[['copy','كتابة المحتوى والكابشن'],['plan','ملف إكسل بالمحتوى ومواعيد النشر'],['post',`النشر والجدولة وتقرير أداء <span class="tag">${D.unit.post[0]} ريال، وكل منصة إضافية ${D.unit.post[1]}</span>`]];
const C=[['photo','تصوير منتجات أو موقع'],['ads','إدارة الحملات الممولة'],['inbox','الرد على الرسائل والتعليقات'],['brand','هوية بصرية أو استراتيجية موسعة']];
const extras=s=>s.extra;
const quote=s=>{
  const n=s.plat.length,post=s.extra.includes('post'),std=s.design+s.carousel+s.montage+s.motion+s.story,custom=[...(s.shoot?[say('shoot',s.shoot)]:[]),...C.filter(c=>s.custom.includes(c[0])).map(c=>c[1])];
  if(!std)return{type:'ask',custom};
  const add=post?pub(n):0,sum=pieces(s),p=D.plans.find(p=>s.design<=p.design&&s.carousel<=p.carousel&&s.montage+s.motion<=p.video&&(!s.motion||p.motion)&&s.story<=p.story);
  if(p&&(sum==null||p.price<=sum))return{type:'plan',plan:p,price:p.price+add,add,custom};
  return sum==null?{type:'ask',std,custom}:{type:'sum',price:sum+add,add,custom}};

// رحلة بي بوت
const KINDS=['مطعم أو كافيه','متجر إلكتروني','عيادة أو مركز','شركة خدمات','نشاط آخر'],PLATS=['Instagram','TikTok','Snapchat','X','Facebook','منصة ثانية'];
const on=(k,x)=>[].concat(S[k]).map(String).includes(String(x));
const chips=(k,a)=>`<div class="chips" data-k="${k}">${a.map(x=>`<button type="button" class="chip" aria-pressed="${on(k,x)}" data-v="${x}">${/^[A-Z]/.test(x)?`<bdi dir="ltr">${x}</bdi>`:x}</button>`).join('')}</div>`;
const step=(k,t,d='')=>`<div class="step"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="cnt" data-c="${k}"><button type="button" data-d="1" aria-label="زيادة ${t}">+</button><output aria-live="polite">${S[k]}</output><button type="button" data-d="-1" aria-label="تقليل ${t}">−</button></div></div>`;
const togs=(k,a,t)=>`<div class="togs" data-k="${k}">${a.map(x=>`<button type="button" class="tog" aria-pressed="${on(k,x[0])}" data-v="${x[0]}">${x[1]}${t?'<span class="tag">بعرض سعر</span>':''}</button>`).join('')}</div>`;
const vids=()=>[['montage',S.montage],['motion',S.motion],['shoot',S.shoot]].filter(x=>x[1]).map(x=>say(...x)).join('، ');
const exn=()=>[...X.filter(x=>extras(S).includes(x[0])),...C.filter(x=>S.custom.includes(x[0]))].map(x=>x[1].replace(/ <span.*/,'')).join('، ');
const Q=[
 {n:'المشروع',q:'أهلًا! خلّنا نتعرف على مشروعك ونحدد الخدمات اللي تحتاجها.',h:'أنا بساعدك تختار وتكوّن باقتك خطوة بخطوة.',v:()=>`<label class="fld">اسم المشروع<input id="biz" maxlength="60" autocomplete="organization" value="${esc(S.biz)}"></label><p class="sub up">طبيعة النشاط</p>`+chips('kind',KINDS),a:()=>[S.biz,S.kind].filter(Boolean).join('، '),ok:()=>!S.biz?'اكتب اسم المشروع عشان نبدأ.':!S.kind&&'اختر طبيعة نشاطك.'},
 {n:'المنصات',q:()=>`حيّاك الله! وين تحب يكون حضور ${S.biz}؟`,h:'اختر منصة أو أكثر.',v:()=>chips('plat',PLATS),a:()=>S.plat.join('، '),ok:()=>!S.plat.length&&'اختر منصة وحدة على الأقل.'},
 {n:'التصاميم',one:1,q:'خلّنا نبدأ بالتصاميم، كم منشور تحتاج شهريًا؟',h:'المنشور الثابت: صورة وحدة برسالة وحدة.',v:()=>step('design','تصميم ثابت'),a:()=>S.design?say('design',S.design):'بدون تصاميم ثابتة'},
 {n:'الكاروسيل',q:'وكم كاروسيل؟',h:'منشور بأكثر من شريحة، يناسب الشرح والقوائم.',v:()=>step('carousel','كاروسيل','حتى 5 شرائح'),a:()=>S.carousel?`${say('carousel',S.carousel)}، حتى ${S.slides} شرائح`:'بدون كاروسيل'},
 {n:'الفيديو',q:'الحين نجي للفيديو! مونتاج، موشن، أو إنتاج خاص؟',h:'تقدر تجمع أكثر من نوع.',v:()=>step('montage','مونتاج','من مقاطع جاهزة عندك')+step('motion','موشن بسيط','تصاميم ونصوص متحركة')+step('shoot','فيديو إعلاني أو إنتاج خاص','<span class="tag">بعرض سعر منفصل</span>'),a:()=>vids()||'بدون فيديو'},
 {n:'الستوري',one:1,q:'اختيارات حلوة! كم ستوري بالشهر؟',h:'تصاميم ستوري جاهزة للنشر.',v:()=>step('story','ستوري'),a:()=>S.story?say('story',S.story):'بدون ستوري'},
 {n:'الإضافات',q:'وش تحب نضيف لك؟',h:'الكتابة وملف الإكسل داخلين في السعر، والنشر اختياري.',v:()=>togs('extra',X)+'<p class="sub">خدمات خاصة</p>'+togs('custom',C,1),a:()=>exn()||'بدون إضافات'},
 {n:'المراجعة',q:'خلّني أراجع اختياراتك قبل ما نعتمدها.',h:'اضغط «تعديل» على أي سطر تبي تغيّره.',v:()=>`<ul class="rev">${Q.slice(0,-1).map((x,i)=>`<li><b>${x.n}</b><span>${esc(x.a())}</span><button type="button" data-go="${i}" aria-label="تعديل ${x.n}">تعديل</button></li>`).join('')}</ul>`,ok:()=>!(S.design+S.carousel+S.montage+S.motion+S.shoot+S.story+S.custom.length)&&'الباقة فاضية! أضف تصميم أو فيديو أو ستوري.'||(S.design+S.story&&!(S.carousel+S.montage+S.motion+S.shoot)&&S.design+S.story<D.minPieces)&&`أقل طلب ${D.minPieces} تصاميم أو ستوري.`}];
const END=Q.length-1;
const side=()=>board($('sb'),'باقتك إلى الآن',{design:S.design,carousel:S.carousel,video:S.montage+S.motion+S.shoot,story:S.story},S.plat.length?S.plat:['المنصات ما تحددت'],1);
const lim=()=>document.querySelectorAll('[data-c]').forEach(c=>{const k=c.dataset.c;c.querySelector('output').textContent=S[k];c.children[0].disabled=S[k]>=D.max[k];c.children[2].disabled=S[k]<=0});
const focusTo=(box,h)=>{h.focus({preventScroll:true});const t=box.getBoundingClientRect().top;if(t<60||t>innerHeight*.45)scrollTo({top:scrollY+t-92,behavior:calm?'auto':'smooth'})};
const draw=move=>{const q=Q[S.step];$('lab').hidden=S.done;$('res').hidden=!S.done;
  if(S.done){result();if(move)focusTo($('res'),$('rn'));place();return}
  $('pt').textContent=`${S.step+1} من ${Q.length}`;$('pi').style.scale=`${(S.step+1)/Q.length} 1`;
  const last=S.step?Q[S.step-1].a():'';$('me').hidden=!last||S.step===END;$('me').textContent=last;
  $('q').textContent=typeof q.q==='function'?q.q():q.q;$('qh').textContent=q.h;
  const o=$('opts');o.className='opts'+(q.one?' one':'');o.innerHTML=q.v();[...o.children].forEach((c,i)=>{c.classList.add('in');c.style.animationDelay=i*60+'ms'});
  $('err').textContent='';$('back').style.visibility=S.step?'':'hidden';$('next').textContent=S.step===END?'اعرض باقتي':S.back?'رجوع للمراجعة':'التالي';
  side();lim();if(move)focusTo($('lab'),$('q'));place()};
const go=n=>{S.step=n;save();draw(1);hop()};
$('next').onclick=()=>{const bad=Q[S.step].ok&&Q[S.step].ok();if(bad){$('err').textContent=bad;return}
  if(S.step===0)ev('pack_start',{label:S.kind});
  if(S.step===END){S.done=true;S.back=false;save();draw(1);hop();ev('pack_complete',{label:quote(S).type});return}
  if(S.back){S.back=false;go(END)}else go(S.step+1)};
$('back').onclick=()=>{S.back=false;go(S.step-1)};
$('opts').oninput=e=>{if(e.target.id==='biz'){S.biz=e.target.value.trim();$('err').textContent='';save()}};
$('opts').onkeydown=e=>{if(e.target.id==='biz'&&e.key==='Enter'&&!e.isComposing)$('next').click()};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('err').textContent='';
  if(b.dataset.go){S.back=true;go(+b.dataset.go);return}
  if(b.dataset.d){const k=b.parentNode.dataset.c,d=+b.dataset.d;S[k]=Math.max(0,Math.min(D.max[k],S[k]+d));lim();if(d>0)hop()}
  else{const g=b.closest('[data-k]'),k=g.dataset.k,v=k==='slides'?+b.dataset.v:b.dataset.v;
    S[k]=!Array.isArray(S[k])?v:S[k].includes(v)?S[k].filter(x=>x!==v):[...S[k],v];
    [...g.children].forEach(c=>c.setAttribute('aria-pressed',on(k,c.dataset.v)))}
  side();save()};
$('edit').onclick=()=>{S.done=false;go(END)};

// النتيجة والإرسال
const rows=()=>[['المنصات',S.plat.join('، ')],['التصاميم',S.design&&say('design',S.design)],['الكاروسيل',S.carousel&&Q[3].a()],['الفيديو',vids()],['الستوري',S.story&&say('story',S.story)],['الإضافات',exn()]].filter(r=>r[1]);
const title=r=>r.type==='plan'?r.plan.name:r.type==='sum'?'باقة على مقاسك':r.std?'باقة خاصة':'باقة خاصة';
const result=()=>{const r=quote(S),nt=$('note');if(nt.value!==(S.note||''))nt.value=S.note||'';$('rs').textContent=`جمعت لك الخدمات والكميات والمنصات اللي اخترتها، مع تفاصيل الباقة${r.price?' والسعر النهائي':''}.`;
  const p=$('rp');p.className='pr'+(r.price?'':' q');p.innerHTML=r.price?`<small>${title(r)}</small>${num(r.price)}<small>ريال / شهر</small>`:`<small>${title(r)}</small>سعرها يوصلك بعد المراجعة`;
  let t;
  if(r.type==='plan'){const q=r.plan,more=[['design',q.design-S.design],['carousel',q.carousel-S.carousel],['video',q.video-S.montage-S.motion],['story',q.story-S.story]].filter(x=>x[1]>0).map(x=>say(...x));
    t=`${q.name} تغطي اختياراتك`+(more.length?`، وتزيدك: ${more.join('، ')}.`:' بالضبط.')+' '+D.vatNote}
  else if(r.type==='sum')t='السعر حسب اختياراتك، ويشمل الكتابة وجولة تعديل واحدة. '+D.vatNote;
  else t=r.std?'اختياراتك فيها موشن بعدد خارج الباقات الجاهزة، نراجعها ونرسل لك سعر واضح.':'هذي الخدمات تختلف تكلفتها حسب المتطلبات، نراجعها ونرسل لك السعر.';
  if(r.price&&r.add)t+=` السعر شامل النشر وتقرير الأداء: ${r.add} ريال.`;
  if(r.price&&r.custom.length)t+=` وهذي لها عرض سعر منفصل: ${r.custom.join('، ')}.`;
  $('rw').textContent=t;$('rl').innerHTML=rows().map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('');
  $('send').dataset.label=title(r);$('send').href=wa(['السلام عليكم، صمّمت باقة وأبغى أطلبها.','',`المشروع: ${S.biz} (${S.kind})`,...rows().map(x=>`${x[0]}: ${x[1]}`),'',`الباقة: ${title(r)}`,r.price?`السعر المعروض: ${deal(r.price)} (سعر نهائي)`:'السعر: يحتاج عرض سعر',...(r.price&&r.custom.length?[`بعرض سعر منفصل: ${r.custom.join('، ')}`]:[]),...(S.note&&S.note.trim()?['',`استفساري: ${S.note.trim()}`]:[])].join('\n'))};
$('note').oninput=e=>{S.note=e.target.value;save();result()};

paint=()=>{if(S.done)result()};start=()=>draw();
}

// بي بوت ينتقل بين أماكنه
const bot=$('bot'),slots=[...document.querySelectorAll('[data-slot]')];let at,tk;
const hop=()=>{const b=bot.querySelector('img');if(calm)return;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')};
const place=()=>{let s=slots[0];for(const x of slots)if(x.offsetParent&&x.getBoundingClientRect().top<innerHeight*.72)s=x;
  const r=s.getBoundingClientRect();bot.style.width=r.width+'px';bot.style.transform=`translate(${r.left}px,${r.top+scrollY}px)`;const y=$('say');y.textContent=s.dataset.slot;
  const c=r.left+r.width/2,h=y.offsetWidth/2+8;y.style.left=`calc(50% + ${Math.max(h,Math.min(document.documentElement.clientWidth-h,c))-c}px)`;
  if(at!==s){if(at&&calm)bot.animate([{opacity:0},{opacity:1}],450);at=s}};
addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(()=>{tk=0;place()})},{passive:true});addEventListener('resize',place);new ResizeObserver(place).observe(document.querySelector('main'));

document.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa));
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="wa.me"]');if(a)ev('whatsapp_click',{where:a.dataset.where,label:a.dataset.label||''})});
start();bot.hidden=false;place();
}
