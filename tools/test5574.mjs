import assert from 'node:assert/strict'
import {section} from '../js/vn.js'
const v={D:400,t:65,P:320,n:10,d:7.1,B:60,R:33,S:1275/1.15,E:200000,p:850}
const s=section(v)
assert.ok(Math.abs(s.max-(33*s.Ac-450*s.Ap)/1000)<1e-8)
assert.ok(s.at(s.max).M<1e-8)
assert.equal(s.at(s.max+1),null)
for(const change of [{P:398},{n:5.5},{t:200},{p:0},{p:1.1*1275/1.15+1}])assert.throws(()=>section({...v,...change}))
// Gem-check-rev 01 T2-5: thép PC chịu nén đến −Rsc và σsp trên nhánh 2 của biểu đồ ba đoạn (6.2.4.3).
{
  const lo=section({...v,p:350}), hi=section({...v,p:1000}), c5=section({...v,p:350,Rsc:500})
  // Nén đều: εb = 0,002 → thép PC: 350/2e5 − 0,002 = −0,00025 → σ = −50 MPa (chưa chạm Rsc)
  assert.ok(Math.abs(lo.max-(33*lo.Ac+50*lo.Ap)/1000)<1e-6)
  assert.equal(lo.max,c5.max)
  const e0=.9*1275/1.15/2e5+(1000/(1275/1.15)-.9)/.1*(.002+.1*1275/1.15/2e5)
  assert.ok(e0>.0045 && hi.max>0 && hi.min<0)
  // Thép thường PRC có nén ban đầu σRC: kể vào TTGH I
  const prc={...v,ns:10,ds:16,Ds:320,phase:1}
  assert.ok(Math.abs(section({...prc,rc:60}).at(500).M-section(prc).at(500).M)>.01)
}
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

const ref = calculate5574({NEd:1000,MEd:80})
const lower=section({...v,p:850*.9,pcArea:40})
const upper=section({...v,p:850*1.1,pcArea:40})
assert.equal(ref.max,upper.max)
assert.equal(ref.mn.points.length,141)
assert.equal(ref.mn.points.find(pt=>pt.N===0).M,Math.min(lower.at(0).M,upper.at(0).M))
assert.equal(ref.limit.M,Math.min(lower.at(1000).M,upper.at(1000).M))
assert.equal(ref.ok,true)
assert.equal(calculate5574({MEd:200}).ok,false)
assert.equal(calculate5574({NEd:ref.max+1}).limit,null)
assert.equal(calculate5574({NEd:0,MEd:0}).ok,null)
for(const change of [{gammaB:null},{MEd:-5},{cls:'AB',Do:350}])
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
 assert.doesNotMatch(html,/NaN|undefined|TCVN 7888/)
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

const prc={Do:400,t:75,Dp:320,N1:10,dpc:7.1,ns:5,ds:6,Ds:320,grade:400,phase:1}
const rc=calculate5574(prc)
assert.deepEqual(rc.errors,[])
assert.equal(rc.Ap,400)
assert.equal(rc.passive.length,5)
assert.ok(Math.abs(rc.As-45*Math.PI)<1e-9)
assert.ok(Math.abs(rc.Ac+rc.As+rc.Ap-75*325*Math.PI)<1e-8)
assert.ok(Math.abs(rc.max-(rc.Ac*33+350*rc.As-535*400)/1000)<1e-8)
assert.ok(rc.mn.points.find(pt=>pt.N===0).M>calculate5574({...prc,ns:0}).mn.points.find(pt=>pt.N===0).M)
assert.ok(calculate5574({...prc,grade:300}).max<rc.max)
for(const bad of [{phase:0},{ns:-1},{ns:3.5},{Ds:396},{ds:7},{grade:450}]){
  assert.ok(calculate5574({...prc,...bad}).errors.length)
}
for(const lang of ['vi','en']){
 const html=reportToHtml(report5574(calculate5574({...prc,MEd:50}),{},lang).blocks)
 assert.match(html,/CB400-V/)
 assert.doesNotMatch(html,/NaN|undefined/)
}
console.log('PRC D400 OK',rc.mn.points.find(pt=>pt.N===0).M,rc.max)

