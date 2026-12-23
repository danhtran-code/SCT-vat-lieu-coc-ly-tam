// MPa, mm, kN, kNm. One concentric pretensioned group in heavy concrete.
import {loadRows,loadDefaults} from "./loads.js";
import {passiveFy} from "./materials.js";
const modulus={40:36000,45:37000,50:38000,55:39000,60:39500,70:41000,80:42000,90:42500,100:43000};
// Bảng 7, bê tông nặng: Rb theo cấp B, để nội suy Rb ứng với cường độ khi truyền lực Rbp (9.2.3.2).
const RB7=[[15,8.5],[20,11.5],[25,14.5],[30,17],[35,19.5],[40,22],[45,25],[50,27.5],[55,30],[60,33],[70,37],[80,41],[90,44],[100,47.5]];
export function rbAt(B){
  if(!(B>=15&&B<=100))return null;
  const i=RB7.findIndex(([b])=>b>=B);
  if(RB7[i][0]===B)return RB7[i][1];
  const [b0,r0]=RB7[i-1],[b1,r1]=RB7[i];
  return r0+(r1-r0)*(B-b0)/(b1-b0);
}
export const checkDefaults={
  Rbp:null,transfer:0.7,EbUser:null,jack:null,relax:null,temp:null,bed:null,slip:null,spanPC:null,creep:null,heat:0,rcLoss:null,
  ...loadDefaults,wS:null,wD:null,bond:0.5,
  bw:null,hwork:null,sw:null,Asw:null,Rsw:null,fcQ:null,mqd:null,qjBasis:"vn",shearMethod:"general",shearSec:"JP"
};
const valid=x=>Number.isFinite(x)&&x>=0;
const requireData=(ok,msg)=>{if(!ok)throw Error(msg)};

export function prestress(g,args){
  const p=g.p,{Es,B,jack,relax,temp,bed,slip,spanPC,creep,heat,rcLoss}=p;
  const Ap=args.n*(args.pcArea??Math.PI*args.d**2/4);
  const As=args.ns?args.ns*Math.PI*args.ds**2/4:0;
  // Eb theo Bảng 10; cho phép nhập Eb thí nghiệm theo hồ sơ (ví dụ bê tông chưng áp).
  requireData(p.EbUser==null||(p.EbUser>=10000&&p.EbUser<=60000),'Kiểm tra Eb theo hồ sơ (10 000 – 60 000 MPa).');
  const A=Math.PI*g.t*(g.Do-g.t),Eb=p.EbUser??modulus[B],alpha=Es/Eb;
  const Ared=A-Ap-As+alpha*Ap+200000/Eb*As;
  let sp=p.sp,rc=As?(rcLoss??0):0,loss=null;
  requireData(jack!=null||valid(rc),'Kiểm tra ứng suất nén ban đầu trong thép thường.');
  if(jack!=null){
    const steel=g.materials.steel;
    // Mechanical tensioning (207), (209). A JIS bar needs documented data.
    const relaxation=relax??(steel?.family==='bar'?Math.max(0,.1*jack-20):
      steel?.family==='wire'?Math.max(0,(.22*jack/steel.Rsn-.1)*jack):null);
    requireData([jack,relaxation,temp,bed,slip,creep].every(valid)&&spanPC>0&&[0,1].includes(heat),
      'Tính hao tổn cần đủ dữ liệu căng trên bệ, kể cả các thành phần bằng 0.');
    requireData(steel && jack>0 && jack<=steel.Rsn*(steel.family==='wire'?0.8:0.9),
      'Kiểm tra giới hạn căng theo 9.1.1. Chế độ này cần vật liệu có Rs,n.');
    requireData((p.Rbp==null||p.Rbp>0)&&[.7,.9].includes(p.transfer),'Kiểm tra Rbp và hệ số truyền lực.');
    const first=[relaxation,1.25*temp,bed,slip*Es/spanPC];
    const l1=first.reduce((a,b)=>a+b,0);
    requireData(jack>l1,'Hao tổn trước truyền lực vượt ứng suất căng.');
    const bp=(jack-l1)*Ap/Ared, factor=heat?0.85:1;
    const shrink=(B===40?0.00025:0.0003)*Es*factor;
    const flow=factor*0.8*alpha*creep*bp/(1+alpha*Ap/A*(1+0.8*creep));
    const total=Math.max(100,l1+shrink+flow);
    sp=jack-total;
    rc=As?shrink+flow:0;
    // 9.2.3: giai đoạn nén trước, lực trong thép theo (224) với hao tổn thứ nhất và γsp = 1,1.
    // Truyền lực đúng tâm, toàn bộ thép PC ở vùng nén: Np = (σ'sp − 330)·Ap ≤ Rb(Rbp)·Ac + min(Rsc; 330)·As.
    const RbP=p.Rbp==null?null:rbAt(p.Rbp);
    const Np=(1.1*(jack-l1)-330)*Ap/1000;
    const Nup=RbP==null?null:(RbP*(A-Ap-As)+Math.min(330,passiveFy(p.grade))*As)/1000;
    loss={first,l1,bp,shrink,flow,total,Np,Nup,RbP};
  }
  const P=sp*Ap-rc*As;
  requireData(sp>0&&P>0&&Number.isFinite(P),'Kiểm tra ứng suất hữu hiệu và lực nén trước.');
  return {sp,P,rc,Ared,Eb,EbUser:p.EbUser!=null,loss,missingRC:!!As&&!loss&&rcLoss==null};
}

