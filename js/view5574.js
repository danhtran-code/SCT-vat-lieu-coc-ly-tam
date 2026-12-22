// One set of rows and figures for the interactive view, report and spreadsheet.
import { fmt } from "./fmt.js";
import { texts } from "./report.js";
import {results} from "./results5574.js";
import { sectionFigure, interaction } from "./figures.js";

export function report5574(r, info, lang) {
  const L = texts(lang);
  const tr = (vi, en) => lang === "en" ? en : vi;
  const { B, Rb, Rs, Es, sp } = r.p;
  const { mn } = r;
  const { mix, steel } = r.materials;
  const steelSource = !steel ? tr("Thép theo hồ sơ", "Steel per project data")
    : steel.family === "jis" ? tr("JIS G 3137 D · Bảng 4, 5. Giả thiết áp dụng (14) ngoài Bảng 13, cần xác nhận Rs,n và Es.",
      "JIS G 3137 D · Tables 4, 5. Assumed use of (14) outside Table 13. Verify Rs,n and Es.")
    : steel.code + " · " + steel.grade + tr(" · Bảng 12, 13 và 6.2.3.3", " · Tables 12, 13 and 6.2.3.3");
  const status = tr("Kết quả theo từng tổ hợp bên dưới","Individual results follow");
  const title = (r.As?"PRC · ":"")+tr("SỨC KHÁNG TIẾT DIỆN CỌC LY TÂM", "SPUN PILE SECTION RESISTANCE");
  const subtitle = tr("TCVN 5574:2018 · Điều 9.1–9.3", "TCVN 5574:2018 · Clauses 9.1–9.3");
  const note = tr("Tải ngắn hạn, một vòng thép PC bám dính, uốn một phương. Nội lực phải xét lệch tâm và hiệu ứng bậc hai. Xem kiểm tra riêng bên dưới. Chưa xét ổn định và đất nền.",
    "Short-term loading, one ring of bonded PC bars, uniaxial bending. Include eccentricity and second-order effects in design actions. See separate checks below. Stability and soil resistance excluded.");
  const meta = Object.keys(L.info).filter(k => info[k]).map(k => [L.info[k], info[k]]);
  meta.push([tr("Nguồn thép PC", "Steel source"),steelSource]);
  const groups = [
    [tr("Cấu tạo cọc", "Pile geometry"), [
      [tr("Cấp tải tham chiếu", "Reference class"), "—", "—", r.cls],
      [tr("Đường kính ngoài", "Outer diameter"), "D_{o}", "mm", r.Do],
      [tr("Chiều dày thành", "Wall thickness"), "t", "mm", r.t],
      [tr("Đường kính trong", "Inner diameter"), "D_{i}", "mm", r.Di],
      [tr("Đường kính vòng thép", "Pitch circle diameter"), "D_{p}", "mm", r.Dp],
      [tr("Số thanh thép PC", "PC bar count"), "N_{1}", "—", r.N1, 0],
      [tr("Đường kính thép tương đương", "Equivalent bar diameter"), "Ø_{pc}", "mm", r.dpc],
      [tr("Diện tích PC", "PC area"), "A_{p}", "mm²", r.Ap],
      ...(r.As?[
        [tr("Thép dọc thường","Passive bars"),(r.p.grade===345?"SD345":"CB"+r.p.grade+"-V"),"mm",r.p.ns+" Ø"+r.p.ds],
        [tr("Vòng thép thường","Passive ring"),"D_{s}","mm",r.p.Ds??r.Dp],
        [tr("Diện tích thép thường","Passive area"),"A_{s}","mm²",r.As],
        [tr("Kéo/nén bảng 13","Tension/compression Table 13"),"R_{s}=R_{sc}","MPa",r.fy],
        [tr("Thanh ở đỉnh","Top bar"),"—","—",r.p.phase?(r.p.grade===345?"SD345":"CB"+r.p.grade+"-V"):"PC"]
      ]:[]),
      [tr("Diện tích bê tông thuần", "Net concrete area"), "A_{c}", "mm²", r.Ac],
    ]],
    [tr("Vật liệu", "Materials"), [
      [tr("Cấp bê tông", "Concrete class"), "B", "—", "B"+B],
      [tr("Cường độ nén bảng 7 × hệ số", "Table 7 compression × factor") + " (" + mix.Rb + " × " + r.p.gammaB + ")", "R_{b}", "MPa", Rb, 3],
      [tr("Kéo bảng 7, chỉ tham khảo", "Table 7 tension, reference only"), "R_{bt}", "MPa", mix.Rbt],
      [tr("Biến dạng nén giới hạn khi uốn", "Ultimate bending strain"), "ε_{b2}", "‰", r.u*1000, 4],
      ...(steel ? [[steel.family === "jis" ? tr("Giới hạn chảy giả định theo JIS","Assumed JIS proof stress") : tr("Cường độ tiêu chuẩn bảng 12","Table 12 characteristic strength"), "R_{s,n}", "MPa", steel.Rsn]] : []),
      [steel?.family === "jis" ? "JIS D · 1275 / 1.15 (14)" : tr("Cường độ kéo tính toán của thép", "Design tensile strength of steel"), "R_{s}", "MPa", Rs],
      [tr("Mô đun đàn hồi thép", "Steel modulus"), "E_{s}", "MPa", Es],
      [tr("Ứng suất sau hao tổn", "Prestress after losses"), "σ_{sp}", "MPa", sp],
    ]],
    [tr("Giới hạn tiết diện", "Section limits"), [
      [tr("Kéo đúng tâm (52)", "Concentric tension (52)"), "T_{52}", "kN", r.extra.T52],
      [tr("Kéo gây nứt (165)", "Cracking tension (165)"), "T_{165}", "kN", r.extra.T165],
      [tr("Kéo đều · mô hình 9.2.4", "Uniform tension · 9.2.4"), "N_{min}", "kN", r.min],
      [tr("Nén đều tại M = 0", "Uniform compression at M = 0"), "N_{0}", "kN", r.max],
      [tr("Uốn thuần tại N = 0", "Pure bending at N = 0"), "M_{0}", "kN·m", mn.points.find(pt=>pt.N===0).M],
    ]]
  ];
  const table = (indices) => ({
    t:"table", head:L.th, cols:[12,85,25,20,33], align:["c","l","c","c","r"], small:true,
    rows:indices.flatMap(i => {
      const [label, data] = groups[i];
      return [{group:true, cells:["ABC"[i], label]}, ...data.map(([name,sym,unit,v,dec], j) => ({
        cells:[String(j+1), name, sym, unit, fmt(v,dec)], bold:i===2 && j<3
      }))];
    })
  });
  const curve = {
    t:"table", head:["N (kN)", "M (kN·m)", "ε_{top} (‰)", "ε_{bot} (‰)"],
    cols:[1,1,1,1], align:["r","r","r","r"], small:true,
    rows:mn.points.filter((_,i) => i%10===0).map(pt => ({
      cells:[fmt(pt.N), fmt(pt.M), fmt(pt.top*1000,4), fmt(pt.bottom*1000,4)]
    }))
  };
  const eq = {t:"eq", lines:[
    (steel?.family==="jis"?"JIS G 3137 · A_{p} = N_{1} × "+fmt(r.Ap/r.N1)+" mm²":"A_{p} = N_{1}·π·Ø_{pc}^{2}/4")+"   A_{c} = π·t·(D_{o} − t) − A_{p} − A_{s}",
    "T_{52} = (R_{s,PC}·A_{p} + R_{s,RC}·A_{s})/1000     T_{165} = R_{bt,ser}·A_{red}/1000",
    "N_{0} = [R_{b}·A_{c} + R_{sc}·A_{s} − (1.1·σ_{sp} − 0.002·E_{s})·A_{p}]/1000 = "+fmt(r.max)+" kN",
    "N = ΣF_{i}/1000       M = |ΣF_{i}·y_{i}|/10^{6}"
  ]};
  const model = {t:"p",s:(r.As?tr("Thép thường hai đoạn, E = 200 000 MPa, màu cam. ","Orange passive bars, bilinear, E = 200 000 MPa. "):"")+tr("Lấy M nhỏ hơn tại cùng N với γsp = 0,9 và 1,1 (9.2.1.6). ","Minimum M at equal N for γsp = 0.9 and 1.1 (9.2.1.6). ")+tr("Chia tiết diện thành 600 dải. Bỏ bê tông kéo, trừ phần bê tông tại thanh. Dùng biểu đồ hai đoạn cho bê tông và ba đoạn cho thép PC. Giải cân bằng tại N nhập với nén dương, kéo âm.",
    "600 strips, excluding tensile concrete and concrete displaced by bars. Bilinear concrete and trilinear PC steel. Equilibrium is solved at design N with compression positive and tension negative.")};
  const summary=results(r,tr);
  const sec = sectionFigure(r,lang);
  const focus = summary.series.find(s=>s.demands.length) ?? summary.series[0];
  const graph = interaction([focus]);
  const designTitle=(r.As?"PRC":"PHC / PC")+" D"+r.Do+" × "+r.t+" · B"+B+" · "+r.N1+" Ø"+r.dpc+
    (r.As?" + "+r.p.ns+" Ø"+r.p.ds:"")+" · σsp "+fmt(sp,1)+" MPa";
  const charts=[{t:"title",lines:[tr("BIỂU ĐỒ THIẾT KẾ", "DESIGN DIAGRAMS")+" · TCVN 5574:2018",designTitle]},...summary.charts];
  const blocks = [
    {t:"title",lines:[title,subtitle]}, ...(meta.length?[{t:"info",rows:meta}]:[]),
    {t:"fig",fig:sec,caption:L.figSec,width:95}, table([0]),
    {t:"pagebreak"}, {t:"h1",s:tr("TTGH I · Kéo, nén và uốn ngắn hạn", "Axial force and bending check")},
    table([1]), model, eq, table([2]), {t:"h2",s:status}, {t:"note",s:note},
    {t:"h1",s:tr("Tọa độ M–N ngắn hạn","Short-term M–N coordinates")}, curve
  ];
  blocks.push(...summary.blocks);
  if(r.designOnly) return {summary,series:summary.series,title,subtitle,meta,note,groups,sec,graph,blocks:charts,detail:charts,designTitle};
  return { summary,series:summary.series,title,subtitle,meta,note,groups,status,sec,graph,blocks,detail:[{t:"note",s:steelSource},table([0,1,2]),model,eq,curve,...summary.blocks] };
}
