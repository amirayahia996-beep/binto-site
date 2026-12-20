{
const D=window.BINTO,$=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=n=>Number(n).toLocaleString('en-US');
const PAGE=document.getElementById('lab')?'en-build':'en-packages',KEY='binto-pack-en';
const wa=t=>`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`,ev=(n,o)=>window.gtag&&gtag('event',n,{page:PAGE,...o});
// Counts: 1 design, 2 designs
const W={design:['design','designs'],carousel:['carousel','carousels'],video:['video','videos'],montage:['edited video','edited videos'],motion:['motion video','motion videos'],shoot:['custom production','custom productions'],story:['story','stories']};
const say=(k,n)=>`${n} ${W[k][n===1?0:1]}`;

// Month board
const L={design:'Designs',carousel:'Carousels',video:'Videos',story:'Stories'};
const board=(el,title,d,plats,live)=>{
  const total=d.design+d.carousel+d.video+d.story,old=live&&el._d||{};el._d=d;
  el.innerHTML=`<h3>${title}<span>${total?`${total} pieces of content`:''}</span></h3>`+Object.keys(L).map(k=>{
    const n=d[k],cap=k==='story'?20:12,keep=Math.min(old[k]||0,n);
    return `<div class="row"><p><b>${n}</b>${L[k]}</p><div class="tiles">${n?Array.from({length:Math.min(n,cap)},(_,i)=>`<i class="t ${k}" style="--i:${i-keep}${i<keep?';animation:none':''}"></i>`).join('')+(n>cap?`<span class="more">+${n-cap}</span>`:''):'<span class="none">None yet</span>'}</div></div>`}).join('')+`<div class="plats">${plats.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`};

// Visitor choices: kept in this browser tab and shared by the two English pages
const blank={step:0,biz:'',kind:'',plat:[],design:0,carousel:0,slides:5,montage:0,motion:0,shoot:0,story:0,extra:['copy','plan','post','report'],custom:[],term:1,done:false,back:false};
let S={...blank};try{S={...S,...JSON.parse(sessionStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let start=()=>{},paint=()=>{};

// Term and discounts
const M=D.term.months,pct=x=>Math.round(x*100)+'%';
const three=p=>{const base=p*M,total=Math.round(base*(1-D.term.off));return{base,total,month:Math.round(total/M),save:base-total}},early=p=>Math.round(p*(1-D.early.off));
const segs=document.querySelectorAll('[data-term]');
segs.forEach(g=>{g.innerHTML=`<button type="button" role="radio" data-t="1">Monthly</button><button type="button" role="radio" data-t="${M}">${M} months <em>Save ${pct(D.term.off)}</em></button>`;
  g.onclick=e=>{const b=e.target.closest('button');if(b)setTerm(+b.dataset.t)};
  g.onkeydown=e=>{if(/^Arrow/.test(e.key)){e.preventDefault();setTerm(S.term===1?M:1);g.children[S.term===1?0:1].focus()}}});
const marks=()=>segs.forEach(g=>[...g.children].forEach(b=>{const on=+b.dataset.t===S.term;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}));
const setTerm=t=>{S.term=t;save();marks();paint();ev('term',{label:t})};
const deal=p=>S.term===1?`SAR ${num(p)} per month`:`${M} months with ${pct(D.term.off)} off, SAR ${num(three(p).total)} in total`;

// Plan picker (packages page)
if($('doors')){
let cur=1;const doors=$('doors'),PL=['1 platform','2 platforms','3 platforms'];
doors.innerHTML=D.plans.map((p,i)=>`<button class="door" type="button" role="radio" data-i="${i}">${p.pick?`<em>${p.pick}</em>`:''}<i aria-hidden="true"></i><b>${p.name}</b><strong></strong><span></span></button>`).join('');
$('pick').innerHTML=D.plans.map((p,i)=>`<button type="button" data-i="${i}" aria-label="${p.name}">${p.name.replace(' Plan','')}</button>`).join('');
$('pick').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,1)};
const show=(i,user)=>{cur=i;const p=D.plans[i];
  [...doors.children].forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1});
  board($('pb'),'Your month',p,[PL[p.platforms-1],`Carousels up to ${p.slides} slides`,p.motion?'Short video or motion':'Short video']);
  $('pn').textContent=p.name;$('pf').textContent=p.fit;$('ph').innerHTML=p.has.map(h=>`<li>${h}</li>`).join('');
  $('pw').lastElementChild.textContent='Order the '+p.name;$('bn').textContent=p.name;$('bw').dataset.label=p.id;$('pw').dataset.label=$('q3w').dataset.label=p.id;paint();
  $('s1').dataset.slot=p.say;if(user){hop();place();ev('plan_view',{label:p.id})}};
paint=()=>{const p=D.plans[cur],t=three(p.price),q=S.term!==1;
  [...doors.children].forEach((b,k)=>{const x=D.plans[k].price,y=three(x);b.querySelector('strong').textContent=num(q?y.month:x);b.querySelector('span').innerHTML='SAR / month'+(q?`<br>${num(y.total)} in total`:'')});
  $('pc').innerHTML=q?`<b>SAR ${num(t.total)}</b> for 3 months instead of <s>${num(t.base)}</s>`:`<b>SAR ${num(p.price)} per month</b>`;
  $('bp').textContent=q?`SAR ${num(t.total)} / ${M} months`:`SAR ${num(p.price)} / month`;
  $('pw').href=$('bw').href=wa(`Hello, I'd like the ${p.name} (${deal(p.price)}).`);
  [...$('pick').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));
  $('mon').innerHTML=Array.from({length:M},(_,i)=>`<div style="--i:${i}"><span>Month ${i+1}</span><b>${num(t.month)}</b></div>`).join('')+`<p><s>${num(t.base)}</s><b>SAR ${num(t.total)}</b><span>You save SAR ${num(t.save)}</span></p>`;
  $('q3w').href=wa(`Hello, I'd like to subscribe to the ${p.name} for ${M} months with ${pct(D.term.off)} off (SAR ${num(t.total)} in total).`);
  $('ep').hidden=!D.early.off;$('ep').innerHTML=`<h3>Prefer to pay monthly?</h3><p class="eo">Pay early and save ${pct(D.early.off)}</p><p class="ec"><span>${p.name}</span><b>SAR ${num(early(p.price))}</b><s>${num(p.price)}</s></p><ul><li>Pay at least ${D.early.days} days before your month starts.</li><li>The discount applies to one month.</li><li>It can't be combined with the 3-month discount.</li></ul>`;
  compare(q)};