export function phiN(x){
  return x<0||x>1?null:x<=.25?1+x:x<=.75?1.25:5*(1-x);
}
// Tiết diện chữ nhật quy đổi của vành khăn khi tính cắt.
// "JP" (mặc định) theo JP S-601-05 mục (4)(d),(e): Qu = 0.80·be·j·{…}, be = α·A/D, α = 1.19 − 1.24·t/D,
//   A = π·t·(D − t), d = D − t/2, j = 7/8·d. Giữ cả hệ số 0.80 và cánh tay đòn j: b = 0.80·be, h0 = j.
// "2t": bề rộng sườn thực của vành khăn b = 2t; h0 từ mép nén đến trọng tâm nửa vòng thép chịu kéo,
//   h0 = D/2 + Dp/π. Cả hai là giả thiết vì TCVN 5574 không quy định tiết diện vành khăn.
export function shearSection(Do,t,mode="JP",Dp=Do-t){
  const A=Math.PI*t*(Do-t), alpha=1.19-1.24*t/Do, be=alpha*A/Do, d=Do-t/2, j=7/8*d;
  return mode==="2t"?{A,alpha,be,d,j,b:2*t,h:Do/2+Dp/Math.PI,mode}:{A,alpha,be,d,j,b:.8*be,h:j,mode:"JP"};
}
// 8.1.3. Mặc định theo tiết diện nghiêng (89)–(92), (96), (97), (98): Q ≤ Qb + Qsw với chiều dài hình chiếu
// C nguy hiểm nhất. Qb = φn·1,5·Rbt·b·h0²/C trong [0,5; 2,5]·φn·Rbt·b·h0 (90), 8.1.3.3.2.
// Qsw = 0,75·qsw·C0 (91), trong đó C0 = C nhưng trong [h0; 2h0] ("C trong công thức (91)").
// Q không đổi dọc cọc nên C xét tới 3h0, nơi Qb đạt cận dưới 0,5·φn·Rbt·b·h0; C > 3h0 không cho giá trị nhỏ hơn.
// Không đạt (96): Qb theo (97) = φn·4φb2·h0²·qsw/C với cùng giới hạn như (90).
// Tùy chọn "simple": điều kiện đơn giản (93)–(95). Cả hai bị chặn bởi dải nghiêng (88).
// Đai chỉ được kể khi bước đai thỏa 10.3.4.3: sw ≤ 0,5h0 và ≤ 300 mm (250 mm với B70–B100).
// Ô b, h0 để trống thì lấy theo shearSection; người dùng có thể nhập đè.
function shear(g,model,factor){
  const {Asw,Rsw,sw,gammaB,B}=g.p;
  const simple=g.p.shearMethod==="simple";
  const auto=shearSection(g.Do,g.t,g.p.shearSec,g.Dp);
  const b=g.p.bw??auto.b, h=g.p.hwork??auto.h;
  const src={b:g.p.bw==null?auto.mode:"user",h:g.p.hwork==null?auto.mode:"user"};
  requireData(b>0&&b<=g.Do&&h>0&&h<g.Do,'Kiểm tra b và h₀ quy đổi cho lực cắt.');
  const R=g.p.Rb*factor,T=g.materials.mix.Rbt*gammaB*factor;
  const given=Asw>0&&Rsw>0&&sw>0;
  const swMax=Math.min(.5*h,B>=70?250:300), detailOk=!given||sw<=swMax+1e-9;
  const q=given&&detailOk?Asw*Rsw/sw:0;
  const use=q>=.25*T*b;
  const Cs=Array.from({length:81},(_,i)=>h*(1+i/40));
  const at=N=>{
    const values=[.9,1.1].map(k=>{
      // 8.1.3.3.2: use net stress, with compression positive.
      const sigma=(1000*N+k*g.pre.P)/g.pre.Ared;
      const phi=sigma>=0?phiN(sigma/R):sigma>=-T-1e-10?1+sigma/(2*T):null;
      if(phi==null)return null;
      const strip=.3*phi*R*b*h/1000;
      // (98): Q ≤ Rbt·b·h0²/sw, nếu không thì bỏ đai.
      const spacing=q>0?T*b*h*h/sw/1000:0;
      let best;
      if(simple){
        const concrete=.5*phi*T*b*h/1000, steel=use?q*h/1000:0;
        best={concrete,steel,C:null,capacity:Math.max(concrete,Math.min(concrete+steel,spacing))};
      }else{
        const lim=v=>Math.min(2.5*phi*T*b*h,Math.max(.5*phi*T*b*h,v));
        const opt=q>0?Math.sqrt((use?1.5*phi*T*b:6*phi*q)/(.75*q))*h:2*h;
        for(const C of [...Cs,Math.min(2*h,Math.max(h,opt))]){
          const plain=lim(1.5*phi*T*b*h*h/C)/1000;
          // (96) thỏa: Qb theo (90); không thỏa: cho phép Qb theo (97) kèm Qsw, giới hạn như (90).
          const Qb=q>0?(use?plain:lim(6*phi*h*h*q/C)/1000):plain, Qsw=q>0?.75*q*Math.min(C,2*h)/1000:0;
          const withSteel=q>0?Math.min(Qb+Qsw,spacing):0;
          const v=withSteel>plain?{concrete:Qb,steel:Qsw,capacity:withSteel}:{concrete:plain,steel:0,capacity:plain};
          if(!best||v.capacity<best.capacity)best={...v,C};
        }
      }
      return {N,...best,capacity:Math.min(strip,best.capacity),strip,spacing,phi,k};
    });
    if(values.includes(null))return null;
    return values.sort((a,b)=>a.capacity-b.capacity)[0];
  };
  const max=Math.min(model.max,(R*g.pre.Ared-1.1*g.pre.P)/1000);
  if(max<=0)return null;
  const min=Math.max(model.min,(-T*g.pre.Ared-.9*g.pre.P)/1000);
  const points=[...Array.from({length:40},(_,i)=>at(min*((40-i)/40))),
    ...Array.from({length:101},(_,i)=>at(max*(i/100)))].filter(Boolean);
  // 8.1.3.3.2 chỉ cho φn tới σt = Rbt: đóng đường cong bằng đoạn thẳng đứng xuống Q = 0 tại giới hạn này.
  if(points.length)points.unshift({...points[0],capacity:0,strip:0,concrete:0,steel:0,spacing:0,phi:0,closing:true});
  return {at,points,q,use,b,h,src,auto,simple,swMax,detailOk,given};
}

