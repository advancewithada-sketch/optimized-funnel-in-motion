const canvas=$('flow'),c=canvas.getContext('2d',{alpha:false}),tau=2*Math.PI;
const {abs,cos,sin,max,min,sqrt,pow,PI,exp}=Math,clamp=t=>max(0,min(t,1)),lerp=(a,b,t)=>a+(b-a)*t;
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
let W,H,dpr,bg,small,wide=overview?1:0,hits=[],travel=0;
let seed=671;const rand=()=>((seed=16807*seed%2147483647)/2147483647);
const ice='#a3e3ff',gold='#ffb343',hot='#ffe498',red='#ff625c',azure='#1a78be';
function offscreen(w,h=w){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function spot(x,y,r,color,opacity=1,aspect=1){
 if(r<.15||opacity<.004||x+r<0||x-r>W||y+r*aspect<0||y-r*aspect>H)return;
 let a=glows[color];
 if(!a){
  a=glows[color]=offscreen(192);const ctx=a.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);
  for(const [p,v] of [[0,'ff'],[.09,'ce'],[.26,'6c'],[.5,'28'],[.76,'0c'],[1,'00']])g.addColorStop(p,color+v);
  ctx.fillStyle=g;ctx.fillRect(0,0,192,192)
 }
 c.globalAlpha=clamp(opacity);c.drawImage(a,x-r,y-r*aspect,r*2,r*2*aspect);c.globalAlpha=1
}
const glows={};
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function stroke(points,col,width=1,alpha=1,dash=null){
 if(points.length<2||width<.05||alpha<.003)return;
 c.beginPath();let start=true;
 for(const p of points){if(p.d<.5){start=true;continue}if(start)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);start=false}
 c.strokeStyle=col;c.lineWidth=width;c.globalAlpha=clamp(alpha);
 if(dash)c.setLineDash(dash);c.stroke();if(dash)c.setLineDash([]);c.globalAlpha=1
}
// Dust at different depths gives the travelling camera parallax.
const stars=Array.from({length:1000},()=>[rand(),rand(),rand(),rand(),rand()]);
const sparks=Array.from({length:84},()=>[rand(),rand(),rand(),rand()]);
function makeSpace(){
 bg=offscreen(W,H);const b=bg.getContext('2d');
 const g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,'#040714');g.addColorStop(.49,'#0b1230');g.addColorStop(1,'#060a19');
 b.fillStyle=g;b.fillRect(0,0,W,H);
 for(const [x,y,r,col] of [[.16,.56,.42,'#34236a44'],[.73,.37,.45,'#32257142'],[.6,.69,.47,'#01386228'],[.9,.68,.24,'#70536e21']]){
  const R=r*max(W,H),a=b.createRadialGradient(x*W,y*H,0,x*W,y*H,R);a.addColorStop(0,col);a.addColorStop(1,'#00050c00');b.fillStyle=a;b.fillRect(0,0,W,H)
 }
 b.globalCompositeOperation='lighter';
 for(let i=0;i<24000;i++){
  const x=rand()*W,y=rand()*H;
  b.globalAlpha=rand()*.035;b.fillStyle='#b3efff';b.fillRect(x,y,1,1)
 }
}
function flare(x,y,size,col,a){
 spot(x,y,size*2.8,col,a*.7);
 spot(x,y,size*5,col,a,.045);
 spot(x,y,size*.095,col,a*.65,16);
 c.globalAlpha=a;dot(x,y,max(.68,size*.105),'#fff9d5');c.globalAlpha=1
}
function mark(ctx,key,x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 ctx.fillStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff';
 if(key==='yt'){
  ctx.fillStyle='#fa1926';ctx.beginPath();ctx.roundRect(-1,-.69,2,1.38,.38);ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(-.22,-.35);ctx.lineTo(.39,0);ctx.lineTo(-.22,.35);ctx.fill()
 }else if(key==='tt'){
  for(let [dx,dy,col] of [[-.095,-.06,'#23ffff'],[.08,.06,'#ff124d'],[0,0,'#fff']]){
   ctx.save();ctx.translate(dx,dy);ctx.lineWidth=.29;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(.67,-.3);ctx.quadraticCurveTo(.23,-.34,.19,-.81);ctx.lineTo(.19,.35);ctx.arc(-.21,.35,.4,0,PI*1.48);ctx.stroke();ctx.restore()
  }
 }else if(key==='ig'){
  const grad=ctx.createLinearGradient(0,1,1,-1);grad.addColorStop(0,'#ff9730');grad.addColorStop(.5,'#f00074');grad.addColorStop(1,'#503fff');ctx.fillStyle=grad;ctx.beginPath();ctx.roundRect(-1,-1,2,2,.52);ctx.fill();ctx.lineWidth=.15;ctx.beginPath();ctx.roundRect(-.71,-.71,1.42,1.42,.42);ctx.stroke();ctx.beginPath();ctx.arc(0,0,.35,0,tau);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(.42,-.42,.1,0,tau);ctx.fill()
 }else if(key==='triangle'){
  ctx.beginPath();ctx.moveTo(0,-.88);ctx.lineTo(.86,.67);ctx.lineTo(-.86,.67);ctx.fill()
 }else{
  ctx.scale(.082,.082);ctx.translate(-12,-12);ctx.lineWidth=1.8;const shape=new Path2D(paths[key]||paths.users);if(key==='star')ctx.fill(shape);else ctx.stroke(shape)
 }
 ctx.restore()
}

