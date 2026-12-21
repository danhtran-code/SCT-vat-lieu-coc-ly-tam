// MPa, mm, kN, kNm. One concentric pretensioned group in heavy concrete.
import {loadRows,loadDefaults} from "./loads.js";
const modulus={40:36000,45:37000,50:38000,55:39000,60:39500,70:41000,80:42000,90:42500,100:43000};
export const checkDefaults={
  Rbp:null,transfer:0.7,jack:null,relax:null,temp:null,bed:null,slip:null,spanPC:null,creep:null,heat:0,rcLoss:null,
  ...loadDefaults,wS:null,wD:null,bond:0.5,
  bw:null,hwork:null,sw:null,Asw:null,Rsw:null
};
const valid=x=>Number.isFinite(x)&&x>=0;
const requireData=(ok,msg)=>{if(!ok)throw Error(msg)};

export function prestress(g,args){
  const p=g.p,{Es,B,jack,relax,temp,bed,slip,spanPC,creep,heat,rcLoss}=p;
  const Ap=args.n*(args.pcArea??Math.PI*args.d**2/4);
  const As=args.ns?args.ns*Math.PI*args.ds**2/4:0;
  const A=Math.PI*g.t*(g.Do-g.t),Eb=modulus[B],alpha=Es/Eb;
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
    loss={first,l1,bp,shrink,flow,total};
  }
  const P=sp*Ap-rc*As;
  requireData(sp>0&&P>0&&Number.isFinite(P),'Kiểm tra ứng suất hữu hiệu và lực nén trước.');
  return {sp,P,rc,Ared,Eb,loss,missingRC:!!As&&!loss&&rcLoss==null};
}