// Đường cong Qu theo JP S-601-05 (4.5), giống macro Get_NQ_PRC của file MNQ-PRC (Japan Pile):
// Qu = 0,80·be·j·{0,115·ku·kp·(Fc + 17,7)/(M/Qd + 0,115) + 0,657·pw·wσy + 0,102·(σe + N/(be·j))}
// 0,657·pw·wσy ≤ 4,87 (pw·wσy > 7,4); 0,102·(σe + σo') = 2,79 khi σe + σo' > 27,4 MPa.
// Miền N lấy theo hai đầu đường M–N cực hạn ngắn hạn. Đơn vị mm, MPa, kN.
// qjBasis "vn" (mặc định): công thức Nhật, thông số TCVN 5574 ở TTGH I: Fc = Rb (6.1.2.3, đã nhân γb),
// wσy = Rsw đã nhập (không có đai thì bỏ số hạng đai như (93)), σe = 0,9·P/Ared (γsp = 0,9, 9.2.1.6).
// qjBasis "jp": như file Nhật: Fc = σcu tab 7888 (≤ 85), thiếu đai lấy pw·wσy nhỏ nhất (4.2), σe = P/Ared.
export const KU={300:.82,350:.76,400:.73};
export function quJIS(g,model){
  const p=g.p,{be,j}=shearSection(g.Do,g.t);
  const vn=p.qjBasis!=="jp";
  const fcu=Number.isFinite(p.fcu)&&p.fcu>0?p.fcu:80;
  const Fc=p.fcQ??(vn?p.Rb:Math.min(fcu,85)), mqd=p.mqd??1;
  requireData(Fc>0&&Fc<=85&&mqd>0,'Kiểm tra Fc (≤ 85 MPa) và M/Qd cho Qu JIS.');
  const ku=KU[g.Do]??.72;
  const as=model.Ap+(model.As||0), pg=as/(be*j), kp=.82*(100*pg/4)**.23;
  // pw·wσy: theo đai đã nhập, nếu không thì giá trị lý thuyết nhỏ nhất (4.2) của cọc "tiêu chuẩn".
  const dp=g.Do<=600?10.38:g.Do<=1000?11.53:13.10;
  const pwMin=1.225*(g.Dp+dp)/be;
  const {Asw,Rsw,sw}=p, given=Asw>0&&Rsw>0&&sw>0;
  const pw=given?Asw*Rsw/(be*sw):vn?0:pwMin;
  const steel=pw>7.4?4.87:.657*pw;
  const gsp=vn?.9:1, se=gsp*g.pre.P/g.pre.Ared;
  const concrete=.115*ku*kp*(Fc+17.7)/(mqd+.115);
  const k=.8*be*j/1000;
  const at=N=>{
    const s=se+1000*N/(be*j), axial=s>27.4?2.79:.102*s;
    return {N,capacity:Math.max(0,k*(concrete+steel+axial)),axial,s};
  };
  const Nmid=(27.4-se)*be*j/1000;
  const min=model.min,max=model.max;
  const top=Math.min(Math.max(Nmid,0),max);
  const Ns=[...Array.from({length:20},(_,i)=>min*(20-i)/20),
    ...Array.from({length:31},(_,i)=>top*i/30),...(top<max?[max]:[])];
  const points=Ns.map(at);
  // Đóng hai đầu xuống Q = 0 như đường M–N.
  points.unshift({N:min,capacity:0,closing:true});
  points.push({N:max,capacity:0,closing:true});
  return {at,points,be,j,ku,kp,pg,Fc,mqd,pw,pwMin,given,steel,se,concrete,k,Nmid,dp,vn,gsp};
}

