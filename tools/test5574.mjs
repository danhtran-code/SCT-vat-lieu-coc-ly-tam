import assert from 'node:assert/strict'
import {section} from '../js/vn.js'
const v={D:400,t:65,P:320,n:10,d:7.1,B:60,R:33,S:1100,E:200000,p:850}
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
for(const change of [{Rb:null},{NEd:null},{MEd:-5},{cls:'AB',Do:350}])
 assert.ok(calculate5574(change).errors.length)
for(const inp of [{cls:'B',Do:600},{Do:500,t:95,Dp:398,N1:11,dpc:8}]){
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