const hues=['#a578ff','#479aff','#20e8d0','#ffad4a','#ff659d'];
const dark=['#472196','#19488f','#076d73','#ab491a','#a52459'];
const high=['#e5d4ff','#b8e3ff','#affffa','#ffe4b4','#ffd9eb'];
const mist=Array.from({length:1650},()=>[rand(),rand(),rand(),rand()]);
let cx,cy,unit,span,rim,spin,mag=1,panX=0,panY=0,topY,baseY;
const radius=t=>t<0?1-.07*t:1-.167*t;
function project(t,theta,scale=1){
 const r=radius(t)*scale,z=sin(theta)*r,depth=1+.047*z;
 return {x:cx+span*cos(theta)*r*depth,y:cy+unit*t+rim*z,d:depth,z}
}
function stageAt(t){return min(4,max(0,Math.floor(t)))}
function screen(p){return {x:cx+(p.x-cx)*mag+panX,y:(topY+baseY)/2+(p.y-(topY+baseY)/2)*mag+panY}}
function space(){
 c.drawImage(bg,0,0,W,H);c.globalCompositeOperation='lighter';
 const mid=(topY+baseY)/2;
 spot(cx,mid,W*.6,'#202981',.23,.55);
 for(const [u,v,z,j,k] of stars){
  const x=((u+elapsed*.004*z)%1*1.12-.06)*W+panX*z*.07,y=(v+.018*sin(elapsed*.28+j*4))*H+panY*z*.06;
  const col=j>.85?gold:j<.4?'#a682ff':ice;
  const a=(.24+.19*sin(j*50+elapsed*k))*(1-.42*z);
  if(z>.955){spot(x,y,7+j*j*34,col,a*.73);continue}
  if(k>.988){flare(x,y,j*6+2,col,a);continue}
  c.globalAlpha=a;dot(x,y,.26+.85*k,col);c.globalAlpha=1
 }
 c.globalCompositeOperation='source-over'
}
function layout(){
 small=W<720;
 const low=H<595&&!small;
 const ceiling=expanded?64:low?127:W<981?203:180;
 topY=ceiling; baseY=H-(low?164:small?269:W<981?225:233);
 if(!group)baseY-=small?18:38;
 if(baseY-topY<168)baseY=topY+168;
 const total=baseY-topY;
 span=small?min(W*.299,total*.64):min(.264*W,total*.75);
 unit=total/5.94;
 cx=small&&group?W*.35:W*.5;
 const orbital=group?(1-wide):1;
 rim=min(unit*.70,span*.19)*(1+orbital*sin(elapsed*.38)*.089);
 spin=.32*sin(elapsed*.27)*orbital;
 cy=topY+unit*.73;
}
function ellipse(t,ratio=1,part=0){
 const points=[],count=part?60:120;
 for(let j=0;j<=count;j++)points.push(project(t,(part===-1?PI:0)+j*(part?PI:tau)/count,ratio));
 return points
}
function fill(points,col,a=1){
 c.beginPath();c.moveTo(points[0].x,points[0].y);for(const p of points)c.lineTo(p.x,p.y);
 c.closePath();c.globalAlpha=clamp(a);c.fillStyle=col;c.fill();c.globalAlpha=1
}
function lacquer(t,b,i){
 const hue=hues[i],hi=high[i],r=radius(t)*span;
 const top=ellipse(t,1,1),bottom=ellipse(b,1,1),back=ellipse(t,1,-1);
 const walls=top.concat(bottom.slice().reverse());
 const g=c.createLinearGradient(cx-r,0,cx+r,0);
 for(const [p,a] of [[0,'ec'],[.023,'96'],[.065,'5b'],[.14,'23'],[.3,'48'],[.52,'0f'],[.68,'25'],[.86,'51'],[.967,'42'],[1,'de']])g.addColorStop(p,hue+a)
 c.globalCompositeOperation='source-over';
 fill(ellipse(t),dark[i],.24);
 const dish=c.createRadialGradient(cx,cy+t*unit,0,cx,cy+t*unit,r);
 dish.addColorStop(0,hue+'05');dish.addColorStop(.75,hue+'19');dish.addColorStop(1,hue+'6f');
 fill(ellipse(t),dish);
 fill(walls,dark[i],.27);fill(walls,g,.78);
 c.globalCompositeOperation='lighter';
 spot(cx,cy+unit*(t+.4),r*1.64,hue,.24,.29);
 for(const dir of [-1,1]){
  const x=cx+dir*(r-unit*.12);
  spot(x,cy+t*unit,r*.32,hue,.32,.55);
  const p=top[dir===1?0:60],q=bottom[dir===1?0:60];
  stroke([p,q],hue,5,.29);stroke([p,q],hi,1,.7);
 }
 stroke(back,hue,7,.14);stroke(back,hue,2,.57);stroke(back,hi,1,.59);
 for(let j=1;j<10;j++){
  const u=j*.012;
  stroke(ellipse(t,1-u),hue,.65,j%3===0?.27:.09)
 }
 for(let j=0;j<42;j++){
  const a=(j*.024+elapsed*.078)%1;
  const path=ellipse(lerp(t,b,a),.998,1);
  stroke(path,hue,j%6===0?.75:.45,.10+.055*sin(j*5))
 }
 for(let j=0;j<38;j++){
  const a=j*tau/38+spin+elapsed*.045,ps=[];
  for(let k=0;k<=10;k++)ps.push(project(lerp(t,b,k/10),a+.5*k/10,.985));
  stroke(ps,hue,.58,.1)
 }
 stroke(bottom,hue,5,.19);stroke(bottom,hi,1,.51);
 stroke(top,hue,14,.095);stroke(top,hue,5,.27);stroke(top,hue,2,.79);stroke(top,hi,1.05,.95);
 stroke(ellipse(t+.038,1,1),hi,.66,.56);
 if(group&&scene.stage===i){
  const phase=clamp((elapsed-scene.start)/2.7);
  for(let j=0;j<2;j++){
   const u=phase*1.32-.24*j;
   if(u<=0||u>=1)continue;
   const line=ellipse(t+u*.87,1.001);
   stroke(line,hue,8,.25*sin(u*PI));stroke(line,hi,1.35,.77*sin(u*PI));
  }
 }
 for(let j=0;j<2;j++){
  const th=(j?2.7:.55)+.3*sin(elapsed*.57+j*4+i);
  const pt=project(t,th);
  flare(pt.x,pt.y,(j?12:7)*min(1,span/270),hue,.86);
 }
 c.globalCompositeOperation='source-over'
}
function currents(){
 c.globalCompositeOperation='lighter';
 for(let j=0;j<51;j++){
  const trail=[],a=j*2.399+spin+elapsed*.08;
  const length=1.5+(j%7)*.4;
  const start=(j*.681+elapsed*(.32+.034*(j%6)))%11-4;
  const edge=stageAt(start+length);
  for(let k=0;k<=47;k++){
   const t=start+length*k/47;
   if(t<-.65||t>5.68)continue;
   const theta=a+.83*t+.09*sin(1.7*t+j);
   const p=project(t,theta,(.63+.34*sin(j*3.71))*(1+max(0,-t)*.65));
   trail.push(p)
  }
  if(trail.length<2)continue;
  const l=trail.at(-1);
  stroke(trail,hues[edge],2.8,.028);stroke(trail,high[edge],.66,.125);
  if(start+length<5.6)spot(l.x,l.y,4,hues[edge],.46)
 }
 for(const [a,b,v,m] of mist){
  const t=((v*7+elapsed*(.19+.46*m))%7)-1.1;
  const intensity=clamp((t+1.1)*1.3)*clamp((5.88-t)*1.6);
  const angle=a*tau+spin+.56*t+elapsed*(.09+.12*v);
  const p=project(t,angle,(.1+.91*sqrt(b))*(1+max(0,-t)*.48));
  const i=stageAt(t),alpha=(.29+m*.64)*intensity*(p.z<0?.5:1);
  if(m>.88)spot(p.x,p.y,m*5,hues[i],alpha*.64);
  c.globalAlpha=alpha;dot(p.x,p.y,.23+.88*m,m>.74?high[i]:hues[i]);c.globalAlpha=1
 }
 const drain=cy+unit*5.28;
 spot(cx,drain,span*.52,hues[4],.54,.15);spot(cx,drain,span*.12,hues[4],.8,.27);
 stroke(ellipse(5.28,.94),hues[4],1,.47);
 flare(cx,drain,unit*.14,hues[4],.8);c.globalCompositeOperation='source-over'
}