// Comparison table: the chosen column is highlighted; clicking a plan name selects it
const YES='<span class="yes" role="img" aria-label="Included">✓</span>',NO='<span role="img" aria-label="Not included">—</span>';
const ROWS=[['Designs',p=>p.design],['Carousels',p=>`${p.carousel}<small>up to ${p.slides} slides</small>`],['Videos',p=>`${p.video}<small>${p.motion?'or motion':'short'}</small>`],['Stories',p=>p.story],['Platforms',p=>p.platforms],['Publishing and scheduling',p=>p.post?YES:NO],['Adapted for each platform',p=>p.platforms>1?YES:NO],['Content plan',p=>p.planning],['Report',p=>p.report||NO]];
const compare=q=>{const on=k=>k===cur?' class="on"':'';
  $('ct').innerHTML=`<caption class="vh">Comparison of the three plans</caption><thead><tr><td></td>${D.plans.map((p,k)=>`<th scope="col"${on(k)}><button type="button" data-i="${k}" aria-pressed="${k===cur}" aria-label="Choose the ${p.name}">${p.pick?`<em>${p.pick}</em>`:''}<b>${p.name.replace(' Plan','')}</b><span>${num(q?three(p.price).month:p.price)}</span></button></th>`).join('')}</tr></thead><tbody>${ROWS.map(r=>`<tr><th scope="row">${r[0]}</th>${D.plans.map((p,k)=>`<td${on(k)}>${r[1](p)}</td>`).join('')}</tr>`).join('')}</tbody>`};
$('ct').onclick=e=>{const b=e.target.closest('button');if(b){show(+b.dataset.i,1);$('ct').querySelector(`[data-i="${cur}"]`).focus({preventScroll:true})}};
// Order bar: appears after the plans, hides while another order button is visible
{const see=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight-20&&r.bottom>70},foot=document.querySelector('.foot');
 const bar=()=>{$('bar').classList.toggle('on',doors.getBoundingClientRect().top<innerHeight*.75&&!see($('pw'))&&!see($('q3w'))&&!see(foot))};
 addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);addEventListener('load',bar)}
