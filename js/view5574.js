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
      [tr("Khả năng chịu kéo đúng tâm (52)", "Concentric tensile resistance (52)"), "N_{u,t}", "kN", r.extra.Nut],
      [tr("Lực kéo hình thành vết nứt (165)", "Cracking tensile force (165)"), "N_{crc}", "kN", r.extra.Ncrc],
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
    "N_{u,t} = R_{s}·A_{p} + R_{s}·A_{s}   (52)     N_{crc} = R_{bt,ser}·A_{red} + P   (165)",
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
  const blocks = reportBlocks({r, L, tr, lang, title, subtitle, meta, groups, table, model, eq, summary, sec, designTitle});
  if(r.designOnly) return {summary,series:summary.series,title,subtitle,meta,note,groups,sec,graph,blocks,detail:charts,designTitle};
  return { summary,series:summary.series,title,subtitle,meta,note,groups,status,sec,graph,blocks,detail:[{t:"note",s:steelSource},table([0,1,2]),model,eq,curve,...summary.blocks] };
}

// Giá trị tại các điểm đặc biệt của một đường: kéo đều, N = 0, cực đại, nén đều.
export function keyPoints(points, key = "M") {
  const pts = points.filter((q) => Number.isFinite(q.N) && Number.isFinite(q[key]));
  if (pts.length < 2) return null;
  const Nmin = Math.min(...pts.map((q) => q.N)), Nmax = Math.max(...pts.map((q) => q.N));
  let at0 = null;
  for (let i = 1; i < pts.length && at0 == null; i++) {
    const a = pts[i - 1], b = pts[i];
    if ((a.N - 0) * (b.N - 0) <= 0 && a.N !== b.N) at0 = a[key] + (b[key] - a[key]) * (0 - a.N) / (b.N - a.N);
    else if (a.N === 0 && b.N === 0) at0 = Math.max(a[key], b[key]);
  }
  const top = pts.reduce((m, q) => (q[key] > m[key] ? q : m), pts[0]);
  return { Nmin, at0, max: top[key], Nat: top.N, Nmax };
}

