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
  const tabTitle = (s) => ({ t: "p", s: `**${lang === "en" ? "Table" : "Bảng"} ${++tab}. ${s}**` });
  const notes = summary.notes;
  const pick = (re) => notes.filter((n) => re.test(n));

  // 1. Cơ sở lý thuyết ----------------------------------------------------
  B.push({ t: "h1", s: "1. " + tr("CƠ SỞ LÝ THUYẾT", "THEORETICAL BASIS") });
  B.push({ t: "p", s: tr(
    "Tiết diện cọc ly tâm ứng lực trước tính theo TCVN 5574:2018 điều 9.1–9.3 (cọc PRC có thêm thép thường không căng). Tải ngắn hạn và dài hạn, một vòng thép PC bám dính, uốn một phương. Đơn vị: mm, MPa, kN, kN·m; N dương là nén, âm là kéo.",
    "The spun prestressed pile section is designed to TCVN 5574:2018 clauses 9.1–9.3 (PRC piles include non-prestressed bars). Short- and long-term loading, one ring of bonded PC bars, uniaxial bending. Units: mm, MPa, kN, kN·m; positive N is compression, negative is tension.") });
  B.push({ t: "h2", s: "1.1. " + tr("Đặc trưng tiết diện và lực dọc giới hạn", "Section properties and axial limits") });
  B.push(eq);
  B.push({ t: "h2", s: "1.2. " + tr("TTGH I · Mô hình biến dạng phi tuyến (9.2.4)", "ULS · Nonlinear deformation model (9.2.4)") });
  B.push(model);
  B.push({ t: "li", s: tr("Đường I-S dùng γb1 = 1 (ngắn hạn), I-L dùng R_{b} nhân 0,9 (dài hạn).", "Curve I-S uses γb1 = 1 (short term), I-L uses 0.9·R_{b} (long term).") });
  B.push({ t: "h2", s: "1.3. " + tr("TTGH II · Hình thành và mở rộng vết nứt (9.3)", "SLS · Crack initiation and width (9.3)") });
  for (const s of pick(/^Nứt thẳng góc|^Normal cracks|^W là|^W is/)) B.push({ t: "li", s });
  B.push({ t: "h2", s: "1.4. " + tr("Khả năng chịu cắt · N–Q", "Shear resistance · N–Q") });
  for (const s of pick(/\(88\)|Đường N–Q|N–Q curve|Q-JIS|b, h0 để trống|Blank b, h0/)) B.push({ t: "li", s });
  B.push({ t: "h2", s: "1.5. " + tr("Ứng suất trước", "Prestress") });
  for (const s of pick(/Căng trên bệ|Pretensioned|σsp do người dùng|Effective prestress supplied|RC do co ngót|RC compression|Rbp/)) B.push({ t: "li", s });
  B.push({ t: "h2", s: "1.6. " + tr("Giả thiết và phạm vi", "Assumptions and scope") });
  for (const s of pick(/^N âm là kéo|^Negative N|Kéo đúng tâm|For concentric/)) B.push({ t: "li", s });

  // 2. Thông số đầu vào ---------------------------------------------------
  B.push({ t: "pagebreak" });
  B.push({ t: "h1", s: "2. " + tr("THÔNG SỐ ĐẦU VÀO", "INPUT DATA") });
  B.push({ t: "fig", fig: sec, caption: figCap(L.figSec.replace(/^(Hình|Figure) 1\. /, "")), width: 95 });
  B.push(tabTitle(tr("Cấu tạo và vật liệu cọc", "Pile geometry and materials")));
  B.push(table([0, 1]));
  const preRows = summary.preRows.map(([label, unit, value]) => ({ cells: [label, unit, value] }));
  B.push(tabTitle(tr("Ứng suất trước và hao tổn", "Prestress and losses")));
  B.push({ t: "table", head: [tr("Đại lượng", "Quantity"), tr("Đơn vị", "Unit"), tr("Giá trị", "Value")], cols: [70, 30, 40], align: ["l", "c", "r"], rows: preRows, small: true });
  const shearRows = [
    [tr("Bề rộng quy đổi", "Equivalent width"), "b", "mm", e.qs?.b ?? p.bw],
    [tr("Chiều cao làm việc quy đổi", "Equivalent effective depth"), "h_{0}", "mm", e.qs?.h ?? p.hwork],
    [tr("Diện tích đai hữu hiệu", "Effective link area"), "A_{sw}", "mm²", p.Asw],
    [tr("Bước đai", "Link spacing"), "s_{w}", "mm", p.sw],
    [tr("Cường độ đai", "Link strength"), "R_{sw}", "MPa", p.Rsw],
    [tr("Giới hạn bề rộng nứt ngắn hạn", "Short-term crack width limit"), "[a]_{S}", "mm", p.wS],
    [tr("Giới hạn bề rộng nứt dài hạn", "Long-term crack width limit"), "[a]_{L}", "mm", p.wD],
  ].filter((x) => x[4] != null && x[4] !== "");
  if (shearRows.length) {
    B.push(tabTitle(tr("Thông số tính cắt và nứt", "Shear and cracking data")));
    B.push({ t: "table", head: L.th, cols: [12, 85, 25, 20, 33], align: ["c", "l", "c", "c", "r"], small: true,
      rows: shearRows.map(([n, sy, u, v], i) => ({ cells: [String(i + 1), n, sy, u, f(v, sy === "[a]_{S}" || sy === "[a]_{L}" ? 2 : 1)] })) });
  }

  // 3. Kết quả ------------------------------------------------------------
  B.push({ t: "pagebreak" });
  B.push({ t: "h1", s: "3. " + tr("KẾT QUẢ TÍNH TOÁN", "CALCULATION RESULTS") });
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
  B.push(chart(nm, tr("N–M · I sức kháng, II hình thành nứt · S ngắn hạn, L dài hạn (hai đường II trùng nhau)", "N–M · I strength, II cracking · S short term, L long term (II curves coincide)")));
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
  const IS = kp("I-S"), IL = kp("I-L"), CR = kp("II-S"), QS = kp("Q-S", "capacity"), QL = kp("Q-L", "capacity"), QJ = kp("Q-JIS", "capacity");
  const res = [
    [tr("Kéo đúng tâm (52)", "Concentric tension (52)"), "T_{52}", "kN", e.T52],
    [tr("Kéo gây nứt (165)", "Cracking tension (165)"), "T_{165}", "kN", e.T165],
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
