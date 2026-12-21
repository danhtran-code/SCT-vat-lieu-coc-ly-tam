import {example1100} from "../js/example5574.js";
import {calculate5574} from "../js/vn.js";
import {report5574} from "../js/view5574.js";
import {reportToHtml} from "../js/render-html.js";
import {figureToSvg} from "../js/figures.js";
import {section,jisArea} from '../js/vn.js';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Separate worked example. Geometry from ban-ve-coc-web/js/coc.js DEFAULTS.
for(const prc of [false,true]){
const id=prc?'prc1100':'phc1100',title=prc?'PRC Ø1100':'PHC-C1100';
const ns=prc?22:0,as=Math.PI*16**2/4,As=ns*as;
const base={ns,ds:16,grade:400,phase:1,pcArea:jisArea[12.6],D:1100,t:140,P:980,n:44-ns,d:12.6,B:60,S:1275/1.15,E:200000};
const p=850, a=base.pcArea, Ap=base.n*a, A=Math.PI*140*960;
function strength(gamma,count){
  const models=[.9,1.1].map(k=>section({...base,R:33*gamma,p:p*k},count));
  const max=Math.min(...models.map(m=>m.max));
  const at=N=>Math.min(...models.map(m=>m.at(N).M));
  assert.ok(Math.abs(max-((A-Ap-As)*33*gamma+As*350-Ap*(1.1*p-400))/1000)<1e-6);
  return Array.from({length:101},(_,i)=>{
    const N=max*(i/100);
    return {N,M:at(N)};
  });
}
// 9.3.2.2.5. Positive strain in compression. Ring integration in horizontal strips.
function cracking(count){
  const fibers=[];
  function cap(r,y){
    y=Math.max(-r,Math.min(y,r));
    return y*Math.sqrt(r*r-y*y)+r*r*Math.asin(y/r);
  }
  let last=-A/2;
  for(let i=1;i<=count;i++){
    const y=1100*i/count-550,next=cap(550,y)-cap(410,y);
    fibers.push([y-550/count,next-last]); last=next;
  }
  const {bars,passive}=section({...base,p,R:33},count);
  function stress(e,R,e0){
    const e1=.6*R/39500;
    return e<=e1?39500*e:R*Math.min(1,.6+.4*(e-e1)/(e0-e1));
  }
  function point(top){
    const strain=y=>-.00015+(top+.00015)*(550+y)/1100;
    const concrete=e=>e<0?-stress(-e,2.75,.0001):stress(e,43,.002);
    let N=0,M=0;
    function add(y,f){N+=f; M+=f*y;}
    for(const [y,da] of fibers)add(y,da*concrete(strain(y)));
    for(const y of bars){
      const e=strain(y);
      add(y,a*(base.E*e-p-concrete(e)));
    }
    for(const {y} of passive){
      const e=strain(y);
      add(y,as*(Math.min(400,Math.max(-400,200000*e))-concrete(e)));
    }
    return {N:N/1000,M:M/1e6};
  }
  let l=0,h=.0035;
  assert.ok(point(l).N<0 && point(h).N>0);
  for(let i=0;i<50;i++){
    const mid=(l+h)/2;
    if(point(mid).N<0)l=mid; else h=mid;
  }
  return Array.from({length:101},(_,i)=>point(h+(.0035-h)*i/100));
}
function curves(n){return [strength(1,n),strength(.9,n),cracking(n)];}
const data=curves(1200),check=curves(600);
for(const [j,line] of data.entries()){
  for(const [i,v] of line.entries()){
    assert.ok(Number.isFinite(v.M)&&v.M>=0&&(!i||v.N>line[i-1].N));
    for(const key of ['N','M'])assert.ok(Math.abs(v[key]-check[j][i][key])<.1);
  }
  console.log(id,j,line[0],line.at(-1));
}
const r=calculate5574({...example1100,N1:base.n,ns});
assert.deepEqual(r.errors,[]);
const view=report5574(r,{},"vi");
for(const [i,line] of data.entries()){
  const actual=view.series[i].points.filter(pt=>pt.N>=0);
  assert.equal(actual.length,line.length);
  for(const [j,v] of line.entries()){
    assert.ok(Math.abs(v.N-actual[j].N)<.1 && Math.abs(v.M-actual[j].M)<.1);
  }
}
const fmt=n=>n.toLocaleString("vi-VN",{maximumFractionDigits:2});
const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Ví dụ TCVN 5574</title>
<style>body{max-width:1050px;margin:auto;padding:24px;font:16px/1.55 system-ui;color:#163946}aside{padding:14px;background:#fff2d9;border-left:4px solid #c86d1e}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px}article{border:1px solid #ccdce2;padding:14px;break-inside:avoid}svg{width:100%;font:14px system-ui;fill:#324955}b{margin-right:1em}a{color:#07536a}@media print{nav{display:none}body{font-size:11pt}main{grid-template-columns:1fr 1fr}}table{border-collapse:collapse;width:100%}td,th{padding:5px;border-bottom:1px solid #d3dfe2}figure{margin:1rem auto;break-inside:avoid}figcaption{text-align:center;font-size:.9rem}.r-note{font-size:.9rem}@media print{.r-break{break-before:page}}</style>
<nav><a href="index.html">← Trang tính</a> · <a href="${id}.csv" download>Tải tọa độ CSV</a> · <button onclick="print()">In / PDF</button></nav>
<h1>${title} · Tiết diện giữa thân</h1>
<aside>Ví dụ kiểm tra thuật toán theo TCVN 5574:2018. Chưa đủ dữ liệu để kết luận thiết kế. Tính độc lập với số liệu nhập ở trang chính.</aside>
<p>Bản vẽ mẫu Phan Vũ PHC-C1100-D-CO11260000 · D ngoài/trong 1100/820 mm · ${base.n} PC Ø12,6 trên vòng Ø980 · đai đơn Ø8 a80 ngoài vùng tăng cường. Bỏ 10Ø16 gia cường cục bộ ở đầu cọc. A vành = ${fmt(A)} mm², A PC danh định theo JIS G 3137, Bảng 5 = ${fmt(Ap)} mm².</p>
${prc?'<p><strong>Phương án PRC giả định</strong> · Thay 22 trong 44 thanh PC bằng 22Ø16 CB400-V liên tục trên vòng Ø980, một thanh ở đỉnh, PC và RC xen kẽ. Chưa có ứng suất nén ban đầu trong RC, tạm lấy 0 MPa. Aₛ = '+fmt(As)+' mm². Eₛ = 200 000 MPa. Thép thường hai đoạn, giới hạn 350 MPa ở TTGH I và 400 MPa khi xét hình thành nứt. Cần kiểm tra neo, khoảng hở và cấu tạo đai. Đây là biến thể nghiên cứu, chưa có trong bản vẽ mẫu.</p>':''}
<p><strong>Giả thiết minh họa</strong> · B60 bê tông nặng, Eᵦ = 39 500 MPa, Eₛ = 200 000 MPa, σsp sau hao tổn = 850 MPa cho cả hai trường hợp. B60 được chọn để thử, chưa quy đổi từ mẫu trụ 80 MPa. Giả định Rₛ = 1275/1,15 MPa ngoài Bảng 13, cần xác nhận. N âm là kéo, N dương là nén. Uốn một phương, 600 dải. Đối chiếu nhánh nén với 1 200 dải.</p>
<p>Các nội lực, giới hạn nứt 0,2/0,1 mm và kích thước quy đổi b = 280, h₀ = 800 mm chỉ để thử. Chưa xác nhận cho công trình. Không tính đóng góp đai. Dùng σsp trực tiếp, không trừ hao tổn lần nữa.</p>
<main><article>${figureToSvg(view.sec)}</article><article>${figureToSvg(view.graph)}TTGH I · Ngắn hạn</article></main>
<p>Tại N = 0, Mu ngắn hạn = ${fmt(r.mn.points.find(pt=>pt.N===0).M)} kN·m, Mu dài hạn = ${fmt(r.longPoints.find(pt=>pt.N===0).M)} kN·m, Mcrc = ${fmt(r.extra.cr.find(pt=>pt.N===0).M)} kN·m.</p>
${reportToHtml(view.summary.blocks)}</html>`;
writeFileSync(new URL('../'+id+'.html',import.meta.url),html);
writeFileSync(new URL('../'+id+'.csv',import.meta.url),'\ufeff'+title+' · Ví dụ B60 sp850;N (kN);M (kN·m);Q (kN)\n'+view.series.flatMap(s=>s.points.map(v=>[s.id,v.N,v.M,v.capacity].join(';'))).join('\n'));
}
