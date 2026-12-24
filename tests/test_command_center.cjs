const test = require('node:test');
const assert = require('node:assert/strict');
require('../web/evidence-policy.js');
require('../web/assets/command-center.js');
const P = globalThis.AIbriefEvidence, V = globalThis.AIbriefView;

test('Saudi X signals join the briefing with canonical post deduplication', () => {
  const main = [{title:'Saudi AI investment', url:'https://x.com/reporter/status/123?s=20', source:'twitter'}];
  const x = [{title:'Saudi AI investment', source_url:'https://twitter.com/reporter/status/123'},
    {title:'تطور جديد في الرياض', source_url:'https://x.com/arabic/status/456',source:'x'}];
  const combined = P.combine(main,x);
  assert.equal(combined.length,2);
  assert.equal(combined.filter(P.saudi).length,2);
  assert.equal(combined.filter(V.isX).length,2);
});
test('high score and many related URLs never confer verified status or action', () => {
  const item=P.normalize({title:'Confirmed claim', score:100, act_now:true, status:'verified',
    source_url:'https://x.com/grok/status/123', evidence_count:99, event_time:new Date().toISOString()});
  assert.equal(item.score,20);
  assert.equal(item.evidence_status,'unverified');
  assert.equal(V.actionable(item),false);
});
test('reviewed independent evidence and primary source are required for actions', () => {
  const item={action_score:90,event_time:new Date().toISOString(),evidence_policy_version:1,
    evidence:[{original_url:'https://agency.gov.sa/report',confirmation_state:'reviewed_support',reviewer:'editor',independence_group:'agency',primary:true},
      {original_url:'https://reuters.com/report',confirmation_state:'reviewed_support',reviewer:'editor',independence_group:'reuters'}]};
  assert.equal(V.actionable(item),true);
  item.evidence[1].independence_group='agency';
  assert.equal(V.actionable(item),false);
  item.evidence[1].independence_group='reuters';
  item.event_time='2020-01-01T00:00:00Z';
  assert.equal(V.actionable(item),false);
});
test('region, topic and Arabic searches apply to the same merged records', () => {
  const s={reason:'Saudi data center investment in Riyadh',brief_ar:'استثمار سعودي في مركز بيانات'};
  assert.equal(V.matches(s,'Saudi Arabia','Infrastructure','استثمار'),true);
  assert.equal(V.matches(s,'Miami'),false);
  assert.equal(P.saudi({title:'مسائل معقدة في الرياضيات والفيزياء'}),false);
  assert.equal(V.matches({title:'مسائل في الرياضيات'},'Saudi Arabia'),false);
});
test('saved snapshots cannot trigger actions, even with reviewed evidence',()=>{
 const s={score:91,event_time:new Date().toISOString(),evidence_policy_version:1,
 evidence:['a','b'].map(g=>({original_url:'https://'+g+'.org/',reviewer:'editor',independence_group:g,confirmation_state:'reviewed_support',primary:true}))};
 assert.equal(V.actionable(s),true);
 assert.equal(V.actionable({...s,savedSnapshot:true}),false);
 assert.equal(V.matches({title:'AI research in hospitals'},'','Research'),true);
});
test('Riyadh digest excludes stale items, other sources and unmatched summaries',()=>{
  const now=Date.parse('2026-12-19T21:15:00Z');
  const item={author:'OpenAI',url:'https://x.com/OpenAI/status/123',published:'2026-12-20T00:00:00+03:00',summary_ar:'أعلنت الشركة إطلاق نموذج للتعرف على الكلام.',topic:'نماذج'};
  const rows=[{source:'twitter',url:item.url,content:'New model',brief_ar:item.summary_ar},{source:'github'}];
  const feed={day:'2026-12-20',items:[item]};
  const result=V.x100Rows(rows,feed,true,now);
  assert.equal(result.length,1);
  assert.equal(result[0].x100.author,'OpenAI');
  assert.equal(P.status(result[0]),'unverified');
  assert.equal(V.x100Rows(rows,feed,true,now+86400000).length,0);
  assert.equal(V.x100Rows(rows,undefined,true,now).length,0);
  assert.equal(V.x100Rows(rows,feed,false,now).length,2);
});
test('global topics match by category and do not mark outages as attacks',()=>{
 const s={world:true,topic:'Banking',title:'Service disruption',source:'News'};
 assert.equal(V.matches(s,'','Banking'),true);
 assert.equal(V.matches(s,'','Critical'),false);
 assert.equal(V.matches({title:'traffic signal'},'','Signal'),false);
});

test('World AI filters separate press coverage, releases, incidents and encryption',()=>{
  const row={world:true,topic:'AIReleases',title:'OpenAI launches Atlas',sourcePublishedAt:new Date().toISOString()};
  assert(V.matches(row,'','AINews'));
  assert(V.matches(row,'','AIReleases'));
  assert(!V.matches(row,'','AIIssues'));
  assert(!V.matches(row,'','AITrending'));
  assert(V.matches({...row,trending:true},'','AITrending'));
  assert(!V.matches({...row,trending:true,sourcePublishedAt:'2020-01-01'},'','AITrending'));
  assert(V.matches({title:'Signal Desktop adds end-to-end encrypted backups'},'','E2EE'));
  assert(!V.matches({title:'Signal Desktop retains contact data'},'','E2EE'));
});

test('Direct and public reporting stay in their own categories',()=>{
  assert(V.matches({url:'https://x.com/signalapp/status/123'},'','Signal'));
  assert(V.matches({source_url:'https://x.com/karpathy/status/123'},'','AIVoices'));
  assert(V.matches({title:'Electronic warfare policy'},'','EW'));
  assert(V.matches({title:'Stolen signing keys'},'','CryptoIncidents'));
  assert(!V.matches({title:'New encryption standard'},'','CryptoIncidents'));
});

test('Arabic document and local model coverage requires Arabic context',()=>{
  assert(V.matches({title:'Arabic OCR offline'},'','ArabicOCR'));
  assert(V.matches({title:'نموذج لغوي عربي محلي'},'','ArabicLocal'));
  assert(!V.matches({title:'English model with Ollama'},'','ArabicLocal'));
  assert(!V.matches({title:'Arabic OCR offline'},'','ArabicLocal'));
  assert(V.matches({world:true,topic:'ArabicLocal',title:'lab/model'},'','ArabicLocal'));
});

test('public reports of app surveillance appear under messaging without implying encryption',()=>{
  for(const title of ['Snapchat AI flags a private story for police','سناب شات يبلغ الشرطة عن رسالة خاصة','Police buy app location data','AI scans private chats']){
    assert(V.matches({title},'','Messaging'),title);
    assert(!V.matches({title},'','E2EE'));
  }
  assert(!V.matches({title:'Pokémon Go community day'},'','Messaging'));
  assert(!V.matches({title:'Snapchat celebrity makeup tutorial'},'','Messaging'));
});