function service(g,model){
  const D=g.Do,r=D/2,ri=g.Di/2,{Rbn,Rbtn}=g.materials.mix;
  const {sp,rc,Eb,P}=g.pre;
  const bars=model.bars.map(y=>({y,a:model.Ap/g.N1,E:g.p.Es,d:g.dpc,initial:-sp,
    fy:g.materials.steel?.Rsn,bond:g.p.bond}));
  for(const {y} of model.passive)bars.push({y,a:model.As/g.p.ns,E:200000,d:g.p.ds,initial:rc,fy:g.p.grade,bond:.5});
  const cap=(R,y)=>{
    y=Math.max(-R,Math.min(R,y));
    return y*Math.sqrt(Math.max(0,R*R-y*y))+R*R*Math.asin(y/R);
  };
  const area=y=>cap(r,y)-cap(ri,y);
  const strips=Array.from({length:600},(_,i)=>{
    const y=D*i/600-r;
    return [y+D/1200,area(y+D/600)-area(y)];
  });
  function stress(e,R,e0){
    const e1=.6*R/Eb;
    return e<=e1?Eb*e:R*Math.min(1,.6+.4*(e-e1)/(e0-e1));
  }
  // (87) when both edges are in tension: vary the strain ratio from 1 to 0.
  // For opposite signs, parameter t is the actual top strain.
  function point(t){
    const bottom=t<0?-.00015-.00005*t:-.00015;
    const top=t<0?-t*bottom:t;
    const strain=y=>bottom+(top-bottom)*(r+y)/D;
    const concrete=e=>e<0?-stress(-e,Rbtn,.0001):stress(e,Rbn,.002);
    let N=0,M=0;
    for(const [y,a] of strips){
      const F=a*concrete(strain(y)); N+=F; M+=F*y;
    }
    for(const {y,a,E,initial,fy} of bars){
      const e=strain(y),sigma=E*e+initial;
      const F=a*((fy?Math.max(-fy,Math.min(fy,sigma)):sigma)-concrete(e));
      N+=F; M+=F*y;
    }
    return {N:N/1000,M:t===-1?0:Math.abs(M)/1e6,top,bottom};
  }
  const first=point(-1),last=point(model.u);
  if(last.N<=0||point(0).N>0)return null;
  function at(N){
    if(N>last.N||N<first.N)return null;
    if(N===first.N)return first;
    let l=N<point(0).N?-1:0,h=l<0?0:model.u;
    for(let i=0;i<42;i++){
      const m=(l+h)/2;
      if(point(m).N<N)l=m;else h=m;
    }
    return {...point(h),N};
  }
  const start=at(0).top;
  const points=Array.from({length:101},(_,i)=>point(start+(model.u-start)*i/100));
  points[0].N=0;
  const tension=Array.from({length:40},(_,i)=>at(first.N*((40-i)/40)));
  points.unshift(...tension);
  // Cracked transformed section. Force equilibrium fixes the zero strain
  // ordinate. Compression only in concrete. (168), (169), (172), (245).
  // Precompute the stiffness moments of all compression strips above z.
  const sums=Array.from({length:strips.length+1},()=>[0,0,0]);
  for(let i=strips.length-1;i>=0;i--){
    const [y,a]=strips[i], [A,S,I]=sums[i+1];
    sums[i]=[A+a,S+a*y,I+a*y*y];
  }
  const EA=bars.reduce((v,b)=>v+b.E*b.a,0);
  const EI=bars.reduce((v,b)=>v+b.E*b.a*b.y*b.y,0);
  function cracked(N,M){
    const force=N*1000+P,moment=M*1e6,EbRed=Rbn/.0015;
    // The cracked concrete has no compressive zone for a sufficiently small
    // eccentricity in tension. Solve the two steel-only equilibrium equations.
    if(force<0 && force/EA+r*moment/EI<=0) return {e:force/EA,k:moment/EI};
    function sum(z){
      const [A,S,I]=sums[Math.min(600,Math.floor((z+r)*600/D+.5))];
      let f=(S-z*A)*EbRed,m=(I-z*S)*EbRed;
      for(const {a,y,E} of bars){
        const v=a*(y-z)*(E-(y>z?EbRed:0));f+=v;m+=v*y;
      }
      return {f,m};
    }
    let lo=-r,hi=r;
    for(let i=0;i<50;i++){
      const z=(lo+hi)/2,{f,m}=sum(z);
      if(m*force<f*moment)lo=z;else hi=z;
    }
    const z=(lo+hi)/2,{f,m}=sum(z);
    if(!(m>0 && moment>0))return null;
    const k=moment/m;
    if(Math.abs(k*f-force)>1e-5*Math.max(1,Math.abs(force)))return null;
    return {e:-k*z,k};
  }
  function check(N,M){
    if(N==null)return null;
    const cr=at(N);
    if(!cr) {
      if(N>=first.N)return null;
      // Axial tension alone has already passed the cracking envelope.
      return {limit:null,cracked:true,w:width(cracked(N,M),null,first,N)};
    }
    if(M<=cr.M)return {limit:cr.M,cracked:false,w:0};
    const s=cracked(N,M),onset=cracked(N,cr.M);
    return {limit:cr.M,cracked:true,w:width(s,onset,cr,N)};
  }
  function width(s,onset,cr,N){
    if(!s||(!onset&&cr.N>=0))return null;
    const all=bars.filter(b=>s.e+s.k*b.y<0);
    if(!all.length)return null;
    // 8.2.2.3.3: Abt theo chiều cao vùng kéo xt, trong khoảng [2a; 0,5h].
    // As lấy các thanh nằm trong Abt để tỷ số Abt/As nhất quán khi giới hạn 0,5h có hiệu lực.
    // a: từ hợp lực của thép chịu kéo đến mép kéo (trọng số theo lực từng thanh).
    const force=b=>-b.a*b.E*(s.e+s.k*b.y), sum=all.reduce((v,b)=>v+force(b),0);
    const a=r+all.reduce((v,b)=>v+force(b)*b.y,0)/sum;
    const xt=cr.top<=0?D:-D*cr.bottom/(cr.top-cr.bottom);
    const h=Math.min(r,Math.max(xt,2*a));
    // Thanh nằm đúng trên biên Abt (ví dụ y = 0 khi h = 0,5D) chỉ kể nửa diện tích, để kết quả
    // kéo đúng tâm không phụ thuộc góc xoay vòng thép.
    const share=b=>Math.abs(b.y-(h-r))<=1e-6?.5:b.y<h-r?1:0;
    const tension=all.filter(b=>share(b)>0);
    const As=tension.reduce((v,b)=>v+share(b)*b.a,0);
    if(!As)return null;
    const Abt=area(h-r)-area(-r);
    // 8.2.2.3.2: φ3 = 1,2 khi kéo; P là ngoại lực nên xét lực dọc tổng N + P.
    const phi3=N*1000+P<0?1.2:1;
    let w=0;
    for(const bar of tension){
      const {d,E,y,fy,bond}=bar;
      const sigma=-(s.e+s.k*y)*E;
      if(!fy||sigma+Math.max(0,-bar.initial)>fy||d>40)return null;
      const sig0=onset?Math.max(0,-(onset.e+onset.k*y)*E):0;

      const L=Math.max(100,10*d,Math.min(400,40*d,.5*Abt*d/As));
      const psi=Math.max(0,1-.8*sig0/sigma);
      w=Math.max(w,phi3*bond*psi*sigma/E*L);
    }
    return w;
  }

  // Invert the width check at fixed N and a fixed sustained load case.
  // Stop the locus when the steel stress limit is reached first.
  function locus(target){
    if(target==null||target<0)return [];
    if(target===0)return points;
    function branch(samples) {
      const out=[];
      for(const cr of samples){
        const N=cr.N,onset=cracked(N,cr.M);
        if(!onset)break;
        let lo=cr.M,hi=Math.max(cr.M*4,points[tension.length].M);
        const trial=m=>width(cracked(N,m),onset,cr,N);
        const end=trial(hi);
        if(end!=null&&end<target)break;
        for(let i=0;i<22;i++){
          const m=(lo+hi)/2,v=trial(m);
          if(v==null||v>=target)hi=m;else lo=m;
        }
        const v=trial(hi);
        if(v==null||v<target)break;
        out.push({N,M:lo});
      }
      return out;
    }
    const pos=branch(points.slice(tension.length));
    const neg=branch([...tension].reverse()).reverse();
    return [...neg,...pos];
  }
  return {points,check,locus};
}

