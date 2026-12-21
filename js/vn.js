import { geometry } from "./calc.js";

// mm, MPa. Compression positive for concrete and axial load, tension positive for PC.
export function section({D,t,P,n,d,B,R,S,E,p},count=600){
 const r=D/2,h=r-t,a=Math.PI*d*d/4,A=Math.PI*t*(D-t),Ac=A-n*a
 if(![D,t,P,n,d,B,R,S,E,p].every(x=>Number.isFinite(x)&&x>0)||h<=0||
 P-d<=2*h||P+d>=D||!Number.isInteger(n)||n<3||n>300||P*Math.sin(Math.PI/n)<=d||Ac<=0)
 throw Error('Kiểm tra kích thước, khoảng cách thanh và các số liệu dương.')
 const u=B<=60?.0035:.0033-(B-70)*.0005/30
 if(![40,45,50,55,60,70,80,90,100].includes(B)||p>=.9*S||p<E*u||S/E+.002>=.015)
 throw Error('Ngoài phạm vi mô hình. Cần Es·εb2 ≤ σsp < 0,9Rs và Rs/Es + 0,002 < 0,015.')
 const bars=Array.from({length:n},(_,i)=>P/2*Math.cos(2*Math.PI*i/n))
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
 // q = bottom / top strain. Scale down if the most stretched bar governs.
 const lowest=Math.min(...bars)
 function state(q){
   const f=y=>1-(1-q)*(r-y)/D
   const top=Math.min(u-(u-.002)*Math.max(q,0),f(lowest)<0?(.015-p/E)/-f(lowest):Infinity)
   const concrete=y=>R*Math.max(0,Math.min(1,top*f(y)/.0015))
   let N=0,M=0
   for(const [y,da] of strips){
     const F=da*concrete(y)
     N+=F; M+=F*y
   }
   for(const y of bars){
     const e=p/E-top*f(y),e1=.9*S/E
     const stress=e<=e1?E*e:S*Math.min(1.1,.9+.1*(e-e1)/(.002+.1*S/E))
     const F=a*(stress+concrete(y))
     N-=F; M-=F*y
   }
   return {N:N/1000,M:Math.abs(M)/1e6,top,bottom:q*top}
 }
 const max=state(1).N
 if(!(max>0)||state(-100).N>=0)throw Error('Không tìm được miền chịu nén.')
 function at(N){
   if(!(N>=0&&N<=max))return null
   if(N===max)return state(1)
   let l=-100,b=1
   for(let i=0;i<45;i++){
     const q=(l+b)/2
     if(state(q).N<N)l=q
     else b=q
   }
   return state((l+b)/2)
 }
 return {max,at,Ac,Ap:n*a,u,bars}
}


export const VN_DEFAULTS = { B: 60, Rb: 33, Rs: 1100, Es: 200000, sp: 850, NEd: 1000, MEd: 80 };

export function calculate5574(input) {
  const g = geometry({ ...VN_DEFAULTS, ...input });
  if (g.errors.length) return g;
  const { B, Rb, Rs, Es, sp, NEd, MEd } = g.p;
  if (![B, Rb, Rs, Es, sp, NEd, MEd].every(Number.isFinite))
    return { ...g, errors: ["Nhập đầy đủ thông số vật liệu và nội lực. Khi đổi cấp B cần nhập lại Rb."] };
  if (NEd < 0 || MEd < 0)
    return { ...g, errors: ["N nén và trị tuyệt đối mô men phải không âm."] };
  let model;
  try {
    model = section({ D:g.Do, t:g.t, P:g.Dp, n:g.N1, d:g.dpc, B, R:Rb, S:Rs, E:Es, p:sp });
  } catch (e) {
    return { ...g, errors: [e.message] };
  }
  const { Ac, Ap, u, max, at } = model;
  const points = Array.from({ length:101 }, (_,i) => {
    const N = max * (i/100);
    const pt = at(N);
    return { ...pt, N, M:i === 100 ? 0 : pt.M };
  });
  const limit = NEd === max ? points[100] : at(NEd);
  return { ...g, Ac, Ap, u, max, limit, ok: !!limit && MEd <= limit.M,
    mn: { points, demand:{ N:NEd, M:MEd } } };
}
