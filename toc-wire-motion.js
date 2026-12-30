
(function(){
"use strict";
const V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const E=[[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5]];
const F=60/Math.tan(17.5*Math.PI/180), X0=-22*Math.PI/180, Z0=Math.PI/4;
const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
let started=performance.now(),last=-Infinity,frame=0,logos=[];
const selector="svg[data-toc-wire-logo]";
function project(t){
  const x=X0+4*Math.PI*t,y=6*Math.PI*t,z=Z0+4*Math.PI*t;
  const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
  return V.map(([vx,vy,vz])=>{
    const zx=vx*cz-vy*sz,zy=vx*sz+vy*cz;
    const yx=zx*cy+vz*sy,yz=-zx*sy+vz*cy;
    const xy=zy*cx-yz*sx,xz=zy*sx+yz*cx;
    const s=F/(4.2-xz);
    return [60+yx*s,60-xy*s,s];
  });
}
function paint(now,stable){
  const elapsed=stable?0:Math.max(0,now-started);
  const points=project((elapsed%90000)/90000);
  const offset=stable?0:3*Math.sin(2*Math.PI*elapsed/6000);
  logos.forEach(svg=>{
    for(let i=0;i<E.length;i++){
      const line=svg.querySelectorAll("line")[i],a=points[E[i][0]],b=points[E[i][1]];
      if(!line)continue;
      line.setAttribute("x1",a[0].toFixed(3));line.setAttribute("y1",a[1].toFixed(3));
      line.setAttribute("x2",b[0].toFixed(3));line.setAttribute("y2",b[1].toFixed(3));
      line.setAttribute("stroke-width",(.07*(a[2]+b[2])/2).toFixed(3));
    }
    svg.style.transform=offset?"translateY("+offset.toFixed(3)+"px)":"";
  });
}
function refresh(){
  logos=Array.from(document.querySelectorAll(selector));
  if(mq.matches)paint(performance.now(),true);
}
function tick(now){
  frame=0;if(mq.matches||document.hidden)return;
  if(now-last>=1000/30){paint(now,false);last=now;}
  frame=requestAnimationFrame(tick);
}
function sync(){
  if(frame)cancelAnimationFrame(frame);frame=0;
  refresh();
  if(!mq.matches&&!document.hidden){last=-Infinity;frame=requestAnimationFrame(tick);}
}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
if(mq.addEventListener)mq.addEventListener("change",sync);else mq.addListener(sync);
document.addEventListener("visibilitychange",sync);
sync();
})();
