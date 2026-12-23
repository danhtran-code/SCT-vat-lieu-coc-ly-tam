import {fmt} from "./fmt.js";
import {interaction} from "./figures.js";

export function results(r,tr){
  const {p,extra:e,pre}=r;
  const series=[],rows=[],notes=[];
  const short=tr("ngắn hạn","short term"),long=tr("dài hạn","long term");
  const add=(id,label,points,color,demands=[])=>series.push({id,label,points,color,demands,signLabel:tr("N < 0 kéo   /   N > 0 nén","N < 0 tension   /   N > 0 compression")});
  const ultimate=id=>e.strength.filter(c=>c.id===id);
  const service=total=>e.serviceCases.filter(c=>total?c.total:c.sustained)
    .map(c=>({code:c.code,N:total?c.NS:c.ND,M:total?c.MS:c.MD}));
  add("I-S","TTGH I · "+short,r.mn.points,"#075586",ultimate("IS"));
  add("I-L","TTGH I · "+long,r.longPoints,"#b45119",ultimate("IL"));
  if(e.cr){
    add("II-S",tr("Hình thành nứt · ","Cracking · ")+short,e.cr,"#188063",service(true));
    add("II-L",tr("Hình thành nứt · ","Cracking · ")+long,e.cr,"#754493",service(false));
  }
  const combinationRows=[];
  const pass=tr("Đạt","Pass"),fail=tr("Vượt","Exceeds"),missing=tr("Chưa đủ dữ liệu","Incomplete");
  for(const c of e.strength){
    const {code,N,M,Q,limit,max,shearLimit:v}=c;
    if(N<0 && M===0)row(code+" · Nu,t (52)","kN",-N,e.Nut);
    const moment=N<c.min?tr("Vượt kéo","Tension exceeded"):c.overAxial?tr("Vượt (52)","Exceeds (52)"):N>max?tr("Vượt N","N exceeded"):!limit?missing:M>limit.M?tr("Vượt M","M exceeded"):pass;
    const shear=!Q?"—":!v?tr("Thiếu b, h₀ hoặc ngoài miền","Missing b, h₀ or out of range")
      :Q>v.capacity?tr("Vượt Q","Q exceeded"):tr("Có điều kiện","Conditional");
    combinationRows.push([code,fmt(N),fmt(M),fmt(limit?.M),moment,fmt(Q),fmt(Q?v?.capacity:null),shear]);
    if(Q&&v){
      row(code+" · φn","—",v.phi,null,3);
      if(v.C!=null)row(code+" · C","mm",v.C,null,0);
      row(code+(v.C!=null?" · Qb (90)":" · Qb,1 (94)"),"kN",v.concrete);
      row(code+(v.C!=null?" · Qsw (91)":" · Qsw,1 (95)"),"kN",v.steel);
      row(code+" · (88)","kN",v.strip);
    }
    const j=Q&&c.id==="IS"&&e.qj&&N>=e.qj.points[0].N&&N<=e.qj.points.at(-1).N?e.qj.at(N):null;
    if(j)row(code+" · Qu JIS (4.5)","kN",Q,j.capacity);
  }
  const serviceRows=[];
  for(const c of e.serviceCases){
    for(const total of [true,false]){
      if(!(total?c.total:c.sustained))continue;
      const state=total?c.full:c.sust,M=total?c.MS:c.MD,N=total?c.NS:c.ND;
      const w=total?c.ws:c.wd,allow=total?p.wS:p.wD;
      const axialCrack=M===0 && -N>e.Ncrc;
      if(N<0 && M===0)row(c.code+(total?" S":" L")+" · Ncrc (165)","kN",-N,e.Ncrc,2,axialCrack?tr("Vượt (165)","Exceeds (165)"):tr("Chưa vượt","Within"));
      // N nén lớn hơn đầu nén của đường nứt: bê tông đạt εb2 trước khi nứt, không xác định được Mcrc ở TTGH II.
      const overN=!state && e.cr?.length && N>Math.max(...e.cr.map(q=>q.N));
      const crack=overN?tr("Nén vượt miền","Compression beyond"):!state?tr("Ngoài miền","Out of range"):state.review?tr("Vượt (165)","Exceeds (165)"):state.cracked?tr("Nứt","Cracked"):tr("Chưa nứt","Uncracked");
      const verdict=axialCrack&&!state?.cracked?(allow===0?fail:tr("Xem (165)","See (165)")):overN?tr("Xem TTGH I","See ULS"):!state?missing:allow===0?(state.cracked?fail:pass):allow==null?tr("Thiếu [a]","No [a]"):w==null?missing:w>allow?fail:pass;
      serviceRows.push([c.code+(total?" S":" L"),fmt(N),fmt(M),fmt(state?.limit),crack,fmt(w,4),fmt(allow,4),verdict]);
    }
    if(c.total){
      row(c.code+" · a1","mm",c.wd,null,4);
      row(c.code+" · a2","mm",c.full?.w,null,4);
      row(c.code+" · a3","mm",c.sust?.w,null,4);
    }
  }
  function row(label,unit,value,limit,dec=2,override=null){
    const result=override??(value==null||limit==null?"—":value<=limit?pass:fail);
    rows.push([label,unit,fmt(value,dec),fmt(limit,dec),result]);
  }
  const tables=[];
  function section(title,head,values){
    if(!values.length)return;
    tables.push({t:"h1",s:title},{t:"table",head,cols:[14,17,17,18,21,16,17,25],align:["c","r","r","r","c","r","r","c"],small:true,rows:values.map(cells=>({cells}))});
  }
  section(tr("TTGH I · Kéo, nén, uốn và cắt","ULS · Axial force, bending and shear"),
    [tr("Mã","ID"),"N (kN)","M (kN·m)","Mu (kN·m)","N–M","Q (kN)","Qu (kN)","N–Q"],combinationRows);
  section(tr("TTGH II · Nứt ngắn hạn (S) và dài hạn (L)","SLS · Short (S) and long-term (L) cracking"),
    [tr("Mã","ID"),"N (kN)","M (kN·m)","Mcrc (kN·m)",tr("Nứt","Crack"),"a (mm)","[a] (mm)",tr("Kết quả","Result")],serviceRows);
  notes.push(tr("Kết quả so sánh từng điều kiện theo dữ liệu đã nhập. Xác minh các giả thiết trước khi dùng cho thiết kế. ","Each comparison is conditional on the inputs. Verify assumptions before design use. ")+
    "Eb = "+pre.Eb+" MPa"+(pre.EbUser?tr(" (theo hồ sơ)"," (project data)"):tr(" (Bảng 10)"," (Table 10)"))+", Ared = "+fmt(pre.Ared)+" mm², Rb,L = "+fmt(.9*p.Rb)+" MPa.");
  notes.push(tr("N âm là kéo. TTGH I dùng mô hình biến dạng 9.2.4. TTGH II dùng (87) và 9.3.2.2.5. Lấy φ3 = 1,2 khi kéo. Nếu kéo dọc đã gây nứt, lấy ψs = 1. Cắt theo 8.1.3.3.2 chỉ xét đến ứng suất kéo trung bình Rbt. Kiểm tra riêng neo, đầu và mối nối cọc.",
    "Negative N denotes tension. ULS uses 9.2.4. SLS uses (87) and 9.3.2.2.5. Use φ3 = 1.2 in tension and ψs = 1 if axial tension alone causes cracking. Shear per 8.1.3.3.2 stops at mean tensile stress Rbt. Verify anchorage, pile heads and joints separately."));
  notes.push(tr("Kéo đúng tâm kiểm tra thêm theo (52) và (165) với Ncrc = Rbt,ser·Ared + P (P là ngoại lực, 9.3.1.4). Mốc (165) gần trùng đầu kéo của đường nứt phi tuyến. Khi vượt (165) nhưng đường phi tuyến chưa cho nứt, cần kiểm tra riêng bề rộng nứt.",
    "For concentric tension also check (52) and (165) with Ncrc = Rbt,ser·Ared + P (P as an external force, 9.3.1.4). The (165) value nearly coincides with the tension end of the nonlinear crack curve. Review width separately if (165) is exceeded before nonlinear cracking."));
  const nLoad=rows.length; // các dòng trên gắn với tổ hợp tải; phần dưới là ứng suất trước
  const loss=pre.loss;
  if(loss){
    row("σsp,0","MPa",p.jack);
    loss.first.forEach((v,i)=>row("Δσ"+(i+1),"MPa",v));
    row("Σ Δσ1…4","MPa",loss.l1);
    row("Rbp","MPa",p.Rbp);
    row("σbp (9.1.11)","MPa",loss.bp,p.Rbp==null?null:p.Rbp*p.transfer);
    if(loss.RbP!=null){
      row("Rb(Rbp)","MPa",loss.RbP);
      row("Np (224) · 9.2.3","kN",loss.Np,loss.Nup);
    }
    if(!p.Rbp)notes.push(tr("Thiếu Rbp để kiểm tra truyền lực theo 9.1.11 và 9.2.3.","Supply Rbp for transfer verification under 9.1.11 and 9.2.3."));
    else if(loss.RbP==null)notes.push(tr("Rbp ngoài B15–B100 của Bảng 7, chưa kiểm tra độ bền giai đoạn nén trước (9.2.3).","Rbp outside B15–B100 of Table 7; transfer-stage strength (9.2.3) not checked."));
    else notes.push(tr("Giai đoạn nén trước (9.2.1.4, 9.2.3): truyền lực đúng tâm, toàn bộ thép PC ở vùng nén, Np = (1,1·σsp(1) − 330)·Ap theo (224) với hao tổn thứ nhất; sức kháng Rb·Ac + min(Rsc; 330)·As với Rb nội suy theo Bảng 7 tại cấp bằng Rbp. Đây là kiểm tra nén đúng tâm lý thuyết, chưa kể độ lệch tâm ngẫu nhiên ea và mô men do trọng lượng bản thân khi tháo khuôn. Truyền lực đúng tâm không gây kéo nên không cần kiểm tra nứt ở giai đoạn này (9.3.1.2).",
      "Transfer stage (9.2.1.4, 9.2.3): concentric transfer with all PC steel in compression, Np = (1.1·σsp(1) − 330)·Ap per (224) after first losses; resistance Rb·Ac + min(Rsc; 330)·As with Rb interpolated in Table 7 at class Rbp. This is a theoretical concentric check, without accidental eccentricity ea or self-weight moment at demoulding. Concentric transfer causes no tension, so no cracking check at this stage (9.3.1.2)."));
    row("Δσ5","MPa",loss.shrink);
    row("Δσ6","MPa",loss.flow);
    row(tr("Tổng hao tổn ≥ 100","Total losses ≥ 100"),"MPa",loss.total);
    notes.push(tr("Căng trên bệ, truyền đúng tâm, một nhóm. ","Pretensioned, concentric transfer, one group. ")+
      "Δt = "+p.temp+" °C, ΔL/L = "+p.slip+"/"+p.spanPC+" mm, φ = "+p.creep+", k = "+(p.heat?.85:1)+". (211), (213), (215)–(220).");
  }
  if(!loss)notes.push(tr("Dùng σsp do người dùng cung cấp sau hao tổn. Chưa kiểm tra truyền lực.","Effective prestress supplied directly. Transfer not checked."));
  row("σsp","MPa",pre.sp);
  row("P","kN",pre.P/1000);
  if(r.As)row("σRC","MPa",pre.rc);
  if(e.serviceCases.some(c=>[c.NS,c.ND].some(N=>N!=null&&e.cr?.length&&N>Math.max(...e.cr.map(q=>q.N))&&!(c.total?c.full:c.sust))))
    notes.push(tr("Tổ hợp TTGH II có N nén lớn hơn đầu nén của đường hình thành nứt: bê tông chịu nén đạt εb2 trước khi nứt, nên không xác định Mcrc ở mức lực dọc này. Kiểm tra độ bền nén theo TTGH I.",
      "A SLS combination has compression above the compression end of the cracking curve: concrete reaches εb2 before cracking, so Mcrc is undefined at this axial force. Check compressive strength at ULS."));
  if(r.As&&p.grade===345)notes.push(tr("Thép thường SD345 (JIS G 3112) không có trong Bảng 13 TCVN 5574. Giả thiết Rs = Rsc = 345/1,15 = 300 MPa theo (14), Es = 200 000 MPa; cần xác nhận căn cứ áp dụng.",
    "SD345 (JIS G 3112) bars are not in TCVN 5574 Table 13. Assumed Rs = Rsc = 345/1.15 = 300 MPa per (14), Es = 200 000 MPa; confirm the basis of use."));
  if(pre.missingRC)notes.push(tr("Thiếu ứng suất nén trong RC do co ngót, từ biến. Tạm lấy 0 MPa. Xác nhận theo 9.1.10.","RC compression due to shrinkage and creep missing. Assumed zero. Verify 9.1.10."));
  notes.push(tr("S và L lần lượt là ngắn và dài hạn. TTGH I dùng γb1 = 1 và 0,9. TTGH II dùng chung ngưỡng hình thành nứt theo 6.1.4.6, 9.3.2.2.5 khi cùng ứng suất trước. Hai đường trùng nhau. Chấm là nội lực đã nhập.",
    "S and L denote short and long term. ULS uses γb1 = 1 and 0.9. The two crack initiation curves coincide for equal prestress per 6.1.4.6 and 9.3.2.2.5. Dots are entered actions."));
  notes.push(tr("Nứt thẳng góc theo (156), (157), (166), (174), (175), (245). Tiết diện nứt bỏ bê tông kéo. Lấy lớn nhất theo từng thanh với diện tích tổng thép kéo và đường kính riêng. Đây là giả thiết cho thép hỗn hợp. Kiểm tra giới hạn theo hồ sơ và Bảng 17. Dấu gạch ngang là thiếu dữ liệu hoặc ngoài miền tính. Chưa kiểm tra nứt xiên.",
    "Normal cracks per (156), (157), (166), (174), (175), (245). Cracked section excludes tensile concrete. Mixed bars use maximum width with total tensile steel area and individual diameters, an assumption. Verify limits per Table 17 and project data. Dash means unavailable or outside the model. Inclined cracks excluded.")+" φ2,PC = "+p.bond+".");
  const shortGroups=new Map();
  for(const c of e.serviceCases.filter(c=>c.total)){
    if(!shortGroups.has(c.curve))shortGroups.set(c.curve,[]);
    shortGroups.get(c.curve).push({code:c.code,N:c.NS,M:c.MS});
  }
  if(!shortGroups.size)shortGroups.set(e.widthShort,[]);
  for(const [curve,demands] of shortGroups){
    if(curve?.length>1){
      const id=shortGroups.size>1?"W-S-"+demands[0].code:"W-S";
      add(id,"a ≤ "+p.wS+" mm · "+short,curve,"#ae2861",demands);
    }
  }
  if(e.widthLong?.length>1)add("W-L","a ≤ "+p.wD+" mm · "+long,e.widthLong,"#49516f",service(false));
  if(p.wS!=null||p.wD!=null)notes.push(tr(
    "W là đường giới hạn bề rộng nứt tính gần đúng theo bước N. W-S giữ cố định tổ hợp duy trì, W-L xét tải dài hạn. Dừng đường khi ứng suất thép vượt miền tính trước khi đạt giới hạn nứt. Không dùng đường W thay kiểm tra độ bền.",
    "W is a sampled crack width boundary. W-S holds the sustained combination fixed. W-L uses sustained loading. A curve stops if the steel stress limit governs first. Check strength separately."));
  for(const [id,model,label,color] of [["Q-S",e.qs,short,"#075586"],["Q-L",e.ql,long,"#b45119"]]){
    const demands=ultimate(id==="Q-S"?"IS":"IL").filter(c=>c.Q).map(c=>({N:c.N,capacity:c.Q,code:c.code}));
    if(model)add(id,"N–Q · "+label,model.points,color,demands);
    if(model&&!model.q)notes.push(id+tr(" · Không tính đóng góp của đai."," · No transverse steel contribution."));
    else if(model&&!model.use)notes.push(id+(model.simple?tr(" · Không đạt (96), không tính đóng góp của đai."," · (96) not met, no transverse steel contribution."):tr(" · Không đạt (96): Qb theo (97) kèm Qsw."," · (96) not met: Qb per (97) plus Qsw.")));
  }
  const qj=e.qj;
  if(qj){
    add("Q-JIS","Qu · JP S-601-05 (4.5)",qj.points,"#5b6b00");
    notes.push(tr(
      "Q-JIS là sức kháng cắt cực hạn tham khảo theo dạng công thức JP S-601-05 (4.5): Qu = 0,80·be·j·{0,115·ku·kp·(Fc + 17,7)/(M/Qd + 0,115) + 0,657·pw·wσy + 0,102·(σe + N/(be·j))}; 0,657·pw·wσy lấy 4,87 khi pw·wσy > 7,4 MPa; 0,102·(σe + σo') lấy 2,79 khi σe + σo' > 27,4 MPa. Miền N theo hai đầu đường I-S. Đây là kiểm tra tham khảo, không thay kiểm tra cắt theo TCVN 5574.",
      "Q-JIS is the reference ultimate shear using the form of JP S-601-05 (4.5): Qu = 0.80·be·j·{0.115·ku·kp·(Fc + 17.7)/(M/Qd + 0.115) + 0.657·pw·wσy + 0.102·(σe + N/(be·j))}; 0.657·pw·wσy = 4.87 when pw·wσy > 7.4 MPa; 0.102·(σe + σo') = 2.79 when σe + σo' > 27.4 MPa. N range follows the ends of curve I-S. Reference only; it does not replace the TCVN 5574 shear check.")+
      " be = "+fmt(qj.be,1)+" mm, j = "+fmt(qj.j,1)+" mm, ku = "+fmt(qj.ku,2)+", pg = "+fmt(qj.pg,4)+", kp = "+fmt(qj.kp,3)+
      ", Fc = "+fmt(qj.Fc,1)+" MPa, M/Qd = "+fmt(qj.mqd,2)+", σe = "+fmt(qj.se,2)+" MPa, pw·wσy = "+fmt(qj.pw,2)+" MPa"+
      (qj.given?tr(" (theo Asw, sw, Rsw)"," (from Asw, sw, Rsw)"):qj.vn?tr(" (chưa nhập đai, bỏ số hạng đai như (93))"," (no links entered, no link term as in (93))"):tr(" (giá trị nhỏ nhất lý thuyết (4.2) = 1,225·(Dp + dp)/be, dp = "," (theoretical minimum (4.2) = 1.225·(Dp + dp)/be, dp = ")+fmt(qj.dp,2)+" mm)")+". "+
      (qj.vn?tr("Thông số TCVN 5574 ở TTGH I: Fc = Rb, wσy = Rsw, σe = 0,9·P/Ared (γsp = 0,9).","TCVN 5574 ULS parameters: Fc = Rb, wσy = Rsw, σe = 0.9·P/Ared (γsp = 0.9)."):tr("Thông số theo file Nhật: Fc = σcu (≤ 85), σe = P/Ared.","Japanese workbook parameters: Fc = σcu (≤ 85), σe = P/Ared.")));
  }
  const qsM=e.qs??e.ql;
  notes.push((qsM?.simple?tr("Cắt theo điều kiện đơn giản (93)–(96), (98), dải nghiêng (88) và φn 8.1.3.3.2; đúng cho tiết diện cách gối ≥ 2,5h0, gần gối thiên về an toàn. Qsw = 0 nếu thiếu dữ liệu hoặc không đạt (96).",
      "Shear by the simplified check (93)–(96), (98), strut (88) and φn 8.1.3.3.2; valid at ≥ 2.5h0 from supports and conservative nearer. No link credit if incomplete or (96) fails.")
    :tr("Cắt theo tiết diện nghiêng (89)–(92), (96)–(98), dải nghiêng (88) và φn 8.1.3.3.2: lấy C nguy hiểm nhất trong [h0; 3h0], Qsw dùng C0 ≤ 2h0; khi không đạt (96) dùng Qb theo (97) kèm Qsw.",
      "Shear on inclined sections (89)–(92), (96)–(98), strut (88) and φn 8.1.3.3.2, using the most critical C in [h0; 3h0] with C0 ≤ 2h0 for Qsw; Qb per (97) plus Qsw when (96) fails."))+
    (qsM&&qsM.given&&!qsM.detailOk?tr(" Bước đai "+fmt(p.sw)+" mm > "+fmt(qsM.swMax)+" mm (10.3.4.3) nên không kể đai."," Link spacing "+fmt(p.sw)+" mm > "+fmt(qsM.swMax)+" mm (10.3.4.3), links not credited."):"")+
    tr(" Cần xác nhận b, h0 quy đổi và đai hữu hiệu cho vành khăn. Chưa kiểm tra mô men trên tiết diện nghiêng (8.1.3.4).",
      " Verify the annular conversion and effective links. Inclined-section bending (8.1.3.4) excluded.")+
    " b/h0 = "+fmt(e.qs?.b??p.bw)+"/"+fmt(e.qs?.h??p.hwork)+" mm, Asw = "+fmt(p.Asw)+" mm², sw = "+fmt(p.sw)+" mm, Rsw = "+fmt(p.Rsw)+" MPa.");
  if(e.qs||e.ql)notes.push(tr(
    "Đường N–Q: đầu nén về Q = 0 khi σm = Rb (φn = 0). Đầu kéo dừng ở σt = Rbt (φn = 0,5), giới hạn áp dụng của 8.1.3.3.2; từ đó vẽ đoạn thẳng đứng xuống Q = 0 vì tiêu chuẩn không cho tính khả năng chịu cắt khi σt > Rbt.",
    "N–Q curve: the compression end reaches Q = 0 at σm = Rb (φn = 0). The tension end stops at σt = Rbt (φn = 0.5), the limit of 8.1.3.3.2, and is closed by a vertical segment to Q = 0 since the standard gives no shear capacity for σt > Rbt."));
  const qa=e.qs?.auto;
  if(qa&&qa.mode==="2t"&&(e.qs.src.b==="2t"||e.qs.src.h==="2t"))notes.push(tr(
    "b, h0 để trống được lấy theo bề rộng sườn thực của vành khăn b = 2t và h0 từ mép nén đến trọng tâm nửa vòng thép chịu kéo, h0 = D/2 + Dp/π. TCVN 5574 không quy định tiết diện vành khăn; đây là giả thiết thiết kế, cần người thiết kế xác nhận.",
    "Blank b, h0 use the actual web width of the annulus b = 2t and h0 from the compression face to the centroid of the tensile half ring, h0 = D/2 + Dp/π. TCVN 5574 has no provision for annular sections; this is a design assumption to be confirmed by the designer."));
  if(qa&&qa.mode!=="2t"&&(e.qs.src.b==="JP"||e.qs.src.h==="JP"))notes.push(tr(
    "b, h0 để trống được lấy theo quy đổi tiết diện vành khăn của JP S-601-05 mục (4)(e): b = 0,80·be, h0 = j = 7/8·(D − t/2), với be = α·π·t·(D − t)/D, α = 1,19 − 1,24·t/D = "+fmt(qa.alpha,3)+"; be = "+fmt(qa.be,1)+" mm, d = "+fmt(qa.d,1)+" mm. TCVN 5574 không quy định tiết diện vành khăn; đây là giả thiết thiết kế, cần người thiết kế xác nhận.",
    "Blank b, h0 are taken from the annular-section conversion of JP S-601-05 clause (4)(e): b = 0.80·be, h0 = j = 7/8·(D − t/2), where be = α·π·t·(D − t)/D, α = 1.19 − 1.24·t/D = "+fmt(qa.alpha,3)+"; be = "+fmt(qa.be,1)+" mm, d = "+fmt(qa.d,1)+" mm. TCVN 5574 has no provision for annular sections; this is a design assumption to be confirmed by the designer."));
  const head=[tr("Đại lượng","Quantity"),tr("Đơn vị","Unit"),tr("Giá trị","Value"),tr("Giới hạn","Limit"),tr("Kết quả","Result")];
  const blocks=[{t:"pagebreak"},...tables,{t:"h1",s:tr("Tổng hợp kiểm tra tiết diện","Section checks")},
    {t:"table",head,cols:[42,16,22,22,22],align:["l","c","r","r","c"],small:true,rows:rows.map(cells=>({cells}))},
    {t:"pagebreak"},{t:"h1",s:tr("Giả thiết và giới hạn","Assumptions and scope")},...notes.map(s=>({t:"note",s}))];
  const charts=[];
  const plot=group=>charts.push({t:"fig",fig:interaction(group),width:155,
    caption:group.length>2?tr("N–M · I sức kháng, II hình thành nứt · S ngắn hạn, L dài hạn (hai đường II trùng nhau)",
      "N–M · I strength, II cracking · S short term, L long term (II curves coincide)")
      :group.map(s=>s.id+" · "+s.label).join(" / ")});
  for(const q of [false,true]){
    const group=series.filter(s=>s.id.startsWith("Q")===q&&!s.id.startsWith("W"));
    if(!group.length)continue;
    plot(group);
    const tension=group.map(s=>({...s,points:s.points.filter(p=>p.N<=0),demands:s.demands.filter(p=>p.N<0)})).filter(s=>s.points.length>1);
    if(tension.length){
      plot(tension);
      charts.at(-1).caption=tr("Miền kéo · ","Tension · ")+(q?"N–Q":"N–M")+" · "+tension.map(s=>s.id).join(" / ");
    }
    for(const s of group)plot([s]);
  }
  for(const s of series.filter(s=>s.id.startsWith("W")))plot([s]);
  blocks.push({t:"pagebreak"},...charts);
  return {series,head,rows,loadRows:rows.slice(0,nLoad),preRows:rows.slice(nLoad),notes,blocks,tables,charts};
}
