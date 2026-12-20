"use strict";
document.addEventListener('DOMContentLoaded',()=>{
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
 const menu=$('.menu-button'),nav=$('#navigation');
 const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')};
 menu.addEventListener('click',()=>{let on=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close menu':'Open menu')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu()});
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let hero,fleet,selectedMode='ocean';
 function makeViewer(id,isHero){
  try{return new FleetViewer($('#'+id),'ocean',isHero)}
  catch(e){let c=$('#'+id);c.hidden=true;c.parentElement.append(elem('div','model-fallback','Interactive 3D is unavailable on this device. Transport details remain accessible.'));let buttons=isHero?$$('.stage-controls button'):$$('.fleet-bottom button');buttons.forEach(b=>b.disabled=true);console.warn('3D renderer unavailable',e);return null}
 }
 hero=makeViewer('hero-model',true);fleet=makeViewer('fleet-model',false);
 const services={
  ocean:{tag:'OCEAN / INTERNATIONAL',title:'Cargo by sea.',desc:'Full-container loads (FCL) and consolidated cargo (LCL) for international shipments. Suited to bulkier freight where voyage time is flexible.',facts:['Full container (FCL)','Less than container (LCL)','Project cargo'],heroTitle:'Container <br>vessel.',heroDesc:'Large-volume cargo, consolidated loads and intercontinental shipping.',heroType:'INTERMODAL CONTAINERS',name:'container vessel'},
  road:{tag:'ROAD / REGIONAL',title:'Cargo by road.',desc:'Full truckloads (FTL), part loads (LTL) and collection-to-delivery transport. Road freight connects warehouses, terminals and final destinations.',facts:['Full truckload (FTL)','Part load (LTL)','Door-to-door'],heroTitle:'Freight <br>truck.',heroDesc:'Regional distribution, collection and final-mile delivery for cargo of different sizes.',heroType:'FULL & PART LOADS',name:'articulated freight truck'},
  air:{tag:'AIR / GLOBAL',title:'Cargo by air.',desc:'Priority and standard air cargo for time-sensitive goods. Coordinate airport handling and ground transport around the shipment deadline.',facts:['Priority cargo','Standard air freight','Airport-to-door'],heroTitle:'Cargo <br>aircraft.',heroDesc:'Time-sensitive freight travelling long distances with coordinated ground handling.',heroType:'AIR CARGO',name:'cargo aircraft'}
 };
 const syncPlay=(v,b)=>{if(!v)return;b.textContent=v.auto?'Pause':'Play';b.setAttribute('aria-label',v.auto?'Pause model rotation':'Play model rotation')};
 const heroPlay=$('#hero-play'),fleetPlay=$('#fleet-play');
 function switchHero(kind){
  let d=services[kind];$$('[data-hero-mode]').forEach(b=>{let yes=b.dataset.heroMode===kind;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes))});$('#hero-model-title').innerHTML=d.heroTitle;$('#hero-model-desc').textContent=d.heroDesc;$('#hero-model-type').textContent=d.heroType;try{hero?.setKind(kind)}catch(e){console.warn('Model unavailable',e)};$('#hero-model').setAttribute('aria-label','Interactive three-dimensional '+d.name+'. Drag to rotate or use arrow keys; plus and minus zoom. Space toggles rotation.');syncPlay(hero,heroPlay)
 }
 $$('[data-hero-mode]').forEach(b=>b.addEventListener('click',()=>switchHero(b.dataset.heroMode)));
 $$('[data-rotate]').forEach(b=>b.addEventListener('click',()=>{hero?.rotate(b.dataset.rotate==='left'?-.42:.42);syncPlay(hero,heroPlay)}));$$('[data-hero-zoom]').forEach(b=>b.addEventListener('click',()=>{hero?.magnify(b.dataset.heroZoom==='in'?1.14:.88);syncPlay(hero,heroPlay)}));$('#hero-reset').addEventListener('click',()=>{hero?.reset();syncPlay(hero,heroPlay)});heroPlay.addEventListener('click',()=>{hero?.toggle();syncPlay(hero,heroPlay)});$('#fleet-reset').addEventListener('click',()=>{fleet?.reset();syncPlay(fleet,fleetPlay)});fleetPlay.addEventListener('click',()=>{fleet?.toggle();syncPlay(fleet,fleetPlay)});
 for(let [v,b] of [[hero,heroPlay],[fleet,fleetPlay]])if(v){syncPlay(v,b);v.canvas.addEventListener('pointerdown',()=>syncPlay(v,b));v.canvas.addEventListener('keydown',()=>syncPlay(v,b))}
 function switchMode(b){let kind=b.dataset.mode,d=services[kind];selectedMode=kind;$$('.service-tab').forEach(btn=>{btn.classList.toggle('active',btn===b);btn.setAttribute('aria-selected',String(btn===b));btn.tabIndex=btn===b?0:-1});$('#fleet-panel').setAttribute('aria-labelledby',b.id);$('#fleet-tag').textContent=d.tag;$('#fleet-title').textContent=d.title;$('#fleet-desc').textContent=d.desc;$('#fleet-facts').replaceChildren(...d.facts.map(f=>{let e=document.createElement('span');e.textContent=f;return e}));try{fleet?.setKind(kind)}catch(e){console.warn('Model unavailable',e)};$('#fleet-model').setAttribute('aria-label','Interactive '+d.name+' model. Drag or use arrow keys to rotate, plus and minus to zoom; Space toggles rotation.');syncPlay(fleet,fleetPlay)}
 $$('.service-tab').forEach((b,i,all)=>{b.addEventListener('click',()=>switchMode(b));b.addEventListener('keydown',e=>{let keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'];if(keys.includes(e.key)){e.preventDefault();let next=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+all.length)%all.length;switchMode(all[next]);all[next].focus()}})});
 $('#service-quote').addEventListener('click',()=>{let m=$('input[name=mode][value="'+selectedMode[0].toUpperCase()+selectedMode.slice(1)+'"]');if(m){m.checked=true;m.dispatchEvent(new Event('input',{bubbles:true}))}});
 const sample={
  'OS-2027-1042':{route:'Lisbon → Singapore',kind:'Ocean freight',status:'In transit',current:2,steps:[['Booking confirmed','Lisbon'],['Collected and loaded','Origin terminal'],['In ocean transit','En route to Singapore'],['Destination arrival','Awaiting arrival'],['Final delivery','Not yet delivered']]},
  'OS-2027-2068':{route:'Porto → Lyon',kind:'Road freight',status:'Delivered',current:5,steps:[['Booking confirmed','Porto'],['Cargo collected','Origin warehouse'],['In road transit','Regional route'],['Destination arrival','Lyon'],['Proof of delivery','Confirmed in example']]},
  'OS-2027-3091':{route:'Amsterdam → Dubai',kind:'Air freight',status:'Awaiting collection',current:1,steps:[['Booking confirmed','Amsterdam'],['Awaiting collection','Pickup pending'],['Air transit','Not yet departed'],['Destination arrival','Not yet arrived'],['Final delivery','Not yet delivered']]}
 };
 function elem(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
 function showTracking(ref){
  const out=$('#track-result'),data=sample[ref];out.replaceChildren();
  if(!data){out.append(elem('div','error','No matching sample shipment. This site is not connected to a live carrier. Load an example to explore the tracking flow.'));return}
  let status=elem('div','track-status'),left=elem('div'),label=elem('span','label','DEMO '+ref+' · '+data.kind.toUpperCase()),route=elem('strong',null,data.route),pill=elem('span','status-pill '+(data.current===5?'delivered':data.current===1?'pending':''),data.status);left.append(label,route);status.append(left,pill);out.append(status);
  let progress=elem('div','track-progress'),bar=elem('i');bar.style.width=(data.current/5*100)+'%';progress.append(bar);progress.setAttribute('aria-label',data.current+' of 5 milestones completed');progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuenow',String(data.current));progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','5');out.append(progress);
  let list=elem('ol','timeline');data.steps.forEach((s,i)=>{let li=elem('li',i<data.current?'done':i===data.current?'current':'');let title=elem('b',null,s[0]),state=elem('span','milestone-state',i<data.current?'Completed':i===data.current?'Current':'Pending');title.append(' ',state);if(i===data.current)li.setAttribute('aria-current','step');li.append(title,elem('small',null,s[1]));list.append(li)});out.append(list,elem('span','notice','Illustrative shipment data. No live location or delivery estimate.'));
 }
 $('#track-ref').value='OS-2027-1042';showTracking('OS-2027-1042');
 $('#sample-code').addEventListener('click',()=>{let ref=$('#demo-ref').value;$('#track-ref').value=ref;showTracking(ref)});
 $('#track-form').addEventListener('submit',e=>{e.preventDefault();showTracking($('#track-ref').value.trim().toUpperCase())});
 $('#track-form button[type=submit]').disabled=false;$('#sample-code').disabled=false;
 const form=$('#quote-form'),qresult=$('#quote-result'),origin=form.elements.origin,dest=form.elements.destination;
 const resetValidation=()=>{origin.setCustomValidity('');dest.setCustomValidity('')};
 origin.addEventListener('input',resetValidation);dest.addEventListener('input',resetValidation);
 form.addEventListener('submit',e=>{
  e.preventDefault();resetValidation();const raw=Object.fromEntries(new FormData(form)),data=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,String(v).trim()]));
  if(!data.origin){origin.setCustomValidity('Enter a collection city and country.');origin.reportValidity();return}if(!data.destination){dest.setCustomValidity('Enter the delivery city and country.');dest.reportValidity();return}if(data.origin.toLowerCase()===data.destination.toLowerCase()){dest.setCustomValidity('Enter a destination different from the origin.');dest.reportValidity();return}
  const id='OSQ-'+(globalThis.crypto?.randomUUID?.().slice(0,8)||Date.now().toString(36)).toUpperCase();
  const summary=['OVERSEAS — Shipment request','Reference: '+id,'Transport mode: '+data.mode,'Origin: '+data.origin,'Destination: '+data.destination,'Gross weight: '+data.weight+' kg','Cargo type: '+data.cargo,'Packages: '+(data.packages||'Not specified'),'Cargo ready date: '+(data.ready||'Not specified'),'Email: '+data.email,'Handling / dimensions: '+(data.details||'Not specified'),'','Prepared locally. Not sent to a freight operator.'].join('\n');
  qresult.replaceChildren();let card=elem('div','quote-success'),h=elem('h4',null,'Request prepared: '+id),p=elem('p',null,data.mode+' freight · '+data.origin+' to '+data.destination+' · '+data.weight+' kg'),actions=elem('div','quote-result-actions'),download=elem('button','button button-outline','Download request'),copy=elem('button','button button-outline','Copy request');download.type=copy.type='button';
  download.addEventListener('click',()=>{let url=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=id+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200)});
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(summary);copy.textContent='Copied'}catch{copy.textContent='Download instead'}});
  actions.append(download,copy);card.append(h,p,actions);qresult.append(card);
 });
 $('#quote-inputs').disabled=false;
 // Clear stale results when request details are modified (the result refers to a snapshot).
 form.addEventListener('input',()=>{if(qresult.childElementCount)qresult.replaceChildren()});
 // Keep navigation current as the reader moves through the page.
 const sections=['services','network','tracking','about'].map(x=>$('#'+x));
 const activeObserver=new IntersectionObserver(es=>{let e=es.find(x=>x.isIntersecting);if(e)$$('.nav a').forEach(a=>{let yes=a.hash==='#'+e.target.id;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})},{rootMargin:'-15% 0px -55% 0px'});sections.concat([$('.hero'),$('#quote')]).forEach(s=>activeObserver.observe(s));
 if(!reduce){let items=$$('.section-top,.route-shell,.process,.quote-form,.tracking-card');items.forEach(el=>el.classList.add('reveal'));let observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.05});items.forEach(el=>observer.observe(el));$('.hero-heading').classList.add('animate-in')}
});
