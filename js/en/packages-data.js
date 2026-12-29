/* English text for the packages pages. Loads after /js/packages-data.js:
   prices and quantities stay in that file; only the words change here. */
(()=>{const D=window.BINTO;if(!D)return;
D.vatNote='Prices are final. No VAT is added.';
const XL='A ready Excel file: content, captions, designs and posting dates';
const T={
  start:{name:'Starter Plan',report:'',
    fit:'For businesses that need a steady presence and clear core content.',
    say:'A tidy start!',
    has:['Content and caption writing',XL,'One round of revisions','No publishing: you get the content ready and post it yourself']},
  grow:{name:'Growth Plan',report:'Performance',pick:'Recommended',
    fit:'For businesses that want more variety and an active presence on more than one platform.',
    say:'This is where it gets exciting!',
    has:['Content and caption writing',XL,'Publishing and scheduling on 2 platforms','Performance report','Two rounds of revisions']},
  shine:{name:'Premium Plan',report:'Performance + advice',
    fit:'For businesses that need more content and a stronger presence.',
    say:'A whole month talking about you!',
    has:['Content and script writing',XL,'Publishing and scheduling on 3 platforms','Performance report and recommendations','Two rounds of revisions']}};
D.plans.forEach(p=>{const t=T[p.id];if(!t)return;Object.assign(p,t);if(!t.pick)delete p.pick});
})();
