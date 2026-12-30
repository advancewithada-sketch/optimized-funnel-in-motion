'use strict';
// Browser-only source configuration; no account auth, data fetch, or credentials.
let publicMode='demo';
const publicKey='toc-public-exact-setup-v1';
const builtinChannels=Object.keys(mapData).filter(k=>mapData[k].stage===0);
const captureTargets=Object.keys(mapData).filter(k=>mapData[k].stage===1);
const basePosition=Object.fromEntries(builtinChannels.map(k=>[k,{x:mapData[k].x,w:mapData[k].w}]));
const baseRoutes=mapKeys.slice();
const publicDefaults=()=>({business:'',period:'',channels:{hidden:[],custom:[],reviewed:false},stepsHidden:false,quiz:{capture:'',nurture:'',offers:'',retention:'',sheet:'',completed:false},stages:stages.map(s=>({name:s.name,target:'',observed:''})),sources:{}});
const publicText=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const publicNumber=v=>/^[0-9]{1,7}$/.test(v??'')&&Number(v)<=1e6?String(Number(v)):'';
function publicNormalize(v){const d=publicDefaults();if(!v||typeof v!=='object')return d;d.business=publicText(v.business,100);d.period=publicText(v.period,100);d.stepsHidden=!!v.stepsHidden;d.quiz={capture:publicText(v.quiz?.capture,180),nurture:publicText(v.quiz?.nurture,180),offers:publicText(v.quiz?.offers,180),retention:publicText(v.quiz?.retention,180),sheet:['new','existing','unsure'].includes(v.quiz?.sheet)?v.quiz.sheet:'',completed:!!v.quiz?.completed};d.channels.reviewed=!!v.channels?.reviewed;d.channels.hidden=Array.isArray(v.channels?.hidden)?[...new Set(v.channels.hidden.filter(k=>builtinChannels.includes(k)))]:[];d.channels.custom=Array.isArray(v.channels?.custom)?v.channels.custom.filter(x=>x&&/^custom_[a-z0-9]{1,16}$/.test(x.id)&&typeof x.name==='string'&&x.name.trim()).slice(0,5).map(x=>({id:x.id,name:publicText(x.name,45),target:captureTargets.includes(x.target)?x.target:'',hidden:!!x.hidden})):[];d.channels.custom=d.channels.custom.filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
 d.stages=d.stages.map((s,i)=>({name:publicText(v.stages?.[i]?.name,36)||s.name,target:publicNumber(v.stages?.[i]?.target),observed:publicNumber(v.stages?.[i]?.observed)}));
 Object.entries(v.sources||{}).filter(([k])=>(Object.hasOwn(mapData,k)||d.channels.custom.some(c=>c.id===k))).forEach(([k,x])=>{if(x&&typeof x==='object')d.sources[k]={platform:publicText(x.platform,50),name:publicText(x.name,80),method:x.method==='csv'?'csv':'manual'};});return d}
