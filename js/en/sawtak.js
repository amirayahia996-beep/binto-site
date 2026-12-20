{
/* Sawtak page (English): prices and quantities match js/sawtak.js. Change both together. */
const WA='966534189330',M=3,OFF=.15;
const PLANS=[
 {id:'presence',name:'Presence',price:1300,text:4,design:3,carousel:1,slides:5,sess:1,mins:30,plan:'Simple',sched:'Optional',report:'',say:'A steady start!',fit:'For leaders who want a steady professional start.',has:['Regular questions by voice or in writing','A simple content plan','Writing and reviewing your posts','Your digital professional identity and LinkedIn banner']},
 {id:'influence',name:'Influence',price:1900,text:5,design:5,carousel:2,slides:6,sess:1,mins:45,plan:'Monthly',sched:'Optional',report:'',say:'Your voice is clearer!',fit:'For a consistent presence and varied content.',has:['Regular questions and a longer conversation','A monthly content plan','Writing and reviewing your posts','Your digital professional identity and LinkedIn banner','Optional scheduling']},
 {id:'leadership',name:'Thought Leadership',price:2700,text:7,design:6,carousel:3,slides:6,sess:2,mins:45,plan:'Monthly',sched:'By agreement',report:'Brief',say:'Everyone hears you!',fit:'For leaders and business owners with an active presence.',has:['Tailored idea discovery and two conversations','A monthly content plan','Writing and reviewing your posts','Your digital professional identity and LinkedIn banner','Scheduling by agreement','A brief performance report with recommendations']}];
const TOPICS=[
 {t:'Leadership',q:'What decision changed the way your team works?',a:'I used to sit in every meeting. When I stopped, the team started deciding faster.',ar:['كنت أحضر كل اجتماع في الإدارة.','ظننت أن وجودي يسرّع القرار، ثم اكتشفت أن الجميع كان ينتظر رأيي.','انسحبت من نصف الاجتماعات، فصار الفريق يقرر.'],en:['I used to attend every meeting.','I thought my presence sped up decisions. Then I realised everyone was waiting for my opinion.','I stepped out of half of them, and the team started deciding.']},
 {t:'Experience',q:'A project that stumbled: what did you learn from it?',a:'We were two months late because nobody asked the client what they meant by “ready”.',ar:['تأخر المشروع شهرين بسبب كلمة واحدة: «جاهز».','نحن قصدنا اكتمال التنفيذ، والعميل قصد بدء التشغيل.','من يومها نكتب معنى «جاهز» قبل أن نكتب الجدول.'],en:['One word delayed our project by two months: “ready”.','We meant the build was done. The client meant it was up and running.','Now we define “ready” before we write the schedule.']},
 {t:'Your industry',q:'What has changed in your field that few people have noticed?',a:'Clients now reach us after they’ve already compared five companies.',ar:['لم يعد العميل يسألنا: ماذا تقدمون؟','يصل إلينا وقد قارن بين خمس شركات.','دور المبيعات اليوم أن يساعده على الاختيار، لا أن يعرّفه بالخدمة.'],en:['Clients no longer ask us, “What do you offer?”','They arrive having compared five companies.','Today, the job of sales is to help them choose, not to introduce the service.']},
 {t:'Work stories',q:'A behind-the-scenes moment at work you’ll never forget?',a:'The night before delivery, the youngest person on the team found the mistake.',ar:['قبل التسليم بليلة، راجعنا الملف أربع مرات.','الخطأ وجده أصغر عضو في الفريق، لأنه سأل السؤال الذي خجلنا منه.','من وقتها، يبدأ الأحدث بالكلام في كل مراجعة.'],en:['The night before delivery, we checked the file four times.','Our most junior teammate found the mistake by asking the question we were too shy to ask.','Since then, the newest person speaks first in every review.']},
 {t:'Career lessons',q:'What advice do you wish you had heard when you started?',a:'Don’t say yes in the same meeting.',ar:['نصيحة تعلمتها متأخرًا: لا توافق في الاجتماع نفسه.','«أعود إليك غدًا» جملة قصيرة.','لكنها وفرت عليّ التزامات لم أكن قادرًا عليها.'],en:['A lesson I learned late: never say yes in the same meeting.','“I’ll get back to you tomorrow” is a short sentence.','It saved me from commitments I could not keep.']},
 {t:'Your point of view',q:'A popular opinion in your field that you disagree with?',a:'Not every great employee should become a manager.',ar:['ليس كل موظف متميز مشروع مدير.','بعضهم يريد أن يتعمق في تخصصه، ونحن نكافئه بإبعاده عنه.','قبل الترقية، اسأله: ماذا تريد؟'],en:['Not every great employee wants to be a manager.','Some want to go deeper in their craft, and we reward them by taking them away from it.','Before you promote them, ask what they want.']}];
const PALS=[['Formal','#0B3D3F','#C8A24A','#F6F2ED'],['Warm','#7A3F35','#E9A27E','#FBEFE6'],['Analytical','#23306B','#7FA0F5','#EDF1FD'],['Bold','#2A2230','#E5566B','#FBEDEF']];

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,num=n=>n.toLocaleString('en-US');
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,ev=(n,o)=>window.gtag&&gtag('event',n,{page:'en-sawtak',...o});
const arrows=(el,n,get,go)=>el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const k=(get()+d+n)%n;go(k);el.children[k].focus()});
const pickOne=(el,k)=>[...el.children].forEach((b,i)=>{b.setAttribute('aria-checked',i===k);b.tabIndex=i===k?0:-1});

