import assert from 'node:assert/strict'
import {section} from '../js/vn.js'
const v={D:400,t:65,P:320,n:10,d:7.1,B:60,R:33,S:1275/1.15,E:200000,p:850}
const s=section(v)
assert.ok(Math.abs(s.max-(33*s.Ac-450*s.Ap)/1000)<1e-8)
assert.ok(s.at(s.max).M<1e-8)
assert.equal(s.at(s.max+1),null)
for(const change of [{P:398},{n:5.5},{t:200},{p:350},{p:1000}])assert.throws(()=>section({...v,...change}))
for(const B of [60,80,100]){
 const a=section({...v,B}),b=section({...v,B},2400)
 let delta=0
 for(let i=0;i<100;i++){
  const N=a.max*(i/100),pt=a.at(N)
  assert.ok(Math.abs(pt.N-N)<1e-6)
  delta=Math.max(delta,Math.abs(pt.M-b.at(N).M))
 }
 console.log(B,delta)
 assert.ok(delta<.01)
}

import { calculate5574 } from '../js/vn.js'
import { calculate } from '../js/calc.js'
import { report5574 } from '../js/view5574.js'
import { reportToHtml } from '../js/render-html.js'

const ref = calculate5574({})
assert.equal(ref.max,s.max)
assert.equal(ref.mn.points.length,101)
assert.equal(ref.mn.points[0].M,s.at(0).M)
assert.equal(ref.limit.M,s.at(1000).M)
assert.equal(ref.ok,true)
assert.equal(calculate5574({MEd:200}).ok,false)
assert.equal(calculate5574({NEd:ref.max+1}).limit,null)
assert.equal(calculate5574({NEd:0,MEd:0}).ok,true)
for(const change of [{gammaB:null},{NEd:null},{MEd:-5},{cls:'AB',Do:350}])
 assert.ok(calculate5574(change).errors.length)
for(const inp of [{cls:'B',Do:600},{Do:500,t:95,Dp:398,N1:11,dpc:8,pcGrade:"wire1570"}]){
 const r5=calculate(inp),vn=calculate5574(inp)
 assert.deepEqual(vn.errors,[])
 for(const key of ['Do','Di','t','N1','dpc','Dp'])assert.equal(vn[key],r5[key])
 assert.equal(vn.max,calculate5574({...inp,fcu:0,kMu:0}).max)
}
for(const lang of ['vi','en']){
 const html=reportToHtml(report5574(ref,{project:'test01'},lang).blocks)
 assert.match(html,/TCVN 5574:2018/)
 assert.match(html,/test01/)
 assert.doesNotMatch(html,/NaN|undefined|TCVN 7888|Mcr/)
}
console.log('TCVN 5574 — kiểm tra tích hợp thành công')

import { concrete, materials5574, migrateMaterials, pcSteel } from '../js/materials.js'
assert.deepEqual(concrete.map(c=>c.Rb),[22,25,27.5,30,33,37,41,44,47.5])
assert.deepEqual(concrete.map(c=>c.Rbt),[1.4,1.5,1.6,1.7,1.8,1.9,2.1,2.15,2.2])
for(const mix of concrete) {
 const r=calculate5574({B:mix.B,Rb:999,Rs:999})
 assert.deepEqual(r.errors,[])
 assert.equal(r.p.Rb,mix.Rb)
 assert.equal(r.p.Rs,1275/1.15)
}
assert.equal(calculate5574({B:80,gammaB:0.85}).p.Rb,34.85)
assert.ok(calculate5574({pcGrade:'wire1570'}).errors.length)
assert.ok(calculate5574({pcGrade:'unknown'}).errors.length)
assert.ok(calculate5574({gammaB:1.1}).errors.length)
assert.equal(calculate5574({pcGrade:'custom',Rs:1100}).p.Rs,1100)
for (const [pcGrade,row] of Object.entries(pcSteel)) {
 const data=materials5574({B:60,pcGrade,gammaB:1,Es:200000})
 assert.equal(data.Rs,row.Rs)
 assert.equal(data.Es,pcGrade.startsWith('wire')?205000:200000)
}
const wire=calculate5574({dpc:8,pcGrade:'wire1570',Rs:777,Es:999})
assert.equal(wire.p.Rs,1130)
assert.equal(wire.p.Es,205000)
assert.equal(migrateMaterials({Rs:1110,Es:200000}).pcGrade,'custom')
assert.equal(migrateMaterials({fcu:85}).mixType,'custom')
console.log('Tra bảng vật liệu — thành công')
assert.equal(migrateMaterials({B:60,Rb:29.7}).gammaB,0.9)
assert.equal(migrateMaterials({B:60,Rb:34}).gammaB,null)
