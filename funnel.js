'use strict';
(() => {
 const stages=[
 {name:'Attract',n:480,w:100,event:'Unique people discovered the offer.',cue:'Start by checking which channel brings people who go on to inquire.',suggest:'First attributable visit or discovery'},
 {name:'Capture',n:120,w:87,event:'They left an email or started an inquiry.',cue:'If this step is weak, check that the next action is easy to find and worth taking.',suggest:'First opt-in or inquiry'},
 {name:'Nurture',n:66,w:75,event:'They replied, clicked a useful link, or took a defined follow-up action.',cue:'Count a clear action. Don’t mistake opens for buying intent.',suggest:'First meaningful follow-up action'},
 {name:'Convert',n:24,w:64,event:'They became paying clients.',cue:'Check the handoff from a qualified conversation to the offer and payment.',suggest:'First confirmed purchase'},
 {name:'Keep + Refer',n:9,w:55,event:'They renewed or made a tracked referral.',cue:'Decide what counts as returning or referring, then record one first event per person.',suggest:'First verified renewal or referral'}
 ];
 const $=id=>document.getElementById(id);
 const lsKey='toc-funnel-setup-v1';
 const fields=['business','offer','tools','cadence'];
 const defaults=()=>({business:'',offer:'',tools:'',cadence:'',stages:stages.map(s=>({name:s.name,event:'',route:'',target:'',observed:''}))});
 const clean=(value,max)=>typeof value==='string'?value.slice(0,max):'';
 const normalize=(raw)=>{
   const d=defaults();
   if(!raw||typeof raw!=='object')return d;
   fields.forEach(k=>{d[k]=clean(raw[k],k==='tools'?140:k==='offer'?120:100)});
   if(!['','Weekly','Every two weeks','Monthly'].includes(d.cadence))d.cadence='';
   d.stages=d.stages.map((x,i)=>{const s=raw.stages?.[i];const number=v=>{const z=clean(v,9);return /^\d{1,7}$/.test(z)&&Number(z)<=1000000?z:''};return {name:typeof s?.name==='string'?clean(s.name,36):x.name,event:clean(s?.event,120),route:clean(s?.route,160),target:number(s?.target),observed:number(s?.observed)};});
   return d;
 };
 let state;
 try{state=normalize(JSON.parse(localStorage.getItem(lsKey)||'null'));}catch{state=defaults();}
 let view='demo',step=0,selected=0,playing=false,timer=null;
 const fmt=n=>Intl.NumberFormat('en-US').format(n);
 const pct=(n,d)=>d>0?(n/d*100).toLocaleString('en-US',{maximumFractionDigits:1})+'%':'—';
 const noun='Fictional 30-day cohort';
 const metric=(name,val,note)=>`<div class="metric"><span class="eye">${name}</span><strong>${val}</strong><small>${note}</small></div>`;
 $('metrics').innerHTML=[
   metric('New visitors',fmt(stages[0].n),noun),
   metric('Paying clients',fmt(stages[3].n),pct(stages[3].n,stages[1].n)+' of captured leads'),
   metric('Kept or referred',fmt(stages[4].n),pct(stages[4].n,stages[3].n)+' of paying clients')
 ].join('');
 $('stages').innerHTML=stages.map((s,i)=>`<li><button class="stage" id="stage-${i}" style="--span:${s.w}%" type="button" aria-pressed="false" aria-label="${s.name}, ${s.n} fictional people"><span><small>0${i+1}</small>&nbsp; ${s.name}</span><b>${fmt(s.n)}</b></button></li>`).join('');
 const svg=$('network'),NS='http://www.w3.org/2000/svg';
 const palette=['#b8a3d8','#83a9d2','#7bb9ad','#d1ad7e','#d1a5b8'];
 const nodes=[
  [{label:'Organic social',y:82},{label:'Search',y:156},{label:'Partner referral',y:230},{label:'Newsletter',y:304}],
  [{label:'Lead magnet',y:96},{label:'Inquiry form',y:194},{label:'Email opt-in',y:292}],
  [{label:'Welcome series',y:117},{label:'Discovery call',y:207},{label:'Follow-up',y:297}],
  [{label:'Proposal',y:153},{label:'Paid booking',y:253}],
  [{label:'Renewal',y:166},{label:'Referral',y:251}]
 ];
 const edges=[
  [[0,0],[0,1,1],[1,1],[2,1],[2,2,1],[3,2]],
  [[0,0],[0,2,1],[1,1],[1,2,1],[2,0],[2,2]],
  [[0,0],[0,1,1],[1,0],[1,1],[2,0,1],[2,1]],
  [[0,0,1],[1,0],[1,1]]
 ];
 const elt=(tag,attrs={},str='')=>{const el=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);if(str)el.textContent=str;return el;};
 const xpos=i=>20+i*207, width=174;
 const lanes=[],paths=[],dots=[];
 nodes.forEach((lane,i)=>{
  const x=xpos(i),g=elt('g',{'data-lane':i,class:'lane'});
  g.append(elt('rect',{x,y:6,width,height:378,rx:13,fill:palette[i],'fill-opacity':.045,stroke:palette[i],'stroke-opacity':.2}));
  g.append(elt('rect',{x:x+14,y:17,width:14,height:2,rx:1,fill:palette[i]}));
  g.append(elt('text',{x:x+14,y:42,class:'lane-label',fill:palette[i]},stages[i].name));
  g.append(elt('text',{x:x+width-14,y:42,'text-anchor':'end',class:'lane-count'},fmt(stages[i].n)));
  svg.append(g);lanes.push(g);
 });
 edges.forEach((group,i)=>{paths[i]=group.map(([a,b,optional])=>{
  const x=xpos(i)+width-8,xx=xpos(i+1)+8,y=nodes[i][a].y+21,yy=nodes[i+1][b].y+21;
  const d='M'+x+' '+y+' C'+(x+23)+' '+y+' '+(xx-23)+' '+yy+' '+xx+' '+yy;
  const path=elt('path',{d,fill:'none',stroke:palette[i+1],'stroke-width':1.25,'stroke-opacity':.65,...(optional?{'stroke-dasharray':'4 5'}:{}),'data-hop':i,class:'network-edge'});
  svg.append(path);return path;
 });});
 nodes.forEach((lane,i)=>lane.forEach(n=>{
  const x=xpos(i)+8,y=n.y,g=elt('g',{class:'node','data-node-lane':i});
  g.append(elt('rect',{x,y,width:width-16,height:42,rx:9,fill:'#22252c',stroke:palette[i],'stroke-opacity':.52}));
  g.append(elt('circle',{cx:x+11,cy:y+21,r:2.5,fill:palette[i]}));
  g.append(elt('text',{x:x+20,y:y+25,class:'node-label'},n.label));
  svg.append(g);
 }));
 for(let j=0;j<12;j++){const dot=elt('circle',{r:j%3===0?3.4:2.6,fill:'#f6f4ec',stroke:'#a7a9b1','stroke-width':.5,opacity:0});svg.append(dot);dots.push(dot);}
 let frame=0;
 function position(){
  lanes.forEach((g,i)=>g.classList.toggle('active',i===selected));
  [...svg.querySelectorAll('.node')].forEach(g=>g.classList.toggle('active',+g.getAttribute('data-node-lane')===selected));
  paths.forEach((p,i)=>p.forEach(el=>el.classList.toggle('active',i===Math.min(selected,3))));
  renderDots(0);
 }
 function renderDots(time){const group=paths[Math.min(selected,3)],count=[12,9,6,4,2][selected];dots.forEach((d,j)=>{
   if(j>=count){d.setAttribute('opacity',0);return;}
   const path=group[j%group.length],frac=playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches?((time/1350+j*.137)%1):.3+(j%4)*.15;
   const pt=path.getPointAtLength(path.getTotalLength()*frac);
   d.setAttribute('cx',pt.x);d.setAttribute('cy',pt.y);d.setAttribute('opacity',.85);
 });}
 function tick(time){if(!playing)return;renderDots(time);frame=requestAnimationFrame(tick);}
 function showStage(i){
   selected=i;
   stages.forEach((_,j)=>$('stage-'+j).setAttribute('aria-pressed',String(i===j)));
   const s=stages[i],previous=stages[i-1]?.n;
   $('detail').innerHTML=`<p class="eye">STAGE 0${i+1} / 05</p><h3>${s.name}</h3><p>${s.event}</p><dl><div><dt>People at this stage</dt><dd>${fmt(s.n)}</dd></div><div><dt>${i?'From previous stage':'Cohort baseline'}</dt><dd>${i?pct(s.n,previous):'100%'}</dd></div></dl><p class="cue"><b>What I’d check:</b> ${s.cue}</p>`;
   position();
 }
 function stop(text=''){
   if(timer)clearTimeout(timer);
   timer=null;playing=false;cancelAnimationFrame(frame);
   $('play').textContent='Play flow';
   if(text)$('motion-message').textContent=text;
 }
 function advance(){
   if(!playing)return;
   if(selected>=stages.length-1){stop('Flow finished. Select a stage or replay.');return;}
   showStage(selected+1);
   timer=setTimeout(advance,1050);
 }
 function start(reset){
   stop();
   if(reset||selected===stages.length-1)showStage(0);
   playing=true;frame=requestAnimationFrame(tick);$('play').textContent='Pause flow';
   $('motion-message').textContent='Replaying the fictional funnel.';
   timer=setTimeout(advance,1050);
 }
 stages.forEach((_,i)=>$('stage-'+i).addEventListener('click',()=>{stop();showStage(i);}));
 $('play').addEventListener('click',()=>playing?stop('Paused at '+stages[selected].name+'.'):start(false));
 $('replay').addEventListener('click',()=>start(true));
 window.addEventListener('resize',position);
 function setView(next,focus=false){
   view=next;const isDemo=view==='demo';
   if(!isDemo)stop();
   $('demo').hidden=!isDemo;$('setup').hidden=isDemo;
   $('demo-tab').setAttribute('aria-pressed',String(isDemo));
   $('setup-tab').setAttribute('aria-pressed',String(!isDemo));
   $('view-status').lastChild.textContent=isDemo?' Fictional example':' Your setup · on this device';
   if(isDemo)position();
   else{updateExport();if(focus)$('step-title-'+step).focus();}
 }
 $('demo-tab').addEventListener('click',()=>setView('demo'));
 $('setup-tab').addEventListener('click',()=>setView('setup'));
 $('open-setup').addEventListener('click',()=>setView('setup',true));
 function go(next){
   step=next;
   for(let i=0;i<3;i++){
     $('step-'+i).hidden=i!==step;
     if(i===step)$('nav-'+i).setAttribute('aria-current','step');
     else $('nav-'+i).removeAttribute('aria-current');
   }
   if(step===2)updateExport();
   $('step-title-'+step).focus();
 }
 function profile(){const p=normalize(state);p.stages=p.stages.map((s,i)=>({name:s.name.trim()||stages[i].name,event:s.event.trim(),route:s.route.trim(),target:s.target===''?null:Number(s.target),observed:s.observed===''?null:Number(s.observed)}));fields.forEach(k=>p[k]=p[k].trim());return p;}
 function prompt(){
   const c=profile();
   const lines=[
    'FUNNEL SETUP — The Optimized CEO',
    'Business: '+(c.business||'[your business]'),
    'Offer or journey: '+(c.offer||'[one offer or journey]'),
    'Sources to check: '+(c.tools||'[your own approved tools]'),
    'Review cadence: '+(c.cadence||'[choose a cadence]'),
    '', 'Stages (name / what counts / routes / target / observed for your review period):',
    ...c.stages.map((s,i)=>`${i+1}. ${s.name} / ${s.event||'[define the event]'} / ${s.route||'[define channels or routes]'} / ${s.target===null?'[set a target]':s.target} / ${s.observed===null?'[not recorded]':s.observed}`),
    '', 'Sheet starter (CSV columns):',
    'event_date,person_reference,stage,event,source,notes',
    '', 'Agent prompt:',
    'Review only the Sheet and sources I explicitly share. Explain which review period and cohort you used. Count distinct person_reference values per stage for that cohort, only when the named event is verified. Keep “not recorded” separate from zero. Divide each stage by the prior stage only when the denominators are comparable; do not invent missing transitions. Compare entered targets to observed counts for the same period. Report one measured gap, one possible explanation marked as a hypothesis, and one next check I can make. Do not write back, contact leads, or connect tools without my approval.'
   ];
   return lines.join('\n');
 }
 function renderBoard(){
   const cfg=profile(),root=$('local-board');
   root.replaceChildren();
   cfg.stages.forEach((s,i)=>{
     const block=document.createElement('article');block.className='local-stage';
     const name=document.createElement('h4');name.textContent=s.name;
     const metric=document.createElement('p');metric.className='actual';metric.textContent=s.observed===null?'—':fmt(s.observed);
     const meta=document.createElement('p');const notes=[];notes.push(s.target===null?'No target':('Target '+fmt(s.target)));if(s.target!==null&&s.target>0&&s.observed!==null)notes.push(pct(s.observed,s.target)+' of target');if(i&&s.observed!==null&&cfg.stages[i-1].observed>0&&s.observed<=cfg.stages[i-1].observed)notes.push(pct(s.observed,cfg.stages[i-1].observed)+' from prior');meta.textContent=notes.join(' · ');
     block.append(name,metric,meta);if(s.route){const route=document.createElement('p');route.textContent=s.route;block.append(route);}root.append(block);
   });
 }
 function updateExport(){ $('export-data').value=prompt(); renderBoard(); }
 function save(){
   try{localStorage.setItem(lsKey,JSON.stringify(normalize(state)));$('save-state').textContent='Saved on this device.';}
   catch{$('save-state').textContent='Browser storage is unavailable. Export before closing.';}
   if(step===2)updateExport();
 }
 $('setup-stages').innerHTML=stages.map((s,i)=>`<fieldset><legend>0${i+1} / ${s.name}</legend><div class="stage-fields"><label>Stage name<input id="sf-${i}-name" maxlength="36"></label><label>What counts here<input id="sf-${i}-event" maxlength="120" placeholder="${s.suggest}"></label><label>Channels / routes<input id="sf-${i}-route" maxlength="160" placeholder="e.g. Search, social, referral"></label><label>Target count<input id="sf-${i}-target" type="number" inputmode="numeric" min="0" max="1000000" step="1" placeholder="Optional"></label><label>Observed count<input id="sf-${i}-observed" type="number" inputmode="numeric" min="0" max="1000000" step="1" placeholder="Not recorded"></label></div></fieldset>`).join('');
 function initFields(){
   fields.forEach(k=>{$(k).value=state[k]});
   state.stages.forEach((s,i)=>Object.keys(s).forEach(k=>{$('sf-'+i+'-'+k).value=s[k]}));
   updateExport();
 }
 fields.forEach(k=>$(k).addEventListener('input',e=>{state[k]=e.target.value;save()}));
 stages.forEach((_,i)=>['name','event','route','target','observed'].forEach(k=>$('sf-'+i+'-'+k).addEventListener('input',e=>{state.stages[i][k]=e.target.value;if((k==='target'||k==='observed')&&!e.target.validity.valid){$('save-state').textContent='Use a whole count from 0 to 1,000,000.';return;}save();})));
 for(let i=0;i<3;i++)$('nav-'+i).addEventListener('click',()=>go(i));
 $('next-0').addEventListener('click',()=>go(1));$('back-1').addEventListener('click',()=>go(0));$('next-1').addEventListener('click',()=>{const invalid=[...$('setup-stages').querySelectorAll('input[type=number]')].find(b=>!b.validity.valid);if(invalid){invalid.reportValidity();return;}go(2)});$('back-2').addEventListener('click',()=>go(1));
 $('copy-config').addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText($('export-data').value);$('export-result').textContent='Copied setup and prompt.';}
   catch{$('export-data').focus();$('export-data').select();$('export-result').textContent='Text selected. Use your device’s Copy command.';}
 });
 $('download-config').addEventListener('click',()=>{
   const data=profile();const blob=new Blob([JSON.stringify({version:1,connectionStatus:'not_connected',...data},null,2)+'\n'],{type:'application/json'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download='optimized-funnel-setup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);$('export-result').textContent='Downloaded your setup JSON.';
 });
 $('reset-config').addEventListener('click',()=>{state=defaults();try{localStorage.removeItem(lsKey);$('save-state').textContent='Local setup cleared.';}catch{$('save-state').textContent='Setup cleared for this session.';}initFields();$('export-result').textContent='Local setup cleared.';});
 initFields();$('save-state').textContent='Changes save in this browser.';showStage(0);
})();