import {example1100} from '../js/example5574.js'
import {phiN} from '../js/checks5574.js'
const sample=calculate5574(example1100)
assert.deepEqual(sample.errors,[])
assert.equal(sample.Ap,2750)
assert.equal(sample.passive.length,22)
assert.equal(sample.offset,Math.PI/22)
assert.ok(Math.abs(sample.Ac+sample.Ap+sample.As-140*960*Math.PI)<1e-6)
assert.ok(Math.abs(sample.max-13773.797636)<1e-5)
assert.ok(Math.abs(sample.extra.cr.find(pt=>pt.N===0).M-986.65)<.01)
assert.ok(sample.extra.full.w>0&&sample.extra.sust.w>0)
assert.equal(sample.extra.ws,sample.extra.wd+sample.extra.full.w-sample.extra.sust.w)
assert.equal(sample.extra.qs.at(1000).steel,0)
assert.ok(sample.extra.qs.at(1000).capacity>sample.extra.ql.at(1000).capacity)
assert.deepEqual([0,.25,.5,.75,1,1.01].map(phiN),[1,1.25,1.25,1.25,0,null])
const alt={...example1100,wS:null,wD:null,NS:0,MS:100,ND:0,MD:80}
const links=calculate5574({...alt,Asw:100,Rsw:240,shearMethod:'simple'})
assert.equal(links.extra.ws,0)
assert.equal(links.extra.qs.at(1000).steel,240)
assert.equal(calculate5574({...alt,Asw:1,Rsw:200,shearMethod:'simple'}).extra.qs.at(1000).steel,0)
// (89)–(92), mặc định: min theo C của Qb (90) + Qsw (91), Qsw dùng C0 = min(C; 2h0), C tới 3h0 (Gem-check-rev 02, T2-4)
{
  const g=calculate5574({...alt,Asw:100,Rsw:240}).extra.qs, v=g.at(1000)
  const q=g.q, T=calculate5574(alt).extra.qs.at(1000).concrete*1000/(.5*v.phi*g.b*g.h)
  const lim=x=>Math.min(2.5*v.phi*T*g.b*g.h,Math.max(.5*v.phi*T*g.b*g.h,x))
  const Cs=Array.from({length:4001},(_,i)=>g.h*(1+i/2000))
  const f=C=>lim(1.5*v.phi*T*g.b*g.h*g.h/C)/1000+.75*q*Math.min(C,2*g.h)/1000
  const best=Math.min(...Cs.map(f))
  assert.ok(!g.simple && g.use && Math.abs(v.capacity-Math.min(v.strip,v.spacing,best))<1e-6*best)
  assert.ok(v.capacity>=links.extra.qs.at(1000).capacity)
  // Không đai: Qb nhỏ nhất tại C = 3h0 bằng 0,5·φn·Rbt·b·h0, trùng (94)
  const n=calculate5574(alt).extra.qs.at(1000), o=calculate5574({...alt,shearMethod:'simple'}).extra.qs.at(1000)
  assert.ok(Math.abs(n.capacity/o.capacity-1)<1e-9 && Math.abs(n.C-3*calculate5574(alt).extra.qs.h)<1e-6)
  // Đai thưa không đạt (96): Qb theo (97) = φn·6·h0²·qsw/C, giới hạn như (90), cộng Qsw; không nhỏ hơn khi không đai
  const sp=calculate5574({...alt,Asw:10,Rsw:200}).extra.qs, w=sp.at(1000)
  assert.ok(!sp.use && sp.q>0)
  const f97=C=>Math.min(lim(6*w.phi*g.h*g.h*sp.q/C)/1000+.75*sp.q*Math.min(C,2*g.h)/1000,w.spacing)
  const best97=Math.min(...Cs.map(C=>Math.max(lim(1.5*w.phi*T*g.b*g.h*g.h/C)/1000,f97(C))))
  assert.ok(Math.abs(w.capacity-Math.min(w.strip,best97))<1e-6*best97 && w.capacity>=n.capacity-1e-9)
  // 10.3.4.3: bước đai > min(0,5h0; 300 mm) thì không kể đai
  const wide=calculate5574({...alt,Asw:100,Rsw:240,sw:310}).extra.qs
  assert.ok(!wide.detailOk && wide.q===0 && wide.at(1000).steel===0)
  // Quy đổi b = 2t, h0 = D/2 + Dp/π
  const ring=calculate5574({...alt,shearSec:'2t',bw:null,hwork:null}).extra.qs
  assert.ok(ring.b===2*alt.t && Math.abs(ring.h-(alt.Do/2+(alt.Dp??980)/Math.PI))<1e-9 && ring.src.b==='2t')
}
// Để trống b, h0: lấy quy đổi vành khăn theo JP S-601-05 (b = 0.8be, h0 = 7/8·(D − t/2))
{
  const auto=calculate5574({...alt,bw:null,hwork:null}).extra.qs;
  assert.deepEqual(auto.src,{b:"JP",h:"JP"});
  const D=alt.Do,t=alt.t,be=(1.19-1.24*t/D)*Math.PI*t*(D-t)/D;
  assert.ok(Math.abs(auto.b-.8*be)<1e-9 && Math.abs(auto.h-7/8*(D-t/2))<1e-9);
  assert.ok(auto.points.length>1);
  const half=calculate5574({...alt,bw:200,hwork:null}).extra.qs;
  assert.deepEqual(half.src,{b:"user",h:"JP"});
  assert.equal(half.b,200);
}
for(const change of [{jack:1050},{bw:0},{bond:0}]){
  assert.ok(calculate5574({...alt,...change}).errors.length)
}
const bed={...alt,jack:1050,relax:25,temp:12,bed:15,slip:1,spanPC:15000,creep:1.5,heat:1,Rbp:40}
const transfer=calculate5574(bed)
assert.deepEqual(transfer.errors,[])
assert.ok(Math.abs(transfer.pre.loss.shrink-51)<1e-8)
// 9.2.3 giai đoạn nén trước: Np = (1,1σsp(1) − 330)Ap ≤ Rb(Rbp)·Ac + min(Rsc; 330)·As (Gem-check-rev 01, T2-3.4)
{
  const L=transfer.pre.loss, A=Math.PI*transfer.t*(transfer.Do-transfer.t)
  assert.equal(L.RbP,22)
  assert.ok(Math.abs(L.Np-(1.1*(1050-L.l1)-330)*transfer.Ap/1000)<1e-9)
  assert.ok(Math.abs(L.Nup-(22*(A-transfer.Ap-transfer.As)+330*transfer.As)/1000)<1e-9)
  const {rbAt}=await import('../js/checks5574.js')
  assert.equal(rbAt(32.5),18.25); assert.equal(rbAt(10),null)
  // Eb theo hồ sơ thay Bảng 10
  const e=calculate5574({...alt,EbUser:35000})
  assert.ok(e.pre.Eb===35000 && e.pre.Ared>calculate5574(alt).pre.Ared)
  assert.ok(calculate5574({...alt,EbUser:5}).errors.length)
}
assert.ok(Math.abs(transfer.pre.sp-901.86801)<1e-5)
assert.equal(transfer.pre.P,transfer.pre.sp*transfer.Ap-transfer.pre.rc*transfer.As)
assert.equal(calculate5574({...bed,jack:950,slip:0,temp:0,bed:0,creep:0}).pre.loss.total,100)
assert.ok(calculate5574({...bed,relax:null}).errors.length)
for(const lang of ['vi','en']){
  const view=report5574(sample,{},lang)
  assert.deepEqual(view.series.map(v=>v.id),['I-S','I-L','II-S','II-L','W-S','W-L','Q-S','Q-L','Q-JIS'])
  assert.doesNotMatch(reportToHtml(view.blocks),/NaN|undefined|Infinity/)
  // Thuyết minh: không còn bảng tọa độ, không còn biểu đồ miền kéo và biểu đồ từng đường lẻ.
  assert.ok(!view.blocks.some(b=>b.t==='table'&&b.head?.[2]==='ε_{top} (‰)'))
  assert.equal(view.blocks.filter(b=>b.t==='fig').length,4)
}
console.log("D1100 · 22 PC + 22 RC, hao tổn, nứt, cắt và xuất biểu đồ OK")

