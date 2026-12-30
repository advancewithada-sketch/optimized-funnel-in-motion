const {leads,events,cutoff}=db;
const idealID=String(leads.length);
const html=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const stageStyle=[['magnet','#b490ff'],['inbox','#64adff'],['mail','#41dfcb'],['card','#ffb568'],['star','#fb84b6']];
const stageTips=['Compare discovery channels.','Check whether inquiry forms work.','Review meaningful follow-up activity.','Compare proposals with confirmed purchases.','Record renewals and referrals.'];
const pct=m=>m.d?(100*m.n/m.d).toFixed(1)+'%':'—';
const stages=db.metrics.map((m,i)=>({
 ...m,icon:stageStyle[i][0],color:stageStyle[i][1],label:html(m.label),chart:html(m.chart),src:html(m.src),
 desc:html(m.chart)+(m.d?' · '+m.n+' of '+m.d+' ('+pct(m)+')':' · No total recorded for this calculation.'),
 facts:[[m.amount,html(m.label)],[pct(m),'Rate'],[leads.filter(l=>i===0||l.steps.some(([k])=>({fcc:1,mc:1,pg:1,quiz:1,jobs:1,recap:1,bt:3,build:3,coach:3,vip:3,obm:3,coo:3,refer:4}[k]||2)===i)||i===4&&l.referred).length,'People in replay']],
 next:stageTips[i]
}));
function syncTime(){
 return 'Fictional sample'
}
document.querySelector('[data-mode="ideal"]').dataset.mode=idealID;
document.querySelector('[data-mode="crm"]').disabled=!leads.some(l=>l.src==='dubsado');
document.getElementById('about').lastChild.textContent='Fictional sample';
