/* English text for the packages pages. Loads after /js/packages-data.js:
   prices, quantities and discounts stay in that file; only the words change here. */
(()=>{const D=window.BINTO;if(!D)return;
D.vatNote='Prices are final. No VAT is added.';
const T={
  start:{name:'Starter Plan',planning:'Simple',report:'',
    fit:'For businesses that need a steady presence and clear core content.',
    say:'A tidy start!',
    has:['Content and caption writing','A simple content plan','We deliver the content ready, you publish it']},
  grow:{name:'Growth Plan',planning:'Monthly',report:'Performance',pick:'Recommended',
    fit:'For businesses that want more variety and an active presence on more than one platform.',
    say:'This is where it gets exciting!',
    has:['Content and caption writing','A monthly content plan','Publishing and scheduling on 2 platforms','Content adapted for each platform','Performance report']},
  shine:{name:'Premium Plan',planning:'Monthly',report:'Performance + advice',
    fit:'For businesses that need more content and a stronger presence.',
    say:'A whole month talking about you!',
    has:['Content and script writing','A monthly content plan','Publishing and scheduling on 3 platforms','Content adapted for each platform','Performance report, analysis and recommendations']}};
D.plans.forEach(p=>{const t=T[p.id];if(!t)return;Object.assign(p,t);if(!t.pick)delete p.pick});
})();
