const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync('web/index.html','utf8')
assert.match(html,/data-magazine="9"/)
for(const file of ['brief','landing-template'])assert.equal(html,fs.readFileSync('web/'+file+'.html','utf8'))
for(const file of ['app','editorial','feeds'])assert(!/status\.json['"]\s*\)|من الأرشيف|2024-05-13|const briefText/.test(fs.readFileSync('web/assets/magazine/'+file+'.js','utf8')))
console.log('Magazine entry points and fixture checks passed')

require('../web/assets/magazine/story-copy.js')
const {describe,include}=globalThis.IhataCopy
for(const [title,expected] of [['loay/pg-ocr-arabic-v1','النص العربي'],['loay/pg-ocr-multilingual-v1','بعدة لغات'],['Outlier-Ai/Outlier-Quick-26B-MLX-4bit','توليد النصوص']]){
 const ocr=title.includes('ocr')
 const model={title,source:'Hugging Face Models',topic:ocr?'ArabicOCR':'ArabicLocal',content:ocr?'ONNX CPU license:apache-2.0':'Safetensors license:apache-2.0'}
 const ar=describe(model,false)
 assert.equal(ar.identifier,title)
 assert(ar.title.includes(expected))
 assert(ar.body.includes(ocr?'ONNX':'4 بت'))
 assert(describe(model,true).body.includes('apache-2.0'))
}
const stamp=Date.parse('2026-12-28T12:00:00Z')
const rows=include([{url:'https://example.com/'}],stamp)
assert.equal(rows.length,5)
assert(rows[0].evidence.some(x=>x.original_url.includes('2137338478006243753')))
assert.equal(include(rows,stamp).length,5)
assert.equal(include(rows,stamp+8*86400000).length,4)
assert.equal(include([],stamp).length,0)
assert(describe({title:'Project',source:'News',content:'News',brief_ar:'Project - التفاصيل'},false).body==='التفاصيل')
assert(describe({title:'Update',source:'Journal',content:'Journal'},false).body.includes('العنوان فقط'))
console.log('Model descriptions, source text, bulletin expiry and deduplication passed')

const grouped=include([{title:'Claude Desktop hidden device check',topic:'AIIssues',source:'Example',url:'https://example.org/'}],stamp)
assert.equal(grouped.length,4)
assert.equal(grouped[0].evidence.at(-1).publisher,'Example')
assert.equal(include(rows,stamp+32*86400000).filter(x=>x.url===rows[0].url).length,0)
const enriched={source:'GitHub',title:'org/tool',url:'https://github.com/org/tool',reach:{language:'Python',license:'MIT',stars:0,excerpt:'Offline document extraction for local applications.'}}
assert.match(describe(enriched,false).body,/Offline.*Python.*MIT.*0 نجمة/)
assert.match(describe({...enriched,brief_ar:'ملخص المشروع'},false).body,/^ملخص المشروع/)
assert.equal(describe({title:'News',content:'News',reach:{excerpt:'More details'}},true).body,'More details')