function reportBlocks({ r, L, tr, lang, title, subtitle, meta, groups, table, model, eq, summary, sec, designTitle }) {
  const p = r.p, e = r.extra, pre = r.pre, f = fmt;
  const B = [{ t: "title", lines: [title, subtitle] }, ...(meta.length ? [{ t: "info", rows: meta }] : [])];
  let fig = 0, tab = 0;
  const figCap = (s) => `${lang === "en" ? "Figure" : "Hình"} ${++fig}. ${s}`;
  const tabTitle = (s) => ({ t: "p", s: `**${lang === "en" ? "Table" : "Bảng"} ${++tab}. ${s}**`, minSpace: 40 });

  // 1. Cơ sở lý thuyết (TCVN 5574:2018) ----------------------------------
  const eqs = (...lines) => B.push({ t: "eq", lines });
  const li = (vi, en) => B.push({ t: "li", s: tr(vi, en) });
  const h2 = (n, vi, en) => B.push({ t: "h2", s: "1." + n + ". " + tr(vi, en) });
  const qj = e.qj;
  B.push({ t: "h1", s: "1. " + tr("CƠ SỞ LÝ THUYẾT", "THEORETICAL BASIS") });
  B.push({ t: "p", s: tr(
    "Tiết diện cọc ly tâm ứng lực trước (căng trước, một vòng thép PC bám dính; cọc PRC có thêm thép thường không căng) được tính theo TCVN 5574:2018: TTGH I theo 8.1 và 9.2, TTGH II theo 8.2 và 9.3, ứng suất trước và hao tổn theo 9.1. Uốn một phương, tải ngắn hạn (S) và dài hạn (L). Đơn vị: mm, MPa, kN, kN·m; N dương là nén, âm là kéo. Nội lực nhập đã kể lệch tâm ngẫu nhiên và hiệu ứng bậc hai; chưa xét ổn định và đất nền.",
    "The prestressed spun pile section (pretensioned, one ring of bonded PC bars; PRC piles add non-prestressed bars) is designed to TCVN 5574:2018: ULS per 8.1 and 9.2, SLS per 8.2 and 9.3, prestress and losses per 9.1. Uniaxial bending, short-term (S) and long-term (L) loading. Units: mm, MPa, kN, kN·m; positive N is compression, negative is tension. Actions include accidental eccentricity and second-order effects; stability and soil resistance are excluded.") });

  h2(1, "Vật liệu", "Materials");
  li("Bê tông: R_{b}, R_{bt} (tính toán) và R_{b,n}, R_{bt,ser} (tiêu chuẩn) theo Bảng 7 và 6.1.2; R_{b} nhân hệ số điều kiện làm việc đã nhập. Tải dài hạn nhân thêm γ_{b1} = 0,9 (6.1.2.3). E_{b} = " + f(pre.Eb, 0) + " MPa " + (pre.EbUser ? "theo hồ sơ (thí nghiệm)." : "theo Bảng 10 (bê tông nặng, không có hệ số giảm khi dưỡng hộ nhiệt).") ,
    "Concrete: design R_{b}, R_{bt} and characteristic R_{b,n}, R_{bt,ser} per Table 7 and 6.1.2; R_{b} includes the entered service factor. Long-term loading applies γ_{b1} = 0.9 (6.1.2.3). E_{b} = " + f(pre.Eb, 0) + " MPa " + (pre.EbUser ? "from project test data." : "per Table 10 (heavy concrete, no reduction for heat curing)."));
  li("Thép PC: R_{s,n}, R_{s} theo Bảng 12, 13 (thép JIS G 3137 lấy R_{s} = R_{s,n}/1,15 và diện tích danh nghĩa Bảng 5 JIS G 3137; tab tính theo JIS A 5373 dùng π·Ø²/4, chênh ≤ 1 %), E_{s} = " + f(p.Es, 0) + " MPa. Thép thường CB300-V/CB400-V: R_{s} = R_{sc} theo Bảng 13, E_{s} = 200 000 MPa.",
    "PC steel: R_{s,n}, R_{s} per Tables 12, 13 (JIS G 3137 uses R_{s} = R_{s,n}/1.15), E_{s} = " + f(p.Es, 0) + " MPa. Passive CB300-V/CB400-V bars: R_{s} = R_{sc} per Table 13, E_{s} = 200 000 MPa.");
  li("Biểu đồ trạng thái (6.1.4, 6.2.2): bê tông nén hai đoạn, ε_{b1,red} = 0,0015, ε_{b2} = " + f(r.u * 1000, 2) + "‰; thép PC ba đoạn (19), (20), tỷ lệ đến 0,9R_{s}, đạt R_{s} tại R_{s}/E_{s} + 0,002, tối đa 1,1R_{s}, biến dạng giới hạn 0,015; khi chịu nén thép PC đàn hồi đến R_{sc} = 400 MPa (ngắn hạn) hoặc 500 MPa (dài hạn) theo Bảng 13; thép thường hai đoạn, có nén ban đầu σ_{RC} (9.1).",
    "Stress–strain diagrams (6.1.4, 6.2.2): bilinear concrete in compression, ε_{b1,red} = 0.0015, ε_{b2} = " + f(r.u * 1000, 2) + "‰; trilinear PC steel (19), (20), linear to 0.9R_{s}, R_{s} at R_{s}/E_{s} + 0.002, up to 1.1R_{s}, strain limit 0.015; PC steel in compression is elastic up to R_{sc} = 400 MPa (short term) or 500 MPa (long term) per Table 13; bilinear passive bars with initial compression σ_{RC} (9.1).");

  h2(2, "Ứng suất trước và hao tổn (9.1)", "Prestress and losses (9.1)");
  eqs("A_{red} = A − A_{p} − A_{s} + α·A_{p} + α_{s}·A_{s};   α = E_{s}/E_{b}",
    "P = σ_{sp}·A_{p} − σ_{RC}·A_{s};   σ_{sp} = σ_{sp,0} − Σ Δσ_{i},   Σ Δσ_{i} ≥ 100 MPa");
  li(pre.loss ? "Hao tổn tính theo 9.1: chùng ứng suất (207), (209), nhiệt độ, biến dạng khuôn, tụt neo; sau truyền lực: co ngót và từ biến. Ứng suất nén khi truyền lực σ_{bp} kiểm tra theo 9.1.11." + (pre.loss.RbP != null ? " Độ bền giai đoạn nén trước theo 9.2.3: N_{p} = (1,1σ_{sp(1)} − 330)·A_{p} (224) ≤ R_{b}(R_{bp})·A_{c} + min(R_{sc}; 330)·A_{s}." : "")
    : "σ_{sp} sau toàn bộ hao tổn do người thiết kế nhập theo hồ sơ (9.1); chưa kiểm tra truyền lực.",
    pre.loss ? "Losses per 9.1: relaxation (207), (209), temperature, form deformation, anchorage slip; after transfer: shrinkage and creep. Transfer stress σ_{bp} is checked per 9.1.11." + (pre.loss.RbP != null ? " Transfer-stage strength per 9.2.3: N_{p} = (1.1σ_{sp(1)} − 330)·A_{p} (224) ≤ R_{b}(R_{bp})·A_{c} + min(R_{sc}; 330)·A_{s}." : "")
    : "Effective σ_{sp} after all losses is supplied from project data (9.1); transfer is not checked.");
  li("Hệ số độ chính xác căng γ_{sp} = 0,9 và 1,1 (9.2.1.6): mỗi kiểm tra lấy trường hợp bất lợi hơn.",
    "Tensioning accuracy factor γ_{sp} = 0.9 and 1.1 (9.2.1.6): each check uses the more unfavourable case.");

  h2(3, "TTGH I · Mô hình biến dạng phi tuyến (8.1.2, 9.2.4)", "ULS · Nonlinear deformation model (8.1.2, 9.2.4)");
  B.push(model);
  eqs("N = Σ σ_{bi}·A_{bi} + Σ σ_{sj}·A_{sj};    M = Σ σ_{bi}·A_{bi}·y_{i} + Σ σ_{sj}·A_{sj}·y_{j}      (233)–(242)",
    "ε_{b,max} ≤ ε_{b2};   ε_{sp} = ε_{sp0}(γ_{sp}σ_{sp}) − ε(y_{j}) ≤ 0,015;   −R_{sc} ≤ σ_{sp} ≤ 1,1R_{s}",
    "N_{0} = R_{b}·A_{c} + R_{sc}·A_{s} − σ_{p}(ε_{sp0} − 0,002)·A_{p}   (γ_{sp} = 1,1)",
    "N_{u,t} = R_{s}·A_{s,tot}   (52)");
  li("Đường I-S dùng R_{b}; đường I-L dùng 0,9R_{b} (γ_{b1}). Ứng với mỗi N, M_{u} là mô men lớn nhất mà tiết diện cân bằng với biến dạng giới hạn.",
    "Curve I-S uses R_{b}; curve I-L uses 0.9R_{b} (γ_{b1}). For each N, M_{u} is the largest moment in equilibrium at the limiting strains.");

  h2(4, "TTGH II · Hình thành vết nứt (8.2.2.2, 9.3.2.2)", "SLS · Crack initiation (8.2.2.2, 9.3.2.2)");
  li("Mô hình phi tuyến 9.3.2.2.5: tiết diện phẳng, bê tông nén theo R_{b,n}, bê tông kéo hình thang theo R_{bt,ser} với ε_{bt,u} = 0,00015 (8.2.2.2.3); lực nén trước P xem như ngoại lực (9.3.1.4). Vết nứt hình thành khi biến dạng kéo biên đạt ε_{bt,u}.",
    "Nonlinear model 9.3.2.2.5: plane sections, concrete compression on R_{b,n}, trapezoidal tension on R_{bt,ser} with ε_{bt,u} = 0.00015 (8.2.2.2.3); prestress P acts as an external force (9.3.1.4). Cracking starts when the extreme tensile strain reaches ε_{bt,u}.");
  eqs("N_{crc} = R_{bt,ser}·A_{red} + P   (165), 9.3.1.4");
  li("Theo 6.1.4.6, hình thành vết nứt dùng đặc trưng ngắn hạn của bê tông nên M_{crc} không phụ thuộc thời hạn tải: chỉ có một đường II. Trên đường này, điểm S là nội lực toàn phần (tải ngắn hạn và dài hạn), điểm L là nội lực dài hạn. Thời hạn tải chỉ ảnh hưởng bề rộng vết nứt (φ_{1}).",
    "Per 6.1.4.6 crack formation uses the short-term concrete characteristics, so M_{crc} does not depend on load duration: there is a single curve II. Points S are the total actions, points L the sustained actions. Load duration affects only the crack width (φ_{1}).");

  h2(5, "TTGH II · Bề rộng vết nứt (8.2.2.3, 9.3.2.3)", "SLS · Crack width (8.2.2.3, 9.3.2.3)");
  eqs("a_{crc,i} = φ_{1}·φ_{2}·φ_{3}·ψ_{s}·σ_{s}/E_{s}·l_{s}   (166)",
    "a_{crc} = a_{crc,1}   (156);     a_{crc} = a_{crc,1} + a_{crc,2} − a_{crc,3}   (157)",
    "ψ_{s} = 1 − 0,8·σ_{s,crc}/σ_{s}   (175);     l_{s} = 0,5·A_{bt}/A_{s}·d_{s}   (174),  10d_{s}, 100 ≤ l_{s} ≤ 40d_{s}, 400",
    "σ_{s} ≤ R_{s,ser} − σ_{sp}  " + tr("(thép PC, 9.3.2.3)", "(PC steel, 9.3.2.3)") + ";     σ_{s} ≤ R_{s,ser}  " + tr("(thép thường, 8.2.2.3.2)", "(passive bars, 8.2.2.3.2)"));
  li("φ_{1} = 1,4 khi tải dài hạn, 1,0 khi ngắn hạn; φ_{2} = " + f(p.bond, 1) + " (0,5 thép có gân/cáp, 0,8 thép trơn); φ_{3} = 1,0 khi uốn, 1,2 khi kéo. σ_{s} là số gia ứng suất trong thép chịu kéo sau khi khử nén trước, tính trên tiết diện nứt bỏ bê tông kéo với E_{b,red} = R_{b,n}/0,0015 (168), (169), (172), (245).",
    "φ_{1} = 1.4 long-term, 1.0 short-term; φ_{2} = " + f(p.bond, 1) + " (0.5 ribbed/strand, 0.8 plain); φ_{3} = 1.0 in bending, 1.2 in tension. σ_{s} is the tensile steel stress increment after decompression, from the cracked section without tensile concrete and E_{b,red} = R_{b,n}/0.0015 (168), (169), (172), (245).");
  li("Đường W là quỹ tích (N, M) có a_{crc} bằng giới hạn [a]; đường dừng khi σ_{s} chạm giới hạn trên. Chưa kiểm tra nứt xiên.",
    "W curves are the (N, M) locus where a_{crc} equals the limit [a]; a curve stops when σ_{s} reaches its cap. Inclined cracks are not checked.");

  h2(6, "Khả năng chịu cắt (8.1.3)", "Shear resistance (8.1.3)");
  const qsm = e.qs ?? e.ql;
  eqs("Q ≤ 0,3·φ_{n}·R_{b}·b·h_{0}   (88)",
    ...(qsm?.simple ? [
      "Q ≤ Q_{b,1} + Q_{sw,1}   (93);     Q_{b,1} = 0,5·φ_{n}·R_{bt}·b·h_{0}   (94);     Q_{sw,1} = q_{sw}·h_{0}   (95)",
    ] : [
      "Q ≤ Q_{b} + Q_{sw}   (89);     Q_{b} = φ_{n}·1,5·R_{bt}·b·h_{0}^{2}/C,   0,5φ_{n}R_{bt}bh_{0} ≤ Q_{b} ≤ 2,5φ_{n}R_{bt}bh_{0}   (90)",
      "Q_{sw} = 0,75·q_{sw}·C_{0}   (91);     q_{sw} = R_{sw}·A_{sw}/s_{w}   (92);     C_{0} = C, h_{0} ≤ C_{0} ≤ 2h_{0};     h_{0} ≤ C ≤ 3h_{0}",
      "q_{sw} < 0,25R_{bt}b:   Q_{b} = φ_{n}·6·h_{0}^{2}·q_{sw}/C,   giới hạn như (90)   (97)",
    ]),
    "q_{sw} ≥ 0,25·R_{bt}·b   (96);     s_{w} ≤ R_{bt}·b·h_{0}^{2}/Q   (98);     s_{w} ≤ min(0,5h_{0}; " + (p.B >= 70 ? 250 : 300) + " mm)   (10.3.4.3)",
    "φ_{n} = 1 + σ_{m}/R_{b} (σ_{m} ≤ 0,25R_{b});  1,25 (≤ 0,75R_{b});  5(1 − σ_{m}/R_{b}) (≤ R_{b});  1 − σ_{t}/(2R_{bt}) (σ_{t} ≤ R_{bt})   (8.1.3.3.2)");
  li("σ_{m}, σ_{t} là ứng suất trung bình do N và γ_{sp}·P trên A_{red}. Đường N–Q dừng ở σ_{t} = R_{bt} vì 8.1.3.3.2 không cho tính khi σ_{t} > R_{bt}; đầu nén về 0 tại σ_{m} = R_{b}. Đường Q-L dùng 0,9R_{b}, 0,9R_{bt}. " +
      (qsm?.simple ? "Điều kiện đơn giản (93) đúng cho tiết diện cách gối ≥ 2,5h_{0}; gần gối tiêu chuẩn cho tăng Q_{b,1} nên kết quả thiên về an toàn." : "Với mỗi N lấy C nguy hiểm nhất. Giới hạn [h_{0}; 2h_{0}] của 8.1.3.3.1 chỉ áp cho C trong (91), nên Q_{sw} không tăng khi C > 2h_{0} còn Q_{b} tiếp tục giảm tới cận dưới 0,5φ_{n}R_{bt}bh_{0} tại C = 3h_{0}. Vì Q không đổi dọc cọc, khi không có đai kết quả trùng (94). Q_{b} theo (97) nhân φ_{n} như (90). Đai chỉ được kể khi thỏa (98) và 10.3.4.3, nếu không lấy Q_{sw} = 0."),
    "σ_{m}, σ_{t} are the mean stresses from N and γ_{sp}·P on A_{red}. The N–Q curve stops at σ_{t} = R_{bt} since 8.1.3.3.2 gives no capacity for σ_{t} > R_{bt}; the compression end is zero at σ_{m} = R_{b}. Curve Q-L uses 0.9R_{b}, 0.9R_{bt}. " +
      (qsm?.simple ? "The simplified check (93) applies at ≥ 2.5h_{0} from supports; nearer, the standard allows a higher Q_{b,1}, so the result is conservative." : "For each N the most critical C is used. The [h_{0}; 2h_{0}] limit of 8.1.3.3.1 applies to C in (91) only, so Q_{sw} stops growing beyond 2h_{0} while Q_{b} keeps falling to 0.5φ_{n}R_{bt}bh_{0} at C = 3h_{0}. With constant Q along the pile and no links the result equals (94). Q_{b} per (97) is multiplied by φ_{n} as (90). Links count only if (98) and 10.3.4.3 are met, otherwise Q_{sw} = 0."));
  if (qsm?.auto?.mode === "2t") li("TCVN 5574 không quy định tiết diện vành khăn. b = 2t (bề rộng sườn thực), h_{0} = D/2 + D_{p}/π (đến trọng tâm nửa vòng thép chịu kéo). Người thiết kế cần xác nhận giả thiết này.",
    "TCVN 5574 has no provision for annular sections. b = 2t (actual web width), h_{0} = D/2 + D_{p}/π (to the centroid of the tensile half ring). The designer must confirm this assumption.");
  else   li("TCVN 5574 không quy định tiết diện vành khăn. b, h_{0} lấy theo quy đổi của JP S-601-05: b = 0,8·b_{e}, h_{0} = j = 7/8·(D − t/2), b_{e} = (1,19 − 1,24·t/D)·π·t·(D − t)/D. Người thiết kế cần xác nhận giả thiết này và cấu tạo đai theo 10.3.",
    "TCVN 5574 has no provision for annular sections. b, h_{0} follow the JP S-601-05 conversion: b = 0.8·b_{e}, h_{0} = j = 7/8·(D − t/2), b_{e} = (1.19 − 1.24·t/D)·π·t·(D − t)/D. The designer must confirm this assumption and link detailing per 10.3.");

  if (qj) {
    h2(7, "Qu tham khảo theo công thức Nhật (JP S-601-05 (4.5))", "Reference Qu by the Japanese formula (JP S-601-05 (4.5))");
    eqs("Q_{u} = 0,80·b_{e}·j·{0,115·k_{u}·k_{p}·(F_{c} + 17,7)/(M/Qd + 0,115) + 0,657·p_{w}·σ_{wy} + 0,102·(σ_{e} + N/(b_{e}·j))}",
      "0,657·p_{w}·σ_{wy} ≤ 4,87;     0,102·(σ_{e} + N/(b_{e}·j)) ≤ 2,79;     k_{p} = 0,82·(100·p_{g}/4)^{0,23}");
    li(qj.vn
      ? "Dùng dạng công thức Nhật, thông số TCVN ở TTGH I: F_{c} = R_{b} = " + f(qj.Fc, 1) + " MPa (cường độ tính toán, đã kể γ_{b}); σ_{wy} = R_{sw} của đai đã nhập (không nhập đai thì bỏ số hạng đai, như (93)); σ_{e} = 0,9·P/A_{red} = " + f(qj.se, 2) + " MPa (γ_{sp} = 0,9, 9.2.1.6). Hệ số k_{u}, k_{p} và giới hạn trên giữ theo JP vì là hệ số thực nghiệm của công thức."
      : "Thông số theo file Nhật: F_{c} = " + f(qj.Fc, 1) + " MPa, σ_{e} = P/A_{red} = " + f(qj.se, 2) + " MPa, đai thiếu thì lấy p_{w}·σ_{wy} nhỏ nhất (4.2).",
      qj.vn
      ? "Japanese formula with TCVN ULS parameters: F_{c} = R_{b} = " + f(qj.Fc, 1) + " MPa (design strength including γ_{b}); σ_{wy} = R_{sw} of the entered links (no links: no link term, as in (93)); σ_{e} = 0.9·P/A_{red} = " + f(qj.se, 2) + " MPa (γ_{sp} = 0.9, 9.2.1.6). k_{u}, k_{p} and the caps remain JP values as empirical constants of the formula."
      : "Parameters as in the Japanese workbook: F_{c} = " + f(qj.Fc, 1) + " MPa, σ_{e} = P/A_{red} = " + f(qj.se, 2) + " MPa, minimum p_{w}·σ_{wy} (4.2) when links are missing.");
    const qv = "k_{u} = " + f(qj.ku, 2) + ", p_{g} = " + f(qj.pg, 4) + ", k_{p} = " + f(qj.kp, 3) + ", M/Qd = " + f(qj.mqd, 2) + ", p_{w}·σ_{wy} = " + f(qj.pw, 2) + " MPa. ";
    li(qv + "Q-JIS là kiểm tra tham khảo, không thay (88), (93) của TCVN 5574.", qv + "Q-JIS is a reference check and does not replace (88), (93) of TCVN 5574.");
  }

  // 2. Thông số đầu vào ---------------------------------------------------
  B.push({ t: "h1", s: "2. " + tr("THÔNG SỐ ĐẦU VÀO", "INPUT DATA"), minSpace: 110 });
  B.push({ t: "fig", fig: sec, caption: figCap(L.figSec.replace(/^(Hình|Figure) 1\. /, "")), width: 95 });
  B.push(tabTitle(tr("Cấu tạo và vật liệu cọc", "Pile geometry and materials")));
  B.push(table([0, 1]));
  // Kiểm tra giai đoạn truyền lực (9.1.11, 9.2.3) là kiểm tra có đánh giá như cẩu lắp: hiện giới hạn và kết quả.
  const hasLim = summary.preRows.some((x) => x[3] !== "—" && x[3] != null && x[3] !== "");
  const preRows = summary.preRows.map(([label, unit, value, lim, res]) => ({ cells: hasLim ? [label, unit, value, lim, res] : [label, unit, value] }));
  B.push(tabTitle(tr("Ứng suất trước và hao tổn", "Prestress and losses")));
  B.push(hasLim
    ? { t: "table", head: [tr("Đại lượng", "Quantity"), tr("Đơn vị", "Unit"), tr("Giá trị", "Value"), tr("Giới hạn", "Limit"), tr("Kết quả", "Result")], cols: [60, 22, 32, 32, 30], align: ["l", "c", "r", "r", "c"], rows: preRows, small: true }
    : { t: "table", head: [tr("Đại lượng", "Quantity"), tr("Đơn vị", "Unit"), tr("Giá trị", "Value")], cols: [70, 30, 40], align: ["l", "c", "r"], rows: preRows, small: true });
  const shearRows = [
    [tr("Bề rộng quy đổi", "Equivalent width"), "b", "mm", e.qs?.b ?? p.bw],
    [tr("Chiều cao làm việc quy đổi", "Equivalent effective depth"), "h_{0}", "mm", e.qs?.h ?? p.hwork],
    [tr("Diện tích đai hữu hiệu", "Effective link area"), "A_{sw}", "mm²", p.Asw],
    [tr("Bước đai", "Link spacing"), "s_{w}", "mm", p.sw],
    [tr("Cường độ đai", "Link strength"), "R_{sw}", "MPa", p.Rsw],
    ...(e.qj ? [
      [tr("Fc cho Qu JIS", "Fc for Qu JIS") + (e.qj.vn ? " (= R_{b})" : ""), "F_{c}", "MPa", e.qj.Fc],
      [tr("Ứng suất nén trước hữu hiệu cho Qu JIS", "Effective precompression for Qu JIS"), "σ_{e}", "MPa", e.qj.se],
      ["M/Qd", "—", "—", e.qj.mqd],
    ] : []),
    [tr("Giới hạn bề rộng nứt ngắn hạn", "Short-term crack width limit"), "[a]_{S}", "mm", p.wS],
    [tr("Giới hạn bề rộng nứt dài hạn", "Long-term crack width limit"), "[a]_{L}", "mm", p.wD],
  ].filter((x) => x[4] != null && x[4] !== "");
  if (shearRows.length) {
    B.push(tabTitle(tr("Thông số tính cắt và nứt", "Shear and cracking data")));
    B.push({ t: "table", head: L.th, cols: [12, 85, 25, 20, 33], align: ["c", "l", "c", "c", "r"], small: true,
      rows: shearRows.map(([n, sy, u, v], i) => ({ cells: [String(i + 1), n, sy, u, f(v, sy === "[a]_{S}" || sy === "[a]_{L}" ? 2 : 1)] })) });
  }

  // 3. Kết quả ------------------------------------------------------------
  B.push({ t: "h1", s: "3. " + tr("KẾT QUẢ TÍNH TOÁN", "CALCULATION RESULTS"), minSpace: 80 });
  B.push({ t: "h2", s: "3.1. " + tr("Giới hạn tiết diện", "Section limits") });
  B.push(table([2]));
  const series = summary.series;
  const keyTable = (list, key, unit) => ({
    t: "table", small: true, keep: true, cols: [46, 24, 24, 24, 24, 24], align: ["l", "r", "r", "r", "r", "r"],
    head: [tr("Đường", "Curve"), tr("Đầu kéo N (kN)", "Tension end N (kN)"), `${key} ${tr("tại", "at")} N = 0 (${unit})`, `${key}_{max} (${unit})`, `N ${tr("tại", "at")} ${key}_{max} (kN)`, tr("Đầu nén N (kN)", "Compression end N (kN)")],
    rows: list.map((s) => ({ s, k: keyPoints(s.points, key === "Q" ? "capacity" : "M") })).filter((x) => x.k)
      .map(({ s, k }) => ({ cells: [s.id + " · " + s.label, f(k.Nmin, 0), f(k.at0, 1), f(k.max, 1), f(k.Nat, 0), f(k.Nmax, 0)] })),
  });
  const chart = (list, cap) => ({ t: "fig", fig: interaction(list), width: 160, caption: figCap(cap) });
  const nm = series.filter((s) => /^I/.test(s.id));
  let sub = 1;
  B.push({ t: "h2", s: `3.${++sub}. ` + tr("Biểu đồ tương tác N–M", "N–M interaction diagram"), minSpace: 120 });
  B.push(chart(nm, tr("N–M · I sức kháng, II hình thành nứt · S ngắn hạn, L dài hạn", "N–M · I strength, II cracking · S short term, L long term")));
  B.push(tabTitle(tr("Giá trị tại các điểm đặc biệt của đường N–M", "Values at characteristic points of the N–M curves")));
  B.push(keyTable(nm, "M", "kN·m"));
  const w = series.filter((s) => /^W/.test(s.id));
  if (w.length) {
    B.push({ t: "h2", s: `3.${++sub}. ` + tr("Giới hạn bề rộng vết nứt", "Crack width boundaries"), minSpace: 120 });
    B.push(chart(w, w.map((s) => s.id + " · " + s.label).join(" / ")));
    B.push(tabTitle(tr("Giá trị tại các điểm đặc biệt của đường W", "Values at characteristic points of the W curves")));
    B.push(keyTable(w, "M", "kN·m"));
  }
  const q = series.filter((s) => /^Q/.test(s.id));
  if (q.length) {
    B.push({ t: "h2", s: `3.${++sub}. ` + tr("Biểu đồ khả năng chịu cắt N–Q", "N–Q shear diagram"), minSpace: 120 });
    B.push(chart(q, q.map((s) => s.id + " · " + s.label).join(" / ")));
    B.push(tabTitle(tr("Giá trị tại các điểm đặc biệt của đường N–Q", "Values at characteristic points of the N–Q curves")));
    B.push(keyTable(q, "Q", "kN"));
  }
  if (!r.designOnly) {
    B.push({ t: "h2", s: `3.${++sub}. ` + tr("Kiểm tra theo tổ hợp nội lực", "Checks for the entered actions") });
    for (const b of summary.tables) B.push(b.t === "h1" ? { t: "p", s: `**${b.s}**` } : b);
    if (summary.loadRows.length) B.push({ t: "table", head: summary.head, cols: [42, 16, 22, 22, 22], align: ["l", "c", "r", "r", "c"], small: true, rows: summary.loadRows.map((cells) => ({ cells })) });
  }

  // 4. Kết luận -----------------------------------------------------------
  B.push({ t: "h1", s: "4. " + tr("KẾT LUẬN", "CONCLUSION"), minSpace: 80 });
  B.push({ t: "p", s: tr("Khả năng chịu lực của tiết diện cọc ", "Section resistance of pile ") + designTitle + ":" });
  const kp = (id, key = "M") => { const s = series.find((x) => x.id === id); return s ? keyPoints(s.points, key) : null; };
  const IS = kp("I-S"), IL = kp("I-L"), CR = kp("II"), QS = kp("Q-S", "capacity"), QL = kp("Q-L", "capacity"), QJ = kp("Q-JIS", "capacity");
  const res = [
    [tr("Khả năng chịu kéo đúng tâm (52)", "Concentric tensile resistance (52)"), "N_{u,t}", "kN", e.Nut],
    [tr("Lực kéo hình thành vết nứt (165)", "Cracking tensile force (165)"), "N_{crc}", "kN", e.Ncrc],
    [tr("Nén đều ngắn hạn", "Uniform compression, short term"), "N_{0}", "kN", r.max],
    [tr("Uốn thuần ngắn hạn (N = 0)", "Pure bending, short term (N = 0)"), "M_{0,S}", "kN·m", IS?.at0],
    [tr("Uốn thuần dài hạn (N = 0)", "Pure bending, long term (N = 0)"), "M_{0,L}", "kN·m", IL?.at0],
    [tr("Moment lớn nhất ngắn hạn", "Maximum moment, short term"), "M_{max,S}", "kN·m", IS?.max],
    [tr("Moment hình thành nứt (N = 0)", "Cracking moment (N = 0)"), "M_{crc}", "kN·m", CR?.at0],
    [tr("Lực cắt ngắn hạn (N = 0)", "Shear, short term (N = 0)"), "Q_{S}", "kN", QS?.at0],
    [tr("Lực cắt dài hạn (N = 0)", "Shear, long term (N = 0)"), "Q_{L}", "kN", QL?.at0],
    [tr("Lực cắt Qu JIS (N = 0)", "Shear Qu JIS (N = 0)"), "Q_{u,JIS}", "kN", QJ?.at0],
  ].filter((x) => Number.isFinite(x[3]));
  B.push({ t: "table", head: L.th, cols: [12, 90, 22, 22, 29], align: ["c", "l", "c", "c", "r"], summary: true, keep: true,
    rows: res.map(([n, sy, u, v], i) => ({ cells: [String(i + 1), n, sy, u, f(v, 1)] })) });
  return B;
}
