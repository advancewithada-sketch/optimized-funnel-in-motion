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
 // TOC mark: the actual website's 3D octahedron geometry and camera.
 const logoV=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 const logoE=[[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[2,5],[3,4],[3,5]];
 const logoGroup=$('toc-edges'),logoNS='http://www.w3.org/2000/svg';
 const logoLines=logoE.map(()=>{const l=document.createElementNS(logoNS,'line');l.setAttribute('stroke','#0a0a0c');l.setAttribute('stroke-linecap','round');logoGroup.append(l);return l;});
 const logoMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const logoFocal=60/Math.tan(17.5*Math.PI/180);
 function drawLogo(t=0){
  const q=(t%90000)/90000,ax=-22*Math.PI/180+4*Math.PI*q,ay=6*Math.PI*q,az=Math.PI/4+4*Math.PI*q;
  const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);
  const projected=logoV.map(([x,y,z])=>{let xx=x*cz-y*sz,yy=x*sz+y*cz,zz=z;[xx,zz]=[xx*cy+zz*sy,-xx*sy+zz*cy];[yy,zz]=[yy*cx-zz*sx,yy*sx+zz*cx];const scale=logoFocal/(4.2-zz);return [60+xx*scale,60-yy*scale,scale];});
  logoGroup.setAttribute('transform','translate(0 '+(3*Math.sin(t*2*Math.PI/6000)).toFixed(3)+')');
  logoE.forEach(([a,b],i)=>{const p=projected[a],r=projected[b],l=logoLines[i];l.setAttribute('x1',p[0].toFixed(3));l.setAttribute('y1',p[1].toFixed(3));l.setAttribute('x2',r[0].toFixed(3));l.setAttribute('y2',r[1].toFixed(3));l.setAttribute('stroke-width',(.07*(p[2]+r[2])/2).toFixed(3));});
 }
 let logoFrame=0,logoLast=-Infinity,logoStart=null;
 function animateLogo(now){if(logoMotion.matches||document.hidden)return;if(logoStart===null)logoStart=now;if(now-logoLast>=1000/30){drawLogo(now-logoStart);logoLast=now;}logoFrame=requestAnimationFrame(animateLogo);}
 function refreshLogo(){cancelAnimationFrame(logoFrame);if(logoMotion.matches){drawLogo(0);return;}if(!document.hidden)logoFrame=requestAnimationFrame(animateLogo);}
 drawLogo(0);refreshLogo();logoMotion.addEventListener?.('change',refreshLogo);document.addEventListener('visibilitychange',refreshLogo);

 const lsKey='toc-funnel-setup-v1';
 const fields=['business','offer','tools','cadence'];
 const defaults=()=>({business:'',offer:'',tools:'',cadence:'',sources:{},stages:stages.map(s=>({name:s.name,event:'',route:'',target:'',observed:''}))});
 const clean=(value,max)=>typeof value==='string'?value.slice(0,max):'';
 const normalize=(raw)=>{
   const d=defaults();
   if(!raw||typeof raw!=='object')return d;
   fields.forEach(k=>{d[k]=clean(raw[k],k==='tools'?140:k==='offer'?120:100)});
   if(!['','Weekly','Every two weeks','Monthly'].includes(d.cadence))d.cadence='';
   d.stages=d.stages.map((x,i)=>{const s=raw.stages?.[i];const number=v=>{const z=clean(v,9);return /^\d{1,7}$/.test(z)&&Number(z)<=1000000?z:''};return {name:typeof s?.name==='string'?clean(s.name,36):x.name,event:clean(s?.event,120),route:clean(s?.route,160),target:number(s?.target),observed:number(s?.observed)};});
   d.sources={}; if(raw.sources&&typeof raw.sources==='object')Object.entries(raw.sources).forEach(([k,v])=>{if(/^\d-\d$/.test(k)&&v&&typeof v==='object')d.sources[k]={platform:clean(v.platform,50),name:clean(v.name,80),method:v.method==='csv'?'csv':'manual'};});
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
 const palette=['#a18bc5','#7aa7d5','#6ca99d','#bd9768','#c189a7'];
 const nodeNames=[['Organic social','Search','Partner referral','Newsletter'],['Lead magnet','Inquiry form','Email opt-in'],['Welcome series','Discovery call','Follow-up'],['Proposal','Paid booking'],['Renewal','Referral']];
 const edges=[[[0,0],[0,1,1],[1,1],[2,1],[2,2,1],[3,2]],[[0,0],[0,2,1],[1,1],[1,2,1],[2,0],[2,2]],[[0,0],[0,1,1],[1,0],[1,1],[2,0,1],[2,1]],[[0,0,1],[1,0],[1,1]]];
 const elt=(tag,attrs={},str='')=>{const el=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);if(str)el.textContent=str;return el;};
 const laneY=i=>10+i*124, nodeWidth=190,nodeHeight=50;
 const nodeX=(i,j)=>220+((840/nodeNames[i].length)*(j+.5))-nodeWidth/2;
 const lanes=[],paths=[],dots=[],nodeGroups=[];
 const shorten=(str,max=24)=>str.length>max?str.slice(0,max-1)+'…':str;
 nodeNames.forEach((lane,i)=>{
  const y=laneY(i),g=elt('g',{'data-lane':i,class:'lane'});
  g.append(elt('rect',{x:8,y,width:1130,height:100,rx:13,fill:palette[i],'fill-opacity':.07,stroke:palette[i],'stroke-opacity':.28}));
  g.append(elt('rect',{x:27,y:y+23,width:18,height:3,rx:1.5,fill:palette[i]}));
  g.append(elt('text',{x:27,y:y+51,class:'lane-label'},stages[i].name));
  g.append(elt('text',{x:27,y:y+74,class:'lane-count'},fmt(stages[i].n)+' people'));
  svg.append(g);lanes.push(g);
 });
 edges.forEach((group,i)=>{paths[i]=group.map(([a,b,optional])=>{
  const x=nodeX(i,a)+nodeWidth/2,xx=nodeX(i+1,b)+nodeWidth/2,y=laneY(i)+77,yy=laneY(i+1)+27;
  const d='M'+x+' '+y+' C'+x+' '+(y+30)+' '+xx+' '+(yy-30)+' '+xx+' '+yy;
  const path=elt('path',{d,fill:'none',stroke:palette[i+1],'stroke-width':1.35,'stroke-opacity':.75,...(optional?{'stroke-dasharray':'4 5'}:{}),'data-hop':i,class:'network-edge'});
  svg.append(path);return path;
 });});
 nodeNames.forEach((lane,i)=>lane.forEach((name,j)=>{
  const x=nodeX(i,j),y=laneY(i)+27,g=elt('g',{class:'node','data-node-lane':i,'data-node-id':i+'-'+j,role:'button',tabindex:0,'aria-label':'Example node: '+name});
  g.append(elt('rect',{x,y,width:nodeWidth,height:nodeHeight,rx:10,fill:'#fff',stroke:palette[i],'stroke-opacity':.65}));
  g.append(elt('circle',{cx:x+13,cy:y+20,r:3,fill:palette[i]}));
  g.append(elt('text',{x:x+23,y:y+23,class:'node-label'},name));
  g.append(elt('text',{x:x+23,y:y+39,class:'node-status'},'Sample source'));
  svg.append(g);nodeGroups.push({g,i,j,name});
  g.addEventListener('click',()=>openSource(i,j));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSource(i,j);}});
 }));
 for(let j=0;j<12;j++){const dot=elt('circle',{r:j%3===0?3.6:2.7,fill:'#087be8',stroke:'#fff','stroke-width':.6,opacity:0,'pointer-events':'none'});svg.append(dot);dots.push(dot);}
 let frame=0;
 function position(){
  const filter=$('lane-filter').value;
  stages.forEach((s,i)=>{const b=$('stage-'+i);const label=view==='demo'?s.name:state.stages[i].name||s.name;const value=view==='demo'?fmt(s.n):state.stages[i].observed===''?'—':fmt(Number(state.stages[i].observed));b.querySelector('span').textContent=String(i+1).padStart(2,'0')+' '+label;b.querySelector('b').textContent=value;b.setAttribute('aria-label',label+', '+(view==='demo'?value+' fictional people':value==='—'?'not recorded':value+' recorded'));});
  lanes.forEach((g,i)=>{g.classList.toggle('active',i===selected);g.classList.toggle('dim',filter!=='all'&&+filter!==i);g.querySelector('.lane-label').textContent=view==='demo'?stages[i].name:shorten(state.stages[i].name||stages[i].name,19);g.querySelector('.lane-count').textContent=view==='demo'?fmt(stages[i].n)+' people':(state.stages[i].observed===''?'Not recorded':fmt(Number(state.stages[i].observed))+' recorded');});
  nodeGroups.forEach(({g,i,j,name})=>{const src=state.sources[i+'-'+j];const label=view==='demo'?name:(src?.name||('Add source '+(j+1)));g.classList.toggle('active',i===selected);g.classList.toggle('dim',filter!=='all'&&+filter!==i);g.querySelector('.node-label').textContent=shorten(label);g.querySelector('.node-status').textContent=view==='demo'?'Sample source':src?(shorten(src.platform,20)+' · '+(src.method==='csv'?'CSV':'Manual')):'Not configured';g.setAttribute('aria-label',view==='demo'?'Example node: '+name:'Configure source: '+label);});
  paths.forEach((p,i)=>p.forEach(el=>{el.classList.toggle('active',i===Math.min(selected,3));el.classList.toggle('dim',filter!=='all'&&Math.abs(+filter-i)>1);}));
  renderDots(0);
 }
 function renderDots(time){const group=paths[Math.min(selected,3)],count=view==='demo'?[12,9,6,4,2][selected]:0;dots.forEach((d,j)=>{
   if(j>=count){d.setAttribute('opacity',0);return;}
   const path=group[j%group.length],frac=playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches?((time*Number($('speed').value)/1350+j*.137)%1):.3+(j%4)*.15;
   const pt=path.getPointAtLength(path.getTotalLength()*frac);
   d.setAttribute('cx',pt.x);d.setAttribute('cy',pt.y);d.setAttribute('opacity',.85);
 });}
 function tick(time){if(!playing)return;renderDots(time);frame=requestAnimationFrame(tick);}
 let sourceKey='',sourceReturn=null,pendingCount=null;
 function openSource(i,j){stop();sourceKey=i+'-'+j;sourceReturn=document.activeElement;pendingCount=null;const src=state.sources[sourceKey],isDemo=view==='demo';
   $('source-heading').textContent=isDemo?nodeNames[i][j]:(src?.name||'Configure source');
   $('source-context').textContent=(isDemo?stages[i].name:(state.stages[i].name||stages[i].name))+' · '+(isDemo?'Fictional example':'Your local setup');
   $('source-demo-note').hidden=!isDemo;$('source-config').hidden=isDemo;$('source-setup').hidden=!isDemo;
   $('source-platform').value=src?.platform||'';$('source-name').value=src?.name||'';$('source-method').value=src?.method||'manual';$('csv-label').hidden=$('source-method').value!=='csv';$('source-csv').value='';$('source-result').textContent='';
   $('source-dialog').showModal();
 }
 $('source-close').addEventListener('click',()=>$('source-dialog').close());
 $('source-dialog').addEventListener('close',()=>sourceReturn?.focus());
 $('source-setup').addEventListener('click',()=>{const [i,j]=sourceKey.split('-').map(Number);$('source-dialog').close();setView('setup');openSource(i,j);});
 $('source-method').addEventListener('change',()=>{$('csv-label').hidden=$('source-method').value!=='csv';pendingCount=null;$('source-result').textContent='';});
 function csvRow(line){const cells=[];let val='',quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){val+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){cells.push(val.trim());val='';}else val+=ch;}if(quoted)throw Error('Unclosed CSV quote.');cells.push(val.trim());return cells;}
 $('source-csv').addEventListener('change',async()=>{pendingCount=null;const f=$('source-csv').files[0];if(!f)return;const key=sourceKey;try{if(f.size>100000)throw Error('Use an aggregate CSV smaller than 100 KB.');const raw=await f.text();if(sourceKey!==key||!$('source-dialog').open||$('source-csv').files[0]!==f)return;const rows=raw.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()).map(csvRow),headers=rows.shift()?.map(x=>x.toLowerCase());const i=Number(sourceKey[0]);let count;if(headers?.join(',')==='count'&&rows.length===1&&rows[0].length===1)count=rows[0][0];else if(headers?.join(',')==='stage,count'){const m=rows.filter(r=>r.length===2&&r[0].toLowerCase()===(state.stages[i].name||stages[i].name).toLowerCase());if(m.length===1)count=m[0][1];}if(!/^\d{1,7}$/.test(count??'')||Number(count)>1000000)throw Error('Expected one matching non-negative whole count (0–1,000,000).');pendingCount=String(Number(count));$('source-result').textContent='Ready to record '+pendingCount+' as the selected stage total. Save to apply.';}catch(e){$('source-result').textContent=e.message;}});
 $('source-save').addEventListener('click',()=>{const platform=$('source-platform').value,name=$('source-name').value.trim(),method=$('source-method').value;if(method==='csv'&&$('source-csv').files.length&&pendingCount===null){$('source-result').textContent='Choose a valid CSV or clear the file before saving.';return;}if(!platform||!name){$('source-result').textContent='Choose a platform and enter a source label.';return;}state.sources[sourceKey]={platform,name,method};if(method==='csv'&&pendingCount!==null){const i=Number(sourceKey[0]);state.stages[i].observed=pendingCount;$('sf-'+i+'-observed').value=pendingCount;}save();position();$('source-dialog').close();});
 $('source-clear').addEventListener('click',()=>{delete state.sources[sourceKey];save();position();$('source-dialog').close();});
 function showStage(i){
   selected=i;
   stages.forEach((_,j)=>$('stage-'+j).setAttribute('aria-pressed',String(i===j)));
   const s=stages[i],previous=stages[i-1]?.n;$('scrub').value=String(i);
   if(view==='setup'){const cfg=state.stages[i];$('detail').replaceChildren();const h=document.createElement('h3');h.textContent=cfg.name||s.name;const p=document.createElement('p');p.textContent='Select a node above to configure a source. No live connection is active.';const n=document.createElement('p');n.textContent='Recorded: '+(cfg.observed===''?'not recorded':fmt(Number(cfg.observed)));$('detail').append(h,p,n);position();return;}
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
   timer=setTimeout(advance,1050/Number($('speed').value));
 }
 function start(reset){
   stop();
   if(view!=='demo')return;
   if(reset||selected===stages.length-1)showStage(0);
   playing=true;frame=requestAnimationFrame(tick);$('play').textContent='Pause flow';
   $('motion-message').textContent='Replaying the fictional funnel.';
   timer=setTimeout(advance,1050/Number($('speed').value));
 }
 stages.forEach((_,i)=>$('stage-'+i).addEventListener('click',()=>{stop();showStage(i);}));
 $('play').addEventListener('click',()=>playing?stop('Paused at '+stages[selected].name+'.'):start(false));
 $('replay').addEventListener('click',()=>start(true));
 $('prev').addEventListener('click',()=>{stop();showStage(Math.max(0,selected-1));});$('next').addEventListener('click',()=>{stop();showStage(Math.min(4,selected+1));});$('scrub').addEventListener('input',e=>{stop();showStage(Number(e.target.value));});$('lane-filter').addEventListener('change',position);$('map-fit').addEventListener('click',()=>{const map=document.querySelector('.network-scroll'),fitted=map.classList.toggle('fitted');map.scrollTo({left:0,behavior:'instant'});$('map-fit').textContent=fitted?'Actual size':'Fit map';$('map-fit').setAttribute('aria-pressed',String(fitted));$('lane-filter').value='all';position();});
 window.addEventListener('resize',position);
 function setView(next,focus=false){
   view=next;const isDemo=view==='demo';
   if(!isDemo)stop();
   $('demo').hidden=!isDemo;$('demo-handoff').hidden=!isDemo;$('setup').hidden=isDemo;$('play').disabled=!isDemo;$('replay').disabled=!isDemo;$('speed').disabled=!isDemo;
   $('map-description').textContent=isDemo?'Explore a fictional flow. Select any node or stage for details.':'Click any node to configure your platform and manually record or import counts.';
   document.querySelector('.chartnote').textContent=isDemo?'Sample movement is illustrative, not individual people or live activity.':'Source configuration and aggregate counts are stored only in this browser. The paths are starter routes, not verified live connections.';
   $('demo-tab').setAttribute('aria-pressed',String(isDemo));
   $('setup-tab').setAttribute('aria-pressed',String(!isDemo));
   $('view-status').lastChild.textContent=isDemo?' Fictional example':' Your setup · on this device';
   showStage(selected);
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
    '', 'Configured sources (local configuration only; not live connections):',...Object.entries(c.sources).map(([k,src])=>k+': '+src.name+' / '+src.platform+' / '+src.method),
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
   if(step===2)updateExport();if(view==='setup')showStage(selected);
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
 $('reset-config').addEventListener('click',()=>{state=defaults();try{localStorage.removeItem(lsKey);$('save-state').textContent='Local setup cleared.';}catch{$('save-state').textContent='Setup cleared for this session.';}initFields();position();$('export-result').textContent='Local setup cleared.';});
 initFields();$('save-state').textContent='Changes save in this browser.';showStage(0);
})();
