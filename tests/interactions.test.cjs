// Dependency-free interaction tests using a minimal DOM event harness.
// Tests application logic; not a browser layout / accessibility audit.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
function element(props={}) {
  const attrs = new Map(), events = {}, classes = new Set();
  return {value:'',hidden:false,dataset:{},textContent:'',options:[],focused:false,scrolled:false,...props,
    setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),
    addEventListener:(k,f)=>(events[k] ||= []).push(f),fire:(k,params={})=>Promise.all((events[k]||[]).map(fn=>fn({preventDefault(){},...params}))),
    classList:{toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c),remove:c=>classes.delete(c)},
    contains(target){return target===this},focus(){this.focused=true},scrollIntoView(){this.scrolled=true},querySelectorAll(){return []}
  };
}
function boot(searchString='',reducedMotion=true,withSlider=false) {
  const menu=element(),nav=element(),all=element({dataset:{filter:'all'}}),mobile=element({dataset:{filter:'mobile'}}),watch=element({dataset:{filter:'watch'}}),gift=element({dataset:{filter:'gift'}}),accessory=element({dataset:{filter:'accessory'}});
  const cards=[element({dataset:{category:'mobile',search:'smartphones vivo android'}}),element({dataset:{category:'watch',search:'watches casio'}}),element({id:'mobile-accessories',dataset:{category:'accessory',search:'mobile accessories charger cable cases'}}),element({id:'gift-items',dataset:{category:'gift',search:'gift items birthday festival'}})];
  const search=element(),count=element(),empty=element(),reset=element(),clearFilters=element({hidden:true}),catalog=element(),form=element();
  const interest=element({options:[{value:''},{value:'Smartphones'},{value:'Mobile repair'},{value:'EMI'},{value:'Watches'},{value:'Accessories'},{value:'Gift items'},{value:'Exchange'}]});
  const financeSelect=element({hidden:true}),financeProvider=element({options:[{value:''},{value:'Bajaj Finance'},{value:'HDB Financial Services'},{value:'TVS Credit'},{value:'Poonawalla Fincorp'},{value:'Other provider'}]});
  const exchangeFields=element({hidden:true}),exchangeCondition=element({disabled:true}),exchangeNew=element({disabled:true}),modelLabel=element();
  const model=element(),message=element(),messageCount=element(),preview=element({hidden:true}),previewCopy=element(),waLink=element(),copy=element(),copyStatus=element();
  const marquee=element(),marqueeToggle=element({hidden:true}),marqueeLabel=element(),marqueeIcon=element();
  const slides=Array.from({length:5},(_,i)=>element({inert:i!==0}));
  slides.forEach((slide,i)=>slide.setAttribute('aria-label',(i+1)+' of 5'));
  const dots=Array.from({length:5},()=>element());
  const slider=element(),stage=element(),controls=element({hidden:true}),prev=element(),next=element(),play=element(),counter=element(),status=element();
  slider.querySelectorAll=k=>k==='[data-slide]'?slides:k==='[data-slide-to]'?dots:[];
  const sliderIds=withSlider?{'#home-slider':slider,'#slide-stage':stage,'#slider-controls':controls,'#slide-prev':prev,'#slide-next':next,'#slide-play':play,'#slide-count':counter,'#slide-status':status}:{};
  const ids={...sliderIds,'#exchange-fields':exchangeFields,'#exchange-condition':exchangeCondition,'#exchange-new':exchangeNew,'#model-label':modelLabel,'#finance-select':financeSelect,'#finance-provider':financeProvider,'.marquee-viewport':marquee,'.marquee-toggle':marqueeToggle,'.marquee-label':marqueeLabel,'.marquee-icon':marqueeIcon,'#navigation':nav,'.menu-toggle':menu,'#catalog-search':search,'#catalog-count':count,'#catalog-empty':empty,'#catalog-reset':reset,'#catalog-clear':clearFilters,'#catalog':catalog,'#enquiry-form':form,'#interest':interest,'#model':model,'#message':message,'#message-count':messageCount,'#message-preview':preview,'#preview-copy':previewCopy,'#wa-link':waLink,'#copy-message':copy,'#copy-status':copyStatus};
  const root=element(),header=element(),scrim=element({hidden:true}),main=element({inert:false}),footer=element({inert:false}),dock=element({inert:false}),navLink=element();
  header.contains=target=>[header,menu,nav,navLink].includes(target);
  nav.contains=target=>target===nav||target===navLink;
  nav.querySelectorAll=k=>k==='a'?[navLink]:[];
  ids['.header']=header;ids['.nav-scrim']=scrim;
  const document=element({documentElement:root,querySelector:k=>ids[k]||null});
  document.querySelectorAll=k=>k==='.filter'?[all,mobile,watch,gift,accessory]:k==='#catalog .category'?cards:k==='main, .footer, .quick-contact'?[main,footer,dock]:[];
  let copied='',timer=null,serial=0,now=1000;
  const window=element({location:{search:searchString,origin:'https://example.test',pathname:'/collection',href:'https://example.test/collection'+searchString,hash:''},matchMedia:()=>({matches:reducedMotion}),performance:{now:()=>now},setTimeout(fn,ms){timer={fn,ms,id:++serial};return serial},clearTimeout(id){if(timer && timer.id===id)timer=null}});
  vm.runInNewContext(source,{document,window,navigator:{clipboard:{writeText:async s=>{copied=s}}},URL,URLSearchParams,encodeURIComponent,Date});
  return {window,slider,stage,slides,dots,controls,prev,next,play,counter,status,getTimer:()=>timer,advanceTime:ms=>{now+=ms},advanceTimer:()=>{if(timer){const {fn,ms}=timer;now+=ms;timer=null;fn()}},document,root,header,scrim,main,footer,dock,menu,nav,navLink,marquee,marqueeToggle,marqueeLabel,marqueeIcon,all,mobile,watch,gift,accessory,cards,search,count,empty,reset,clearFilters,catalog,form,interest,financeSelect,financeProvider,exchangeFields,exchangeCondition,exchangeNew,modelLabel,model,message,messageCount,preview,previewCopy,waLink,copy,copyStatus,getCopied:()=>copied};
}
test('mobile menu opens and closes',()=>{let x=boot();x.menu.fire('click');assert.equal(x.menu.getAttribute('aria-expanded'),'true');assert.ok(x.nav.classList.contains('open'));x.menu.fire('click');assert.equal(x.menu.getAttribute('aria-expanded'),'false');assert.ok(!x.nav.classList.contains('open'))});
test('category and text filters intersect; reset restores categories',()=>{let x=boot();assert.equal(x.count.textContent,'4 categories');x.mobile.fire('click');assert.equal(x.cards[1].hidden,true);x.search.value='casio';x.search.fire('input');assert.ok(!x.empty.hidden);assert.equal(x.count.textContent,'0 categories');x.reset.fire('click');assert.equal(x.count.textContent,'4 categories');assert.equal(x.empty.hidden,true);assert.ok(x.search.focused);x.search.value='smartphones';x.search.fire('input');assert.equal(x.count.textContent,'1 category');});
test('source brand and interest are prefilled; form encodes content, previews, copies, and resets',async()=>{let x=boot('?interest=Smartphones&brand=Vivo');assert.equal(x.interest.value,'Smartphones');assert.equal(x.model.value,'Vivo');x.message.value='Price & availability?';x.form.fire('submit');assert.ok(!x.preview.hidden);assert.ok(x.waLink.href.startsWith('https://wa.me/919849835925?text='));assert.ok(decodeURIComponent(x.waLink.href).includes('Price & availability?'));assert.ok(x.previewCopy.textContent.includes('Vivo'));await x.copy.fire('click');assert.equal(x.getCopied(),x.previewCopy.textContent);x.message.fire('input');assert.ok(x.preview.hidden)});
test('unrecognized query interest is not accepted',()=>{let x=boot('?interest=unknown');assert.equal(x.interest.value,'');x.form.fire('submit');assert.ok(x.preview.hidden)});

