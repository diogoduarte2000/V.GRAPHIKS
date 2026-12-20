/* Natural Earth coastline cartography with illustrative maritime corridors. */
(()=>{
"use strict";
const routes={
 asia:{title:'Lisbon — Singapore',origin:'Lisbon, Portugal',via:'Suez Canal, Egypt',dest:'Singapore',mode:'Ocean freight',region:'Europe to Asia',points:[[-9.14,38.72],[-9.29,38.67],[-9.49,38.65],[-9.8,37],[-7.5,35.9],[-5.5,35.95],[-1,36.3],[5,37.5],[10.7,37.4],[11.3,37.3],[15.1,35.4],[23.8,32.8],[29,32],[30.5,31.8],[32.31,31.6],[32.31,31.27],[32.57,30.1],[32.54,29.8],[32.55,29.6],[32.68,29.4],[32.8,29.2],[32.9,29],[32.97,28.8],[33.05,28.6],[33.22,28.4],[33.42,28.2],[33.62,28],[33.85,27.8],[34.1,27.6],[34.4,27.2],[37,22],[40,17],[42.75,13.2],[43.25,12.65],[43.7,12.6],[47,12.4],[51.8,12.3],[54,10.6],[61,9],[70,6.6],[77.5,5.1],[83,4.9],[92,5.7],[95.6,6.4],[98,5.4],[100.4,3.8],[100.8,3.0],[101.6,2.4],[102.1,1.9],[103.2,1.15],[103.6,1.15],[103.85,1.27]],stops:[{i:0,name:'Lisbon',sub:'Origin',color:'red'},{i:15,name:'Suez Canal',sub:'Transit gateway',color:'ink'},{i:51,name:'Singapore',sub:'Destination',color:'red'}],note:'Mediterranean · Red Sea · Indian Ocean · Strait of Malacca'},
 america:{title:'Lisbon — New York',origin:'Lisbon, Portugal',via:'North Atlantic',dest:'New York, USA',mode:'Ocean freight',region:'Europe to North America',points:[[-9.14,38.72],[-12.5,38.5],[-19.5,41],[-29,44],[-39,46],[-48,45.9],[-56,44.4],[-64,42.4],[-69,40.5],[-72.8,40],[-74.04,40.62]],stops:[{i:0,name:'Lisbon',sub:'Origin',color:'red'},{i:4,name:'North Atlantic',sub:'Ocean crossing',color:'ink'},{i:10,name:'New York',sub:'Destination',color:'red'}],note:'Atlantic crossing · US East Coast'},
 africa:{title:'Lisbon — Cape Town',origin:'Lisbon, Portugal',via:'Dakar, Senegal',dest:'Cape Town, South Africa',mode:'Ocean freight',region:'Europe to Africa',points:[[-9.14,38.72],[-11,35.7],[-14,29.2],[-17.9,22.7],[-18.6,16.3],[-17.43,14.68],[-19.1,13.8],[-18.5,7],[-15,0],[-10,-9],[-3,-18],[6,-26],[13,-32],[17,-34.5],[18.4,-33.9]],stops:[{i:0,name:'Lisbon',sub:'Origin',color:'red'},{i:5,name:'Dakar',sub:'Transit port',color:'ink'},{i:14,name:'Cape Town',sub:'Destination',color:'red'}],note:'West African coast · Cape of Good Hope'},
 atlantic:{title:'Rotterdam — Santos',origin:'Rotterdam, Netherlands',via:'North Atlantic',dest:'Santos, Brazil',mode:'Ocean freight',region:'Europe to South America',points:[[4.3,51.9],[3.25,51.97],[1.6,50.9],[-2,49.75],[-6.3,48.5],[-10,44],[-17,35],[-24,22],[-30,10],[-33,0],[-34,-10],[-37,-17],[-41.5,-22.6],[-42.7,-24.1],[-45.5,-24.6],[-46.3,-24.05],[-46.31,-23.96]],stops:[{i:0,name:'Rotterdam',sub:'Origin',color:'red'},{i:8,name:'Atlantic Ocean',sub:'Ocean crossing',color:'ink'},{i:16,name:'Santos',sub:'Destination',color:'red'}],note:'English Channel · Atlantic crossing · Brazilian coast'}
};
function decode(t){
 const s=t.transform.scale,k=t.transform.translate;
 const arcs=t.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return [x*s[0]+k[0],y*s[1]+k[1]]})});
 function join(ids){let out=[];ids.forEach((v,i)=>{let a=v<0?arcs[~v].slice().reverse():arcs[v];out.push(...(i?a.slice(1):a))});return out}
 const all=[];function walk(o){if(o.type==='GeometryCollection')o.geometries.forEach(walk);else if(o.type==='Polygon')all.push(o.arcs.map(join));else if(o.type==='MultiPolygon')o.arcs.forEach(p=>all.push(p.map(join)))}
 walk(t.objects.land);return all.filter(poly=>poly[0].some(p=>p[1]>-63));
}
let land=[],landPath=null,worldPath=null;
const $=s=>document.querySelector(s),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const merc=lat=>Math.log(Math.tan(Math.PI/4+clamp(lat,-71,84)*Math.PI/360))*180/Math.PI;
function createCoastPath(projectLat=merc){
 if(typeof Path2D==='undefined')return null;
 const path=new Path2D();
 // Unwrap rings that cross the antimeridian and draw their wrapped copies.
 // Otherwise the date-line creates long spurious horizontal stripes across oceans.
 for(const poly of land){
  const rings=poly.map(ring=>{let prev=ring[0][0];return ring.map((p,i)=>{let x=p[0];if(i){while(x-prev>180)x-=360;while(x-prev<-180)x+=360}prev=x;return [x,projectLat(p[1])]})});
  const outer=rings[0],lo=Math.min(...outer.map(p=>p[0])),hi=Math.max(...outer.map(p=>p[0]));
  for(let n=Math.ceil((-180-hi)/360);n<=Math.floor((180-lo)/360);n++)for(const ring of rings){let center=ring.reduce((a,p)=>a+p[0],0)/ring.length,align=Math.round(((lo+hi)/2-center)/360)*360;
   ring.forEach(([x,y],i)=>{if(i)path.lineTo(x+n*360+align,y);else path.moveTo(x+n*360+align,y)});path.closePath()
  }
 }
 return path;
}
function updateLabels(r){for(let [id,key] of [['route-title','title'],['route-origin','origin'],['route-via','via'],['route-dest','dest'],['route-mode','mode'],['route-description','note']])$('#'+id).textContent=r[key];$('#route-map').setAttribute('aria-label','Illustrative sea route from '+r.origin+' to '+r.dest+' via '+r.via+'. Use arrow keys to pan and plus or minus to zoom.')}
class RouteMap{
 constructor(canvas,selected='asia'){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.base=document.createElement('canvas');this.bctx=this.base.getContext('2d');this.selected=selected;this.view='route';this.visible=true;this.playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;this.progress=.40;this.pan=[0,0];this.zoom=1;this.dirty=true;this.frame=0;this.last=0;this.route=routes[selected];
  this.update(true);new ResizeObserver(()=>{this.dirty=true;this.wake()}).observe(canvas);
  new IntersectionObserver(es=>{this.visible=es[0].isIntersecting;if(this.visible)this.wake()},{rootMargin:'120px'}).observe(canvas);
  canvas.addEventListener('pointerdown',e=>{this.drag=true;this.px=e.clientX;this.py=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!this.drag)return;this.pan[0]+=e.clientX-this.px;this.pan[1]+=e.clientY-this.py;this.px=e.clientX;this.py=e.clientY;this.dirty=true;this.wake()});
  const release=()=>this.drag=false;canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')this.reset();else if(e.key==='+'||e.key==='=')this.magnify(1.2);else if(e.key==='-')this.magnify(1/1.2);else{this.pan[0]+=e.key==='ArrowRight'?-35:e.key==='ArrowLeft'?35:0;this.pan[1]+=e.key==='ArrowDown'?-35:e.key==='ArrowUp'?35:0;this.dirty=true;this.wake()}}});
  this.draw();this.wake()
 }
 update(initial=false){this.route=routes[this.selected];if(!initial)this.progress=0;this.zoom=1;this.pan=[0,0];this.dirty=true;updateLabels(this.route);this.wake()}
 reset(){this.zoom=1;this.pan=[0,0];this.dirty=true;this.wake()}
 magnify(a){this.zoom=clamp(this.zoom*a,.8,4);this.dirty=true;this.wake()}
 toggle(){this.playing=!this.playing;this.last=0;this.wake();return this.playing}
 fit(w,h){
  const projectLat=this.view==='world'?(lat=>clamp(lat,-71,84)):merc;let xmin=-180,xmax=180,ymin=projectLat(-60),ymax=projectLat(84);
  if(this.view==='route'){let P=this.route.points.map(p=>[p[0],merc(p[1])]);xmin=Math.min(...P.map(p=>p[0]));xmax=Math.max(...P.map(p=>p[0]));ymin=Math.min(...P.map(p=>p[1]));ymax=Math.max(...P.map(p=>p[1]));let mx=Math.max(14,(xmax-xmin)*.22),my=Math.max(12,(ymax-ymin)*.3);xmin-=mx;xmax+=mx;ymin-=my;ymax+=my; if(w>820){xmin-=12;xmax+=12}}
  let sx=(w-32)/(xmax-xmin),sy=(h-(w<470?148:108))/(ymax-ymin),s=Math.min(sx,sy)*this.zoom,ox=w/2-(xmin+xmax)/2*s+this.pan[0],oy=h/2+(ymin+ymax)/2*s+this.pan[1];
  const project=p=>[ox+p[0]*s,oy-projectLat(p[1])*s];Object.assign(project,{ox,oy,scale:s,projectLat});return project;
 }
 drawBase(w,h,dpr,proj){let b=this.bctx;this.base.width=this.canvas.width;this.base.height=this.canvas.height;b.setTransform(dpr,0,0,dpr,0,0);let ocean=b.createRadialGradient(w*.52,h*.42,0,w*.5,h*.5,w*.8);ocean.addColorStop(0,'#2c3032');ocean.addColorStop(1,'#141819');b.fillStyle=ocean;b.fillRect(0,0,w,h);
  b.strokeStyle='#59605f';b.lineWidth=.55;b.globalAlpha=.35;for(let lon=-180;lon<=180;lon+=15){let a=proj([lon,-71]),z=proj([lon,84]);b.beginPath();b.moveTo(...a);b.lineTo(...z);b.stroke()}for(let lat=-60;lat<=75;lat+=15){let a=proj([-180,lat]),z=proj([180,lat]);b.beginPath();b.moveTo(...a);b.lineTo(...z);b.stroke()}b.globalAlpha=1;
  b.fillStyle='#535b5b';b.strokeStyle='#909693';b.lineWidth=.7;const coast=this.view==='world'?worldPath:landPath;if(coast){b.save();b.translate(proj.ox,proj.oy);b.scale(proj.scale,-proj.scale);b.lineWidth=.7/proj.scale;b.beginPath();b.rect(-180,proj.projectLat(-71),360,proj.projectLat(84)-proj.projectLat(-71));b.clip();b.fill(coast,'evenodd');b.stroke(coast);b.restore()}else for(let poly of land){b.beginPath();for(let ring of poly){for(let i=0;i<ring.length;i++){let p=proj(ring[i]);if(i)b.lineTo(...p);else b.moveTo(...p)}b.closePath()}b.fill('evenodd');b.stroke()}
  // Ocean names help orient without turning the feature into a navigational chart.
  b.font='11px Inter, Arial';b.textAlign='center';b.fillStyle='#a9afad90';for(let [text,p] of [['ATLANTIC OCEAN',[-37,9]],['PACIFIC OCEAN',[-132,5]],['INDIAN OCEAN',[74,-22]],['EUROPE',[15,55]],['AFRICA',[18,3]],['ASIA',[92,46]],['NORTH AMERICA',[-104,48]],['SOUTH AMERICA',[-59,-13]]]){let [x,y]=proj(p);if(x>45&&x<w-45&&y>20&&y<h-20)b.fillText(text,x,y)}
 }
 draw(){
  let c=this.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;let dpr=Math.min(devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);if(c.width!==W||c.height!==H){c.width=W;c.height=H;this.dirty=true}
  let proj=this.fit(w,h),ctx=this.ctx;if(this.dirty){this.drawBase(w,h,dpr,proj);this.dirty=false}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(this.base,0,0,w,h);
  let p=this.route.points.map(proj),lengths=[],total=0;for(let i=1;i<p.length;i++){let n=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);lengths.push(n);total+=n}
  ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.strokeStyle='#090b0b';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#ff8a43';ctx.lineWidth=2.8;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([]);
  let rem=total*this.progress,loc=p[0],heading=0;ctx.beginPath();ctx.moveTo(...p[0]);for(let i=0;i<lengths.length;i++){if(rem<=lengths[i]){let f=rem/(lengths[i]||1);loc=[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f];heading=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]);ctx.lineTo(...loc);break}rem-=lengths[i];ctx.lineTo(...p[i+1]);loc=p[i+1]}ctx.strokeStyle='#f34c2d';ctx.lineWidth=3.5;ctx.stroke();
  const g=ctx.createRadialGradient(loc[0],loc[1],1,loc[0],loc[1],18);g.addColorStop(0,'#ffb17eaa');g.addColorStop(1,'#ffb17e00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(...loc,18,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(...loc);ctx.rotate(heading);ctx.fillStyle='#fff4e8';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(4,-4);ctx.lineTo(-8,-4);ctx.lineTo(-10,0);ctx.lineTo(-8,4);ctx.lineTo(4,4);ctx.closePath();ctx.fill();ctx.strokeStyle='#f34c2d';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
  let labels=[];this.route.stops.forEach((s,i)=>{let [x,y]=p[s.i];ctx.fillStyle=i===1?'#ff8b43':'#f44329';ctx.beginPath();ctx.arc(x,y,5.6,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();if(x<1||x>w-1||y<1||y>h-1)return;ctx.font='700 '+(w<470?12:14)+'px Inter, Arial';let tw=ctx.measureText(s.name).width+18,xx=clamp(x-tw/2,6,w-tw-6),yy=clamp(y+(i===1?12:-38),w<470?62:54,h-(w<470?94:60));if(labels.some(b=>xx<b.x+b.w&&xx+tw>b.x&&yy<b.y+31&&yy+31>b.y))yy=clamp(y+14,w<470?62:54,h-(w<470?94:60));labels.push({x:xx,y:yy,w:tw});ctx.fillStyle='#f7f6f1';ctx.beginPath();ctx.roundRect(xx,yy,tw,28,4);ctx.fill();ctx.fillStyle='#202425';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.name,xx+tw/2,yy+14)});
  $('#route-progress').style.width=Math.round(this.progress*100)+'%';
 }
 wake(){if(!this.frame&&this.visible&&(this.playing||this.dirty)&&!document.hidden)this.frame=requestAnimationFrame(t=>this.tick(t))}
 tick(t){this.frame=0;if(!this.visible||document.hidden){this.last=0;return}let dt=Math.min(80,this.last?t-this.last:16);this.last=t;if(this.playing)this.progress=(this.progress+dt/18000)%1;if(this.dirty||this.playing)this.draw();this.wake()}
}
document.addEventListener('DOMContentLoaded',()=>{
 let map=null,loading=false,selected=$('#route-select').value;
 const controls=['#map-view','#map-reset','#map-play','[data-map-zoom="in"]','[data-map-zoom="out"]'];
 const playLabel=()=>{let b=$('#map-play');b.textContent=map.playing?'Pause':'Play';b.setAttribute('aria-label',map.playing?'Pause route animation':'Play route animation')};
 function init(){
  if(loading||map)return;loading=true;
  const script=document.createElement('script');script.src='world.js';script.async=true;
  script.onload=()=>{try{land=decode(window.worldTopology);landPath=createCoastPath();worldPath=createCoastPath(lat=>clamp(lat,-71,84));map=new RouteMap($('#route-map'),selected);controls.forEach(sel=>$(sel).disabled=false);$('#map-loading').hidden=true;playLabel()}catch(e){$('#map-loading').textContent='The interactive map is unavailable. Route details remain below.';console.warn('Map initialization failed',e)}};
  script.onerror=()=>{$('#map-loading').textContent='The map could not load. Route details remain below.'};
  document.head.appendChild(script)
 }
 const observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){init();observer.disconnect()}},{rootMargin:'500px'});observer.observe($('#route-map'));
 $('#route-select').addEventListener('change',e=>{selected=e.target.value;if(map){map.selected=selected;map.update()}else{updateLabels(routes[selected]);init()}});
 $('#map-view').addEventListener('click',e=>{if(!map)return;map.view=map.view==='route'?'world':'route';e.currentTarget.textContent=map.view==='route'?'World view':'Fit route';map.reset()});
 $('[data-map-zoom="in"]').addEventListener('click',()=>map?.magnify(1.25));$('[data-map-zoom="out"]').addEventListener('click',()=>map?.magnify(.8));$('#map-reset').addEventListener('click',()=>map?.reset());$('#map-play').addEventListener('click',()=>{if(map){map.toggle();playLabel()}});
 $('#route-quote').addEventListener('click',()=>{let r=routes[selected];document.querySelector('[name=origin]').value=r.origin;document.querySelector('[name=destination]').value=r.dest;document.querySelector('input[name=mode][value=Ocean]').checked=true;document.querySelector('[name=origin]').dispatchEvent(new Event('input',{bubbles:true}))});
 document.addEventListener('visibilitychange',()=>map?.wake());
});
})();