// Hero sound wave: rises near the pointer or finger
{const w=$('wv'),N=61;let x=.5,amp=.35,goal=.35,on=true;w.innerHTML='<i></i>'.repeat(N);const B=[...w.children];
 const draw=t=>{amp+=(goal-amp)*.06;B.forEach((b,i)=>{const p=i/(N-1),near=Math.exp(-((p-x)**2)/.02),env=Math.sin(p*Math.PI),h=.08+env*(.28+.3*Math.abs(Math.sin(i*.9+t/420)*Math.cos(i*.37-t/610)))*(amp+.5)+near*amp*.5*env;b.style.scale=`1 ${Math.min(1,h).toFixed(3)}`})};
 const loop=t=>{if(!on)return;draw(t);requestAnimationFrame(loop)};
 document.querySelector('.hero').addEventListener('pointermove',e=>{const r=w.getBoundingClientRect();x=(e.clientX-r.left)/r.width;goal=1;clearTimeout(w.t);w.t=setTimeout(()=>goal=.35,700)});
 if(calm)draw(900);else new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(loop)}else on=v}).observe(w),requestAnimationFrame(loop)}

// Your words become a post
let topic=0,lang='en',run=0;
{const tps=$('tps'),wait=ms=>new Promise(r=>setTimeout(r,ms));
 tps.innerHTML=TOPICS.map((x,i)=>`<button type="button" role="radio" data-i="${i}">${x.t}</button>`).join('');
 $('vb').innerHTML=Array.from({length:28},(_,i)=>`<i style="--h:${(25+75*Math.abs(Math.sin(i*1.7)*Math.cos(i*.6))).toFixed(0)}%;--i:${i}"></i>`).join('');
 const write=async(id,quick)=>{const p=$('tp'),L=TOPICS[topic][lang];p.lang=lang;p.dir=lang==='ar'?'rtl':'ltr';
  // Full text from the start for screen readers and a steady height; words appear gradually
  let n=0;p.innerHTML=L.map(l=>`<p>${l.split(' ').map(w=>`<span style="--w:${n++}">${w}</span>`).join(' ')}</p>`).join('');p.classList.toggle('quick',!!quick);p.classList.remove('play');void p.offsetWidth;p.classList.add('play')};
 const play=async()=>{const id=++run,x=TOPICS[topic],v=$('vn'),a=$('ta'),p=$('tp');$('tq').textContent=x.q;a.textContent=`“${x.a}”`;
  if(calm){write(id,1);return}
  p.innerHTML='<p class="dots"><i></i><i></i><i></i></p>';a.classList.remove('in');v.classList.remove('on');void v.offsetWidth;v.classList.add('on');
  await wait(900);if(id!==run)return;a.classList.add('in');await wait(1500);if(id!==run)return;v.classList.remove('on');write(id)};
 const go=i=>{topic=i;pickOne(tps,i);play();ev('topic',{label:TOPICS[i].t})};
 const tongue=l=>{lang=l;pickOne($('lang'),l==='ar'?0:1);++run;$('vn').classList.remove('on');$('ta').classList.add('in');write(run,1);ev('lang',{label:l})};
 tps.onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};arrows(tps,TOPICS.length,()=>topic,go);
 $('lang').onclick=e=>{const b=e.target.closest('button');if(b)tongue(b.dataset.l)};arrows($('lang'),2,()=>lang==='ar'?0:1,k=>tongue(k?'en':'ar'));
 $('vn').onclick=play;pickOne(tps,0);pickOne($('lang'),1);
 $('tq').textContent=TOPICS[0].q;$('ta').textContent=`“${TOPICS[0].a}”`;$('ta').classList.add('in');write(0,1);
 const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();if(!run)play()}},{threshold:.35});io.observe(document.querySelector('.stage'))}

