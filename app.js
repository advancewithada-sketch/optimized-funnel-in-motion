const $=id=>document.getElementById(id);
const paths={
 users:'M15 20v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.5 3.5 0 0 1 0 7m1 3q5 1 5 6',
 prev:'M5 5v14M19 5 8 12l11 7Z', next:'M19 5v14M5 5l11 7-11 7Z',
 camera:'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4Z',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',volume:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
 pulse:'M2 12h5l3-9 4 18 3-9h5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
 chart:'M5 20v-7m7 7V4m7 16V9',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
 shrink:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
 restart:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 pause:'M7 5h2v14H7zM15 5h2v14h-2z',play:'M6 4v16l13-8z',
 filter:'M3 7h10m4 0h4M3 17h4m4 0h10M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 close:'M5 5l14 14M5 19 19 5',right:'M9 5l7 7-7 7',info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 11v5m0-9v.2',
 magnet:'M3.4 9.9 10.5 2.8l3.2 3.3-7 7a3.2 3.2 0 0 0 4.4 4.5l7-7 3.2 3.2-7 7A7.7 7.7 0 0 1 3.4 9.9ZM7.9 5.5l3.2 3.2m4.4 4.5 3.3 3.2',
 inbox:'M8 5H6a1.5 1.5 0 0 0-1.4 1L2 14v5q0 1.5 1.5 1.5h17Q22 20.5 22 19v-5l-2.6-8A1.5 1.5 0 0 0 18 5h-2M2 14h5.5L9 17h6l1.5-3H22M12 2v10m-3-3 3 3 3-3',
 mail:'M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2.5 6l8 6q1.5 1.1 3 0l8-6',
 card:'M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2 9.5h20M6 15h4',
 star:'M11.2 2.8q.8-1.5 1.6 0l2.6 5.4 5.9.8q1.6.3.45 1.5l-4.3 4.2 1 5.8q.3 1.6-1.2.9L12 18.5l-5.3 2.9q-1.5.7-1.2-.9l1-5.8-4.3-4.2Q1 9.3 2.7 9l5.9-.8Z'
};
function icon(k,cl=''){return '<svg class="'+cl+'" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
function control(id,k,label){$(id).innerHTML=icon(k);$(id).title=label;$(id).setAttribute('aria-label',label)}
const date=(d,yr=true)=>new Date(d+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:yr?'numeric':undefined,timeZone:'UTC'});
const mini=s=>'<span class="mini">'+icon(s.icon)+'</span>';
const badge=s=>'<span class="badge">'+s.name+'</span>';
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

