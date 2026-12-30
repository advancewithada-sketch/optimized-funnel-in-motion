// A station is a location in the business, with world coordinates in x, height, depth.
const stations={
 ref:['Referral',0,-18,4,0],ig:['Instagram',0,-10,4,0],yt:['YouTube',0,-2,4,0],tt:['TikTok',0,6,4,0],site:['Website',0,14,4,0],src_other:['Unknown source',0,22,4,0],
 fcc:['Discovery Call',1,-16,2,16],mc:['Masterclass',1,-8,2,16],jobs:['Resource A',1,0,2,16],recap:['Resource B',1,8,2,16],pg:['Offer guide',1,16,2,16],quiz:['Quiz',1,24,2,16],
 i_bt:['Session intake',2,-17,0,31],i_fcc:['Call intake',2,-9,0,31],a_scout:['Resource A intake',2,-1,0,31],a_recap:['Resource B intake',2,7,0,31],i_pg:['Resource email',2,15,0,31],i_quiz:['Quiz intake',2,23,0,31],
 news:['Newsletter',2,9,-1,42],bt:['Consultation',3,-9,-2,47],vip:['Workshop',3,-1,-3,54],build:['Project',3,8,-3,55],coach:['Coaching',3,17,-3,55],
 obm:['Support plan',3,-12,-4,63],coo:['Retainer',3,9,-4,68],refer:['Referrals',4,0,-6,82]
};
Object.assign(stations,{li:['LinkedIn',0,-7,4,0],sub:['Substack',0,8,4,0],pin:['Pinterest',0,12,4,0],meta:['Meta ads',0,17,4,0]});
for(const [i,[key,name]] of Object.entries({i_web:'Webinar intake',i_vip:'Workshop intake',a_sop:'Resource C',a_sym:'Resource D',a_nudge:'Resource E',a_digest:'Resource F',dead:'Dead end'}).entries())stations[key]=[name,2,i*5-14,0,37];
const S=id=>stations[id],position=id=>S(id).slice(2),nameOf=id=>S(id)[0];
const foundation=['ig:fcc','ig:mc','ig:pg','tt:jobs','yt:jobs','yt:recap','site:quiz','pg:i_pg','fcc:i_fcc','jobs:a_scout','recap:a_recap','quiz:i_quiz','i_quiz:news','a_scout:news','a_recap:news','i_pg:news','i_fcc:bt','mc:bt','i_bt:bt','news:bt','news:build','news:coach','bt:vip','bt:build','bt:coach','bt:obm','vip:obm','build:obm','build:coo','coach:coo','obm:refer','coo:refer'];
const plus=(d,t)=>new Date(Date.parse(d+'T12:00Z')+864e5*t).toISOString().slice(0,10);
const ideal={name:'Ideal client',found:db.origin,start:cutoff,steps:db.timing,ideal:true};
function makePath(l){
 const start=l.found;
 const path=[{id:start,days:0,date:l.start}];let total=0;
 for(const [k,days] of l.steps){
  total+=days;
  const id=k==='guides'?(l.kw==='RECAP'?'recap':'jobs'):k;
  path.push({id,days,date:plus(l.start,total),total})
 }
 if(path.length===1)path.push({id:start,days:0,date:l.start,still:true});
 return {l,path}
}
const stories=leads.concat(ideal).map(makePath);
const links=Array.from(new Set(foundation.concat(stories.flatMap(({path})=>path.slice(1).filter(p=>!p.still).map((p,i)=>path[i].id+':'+p.id)))));
const all=leads.map((_,i)=>i).sort((a,b)=>leads[a].start.localeCompare(leads[b].start));
const dubsado=all.filter(i=>leads[i].src==='dubsado');
function titleFor(l,b,a,done){
 const title=nameOf(b.id);
 if(b.still)return [l.possible?'Possible referral':title,l.name+' · No later step was recorded.'];
 const description=l.ideal?'Your ideal client moves from '+nameOf(a.id)+' to '+title+'.':l.name+' reached '+title+' on '+date(b.date)+'.';
 return [done&&l.leak?'Follow-up needed':title,description+(done&&l.review?' '+l.review+'.':'')];
}

// Travel time for individual replays.
function stretch(days){
 return days<=30?1+2*Math.log1p(days)/Math.log(31):3+2*Math.min(1,Math.log(days/30)/Math.log(6))
}
function assemble(ids){
 const scenes=[];let time=0,pos=0;
 for(const [index,id] of ids.entries()){
  const {l,path}=stories[id];
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],end=j===path.length-1;
   const flight=b.still?0:2.4*stretch(b.days);
   const leadIn=j===1?.68:.32,arrival=leadIn+flight;
   const length=arrival+(b.still?3.6:end?2.65:.5);
   scenes.push({pos,a,b,l,index,id,first:j===1,end,start:time,length,stop:time+length,leadIn,arrival,flight,step:j,legs:path.length-1});
   time+=length;pos+=(b.still?0:8.4)-(end?1.76:0)
  }
 }
 return scenes
}