// A post like everyone's, and a post like yours
{const g=$('ws'),w=$('wipe');let k=0,used=calm;
 const go=i=>{k=i;pickOne(g,i);w.classList.toggle('mine',!!i);[...w.children].forEach((p,n)=>p.setAttribute('aria-hidden',n!==i))};
 g.onclick=e=>{const b=e.target.closest('button');if(b){used=true;go(+b.dataset.i)}};arrows(g,2,()=>k,i=>{used=true;go(i)});go(0);
 const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();if(!calm)setTimeout(()=>{if(!used)go(1)},2600)},{threshold:.7});io.observe(w)}

// Identity: switchable styles
{const m=$('mock'),p=$('pals');let k=0;p.innerHTML=PALS.map((x,i)=>`<button type="button" role="radio" data-i="${i}"><i style="background:linear-gradient(90deg,${x[1]} 50%,${x[2]} 50%)"></i>${x[0]}</button>`).join('');
 const go=i=>{k=i;m.dataset.p=i;['a','b','c'].forEach((v,j)=>m.style.setProperty('--'+v,PALS[i][j+1]));pickOne(p,i)};
 p.onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.i);ev('identity',{label:PALS[k][0]})}};arrows(p,PALS.length,()=>k,go);go(0)}

// Plans
let cur=1,term=1;
const three=p=>{const base=p*M,total=Math.round(base*(1-OFF));return{base,total,month:Math.round(total/M),save:base-total}},posts=p=>p.text+p.design+p.carousel;
const doors=$('doors'),seg=$('seg');
const sess=p=>`${p.sess===2?'Two':'One'} ${p.mins}-minute ${p.sess===2?'sessions':'session'}`;
doors.innerHTML=PLANS.map((p,i)=>`<button class="door" type="button" role="radio" data-i="${i}" aria-label="${p.name} plan"><i aria-hidden="true"></i><b>${p.name}</b><strong></strong><span></span></button>`).join('');
seg.innerHTML=`<button type="button" role="radio" data-t="1">Monthly</button><button type="button" role="radio" data-t="${M}">${M} months <em>Save ${OFF*100}%</em></button>`;
const board=p=>{const R=[['text','Text',p.text],['design','Designed',p.design],['carousel',p.carousel===1?'Carousel':'Carousels',p.carousel],['mic',p.sess===2?'Conversations':'Conversation',p.sess]];
 $('pb').innerHTML=`<h3>Your month<span>${posts(p)} posts in two languages</span></h3>`+R.map(([k,l,n])=>`<div class="row"><p><b>${n}</b>${l}</p><div class="tiles">${Array.from({length:n},(_,i)=>`<i class="t ${k}" style="--i:${i}"></i>`).join('')}</div></div>`).join('')+`<div class="plats"><span>Arabic + English</span><span>Carousels up to ${p.slides} slides</span><span>${p.mins} min per conversation</span></div>`};
