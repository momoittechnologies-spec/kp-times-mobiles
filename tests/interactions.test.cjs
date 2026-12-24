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
    classList:{toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},
    contains(target){return target===this},focus(){this.focused=true},scrollIntoView(){this.scrolled=true},querySelectorAll(){return []}
  };
}
function boot(searchString='',reducedMotion=true) {
  const menu=element(),nav=element(),all=element({dataset:{filter:'all'}}),mobile=element({dataset:{filter:'mobile'}}),watch=element({dataset:{filter:'watch'}});
  const cards=[element({dataset:{category:'mobile',search:'smartphones vivo android'}}),element({dataset:{category:'watch',search:'watches casio'}})];
  const search=element(),count=element(),empty=element(),reset=element(),form=element();
  const interest=element({options:[{value:''},{value:'Smartphones'},{value:'Mobile repair'},{value:'EMI'},{value:'Watches'}]});
  const financeSelect=element({hidden:true}),financeProvider=element({options:[{value:''},{value:'Bajaj Finance'},{value:'HDB Financial Services'},{value:'TVS Credit'},{value:'Poonawalla Fincorp'},{value:'Other provider'}]});
  const model=element(),message=element(),preview=element({hidden:true}),previewCopy=element(),waLink=element(),copy=element(),copyStatus=element();
  const marquee=element(),marqueeToggle=element({hidden:true}),marqueeLabel=element(),marqueeIcon=element();
  const ids={'#finance-select':financeSelect,'#finance-provider':financeProvider,'.marquee-viewport':marquee,'.marquee-toggle':marqueeToggle,'.marquee-label':marqueeLabel,'.marquee-icon':marqueeIcon,'#navigation':nav,'.menu-toggle':menu,'#catalog-search':search,'#catalog-count':count,'#catalog-empty':empty,'#catalog-reset':reset,'#enquiry-form':form,'#interest':interest,'#model':model,'#message':message,'#message-preview':preview,'#preview-copy':previewCopy,'#wa-link':waLink,'#copy-message':copy,'#copy-status':copyStatus};
  const document=element({querySelector:k=>ids[k]||null});
  document.querySelectorAll=k=>k==='.filter'?[all,mobile,watch]:k==='#catalog .category'?cards:[];
  let copied='';
  vm.runInNewContext(source,{document,window:{location:{search:searchString},matchMedia:()=>({matches:reducedMotion})},navigator:{clipboard:{writeText:async s=>{copied=s}}},URLSearchParams,encodeURIComponent,Date});
  return {document,menu,nav,marquee,marqueeToggle,marqueeLabel,marqueeIcon,all,mobile,watch,cards,search,count,empty,reset,form,interest,financeSelect,financeProvider,model,message,preview,previewCopy,waLink,copy,copyStatus,getCopied:()=>copied};
}
test('mobile menu opens and closes',()=>{let x=boot();x.menu.fire('click');assert.equal(x.menu.getAttribute('aria-expanded'),'true');assert.ok(x.nav.classList.contains('open'));x.menu.fire('click');assert.equal(x.menu.getAttribute('aria-expanded'),'false');assert.ok(!x.nav.classList.contains('open'))});
test('category and text filters intersect; reset restores categories',()=>{let x=boot();assert.equal(x.count.textContent,'2 categories');x.mobile.fire('click');assert.equal(x.cards[1].hidden,true);x.search.value='casio';x.search.fire('input');assert.ok(!x.empty.hidden);assert.equal(x.count.textContent,'0 categories');x.reset.fire('click');assert.equal(x.count.textContent,'2 categories');assert.equal(x.empty.hidden,true);assert.ok(x.search.focused);x.search.value='smartphones';x.search.fire('input');assert.equal(x.count.textContent,'1 category');});
test('source brand and interest are prefilled; form encodes content, previews, copies, and resets',async()=>{let x=boot('?interest=Smartphones&brand=Vivo');assert.equal(x.interest.value,'Smartphones');assert.equal(x.model.value,'Vivo');x.message.value='Price & availability?';x.form.fire('submit');assert.ok(!x.preview.hidden);assert.ok(x.waLink.href.startsWith('https://wa.me/919849835925?text='));assert.ok(decodeURIComponent(x.waLink.href).includes('Price & availability?'));assert.ok(x.previewCopy.textContent.includes('Vivo'));await x.copy.fire('click');assert.equal(x.getCopied(),x.previewCopy.textContent);x.message.fire('input');assert.ok(x.preview.hidden)});
test('unrecognized query interest is not accepted',()=>{let x=boot('?interest=unknown');assert.equal(x.interest.value,'');x.form.fire('submit');assert.ok(x.preview.hidden)});

test('brand marquee is pausable and respects reduced motion',()=>{let x=boot('',false);assert.ok(x.marquee.classList.contains('is-animated'));assert.equal(x.marqueeToggle.hidden,false);x.marqueeToggle.fire('click');assert.ok(x.marquee.classList.contains('is-paused'));assert.equal(x.marqueeToggle.getAttribute('aria-pressed'),'true');assert.equal(x.marqueeLabel.textContent,'Resume');x.marqueeToggle.fire('click');assert.ok(!x.marquee.classList.contains('is-paused'));assert.equal(x.marqueeLabel.textContent,'Pause');let y=boot('',true);assert.ok(!y.marquee.classList.contains('is-animated'));assert.equal(y.marqueeToggle.hidden,true)});

test('finance provider and device are prefilled for EMI enquiry and included in preview',()=>{let x=boot('?interest=EMI&provider=TVS%20Credit&brand=iPhone');assert.equal(x.interest.value,'EMI');assert.equal(x.model.value,'iPhone');assert.equal(x.financeProvider.value,'TVS Credit');assert.equal(x.financeSelect.hidden,false);assert.equal(x.financeProvider.disabled,false);x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Preferred finance provider: TVS Credit'));assert.ok(x.previewCopy.textContent.includes('Brand / model: iPhone'));x.financeProvider.value='HDB Financial Services';x.financeProvider.fire('change');assert.ok(x.preview.hidden);x.interest.value='Smartphones';x.interest.fire('input');assert.ok(x.financeSelect.hidden);assert.ok(x.financeProvider.disabled);x.form.fire('submit');assert.ok(!x.previewCopy.textContent.includes('Preferred finance provider'));});
test('unrecognized provider is not accepted',()=>{let x=boot('?interest=EMI&provider=Invalid');assert.equal(x.financeProvider.value,'');assert.equal(x.financeSelect.hidden,false);});

test('mobile menu dismisses on Escape and outside clicks',()=>{let x=boot();x.menu.fire('click');x.document.fire('click',{target:x.menu});assert.ok(x.nav.classList.contains('open'));x.document.fire('click',{target:{}});assert.ok(!x.nav.classList.contains('open'));x.menu.fire('click');x.document.fire('keydown',{key:'Escape'});assert.ok(!x.nav.classList.contains('open'));assert.ok(x.menu.focused)});
test('watch brand and Casio Vintage links prefill watch enquiry',()=>{let x=boot('?interest=Watches&brand=Casio%20Vintage');assert.equal(x.interest.value,'Watches');assert.equal(x.model.value,'Casio Vintage');x.form.fire('submit');assert.ok(x.previewCopy.textContent.includes('Casio Vintage'));assert.ok(!x.preview.hidden);});
