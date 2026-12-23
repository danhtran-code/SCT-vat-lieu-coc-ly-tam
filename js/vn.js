import { materials5574, concrete } from "./materials.js";
import {checks,checkDefaults,prestress} from "./checks5574.js";
import { geometry } from "./calc.js";

// mm, MPa. Compression positive for concrete and axial load, tension positive for PC.
// JIS G 3137:2020, Table 5. Nominal area per PC bar in mm².
export const jisArea={7.1:40,9:64,10:78.5,10.7:90,11.2:100,12.6:125};

// Symmetric about the bending plane. With phase 1 the PC ring is rotated
// half a pitch, leaving a gap on the compression axis for a passive bar.
export function section({D,t,P,n,d,B,R,S,E,p,pcArea,ns=0,ds=16,Ds=P,grade=400,phase=1,Rsc=400,rc=0},count=600){
 const r=D/2,h=r-t,a=pcArea??Math.PI*d*d/4,A=Math.PI*t*(D-t)
 if(!Number.isInteger(ns)||ns<0||ns>300||ns===1||!(a>0&&Number.isFinite(a)))
   throw Error('Kiểm tra số thanh thép thường và diện tích PC.')
 // SD345 (JIS G 3112, cọc JPP): giả thiết Rs = 345/1,15 như cách dùng thép PC JIS.
 const fy=grade===300?260:grade===400?350:grade===345?300:0
 if(ns && (!fy||![0,1].includes(phase)||![6,8,10,12,14,16,18,20,22,25,28,32,36,40,50,12.7,15.9,19.1,22.2,25.4,28.6,31.8].includes(ds)||
    !Number.isFinite(Ds)||Ds-ds<=2*h||Ds+ds>=D||Ds*Math.sin(Math.PI/ns)<=ds))
   throw Error('Kiểm tra mác, đường kính, số thanh và vòng thép thường.')
 const as=ns?Math.PI*ds*ds/4:0,As=ns*as,Ac=A-n*a-As
 if(![D,t,P,n,d,B,R,S,E,p].every(x=>Number.isFinite(x)&&x>0)||h<=0||
 P-d<=2*h||P+d>=D||!Number.isInteger(n)||n<3||n>300||P*Math.sin(Math.PI/n)<=d||Ac<=0)
 throw Error('Kiểm tra kích thước, khoảng cách thanh và các số liệu dương.')
 const u=B<=60?.0035:.0033-(B-70)*.0005/30
 // Thép PC theo biểu đồ ba đoạn 6.2.4.3 (19), (20): ε_s1 = 0,9Rs/Es, ε_s0 = Rs/Es + 0,002, tối đa 1,1Rs.
 // Khi nén: σ = Es·ε, không quá Rsc (Bảng 13: 400 MPa tải ngắn hạn, 500 MPa dài hạn).
 const e1=.9*S/E,de=.002+.1*S/E
 const pcStress=e=>e<0?Math.max(E*e,-Rsc):e<=e1?E*e:S*Math.min(1.1,.9+.1*(e-e1)/de)
 // Biến dạng ban đầu ứng với p (nghịch đảo của biểu đồ), kể cả khi p > 0,9Rs.
 const e0=p<=.9*S?p/E:e1+(p/S-.9)/.1*de
 if(!concrete.some(row => row.B === B)||!(p>0)||p>=1.1*S||e0>=.015||S/E+.002>=.015||!(Rsc>0)||!(rc>=0))
 throw Error(`Ngoài phạm vi mô hình thép PC. Cần 0 < γsp·σsp < ${(1.1*S).toFixed(2)} MPa (1,1Rs) và Rs/Es + 0,002 < 0,015. Kiểm tra hồ sơ, không tự điều chỉnh ứng suất để vượt kiểm tra.`)
 const offset=ns&&phase?Math.PI/n:0
 const bars=Array.from({length:n},(_,i)=>P/2*Math.cos(2*Math.PI*i/n+offset))
 const passive=Array.from({length:ns},(_,i)=>{
   const angle=2*Math.PI*i/ns+(phase?0:Math.PI/ns)
   const pitch=2*Math.PI/n
   const gap=angle-offset-Math.round((angle-offset)/pitch)*pitch
   if(Math.hypot((P-Ds)/2,Math.sqrt(P*Ds)*Math.sin(gap/2))<=(d+ds)/2)
     throw Error('Thép thường chạm thép PC. Đổi vòng, số thanh hoặc hướng uốn.')
   return {angle,y:Ds/2*Math.cos(angle)}
 })
 function area(b,y){
   y=Math.max(-b,Math.min(b,y))
   return y*Math.sqrt(Math.max(0,b*b-y*y))+b*b*Math.asin(y/b)
 }
 const strips=[]
 let prev=-A/2
 for(let i=1;i<=count;i++){
   const y=D*i/count-r,next=area(r,y)-area(h,y)
   strips.push([y-r/count,next-prev])
   prev=next
 }
 // Rotate the strain plane from uniform tension (-1) to uniform compression (+1).
 // Normalising by the top strain alone would omit fully tensile sections.
 const lowest=Math.min(...bars)
 const lowPassive=Math.min(...passive.map(b=>b.y))
 function state(q){
   const upper=Math.min(1,1+2*q),lower=Math.max(-1,2*q-1)
   const f=y=>upper+(lower-upper)*(r-y)/D
   const cap=ns && f(lowPassive)<0 ? (.025+rc/200000)/-f(lowPassive):Infinity
   const compression=upper>0?(u-(u-.002)*Math.max(lower/upper,0))/upper:Infinity
   const scale=Math.min(cap,compression,f(lowest)<0?(.015-e0)/-f(lowest):Infinity)
   const top=scale*upper,bottom=scale*lower
   const concrete=y=>R*Math.max(0,Math.min(1,scale*f(y)/.0015))
   let N=0,M=0
   for(const [y,da] of strips){
     const F=da*concrete(y)
     N+=F; M+=F*y
   }
   for(const y of bars){
     const stress=pcStress(e0-scale*f(y))
     const F=a*(stress+concrete(y))
     N-=F; M-=F*y
   }
   for(const {y} of passive){
     const stress=Math.max(-fy,Math.min(fy,200000*scale*f(y)+rc))
     const F=as*(stress-concrete(y))
     N+=F; M+=F*y
   }
   return {N:N/1000,M:Math.abs(M)/1e6,top,bottom}
 }
 const max=state(1).N,min=state(-1).N
 if(!(max>0)||!(min<0))throw Error('Không tìm được miền chịu nén.')
 function at(N){
   if(!(N>=min&&N<=max))return null
   if(N===min||N===max)return {...state(N===min?-1:1),M:0}
   let l=-1,b=1
   for(let i=0;i<45;i++){
     const q=(l+b)/2
     if(state(q).N<N)l=q
     else b=q
   }
   return state((l+b)/2)
 }
 return {min,max,at,Ac,Ap:n*a,u,bars,passive,As,fy,offset}
}


