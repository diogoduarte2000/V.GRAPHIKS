/* Original, procedural freight meshes. Native WebGL with a depth-tested
   software renderer for devices without a GPU context. No remote dependencies. */
(()=>{
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), sub=(a,b)=>a.map((v,i)=>v-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const rgb=h=>{let x=parseInt(h.slice(1),16);return [(x>>16&255)/255,(x>>8&255)/255,(x&255)/255]};
const tint=(h,amt)=>{let c=rgb(h).map(n=>Math.round(clamp(n*amt,0,1)*255).toString(16).padStart(2,'0'));return '#'+c.join('')};
const COLORS=['#d53924','#ed6333','#a93624','#e38343','#d2d0c4','#bcbdb3','#3c4548','#676f6b','#9c3429','#f1e7d3'];
class Mesh{
 constructor(){this.data=[];this.bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]}
 tri(a,b,c,hex,hint){let n=unit(cross(sub(b,a),sub(c,a)));if(hint&&dot(n,hint)<0){[b,c]=[c,b];n=n.map(x=>-x)}let cr=rgb(hex);for(let p of [a,b,c]){for(let k=0;k<3;k++){this.bounds[k]=Math.min(this.bounds[k],p[k]);this.bounds[k+3]=Math.max(this.bounds[k+3],p[k])}this.data.push(...p,...n,...cr,1)}}
 quad(a,b,c,d,hex,hint){this.tri(a,b,c,hex,hint);this.tri(a,c,d,hex,hint)}
 box(x,y,z,w,h,d,c){let a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y-h/2,z-d/2],e=[x-w/2,y+h/2,z-d/2],f=[x+w/2,y+h/2,z-d/2],i=[x-w/2,y-h/2,z+d/2],j=[x+w/2,y-h/2,z+d/2],k=[x-w/2,y+h/2,z+d/2],l=[x+w/2,y+h/2,z+d/2];this.quad(i,j,l,k,c,[0,0,1]);this.quad(b,a,e,f,c,[0,0,-1]);this.quad(a,i,k,e,c,[-1,0,0]);this.quad(j,b,f,l,c,[1,0,0]);this.quad(k,l,f,e,c,[0,1,0]);this.quad(a,b,j,i,c,[0,-1,0])}
 rod(a,b,r1,r2,c,segments=12,caps=true){let axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0])),v=cross(axis,u),p=(o,r,t)=>o.map((q,i)=>q+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<segments;i++){let t=i*2*Math.PI/segments,s=(i+1)*2*Math.PI/segments,p1=p(a,r1,t),p2=p(a,r1,s),p3=p(b,r2,s),p4=p(b,r2,t),normal=unit(sub(p1,a));this.quad(p1,p2,p3,p4,c,normal);if(caps){this.tri(a,p1,p2,c,axis.map(v=>-v));this.tri(b,p4,p3,c,axis)}}}
 // Convex planar footprint extruded along Y, works for both winding orders.
 prism(points,y0,y1,c,top=c){const center=points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length],[0,0]);for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],n=[(a[0]+b[0])/2-center[0],0,(a[1]+b[1])/2-center[1]];this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],c,n)}let a=points[0];for(let i=1;i<points.length-1;i++){let b=points[i],d=points[i+1];this.tri([a[0],y1,a[1]],[b[0],y1,b[1]],[d[0],y1,d[1]],top,[0,1,0]);this.tri([a[0],y0,a[1]],[b[0],y0,b[1]],[d[0],y0,d[1]],c,[0,-1,0])}}
 // Loft through arbitrary closed cross-section rings, e.g. tapered hull & cab.
 loft(rings,c,center,cap=true){for(let i=0;i<rings.length-1;i++){let a=rings[i],b=rings[i+1];for(let j=0;j<a.length;j++){let k=(j+1)%a.length,mid=a[j].map((v,n)=>(v+a[k][n]+b[k][n]+b[j][n])/4),n=sub(mid,center);this.quad(a[j],a[k],b[k],b[j],typeof c==='function'?c(i,j):c,n)}}if(cap){for(let which of [0,rings.length-1]){let ring=rings[which],p=ring.reduce((s,v)=>s.map((q,j)=>q+v[j]/ring.length),[0,0,0]);for(let j=0;j<ring.length;j++)this.tri(p,ring[j],ring[(j+1)%ring.length],typeof c==='function'?c(Math.max(0,which-1),j):c,sub(p,center))}}}
}
function container(m,x,y,z,w,h,d,c,detail=true){
 m.box(x,y,z,w,h,d,c);
 const light=tint(c,1.10),dark=tint(c,.73),edge=tint(c,.86);
 // Ribbed steel: alternating inset faces and raised structural ribs. Flat
 // detail panels keep the entire fleet light enough to run on mobile.
 for(let s of [-1,1]){
  const face=z+s*(d/2+.002),n=[0,0,s];
  for(let px=x-w/2+.075;px<x+w/2-.055;px+=Math.max(.09,w/32)){
   const r=.025;
   m.quad([px-r,y-h*.39,face],[px+r,y-h*.39,face],[px+r,y+h*.39,face],[px-r,y+h*.39,face],dark,n);
   m.quad([px+r,y-h*.39,face+s*.001],[px+r+.014,y-h*.39,face+s*.001],[px+r+.014,y+h*.39,face+s*.001],[px+r,y+h*.39,face+s*.001],light,n);
  }
  for(let yy of [-1,1])m.box(x,y+yy*(h/2-.022),face,w,.044,.035,edge);
  for(let xx of [-1,1])m.box(x+xx*(w/2-.014),y,face,.038,h,.038,edge);
  if(detail&&w>1.3){m.box(x-w*.27,y+h*.13,z+s*(d/2+.006),w*.18,h*.16,.008,tint(c,1.27));m.box(x-w*.27,y-h*.05,z+s*(d/2+.008),w*.12,h*.025,.008,edge)}
 }
 for(let s of [-1,1]){
  let xx=x+s*(w/2+.005);
  m.box(xx,y,z,.02,h*.86,.019,edge);
  for(let p of [-.25,.25])m.box(xx+s*.006,y,z+p*d,.018,h*.77,.022,'#777c78');
  for(let sy of [-1,1])m.box(xx,y+sy*h*.32,z,.018,.036,d*.88,edge);
 }
 for(let s of [-1,1])m.box(x,y+h/2+.006,z+s*(d/2-.017),w,.018,.034,edge);
}
function ship(){
 let m=new Mesh();
 // Marine hull modeled as a continuous curved, flared cross-section. The
 // narrow keel, rounded bilge, stern and stem make a closed solid, not plates.
 const stations=[[-7.55,.18,.56],[-7.2,1.12,-.12],[-6.65,1.52,-.65],[-5.7,1.75,-.78],[-3.4,1.84,-.82],[0,1.86,-.84],[3.3,1.82,-.8],[5.3,1.53,-.7],[6.55,1.08,-.42],[7.35,.49,-.07],[7.92,.025,.55]];
 let make=(x,w,k)=>[[x,k,-w*.22],[x,k+.10,-w*.68],[x,-.31,-w*.94],[x,.03,-w],[x,.57,-w*.98],[x,.69,-w*.94],[x,.69,w*.94],[x,.57,w*.98],[x,.03,w],[x,-.31,w*.94],[x,k+.10,w*.68],[x,k,w*.22]].map(p=>[p[0],Math.min(.69,Math.max(k,p[1])),p[2]]);
 let rings=stations.map(s=>make(...s));m.loft(rings,(i,j)=>j===5?'#73736b':j===4||j===6?'#323b3d':j===3||j===7?'#242c30':j===2||j===8?'#d9d5c9':'#ba3525',[0,.15,0],true);
 // Main deck hatch covers, walkway, bulwark and carrier marking.
 m.box(-.25,.727,0,11.4,.09,2.95,'#797b71');
 for(let s of [-1,1]){
  for(let i=0;i<stations.length-1;i++){let a=stations[i],b=stations[i+1];m.rod([a[0],.78,s*a[1]*.92],[b[0],.78,s*b[1]*.92],.022,.022,'#e1dccd',6,false)}
  for(let i=-6.5;i<6.9;i+=.55){let st=stations.findIndex(q=>q[0]>i);if(st<1)continue;let a=stations[st-1],b=stations[st],w=a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0]);m.rod([i,.68,s*w*.91],[i,.85,s*w*.91],.013,.013,'#c7c7ba',5,false)}
  m.box(0,.35,s*1.837,2.2,.12,.028,'#e7e4dc');m.box(-1.16,.35,s*1.826,.16,.12,.026,'#e3412a');
 }
 // Container bays: lower rows, compact upper tiers, accurate proportions.
 let seed=128,rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let a=0;a<8;a++){let x=-4.5+a*1.2;for(let row=0;row<5;row++){let z=(row-2)*.55;if(a===7&&Math.abs(z)>.6)continue;let levels=(a===7?1:a===6?2:2+Math.floor(rnd()*2));for(let l=0;l<levels;l++)container(m,x,.80+.255+l*.54,z,1.15,.50,.51,COLORS[Math.floor(rnd()*COLORS.length)],false)}}
 // Multi-level accommodation block aft. Decks, bridge glazing, radar, stack.
 m.box(-6.0,1.13,0,1.5,.79,2.5,'#e4e6df');
 m.box(-6.0,1.70,0,1.36,.40,2.31,'#ebece6');
 m.box(-5.95,2.02,0,1.56,.24,2.70,'#e1e3dc');
 m.box(-5.93,2.25,0,1.28,.30,2.26,'#d7dedb');
 m.box(-5.15,2.25,0,.052,.23,2.22,'#1c3038');
 m.box(-5.93,2.25,1.14,1.29,.22,.026,'#293b42');m.box(-5.93,2.25,-1.14,1.29,.22,.026,'#293b42');
 for(let s of [-1,1]){for(let i=0;i<4;i++){m.box(-6.5+i*.32,1.38,s*1.26,.14,.12,.02,'#3b4547');m.box(-6.46+i*.30,1.70,s*1.17,.12,.10,.018,'#53636a')}m.box(-6.2,1.08,s*1.29,.53,.19,.12,'#e86b34');m.box(-6.2,1.14,s*1.34,.40,.09,.10,'#ed924b')}
 for(let j=-4;j<=4;j++)m.box(-5.119,2.25,j*.225,.025,.26,.027,'#e5e6df');
 m.box(-5.93,2.48,0,1.47,.12,2.52,'#f1f0e9');
 m.box(-6.55,2.63,-.52,.47,.40,.49,'#dc4529');m.box(-6.55,2.86,-.52,.48,.12,.51,'#20272b');
 m.rod([-5.91,2.54,.18],[-5.91,3.35,.18],.043,.028,'#b8beb9',10);m.rod([-6.22,3.14,-.38],[-6.22,3.14,.72],.022,.022,'#e3e1d8',8);m.box(-5.91,3.3,.18,.37,.075,.16,'#e4e4dd');m.rod([-5.91,3.29,.18],[-5.91,3.62,.18],.016,.009,'#b5b6ae',6);
 // Foredeck: hatches, anchors, winches, bollards, handrails and navigation mast.
 m.box(5.83,.77,0,.95,.15,.76,'#999a8d');m.box(6.6,.76,0,.51,.12,.53,'#797c70');
 for(let s of [-1,1]){for(let x of [5.45,6.1]){m.rod([x,.72,s*.86],[x,.92,s*.86],.075,.075,'#383f3d',12);m.rod([x,.92,s*.86],[x,.965,s*.86],.12,.12,'#292f2f',12)}m.rod([5.95,.89,s*.34],[6.45,.89,s*.34],.10,.10,'#484b45',14)}
 m.rod([6.91,.73,0],[6.91,1.61,0],.039,.025,'#e1ded1',8);m.rod([6.91,1.48,-.42],[6.91,1.48,.42],.022,.022,'#d1d1c6',8);
 // Stern propulsion, steering gear and recessed anchor fittings.
 m.rod([-7.30,-.46,0],[-6.57,-.46,0],.09,.12,'#66615a',16);
 m.rod([-7.42,-.46,0],[-7.27,-.46,0],.105,.10,'#a58154',18);
 for(let j=0;j<4;j++){let t=j*Math.PI/2+.24,at=(r,a,x)=>[x,-.46+r*Math.cos(t+a),r*Math.sin(t+a)];m.quad(at(.075,-.25,-7.40),at(.37,-.20,-7.43),at(.41,.19,-7.38),at(.15,.43,-7.31),'#a48c63',[-1,0,0]);m.quad(at(.075,-.25,-7.39),at(.15,.43,-7.30),at(.41,.19,-7.37),at(.37,-.20,-7.42),'#8f714c',[1,0,0])}
 m.box(-7.49,-.38,0,.18,.72,.10,'#a0392c');
 for(let sign of [-1,1]){
  const a=sign*1.27;m.box(6.10,.28,a,.32,.27,.055,'#20272b');
  m.rod([6.10,.38,a+sign*.042],[6.10,.06,a+sign*.042],.027,.025,'#b1b2aa',8);
  m.rod([5.96,.12,a+sign*.052],[6.24,.12,a+sign*.052],.028,.028,'#b1b2aa',8);
  m.rod([5.96,.12,a+sign*.052],[5.91,.23,a+sign*.052],.025,.018,'#b1b2aa',8);m.rod([6.24,.12,a+sign*.052],[6.29,.23,a+sign*.052],.025,.018,'#b1b2aa',8)
 }
 return m;
}
function truck(){
 let m=new Mesh(),red='#db3d27',dark='#252e31',white='#e1e0d7';
 // Chassis and fifth wheel; full-sized semi-trailer behind a sculpted cab.
 m.box(-.85,.61,0,11.2,.22,1.63,'#313b3d');m.box(-1.7,.85,0,8.35,.16,1.7,'#656963');container(m,-2.05,1.87,0,8.4,1.95,2.05,white,true);
 m.box(-2.05,.80,0,8.55,.09,2.08,'#4b5252');
 // Chamfered cab with a stepped roof and sloped windshield.
 const cabRing=(x,low,high,w)=>[[x,low,-w*.80],[x,low,-w*.40],[x,low,w*.40],[x,low,w*.80],[x,low+.22,w],[x,high-.18,w],[x,high,w*.80],[x,high,-w*.80],[x,high-.18,-w],[x,low+.22,-w]];
 m.loft([cabRing(2.35,.69,2.92,.94),cabRing(2.68,.67,3.04,1.00),cabRing(3.96,.68,3.04,1.00),cabRing(4.55,.68,2.62,.98),cabRing(4.71,.75,2.36,.93)],red,[3.55,1.8,0],true);
 // Wheel arch mouldings, side glazing, windshield and door seams.
 for(let s of [-1,1]){
  const z=s*1.006,n=[0,0,s];
  m.quad([2.77,2.04,z],[3.92,2.04,z],[4.19,2.60,z],[2.77,2.60,z],'#344953',n);
  m.box(3.10,1.71,z,.18,.048,.025,'#242a2b');m.box(4.12,1.83,z,.017,.89,.018,'#9b3123');
  m.box(3.92,2.16,s*1.31,.24,.31,.14,'#252b2e');m.rod([3.92,2.07,z],[3.92,2.07,s*1.29],.035,.035,'#353d3c',10);
  m.box(3.14,1.06,s*1.07,.62,.18,.12,'#a4a7a5');m.box(3.12,.86,s*1.06,.62,.13,.12,'#353b3b');
  m.box(.8,.73,s*.85,1.25,.43,.32,'#b6b9b3');m.box(-.05,.62,s*.90,.36,.19,.14,'#bdc1bb')
 }
 // The windscreen follows both the vertical front and sloped roof transition.
 for(let z of [-1,1]){
  const a=z*.025,b=z*.77;
  m.quad([4.735,1.98,a],[4.735,1.98,b],[4.735,2.31,b],[4.735,2.31,a],'#30454e',[1,0,0]);
  m.quad([4.735,2.31,a],[4.735,2.31,b],[4.584,2.58,b*.94],[4.584,2.58,a],'#405864',[1,.5,0]);
  m.rod([4.746,2.04,z*.12],[4.746,2.14,z*.60],.014,.014,'#242b2d',6);
 }
 m.rod([4.744,1.98,0],[4.744,2.31,0],.024,.024,'#a93525',8);
 m.rod([4.744,2.31,0],[4.593,2.58,0],.024,.024,'#a93525',8);
 m.box(4.72,1.39,0,.05,.54,1.68,'#232a2b');
 for(let i=0;i<6;i++)m.box(4.756,1.17+i*.085,0,.025,.022,1.53,'#8b9190');
 m.box(4.76,.86,0,.14,.25,1.86,'#343c3e');
 for(let z of [-.75,.75]){m.box(4.835,.96,z,.045,.145,.29,'#e9eadb');m.box(4.852,1.04,z,.028,.025,.25,'#f0ad55')}
 // Five axles with beveled tyres, rims, hubs, and lug nuts.
 for(let a of [-5.08,-4.00,-2.92,1.55,3.95])for(let s of [-1,1]){
  const zz=s*1.00,inside=s*.66,outer=s*1.19;
  m.rod([a,.51,inside],[a,.51,zz],.51,.51,'#181c1d',32);
  m.rod([a,.51,zz],[a,.51,outer],.51,.465,'#252b2d',32);
  m.rod([a,.51,outer],[a,.51,s*1.208],.29,.28,'#a6adae',24);
  m.rod([a,.51,s*1.212],[a,.51,s*1.245],.12,.11,'#677173',20);
  for(let j=0;j<8;j++){let t=j*Math.PI/4;m.rod([a+.19*Math.cos(t),.51+.19*Math.sin(t),s*1.212],[a+.19*Math.cos(t),.51+.19*Math.sin(t),s*1.232],.026,.025,'#535b5c',8)}
 }
 m.box(-6.27,.85,0,.13,.21,2.06,'#383f40');for(let z of [-.80,.80])m.box(-6.35,.85,z,.035,.15,.25,'#d63c27');
 // Individual wheel arches, anti-spray flaps, side protection and bumper markings.
 for(let sign of [-1,1]){
  for(let x of [-5.08,-4.0,-2.92]){for(let k=0;k<8;k++){let a=Math.PI*k/8,b=Math.PI*(k+1)/8,p=(t,r,z)=>[x+Math.cos(t)*r,.51+Math.sin(t)*r,z];m.quad(p(a,.55,sign*.91),p(b,.55,sign*.91),p(b,.55,sign*1.23),p(a,.55,sign*1.23),'#444b4c',[0,1,0])}m.box(x-.56,.37,sign*1.06,.07,.45,.32,'#252b2d')}
  m.box(-.84,.64,sign*1.01,2.7,.12,.08,'#9b9f9e');m.box(-.84,.42,sign*1.01,2.7,.10,.08,'#929896');m.box(3.13,.97,sign*1.08,.56,.035,.20,'#b7bcb8');m.box(3.13,.79,sign*1.08,.56,.04,.20,'#a0a6a4')
 }
 m.box(4.85,.88,0,.026,.13,.36,'#e7e4dc');m.box(-6.36,.88,0,.026,.11,.32,'#ece8de');
 return m;
}
function aircraft(){
 let m=new Mesh(),white='#e1e3e0',gray='#9da7a9',red='#dd452a';
 // Rounded cargo fuselage with independent nacelles, swept wings and tail.
 const sections=[[-6.5,.018],[-6.15,.15],[-5.65,.33],[-5.05,.57],[-4.3,.78],[-3.65,.84],[3.65,.84],[4.35,.80],[5.0,.62],[5.55,.36],[5.85,.13],[5.98,.006]];
 for(let i=0;i<sections.length-1;i++){let a=sections[i],b=sections[i+1];m.rod([a[0],1.43,0],[b[0],1.43,0],a[1],b[1],white,48,false)}
 for(let s of [-1,1]){
  // Swept tapered airfoil sections with rounded leading edge and gradual dihedral.
  const airfoil=(z,le,te,y,th)=>{
   let d=le-te;
   return [[le,y,s*z],[le-d*.14,y+th*.68,s*z],[le-d*.36,y+th,s*z],[te+d*.15,y+th*.31,s*z],[te,y,s*z],[te+d*.26,y-th*.22,s*z],[le-d*.21,y-th*.48,s*z]]
  };
  m.loft([airfoil(.57,1.67,-1.47,1.24,.16),airfoil(1.8,.58,-2.14,1.29,.12),airfoil(3.55,-.89,-2.98,1.41,.077),airfoil(5.45,-2.66,-3.47,1.60,.028)],(i,j)=>j<4?'#dce1df':'#a3adaf',[-.7,1.3,s*2.6],true);
  m.prism([[-3.43,s*5.38],[-2.68,s*5.38],[-3.00,s*5.70],[-3.64,s*5.70]],1.57,1.96,red,'#ed6742');
  
  m.prism([[-4.85,s*.54],[-5.95,s*2.39],[-6.7,s*2.34],[-6.08,s*.4]],1.64,1.76,gray,'#e1e3df');
  // Engine pylons and rounded fan nacelles; open intake and fan blades.
  let z=s*2.54;m.box(-.2,.98,z,.48,.6,.17,'#abaeaa');m.rod([-1.15,.82,z],[.47,.82,z],.41,.57,red,36,false);m.rod([.47,.82,z],[.74,.82,z],.57,.53,'#cdd0cd',36,false);m.rod([.74,.82,z],[.78,.82,z],.53,.39,'#666f71',36,false);m.rod([.48,.82,z],[.78,.82,z],.36,.39,'#242c30',36,false);
  m.rod([.53,.82,z],[.64,.82,z],.31,.31,'#323a3f',36);m.rod([.72,.82,z],[.83,.82,z],.13,.086,'#aab0af',22);
  for(let j=0;j<14;j++){let t=j*Math.PI*2/14,p=[.725,.82+Math.cos(t)*.32,z+Math.sin(t)*.32],p2=[.725,.82+Math.cos(t+.15)*.32,z+Math.sin(t+.15)*.32];m.tri([.735,.82,z],p,p2,'#a0a6a6',[1,0,0])}
  // Cargo door panels rather than passenger cabin windows.
  for(let x of [-3.6,2.75]){let z2=s*.844;for(let yy of [1.22,1.75])m.box(x,yy,z2,.69,.018,.016,'#a1aaa8');for(let xx of [-.34,.34])m.box(x+xx,1.48,z2,.02,.53,.016,'#a1aaa8')}
  // Cockpit glazing projected onto the actual tapered fuselage surface.
  const surface=(x,t)=>{
   let i=sections.findIndex((a,k)=>k<sections.length-1&&x>=a[0]&&x<=sections[k+1][0]),a=sections[i],b=sections[i+1],r=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+.025;
   return [x,1.43+r*Math.sin(t),s*r*Math.cos(t)]
  };
  for(let [x0,x1] of [[4.39,4.62],[4.65,4.90],[4.93,5.16]])for(let [t0,t1] of [[.33,.53],[.53,.76]])m.quad(surface(x0,t0),surface(x1,t0),surface(x1,t1),surface(x0,t1),'#344a54',[.35,.4,s]);
  m.box(-.75,1.54,s*.846,1.8,.12,.014,'#df492d');
 }
 // Solid swept vertical tail, not an open two-face panel.
 const finA=[[-6.16,1.65,-.11],[-3.65,1.65,-.11],[-5.02,4.0,-.07],[-5.62,4.0,-.07]],finB=finA.map(p=>[p[0],p[1],-p[2]]);
 m.quad(...finA,red,[0,0,-1]);m.quad(...finB,red,[0,0,1]);for(let j=0;j<4;j++)m.quad(finA[j],finA[(j+1)%4],finB[(j+1)%4],finB[j],red);
 for(let [x,z] of [[-.8,.92],[-.8,-.92],[4.1,0]]){
  m.rod([x,z===0?.87:1.28,z],[x,.34,z],.075,.06,'#929d9e',10);
  for(let s of [-1,1]){m.rod([x,.30,z+s*.10],[x,.30,z+s*.25],.30,.30,'#202729',24);m.rod([x,.30,z+s*.25],[x,.30,z+s*.27],.15,.15,'#aeb4b6',18)}
 }
 return m;
}
const factory={ocean:ship,road:truck,air:aircraft},cache={};
function getModel(k){
 if(cache[k])return cache[k];
 const mesh=factory[k](),d=new Float32Array(mesh.data);mesh.data=d;
 // Fit projections with a precomputed set of extreme vertices, not every triangle every frame.
 // Preserve exact axis extrema and 162 other directions; add a 2% conservative padding.
 const points=new Map();
 for(let p=-Math.PI/2;p<=Math.PI/2+.001;p+=Math.PI/8)for(let y=0;y<2*Math.PI-.001;y+=Math.PI/8){
  let x=Math.cos(p)*Math.cos(y),v=Math.sin(p),z=Math.cos(p)*Math.sin(y),best=-Infinity,idx=0;
  for(let i=0;i<d.length;i+=10){const score=d[i]*x+d[i+1]*v+d[i+2]*z;if(score>best){best=score;idx=i}}
  points.set(idx,[d[idx],d[idx+1],d[idx+2]]);
 }
 mesh.fitPoints=Float32Array.from([...points.values()].flat());return cache[k]=mesh;
}
const light=unit([.32,.81,.61]),fill=unit([-.62,.35,-.67]);
function look(ya,pi){const z=[Math.sin(ya)*Math.cos(pi),Math.sin(pi),Math.cos(ya)*Math.cos(pi)],x=unit(cross([0,1,0],z)),y=cross(z,x);return {x,y,z}}
function camera(mesh,ya,pi,w,h,zoom){
 let r=look(ya,pi),b=mesh.bounds,center=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 // Fit every vertex after rotation, so no wing, mast or bow is clipped.
 for(let i=0,d=mesh.fitPoints;i<d.length;i+=3){let px=d[i]-center[0],py=d[i+1]-center[1],pz=d[i+2]-center[2],x=px*r.x[0]+py*r.x[1]+pz*r.x[2],y=px*r.y[0]+py*r.y[1]+pz*r.y[2];minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
 let scale=Math.min(w*.84/(maxX-minX||1),h*.78/(maxY-minY||1))*zoom;
 return {...r,center,scale,cx:w/2-(minX+maxX)/2*scale,cy:h/2+(minY+maxY)/2*scale,ground:b[1]-.025};
}
const VS='attribute vec3 p;attribute vec3 n;attribute vec4 col;uniform mat4 mvp;uniform vec3 viewDir;varying vec4 v;void main(){float a=max(0.0,dot(normalize(n),normalize(vec3(.32,.81,.61))));float b=max(0.0,dot(normalize(n),normalize(vec3(-.62,.35,-.67))));float spec=pow(max(0.0,dot(normalize(n),normalize(normalize(vec3(.32,.81,.61))+viewDir))),22.0)*.10;v=vec4(min(vec3(1.),col.rgb*(.52+.46*a+.16*b)+vec3(spec)),col.a);gl_Position=mvp*vec4(p,1.0);}';
const FS='precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}';
class FleetViewer {
 constructor(canvas,kind,hero=false){
  this.canvas=canvas;this.kind=kind;this.hero=hero;this.yaw=this.yawTo=.53;this.pitch=this.pitchTo=.32;this.zoom=this.zoomTo=1;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.auto=!this.reduced;this.active=true;this.dirty=true;this.frame=0;this.last=0;this.clock=0;
  let gl;try{gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(gl)this.initGL(gl)}catch(e){console.warn('WebGL unavailable:',e.message);gl=null}
  if(!gl){this.gl=null;this.ctx=canvas.getContext('2d');if(!this.ctx){let fresh=canvas.cloneNode(true);canvas.replaceWith(fresh);this.canvas=canvas=fresh;this.ctx=fresh.getContext('2d')}this.soft=document.createElement('canvas');this.sctx=this.soft.getContext('2d');canvas.parentElement.classList.add('software');if(!this.ctx||!this.sctx)throw Error('Canvas context unavailable')}
  this.setKind(kind);
  canvas.addEventListener('pointerdown',e=>{this.drag=true;this.auto=false;this.px=e.clientX;this.py=e.clientY;canvas.setPointerCapture(e.pointerId);this.wake()});
  canvas.addEventListener('pointermove',e=>{if(!this.drag)return;this.yawTo+=(e.clientX-this.px)*.011;this.pitchTo=clamp(this.pitchTo+(e.clientY-this.py)*.006,.09,1.18);this.px=e.clientX;this.py=e.clientY;this.wake()});
  const release=()=>{this.drag=false;this.wake()};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' '].includes(e.key)){e.preventDefault();if(e.key===' '){this.toggle();return}this.auto=false;if(e.key==='ArrowLeft')this.yawTo-=.24;if(e.key==='ArrowRight')this.yawTo+=.24;if(e.key==='ArrowUp')this.pitchTo=clamp(this.pitchTo+.12,.09,1.18);if(e.key==='ArrowDown')this.pitchTo=clamp(this.pitchTo-.12,.09,1.18);if(e.key==='+'||e.key==='=')this.magnify(1.13);if(e.key==='-')this.magnify(.88);if(e.key==='Home')this.reset();this.wake()}});
  new IntersectionObserver(es=>{this.active=es[0].isIntersecting;if(this.active)this.wake()},{rootMargin:'80px'}).observe(canvas);
  new ResizeObserver(()=>this.wake()).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.wake()});
  this.wake();
 }
 initGL(gl){this.gl=gl;let compile=(type,source)=>{let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};let p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,VS));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);this.p=p;this.mvp=gl.getUniformLocation(p,'mvp');this.viewDir=gl.getUniformLocation(p,'viewDir');this.buff=gl.createBuffer();this.attribs=['p','n','col'].map(n=>gl.getAttribLocation(p,n));gl.enable(gl.DEPTH_TEST)}
 setKind(k){this.kind=k;this.mesh=getModel(k);if(this.gl){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.buff);gl.bufferData(gl.ARRAY_BUFFER,this.mesh.data,gl.STATIC_DRAW)}let playing=this.auto;this.reset();this.auto=playing;this.wake()}
 reset(){this.yawTo=.53;this.pitchTo=.32;this.zoomTo=1;this.auto=!this.reduced;this.clock=0;this.wake()}
 rotate(n){this.auto=false;this.yawTo+=n;this.wake()}
 magnify(n){this.auto=false;this.zoomTo=clamp(this.zoomTo*n,.75,1.5);this.wake()}
 toggle(){this.auto=!this.auto;this.wake();return this.auto}
 wake(){this.dirty=true;if(!this.frame&&this.active!==false&&!document.hidden)this.frame=requestAnimationFrame(t=>this.loop(t))}
 loop(t){this.frame=0;if(!this.active||document.hidden)return;let dt=Math.min(80,this.last?t-this.last:16);this.last=t;let w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(!w||!h)return;
  if(this.auto){this.clock+=dt;this.yawTo+=dt*.000105}
  let motion=Math.abs(this.yawTo-this.yaw)+Math.abs(this.pitchTo-this.pitch)+Math.abs(this.zoomTo-this.zoom);this.yaw+=(this.yawTo-this.yaw)*.24;this.pitch+=(this.pitchTo-this.pitch)*.24;this.zoom+=(this.zoomTo-this.zoom)*.24;
  if(this.dirty||motion>.0008){if(this.gl||!this.rendered||t-this.rendered>32||!this.auto){this.rendered=t;this.draw(w,h);this.dirty=false}}
  if(this.auto||motion>.0008||this.dirty)this.frame=requestAnimationFrame(t=>this.loop(t))
 }
 draw(w,h){let c=this.canvas,dpr=Math.min(devicePixelRatio||1,this.gl?2:1.55);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  let cam=camera(this.mesh,this.yaw,this.pitch,w,h,this.zoom);
  if(this.gl)this.drawGL(w,h,cam);else this.drawSoftware(w,h,cam,dpr);
 }
 drawGL(w,h,cam){let gl=this.gl,c=this.canvas,{x,y,z,center,scale,cx,cy}=cam;
  gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p);
  let mx=2*scale/w,my=2*scale/h,sz=.06,mat=new Float32Array([x[0]*mx,y[0]*my,-z[0]*sz,0,x[1]*mx,y[1]*my,-z[1]*sz,0,x[2]*mx,y[2]*my,-z[2]*sz,0,2*cx/w-1-dot(center,x)*mx,1-2*cy/h-dot(center,y)*my,dot(center,z)*sz,1]);
  gl.uniformMatrix4fv(this.mvp,false,mat);gl.uniform3fv(this.viewDir,new Float32Array(z));gl.bindBuffer(gl.ARRAY_BUFFER,this.buff);this.attribs.forEach((v,i)=>{gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,i===2?4:3,gl.FLOAT,false,40,[0,12,24][i])});gl.drawArrays(gl.TRIANGLES,0,this.mesh.data.length/10);
 }
 drawSoftware(w,h,cam,dpr){
  const maxPixels=570000,f=Math.min(dpr,Math.sqrt(maxPixels/(w*h))),W=Math.max(2,Math.round(w*f)),H=Math.max(2,Math.round(h*f)),c=this.canvas,ctx=this.ctx;
  if(this.soft.width!==W||this.soft.height!==H){this.soft.width=W;this.soft.height=H;this.image=this.sctx.createImageData(W,H);this.depth=new Float32Array(W*H)}
  if(!this.image){this.image=this.sctx.createImageData(W,H);this.depth=new Float32Array(W*H)}
  // Transparent image and true per-pixel depth. This eliminates the previous
  // painter's algorithm's intersecting hulls, wheels and disappearing windows.
  let pix=this.image.data;pix.fill(0);this.depth.fill(-Infinity);let D=this.depth,dat=this.mesh.data,{x,y,z,center,scale,cx,cy}=cam;let S=scale*f,CX=cx*f,CY=cy*f,half=unit([light[0]+z[0],light[1]+z[1],light[2]+z[2]]);
  let project=(i)=>{let a=dat[i]-center[0],b=dat[i+1]-center[1],c=dat[i+2]-center[2];return [CX+(a*x[0]+b*x[1]+c*x[2])*S,CY-(a*y[0]+b*y[1]+c*y[2])*S,a*z[0]+b*z[1]+c*z[2]]};
  for(let i=0;i<dat.length;i+=30){let n=[dat[i+3],dat[i+4],dat[i+5]],a=project(i),b=project(i+10),c=project(i+20),ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.001)continue;
   let xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));if(xmin>xmax||ymin>ymax)continue;
   let sh=.52+.46*Math.max(0,dot(n,light))+.16*Math.max(0,dot(n,fill)),sp=Math.pow(Math.max(0,dot(n,half)),22)*.10,R=Math.round(clamp(dat[i+6]*sh+sp,0,1)*255),G=Math.round(clamp(dat[i+7]*sh+sp,0,1)*255),B=Math.round(clamp(dat[i+8]*sh+sp,0,1)*255);
   let ustep=(by-cy)/den,vstep=(cy-ay)/den,uy=(cx-bx)/den,vy=(ax-cx)/den,uz=a[2]-c[2],vz=b[2]-c[2];let u0=ustep*(xmin+.5-cx)+uy*(ymin+.5-cy),v0=vstep*(xmin+.5-cx)+vy*(ymin+.5-cy);
   for(let yy=ymin;yy<=ymax;yy++){let u=u0,v=v0,idx=yy*W+xmin;for(let xx=xmin;xx<=xmax;xx++,idx++,u+=ustep,v+=vstep){if(u>=-.00005&&v>=-.00005&&u+v<=1.00005){let dep=c[2]+u*uz+v*vz;if(dep>D[idx]){D[idx]=dep;let off=idx*4;pix[off]=R;pix[off+1]=G;pix[off+2]=B;pix[off+3]=255}}}u0+=uy;v0+=vy}
  }
  this.sctx.putImageData(this.image,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  // Soft studio contact shadow positioned underneath the model.
  let gy=cy-(cam.ground-center[1])*y[1]*scale,rx=Math.min(w*.40,(this.mesh.bounds[3]-this.mesh.bounds[0])*scale*.42);
  ctx.save();ctx.translate(w/2,gy+4);ctx.scale(1,.17+this.pitch*.17);let grad=ctx.createRadialGradient(0,0,0,0,0,Math.max(1,rx));grad.addColorStop(0,'rgba(24,22,18,.29)');grad.addColorStop(.55,'rgba(24,22,18,.14)');grad.addColorStop(1,'rgba(24,22,18,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,rx,0,Math.PI*2);ctx.fill();ctx.restore();ctx.imageSmoothingEnabled=true;ctx.drawImage(this.soft,0,0,w,h);
 }
}
window.FleetViewer=FleetViewer;
})();
