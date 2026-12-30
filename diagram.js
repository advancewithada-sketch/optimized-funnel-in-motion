// The card IDs match the original Funnel in Motion diagram.
const mapData={},routes={},mapView=$('mapView'),world=$('world'),wire=$('wiring');
const mapWidth=1400,offset=176,spanX=1166,xx=t=>offset+spanX*t;
let mapHeight=720,scaleFit=1,userScale=1,shiftX=0,shiftY=0,followX=0,followY=0,dragging=null,hoverKey='',activeKey='',lastMapMode=null,moveLock=false;
const missing=['i_fcc','i_bt','i_vip','a_digest','a_sop','a_sym','a_nudge'];
const prices={bt:'Example consultation',vip:'Example workshop',build:'Example project',coach:'Example coaching',obm:'Example support',coo:'Example retainer',refer:'Returns to Attract'};
const normalize=id=>['jobs','recap'].includes(id)?'guides':id;
function mapNode(id,stage,x,row,width,name,smallPrint='',type=''){
 const card={id,stage,x:xx(x),row,w:width,name,smallPrint,type};
 mapData[id]=card;
}
const tops=[
 ['site','Website'],['tt','TikTok'],['yt','YouTube'],['li','LinkedIn'],['ig','Instagram'],['sub','Substack'],['pin','Pinterest'],['meta','Meta ads'],['src_other','Unknown'],['ref','Referral'],['cold_email','Email outreach']
];
tops.forEach(([k,t],i)=>mapNode(k,0,(i+.5)/11,0,98,t,k==='cold_email'?'Example only':'','sourceBox'));
mapNode('quiz',1,.09,1,166,'Quiz','Example quiz');
mapNode('guides',1,.273,1,194,'Resources','Example resources');
mapNode('pg',1,.466,1,188,'Offer guide','Example offer');
mapNode('mc',1,.646,1,190,'Webinar','Example event');
mapNode('fcc',1,(1125-offset)/spanX,1,174,'Discovery Call','Discovery call');
const intake=[['i_quiz','Quiz'],['a_scout','Resource A'],['a_recap','Weekly Resource B'],['i_pg','Offer guide'],['i_web','Webinar'],['i_fcc','Discovery Call'],['i_bt','Consultation']];
intake.forEach(([id,n],i)=>mapNode(id,2,.066+i*.139,2,149,n+' intake','','intake'));
mapNode('a_digest',2,.083,3-.205,166,'Resource F','','slim');
mapNode('a_sym',2,.234,3-.205,166,'Resource D','','slim');
mapNode('a_nudge',2,.083,3+.205,166,'Resource E','','slim');
mapNode('a_sop',2,.234,3+.205,166,'Resource C','','slim');
mapNode('news',2,.5,3,277,'Newsletter','Example follow-up');
mapNode('dead',2,.71,3,154,'No further action','No next action');
mapNode('i_vip',2,.861,3,145,'Workshop intake','','intake');
mapNode('bt',3,.5,4,280,'Consultation Session',prices.bt);
mapNode('vip',3,.244,5,199,'Workshop',prices.vip);
mapNode('build',3,.5,5,245,'Project build','Dashboard + migration');
mapNode('coach',3,.756,5,233,'Coaching',prices.coach);
mapNode('obm',3,.35,7,258,'Support plan',prices.obm);
mapNode('coo',3,.65,7,256,'Retainer',prices.coo);
mapNode('refer',4,.5,8,275,'Referred someone',prices.refer);
// Synthetic side branch; not evidence of an actual outreach account.
const emailBranch=Object.freeze({
 cold_email:{stage:0,row:0,name:'Email outreach',note:'Example channel',headline:'Example outreach',coverage:'Fictional route',description:'A possible source of new contacts.'},
 positive_reply:{stage:1,row:1,name:'Positive reply',note:'Example response',headline:'Example reply',coverage:'Fictional route',description:'A contact may express interest.'},
 dashboard_offer:{stage:3,row:6,name:'Dashboard build',note:'Example suboffer',headline:'Example dashboard build',coverage:'Fictional route',description:'A possible offer, not confirmed purchase.'}
});
mapNode('positive_reply',1,(1299-offset)/spanX,1,148,emailBranch.positive_reply.name,emailBranch.positive_reply.note);
mapNode('dashboard_offer',3,.66,6,230,emailBranch.dashboard_offer.name,emailBranch.dashboard_offer.note);
mapNode('system_migration',3,.34,6,218,'System migration','Example suboffer');