export function checks(g,short,long){
  const p=g.p;
  requireData([p.wS,p.wD,p.sw,p.Asw,p.Rsw].every(v=>v==null||valid(v))&&[.5,.8].includes(p.bond),'Kiểm tra dữ liệu nứt và cắt.');
  const loads=loadRows(p);
  const svc=service(g,short),qs=shear(g,short,1),ql=shear(g,long,.9),qj=quJIS(g,short);
  // Concentric checks (52) and (165). For a prestressed member P acts as an
  // external force (9.3.1.4), so cracking tension is Rbt,ser·Ared + P.
  const Nut=(short.Ap*p.Rs+short.As*short.fy)/1000;
  const Ncrc=(g.pre.Ared*g.materials.mix.Rbtn+g.pre.P)/1000;
  const strength=[];
  for(const [id,model,q] of [["IS",short,qs],["IL",long,ql]]){
    loads[id].forEach((row,index)=>{
      const {NEd: N, MEd: M, QS: Q}=id==="IS"?row:{NEd:row.NL,MEd:row.ML,QS:row.QL};
      if(!N&&!M&&!Q)return;
      const limit=model.at(N);
      const shearLimit=q && N>=q.points[0]?.N && N<=q.points.at(-1)?.N ? q.at(N) : null;
      strength.push({overAxial:M===0 && -N>Nut,id,code:id+(index+1),N,M,Q,limit,min:model.min,max:model.max,shearLimit});
    });
  }
  const serviceCases=[];
  function serviceCheck(N,M) {
    const result=svc?.check(N,M);
    // If the two criteria disagree, do not propagate a zero width into
    // another load combination as if both checks had passed.
    if(result && M===0 && -N>Ncrc && !result.cracked)
      return {...result,w:null,review:true};
    return result;
  }
  const curves=new Map();
  function shortCurve(sust){
    const target=p.wS===0?0:p.wS==null||sust?.w==null?null:p.wS-.4*sust.w;
    if(target==null||target<0||!svc)return null;
    if(!curves.has(target))curves.set(target,svc.locus(target));
    return curves.get(target);
  }
  loads.II.forEach(({NS,MS,ND,MD},index)=>{
    const total=!!(NS||MS), sustained=!!(ND||MD);
    if(!total&&!sustained)return;
    const full=total?serviceCheck(NS,MS):null;
    const sust=sustained?serviceCheck(ND,MD):{w:0};
    const wd=sust?.w==null?null:1.4*sust.w;
    const ws=full?.w==null||wd==null?null:wd+full.w-sust.w;
    serviceCases.push({code:"II"+(index+1),NS,MS,ND,MD,total,sustained,full,sust,wd,ws,
      curve:total?shortCurve(sust):null});
  });
  const first=serviceCases[0];
  return {cr:svc?.points,qs,ql,qj,strength,serviceCases,Nut,Ncrc,
    widthLong:svc?.locus(p.wD==null?null:p.wD/1.4),
    widthShort:serviceCases.some(c=>c.total)?first?.curve:shortCurve({w:0}),
    full:first?.full,sust:first?.sust,wd:first?.wd,ws:first?.ws};
}