test('brand marquee is pausable and respects reduced motion',()=>{let x=boot('',false);assert.ok(x.marquee.classList.contains('is-animated'));assert.equal(x.marqueeToggle.hidden,false);x.marqueeToggle.fire('click');assert.ok(x.marquee.classList.contains('is-paused'));assert.equal(x.marqueeToggle.getAttribute('aria-pressed'),'true');assert.equal(x.marqueeLabel.textContent,'Resume');x.marqueeToggle.fire('click');assert.ok(!x.marquee.classList.contains('is-paused'));assert.equal(x.marqueeLabel.textContent,'Pause');let y=boot('',true);assert.ok(!y.marquee.classList.contains('is-animated'));assert.equal(y.marqueeToggle.hidden,true)});

test('finance provider and device are prefilled for EMI enquiry and included in preview',()=>{let x=boot('?interest=EMI&provider=TVS%20Credit&brand=iPhone');assert.equal(x.interest.value,'EMI');assert.equal(x.model.value,'iPhone');assert.equal(x.financeProvider.value,'TVS Credit');assert.equal(x.financeSelect.hidden,false);assert.equal(x.financeProvider.disabled,false);x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Preferred finance provider: TVS Credit'));assert.ok(x.previewCopy.textContent.includes('Brand / model: iPhone'));x.financeProvider.value='HDB Financial Services';x.financeProvider.fire('change');assert.ok(x.preview.hidden);x.interest.value='Smartphones';x.interest.fire('input');assert.ok(x.financeSelect.hidden);assert.ok(x.financeProvider.disabled);x.form.fire('submit');assert.ok(!x.previewCopy.textContent.includes('Preferred finance provider'));});
test('unrecognized provider is not accepted',()=>{let x=boot('?interest=EMI&provider=Invalid');assert.equal(x.financeProvider.value,'');assert.equal(x.financeSelect.hidden,false);});

test('mobile navigation synchronizes overlay, background inertness and page scroll lock',()=>{
  const x=boot();x.menu.fire('click');
  assert.equal(x.scrim.hidden,false);assert.ok(x.root.classList.contains('nav-open'));
  assert.ok(x.main.inert && x.footer.inert && x.dock.inert);
  x.document.fire('click',{target:x.scrim});
  assert.equal(x.scrim.hidden,true);assert.ok(!x.root.classList.contains('nav-open'));
  assert.ok(!x.main.inert&&!x.footer.inert&&!x.dock.inert);assert.ok(x.menu.focused);
  x.menu.fire('click');x.document.fire('focusin',{target:x.navLink});assert.ok(x.nav.classList.contains('open'));
  x.navLink.fire('click');assert.ok(!x.nav.classList.contains('open'));
  assert.equal(x.scrim.hidden,true);assert.ok(!x.main.inert);
  x.menu.fire('click');x.document.fire('focusin',{target:x.main});assert.ok(!x.nav.classList.contains('open'));
});
test('mobile menu dismisses on Escape and outside clicks',()=>{let x=boot();x.menu.fire('click');x.document.fire('click',{target:x.menu});assert.ok(x.nav.classList.contains('open'));x.document.fire('click',{target:{}});assert.ok(!x.nav.classList.contains('open'));x.menu.fire('click');x.document.fire('keydown',{key:'Escape'});assert.ok(!x.nav.classList.contains('open'));assert.ok(x.menu.focused)});
test('watch brand and Casio Vintage links prefill watch enquiry',()=>{let x=boot('?interest=Watches&brand=Casio%20Vintage');assert.equal(x.interest.value,'Watches');assert.equal(x.model.value,'Casio Vintage');x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Casio Vintage'));assert.ok(!x.preview.hidden);});

test('gift and accessory filters and searches show the correct category',()=>{let x=boot();x.gift.fire('click');assert.equal(x.count.textContent,'1 category');assert.equal(x.cards[3].hidden,false);assert.equal(x.cards[2].hidden,true);x.search.value='birthday';x.search.fire('input');assert.equal(x.count.textContent,'1 category');x.reset.fire('click');x.accessory.fire('click');assert.equal(x.cards[2].hidden,false);assert.equal(x.cards[3].hidden,true);x.search.value='charger';x.search.fire('input');assert.equal(x.count.textContent,'1 category');});
test('gift items enquiry is preselected and can be previewed',()=>{let x=boot('?interest=Gift%20items');assert.equal(x.interest.value,'Gift items');assert.ok(x.exchangeFields.hidden);x.message.value='Birthday gift ideas';x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Gift items'));assert.ok(x.previewCopy.textContent.includes('Birthday gift ideas'));});
test('old mobile exchange enquiry collects optional condition and desired new phone only for exchange',()=>{let x=boot('?interest=Exchange');assert.equal(x.interest.value,'Exchange');assert.equal(x.exchangeFields.hidden,false);assert.equal(x.exchangeCondition.disabled,false);assert.equal(x.exchangeNew.disabled,false);assert.ok(x.modelLabel.textContent.includes('Old mobile'));x.model.value='Old phone';x.exchangeCondition.value='Working';x.exchangeNew.value='New phone';x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Old mobile brand / model: Old phone'));assert.ok(x.previewCopy.textContent.includes('Old mobile condition: Working'));assert.ok(x.previewCopy.textContent.includes('New phone of interest: New phone'));x.exchangeCondition.fire('change');assert.ok(x.preview.hidden);x.interest.value='Accessories';x.interest.fire('input');assert.ok(x.exchangeFields.hidden && x.exchangeCondition.disabled && x.exchangeNew.disabled);x.form.fire('submit');assert.ok(!x.previewCopy.textContent.includes('New phone of interest'));assert.ok(!x.previewCopy.textContent.includes('Old mobile condition'));});

test('five-slide carousel supports arrows, dots, wrapping and inactive slide accessibility',()=>{const x=boot('',true,true);assert.equal(x.controls.hidden,false);assert.equal(x.counter.textContent,'1 / 5');assert.equal(x.slides[0].inert,false);assert.equal(x.slides[1].inert,true);x.prev.fire('click');assert.equal(x.counter.textContent,'5 / 5');assert.equal(x.slides[4].inert,false);assert.equal(x.slides[0].getAttribute('aria-hidden'),'true');assert.equal(x.dots[4].getAttribute('aria-current'),'true');x.next.fire('click');assert.equal(x.counter.textContent,'1 / 5');x.dots[2].fire('click');assert.equal(x.counter.textContent,'3 / 5');assert.ok(x.status.textContent.includes('3 of 5'));});
test('carousel advances under idle pointer, pauses for actions and keeps remaining time',()=>{
  const x=boot('',false,true);
  assert.equal(x.getTimer().ms,6000);
  assert.ok(x.slider.classList.contains('is-rotating'));
  x.stage.fire('pointerover',{pointerType:'mouse',target:x.stage});
  assert.ok(x.getTimer());
  x.advanceTimer();
  assert.equal(x.counter.textContent,'2 / 5');
  assert.ok(x.slides[1].classList.contains('is-entering-next'));
  assert.ok(x.slides[0].classList.contains('is-exiting-next'));
  assert.equal(x.status.textContent,'');
  const cta=element({closest:()=>cta});
  x.stage.contains=t=>t===x.stage || t===cta;
  x.advanceTime(2000);
  x.stage.fire('pointerover',{pointerType:'mouse',target:cta});
  assert.equal(x.getTimer(),null);
  assert.ok(!x.slider.classList.contains('is-rotating'));
  x.stage.fire('pointerout',{pointerType:'mouse',relatedTarget:x.stage});
  assert.equal(x.getTimer().ms,4000);
  x.play.fire('click');assert.equal(x.getTimer(),null);
  assert.equal(x.play.getAttribute('aria-label'),'Play slideshow');
  x.play.fire('click');assert.equal(x.getTimer().ms,4000);
  x.slider.fire('focusin',{target:element({matches:()=>true})});
  assert.equal(x.getTimer(),null);
  x.slider.fire('focusout',{relatedTarget:{}});assert.ok(x.getTimer());
  x.document.hidden=true;x.document.fire('visibilitychange');assert.equal(x.getTimer(),null);
  x.document.hidden=false;x.document.fire('visibilitychange');assert.ok(x.getTimer());
  x.next.fire('click');assert.equal(x.getTimer().ms,6000);
  assert.equal(x.counter.textContent,'3 / 5');
  x.play.fire('click');x.prev.fire('click');assert.equal(x.getTimer(),null);
  assert.ok(x.slides[1].classList.contains('is-entering-prev'));
  const y=boot('',true,true);assert.equal(y.getTimer(),null);
  assert.equal(y.play.getAttribute('aria-label'),'Play slideshow');
});
test('touch swipe pauses while dragging and restarts autoplay after selection',()=>{
  const x=boot('',false,true);
  x.stage.fire('touchstart',{touches:[{clientX:260,clientY:70}]});
  assert.equal(x.getTimer(),null);
  x.stage.fire('touchend',{changedTouches:[{clientX:100,clientY:80}]});
  assert.equal(x.counter.textContent,'2 / 5');assert.equal(x.getTimer().ms,6000);
  x.advanceTime(1000);
  x.stage.fire('touchstart',{touches:[{clientX:100,clientY:70}]});
  x.stage.fire('touchcancel');assert.equal(x.getTimer().ms,5000);
  x.play.fire('click');
  x.stage.fire('touchstart',{touches:[{clientX:100,clientY:70}]});
  x.stage.fire('touchend',{changedTouches:[{clientX:260,clientY:80}]});
  assert.equal(x.counter.textContent,'1 / 5');assert.equal(x.getTimer(),null);
});
test('carousel keyboard navigation and horizontal touch swipes work without trapping vertical scroll',()=>{const x=boot('',true,true);x.slider.fire('keydown',{key:'ArrowRight',target:x.controls});assert.equal(x.counter.textContent,'2 / 5');x.stage.fire('touchstart',{touches:[{clientX:250,clientY:70}]});x.stage.fire('touchend',{changedTouches:[{clientX:110,clientY:90}]});assert.equal(x.counter.textContent,'3 / 5');x.stage.fire('touchstart',{touches:[{clientX:230,clientY:50}]});x.stage.fire('touchend',{changedTouches:[{clientX:210,clientY:170}]});assert.equal(x.counter.textContent,'3 / 5');});

test('same-page category links reveal hidden cards and reset search; hash changes also restore categories',()=>{const x=boot();x.watch.fire('click');x.search.value='casio';x.search.fire('input');assert.ok(x.cards[2].hidden);const link=element();link.setAttribute('href','/collection#mobile-accessories');x.document.fire('click',{target:{closest:()=>link}});assert.equal(x.count.textContent,'4 categories');assert.equal(x.search.value,'');assert.ok(!x.cards[2].hidden);x.watch.fire('click');x.window.location.hash='#gift-items';x.window.fire('hashchange');assert.ok(!x.cards[3].hidden);assert.equal(x.count.textContent,'4 categories');});
test('gift and accessory enquiries use context-specific field and preview labels',()=>{const x=boot('?interest=Gift%20items');assert.match(x.modelLabel.textContent,/Gift item or occasion/);x.model.value='Birthday';x.form.fire('submit');assert.match(x.previewCopy.textContent,/Gift item \/ occasion: Birthday/);x.interest.value='Accessories';x.interest.fire('change');assert.match(x.modelLabel.textContent,/Accessory type/);x.form.fire('submit');assert.match(x.previewCopy.textContent,/Accessory \/ phone model:/);});

test('catalogue clear control tracks active filters and matches; single-result layout state is accurate',()=>{
  const x=boot();assert.ok(x.clearFilters.hidden);assert.equal(x.catalog.dataset.visibleCount,'4');
  x.watch.fire('click');assert.equal(x.clearFilters.hidden,false);assert.equal(x.catalog.dataset.visibleCount,'1');
  x.clearFilters.fire('click');assert.ok(x.clearFilters.hidden);assert.equal(x.catalog.dataset.visibleCount,'4');assert.ok(x.search.focused);
  x.search.value='charger';x.search.fire('input');assert.equal(x.catalog.dataset.visibleCount,'1');assert.ok(!x.clearFilters.hidden);
});
test('repair issue shortcut pre-populates an editable question and tracks character count without sending',()=>{
  const x=boot('?interest=Mobile%20repair&issue=charging');
  assert.equal(x.interest.value,'Mobile repair');assert.match(x.message.value,/charging or port issue/);
  assert.equal(x.messageCount.textContent,x.message.value.length+' / 400 characters');assert.ok(x.preview.hidden);
  x.message.value='New question';x.message.fire('input');assert.equal(x.messageCount.textContent,'12 / 400 characters');
  x.form.fire('submit');assert.match(x.previewCopy.textContent,/New question/);
  const y=boot('?interest=Smartphones&issue=charging');assert.equal(y.message.value,'');
  const z=boot('?interest=Mobile%20repair&issue=unknown');assert.equal(z.message.value,'');
});