let publicState;try{publicState=publicNormalize(JSON.parse(localStorage.getItem(publicKey)||'null'))}catch{publicState=publicDefaults()}
const publicMapLabels=Object.fromEntries(Object.entries(mapData).map(([k,n])=>[k,{name:n.name,note:n.smallPrint,aria:n.el.getAttribute('aria-label')}]));
const publicRailHTML=rails.map(r=>r.innerHTML);
function savePublic(){updatePublicSteps();try{localStorage.setItem(publicKey,JSON.stringify(publicNormalize(publicState)));$('setup-status').textContent='Saved on this device.'}catch{$('setup-status').textContent='Storage unavailable; download before closing.'}}
function applyPublicMap(){
 for(const [k,n]of Object.entries(mapData)){const item=publicState.sources[k],base=publicMapLabels[k];const label=n.el.querySelector('.mapName'),note=n.el.querySelector('.mapNote');if(!base)continue;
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
function publicChannelLayout(){
 // Restore exact demo geometry every time. Custom cards/routes only exist in Setup.
 mapKeys.splice(0,mapKeys.length,...baseRoutes);
 for(const k of Object.keys(mapData).filter(k=>k.startsWith('custom_'))){mapData[k].el.remove();delete mapData[k];delete publicMapLabels[k];}
 builtinChannels.forEach(k=>{const n=mapData[k];n.x=basePosition[k].x;n.w=basePosition[k].w;n.el.hidden=false;n.el.style.left=n.x+'px';n.el.style.width=n.w+'px'});
 if(publicMode==='setup'){
  builtinChannels.forEach(k=>{mapData[k].el.hidden=publicState.channels.hidden.includes(k)});
  for(const c of publicState.channels.custom){
   mapNode(c.id,0,0,0,98,c.name,'','sourceBox');const n=mapData[c.id];mapCard(n);publicMapLabels[c.id]={name:c.name,note:'',aria:c.name+', show connections'};n.el.hidden=c.hidden;
   if(c.target&&!c.hidden)mapKeys.push(c.id+':'+c.target);
  }
  const active=Object.values(mapData).filter(n=>n.stage===0&&!n.el.hidden),w=Math.min(107,Math.max(68,spanX/Math.max(active.length,1)-7));
  active.forEach((n,i)=>{n.x=xx((i+.5)/active.length);n.w=w;n.el.style.left=n.x+'px';n.el.style.width=w+'px'});
 }
 layoutDiagram();applyPublicMap();
}
function updatePublicSteps(){
 $('public-brand-name').textContent=publicMode==='setup'&&publicState.business.trim()?publicState.business.trim():'The Optimized CEO';
 const configured=Object.keys(publicState.sources).some(k=>!!publicState.sources[k]?.platform&&!publicState.channels.hidden.includes(k)&&!publicState.channels.custom.some(c=>c.id===k&&c.hidden));
 const done=[!!publicState.business.trim(),publicState.channels.reviewed,!!(publicState.quiz.capture||publicState.quiz.nurture||publicState.quiz.offers||publicState.quiz.retention)||configured,!!publicState.quiz.sheet],next=done.indexOf(false);
 document.querySelectorAll('[data-setup-step]').forEach((b,i)=>{b.setAttribute('aria-current',i===next?'step':'false');b.closest('li').classList.toggle('done',done[i]);b.closest('li').classList.toggle('next',i===next);b.querySelector('.obn').textContent=done[i]?'✓':String(i+1);b.querySelector('.obst').textContent=done[i]?'Done · change':i===next?'Start':'Step '+(i+1);});
 $('public-step-status').textContent=done.filter(Boolean).length+' of 4 steps done';
}
function setPublicMode(v){
 publicMode=v;const on=v==='setup';if(kpi)show(false);play(false);document.body.classList.toggle('publicSetup',on);$('setup-toggle').setAttribute('aria-pressed',String(on));$('demo-mode').setAttribute('aria-pressed',String(!on));$('public-setup').hidden=!on;
 $('public-steps').hidden=!on||publicState.stepsHidden;$('public-local-tools').hidden=!on;$('public-show-steps').hidden=!publicState.stepsHidden;
 $('public-intro-copy').innerHTML=on?'<b>Setup view.</b> This is the starting map for your business. Tell us how your customers move through it, then choose whether to customize here or with your AI assistant. Your Google Sheet will hold the real data; live connection is not available yet.':'<b>Sample data.</b> You’re looking at an example of how customers find a business, make an inquiry, get to know it, become clients and come back or refer someone. Play the moving contacts to see where they go, or click any card to explore a path. Switch to Setup to make this map yours.';
 $('public-mode-pill').textContent=on?'Not connected · local setup':'Example only';
 $('open').hidden=on;$('replayActions').hidden=on;$('about').lastChild.textContent=on?'Local setup · not connected':'Fictional sample';$('activityTitle').textContent='Recent activity';$('period').textContent=on?'Local setup · no live connections':'Fictional sample';
 if(on){publicForm();$('state').textContent='Configure a source';$('progress').textContent='No account connected';document.querySelector('.mapTop .legend span:first-child').lastChild.textContent='Starter route';}
 else{document.querySelector('.mapTop .legend span:first-child').lastChild.textContent='Sample route';playlist('all');play(false)}
 publicChannelLayout();updatePublicSteps();
}
$('setup-toggle').onclick=()=>setPublicMode('setup');
$('demo-mode').onclick=()=>setPublicMode('demo');
function openChannelManager(){
 modal('<h2 id="dialogTitle">Choose your channels</h2><p>Keep the channels where people actually find you. Clear a checkbox to remove its card and pathways from your setup; check it again to restore it. Your configured source details are kept until you reset or remove them.</p><form id="channel-form"><div id="channel-list" class="channel-list"></div><h3>Add a channel</h3><label>Channel name<input id="channel-name" maxlength="45" placeholder="e.g. Podcast, partner events"></label><label>Where does it lead?<select id="channel-target"><option value="">Choose later / no route yet</option>'+captureTargets.map(k=>'<option value="'+k+'">'+html(publicMapLabels[k].name)+'</option>').join('')+'</select></label><button type="button" id="channel-add" class="setup-action">Add channel</button><p id="channel-result" role="status"></p><div class="setup-actions"><button type="submit" class="primary">Save channels</button><button type="button" id="channel-restore">Restore starter channels</button></div></form>');
 const draft={hidden:new Set(publicState.channels.hidden),custom:publicState.channels.custom.map(c=>({...c}))};
 const render=()=>{const list=$('channel-list');list.replaceChildren();
  builtinChannels.forEach(k=>{const l=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=!draft.hidden.has(k);input.value=k;input.onchange=()=>{if(input.checked)draft.hidden.delete(k);else draft.hidden.add(k)};l.append(input,document.createTextNode(publicMapLabels[k].name));list.append(l)});
  draft.custom.forEach(c=>{const l=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=!c.hidden;input.onchange=()=>{c.hidden=!input.checked};l.append(input,document.createTextNode(c.name));const b=document.createElement('button');b.type='button';b.className='setup-small';b.textContent='Remove';b.onclick=()=>{c.hidden=true;input.checked=false;$('channel-result').textContent='Channel removed from the map; check its box to restore.'};l.append(b);list.append(l)});
 };
 $('channel-add').onclick=()=>{const name=$('channel-name').value.trim(),target=$('channel-target').value;if(!name){$('channel-result').textContent='Enter a channel name first.';return}if(draft.custom.length>=5){$('channel-result').textContent='This starter map supports up to five additional channels.';return}if([...builtinChannels.map(k=>publicMapLabels[k].name),...draft.custom.map(c=>c.name)].some(n=>n.toLowerCase()===name.toLowerCase())){$('channel-result').textContent='That channel is already listed. Check its box to restore it.';return}
  const alphabet='abcdefghijklmnopqrstuvwxyz0123456789',bytes=crypto.getRandomValues(new Uint8Array(9)),id='custom_'+Array.from(bytes,b=>alphabet[b%alphabet.length]).join('');draft.custom.push({id,name,target,hidden:false});$('channel-name').value='';$('channel-result').textContent='Added '+name+'. Save channels to update the map.';render()};
 $('channel-restore').onclick=()=>{draft.hidden.clear();draft.custom.forEach(c=>c.hidden=true);render();$('channel-result').textContent='Starter channels restored; new channels hidden, not deleted.'};
 $('channel-form').onsubmit=e=>{e.preventDefault();publicState.channels={hidden:[...draft.hidden],custom:draft.custom,reviewed:true};savePublic();$('dialog').close();publicChannelLayout()};render();
}
$('public-manage-channels').onclick=openChannelManager;
$('public-open-sources').onclick=()=>{const id=Object.keys(mapData).find(k=>!mapData[k].el.hidden&&!publicState.sources[k])||Object.keys(mapData).find(k=>!mapData[k].el.hidden);if(id)openPublicSource(id)};
document.querySelectorAll('[data-setup-step]').forEach(b=>b.onclick=()=>{switch(b.dataset.setupStep){case '1':openQuiz(0);break;case '2':openQuiz(1);break;case '3':openQuiz(2);break;case '4':openSheetSetup();break}});
$('public-step-hide').onclick=()=>{publicState.stepsHidden=true;savePublic();$('public-steps').hidden=true;$('public-show-steps').hidden=false};
$('public-show-steps').onclick=()=>{publicState.stepsHidden=false;savePublic();$('public-steps').hidden=false;$('public-show-steps').hidden=true};
$('public-step-details').onclick=()=>openSheetSetup();
$('setup-business').oninput=e=>{publicState.business=e.target.value;savePublic()};
$('setup-period').oninput=e=>{publicState.period=e.target.value;savePublic()};
rails.forEach((r,i)=>{r.addEventListener('click',e=>{if(publicMode==='setup'){e.stopImmediatePropagation();if(i===0)openQuiz(1);else if(i<3)openQuiz(2);else if(i===3)openQuiz(3);else openQuiz(4)}},true)});
const sourceChoices=['Google Sheets','Google Analytics','Instagram','Facebook','LinkedIn','YouTube','TikTok','ActiveCampaign','HubSpot','Mailchimp','Calendly','Stripe','Zapier','Other / manual'];
let sourceSession=0;
function parsePublicCSV(text,stage){const rows=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()).map(line=>{let row=[],field='',q=false;for(let j=0;j<line.length;j++){const c=line[j];if(c==='"'){if(q&&line[j+1]==='"'){field+='"';j++}else q=!q}else if(c===','&&!q){row.push(field.trim());field=''}else field+=c}if(q)throw Error('Unclosed CSV quote.');row.push(field.trim());return row});const h=rows.shift()?.map(x=>x.toLowerCase()).join(',');let n;if(h==='count'&&rows.length===1&&rows[0].length===1)n=rows[0][0];else if(h==='stage,count'){const m=rows.filter(x=>x.length===2&&x[0].toLowerCase()===stage.toLowerCase());if(m.length===1)n=m[0][1]}const value=publicNumber(n);if(value==='')throw Error('Expected a single valid aggregate count (0–1,000,000) for this stage.');return value}
function openPublicSource(key){const id=++sourceSession,n=mapData[key],prev=publicState.sources[key],stage=publicState.stages[n.stage];let pending=null;
 modal('<h2 id="dialogTitle">'+html(publicMapLabels[key].name)+'</h2><p>Configure a source for '+html(stage.name)+'. This labels a channel or system in your map. Your Google Sheet is the intended data source; provider authorization is not available yet. No credentials are requested.</p><form id="public-source-form"><label>Platform<select id="public-platform"><option value="">Choose a source</option>'+sourceChoices.map(x=>'<option>'+html(x)+'</option>').join('')+'</select></label><label>Source label<input id="public-source-name" maxlength="80" required></label><label>Optional temporary data method<select id="public-method"><option value="manual">Manual counts</option><option value="csv">Local CSV import</option></select></label><label id="public-file-label" hidden>Aggregate CSV <input id="public-file" type="file" accept=".csv,text/csv"></label><p>CSV: one row in a <code>count</code> column, or a <code>stage,count</code> CSV with one matching stage. This sets the selected stage total; it does not sum multiple sources.</p><p id="public-result" role="status"></p><div class="setup-actions"><button type="submit" class="primary">Save source</button><button type="button" id="public-remove">Remove source</button></div></form>');
 $('public-platform').value=prev?.platform||(sourceChoices.includes(publicMapLabels[key].name)?publicMapLabels[key].name:'');$('public-source-name').value=prev?.name||'';$('public-method').value=prev?.method||'manual';$('public-file-label').hidden=$('public-method').value!=='csv';
 $('public-method').onchange=()=>{$('public-file-label').hidden=$('public-method').value!=='csv';pending=null;$('public-file').value='';$('public-result').textContent=''};
 $('public-file').onchange=async()=>{pending=null;const f=$('public-file').files[0];if(!f)return;try{if(f.size>100000)throw Error('Use an aggregate CSV smaller than 100 KB.');const raw=await f.text();if(id!==sourceSession||!$('dialog').open||$('public-file')?.files[0]!==f)return;pending=parsePublicCSV(raw,stage.name);$('public-result').textContent='Ready to record '+pending+'. Save source to apply.'}catch(error){$('public-result').textContent=error.message}};
 $('public-source-form').onsubmit=e=>{e.preventDefault();let platform=$('public-platform').value,name=$('public-source-name').value.trim(),method=$('public-method').value;if(!platform||!name){$('public-result').textContent='Choose a platform and enter a source label.';return}if(method==='csv'&&$('public-file').files.length&&pending===null){$('public-result').textContent='Import a valid file first.';return}
 publicState.sources[key]={platform,name,method};if(pending!==null&&method==='csv')stage.observed=pending;savePublic();publicForm();applyPublicMap();$('dialog').close();};
 $('public-remove').onclick=()=>{delete publicState.sources[key];savePublic();applyPublicMap();$('dialog').close()};
}
$('setup-clear').onclick=()=>{publicState=publicDefaults();try{localStorage.removeItem(publicKey)}catch{}publicForm();publicChannelLayout();updatePublicSteps();$('public-steps').hidden=false;$('public-show-steps').hidden=true;$('setup-status').textContent='Local setup cleared.'};
$('setup-export').onclick=()=>{const body=JSON.stringify({connectionStatus:'not_connected',...publicNormalize(publicState)},null,2),url=URL.createObjectURL(new Blob([body],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='funnel-setup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('setup-status').textContent='Downloaded local setup.'};
$('setup-import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>150000)throw Error('Use a setup JSON smaller than 150 KB.');const raw=JSON.parse(await f.text());if(!raw||raw.connectionStatus!=='not_connected'||!Array.isArray(raw.stages)||raw.stages.length!==5||typeof raw.business!=='string')throw Error('Choose a saved funnel setup JSON file.');publicState=publicNormalize(raw);savePublic();publicForm();publicChannelLayout();$('public-steps').hidden=publicState.stepsHidden;$('public-show-steps').hidden=!publicState.stepsHidden;$('setup-status').textContent='Imported local setup; no account connections were created.'}catch(err){$('setup-status').textContent=err.message}e.target.value=''};
const priorLayout=layoutDiagram;layoutDiagram=function(){priorLayout();if(publicMode==='setup')applyPublicMap()};
updatePublicSteps();

// Conversation-first setup and explicit AI handoff. Only the chosen template URL is prefilled in the prompt.
const sheetColumns='event_date,person_reference,stage,event,channel,source,notes';
const publicRepo='https://github.com/advancewithada-sketch/optimized-funnel-in-motion';
function closeThen(fn){if($('dialog').open)$('dialog').close();fn()}
function downloadText(text,filename,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
async function copyText(text,area,status){try{await navigator.clipboard.writeText(text);$(status).textContent='Copied. Paste it wherever you want to use it.'}catch{const a=$(area);a.focus();a.select();$(status).textContent='Text selected. Use your device’s Copy command.'}}
function openSheetSetup(){
 modal('<h2 id="dialogTitle">Your Google Sheet</h2><p>Use a Sheet you own to record one event per person per stage. Give the person an anonymous reference instead of a name or email where possible. This Sheet is the source of truth; the map is how you’ll view it.</p><div class="sheet-status">Not connected · Google Sheets authorization is pending.</div><p>For now, make a blank Sheet, paste these columns into row 1, then add dated events. You can also download a starter CSV and import it into your own Sheet.</p><label for="sheet-columns">Starter columns</label><textarea rows="3" id="sheet-columns" readonly></textarea><div class="setup-actions"><button type="button" class="primary" id="sheet-copy">Copy columns</button><button type="button" id="sheet-download">Download CSV starter</button><a class="setup-action" href="https://sheets.google.com/" target="_blank" rel="noopener noreferrer">Open Google Sheets</a></div><p id="sheet-result" role="status"></p><p>No account is linked by this action. Once authorized, a future read-only connection can use your selected Sheet; until then the local draft and optional CSV are temporary.</p><button type="button" class="setup-action" id="sheet-ai">Build this with AI</button>');
 $('sheet-columns').value=sheetColumns;$('sheet-copy').onclick=()=>copyText(sheetColumns,'sheet-columns','sheet-result');$('sheet-download').onclick=()=>{downloadText(sheetColumns+'\n','marketing-funnel-sheet-starter.csv','text/csv');$('sheet-result').textContent='Downloaded the empty starter columns.'};$('sheet-ai').onclick=()=>closeThen(openAI);
}
const quizQuestions=[
 ['What is your business called?','This becomes the brand name on your Setup dashboard.','brand'],
 ['Where do people discover you?','Choose the channels you actually use. You can remove and restore them at any time.','channels'],
 ['How do people become leads and get to know you?','Tell us the things they sign up for, and what you do to follow up.','lead'],
 ['What are your offers, and what counts as becoming a customer?','Use generic offer names; no client data, revenue or confidential terms.','offer'],
 ['What happens after someone buys?','How do you keep them, check in or encourage referrals?','retention'],
 ['Where will your funnel data live?','Google Sheets is the intended source of truth. Direct read-only authorization is not available yet.','sheet']
];
function openQuiz(start=0){
 let qi=Math.max(0,Math.min(5,start));
 function render(){
  const [title,desc,kind]=quizQuestions[qi];
  const controls=kind==='brand'?'<label>Business name<input id="quiz-brand" maxlength="100" placeholder="Your business"></label>':kind==='channels'?'<div id="quiz-channels" class="channel-list"></div><label>Add another discovery channel<input id="quiz-channel-name" maxlength="45" placeholder="e.g. Podcast"></label><label>Where does it lead?<select id="quiz-channel-target"><option value="">Choose later</option>'+captureTargets.map(k=>'<option value="'+k+'">'+html(publicMapLabels[k].name)+'</option>').join('')+'</select></label><button type="button" class="setup-action" id="quiz-channel-add">Add channel</button>':kind==='lead'?'<label>What makes someone a lead?<input id="quiz-capture" maxlength="180" placeholder="e.g. Inquiry form, guide, booked call"></label><label>How do you follow up?<input id="quiz-nurture" maxlength="180" placeholder="e.g. welcome email, discovery call"></label>':kind==='offer'?'<label>Offer and first conversion event<input id="quiz-offers" maxlength="180" placeholder="e.g. Project proposal becomes paid booking"></label>':kind==='retention'?'<label>Retention or referral step<input id="quiz-retention" maxlength="180" placeholder="e.g. renewal, feedback check-in, referral"></label>':'<label>Google Sheet status<select id="quiz-sheet"><option value="">Choose one</option><option value="new">I want to start a new Sheet</option><option value="existing">I already have a Sheet</option><option value="unsure">I need help deciding</option></select></label><p class="sheet-status">Not connected. No key, password or account sign-in is requested here.</p>';
  modal('<div class="quiz-top"><span class="source">Your funnel setup · Question '+(qi+1)+' of 6</span><progress value="'+(qi+1)+'" max="6"></progress></div><h2 id="dialogTitle">'+title+'</h2><p>'+desc+'</p><form id="public-quiz-form">'+controls+'<div class="setup-actions">'+(qi?'<button type="button" id="quiz-back">Back</button>':'')+'<button type="submit" class="primary">'+(qi===5?'Review my answers':'Next')+'</button></div><p id="quiz-status" role="status"></p></form>');
  if(kind==='brand')$('quiz-brand').value=publicState.business;
  if(kind==='channels'){
    const addChoice=(k,name,checked)=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=k;c.checked=checked;l.append(c,document.createTextNode(name));$('quiz-channels').append(l)};
    builtinChannels.forEach(k=>addChoice(k,publicMapLabels[k].name,!publicState.channels.hidden.includes(k)));publicState.channels.custom.forEach(c=>addChoice(c.id,c.name,!c.hidden));
    $('quiz-channel-add').onclick=()=>{const name=$('quiz-channel-name').value.trim(),target=$('quiz-channel-target').value;if(!name){$('quiz-status').textContent='Enter a channel name first.';return}if(publicState.channels.custom.length>=5){$('quiz-status').textContent='Up to five additional starter channels are supported.';return}if([...builtinChannels.map(k=>publicMapLabels[k].name),...publicState.channels.custom.map(c=>c.name)].some(n=>n.toLowerCase()===name.toLowerCase())){$('quiz-status').textContent='That channel is already listed; check its box to restore.';return}
     const abc='abcdefghijklmnopqrstuvwxyz0123456789',id='custom_'+Array.from(crypto.getRandomValues(new Uint8Array(9)),n=>abc[n%abc.length]).join('');publicState.channels.custom.push({id,name,target,hidden:false});addChoice(id,name,true);$('quiz-channel-name').value='';$('quiz-status').textContent='Added '+name+'. Select Next to save the channels.';};
  }
  if(kind==='lead'){$('quiz-capture').value=publicState.quiz.capture;$('quiz-nurture').value=publicState.quiz.nurture;}
  if(kind==='offer')$('quiz-offers').value=publicState.quiz.offers;
  if(kind==='retention')$('quiz-retention').value=publicState.quiz.retention;
  if(kind==='sheet')$('quiz-sheet').value=publicState.quiz.sheet;
  function saveStep(){
   if(kind==='brand')publicState.business=$('quiz-brand').value.trim();
   if(kind==='channels'){const off=[...$('quiz-channels').querySelectorAll('input:not(:checked)')].map(c=>c.value);publicState.channels.hidden=off.filter(k=>builtinChannels.includes(k));publicState.channels.custom.forEach(c=>c.hidden=off.includes(c.id));publicState.channels.reviewed=true;}
   if(kind==='lead'){publicState.quiz.capture=$('quiz-capture').value.trim();publicState.quiz.nurture=$('quiz-nurture').value.trim();}
   if(kind==='offer')publicState.quiz.offers=$('quiz-offers').value.trim();
   if(kind==='retention')publicState.quiz.retention=$('quiz-retention').value.trim();
   if(kind==='sheet')publicState.quiz.sheet=$('quiz-sheet').value;
   savePublic();publicForm();publicChannelLayout();
  }
  $('quiz-back')?.addEventListener('click',()=>{saveStep();qi--;closeThen(render)});
  $('public-quiz-form').onsubmit=e=>{e.preventDefault();saveStep();if(qi<5){qi++;closeThen(render)}else{publicState.quiz.completed=true;savePublic();closeThen(quizReview)}};
 }
 render();
}
function quizReview(){const brand=publicState.business||'Your business',active=builtinChannels.filter(k=>!publicState.channels.hidden.includes(k)).map(k=>publicMapLabels[k].name).concat(publicState.channels.custom.filter(c=>!c.hidden).map(c=>c.name));modal('<h2 id="dialogTitle">Your funnel is mapped out</h2><p>Here’s the starting shape you described. You can revise any answer before using the template.</p><dl class="quiz-summary"><dt>Brand</dt><dd>'+html(brand)+'</dd><dt>Discovery channels</dt><dd>'+html(active.join(', ')||'None selected')+'</dd><dt>Lead capture</dt><dd>'+html(publicState.quiz.capture||'Still to define')+'</dd><dt>Nurture</dt><dd>'+html(publicState.quiz.nurture||'Still to define')+'</dd><dt>Offers and conversion</dt><dd>'+html(publicState.quiz.offers||'Still to define')+'</dd><dt>Retention and referrals</dt><dd>'+html(publicState.quiz.retention||'Still to define')+'</dd><dt>Data source</dt><dd>Google Sheets · not connected</dd></dl><div class="setup-actions"><button type="button" class="primary" id="quiz-ai">Build this with AI</button><button type="button" id="quiz-continue">Continue here</button><button type="button" id="quiz-edit">Edit answers</button></div>');$('quiz-ai').onclick=()=>closeThen(openAI);$('quiz-continue').onclick=()=>closeThen(()=>{$('public-local-tools').scrollIntoView({block:'center'})});$('quiz-edit').onclick=()=>closeThen(()=>openQuiz(0))}
function makeAIPrompt(include){
 let prompt='Help me rebuild the public Live Marketing Funnel Dashboard for my own brand. Use this exact public template: '+publicRepo+' . Clone or download its source into my own workspace/repository, follow its README, and preview it locally first. Preserve the five-stage 2D animated funnel and setup flow. Start with fictional sample data only; do not modify the original repository or site.\n\nGuide me one question at a time: What is my business and brand name? Which discovery channels should we keep, remove or add? What captures a lead and nurtures it? Which offers and verified events count as conversion? What does retention or referral look like?\n\nI want my own Google Sheet to be the source of truth. Help me create or map an existing Sheet using columns: '+sheetColumns+'. Start with manual/CSV data if authentication is not available. For any live connector, explain the permissions, use approved read-only authorization and prove it works before claiming a connection. Never ask for passwords, API keys, access tokens or private customer records. Do not post, send messages, alter other apps, publish, or connect accounts without my explicit approval. Keep all draft data separate from the fictional example and tell me what is and is not connected.';
 if(include){
  const channels=builtinChannels.filter(k=>!publicState.channels.hidden.includes(k)).map(k=>publicMapLabels[k].name).concat(publicState.channels.custom.filter(c=>!c.hidden).map(c=>c.name));
  prompt+='\n\nMy optional setup context (brand and channel labels only; no accounts, metrics or records):\nBusiness: '+(publicState.business||'[not named]')+'\nChannels: '+(channels.join(', ')||'[not selected]');
 }return prompt;
}
function openAI(){
 modal('<h2 id="dialogTitle">Build this with AI</h2><p>Start a new conversation with your own AI assistant. The prompt tells it which public template to use and how to guide you through making it yours. Read it first; nothing is sent automatically.</p><label class="ai-opt"><input id="ai-include" type="checkbox"> Include my brand and channel names in the prompt (optional). No counts, source account details or other quiz answers are included.</label><label for="ai-prompt">Your starting prompt</label><textarea id="ai-prompt" rows="9" readonly></textarea><div class="setup-actions"><button type="button" class="primary" id="ai-copy">Copy prompt</button><a class="setup-action" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT</a><a class="setup-action" href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Open Claude</a></div><p id="ai-status" role="status">Copy your prompt, open your preferred AI, then paste it into a new chat. It won’t automatically submit.</p><p><a href="'+publicRepo+'" target="_blank" rel="noopener noreferrer">View the public template source</a> · No private original data is shared.</p>');
 const update=()=>{$('ai-prompt').value=makeAIPrompt($('ai-include').checked)};$('ai-include').onchange=update;update();$('ai-copy').onclick=()=>copyText($('ai-prompt').value,'ai-prompt','ai-status');
}
for(const id of ['public-ai','public-ai-small','public-ai-bottom'])$(id).onclick=openAI;
for(const id of ['public-sheet','public-sheet-bottom'])$(id).onclick=openSheetSetup;
$('public-start-quiz').onclick=()=>openQuiz(0);
setPublicMode('setup');