// Mobile menu
{const m=$('mn'),l=$('links'),set=o=>{l.classList.toggle('open',o);m.setAttribute('aria-expanded',o)};
 m.onclick=()=>set(!l.classList.contains('open'));l.onclick=()=>set(false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&l.classList.contains('open')){set(false);m.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.nav'))set(false)})}
doors.onclick=e=>{const b=e.target.closest('.door');if(b)show(+b.dataset.i,1)};
doors.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();show((cur+d+D.plans.length)%D.plans.length,1);doors.children[cur].focus()}};
// Editing a ready plan: its quantities move to the builder
$('pe').onclick=()=>{const p=D.plans[cur];Object.assign(S,{design:p.design,carousel:p.carousel,slides:p.slides,montage:p.video,motion:0,shoot:0,story:p.story,extra:[...S.extra.filter(x=>x!=='post'&&x!=='report'),...(p.post?['post']:[]),...(p.report?['report']:[])],step:0,done:false,back:false});save();ev('plan_edit',{label:p.id});location.href='/en/build-package#build'};
$('vat').textContent=D.vatNote;start=()=>show(1);
}

// Build your plan (second page)
if($('lab')){
// Price engine: separate from the interface, reads packages-data.js
const X=[['copy','Content and caption writing'],['plan','Monthly content plan'],['post','Publishing and scheduling'],['adapt','Content adapted for each platform'],['report','Performance report']];
const C=[['photo','Product or location photography'],['ads','Paid campaign management'],['inbox','Replying to messages and comments'],['brand','Visual identity or extended strategy']];
const extras=s=>s.extra.filter(x=>x!=='adapt'||s.plat.length>1);
const quote=s=>{
  const n=s.plat.length,std=s.design+s.carousel+s.montage+s.motion+s.story,u=D.unit,custom=[...(s.shoot?[say('shoot',s.shoot)]:[]),...C.filter(c=>s.custom.includes(c[0])).map(c=>c[1])];
  if(!std)return{type:'ask',custom};
  const need=[[s.design,u.design],[s.carousel*s.slides,u.slide],[s.montage,u.montage],[s.motion,u.motion],[s.story,u.story],[Math.max(0,n-1),u.platform],...extras(s).map(x=>[1,D.extra[x]])].filter(x=>x[0]);
  if(need.every(x=>x[1]!=null)){const net=Math.max(D.minOrder,need.reduce((a,x)=>a+x[0]*x[1],0)),vat=Math.round(net*D.vat);return{type:'sum',price:net+vat,vat,custom}}
  const p=D.plans.find(p=>s.design<=p.design&&s.carousel<=p.carousel&&(!s.carousel||s.slides<=p.slides)&&s.montage+s.motion<=p.video&&(!s.motion||p.motion)&&s.story<=p.story&&n<=p.platforms&&(p.post||!s.extra.includes('post'))&&(p.report||!s.extra.includes('report')));
  return p?{type:'plan',plan:p,price:p.price,custom}:{type:'ask',std,custom}};

// Step-by-step builder
const KINDS=['Restaurant or café','Online store','Clinic or centre','Service company','Something else'],PLATS=['Instagram','TikTok','Snapchat','X','Facebook','Another platform'];
const on=(k,x)=>[].concat(S[k]).map(String).includes(String(x));
const chips=(k,a)=>`<div class="chips" data-k="${k}">${a.map(x=>`<button type="button" class="chip" aria-pressed="${on(k,x)}" data-v="${x}">${x}</button>`).join('')}</div>`;
const step=(k,t,d='')=>`<div class="step"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><div class="cnt" data-c="${k}"><button type="button" data-d="1" aria-label="Add ${t}">+</button><output aria-live="polite">${S[k]}</output><button type="button" data-d="-1" aria-label="Remove ${t}">−</button></div></div>`;
const togs=(k,a,t)=>`<div class="togs" data-k="${k}">${a.map(x=>`<button type="button" class="tog" aria-pressed="${on(k,x[0])}" data-v="${x[0]}">${x[1]}${t?'<span class="tag">Quoted separately</span>':''}</button>`).join('')}</div>`;
const vids=()=>[['montage',S.montage],['motion',S.motion],['shoot',S.shoot]].filter(x=>x[1]).map(x=>say(...x)).join(', ');
const exn=()=>[...X.filter(x=>extras(S).includes(x[0])),...C.filter(x=>S.custom.includes(x[0]))].map(x=>x[1]).join(', ');
const Q=[
 {n:'Business',q:'Hi! Let’s get to know your business and the services you need.',h:'I’ll help you build your plan step by step.',v:()=>`<label class="fld">Business name<input id="biz" maxlength="60" autocomplete="organization" value="${esc(S.biz)}"></label><p class="sub up">Type of business</p>`+chips('kind',KINDS),a:()=>[S.biz,S.kind].filter(Boolean).join(', '),ok:()=>!S.biz?'Type your business name to start.':!S.kind&&'Choose your type of business.'},
 {n:'Platforms',q:()=>`Welcome! Where should ${S.biz} show up?`,h:'Choose one platform or more.',v:()=>chips('plat',PLATS),a:()=>S.plat.join(', '),ok:()=>!S.plat.length&&'Choose at least one platform.'},
 {n:'Designs',one:1,q:'Let’s start with designs. How many posts do you need a month?',h:'A single post: one image, one message.',v:()=>step('design','Single design'),a:()=>S.design?say('design',S.design):'No single designs'},
 {n:'Carousels',q:'And how many carousels?',h:'A post with several slides, good for explaining and listing.',v:()=>step('carousel','Carousel')+'<p class="sub">Maximum slides per carousel</p>'+chips('slides',D.slides),a:()=>S.carousel?`${say('carousel',S.carousel)}, up to ${S.slides} slides`:'No carousels'},
 {n:'Videos',q:'Now for video! Editing, motion, or custom production?',h:'You can combine more than one type.',v:()=>step('montage','Editing','From clips you already have')+step('motion','Simple motion','Animated designs and text')+step('shoot','Ad video or custom production','<span class="tag">Quoted separately</span>'),a:()=>vids()||'No video'},
 {n:'Stories',one:1,q:'Great choices! How many stories a month?',h:'Story designs ready to publish.',v:()=>step('story','Story'),a:()=>S.story?say('story',S.story):'No stories'},
 {n:'Extras',q:'What would you like to add?',h:'The essentials are already selected. Add or remove as you like.',v:()=>togs('extra',X.filter(x=>x[0]!=='adapt'||S.plat.length>1))+'<p class="sub">Special services</p>'+togs('custom',C,1),a:()=>exn()||'No extras'},
 {n:'Review',q:'Let me review your choices before we confirm them.',h:'Press “Edit” on any line you want to change.',v:()=>`<ul class="rev">${Q.slice(0,-1).map((x,i)=>`<li><b>${x.n}</b><span>${esc(x.a())}</span><button type="button" data-go="${i}" aria-label="Edit ${x.n}">Edit</button></li>`).join('')}</ul>`,ok:()=>!(S.design+S.carousel+S.montage+S.motion+S.shoot+S.story+S.custom.length)&&'Your plan is empty! Add a design, a video or a story.'}];
const END=Q.length-1;
const side=()=>board($('sb'),'Your plan so far',{design:S.design,carousel:S.carousel,video:S.montage+S.motion+S.shoot,story:S.story},S.plat.length?S.plat:['No platforms yet'],1);
const lim=()=>document.querySelectorAll('[data-c]').forEach(c=>{const k=c.dataset.c;c.querySelector('output').textContent=S[k];c.children[0].disabled=S[k]>=D.max[k];c.children[2].disabled=S[k]<=0});
const focusTo=(box,h)=>{h.focus({preventScroll:true});const t=box.getBoundingClientRect().top;if(t<60||t>innerHeight*.45)scrollTo({top:scrollY+t-92,behavior:calm?'auto':'smooth'})};
const draw=move=>{const q=Q[S.step];$('lab').hidden=S.done;$('res').hidden=!S.done;
  if(S.done){result();if(move)focusTo($('res'),$('rn'));place();return}
  $('pt').textContent=`${S.step+1} of ${Q.length}`;$('pi').style.scale=`${(S.step+1)/Q.length} 1`;
  const last=S.step?Q[S.step-1].a():'';$('me').hidden=!last||S.step===END;$('me').textContent=last;
  $('q').textContent=typeof q.q==='function'?q.q():q.q;$('qh').textContent=q.h;
  const o=$('opts');o.className='opts'+(q.one?' one':'');o.innerHTML=q.v();[...o.children].forEach((c,i)=>{c.classList.add('in');c.style.animationDelay=i*60+'ms'});
  $('err').textContent='';$('back').style.visibility=S.step?'':'hidden';$('next').textContent=S.step===END?'Show my plan':S.back?'Back to review':'Next';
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
    if(k==='plat'&&S.plat.length===2&&!S.extra.includes('adapt'))S.extra=[...S.extra,'adapt'];
    [...g.children].forEach(c=>c.setAttribute('aria-pressed',on(k,c.dataset.v)))}
  side();save()};
