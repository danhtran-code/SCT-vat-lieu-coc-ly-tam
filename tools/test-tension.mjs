import assert from "node:assert/strict";
import {calculate, sectionForces} from "../js/calc.js";
import {calculate5574, section} from "../js/vn.js";
import {example1100} from "../js/example5574.js";
import {report5574} from "../js/view5574.js";
import {reportToHtml} from "../js/render-html.js";
import {loadRows} from "../js/loads.js";

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+" vs "+b);
const r=calculate({r5N:-400,r5M:10});
assert.equal(r.mn.demand.exceedsTs,true);
assert.ok(r.mn.demand.limit>10);
close(r.mn.Nmin,-r.Ap*r.fpu/r.p.gms/1000);
assert.equal(r.mn.points[0].M,0);
// x = null ở điểm cuối nghĩa là x → ∞ (nén đều, M = 0)
for(const pt of r.mn.points.slice(1))close(sectionForces(pt.x ?? Infinity,r,r.p).N,pt.N);
close(sectionForces(-Infinity,r,r.p).N,r.mn.Nmin);
assert.equal(r.mn.points.at(-1).M,0);
assert.equal(calculate({r5N:r.mn.Nmin-1}).mn.demand.limit,null);
assert.equal(calculate({r5N:r.mn.Nmin}).mn.demand.limit,0);
assert.throws(()=>loadRows({MEd:-1}));
assert.throws(()=>loadRows({QS:-1}));
assert.equal(loadRows({NEd:-100}).IS[0].NEd,-100);
for(const base of [{bw:130,hwork:300,wS:.2,wD:.1},example1100]) {
  const sample=calculate5574(base);
  const {min,Ap,As,fy,p}=sample;
  close(-min,(1.1*Ap*p.Rs+As*fy)/1000);
  close(sample.extra.Nut,(Ap*p.Rs+As*fy)/1000);
  const N=min/2;
  const loads={IS:[{NEd:N,MEd:1,QS:1},{NEd:min-1},{NEd:min},{NEd:-sample.extra.Nut+1}],
    IL:[{NL:N,ML:5,QL:10}],II:[{NS:N,MS:1,ND:N/2,MD:1},{NS:sample.extra.cr[0].N-1}]};
  const c=calculate5574({...base,loads});
  assert.deepEqual(c.errors,[]);
  const [one,two,three,four]=c.extra.strength;
  assert.ok(one.limit.M>0 && one.shearLimit.capacity>0);
  assert.equal(two.limit,null);
  assert.equal(three.limit.M,0);
  assert.ok(three.overAxial&&!four.overAxial);
  assert.equal(c.extra.serviceCases[1].full.cracked,true);
  for(const q of [c.extra.qs,c.extra.ql]){
    assert.equal(q.points[0].capacity,0);
    assert.equal(q.points[0].N,q.points[1].N);
    close(q.points[1].phi,.5);
    assert.ok(q.points[1].capacity>0);
    assert.equal(q.at(q.points[0].N-1),null);
    assert.equal(q.points.at(-1).capacity,0);
  }
  for(const lang of ["vi","en"]){
    const view=report5574(c,{},lang);
    const html=reportToHtml(view.blocks);
    assert.doesNotMatch(html,/Infinity|NaN|undefined/);
    for(const s of view.series) {
      assert.ok(s.points.some(pt=>pt.N<0),s.id);
      assert.ok(s.points.some(pt=>pt.N===0));
      s.points.forEach((pt,i)=>{
        if(i)assert.ok(pt.N>s.points[i-1].N||((s.points[i-1].closing||pt.closing)&&pt.N===s.points[i-1].N));
        assert.ok((pt.M??pt.capacity)>=0);
      });
    }
    assert.match(html,lang==="vi"?/Vượt kéo/:/Tension exceeded/);
  }
}
const v={D:400,t:65,P:320,n:10,d:7.1,B:60,R:33,S:1275/1.15,E:200000,p:850};
const a=section(v), b=section(v,2400);
for(let j=0;j<=100;j++) {
  const N=a.min*(j/100);
  close(a.at(N).N,N);
  close(a.at(N).M,b.at(N).M,.01);
}
console.log("R5, PHC, PRC · axial tension, bending, shear and cracking OK");

// (165) kể P như ngoại lực (9.3.1.4) nên gần trùng mốc nứt phi tuyến; giữa hai mốc thì báo xem riêng.
const base=calculate5574({}), Ncrc=base.extra.Ncrc, Ncr=-base.extra.cr[0].N;
assert.ok(Ncrc>0.95*Ncr && Ncrc<Ncr);
const mid=-(Ncrc+Ncr)/2;
assert.equal(calculate5574({NS:-.9*Ncrc,MS:0,wS:0}).extra.serviceCases[0].full.cracked,false);
const axial=calculate5574({NS:mid,MS:0,wS:0,ND:mid,MD:0,wD:.1});
assert.equal(axial.extra.serviceCases[0].full.review,true);
assert.equal(axial.extra.serviceCases[0].ws,null);
assert.equal(axial.extra.serviceCases[0].wd,null);

// 8.2.2.3.3: Abt ≤ 0,5h thì As chỉ lấy thép trong Abt (Gem-check-rev 01, T2-1).
{
  const {example1100}=await import('../js/example5574.js');
  const w=calculate5574({...example1100,wS:.2,wD:.1,loads:{II:[{NS:-3800,MS:0}]}}).extra.serviceCases[0].full.w;
  assert.ok(Math.abs(w-.2447)<.002,'a_crc kéo đúng tâm '+w);
  // Thanh nằm trên biên Abt chỉ kể nửa diện tích: kéo đúng tâm không phụ thuộc hướng vòng thép (Gem-check-rev 02, T2-1)
  const d600={...example1100,Do:600,t:100,Dp:500,Ds:500,N1:12,dpc:10.7,ns:12,ds:20,bw:null,hwork:null,wS:.2,wD:.1,loads:{II:[{NS:-2600,MS:0}]}};
  const [w0,w1]=[0,1].map(phase=>calculate5574({...d600,phase}).extra.serviceCases[0].full.w);
  close(w0,w1,1e-9);
}
