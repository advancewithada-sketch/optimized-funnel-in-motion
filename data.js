// Entirely fictional sample records. No real client, provider or historical data.
const db=(()=>{
 const cutoff='2027-01-31';
 const paths=[
 ['ig',[['fcc',1],['i_fcc',1],['news',2],['bt',3],['build',4],['obm',2],['refer',5]]],
 ['site',[['quiz',1],['i_quiz',0],['news',2],['bt',4],['vip',3],['coo',4]]],
 ['yt',[['jobs',1],['a_scout',1],['news',2],['bt',3],['coach',2]]],
 ['tt',[['recap',1],['a_recap',0],['news',2],['build',4],['coo',2]]],
 ['li',[['pg',1],['i_pg',0],['news',2],['bt',3],['build',4]]],
 ['sub',[['mc',1],['i_web',1],['news',2],['bt',3]]],
 ['pin',[['quiz',1],['i_quiz',1],['news',3]]],
 ['meta',[['fcc',1],['i_fcc',1],['news',2]]],
 ['ref',[['bt',1],['obm',2],['refer',3]]],
 ['src_other',[['pg',1],['i_pg',1],['news',2]]],
 ['ig',[['mc',1],['i_web',1],['news',3],['dead',2]]],
 ['site',[['jobs',1],['a_digest',1]]],
 ['yt',[['recap',1],['a_sym',1],['news',3]]],
 ['tt',[['jobs',2],['a_nudge',1]]],
 ['li',[['pg',2],['i_pg',1]]],
 ['sub',[['mc',2],['i_web',1]]],
 ['meta',[['fcc',1]]],
 ['ref',[['obm',1],['refer',3]]],
 ['ig',[['i_bt',1],['bt',2],['coach',2],['coo',4]]],
 ['site',[]],
 ['yt',[]],
 ['tt',[]],
 ['li',[]],
 ['sub',[]]
 ];
 const leads=paths.map(([found,steps],i)=>({key:'example-'+(i+1),name:'Sample contact '+String(i+1).padStart(2,'0'),record:'Fictional sample',found,steps,start:'2027-01-'+String(1+i%6).padStart(2,'0'),src:i%3===0?'dubsado':'ac',group:i<6?'current':i<11?'warm':i%2?'social':'subscriber',referred:false}));
 const labels=['Attract','Capture','Nurture','Convert','Keep + Refer'];
 const stageKeys=[[],['fcc','mc','jobs','recap','pg','quiz'],['i_bt','i_fcc','a_scout','a_recap','i_pg','i_quiz','i_web','i_vip','a_sop','a_sym','a_nudge','a_digest','dead','news'],['bt','vip','build','coach','obm','coo'],['refer']];
 const amount=stageKeys.map((keys,i)=>i===0?leads.length:leads.filter(l=>l.steps.some(([k])=>keys.includes(k))).length);
 const metrics=labels.map((name,i)=>({name,amount:amount[i],label:'example contacts',n:amount[i],d:i?amount[i-1]:amount[0],chart:i?'Example stage count versus previous stage (not conversion)':'Illustrative sample cohort',src:'Fictional Willow Studio sample'}));
 const events=labels.map((title,i)=>({date:'2027-01-'+String(5+i*4).padStart(2,'0'),stage:i,title:'Example '+title.toLowerCase()+' activity',source:'Fictional sample',body:'Illustrative event, not real business data.'}));
 return {leads,events,cutoff,metrics,origin:'ig',timing:[['i_bt',2],['bt',3],['coach',5],['coo',7],['refer',3]],guide:'Fictional sample data for a generic services business. Setup values remain local.'};
})();