$('edit').onclick=()=>{S.done=false;go(END)};

// Result and sending
const rows=()=>[['Platforms',S.plat.join(', ')],['Designs',S.design&&say('design',S.design)],['Carousels',S.carousel&&Q[3].a()],['Videos',vids()],['Stories',S.story&&say('story',S.story)],['Extras',exn()]].filter(r=>r[1]);
const title=r=>r.type==='plan'?r.plan.name:r.type==='sum'?'Your tailored plan':r.std?'Premium Plus Plan':'Custom plan';
const result=()=>{const r=quote(S),nt=$('note');if(nt.value!==(S.note||''))nt.value=S.note||'';$('rs').textContent=`Here are the services, quantities and platforms you chose, with the plan details${r.price?' and the final price':''}.`;
  const p=$('rp');p.className='pr'+(r.price?'':' q');segs.forEach(g=>g.hidden=!r.price);const t3=r.price&&three(r.price),q3=S.term!==1;p.innerHTML=r.price?`<small>${title(r)}</small>${num(q3?t3.month:r.price)}<small>SAR / month${q3?`, ${num(t3.total)} in total instead of <s>${num(t3.base)}</s>`:''}</small>`:`<small>${title(r)}</small>We’ll send the price after review`;
  let t;
  if(r.type==='plan'){const q=r.plan,more=[['design',q.design-S.design],['carousel',q.carousel-S.carousel],['video',q.video-S.montage-S.motion],['story',q.story-S.story]].filter(x=>x[1]>0).map(x=>say(...x));
    t=`The ${q.name} covers your choices`+(more.length?`, and adds: ${more.join(', ')}.`:' exactly.')+' '+D.vatNote}
  else if(r.type==='sum')t=r.vat?`Includes VAT of SAR ${num(r.vat)}.`:D.vatNote;
  else t=r.std?'Your choices go beyond our ready plans. We’ll review them and send you a clear price.':'The cost of these services depends on your needs. We’ll review them and send you the price.';
  if(r.price&&r.custom.length)t+=` Quoted separately: ${r.custom.join(', ')}.`;
  $('rw').textContent=t;$('rl').innerHTML=rows().map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('');
  $('send').dataset.label=title(r);$('send').href=wa(['Hello, I built a plan and would like to order it.','',`Business: ${S.biz} (${S.kind})`,...rows().map(x=>`${x[0]}: ${x[1]}`),'',`Plan: ${title(r)}`,r.price?`Price shown: ${deal(r.price)}${r.vat?'':' (excluding VAT)'}`:'Price: needs a quote',...(r.price&&r.custom.length?[`Quoted separately: ${r.custom.join(', ')}`]:[]),...(S.note&&S.note.trim()?['',`My question: ${S.note.trim()}`]:[])].join('\n'))};