export function phiN(x){
  return x<0||x>1?null:x<=.25?1+x:x<=.75?1.25:5*(1-x);
}
// 8.1.3.2, 8.1.3.3, simplified check (93) away from supports.
// b and h0 must be supplied for the effective section, not inferred from D.
function shear(g,model,factor){
  const {bw:b,hwork:h,Asw,Rsw,sw,gammaB}=g.p;
  if(b==null&&h==null)return null;
  requireData(b>0&&b<=g.Do&&h>0&&h<g.Do,'Kiểm tra b và h₀ quy đổi cho lực cắt.');
  const R=g.p.Rb*factor,T=g.materials.mix.Rbt*gammaB*factor;
  const q=Asw>0&&Rsw>0&&sw>0?Asw*Rsw/sw:0;
  const use=q>=.25*T*b;
  const at=N=>{
    const values=[.9,1.1].map(k=>{
      const phi=phiN((1000*N+k*g.pre.P)/(g.pre.Ared*R));
      if(phi==null)return null;
      const strip=.3*phi*R*b*h/1000,concrete=.5*phi*T*b*h/1000;
      const steel=use?q*h/1000:0;
      const spacing=use?T*b*h*h/sw/1000:0;
      const capacity=Math.min(strip,Math.max(concrete,Math.min(concrete+steel,spacing)));
      return {N,capacity,strip,concrete,steel,spacing,phi,k};
    });
    if(values.includes(null))return null;
    return values.sort((a,b)=>a.capacity-b.capacity)[0];
  };
  const max=Math.min(model.max,(R*g.pre.Ared-1.1*g.pre.P)/1000);
  if(max<=0)return null;
  const points=Array.from({length:101},(_,i)=>at(max*(i/100))).filter(Boolean);
  return {at,points,q,use};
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
  // 9.3.2.2.5. Strain at tensile edge fixed at 0.15 per mille.
  function point(top){
    const strain=y=>-.00015+(top+.00015)*(r+y)/D;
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
    return {N:N/1000,M:M/1e6,top};
  }
  const last=point(model.u);
  if(last.N<=0||point(0).N>0)return null;
  function at(N){
    if(N>last.N)return null;
    let l=0,h=model.u;
    for(let i=0;i<42;i++){
      const m=(l+h)/2;
      if(point(m).N<N)l=m;else h=m;
    }
    return {...point(h),N};
  }
  const start=at(0).top;
  const points=Array.from({length:101},(_,i)=>point(start+(model.u-start)*i/100));
  points[0].N=0;
  // Cracked transformed section. Force equilibrium fixes the zero strain
  // ordinate. Compression only in concrete. (168), (169), (172), (245).
  // Precompute the stiffness moments of all compression strips above z.
  const sums=Array.from({length:strips.length+1},()=>[0,0,0]);
  for(let i=strips.length-1;i>=0;i--){
    const [y,a]=strips[i], [A,S,I]=sums[i+1];
    sums[i]=[A+a,S+a*y,I+a*y*y];
  }
  function cracked(N,M){
    const force=N*1000+P,moment=M*1e6,EbRed=Rbn/.0015;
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
    if(f<=0||Math.abs(m*force/f-moment)>moment*1e-5)return null;
    return {z,k:force/f};
  }
  function check(N,M){
    if(N==null)return null;
    const cr=at(N);
    if(!cr)return null;
    if(M<=cr.M)return {limit:cr.M,w:0};
    const s=cracked(N,M),onset=cracked(N,cr.M);
    return {limit:cr.M,w:width(s,onset,cr)};
  }
  function width(s,onset,cr){
    if(!s||!onset)return null;
    const tension=bars.filter(b=>b.y<s.z);
    const As=tension.reduce((a,b)=>a+b.a,0);
    if(!As)return null;
    const xt=D*.00015/(cr.top+.00015);
    const h=Math.min(r,Math.max(xt,2*(r+Math.min(...tension.map(b=>b.y)))));
    const Abt=area(h-r)-area(-r);
    let w=0;
    for(const bar of tension){
      const {d,E,y,fy,bond}=bar;
      const sigma=(s.z-y)*s.k*E;
      if(!fy||sigma>fy||d>40)return null;
      const sig0=Math.max(0,(onset.z-y)*onset.k*E);

      const L=Math.max(100,10*d,Math.min(400,40*d,.5*Abt*d/As));
      const psi=Math.max(0,1-.8*sig0/sigma);
      w=Math.max(w,bond*psi*sigma/E*L);
    }
    return w;
  }

  // Invert the width check at fixed N and a fixed sustained load case.
  // Stop the locus when the steel stress limit is reached first.
  function locus(target){
    if(target==null||target<0)return [];
    if(target===0)return points;
    const out=[];
    for(const cr of points){
      const N=cr.N,onset=cracked(N,cr.M);
      if(!onset)break;
      let lo=cr.M,hi=cr.M*4;
      const trial=m=>width(cracked(N,m),onset,cr);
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
  return {points,check,locus};
}

export function checks(g,short,long){
  const p=g.p;
  requireData([p.wS,p.wD,p.sw,p.Asw,p.Rsw].every(v=>v==null||valid(v))&&[.5,.8].includes(p.bond),'Kiểm tra dữ liệu nứt và cắt.');
  const loads=loadRows(p);
  const svc=service(g,short),qs=shear(g,short,1),ql=shear(g,long,.9);
  const strength=[];
  for(const [id,model,q] of [["IS",short,qs],["IL",long,ql]]){
    loads[id].forEach((row,index)=>{
      const {NEd: N, MEd: M, QS: Q}=id==="IS"?row:{NEd:row.NL,MEd:row.ML,QS:row.QL};
      if(!N&&!M&&!Q)return;
      const limit=model.at(N);
      const shearLimit=q && N<=q.points.at(-1)?.N ? q.at(N) : null;
      strength.push({id,code:id+(index+1),N,M,Q,limit,max:model.max,shearLimit});
    });
  }
  const serviceCases=[];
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
    const full=total?svc?.check(NS,MS):null;
    const sust=sustained?svc?.check(ND,MD):{w:0};
    const wd=sust?.w==null?null:1.4*sust.w;
    const ws=full?.w==null||wd==null?null:wd+full.w-sust.w;
    serviceCases.push({code:"II"+(index+1),NS,MS,ND,MD,total,sustained,full,sust,wd,ws,
      curve:total?shortCurve(sust):null});
  });
  const first=serviceCases[0];
  return {cr:svc?.points,qs,ql,strength,serviceCases,
    widthLong:svc?.locus(p.wD==null?null:p.wD/1.4),
    widthShort:serviceCases.some(c=>c.total)?first?.curve:shortCurve({w:0}),
    full:first?.full,sust:first?.sust,wd:first?.wd,ws:first?.ws};
}