import {loadRows,loadDefaults} from '../js/loads.js'
import {VN_DEFAULTS} from '../js/vn.js'
for (const key of Object.keys(loadDefaults)) assert.equal(VN_DEFAULTS[key],0)
for (const input of [{},{NEd:null,MEd:null},{loads:{IS:[{},{}],IL:[],II:[{}]}},{...example1100,...loadDefaults}]) {
  const r=calculate5574(input)
  assert.equal(r.designOnly,true)
  assert.equal(r.ok,null)
  const view=report5574(r,{},'vi')
  const heads=view.blocks.filter(b=>b.t==='h1').map(b=>b.s)
  assert.deepEqual(heads.map(h=>h.slice(0,2)),['1.','2.','3.','4.'])
  assert.ok(!view.blocks.some(b=>/tổ hợp nội lực/.test(b.s??'')))
  assert.ok(view.blocks.filter(b=>b.t==='fig').length>=3)
  assert.ok(view.series.every(s=>!s.demands.length))
  assert.ok(view.summary.charts.length>=3)
  assert.doesNotMatch(reportToHtml(view.blocks),/Đạt|Vượt|tổ hợp nội lực|NaN|undefined/)
}
const loads={IS:[{NEd:1000,MEd:1600,QS:150},{},{MEd:9000,QS:9000}],
  IL:[{NL:800,ML:1300},{NL:20000}],
  II:[{NS:750,MS:1350,ND:500,MD:1150},{MS:100},{MD:50}]}