$('note').oninput=e=>{S.note=e.target.value;save();result()};

paint=()=>{if(S.done)result()};start=()=>draw();
}

// The robot moves between its spots
const bot=$('bot'),slots=[...document.querySelectorAll('[data-slot]')];let at,tk;
const hop=()=>{const b=bot.querySelector('img');if(calm)return;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')};
const place=()=>{let s=slots[0];for(const x of slots)if(x.offsetParent&&x.getBoundingClientRect().top<innerHeight*.72)s=x;
  const r=s.getBoundingClientRect();bot.style.width=r.width+'px';bot.style.transform=`translate(${r.left}px,${r.top+scrollY}px)`;const y=$('say');y.textContent=s.dataset.slot;
  const c=r.left+r.width/2,h=y.offsetWidth/2+8;y.style.left=`calc(50% + ${Math.max(h,Math.min(document.documentElement.clientWidth-h,c))-c}px)`;
  if(at!==s){if(at&&calm)bot.animate([{opacity:0},{opacity:1}],450);at=s}};
addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(()=>{tk=0;place()})},{passive:true});addEventListener('resize',place);new ResizeObserver(place).observe(document.querySelector('main'));

marks();document.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa));
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="wa.me"]');if(a)ev('whatsapp_click',{where:a.dataset.where,label:a.dataset.label||''})});
start();bot.hidden=false;place();
}
