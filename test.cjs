const assert=require('node:assert/strict')
const {sample,simulate,options,parseCSV,positions,baseline,csvHeader}=new Function(require('fs').readFileSync(__dirname+'/model.js','utf8')+';return {sample,simulate,options,parseCSV,positions,baseline,csvHeader}')()
const p=sample()
assert.equal(baseline(p).total,65)
assert.deepEqual(options(p).find(a=>a.fair).miss,[0,25,13])
assert.deepEqual(options({...p,service:35}).find(a=>a.fair).shifts,[0,10,10])
assert.throws(()=>parseCSV('bad data'))
assert.equal(parseCSV(csvHeader+'\nA,40,12:00,40,2,1\nB,40,12:00,40,4,0\nC,40,12:00,40,6,0').length,3)
for(let conf of [p,sample(true)])for(let proposed of [1,2,3,4])for(let service of [15,30,60]){
 for(let a of options({...conf,service,proposed})){
 assert.equal(a.peak,Math.max(...a.events.map(e=>a.events.filter(o=>o.arr<=e.arr&&o.at>e.arr).length)))
 assert.ok(a.events.every(e=>e.arr<=e.at&&e.end>e.at))
 assert.ok(positions(conf,a.events,a.peakTime).every(o=>Number.isFinite(o.x+o.z)))
 }}
console.log('Passed 216 schedule checks, baseline, sensitivity, CSV and renderer inputs')