const colors=stages.map(s=>s.color);
const mapRouteList=[
 'site:quiz','site:pg','tt:guides','yt:guides','ig:pg','ig:mc','ig:fcc','ig:i_bt',
 'guides:a_digest','guides:a_sym','guides:a_nudge','guides:a_sop','pg:fcc','vip:i_vip','i_web:bt','quiz:i_quiz','guides:a_scout','guides:a_recap','pg:i_pg','mc:i_web','fcc:i_fcc',
 'i_quiz:news','a_scout:news','a_recap:news','i_pg:news','i_web:news','i_fcc:news',
 'news:dead','news:bt','i_bt:bt','bt:vip','bt:build','bt:coach','bt:obm','bt:coo',
 'vip:obm','vip:coo','build:obm','build:coo','coach:obm','coach:coo','obm:refer','coo:refer','refer:ref','cold_email:positive_reply','positive_reply:dashboard_offer','build:dashboard_offer','build:system_migration'
];
const idPair=(a,b)=>normalize(a)+':'+normalize(b);
const observed=new Set();
function routesOf(id){
 const route=stories[id].path.filter(p=>!p.still).map(p=>normalize(p.id));
 return route.slice(1).map((b,i)=>idPair(route[i],b)).filter(pair=>{const [a,b]=pair.split(':');return a!==b})
}
all.forEach(id=>routesOf(id).forEach(v=>observed.add(v)));
if(leads.some(l=>l.referred))observed.add('refer:ref');
const mapKeys=[...new Set([...mapRouteList,...observed])];
const logo={
 cold_email:icon('mail'),
 site:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12H22"/></svg>',
 li:'<strong style="background:#1677ce;color:white">in</strong>',
 sub:'<svg viewBox="0 0 24 24" fill="#ff7328"><path d="M3 2h18v2H3zm0 4h18v2H3zm0 4h18v12l-9-5-9 5z"/></svg>',
 meta:'<b style="font-size:25px;color:#68a2ff">∞</b>',
 pin:'<strong style="color:white;background:#ec1640;border-radius:50%">P</strong>',
 src_other:'<strong>?</strong>',ref:icon('users'),
 ig:'<strong class="igram">◎</strong>',tt:'<strong class="tt">♪</strong>',yt:'<strong class="tube">▶</strong>'
};
const svgEl=(tag,attrs,parent)=>{
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,val] of Object.entries(attrs))e.setAttribute(key,val);parent.append(e);return e
}
function highlight(id){
 hoverKey=id;
 const close=new Set([id]);
 for(const rt of Object.values(routes)){
  const related=rt.a===id||rt.b===id;
  if(related){close.add(rt.a);close.add(rt.b)}
  rt.el.classList.toggle('related',related);
  rt.el.classList.toggle('unrelated',!!id&&!related);
 }
 for(const n of Object.values(mapData))n.el.classList.toggle('muted',!!id&&!close.has(n.id))
}
function shortNameFor(id){return mapData[id]?.name||'Example source'}
function mapCard(n){
 const b=document.createElement('button');n.el=b;
 b.className='mapCard '+n.type+(missing.includes(n.id)?' missing':'')+(['pin','meta','dead'].includes(n.id)?' idle':'');
 b.style.setProperty('--tint',n.id==='dead'?'#ff8e86':colors[n.stage]);
 b.style.left=n.x+'px';b.style.width=n.w+'px';
 b.innerHTML='<span class="mapName">'+(logo[n.id]?'<span class="logoBox">'+logo[n.id]+'</span>':'')+html(n.name)+'</span>'+(n.smallPrint?'<span class="mapNote">'+html(n.smallPrint)+'</span>':'');
 b.setAttribute('aria-label',shortNameFor(n.id)+', show connections');
 b.onclick=()=>{if(!moveLock)openCard(n.id)};
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!dragging)highlight(n.id)};
 b.onpointerleave=()=>highlight('');
 b.onfocus=()=>{highlight(n.id);if(b.matches(':focus-visible'))focusMap(n.x,n.y)};
 b.onblur=()=>highlight('');
 $('blocks').append(b)
}
const rails=stages.map((s,i)=>{
 const b=document.createElement('button');b.className='mapStage';b.style.setProperty('--tint',s.color);
 b.innerHTML='<em>0'+(i+1)+'</em><b>'+s.name+'</b><span>'+s.amount+' '+s.label.toLowerCase()+'</span>';
 b.onclick=()=>show(true,i);$('blocks').append(b);return b
})
Object.values(mapData).forEach(mapCard);
const shortName=shortNameFor;
function openCard(id){
 const n=mapData[id],s=stages[n.stage];
 if(typeof publicMode!=='undefined'&&publicMode==='setup'){openPublicSource(id);return}
 const links=mapKeys.filter(k=>k.startsWith(id+':')||k.endsWith(':'+id));
 const section=(heading,keys)=>!keys.length?'':'<h3>'+heading+'</h3><div class="chipList">'+keys.map(key=>{
  const [a,b]=key.split(':'),other=id===a?b:a;
  return '<button data-card="'+other+'" class="'+(observed.has(key)?'solid':'possible')+'">'+html(shortName(other))+'</button>'
 }).join('')+'</div>';
 const contacts=ids.filter(i=>stories[i].path.some(p=>normalize(p.id)===id));
 modal('<div class="nodeDetail" style="--c:'+s.color+'"><span class="source">'+s.name+' / Fictional sample</span><h2 id="dialogTitle">'+html(shortName(id))+'</h2><p>Example funnel node, not a live account.</p>'+section('Comes from',links.filter(x=>x.endsWith(':'+id)))+section('Leads to',links.filter(x=>x.startsWith(id+':')))+(contacts.length?'<h3>Example journeys</h3><div class="chipList">'+contacts.map(i=>'<button data-person="'+i+'">'+icon('play')+html(stories[i].l.name)+'</button>').join('')+'</div>':'')+'<button class="primary" id="setupSource">Configure my own source</button></div>');
 $('content').querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>{ $('dialog').close();openCard(el.dataset.card)});
 $('content').querySelectorAll('[data-person]').forEach(el=>el.onclick=()=>{$('dialog').close();playlist(el.dataset.person)});
 $('setupSource').onclick=()=>{$('dialog').close();setPublicMode('setup');openPublicSource(id)};
}
// Route long jumps outside intermediate rows. Rounded bends have the same
// coordinates for the visible stroke, arrow and moving contact.
function rounded(ps){
 let d='M'+ps[0].join(' ');
 for(let i=1;i<ps.length-1;i++){
  const [x,y]=ps[i],a=ps[i-1],b=ps[i+1];
  const trim=p=>{const dx=p[0]-x,dy=p[1]-y,k=Math.min(.45,13/(Math.hypot(dx,dy)||1));return [x+dx*k,y+dy*k]};
  d+=' L'+trim(a).join(' ')+' Q'+x+' '+y+' '+trim(b).join(' ')
 }
 return d+' L'+ps.at(-1).join(' ')
}
function routePath(k,a,b){
 let x=a.x,y=a.y+a.h/2,X=b.x,Y=b.y-b.h/2;
 const mid=(y+Y)/2,side=b.x+b.w/2,edge=a.x+a.w/2;
 if(a.id.startsWith('custom_'))return 'M'+x+' '+y+' C'+x+' '+(y+(Y-y)*.65)+' '+X+' '+(Y-(Y-y)*.65)+' '+X+' '+Y;
 if(k==='positive_reply:dashboard_offer')return rounded([[x,y],[x,y+10],[1366,y+10],[1366,b.y],[b.x+b.w/2,b.y]]);
 if(k==='refer:ref')return rounded([[edge,a.y],[1378,a.y],[1378,b.y],[side,b.y]]);
 if(k==='news:dead')return rounded([[edge,a.y],[b.x-b.w/2,b.y]]);
 if(k==='pg:fcc'){
  const exit=a.y-a.h/2;
  return rounded([[x+64,exit],[x+64,exit-9],[X-80,exit-9],[X-80,Y]])
 }
 if(k==='vip:i_vip'){
  const lane=mapData.bt.y+mapData.bt.h/2+9;
  return rounded([[x+62,a.y-a.h/2],[x+62,lane],[xx(.915),lane],[xx(.915),b.y+b.h/2]])
 }
 if(k==='i_web:bt')return rounded([[x-24,y],[x-24,y+10],[xx(.632),y+10],[xx(.632),Y-7],[X+55,Y-7],[X+55,Y]]);
 if(k==='guides:a_nudge'||k==='guides:a_sop'){
  const left=k.endsWith('nudge'),lane=xx(left?-.008:.415),via=xx(left?-.008:.321);
  const cross=mapData.a_scout.y+mapData.a_scout.h/2+8;
  return rounded([[x-45,y],[x-45,y+11],[lane,y+11],[lane,cross],[via,cross],[via,b.y],[X+(left?-1:1)*b.w/2,b.y]])
 }
 if(k==='guides:a_digest'||k==='guides:a_sym'){
  let cx=xx(k.endsWith('sym')?.2745:.1355);
  return rounded([[x-45,y],[x-45,y+11],[cx,y+11],[cx,Y-10],[X,Y-10],[X,Y]])
 }

 if(k==='a_sop:news'||k==='a_sym:news')return rounded([[edge,a.y],[xx(.344),a.y],[xx(.344),b.y],[X-b.w/2,b.y]]);
 if(k==='ig:i_bt')return rounded([[x+20,y],[x+20,y+13],[xx(.737),y+13],[xx(.737),Y-14],[X,Y-14],[X,Y]]);
 if(k==='bt:obm'||k==='bt:coo'){
  const dx=k.endsWith('obm')?-1:1,lane=xx(.5+dx*.132);
  return rounded([[x+dx*90,y],[x+dx*90,y+12],[lane,y+12],[lane,Y-11],[X,Y-11],[X,Y]])
 }
 if(k==='i_bt:bt')return rounded([[x-43,y],[x-43,y+14],[xx(.796),y+14],[xx(.796),Y-14],[X+90,Y-14],[X+90,Y]]);
 if(['ref:bt','src_other:bt','ref:obm','fcc:obm'].includes(k)){
  const lane=xx(({'ref:bt':.993,'src_other:bt':.982,'ref:obm':1.005,'fcc:obm':.971})[k]);
  const exit=x+(k==='ref:obm'?33:k==='ref:bt'?13:k==='fcc:obm'?68:28);
  if(b.id==='bt')return rounded([[exit,y],[exit,y+14],[lane,y+14],[lane,b.y+(a.id==='ref'?9:-9)],[side,b.y+(a.id==='ref'?9:-9)]]);
  const cross=mapData.coo.y+mapData.coo.h/2+(a.id==='ref'?23:11);
  const turn=xx(a.id==='ref'?.514:.488);
  return rounded([[exit,y],[exit,y+11],[lane,y+11],[lane,cross],[turn,cross],[turn,b.y+(a.id==='ref'?9:-9)],[side,b.y+(a.id==='ref'?9:-9)]])
 }
 if(k==='src_other:pg'||k==='ig:fcc'||k==='site:pg'){
  const lane=y+(Y-y)*(k==='ig:fcc'?.66:k==='src_other:pg'?.35:.55);
  const ex=x+(k==='site:pg'?23:k==='ig:fcc'?35:-22),en=X+(k==='site:pg'?-42:k==='ig:fcc'?-55:42);
  return rounded([[ex,y],[ex,lane],[en,lane],[en,Y]])
 }
 if(k==='i_quiz:news'||k.startsWith('a_')&&b.id==='news'&&a.row===2||k==='i_web:news'||k==='i_fcc:news'){
  const lane=y+Math.max(8,(Y-y)*.4);
  X+=({'i_quiz':-102,'a_scout':-75,'a_recap':-48,'i_web':47,'i_fcc':84})[a.id];
  return rounded([[x,y],[x,lane],[X,lane],[X,Y]])
 }
 if(a.id==='bt')x+=(Math.sign(X-x))*49;
 if(b.id==='obm'||b.id==='coo')X+=({vip:-62,build:27,coach:64})[a.id]||0;
 if(b.id==='guides')X+=a.id==='tt'?-34:30;
 if(b.id==='fcc')X+=a.id==='ref'?40:8;
 if(b.id==='refer')X+=a.id==='obm'?-53:53;
 if(k==='ig:pg')X-=10;
 return 'M'+x+' '+y+' C'+x+' '+(y+(Y-y)*.61)+' '+X+' '+(Y-(Y-y)*.61)+' '+X+' '+Y
}
function createWire(k){
 const [a,b]=k.split(':'),start=mapData[a],end=mapData[b];
 const el=svgEl('g',{'class':'wire '+(observed.has(k)?'recorded':'potential')},wire);
 const d=routePath(k,start,end);
 const hue=k==='refer:ref'?colors[4]:b==='dead'?'#f07b78':colors[end.stage];
 el.style.setProperty('--line',hue);
 const path=svgEl('path',{d,'class':'arc'},el);
 const len=path.getTotalLength(),p=path.getPointAtLength(len),q=path.getPointAtLength(Math.max(0,len-2));
 const alpha=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI;
 svgEl('path',{d:'M -8 -4 L0 0 L-8 4 Z',transform:'translate('+p.x+' '+p.y+') rotate('+alpha+')','class':'arrow'},el);
 const startDot=path.getPointAtLength(0);
 svgEl('circle',{cx:startDot.x,cy:startDot.y,r:2.2,'class':'junction'},el);
 const pulse=svgEl('path',{d,'class':'pulse'},el);
 routes[k]={el,path,pulse,len,a,b}
}
function layoutDiagram(){
 if(!mapping||kpi)return;
 const w=mapView.clientWidth,h=mapView.clientHeight;if(!w||!h)return;
 const narrow=w<650;
 world.classList.toggle('compactMap',narrow);
 mapHeight=Math.max(604,Math.min(narrow?1770:940,mapWidth*h/w));
 const pad=narrow?84:43;
 const step=(mapHeight-pad*2)/8,hh=Math.min(narrow?125:55,step*.595);
 const short={i_quiz:'Quiz',a_scout:'Resource A',a_recap:'Resource B',i_pg:'Guide',i_web:'Webinar',i_fcc:'Call',i_bt:'Session',i_vip:'Workshop',guides:'Free guides',pg:'Offer guide',mc:'Webinar',fcc:'Clarity call',bt:'Consultation',vip:'Workshop',build:'System build',coach:'Coaching',obm:'OBM',coo:'Retainer',refer:'Referred someone',a_sym:'Resource D',a_sop:'Resource C',a_digest:'Digest',a_nudge:'Resource E'};
 for(const n of Object.values(mapData)){
  if(n.stage)n.el.querySelector('.mapName').textContent=narrow?short[n.id]||n.name:n.name;
  n.el.title=shortName(n.id);
  n.y=pad+n.row*step;n.h=n.type==='slim'?step*.36:n.type==='intake'?hh*.77:hh;
  n.el.style.top=n.y+'px';n.el.style.height=n.h+'px'
 }
 const rows=[0,1,2.47,5,8];rails.forEach((r,i)=>r.style.top=(pad+step*rows[i])+'px');
 world.style.width=mapWidth+'px';world.style.height=mapHeight+'px';wire.replaceChildren();
 wire.setAttribute('viewBox','0 0 '+mapWidth+' '+mapHeight);
 Object.keys(routes).forEach(k=>delete routes[k]);
 mapKeys.slice().filter(k=>{const [a,b]=k.split(':');return mapData[a]&&mapData[b]&&!mapData[a].el.hidden&&!mapData[b].el.hidden}).sort((a,b)=>Number(observed.has(a))-Number(observed.has(b))).forEach(createWire);
 scaleFit=Math.min(w/mapWidth,h/mapHeight);
 userScale=1;
 shiftX=0;shiftY=0;
 drawDiagram()
}
let lastTransform='';
function setViewport(x,y,k){
 const w=mapView.clientWidth,h=mapView.clientHeight;
 const dx=Math.max(0,(mapWidth*k-w)/2),dy=Math.max(0,(mapHeight*k-h)/2);
 const left=(w-mapWidth*k)*.5+Math.max(-dx,Math.min(dx,x));
 const top=(h-mapHeight*k)*.5+Math.max(-dy,Math.min(dy,y));
 const transform='translate3d('+left+'px,'+top+'px,0) scale('+k+')';
 if(transform!==lastTransform){world.style.transform=transform;lastTransform=transform}
}
function focusMap(x,y){
 shiftX=(mapWidth/2-x)*userScale*scaleFit;shiftY=(mapHeight/2-y)*userScale*scaleFit;drawDiagram()
}
function setZoom(n){
 if(!group){overview=true;wide=1;cameraText()}
 const prev=userScale;userScale=Math.min(Math.max(3,1.85/scaleFit),Math.max(1,n));
 shiftX*=userScale/prev;shiftY*=userScale/prev;
 if(n<=1){shiftX=0;shiftY=0}
 drawDiagram()
}
$('less').onclick=()=>setZoom(userScale/1.25);$('more').onclick=()=>setZoom(userScale*1.25);
$('fit').onclick=()=>setZoom(1);
mapView.onpointerdown=e=>{
 if(e.button!==0)return;
 dragging={x:e.clientX,y:e.clientY,px:shiftX,py:shiftY,ptr:e.pointerId};moveLock=false
}
mapView.onpointermove=e=>{
 if(!dragging||e.pointerId!==dragging.ptr)return;
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
 if(!moveLock&&Math.hypot(dx,dy)<6)return;
 if(!moveLock){moveLock=true;mapView.setPointerCapture(e.pointerId);highlight('');if(!group){overview=true;wide=1;cameraText()}}
 const z=scaleFit*userScale;
 const x=Math.max(0,(mapWidth*z-mapView.clientWidth)/2),y=Math.max(0,(mapHeight*z-mapView.clientHeight)/2);
 shiftX=Math.max(-x,Math.min(x,dragging.px+dx));shiftY=Math.max(-y,Math.min(y,dragging.py+dy));
 drawDiagram()
}
mapView.onpointerup=mapView.onpointercancel=()=>{dragging=null;setTimeout(()=>moveLock=false,30)}