let mapping=true;let mapReload=null;
let list=[],playing=!reduced,elapsed=0,duration=0,idx=-1,kpi=false,expanded=false,selected=0,scenes=[],ids=[],overview=reduced,scene,finish=false;
const nodes=stages.map((s,i)=>{
 const el=document.createElement('button');el.className='stationTab';el.style.setProperty('--tone',s.color);el.innerHTML='<i></i><span class="stageIcon">'+icon(s.icon)+'</span><span class="stageTitle">'+s.name+'</span><span class="stageStat"><b>'+s.amount+'</b> '+s.label.toLowerCase()+'</span>';el.title='View '+s.name+' KPIs';el.onclick=()=>show(true,i);$('nodes').append(el);$('filter').add(new Option(s.name,i));return el
});
let mode='all',group=true,runway=null;
const periods={all:'together',crm:'together'};
$('windowDays').onchange=()=>{periods[mode]=$('windowDays').value;playlist(mode)};
$('pick').add(new Option('A fictional lead or client…','',true,true));$('pick').options[0].disabled=true;
for(const [g,inds] of [
 ['Warm leads',all.filter(i=>leads[i].group==='warm')],
 ['Current clients',all.filter(i=>leads[i].group==='current')],
 ['Former clients',all.filter(i=>leads[i].group==='former')],
 ['Came by referral',all.filter(i=>leads[i].found==='ref'||leads[i].possible)],
 ['Email and social leads',all.filter(i=>['social','subscriber'].includes(leads[i].group))]
]){if(!inds.length)continue;
 const og=document.createElement('optgroup');og.label=g;inds.forEach(i=>og.append(new Option(leads[i].name+(leads[i].possible&&g.startsWith('Came')?' (unconfirmed)':''),i)));$('pick').append(og)
}
const modes=document.querySelectorAll('[data-mode]');
modes.forEach(b=>b.onclick=()=>playlist(b.dataset.mode));
function playlist(key='all'){
 mode=key;
 ids=key==='all'?all:key==='crm'?dubsado:[Number(key)];
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===key)));
 $('pick').value=['all','crm',idealID].includes(key)?'':key;
 $('pick').parentNode.classList.toggle('picked',!!$('pick').value);
 $('editIdeal').hidden=key!==idealID;
 $('leadTip').hidden=true;
 group=key==='all'||key==='crm';document.body.classList.toggle('collective',group);
 $('windowControl').hidden=!group;overview=reduced;cameraText();
 if(group){
  $('windowDays').value=periods[key];
  runway=periods[key]==='together'?together(ids):recap(ids,periods[key]);scenes=runway.chapters
 }else{nodes.forEach(n=>n.style.removeProperty("top"));runway=null;scenes=assemble(ids)}
 const singular=!group;
 control('prev','prev',singular?'Previous step':'Previous moment');control('next','next',singular?'Next step':'Next moment');
 $('next').hidden=scenes.length===1;
 if(scenes.length===1)control('prev','restart','Restart journey');
 duration=scenes.at(-1).stop;elapsed=0;idx=-1;$('seek').max=duration;$('duration').textContent=fmt(duration);
 $('ticks').innerHTML=scenes.filter((s,i)=>i>0).map(s=>'<i style="left:'+100*s.start/duration+'%"></i>').join('');
 update();play(!reduced||arguments.length>0);if(mapReload)mapReload()
}
function renderLog(){
 const f=+$('filter').value;
 const e=list.map((ev,i)=>({...ev,i})).filter(ev=>f===-1||ev.stage===f).reverse();
 $('log').innerHTML=e.map(ev=>{
 const s=stages[ev.stage];
 return '<button class="row" data-i="'+ev.i+'" style="--c:'+s.color+'"><span class="title">'+mini(s)+html(ev.title)+'</span><span class="source">'+html(ev.source)+'</span>'+badge(s)+'<time>'+date(ev.date)+'</time>'+icon('right','end')+'</button>';
 }).join('')||'<p class="empty">No '+(stages[f]?.name||'recorded')+' activity in this period. Try a longer replay.</p>';
 $('activityTitle').textContent=$('range').value==='all'?'Activity history':'Recent activity';
}
function loadRange(){
 const val=$('range').value;const start=new Date(cutoff+'T12:00Z');start.setUTCDate(start.getUTCDate()-Number(val==='all'?0:val)+1);
 const since=val==='all'?(events[0]?.date||cutoff):start.toISOString().slice(0,10);
 list=events.filter(ev=>ev.date>=since);$('filter').value=-1;
 $('range').title=date(since)+' – '+date(cutoff);$('period').textContent='Activity · '+$('range').title+' · Fictional sample';
 renderLog();
}
function play(v){
 playing=v;const end=elapsed>=duration;
 $('panel').classList.toggle('stopped',!v);$('state').textContent=v?'Funnel in motion':end?'Replay complete':'Paused';
 control('play',v?'pause':end?'restart':'play',v?'Pause replay':end?'Replay from start':'Play replay');
 if(typeof soundState==='function')soundState()
}
function update(){
 const found=scenes.findIndex(s=>elapsed<s.stop),i=found<0?scenes.length-1:found;
 const s=scenes[i],done=!group&&s.end&&elapsed-s.start>=s.arrival+.05;
 if(i!==idx||done!==finish){
  idx=i;scene=s;finish=done;
  if(group){
   $('progress').textContent=ids.length+(mode==='crm'?' Sample CRM contacts':' sample contacts');
   $('infoLine').textContent=s.stamp;$('headline').textContent=s.title;$('description').textContent=s.desc;
   $('caption').classList.remove('appear');void $('caption').offsetWidth;$('caption').classList.add('appear');
   $('seek').setAttribute('aria-valuetext',s.stamp+'. '+s.title);
  }else{
  const {l,a,b}=s;
  const [title,desc]=titleFor(l,b,a,done);
  $('progress').textContent=ids.length>1?'Lead '+(s.index+1)+' of '+ids.length:b.still?'Entry only':(l.ideal?'Example · ':'')+'Step '+s.step+' of '+s.legs;
  const meta=l.ideal?'Day '+(b.total||0):done&&(l.kw||l.leak||l.group==='former')?date(cutoff):date(b.date);
  const elapsedDays=b.still?'No next step':b.days===0?'Same day':b.days+(b.days===1?' day':' days');
  $('infoLine').textContent=(l.ideal?'Ideal client':l.record)+'  /  '+meta+'  /  '+elapsedDays;
  $('headline').textContent=done||b.still?title:nameOf(a.id)+' to '+nameOf(b.id);
  $('description').textContent=desc;
  $('caption').classList.remove('appear');void $('caption').offsetWidth;$('caption').classList.add('appear');
  $('seek').setAttribute('aria-valuetext',title+'. '+desc);
 }
 }
 const stage=group?s.stage:S(elapsed-scene.start<scene.leadIn+scene.flight*.53?scene.a.id:scene.b.id)[1];
 if(stage!==selected||!nodes[stage].classList.contains('active')){selected=stage;nodes.forEach((n,j)=>n.classList.toggle('active',stage===j))}
 $('elapsed').textContent=fmt(elapsed);$('seek').value=elapsed;$('seek').style.setProperty('--pct',elapsed/duration*100+'%')
}
function skip(diff){
 if(scenes.length>1){
  let target=diff<0&&elapsed-scene.start>2?idx:idx+diff;
  elapsed=scenes[(target+scenes.length)%scenes.length].start;update();play(true);return
 }
 elapsed=0;update();play(true)
}
$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1);
$('pick').onchange=()=>playlist($('pick').value);
function cameraText(){
 $('camera').hidden=mapping&&group;
 if(group){
  $('camera').innerHTML=icon(overview?'grid':'camera')+'<span>'+(overview?'Fixed view':'Orbit cam')+'</span>';
  $('camera').setAttribute('aria-pressed',overview);$('camera').title=overview?'Start orbit camera':'Hold camera steady';$('camera').setAttribute('aria-label',$('camera').title);return
 }
 $('camera').innerHTML=icon(overview?'grid':'camera')+'<span>'+(overview?'Overview':'Follow cam')+'</span>';
 $('camera').setAttribute('aria-pressed',overview);$('camera').title=overview?'Follow the lead':'Zoom out to the funnel';$('camera').setAttribute('aria-label',$('camera').title)
}
$('camera').onclick=()=>{overview=!overview;cameraText()};cameraText();
function toggle(){if(elapsed>=duration){elapsed=0;update()}play(!playing)}
$('play').onclick=toggle;
$('seek').oninput=()=>{elapsed=+$('seek').value;update();play(elapsed<duration&&playing)};
$('range').onchange=loadRange;$('filter').onchange=renderLog;
function enlarge(v){
 expanded=v;$('panel').classList.toggle('expanded',v);control('expand',v?'shrink':'expand',v?'Exit expanded replay':'Expand replay');
 document.querySelectorAll('header,.pagehead,.subhead,footer,#log').forEach(e=>e.inert=v);
 requestAnimationFrame(resizeFlow)
}
$('expand').onclick=()=>enlarge(!expanded);
document.addEventListener('keydown',e=>{
 if($('dialog').open||kpi)return;
 if(e.key==='Escape'&&expanded)enlarge(false);
 if(e.code==='Space'&&!e.target.closest('input,select,button')){e.preventDefault();toggle()}
});
function show(isKpi,i=0){
 if(expanded)enlarge(false);
 kpi=isKpi;$('motion').hidden=kpi;$('dashboard').hidden=!kpi;
 $('replayActions').hidden=kpi;$('open').hidden=kpi;document.body.classList.toggle('dashboard',kpi);
 soundState();
 if(kpi){selectStage(i);$('period').textContent='Fictional sample · '+syncTime()+' · Reporting windows vary by source.'}
 else{$('period').textContent='Activity · '+$('range').title+' · Fictional sample';requestAnimationFrame(resizeFlow)}
 window.scrollTo(0,0)
}
$('open').onclick=()=>show(true,selected);
$('back').onclick=()=>show(false);
$('metrics').innerHTML=stages.map((s,i)=>'<button class="metric panel" data-stage="'+i+'" style="--c:'+s.color+'"><span class="extras">'+mini(s)+s.name+'</span><strong>'+s.amount+'</strong>'+s.label+'</button>').join('');
$('insights').innerHTML='<div class="panel breakdown"><h2>Funnel performance</h2><p>Choose a measure to see how it was calculated.</p>'+stages.map((s,i)=>'<button class="measure" data-stage="'+i+'" style="--c:'+s.color+';--length:'+(s.d?Math.min(100,100*s.n/s.d):0)+'%"><span>'+s.chart+'<b>'+s.n+' / '+s.d+'</b></span><i></i></button>').join('')+'</div><div class="panel detail" id="detail"></div>';
function selectStage(i){
 const s=stages[i];
 document.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stage==i));
 $('detail').style.setProperty('--c',s.color);
 $('detail').innerHTML='<span class="source">'+s.src+'</span><h2>'+s.name+'</h2><p>'+s.desc+'</p><div class="facts">'+s.facts.map(([v,l])=>'<span><b>'+v+'</b>'+l+'</span>').join('')+'</div><h3>Next step</h3><p>'+s.next+'</p><button id="related">'+icon('history')+'View stage activity</button>';
 $('related').onclick=()=>{show(false);$('filter').value=i;renderLog();if(!$('log').querySelector('.row')){$('range').value='all';loadRange();$('filter').value=i;renderLog()}$('activityTitle').scrollIntoView({block:'start'})}
}
document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{selectStage(+b.dataset.stage);if(innerWidth<850)$('detail').scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})});
function modal(html){$('content').innerHTML=html;$('dialog').showModal()}
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()};
$('log').onclick=e=>{
 const b=e.target.closest('[data-i]');if(!b)return;
 const i=+b.dataset.i,ev=list[i],s=stages[ev.stage];
 const matches=stories.slice(0,leads.length).map((item,i)=>({...item,i})).filter(({l,path})=>path.some(p=>p.date===ev.date)&&((l.group==='social'&&nameOf(l.found)===ev.source)||ev.title.includes(l.name.split(' ')[0])));
 const buttons=matches.map(({i,l})=>'<button class="primary" data-watch="'+i+'">'+icon('play')+'Follow '+html(l.name)+'</button>').join('');
 modal('<div style="--c:'+s.color+'">'+mini(s)+'<h2 id="dialogTitle">'+html(ev.title)+'</h2><span class="source">'+date(ev.date)+' · '+html(ev.source)+'</span>'+badge(s)+'<p>'+html(ev.body||'Illustrative sample event.')+'</p><div class="extras">'+buttons+'<button id="toStage">View stage KPIs</button></div></div>');
 document.querySelectorAll('[data-watch]').forEach(btn=>btn.onclick=()=>{$('dialog').close();playlist(btn.dataset.watch);play(true);window.scrollTo(0,0)});
 $('toStage').onclick=()=>{$('dialog').close();show(true,ev.stage)};
};
$('about').onclick=$('sources').onclick=()=>modal('<h2 id="dialogTitle">About this public demo</h2><p>All people, routes and figures in Sample data are fictional. Map cards show a possible funnel for an example business. No private database is linked. In Setup, click a card to configure a platform or import a local aggregate CSV. Nothing synchronizes automatically or connects an account.</p><p>Play together compares routes in parallel; individual replay and the 3D view illustrate one example journey. KPI and activity history belong only to the sample mode.</p>');
$('editIdeal').onclick=()=>{
 const values=Object.fromEntries(ideal.steps);
 modal('<h2 id="dialogTitle">Ideal client timing</h2><p>Set the days between steps for this example journey.</p><form id="daysForm"><label class="toggle"><input type="checkbox" id="viaCoach" '+('coach' in values?'checked':'')+'> Include coaching</label>'+[['i_bt','Instagram to booking',3],['bt','Booking to session',7],['coach','Session to coaching',14],['coo','Time to Retainer',90],['refer','Time to first referral',120]].map(([key,title,d])=>'<label id="field'+key+'">'+title+'<input name="'+key+'" type="number" min="0" max="3650" step="1" required value="'+(values[key]??d)+'"></label>').join('')+'<button class="primary" type="submit">Play journey</button></form>');
 const adjust=()=>{$('fieldcoach').hidden=!$('viaCoach').checked};
 $('viaCoach').onchange=adjust;adjust();
 $('daysForm').onsubmit=e=>{
  e.preventDefault();ideal.steps=Array.from(new FormData(e.target)).filter(([k])=>k!=='coach'||$('viaCoach').checked).map(([k,n])=>[k,Number(n)]);
  stories[leads.length]=makePath(ideal);$('dialog').close();playlist(idealID);play(true)
 }
};
loadRange();playlist();