function individual(t){
 const s=scene,local=t-s.start;
 const q=s.flight?clamp((local-s.leadIn)/s.flight):0;
 const a=S(s.a.id)[1],b=S(s.b.id)[1],z=lerp(a,b,smooth(q))+.43;
 const angle=1.52+1.05*sin((s.step-1+q)*tau-.6)+.1*sin(t);
 return {id:s.id,pos:z,angle,r:.86,source:s.l.found,active:true,q,level:q<.92?a:b,finished:finish}
}
function trackAt(track,t){
 const {id,l,entry,stops}=track;
 if(t<entry)return;
 let a=stops[0],b=null,prog=0;
 for(let i=1;i<stops.length;i++){
  if(stops[i].at>t){b=stops[i];break}
  a=stops[i]
 }
 const arrive=clamp((t-entry)/(stops[0].at-entry));
 let pos=a.level+.41;
 if(b){
  const start=b.depart??a.at;prog=smooth(clamp((t-start)/(b.at-start)));
  pos=lerp(pos,b.level+.41,prog)
 }
 const done=!b&&arrive>=1;
 if(done&&l.referred)pos+=smooth((t-a.at)/1.3);
 const layer=(id*7%11)/10;
 const jitter=(layer-.5)*.44+.068*sin(t*.95+id);
 const theta=id*2.39996+.32*t+spin+pos*.73;
 const r=.52+.37*(.5+.5*sin(id*28.13));
 const active=t-entry<2.4||t-a.at<1.4||(b&&t>a.at);
 const level=arrive<1?0:b&&prog>.9?b.level:a.level;
 return {id,pos:lerp(-.75,pos+jitter,smooth(arrive)),r,angle:theta,level,active,finished:done,source:l.found,a,arrive,track}
}
function locate(obj){return project(obj.pos,obj.angle,obj.r)}
function camera(focus){
 const mid=(topY+baseY)/2;
 if(group){mag=1+.025*(1-wide)*sin(elapsed*.28);panX=0;panY=0;return}
 const sit=elapsed-scene.start;
 const start=scene.first?smooth(sit/1.48):1;
 const finishPull=scene.end?1-smooth((sit-scene.arrival+.12)/2.2):1;
 const follow=(1-wide)*start*finishPull;
 const p=locate(focus);
 mag=lerp(1,small?1.85:2.17,follow);
 panX=(cx-p.x)*mag*follow;panY=(mid-p.y)*mag*follow
}
function light(obj){
 const {active,id,finished,source,level,track}=obj,l=stories[id].l;
 const p=locate(obj),q=screen(p);

 const referrer=finished&&(l.referred||l.ideal);
 const client=level===3||referrer;
 const former=finished&&l.group==='former'&&(!group||!l.end||l.end<=runway.dateAt(elapsed));
 const stalled=finished&&l.leak&&dayGap(stories[id].path.at(-1).date,group?runway.dateAt(elapsed):cutoff)>=90;
 const color=referrer?'#ffca53':client?former?'#ccd7fa':'#ffb240':active?'#ffffff':high[level];
 const rad=group?max(3.9,min(9.2,unit*.098))*(active?1.5:1)*(1+p.z*.23):max(10,min(18,unit*.205));
 const symbol=referrer?'star':client?'triangle':['ig','yt','tt'].includes(source)?source:l.src==='ac'?'mail':null;
 c.globalCompositeOperation='lighter';
 const trail=[];
 for(let j=0;j<=22;j++){
  const time=elapsed-(active?1.21:.72)*(1-j/22);
  const prev=group?trackAt(track,time):individual(max(scene.start,time));
  if(prev)trail.push(locate(prev))
 }
 if(trail.length>1){
  const path=trail.slice(8);
  stroke(trail,hues[level],rad,active?.16:.05);stroke(trail,color,1.12,active?.46:.12);
  stroke(path,color,rad*.28,active?.6:.21)
 }
 spot(p.x,p.y,rad*5.8,stalled?red:hues[level],active?.9:.58);
 spot(p.x,p.y,rad*2.62,color,.79);
 c.globalCompositeOperation='source-over';
 if(symbol){
  dot(p.x,p.y,rad+.7,'#08112a');c.strokeStyle=color;c.lineWidth=1.55;c.beginPath();c.arc(p.x,p.y,rad,0,tau);c.stroke();
  if(client){c.save();c.translate(p.x,p.y);c.beginPath();
   for(let j=0;j<(referrer?10:3);j++){
    const theta=j*tau/(referrer?10:3)-PI/2,rr=rad*(referrer&&j%2?.34:.76);c.lineTo(rr*cos(theta),rr*sin(theta))
   }
   c.closePath();c.fillStyle=color;c.fill();c.restore()
  }else mark(c,symbol,p.x,p.y,rad*.76)
 }else{
  const g=c.createRadialGradient(p.x-rad*.24,p.y-rad*.32,0,p.x,p.y,rad);
  g.addColorStop(0,'white');g.addColorStop(.45,color);g.addColorStop(1,hues[level]);dot(p.x,p.y,rad,g);
  c.lineWidth=1;c.strokeStyle='white';c.stroke()
 }
 if(stalled||active){
  c.beginPath();c.arc(p.x,p.y,rad+(stalled?2.2:3+sin(elapsed*4)),0,tau);c.lineWidth=stalled?1.5:1;c.strokeStyle=stalled?red:'#ffffff96';c.stroke()
 }
 if(active)flare(p.x-rad*.62,p.y-rad*.62,rad*.76,hues[level],.8);
 hits.push({x:q.x,y:q.y,R:rad*mag,id,level,stalled})
}
function label(){
 const h=hits[0];if(!h)return;
 const text=scene.l.ideal?'Your ideal client':scene.l.name;
 c.font='600 '+(small?13:15)+'px Inter, sans-serif';const w=c.measureText(text).width+27;
 const x=min(W-w/2-8,max(w/2+8,h.x)),y=h.y+(h.y-h.R-46<topY?h.R+45:-h.R-45);
 stroke([h,{x,y}],hot,1,.83);
 c.beginPath();c.roundRect(x-w/2,y-16,w,32,16);c.fillStyle='#081426f7';c.fill();c.strokeStyle='#ffd588';c.lineWidth=1;c.stroke();
 c.fillStyle='#ffe0a2';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
}
function tethers(){
 if(!group)return;
 for(let i=0;i<5;i++){
  const y=screen({x:cx,y:cy+unit*(i+.42)}).y;
  const x=radius(i+.37)*span*mag;
  nodes[i].style.top=y.toFixed(2)+'px';
  const col=stages[i].color;
  for(const side of small?[1]:[-1,1]){
   const end=small?W*.693:side<0?W*.21:W*.79;
   const start=cx+side*(x+10);
   if((end-start)*side<4)continue;
   stroke([{x:start,y},{x:end,y}],col,.8,.48,[2,3]);dot(start,y,2.3,col);spot(start,y,10,col,.74)
  }
 }
}
function drawFlow(){
 if(mapping){if(!kpi)drawDiagram();return}
 if(kpi||!W)return;
 layout();hits=[];
 const items=group?runway.tracks.map(t=>trackAt(t,elapsed)).filter(Boolean):[individual(elapsed)];
 travel=group?0:items[0].q;
 camera(items[0]);c.setTransform(dpr,0,0,dpr,0,0);space();
 const mid=(topY+baseY)/2;
 c.save();c.translate(cx+panX,mid+panY);c.scale(mag,mag);c.translate(-cx,-mid);
 for(let i=4;i>=0;i--)lacquer(i,i+.895,i);
 currents();
 items.sort((a,b)=>locate(a).z-locate(b).z);
 for(const item of items)light(item);
 c.restore();
 if(group)tethers();else label()
}
function pickHit(e){
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 return [...hits].reverse().find(q=>Math.hypot(q.x-x,q.y-y)<q.R+6)
}
$('board').onpointermove=e=>{
 if(e.pointerType==='touch')return;
 const hit=pickHit(e),tip=$('leadTip');
 if(!hit||!group){tip.hidden=true;return}
 const l=stories[hit.id].l;
 tip.innerHTML='<b>'+html(l.name)+'</b><small>'+stages[hit.level].name+(hit.stalled?' · Stalled 90+ days':'')+' · View journey</small>';
 tip.hidden=false;
 const r=canvas.getBoundingClientRect();
 tip.style.left=max(8,min(W-tip.offsetWidth-10,e.clientX-r.left+15))+'px';tip.style.top=max(8,e.clientY-r.top-tip.offsetHeight-15)+'px'
}
$('board').onpointerleave=()=>$('leadTip').hidden=true;
$('board').onclick=e=>{
 const q=pickHit(e);
 if(group&&q){playlist(String(q.id));return}
 const r=canvas.getBoundingClientRect(),y=e.clientY-r.top;
 show(true,group&&y>topY&&y<baseY?stageAt((y-cy)/unit):selected)
};
function resizeFlow(){
 if(mapping){if(!kpi)layoutDiagram();return}
 if(kpi)return;
 W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
 small=W/H<.93;F=min(H*1.12,W*1.39);
 dpr=min(devicePixelRatio||1,1.7,sqrt(2200000/(W*H)));
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 makeSpace();drawFlow()
}
let lastStory=null,onScreen=true;new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;soundState()}).observe($('panel'));
let ac,master,sound=false,lastKey='',lastFrame=0,previous=performance.now(),lastPosition=-1;
function soundState(){
 if(!ac)return;
 const on=onScreen&&sound&&playing&&!kpi&&!document.hidden&&!$('dialog').open;
 master.gain.setTargetAtTime(on?.15:0,ac.currentTime,.12)
}
function tone(f,volume,time,delay){
 const osc=ac.createOscillator(),v=ac.createGain(),start=ac.currentTime+delay;
 osc.frequency.value=f;v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(volume,start+.085);v.gain.exponentialRampToValueAtTime(.0001,start+time);
 osc.connect(v).connect(master);osc.start(start);osc.stop(start+time+.1)
}
$('sound').onclick=async()=>{
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  for(let f of [65.406,98,130.81,131.06,196.1,293.66]){
   const osc=ac.createOscillator(),v=ac.createGain(),lfo=ac.createOscillator(),amp=ac.createGain();
   osc.frequency.value=f;v.gain.value=.12;lfo.frequency.value=.065+rand()*.09;amp.gain.value=.095;
   lfo.connect(amp).connect(v.gain);osc.connect(v).connect(master);osc.start();lfo.start()
  }
 }
 await ac.resume();sound=!sound;lastKey='';control('sound',sound?'volume':'mute',sound?'Mute sound':'Turn sound on');soundState()
};
function audio(){
 if(!sound||!playing||!ac)return;
 const k=idx+'-'+(travel>.9);
 if(k!==lastKey){
  lastKey=k;let f=[261.62,293.66,329.63,392,440][selected];
  tone(f,.26,3,0);tone(f*1.5,.16,2.5,.18);tone(f*2,.082,1.9,.37)
 }
}
function frame(now){
 let dt=clamp((now-previous)/1000);previous=now;
 if(!kpi&&!document.hidden&&!$('dialog').open&&onScreen){
  const animating=abs(wide-Number(overview))>.001;
  if(animating)wide=lerp(wide,Number(overview),reduced?1:1-exp(-dt*4.5));
  if(playing)elapsed=min(duration,elapsed+dt*Number($('speed').value));
  if((playing||animating||lastPosition!==elapsed||lastStory!==scene)&&now-lastFrame>16){
   lastFrame=now;lastPosition=elapsed;update();lastStory=scene;drawFlow();audio();
   if(elapsed>=duration&&playing){if(group&&runway.together){elapsed=0;idx=-1;update()}else play(false)}
  }
 }
 requestAnimationFrame(frame)
}
modes.forEach(b=>b.addEventListener('click',()=>{wide=overview?1:0;drawFlow()}));
new ResizeObserver(resizeFlow).observe($('panel'));new MutationObserver(soundState).observe($('dialog'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{previous=performance.now();soundState()});
$('pick').addEventListener('change',()=>{lastPosition=-1;drawFlow()});
resizeFlow();requestAnimationFrame(frame)

try{
 const saved=JSON.parse(sessionStorage.getItem('funnel-view'));
 if(saved){
  sessionStorage.removeItem('funnel-view');
  Object.assign(periods,saved.periods);
  const id=leads.findIndex(l=>l.key===saved.mode);
  playlist(saved.mode==='ideal'?idealID:saved.mode==='crm'&&dubsado.length?'crm':id>=0?String(id):'all');
  if(!saved.mapping)$('viewToggle').click();
  $('speed').value=saved.speed;
  play(saved.playing);
  if(saved.kpi)show(true,saved.selected);
 }
}catch{}
