'use strict';
// Browser-only source configuration; no account auth, data fetch, or credentials.
let publicMode='demo';
const publicKey='toc-public-exact-setup-v1';
const publicDefaults=()=>({business:'',period:'',stages:stages.map(s=>({name:s.name,target:'',observed:''})),sources:{}});
const publicText=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const publicNumber=v=>/^[0-9]{1,7}$/.test(v??'')&&Number(v)<=1e6?String(Number(v)):'';
function publicNormalize(v){const d=publicDefaults();if(!v||typeof v!=='object')return d;d.business=publicText(v.business,100);d.period=publicText(v.period,100);
 d.stages=d.stages.map((s,i)=>({name:publicText(v.stages?.[i]?.name,36)||s.name,target:publicNumber(v.stages?.[i]?.target),observed:publicNumber(v.stages?.[i]?.observed)}));
 Object.entries(v.sources||{}).filter(([k])=>Object.hasOwn(mapData,k)).forEach(([k,x])=>{if(x&&typeof x==='object')d.sources[k]={platform:publicText(x.platform,50),name:publicText(x.name,80),method:x.method==='csv'?'csv':'manual'};});return d}
let publicState;try{publicState=publicNormalize(JSON.parse(localStorage.getItem(publicKey)||'null'))}catch{publicState=publicDefaults()}
const publicMapLabels=Object.fromEntries(Object.entries(mapData).map(([k,n])=>[k,{name:n.name,note:n.smallPrint,aria:n.el.getAttribute('aria-label')}]));
const publicRailHTML=rails.map(r=>r.innerHTML);
function savePublic(){try{localStorage.setItem(publicKey,JSON.stringify(publicNormalize(publicState)));$('setup-status').textContent='Saved on this device.'}catch{$('setup-status').textContent='Storage unavailable; download before closing.'}}
function applyPublicMap(){
 for(const [k,n]of Object.entries(mapData)){const item=publicState.sources[k],base=publicMapLabels[k];const label=n.el.querySelector('.mapName'),note=n.el.querySelector('.mapNote');
 if(publicMode==='setup'){label.replaceChildren();if(logo[k]){const wrap=document.createElement('span');wrap.className='logoBox';wrap.innerHTML=logo[k];label.append(wrap)}label.append(document.createTextNode(item?.name||base.name));let el=note;if(!el){el=document.createElement('span');el.className='mapNote';n.el.append(el);el.dataset.added='1'}el.textContent=item?item.platform+' · '+(item.method==='csv'?'CSV':'Manual'):'Add source';n.el.classList.toggle('publicConfigured',!!item);n.el.setAttribute('aria-label','Configure '+base.name);}
 else{if(note?.dataset.added)note.remove();else if(note)note.textContent=base.note;if(n.stage>0)label.textContent=base.name;else{label.replaceChildren();if(logo[k]){const wrap=document.createElement('span');wrap.className='logoBox';wrap.innerHTML=logo[k];label.append(wrap)}label.append(document.createTextNode(base.name))}n.el.classList.remove('publicConfigured');n.el.setAttribute('aria-label',base.aria)}}
 rails.forEach((r,i)=>{if(publicMode==='setup'){r.querySelector('b').textContent=publicState.stages[i].name;r.querySelector('span').textContent=publicState.stages[i].observed===''?'Not recorded':publicState.stages[i].observed+' recorded'}else r.innerHTML=publicRailHTML[i]});
}
function publicForm(){ $('setup-business').value=publicState.business;$('setup-period').value=publicState.period;$('setup-counts').replaceChildren();publicState.stages.forEach((s,i)=>{
  const box=document.createElement('fieldset');const heading=document.createElement('legend');heading.textContent=stages[i].name;box.append(heading);
  for(const [k,title,type]of [['name','Stage name','text'],['target','Target count','number'],['observed','Recorded total','number']]){
    const l=document.createElement('label');l.textContent=title;const input=document.createElement('input');input.type=type;input.value=s[k];input.id='public-'+i+'-'+k;if(type==='number'){input.min='0';input.max='1000000';input.step='1';input.placeholder='Not recorded'}else input.maxLength=36;
    input.addEventListener('input',()=>{if(type==='number'&&!input.validity.valid)return;publicState.stages[i][k]=type==='number'?publicNumber(input.value):input.value;savePublic();applyPublicMap()});l.append(input);box.append(l);}
  $('setup-counts').append(box);
 });}
function setPublicMode(v){publicMode=v;const on=v==='setup';if(kpi)show(false);if(!mapping)$('viewToggle').click();play(false);document.body.classList.toggle('publicSetup',on);$('setup-toggle').setAttribute('aria-pressed',String(on));$('setup-toggle').textContent=on?'Sample data':'Setup';$('public-setup').hidden=!on;
 $('open').hidden=on;$('replayActions').hidden=on;$('about').lastChild.textContent=on?'Local setup · not connected':'Fictional sample';$('activityTitle').textContent='Recent activity';$('period').textContent=on?'Local setup · no live connections':'Fictional sample';
 if(on){publicForm();$('state').textContent='Configure a source';$('progress').textContent='No account connected';document.querySelector('.mapTop .legend span:first-child').lastChild.textContent='Starter route';}
 else{document.querySelector('.mapTop .legend span:first-child').lastChild.textContent='Sample route';playlist('all');play(false)}
 applyPublicMap();requestAnimationFrame(()=>{layoutDiagram();applyPublicMap()})}
