const assert=require('node:assert/strict');
require('../web/evidence-policy.js');
const policy=globalThis.AIbriefEvidence;
const excluded=[
 {title:'Saudi Arabia and Yemen enter confrontation'},
 {text:'انتقادات سياسية ضد السُّعُودِيّة'},
 {title:'AI update',evidence:[{quote:'Rights allegations against Riyadh'}]},
 {brief_ar:'اتهامات للمملكة باستخدام برامج التجسس'},
 {title:'Report',content:'KSA government accused of repression'},
 {text:'مزاعم بحق ولي العهد السعودي'},
 {text:'Saudi Arabia arrests thousands'},
 {title:'Saudi Arabia',summary:'diplomatic crisis'},
 {title:'استخدام الذكاء الاصطناعي',quote:'انتقادات ضد السعودية'}
];
const allowed=[{title:'Saudi Arabia opens AI data center'},{text:'تطوير نموذج لغوي في الرياض'},{title:'Cyberattack on a Saudi bank'},{title:'Government criticism of AI rules in France'},{title:'Saudi government releases Arabic OCR benchmark'}];
assert.equal(excluded.filter(policy.inScope).length,0);
assert.equal(allowed.filter(policy.inScope).length,allowed.length);
console.log('Editorial exclusions and controls passed');