const ROWS=[['Posts',posts],['Text',p=>p.text],['Designed',p=>p.design],['Carousels',p=>`${p.carousel}<small>up to ${p.slides} slides</small>`],['Conversations',p=>`${p.sess}<small>${p.mins} min</small>`],['Arabic and English',()=>1],['Identity and banner',()=>1],['Content plan',p=>p.plan],['Scheduling',p=>p.sched],['Performance report',p=>p.report||0]];
const cell=(v,r)=>v===1&&/^(Arabic|Identity)/.test(r)?'<span class="yes" role="img" aria-label="Included">✓</span>':v===0?'<span role="img" aria-label="Not included">—</span>':v;
const paint=()=>{const p=PLANS[cur],t=three(p.price),q=term!==1;pickOne(seg,q?1:0);
 [...doors.children].forEach((b,k)=>{const x=PLANS[k].price,y=three(x);b.querySelector('strong').textContent=num(q?y.month:x);b.querySelector('span').innerHTML='SAR / month'+(q?`<br>Total ${num(y.total)}`:'')});
 $('pc').innerHTML=q?`<b>SAR ${num(t.total)}</b> for three months instead of <s>${num(t.base)}</s>. You save ${num(t.save)}.`:`<b>SAR ${num(p.price)} per month</b>`;
 $('bp').textContent=q?`SAR ${num(t.total)} / ${M} months`:`SAR ${num(p.price)} / month`;
 $('pw').href=$('bw').href=wa(`Hello, I’d like the ${p.name} plan of the Sawtak service (${q?`${M} months with ${OFF*100}% off, total SAR ${num(t.total)}`:`SAR ${num(p.price)} per month`}).`);
 $('vat').textContent=(q?'15% off when you pay for three consecutive months in full upfront. ':'')+'Prices are final. No VAT is added.';
 const on=k=>k===cur?' class="on"':'';
 $('ct').innerHTML=`<caption class="vh">Sawtak plans compared</caption><thead><tr><td></td>${PLANS.map((p,k)=>`<th scope="col"${on(k)}><button type="button" data-i="${k}" aria-pressed="${k===cur}" aria-label="Choose the ${p.name} plan"><b>${p.name}</b><span>${num(q?three(p.price).month:p.price)}</span></button></th>`).join('')}</tr></thead><tbody>${ROWS.map(r=>`<tr><th scope="row">${r[0]}</th>${PLANS.map((p,k)=>`<td${on(k)}>${cell(r[1](p),r[0])}</td>`).join('')}</tr>`).join('')}</tbody>`};
const show=(i,user)=>{cur=i;const p=PLANS[i];pickOne(doors,i);board(p);$('pn').textContent=p.name+' plan';$('bn').textContent=p.name+' plan';$('pf').textContent=p.fit;
 $('ph').innerHTML=p.has.map(h=>`<li>${h}</li>`).join('');$('pw').lastElementChild.textContent='Order the '+p.name+' plan';$('pw').dataset.label=$('bw').dataset.label=p.id;$('s1').dataset.slot=p.say;paint();if(user){hop();place();ev('plan_view',{label:p.id})}};
doors.onclick=e=>{const b=e.target.closest('.door');if(b)show(+b.dataset.i,1)};arrows(doors,3,()=>cur,k=>show(k,1));
const setTerm=t=>{term=t;paint();ev('term',{label:t})};seg.onclick=e=>{const b=e.target.closest('button');if(b)setTerm(+b.dataset.t)};arrows(seg,2,()=>term===1?0:1,k=>setTerm(k?M:1));
$('ct').onclick=e=>{const b=e.target.closest('button');if(b){show(+b.dataset.i,1);$('ct').querySelector(`[data-i="${cur}"]`).focus({preventScroll:true})}};

// Order bar
{const see=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight-20&&r.bottom>70},foot=document.querySelector('.foot');
 const bar=()=>$('bar').classList.toggle('on',doors.getBoundingClientRect().top<innerHeight*.75&&!see($('pw'))&&!see(foot));
 addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);addEventListener('load',bar)}
// Mobile menu
{const m=$('mn'),l=$('links'),set=o=>{l.classList.toggle('open',o);m.setAttribute('aria-expanded',o)};
 m.onclick=()=>set(!l.classList.contains('open'));l.onclick=()=>set(false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&l.classList.contains('open')){set(false);m.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.nav'))set(false)})}

// The robot moves between its spots
const bot=$('bot'),slots=[...document.querySelectorAll('[data-slot]')];let at,tk;
const hop=()=>{const b=bot.querySelector('img');if(calm)return;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')};
const place=()=>{let s=slots[0];for(const x of slots)if(x.offsetParent&&x.getBoundingClientRect().top<innerHeight*.72)s=x;
  const r=s.getBoundingClientRect();bot.style.width=r.width+'px';bot.style.transform=`translate(${r.left}px,${r.top+scrollY}px)`;const y=$('say');y.textContent=s.dataset.slot;
  const c=r.left+r.width/2,h=y.offsetWidth/2+8;y.style.left=`calc(50% + ${Math.max(h,Math.min(document.documentElement.clientWidth-h,c))-c}px)`;
  if(at!==s){if(at&&calm)bot.animate([{opacity:0},{opacity:1}],450);at=s}};
addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(()=>{tk=0;place()})},{passive:true});addEventListener('resize',place);new ResizeObserver(place).observe(document.querySelector('main'));
document.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa));
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="wa.me"]');if(a)ev('whatsapp_click',{where:a.dataset.where,label:a.dataset.label||''})});
show(1);bot.hidden=false;place();
}