export const VN_DEFAULTS = { ...checkDefaults, ns:0, ds:16, Ds:null, grade:400, phase:1, B: 60, gammaB: 1, pcGrade: "jisD", Rs: null, Es: 200000, sp: 850 };

// TCVN 5574 9.2.1.6. Intersect both admissible domains at equal N.
export function designSection(args,sp){
  const models=[.9,1.1].map(k=>section({...args,p:sp*k}))
  const max=Math.min(...models.map(m=>m.max))
  const min=Math.max(...models.map(m=>m.min))
  function at(N){
    if(!(N>=min&&N<=max))return null
    const [a,b]=models.map(m=>m.at(N))
    return a.M<b.M?{...a,k:.9}:{...b,k:1.1}
  }
  return {...models[0],min,max,at}
}

export function calculate5574(input) {
  const g = geometry({ ...VN_DEFAULTS, ...input });
  try {
    const m = materials5574(g.p);
    g.materials = m;
    Object.assign(g.p, { Rb:m.Rb, Rs:m.Rs, Es:m.Es });
    if (!g.errors.length && m.steel && !m.steel.accepts(g.dpc))
      g.errors.push(`Ø${g.dpc} mm không thuộc ${m.steel.code} loại ${m.steel.grade}. Chọn đường kính phù hợp (${m.steel.diameters} mm) hoặc kiểm tra loại thép.`);
  } catch (e) {
    g.errors.push(e.message);
  }
  if (g.errors.length) return g;
  const { B, Rb, Rs, Es } = g.p;
  if (![B, Rb, Rs, Es].every(Number.isFinite))
    return { ...g, errors: ["Nhập đầy đủ thông số vật liệu và nội lực."] };
  let model, long, extra;
  try {
    const {ns,ds,Ds,grade,phase}=g.p;
    const args={ns,ds,Ds:Ds??g.Dp,grade,phase,pcArea:g.materials.steel?.family==="jis"?jisArea[g.dpc]:undefined,D:g.Do, t:g.t, P:g.Dp, n:g.N1, d:g.dpc, B, R:Rb, S:Rs, E:Es};
    g.pre=prestress(g,args);
    g.p.sp=g.pre.sp;
    args.rc=g.pre.rc||0;
    model=designSection({...args,Rsc:400},g.pre.sp);
    long=designSection({...args,R:Rb*.9,Rsc:500},g.pre.sp);
    extra=checks(g,model,long);
  } catch (e) {
    return { ...g, errors: [e.message] };
  }
  const { Ac, Ap, u, min, max, As, fy, passive, offset } = model;
  function envelope({min,max,at}) {
    const forces = [
      ...Array.from({length:40},(_,i)=>min*((40-i)/40)),
      ...Array.from({length:101},(_,i)=>max*(i/100))
    ];
    return forces.map(N=>({...at(N),N}));
  }
  const points=envelope(model),longPoints=envelope(long);
  const first=extra.strength.find(c=>c.id==="IS");
  const designOnly=!extra.strength.length&&!extra.serviceCases.length;
  return { ...g, extra, longPoints, min, designOnly, Ac, Ap, As, fy, passive, offset, u, max,
    limit:first?.limit??null, ok:first?!first.overAxial && !!first.limit && first.M<=first.limit.M:null,
    mn:{points} };
}