// Both group modes use one clock. Dates that coincide get the same time.
// Long gaps compress, and milestones within one day stay in source order.
const dayGap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)
function recap(ids,period){
 const crm=ids===dubsado, since=period==='all'?[leads[ids[0]].start,events[0]?.date||cutoff].sort()[0]:plus(cutoff,1-Number(period));
 const relevant=events.filter(e=>e.date>=since&&(!crm||e.source==='Example CRM'));
 const marks=ids.flatMap(id=>stories[id].path.map(p=>p.date)).filter(d=>d>=since);
 const points=[...new Set([since,...relevant.map(e=>e.date).filter(d=>d>=since),...marks,cutoff])].sort();
 const times=new Map([[since,0]]);
 for(let i=1;i<points.length;i++){
  let prev=points[i-1],gap=dayGap(prev,points[i]);
  times.set(points[i],times.get(prev)+(points.length>14?1.6:3.3)+Math.min(1.6,Math.log1p(gap)*.47))
 }
 function time(d){
  if(times.has(d))return times.get(d)
  if(d<since)return -3-Math.log1p(dayGap(d,since))*2;
  const j=points.findIndex(p=>p>d),a=points[j-1],b=points[j];
  return times.get(a)+(times.get(b)-times.get(a))*dayGap(a,d)/dayGap(a,b)
 }
 const until=time(cutoff)+5, tracks=ids.map(id=>{
  const {path,l}=stories[id],entry=time(l.start);
  const stops=path.filter(p=>!p.still).map((p,i)=>{
   const order=path.slice(0,i).filter(a=>a.date===p.date).length;
   return {...p,at:time(p.date)+.85+order*(l.src==='ac'?.83:1.72),level:S(p.id)[1]}
  });
  return {id,l,stops,entry}
 });
 const count=tracks.filter(t=>t.entry>=0).length;
 const chapters=[];
 const add=(d,stage,title,desc,stamp=date(d))=>chapters.push({start:time(d),date:d,stage,title,desc,stamp});
 add(since,0,count+' new '+(count===1?'contact':'contacts'),'Fictional activity in date order.',date(since)+' – '+date(cutoff));
 for(const d of points.slice(1)){
  const batch=relevant.filter(e=>e.date===d);
  if(batch.length){const e=batch.at(-1);add(d,e.stage,e.title,e.source+(batch.length>1?' · '+batch.length+' events':''));continue}
  const n=tracks.filter(t=>t.stops.some(s=>s.date===d)).length;
  if(n)add(d,0,n+' '+(n===1?'person':'people')+' in motion','Example journey activity.')
 }
 chapters.forEach((s,i)=>s.stop=chapters[i+1]?.start??until);
 function dateAt(t){
  const b=points.findIndex(d=>time(d)>t);
  if(b<=0)return cutoff;
  const a=points[b-1];
  return plus(a,Math.floor(dayGap(a,points[b])*(t-time(a))/(time(points[b])-time(a))))
 }
 return {tracks,chapters,until,since,dateAt}
}

// Compare elapsed time between real steps, independent of calendar start date.
// Stagger arrivals sharing one source so they remain visible on the same edge.
function together(ids){
 const crm=ids===dubsado;
 const launch=[1.6,4.4,5.6,.1,.8,3.45,6.45,0,2.8,7.3,.62,3.16,5.25,6.1,8.52,9.24,7.38,2.94,.15,2.2,5.65,.78,3.35,6.6];
 const tracks=ids.map(id=>{
  const {l,path}=stories[id],entry=(launch[id]??(.41+id*2.71%9))-.46;
  let at=entry+.95;
  const stops=path.filter(p=>!p.still).map((p,i)=>{
   const depart=i?at+.52:entry;
   if(i)at=depart+2.4*stretch(p.days);
   return {...p,at,depart,level:S(p.id)[1]}
  });
  return {l,id,entry,stops}
 });
 const until=Math.max(...tracks.map(t=>t.stops.at(-1).at))+2;
 const facts=crm?[
  [0,ids.length+' Sample CRM contacts','Each ball starts at its source. Longer waits slow it down.'],
  [1,tracks.filter(t=>t.stops.some(p=>p.id==='fcc')).length+' Discovery Call records','These include recorded call intakes.'],
  [3,tracks.filter(t=>t.stops.some(p=>p.id==='bt')).length+' Consultation Sessions','Follow the paths into projects and retainers.'],
  [3,tracks.filter(t=>t.l.group==='current').length+' current clients','From the Example CRM records in People.']
 ]:[
  [0,ids.length+' fictional contacts','Each ball follows one person’s path. Longer waits slow it down.'],
  ...[1,2,3].map(i=>[i,db.metrics[i].amount+' '+db.metrics[i].label.toLowerCase(),db.metrics[i].chart+' · '+pct(db.metrics[i])])
 ];
 const chapters=facts.map(([stage,title,desc],i)=>({start:i*until/4,stop:(i+1)*until/4,stage,title,desc,stamp:'All journeys · '+date(cutoff)}));
 return {tracks,chapters,until,together:true,dateAt:()=>cutoff}
}
