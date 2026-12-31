'use strict'
const view=window.AIbriefView, policy=window.AIbriefEvidence
const stories=[], params=new URLSearchParams(location.search)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const normalize=s=>String(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/[\u064b-\u065fـ]/g,'').trim()
const plain=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim():''
const clip=(v,n)=>v.length<=n?v:v.slice(0,n).replace(/\s+\S*$/,'')+'…'
const rawTitle=s=>plain(s.title)||plain(s.text)||plain(s.content)||plain(s.reason)
function classify(s){
 const name=rawTitle(s)+' '+s.topic
 if(/semiconductor|\bchip|gpu|nvidia|رقائق|شرائح|معالج|شريحة/i.test(name))return ['chips','wafer']
 if(/robot|روبوت/i.test(name))return ['agents','robotics']
 if(/security|cyber|encrypt|spyware|privacy|breach|أمن|اختراق|تشفير|E2EE|CryptoIncidents|Critical|Quantum|Banking|AIIssues/i.test(name))return ['security','story1']
 if(/agent|وكيل|وكلاء/i.test(name))return ['agents','story3']
 if(/cloud|server|data cent|بنية تحتية|مراكز البيانات/i.test(name))return ['infra','story0']
 if(/Signal|Messaging|شبكات|شبكة|network/i.test(name))return ['network','story1']
 return ['research','story2']
}
function convertRow(s){
 const url=view.originalLink(s),name=rawTitle(s)
 const when=Date.parse(view.eventTime(s))
 const [group,image]=classify(s)
 const src=/^https?:/.test(plain(s.source))?new URL(url).hostname:plain(s.source)||new URL(url).hostname
 const copy=[false,true].map(lang=>IhataCopy.describe(s,lang))
 const row=[esc(clip(src,58)),Number.isFinite(when)?new Date(when).toISOString():'',esc(url),group,image,
  copy.map(v=>esc(clip(v.title,120))),copy.map(v=>esc(clip(v.body,210))),copy.map(v=>esc(v.body))]
 row.headings=copy.map(v=>esc(v.title))
 row.identifier=esc(copy[0].identifier)
 row.row=s
 row.key=url
 row.full=esc(name)
 row.search=normalize([view.corpus(s),...copy.map(v=>v.title+' '+v.body)].join(' '))
 row.picture=image
 return row
}
function select(cat,q,saved){
 const term=normalize(q)
 return stories.map((_,i)=>i).filter(i=>(['home','news','all'].includes(cat)||stories[i][3]===cat||cat==='saved'&&saved.includes(i))&&stories[i].search.includes(term))
}
function byLanguage(){
 const recent=Date.now()-48*3600000
 function rank(r){
  const localized=/[ء-ي]/.test(r[5][en]+' '+r[6][en])===!en
  const tech=/AI|LLM|Arabic|Quantum|Signal|Messaging|E2EE/.test(r.row.topic)
  const privacy=['E2EE','Messaging','Signal'].includes(r.row.topic)&&Date.parse(r[1])>=recent&&/metadata|telemetry|data collection|usage analytics|البيانات الوصفية|تتبع النشاط|جمع البيانات/i.test(view.corpus(r.row))
  const fiber=r.row.topic==='Critical'&&Date.parse(r[1])>=recent&&/GPWN|GPON|fiber optic|fibre optic|passive optical network|الألياف الضوئية|الألياف البصرية/i.test(view.corpus(r.row))
  const priority=fiber||privacy||r.row.topic==='AIIssues'&&Date.parse(r[1])>=recent&&/Umber Finch|device check|telemetry|fingerprinting|فحص الجهاز|بصمة الجهاز/i.test(view.corpus(r.row))
  return (fiber&&r.row.source==='40C3'?42:privacy&&r.row.source==='Symbolic Software'?40:priority?32:0)+(localized?8:0)+(Date.parse(r[1])>=recent?4:0)+(tech?2:0)+(r[6][en]?1:0)
 }
 stories.sort((a,b)=>rank(b)-rank(a)||b.row.score-a.row.score||b[1].localeCompare(a[1]))
 for(const r of stories){r[4]=r.picture;r.full=r.headings[en]}
 const used=new Set()
 const options={agents:['story3','story0','robotics','story2'],research:['story0','story2','robotics','story3'],security:['story1','story3','story0'],network:['story1','story0'],chips:['wafer','story2'],infra:['story0','story2']}
 for(let i=0;i<Math.min(stories.length,5);i++){
  const j=stories.findIndex((r,j)=>j>=i&&j<i+20&&rank(r)>=rank(stories[i])-1&&!used.has(r.picture))
  if(j>i)stories.splice(i,0,stories.splice(j,1)[0])
  const r=stories[i]
  r[4]=[r.picture,...options[r[3]]].find(x=>!used.has(x))||r.picture
  used.add(r[4])
 }
 for(let i=5;i<stories.length;i++){
  const r=stories[i],recentPhotos=stories.slice(i-5,i).map(v=>v[4])
  r[4]=[r.picture,...options[r[3]],'story0','story1','story2','story3','wafer','robotics'].find(v=>!recentPhotos.includes(v))
 }
}
function bookmarks(){
 try{return JSON.parse(localStorage.getItem('aibrief-saved')||'[]').filter(v=>typeof v?.title==='string'&&policy.url(v.url))}catch{return []}
}
function syncSaved(){
 const keys=new Set(bookmarks().map(v=>policy.url(v.url)))
 saved=stories.map((_,i)=>i).filter(i=>keys.has(stories[i].key))
}
function toggleMark(i){
 const current=stories[i],list=bookmarks()
 const idx=list.findIndex(v=>policy.url(v.url)===current.key)
 if(idx===-1)list.push({url:current.key,title:rawTitle(current.row)})
 else list.splice(idx,1)
 localStorage.setItem('aibrief-saved',JSON.stringify(list))
 syncSaved()
}
let busy=false,stale=false,signature=''
async function refresh(){
 if(busy)return
 busy=true
 try{
  const feeds=await Promise.all([view.readFeed('/data/signals.json','signals'),view.readFeed('/data/breaking_status.json','feed'),view.readFeed('/data/world.json','stories')])
  if(bulk.active||box.open||rail.classList.contains('open'))return
  const [main,x,world]=feeds
  const now=Date.now()
  const core=view.x100Rows(main?.rows||[],main?.x100,false)
  const rows=policy.combine(core,x?.rows||[],(world?.rows||[]).filter(s=>s.world&&Object.hasOwn(view.worldTopics,s.topic)&&Date.parse(view.eventTime(s))<=now))
   .filter(s=>view.matches(s)&&view.originalLink(s)&&!(/السعود|الرياض|خميس مشيط|saudi|riyadh/i.test(rawTitle(s))&&/استهداف|هجوم|قصف|الحوثي|صاروخ|attack|strike|houthi/i.test(rawTitle(s)))&&rawTitle(s)&&!(Date.parse(view.eventTime(s))>now))
  stale=feeds.some(f=>!f||f.saved||!Date.parse(f.stamp)||now-Date.parse(f.stamp)>48*3600000)
  if(!rows.length){
   stale=true
   if(!stories.length){$('main').innerHTML=emptyState();return}
  }
  const version=String(stale)+JSON.stringify(feeds.map(f=>[f?.stamp,f?.reachStamp,f?.saved,f?.rows.length]))
  if(signature===version&&stories.length)return
  signature=version
  const previous=stories[slide]?.key
  if(rows.length){stories.splice(0,stories.length,...rows.map(convertRow));byLanguage()}
  slide=Math.max(0,stories.findIndex(s=>s.key===previous))
  syncSaved();render()
 }catch(e){
  if(!stories.length)$('main').innerHTML=emptyState()
  console.error('Brief refresh failed',e)
 }finally{busy=false;$('main').setAttribute('aria-busy','false')}
}