const tails=stories.map(()=>document.createElementNS('http://www.w3.org/2000/svg','path'));
const mapMarkers=stories.map(({l},id)=>{
 const btn=document.createElement('button');
 btn.className='traveller';btn.hidden=true;
 btn.setAttribute('aria-label','Follow '+l.name);btn.title=l.name;
 btn.onclick=()=>{if(!moveLock&&group){$('leadTip').hidden=true;playlist(String(id))}};
 btn.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||!group||dragging)return;
  const tip=$('leadTip'),r=$('panel').getBoundingClientRect();tip.textContent=l.name;tip.hidden=false;
  tip.style.left=Math.max(8,Math.min(r.width-tip.offsetWidth-8,e.clientX-r.left+12))+'px';
  tip.style.top=e.clientY-r.top-49+'px'
 };
 btn.onpointerleave=()=>$('leadTip').hidden=true;
 $('travellers').append(btn);return btn
});
const follower=document.createElement('div');follower.className='personTag';$('travellers').append(follower);
function mapMotion(track){
 const {entry,id,l,stops}=track;
 if(elapsed<entry)return null;
 let a=stops[0],b=null;
 for(let i=1;i<stops.length;i++){if(elapsed<stops[i].at){b=stops[i];break}a=stops[i]}
 if(elapsed<a.at)return {id,source:normalize(a.id),enter:true,p:clamp((elapsed-entry)/(a.at-entry))};
 const depart=b?.depart??a.at;
 if(runway.together&&elapsed<depart)return {id,source:normalize(a.id),pass:true,p:(elapsed-a.at)/.52};
 if(b)return {id,source:normalize(a.id),dest:normalize(b.id),p:clamp((elapsed-depart)/(b.at-depart))};
 if(l.referred)return {id,source:'obm',p:0,ref:true,done:true};
 return {id,source:normalize(a.id),p:0,done:true}
}
function mapSolo(){
 const {a,b,flight,id,leadIn,start}=scene;
 const p=flight?clamp((elapsed-start-leadIn)/flight):0;
 travel=p;
 return {id,source:normalize(p>=1?b.id:a.id),dest:!b.still&&p<1?normalize(b.id):null,p,done:finish,ref:finish&&(scene.l.referred||scene.l.ideal)}
}
function drawDiagram(){
 if(!mapping||kpi||!mapData.ref.y)return;
 if(typeof publicMode!=='undefined'&&publicMode==='setup'){mapMarkers.forEach(b=>b.hidden=true);tails.forEach(t=>t.remove());follower.hidden=true;setViewport(shiftX,shiftY,userScale*scaleFit);return;}
 const people=group?runway.tracks.map(mapMotion).filter(Boolean):[mapSolo()];
 const seen=new Set(people.map(p=>p.id)),at={},inFlight={},glow=new Set(),moving=new Set();
 const time=group?runway.dateAt(elapsed):cutoff;
 const followPath=group?[]:routesOf(scene.id);
 for(const o of people){
  if(o.dest&&o.dest!==o.source){
   const key=idPair(o.source,o.dest),line=routes[key];
   if(line){o.key=key;moving.add(key);(inFlight[key]??=[]).push(o);glow.add(o.source);glow.add(o.dest);continue}
  }
  (at[o.source]??=[]).push(o);
  if(!group||o.enter||o.pass)glow.add(o.source)
 }
 for(const [key,r] of Object.entries(routes)){
  const lit=moving.has(key),chosen=followPath.includes(key);
  r.el.classList.toggle('on',lit);r.el.classList.toggle('chosen',chosen);
  r.el.classList.toggle('subdue',!group&&!chosen);
  if(lit||chosen||observed.has(key)){
   r.pulse.style.strokeDasharray='7 '+(r.len+3);
   r.pulse.style.strokeDashoffset=String(-((elapsed*45+r.len*.27)%(r.len+10)))
  }
 }
 for(const n of Object.values(mapData)){
  n.el.classList.toggle('lit',glow.has(n.id));
  n.el.classList.toggle('onPath',!group&&stories[scene.id].path.some(p=>normalize(p.id)===n.id));
 }
 mapMarkers.forEach((b,id)=>{b.hidden=!seen.has(id);if(!seen.has(id))tails[id].remove()});
 let fx=mapWidth/2,fy=mapHeight/2;
 for(const o of people){
  const l=stories[o.id].l,btn=mapMarkers[o.id],node=mapData[o.source];
  let x=node.x,y=node.y+node.h/2;
  if(o.key){
   const line=routes[o.key],siblings=inFlight[o.key],j=siblings.indexOf(o);
   const stagger=group&&!runway.together?(j-(siblings.length-1)/2)*.21*Math.sin(o.p*PI):0;
   const q=clamp(o.p*(.57+.43*o.p)+stagger),distance=q*line.len;
   const pt=line.path.getPointAtLength(distance);
   x=pt.x;y=pt.y;
   const trail=tails[o.id];
   if(trail.parentNode!==line.el){
    trail.setAttribute('d',line.path.getAttribute('d'));trail.setAttribute('class','tail');line.el.append(trail)
   }
   const length=Math.min(distance,Math.min(110,line.len*.44));
   trail.setAttribute('stroke-dasharray',length+' '+(line.len+1));
   trail.setAttribute('stroke-dashoffset',length-distance);
  }else{
   tails[o.id].remove();
   const team=at[o.source],i=team.indexOf(o);
   x+=Math.min(mapView.clientWidth<650?36:17,(node.w-26)/Math.max(1,team.length-1))*(i-(team.length-1)/2);
   y+=1+(group&&!reduced?1.6*Math.sin(elapsed*3+o.id):0);
   if(o.enter){
    const next=stories[o.id].path[1],route=next&&routes[idPair(o.source,next.id)];
    if(route)x=route.path.getPointAtLength(0).x;
    y=node.y+node.h/2-(1-o.p*o.p)*(node.h+18);
   }
   if(o.pass){
    const p=stories[o.id].path,k=p.findIndex(a=>normalize(a.id)===o.source);
    const prev=k>0?routes[idPair(p[k-1].id,o.source)]:null,next=routes[idPair(o.source,p[k+1]?.id)];
    if(prev&&next){
     const from=prev.path.getPointAtLength(prev.len),to=next.path.getPointAtLength(0);
     x=lerp(from.x,to.x,o.p);y=lerp(from.y,to.y,o.p)
    }
   }
  }
  const client=node.stage===3,former=client&&o.done&&l.group==='former'&&(!l.end||l.end<=time);
  const stale=l.leak&&o.done&&dayGap(stories[o.id].path.at(-1).date,time)>=90;
  const type=o.ref||node.id==='refer'?'star':client?(former?'former':'client'):logo[l.found]&&['yt','tt','ig'].includes(l.found)?l.found:l.src==='ac'?'email':'dot';
  if(btn.dataset.kind!==type){
   btn.dataset.kind=type;
   btn.innerHTML=({star:'★',client:'▲',former:'▲',dot:'',email:'✉'})[type]??logo[type]
  }
  btn.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
  btn.style.setProperty('--spark',colors[mapData[o.dest||o.source].stage]);btn.classList.toggle('fly',!!o.key||o.enter||o.pass||!group);btn.classList.toggle('stale',!!stale);
  btn.hidden=false;fx=x;fy=y;
 }
 follower.hidden=group;
 if(!group){
  const l=scene.l;follower.textContent=l.ideal?'Resource Dl client':l.name;
  follower.style.left=Math.min(mapWidth-125,Math.max(125,fx))+'px';follower.style.top=fy+(fy>mapHeight-55?-61:19)+'px';
 }
 let z=userScale*scaleFit;
 if(!group){
  const cin=(1-wide)*(scene.first?smooth((elapsed-scene.start)/1.3):1)*(scene.end?1-smooth((elapsed-scene.start-scene.arrival+.24)/2.1):1);
  const zoom=lerp(z,Math.max(z,Math.min(2.2,Math.max(.8,z*1.64))),cin);
  setViewport(lerp(shiftX,(mapWidth/2-fx)*zoom,cin),lerp(shiftY,(mapHeight/2-fy)*zoom,cin),zoom)
 }else setViewport(shiftX,shiftY,z)
}
$('viewToggle').onclick=()=>{};
mapReload=()=>{highlight('');if(mapping){wide=overview?1:0;layoutDiagram()}};
new ResizeObserver(()=>{if(mapping)layoutDiagram()}).observe(mapView)