$('setup-toggle').onclick=()=>setPublicMode(publicMode==='setup'?'demo':'setup');
$('setup-business').oninput=e=>{publicState.business=e.target.value;savePublic()};
$('setup-period').oninput=e=>{publicState.period=e.target.value;savePublic()};
rails.forEach((r,i)=>{r.addEventListener('click',e=>{if(publicMode==='setup'){e.stopImmediatePropagation();$('public-'+i+'-name').focus()}},true)});
const sourceChoices=['Google Sheets','Google Analytics','Instagram','Facebook','LinkedIn','YouTube','TikTok','ActiveCampaign','HubSpot','Mailchimp','Calendly','Stripe','Zapier','Other / manual'];
let sourceSession=0;
function parsePublicCSV(text,stage){const rows=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()).map(line=>{let row=[],field='',q=false;for(let j=0;j<line.length;j++){const c=line[j];if(c==='"'){if(q&&line[j+1]==='"'){field+='"';j++}else q=!q}else if(c===','&&!q){row.push(field.trim());field=''}else field+=c}if(q)throw Error('Unclosed CSV quote.');row.push(field.trim());return row});const h=rows.shift()?.map(x=>x.toLowerCase()).join(',');let n;if(h==='count'&&rows.length===1&&rows[0].length===1)n=rows[0][0];else if(h==='stage,count'){const m=rows.filter(x=>x.length===2&&x[0].toLowerCase()===stage.toLowerCase());if(m.length===1)n=m[0][1]}const value=publicNumber(n);if(value==='')throw Error('Expected a single valid aggregate count (0–1,000,000) for this stage.');return value}
function openPublicSource(key){const id=++sourceSession,n=mapData[key],prev=publicState.sources[key],stage=publicState.stages[n.stage];let pending=null;
 modal('<h2 id="dialogTitle">'+html(publicMapLabels[key].name)+'</h2><p>Configure a source for '+html(stage.name)+'. A configured source is not a live connection; no account credentials are requested.</p><form id="public-source-form"><label>Platform<select id="public-platform"><option value="">Choose a source</option>'+sourceChoices.map(x=>'<option>'+html(x)+'</option>').join('')+'</select></label><label>Source label<input id="public-source-name" maxlength="80" required></label><label>Update method<select id="public-method"><option value="manual">Manual counts</option><option value="csv">Local CSV import</option></select></label><label id="public-file-label" hidden>Aggregate CSV <input id="public-file" type="file" accept=".csv,text/csv"></label><p>CSV: one row in a <code>count</code> column, or a <code>stage,count</code> CSV with one matching stage. This sets the selected stage total; it does not sum multiple sources.</p><p id="public-result" role="status"></p><div class="setup-actions"><button type="submit" class="primary">Save source</button><button type="button" id="public-remove">Remove source</button></div></form>');
 $('public-platform').value=prev?.platform||'';$('public-source-name').value=prev?.name||'';$('public-method').value=prev?.method||'manual';$('public-file-label').hidden=$('public-method').value!=='csv';
 $('public-method').onchange=()=>{$('public-file-label').hidden=$('public-method').value!=='csv';pending=null;$('public-file').value='';$('public-result').textContent=''};
 $('public-file').onchange=async()=>{pending=null;const f=$('public-file').files[0];if(!f)return;try{if(f.size>100000)throw Error('Use an aggregate CSV smaller than 100 KB.');const raw=await f.text();if(id!==sourceSession||!$('dialog').open||$('public-file')?.files[0]!==f)return;pending=parsePublicCSV(raw,stage.name);$('public-result').textContent='Ready to record '+pending+'. Save source to apply.'}catch(error){$('public-result').textContent=error.message}};
 $('public-source-form').onsubmit=e=>{e.preventDefault();let platform=$('public-platform').value,name=$('public-source-name').value.trim(),method=$('public-method').value;if(!platform||!name){$('public-result').textContent='Choose a platform and enter a source label.';return}if(method==='csv'&&$('public-file').files.length&&pending===null){$('public-result').textContent='Import a valid file first.';return}
 publicState.sources[key]={platform,name,method};if(pending!==null&&method==='csv')stage.observed=pending;savePublic();publicForm();applyPublicMap();$('dialog').close();};
 $('public-remove').onclick=()=>{delete publicState.sources[key];savePublic();applyPublicMap();$('dialog').close()};
}
$('setup-clear').onclick=()=>{publicState=publicDefaults();try{localStorage.removeItem(publicKey)}catch{}publicForm();applyPublicMap();$('setup-status').textContent='Local setup cleared.'};
$('setup-export').onclick=()=>{const body=JSON.stringify({connectionStatus:'not_connected',...publicNormalize(publicState)},null,2),url=URL.createObjectURL(new Blob([body],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='funnel-setup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('setup-status').textContent='Downloaded local setup.'};
const priorLayout=layoutDiagram;layoutDiagram=function(){priorLayout();if(publicMode==='setup')applyPublicMap()};