assert.deepEqual(loadRows({loads}).IS[1],{NEd:0,MEd:0,QS:0})
const batch=calculate5574({...example1100,loads})
assert.deepEqual(batch.errors,[])
const summary=report5574(batch,{},'vi').summary
assert.deepEqual(summary.tables[1].rows.map(r=>r.cells[4]),['Đạt','Vượt M','Đạt','Vượt N'])
assert.equal(summary.tables[1].rows[1].cells[7],'Vượt Q')
assert.equal(summary.tables[3].rows.length,4)
assert.equal(batch.extra.serviceCases[0].ws,sample.extra.ws)
assert.equal(batch.extra.serviceCases[1].ws,0)
assert.equal(batch.extra.serviceCases[2].ws,null)
assert.equal(batch.extra.strength[0].limit.M,sample.limit.M)
assert.deepEqual(summary.series[0].demands.map(d=>d.code),['IS1','IS3'])
assert.ok(calculate5574({loads:{II:[{MD:-5}]}}).errors.length)
// Không nhập b, h0: vẫn kiểm tra cắt nhờ quy đổi JP (D400 t65, chưa tính đai → Qu ≈ 44 kN < 100 kN)
assert.equal(report5574(calculate5574({QS:100}),{},'vi').summary.tables[1].rows[0].cells[7],'Vượt Q')
console.log("Tổ hợp độc lập và chế độ chỉ biểu đồ OK")

// Qu theo JP S-601-05 (4.5) / macro Get_NQ_PRC
{
  const r=calculate5574({Do:300,cls:'A',qjBasis:'jp'}), q=r.extra.qj
  // (4.2) với cấu tạo D300 chuẩn khớp bảng 2,16 của JP S-601-05
  assert.ok(Math.abs(q.pwMin-2.16)<.01)
  assert.ok(Math.abs(calculate5574({Do:350,cls:'A',qjBasis:'jp'}).extra.qj.pwMin-2.41)<.01)
  const A=Math.PI*r.t*(r.Do-r.t), be=(1.19-1.24*r.t/r.Do)*A/r.Do, j=7/8*(r.Do-r.t/2)
  const pg=r.Ap/(be*j), kp=.82*(100*pg/4)**.23, se=r.pre.P/r.pre.Ared
  const hand=N=>.8*be*j*(.115*.82*kp*(80+17.7)/(1+.115)+.657*q.pwMin+.102*(se+1000*N/(be*j)))/1000
  for(const N of [-200,0,500])assert.ok(Math.abs(q.at(N).capacity-hand(N))<1e-9)
  // σe + σo' > 27,4 MPa: số hạng dọc trục = 2,79, đường cong nằm ngang
  assert.equal(q.at(q.Nmid+100).axial,2.79)
  assert.ok(Math.abs(q.at(q.Nmid+100).capacity-q.at(r.max).capacity)<1e-9)
  // Hai đầu đóng về Q = 0, miền N theo đường I-S
  assert.deepEqual([q.points[0].N,q.points[0].capacity,q.points.at(-1).N,q.points.at(-1).capacity],[r.min,0,r.max,0])
  // Đai lớn: 0,657·pw·wσy giới hạn 4,87
  const big=calculate5574({Do:300,cls:'A',qjBasis:'jp',Asw:200,sw:20,Rsw:400}).extra.qj
  assert.ok(big.given&&big.pw>7.4&&big.steel===4.87)
  // M/Qd và Fc nhập tay
  const m2=calculate5574({Do:300,cls:'A',qjBasis:'jp',mqd:2,fcQ:60}).extra.qj
  assert.ok(m2.at(0).capacity<q.at(0).capacity)
  assert.ok(calculate5574({Do:300,cls:'A',qjBasis:'jp',fcQ:90}).errors.length)
  // Báo cáo có đường Q-JIS và dòng kiểm tra Qu cho tổ hợp ngắn hạn
  const rep=report5574(calculate5574({Do:300,cls:'A',qjBasis:'jp',NEd:100,QS:100}),{},'vi').summary
  assert.ok(rep.series.some(s=>s.id==='Q-JIS'))
  assert.ok(rep.rows.some(r=>String(r[0]).includes('Qu JIS')))
    // Thông số TCVN (mặc định): Fc = Rb, σe = 0,9P/Ared, không đai thì bỏ số hạng đai
  const v=calculate5574({Do:300,cls:'A'}), qv=v.extra.qj
  assert.ok(qv.vn && qv.Fc===v.p.Rb && qv.pw===0 && qv.steel===0)
  assert.ok(Math.abs(qv.se-.9*v.pre.P/v.pre.Ared)<1e-12)
  const handV=N=>.8*be*j*(.115*.82*kp*(v.p.Rb+17.7)/(1+.115)+.102*(qv.se+1000*N/(be*j)))/1000
  for(const N of [-200,0,500])assert.ok(Math.abs(qv.at(N).capacity-handV(N))<1e-9)
  assert.ok(qv.at(0).capacity<q.at(0).capacity)
  const vl=calculate5574({Do:300,cls:'A',Asw:20,sw:100,Rsw:170}).extra.qj
  assert.ok(vl.given && Math.abs(vl.pw-20*170/(be*100))<1e-12)
console.log('Qu JIS OK', q.at(0).capacity.toFixed(1))
}
