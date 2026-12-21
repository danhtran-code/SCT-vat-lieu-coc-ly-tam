// Nội dung báo cáo (theo sheet "TM" tiếng Việt và "Report_E" tiếng Anh của file gốc),
// dựng thành danh sách khối để vẽ ra HTML (xem trước) và PDF.
import { fmt } from "./fmt.js";
import { GROUPS, STD_ROWS, COEFS, getVal, unitText } from "./rows.js";
import { sectionFigure, mnFigure, interaction } from "./figures.js";

const T = {
  vi: {
    title1: "TÍNH TOÁN THÔNG SỐ KỸ THUẬT CỌC BÊ TÔNG LY TÂM",
    title2: "THEO TCVN 7888:2014",
    info: { company: "Đơn vị", project: "Công trình / dự án", pile: "Loại cọc", author: "Người lập", checker: "Người kiểm tra", date: "Ngày" },
    s1: "THÔNG SỐ TÍNH TOÁN",
    s1p: "Các thông số về hình dạng, cấu tạo và vật liệu cọc như bảng bên dưới.",
    figSec: "Hình 1. Mặt cắt ngang cọc",
    th: ["TT", "Thông số", "Ký hiệu", "Đơn vị", "Giá trị"],
    s2: "TÍNH TOÁN KHẢ NĂNG CHỊU TẢI DỌC TRỤC",
    s21: "Khả năng chịu nén",
    s21p: "Khả năng chịu nén dọc trục dài hạn R_{al} và ngắn hạn R_{as} xác định theo các công thức sau:",
    longTerm: "Khả năng chịu tải nén dọc trục dài hạn:",
    shortTerm: "Khả năng chịu tải nén dọc trục ngắn hạn:",
    where: "Trong đó:",
    alpha: (a, f) => `α là hệ số an toàn, lấy bằng ${a} khi σ_{cu} = ${f} MPa (α = 4 khi σ_{cu} < 80 MPa; α = 3.5 khi σ_{cu} ≥ 80 MPa);`,
    Ao: "A_{o} là tiết diện ngang của cọc;",
    kRa: (k) => `hệ số điều chỉnh R_{al} = ${k}.`,
    pmax: "Theo TCVN 7888:2014, sức chịu tải làm việc thực tế tối đa của cọc khi đưa vào thi công không vượt quá 80 % sức chịu tải làm việc ngắn hạn theo vật liệu cọc:",
    s22: "Khả năng chịu kéo",
    s22p: "Bảng R5 lấy mốc kéo Ts khi lực kéo triệt tiêu lực nén trước hữu hiệu.",
    s3: "TÍNH TOÁN KHẢ NĂNG CHỊU CẮT CỦA CỌC",
    s3p: "Khả năng chịu cắt của cọc xác định theo công thức của Hiệp hội Bê tông Nhật Bản:",
    I: "I là moment quán tính của tiết diện cọc:",
    So: "S_{o} là moment tĩnh lớn nhất của tiết diện cọc đối với trục trung hòa:",
    rr: "r_{o}, r_{i} là bán kính ngoài và bán kính trong của cọc; φ là hệ số, lấy bằng 0.5.",
    s4: "TÍNH TOÁN KHẢ NĂNG CHỊU UỐN",
    s41: "Ứng suất căng tính toán của thép",
    s41p: "Ứng suất căng tính toán của thép xác định theo công thức sau:",
    spi: "σ_{pi} là ứng suất căng ban đầu của thép, xác định theo điều kiện:",
    nn: "n là hệ số quy đổi, n = E_{p}/E_{c}; A_{p} là tổng tiết diện các thanh thép; A_{c} là tiết diện của bê tông cọc.",
    s42: "Ứng suất hữu hiệu trong bê tông",
    s42p: "Ứng suất hữu hiệu trong cọc được xác định theo Phụ lục A – TCVN 7888:2014 như sau:",
    a: "a. Tổn hao ứng suất do chùng ứng suất",
    b: "b. Tổn hao ứng suất do từ biến và co ngót",
    scpt: "σ_{cpt} là ứng suất căng tác dụng lên bê tông:",
    c: "c. Ứng suất căng hữu hiệu của thanh thép",
    d: "d. Ứng suất hữu hiệu trong bê tông",
    sceChk: (v, s, cls, ok) => `So sánh với ứng suất hữu hiệu quy định cho cọc loại ${cls}: σ_{ce,tc} = ${s} MPa, chênh lệch ${v} — **${ok ? "Thỏa mãn" : "Không thỏa (thấp hơn quá 5 %)"}**.`,
    s43: "Moment kháng uốn nứt của cọc",
    s43p: "Moment kháng uốn nứt của cọc xác định theo công thức:",
    Ze: "Z_{e} là moment kháng uốn của tiết diện quy đổi, Z_{e} = 2I_{e}/D_{o}; I_{e} là moment quán tính của tiết diện quy đổi:",
    kMcr: (k) => `k_{cr} = ${k} là hệ số điều chỉnh moment nứt (theo bảng tính gốc).`,
    mcrChk: (m, s, cls, r, ok) => `So sánh với moment uốn nứt quy định cho cọc loại ${cls}: M_{cr,tc} = ${s} kNm; M_{cr}/M_{cr,tc} = ${r} — **${ok ? "Thỏa mãn" : "Không thỏa TCVN"}**.`,
    s44: "Moment kháng uốn cực hạn của cọc",
    s44p1: "Moment kháng uốn cực hạn được xác định qua biểu đồ quan hệ M-N với giả thiết tại thời điểm cọc chịu tải cực hạn thì biến dạng của bê tông đạt giá trị biến dạng cho phép ε_{cu} = ",
    s44p2: "Chia mặt cắt cọc thành nhiều lớp và xác định các cặp tổ hợp N-M cực hạn như sau:",
    s44w: "A_{si} là tiết diện của các thanh thép lớp thứ i; f_{si} là ứng suất trong các thanh thép lớp thứ i; y là cánh tay đòn của hợp lực bê tông vùng chịu nén so với trọng tâm cọc; vùng nén bê tông quy đổi có chiều sâu 0.9x với ứng suất 0.85σ_{cu}; thép được quy đổi thành 40 thanh phân bố đều trên vòng D_{p}, hệ số vật liệu thép γ_{m} = ",
    figMN: "Hình 2. Biểu đồ tương tác M-N trạng thái cực hạn",
    mnHead: ["Điểm", "Lực dọc N (kN)", "Trục trung hòa x (mm)", "Moment M (kNm)"],
    muChk: (ratio, req, cls, ok) => `Giá trị moment kháng uốn cực hạn tính toán không được nhỏ hơn ${req} lần moment kháng uốn nứt cho cọc loại ${cls}: M_{u}/M_{cr} = ${ratio} — **${ok ? "Thỏa mãn" : "Không thỏa TCVN"}**.`,
    s5: "KIỂM TRA NỨT KHI CẨU LẮP, VẬN CHUYỂN CỌC",
    s5p: (L, n, SF) => `Chiều dài cọc L_{c} = ${L} m, số lớp cọc chất chồng n = ${n}, hệ số an toàn yêu cầu [K] = ${SF}. Trọng lượng 1 m dài cọc q_{c} = A_{o}·γ_{bt}:`,
    trHead: ["Trường hợp", "Moment (kNm)", "K = M_{cr}/M", "Đánh giá"],
    tr: ["Cẩu móc C tại 2 đầu cọc: M_{1} = q_{c}L^{2}/8", "Xếp chồng, kê 2 gối tại L/5: M_{2} = n·0.025q_{c}L^{2}", "Cẩu nâng 1 đầu tại L/3: M_{3} = q_{c}L^{2}/18"],
    trBad: ["Không đảm bảo – không cẩu bằng móc C tại hai đầu cọc", "Không đảm bảo", "Không đảm bảo"],
    s6: "KẾT QUẢ TÍNH TOÁN",
    s6p: "Kết quả tính toán khả năng chịu tải theo vật liệu cọc bê tông ly tâm được tóm tắt như bảng sau, chi tiết xem bảng tính toán kèm theo.",
    resHead: ["TT", "Thông số", "Ký hiệu", "Đơn vị", "Giá trị", "Ghi chú"],
    res: ["Khả năng chịu nén dọc trục ngắn hạn", "Khả năng chịu nén dọc trục dài hạn", "Tải thi công lớn nhất", "Khả năng chịu kéo dọc trục", "Khả năng chịu cắt", "Moment kháng uốn nứt", "Moment kháng uốn cực hạn"],
    ok: "Thỏa mãn", nok: "Không thỏa TCVN",
    app: "PHỤ LỤC – BẢNG TÍNH CHI TIẾT",
    appHead: ["TT", "Thông số", "Ký hiệu", "Đơn vị", "Giá trị", "Kiểm tra"],
    coefs: "Hệ số tính toán", stds: "Giá trị quy định theo TCVN 7888:2014",
    srcNote: "Ghi chú: giá trị t, D_{p}, N_{1}, Ø_{pc} lấy theo bảng thông số cọc điển hình TCVN 7888:2014 trừ khi người dùng nhập khác.",
  },
  en: {
    title1: "BEARING CAPACITY OF SPUN PRESTRESSED CONCRETE PILE BY MATERIAL",
    title2: "ACCORDING TO TCVN 7888:2014",
    info: { company: "Company", project: "Project", pile: "Pile type", author: "Prepared by", checker: "Checked by", date: "Date" },
    s1: "PILE SPECIFICATION",
    s1p: "The geometry, reinforcement and material properties of the pile are given in the table below.",
    figSec: "Figure 1. Pile cross-section",
    th: ["No.", "Parameters", "Symbol", "Unit", "Value"],
    s2: "CALCULATION OF AXIAL LOAD-BEARING CAPACITY",
    s21: "Compressive capacity",
    s21p: "The long-term axial compressive capacity R_{al} and short-term R_{as} are determined by the following formulas:",
    longTerm: "Long-term axial compressive capacity:",
    shortTerm: "Short-term axial compressive capacity:",
    where: "Where:",
    alpha: (a, f) => `α is the safety factor, taken as ${a} for σ_{cu} = ${f} MPa (α = 4 when σ_{cu} < 80 MPa; α = 3.5 when σ_{cu} ≥ 80 MPa);`,
    Ao: "A_{o} is the cross-sectional area of the pile;",
    kRa: (k) => `adjustment factor for R_{al} = ${k}.`,
    pmax: "According to TCVN 7888:2014, the maximum working load of the pile during construction shall not exceed 80 % of the short-term axial capacity governed by the pile material:",
    s22: "Tensile capacity",
    s22p: "Ts denotes the axial load cancelling effective prestress in R5.",
    s3: "CALCULATION OF PILE SHEAR CAPACITY",
    s3p: "The shear capacity of the pile is determined according to the formula of the Japan Concrete Institute:",
    I: "I is the moment of inertia of the pile section:",
    So: "S_{o} is the first moment of area of the pile section about the neutral axis:",
    rr: "r_{o}, r_{i} are the outer and inner radii of the pile; φ is a coefficient taken as 0.5.",
    s4: "CALCULATION OF FLEXURAL CAPACITY",
    s41: "Design tensile stress of steel",
    s41p: "The design prestressing stress of the PC-bars is determined by the following equation:",
    spi: "σ_{pi} is the initial prestressing stress of the PC-bars, determined by:",
    nn: "n is the modular ratio, n = E_{p}/E_{c}; A_{p} is the total area of PC-bars; A_{c} is the area of pile concrete.",
    s42: "Effective stress in concrete",
    s42p: "The effective stress in the pile is determined according to Appendix A – TCVN 7888:2014 as follows:",
    a: "a. Loss due to relaxation",
    b: "b. Loss due to creep and shrinkage",
    scpt: "σ_{cpt} is the prestressing stress acting on the concrete:",
    c: "c. Effective stress in prestressing steel",
    d: "d. Effective stress in concrete",
    sceChk: (v, s, cls, ok) => `Compared with the specified effective prestress for class ${cls}: σ_{ce,tc} = ${s} MPa, difference ${v} — **${ok ? "Satisfied" : "Not satisfied (more than 5 % lower)"}**.`,
    s43: "Cracking moment capacity of the pile",
    s43p: "The cracking moment capacity of the pile is determined by:",
    Ze: "Z_{e} is the section modulus of the transformed section, Z_{e} = 2I_{e}/D_{o}; I_{e} is the moment of inertia of the transformed section:",
    kMcr: (k) => `k_{cr} = ${k} is the adjustment factor for the cracking moment (as in the original calculation sheet).`,
    mcrChk: (m, s, cls, r, ok) => `Compared with the specified cracking moment for class ${cls}: M_{cr,tc} = ${s} kNm; M_{cr}/M_{cr,tc} = ${r} — **${ok ? "Satisfied" : "Not satisfied"}**.`,
    s44: "Ultimate flexural capacity of the pile",
    s44p1: "The ultimate bending moment is determined from the M–N interaction diagram, assuming that at the ultimate limit state the concrete strain reaches the allowable ultimate strain ε_{cu} = ",
    s44p2: "The pile cross-section is divided into layers and the ultimate N–M combinations are determined as follows:",
    s44w: "A_{si} is the area of PC-bars in layer i; f_{si} is the stress in PC-bars of layer i; y is the distance from the centroid of the concrete compression force to the pile centroid; the equivalent compression block has depth 0.9x and stress 0.85σ_{cu}; the PC-bars are converted into 40 equal bars evenly spaced on D_{p}, steel material factor γ_{m} = ",
    figMN: "Figure 2. Ultimate M-N interaction diagram",
    mnHead: ["Point", "Axial force N (kN)", "Neutral axis x (mm)", "Moment M (kNm)"],
    muChk: (ratio, req, cls, ok) => `The calculated ultimate bending moment shall not be less than ${req} times the cracking moment for class ${cls}: M_{u}/M_{cr} = ${ratio} — **${ok ? "Satisfied" : "Not satisfied"}**.`,
    s5: "CRACKING CHECK DURING LIFTING AND TRANSPORTATION",
    s5p: (L, n, SF) => `Pile length L_{c} = ${L} m, number of stacked layers n = ${n}, required safety factor [K] = ${SF}. Self-weight per metre q_{c} = A_{o}·γ_{c}:`,
    trHead: ["Case", "Moment (kNm)", "K = M_{cr}/M", "Assessment"],
    tr: ["Lifting with C-hooks at both ends: M_{1} = q_{c}L^{2}/8", "Stacking on two supports at L/5: M_{2} = n·0.025q_{c}L^{2}", "One-point lifting at L/3: M_{3} = q_{c}L^{2}/18"],
    trBad: ["Not satisfied – do not lift with C-hooks at both ends", "Not satisfied", "Not satisfied"],
    s6: "CALCULATION RESULTS",
    s6p: "The load-bearing capacity of the spun concrete pile governed by material strength is summarized below. Detailed calculations are given in the attached calculation sheet.",
    resHead: ["No.", "Parameters", "Symbol", "Unit", "Value", "Note"],
    res: ["Short-term axial compressive capacity", "Long-term axial compressive capacity", "Maximum construction load", "Axial tensile capacity", "Shear capacity", "Cracking bending moment", "Ultimate bending moment"],
    ok: "Satisfied", nok: "Not satisfied",
    app: "APPENDIX – DETAILED CALCULATION SHEET",
    appHead: ["No.", "Parameters", "Symbol", "Unit", "Value", "Check"],
    coefs: "Calculation factors", stds: "Specified values according to TCVN 7888:2014",
    srcNote: "Note: t, D_{p}, N_{1}, Ø_{pc} are taken from the typical pile table of TCVN 7888:2014 unless entered by the user.",
  },
};

export function texts(lang) { return T[lang] || T.vi; }

const pct = (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(1)} %`;

export function checkText(r, chk, lang) {
  const L = texts(lang);
  const c = r.checks[chk];
  if (!c) return "";
  const ok = c.ok ? L.ok : L.nok;
  if (chk === "sce") return `${pct(c.ratio)} · ${ok}`;
  if (chk === "Mu") return `Mu/Mcr = ${fmt(c.ratio, 2)} · ${ok}`;
  if (chk === "Mcr") return `Mcr/Mcr,tc = ${fmt(c.ratio, 2)} · ${ok}`;
  if (chk === "Qs") return `Qs/Qtc = ${fmt(c.ratio, 2)} · ${ok}`;
  return `K = ${fmt(c.ratio, 2)} · ${c.ok ? "OK" : lang === "en" ? "Not satisfied" : "Không đảm bảo"}`;
}

export function r5Tension(r,lang="vi") {
  const en=lang==="en",d=r.mn.demand;
  const note=en?"Negative N denotes tension. The extension beyond −Ts uses the R5 steel law. It is not an allowable tensile load under TCVN 7888. Verify anchorage and joints separately."
    :"N âm là kéo. Đoạn sau −Ts dùng quan hệ ứng suất của thép R5. Nmin không phải tải kéo cho phép theo TCVN 7888. Kiểm tra riêng neo và mối nối.";
  const lines=[{t:"note",s:note},{t:"eq",lines:["N_{min} = −A_{p}·σ_{pu}/(1000·γ_{m}) = "+fmt(r.mn.Nmin)+" kN"]}];
  if (r.mn.originalMax != null) lines.push({t:"note",s:en
    ?`Compression end: the curve continues from the last point of the original sheet (AB39, N = ${fmt(r.mn.originalMax,1)} kN) to N_{0} = ${fmt(r.mn.Nmax,1)} kN as x tends to infinity (uniform compression, M = 0).`
    :`Đầu nén: đường cong nối tiếp từ điểm cuối của bảng tính gốc (AB39, N = ${fmt(r.mn.originalMax,1)} kN) tới N_{0} = ${fmt(r.mn.Nmax,1)} kN khi x tiến tới vô cùng (nén đều, M = 0).`});
  if(d){
    const label=d.limit==null?(en?"Outside N range":"Ngoài miền N"):d.M>d.limit?(en?"Moment exceeded":"Vượt M"):(en?"Inside curve":"Trong đường bao");
    const axial=d.exceedsTs?(en?"Beyond −Ts":"Vượt mốc −Ts"):"—";
    lines.push({t:"table",head:["N (kN)","|M| (kN·m)","Mu (kN·m)","N–M","Ts"],cols:[28,30,30,40,35],align:["r","r","r","c","c"],
      rows:[{cells:[fmt(d.N),fmt(d.M),fmt(d.limit),label,axial]}]});
  }
  const series={id:"R5",color:"#075586",points:r.mn.points.filter(pt=>pt.N<=0),
    demands:d?.N<0?[{...d,code:"N–M"}]:[],signLabel:en?"N < 0 tension":"N < 0 kéo"};
  lines.push({t:"fig",fig:interaction([series]),width:140,caption:en?"R5 · Tensile branch":"R5 · Miền kéo và kéo lệch tâm"});
  return lines;
}

export function buildReport(r, info, lang = "vi") {
  const L = texts(lang);
  const p = r.p;
  const B = [];
  const f = fmt;
  const E = (v) => f(v, "e");

  B.push({ t: "title", lines: [L.title1, L.title2] });
  const inf = [];
  for (const k of ["company", "project", "pile", "author", "checker", "date"]) if (info[k]) inf.push([L.info[k], info[k]]);
  if (inf.length) B.push({ t: "info", rows: inf });

  // 1 ------------------------------------------------------------------
  B.push({ t: "h1", s: `1. ${L.s1}` });
  B.push({ t: "p", s: L.s1p });
  B.push({ t: "fig", fig: sectionFigure(r, lang), caption: L.figSec, width: 105 });
  const rows = [];
  const letters = ["A", "B", "C"];
  GROUPS.slice(0, 3).forEach((g, gi) => {
    rows.push({ group: true, cells: [letters[gi], g[lang]] });
    g.rows.forEach((row, i) => rows.push({ cells: [String(i + 1), row[lang], row.sym, unitText(row.unit, lang), f(getVal(r, row.key), row.dec)] }));
  });
  B.push({ t: "table", cols: [12, 88, 22, 22, 31], align: ["c", "l", "c", "c", "r"], head: L.th, rows });
  B.push({ t: "note", s: L.srcNote });

  // 2 ------------------------------------------------------------------
  B.push({ t: "h1", s: `2. ${L.s2}` });
  B.push({ t: "h2", s: `2.1. ${L.s21}` });
  B.push({ t: "p", s: L.s21p });
  B.push({ t: "p", s: `– ${L.longTerm}` });
  const kRa = Number(p.kRa) !== 1 ? ` × ${p.kRa}` : "";
  B.push({ t: "eq", lines: [
    `R_{al} = (\\f{σ_{cu}}{α} − \\f{σ_{ce}}{4})·A_{o}${kRa ? "·k_{Ra}" : ""}`,
    `= (\\f{${f(r.fcu, 1)}}{${r.alpha}} − \\f{${f(r.sce, 2)}}{4}) × ${f(r.Ao, 0)} × 10^{-3}${kRa} = **${f(r.Ral, 1)} kN**`,
  ] });
  B.push({ t: "p", s: `– ${L.shortTerm}` });
  B.push({ t: "eq", lines: [`R_{as} = 2R_{al} = 2 × ${f(r.Ral, 1)} = **${f(r.Ras, 1)} kN**`] });
  B.push({ t: "p", s: L.where });
  B.push({ t: "li", s: L.alpha(r.alpha, f(r.fcu, 0)) });
  B.push({ t: "li", s: L.Ao + (kRa ? " " + L.kRa(p.kRa) : "") });
  B.push({ t: "p", s: L.pmax });
  B.push({ t: "eq", lines: [`P_{max} ≤ 0.8R_{as} = 0.8 × ${f(r.Ras, 1)} = **${f(r.Pmax, 1)} kN**`] });
  B.push({ t: "h2", s: `2.2. ${L.s22}` });
  B.push({ t: "p", s: L.s22p });
  B.push({ t: "eq", lines: [`T_{s} = σ_{ce}·A_{c} = ${f(r.sce, 2)} × ${f(r.Ac, 0)} × 10^{-3} = **${f(r.Ts, 1)} kN**`] });

  // 3 ------------------------------------------------------------------
  B.push({ t: "h1", s: `3. ${L.s3}` });
  B.push({ t: "p", s: L.s3p });
  B.push({ t: "eq", lines: [`Q_{s} = \\f{2tI}{S_{o}}·\\f{1}{2}·√((σ_{ce} + 2φσ_{t})^{2} − σ_{ce}^{2})`] });
  B.push({ t: "p", s: L.where });
  B.push({ t: "li", s: L.I });
  B.push({ t: "eq", lines: [`I = \\f{π}{4}(r_{o}^{4} − r_{i}^{4}) = \\f{π}{4}(${f(r.ro, 1)}^{4} − ${f(r.ri, 1)}^{4}) = ${E(r.I)} mm^{4}`] });
  B.push({ t: "li", s: L.So });
  B.push({ t: "eq", lines: [`S_{o} = \\f{2}{3}(r_{o}^{3} − r_{i}^{3}) = \\f{2}{3}(${f(r.ro, 1)}^{3} − ${f(r.ri, 1)}^{3}) = ${E(r.So)} mm^{3}`] });
  B.push({ t: "li", s: L.rr });
  B.push({ t: "eq", lines: [
    `Q_{s} = \\f{2 × ${f(r.t, 0)} × ${E(r.I)}}{${E(r.So)}} × \\f{1}{2} × √((${f(r.sce, 2)} + 2 × 0.5 × ${f(r.st, 2)})^{2} − ${f(r.sce, 2)}^{2}) × 10^{-3}`,
    `= **${f(r.Qs, 1)} kN**`,
  ] });
  if (r.checks.Qs) {
    B.push({ t: "p", s: `${lang === "en" ? "Specified shear force" : "Lực cắt quy định theo TCVN 7888"}: Q_{tc} = ${f(r.std.Q, 1)} kN; Q_{s}/Q_{tc} = ${f(r.checks.Qs.ratio, 2)} — **${r.checks.Qs.ok ? L.ok : L.nok}**.` });
  }

  // 4 ------------------------------------------------------------------
  B.push({ t: "h1", s: `4. ${L.s4}` });
  B.push({ t: "h2", s: `4.1. ${L.s41}` });
  B.push({ t: "p", s: L.s41p });
  B.push({ t: "eq", lines: [`σ_{pt} = \\f{σ_{pi}(1 − k/2)}{1 + n(A_{p}/A_{c})}`] });
  B.push({ t: "p", s: L.where });
  B.push({ t: "li", s: L.spi });
  B.push({ t: "eq", lines: [`σ_{pi} = min(0.8σ_{py}; ${p.kpi}σ_{pu}) = min(${f(0.8 * r.fpy, 1)}; ${f(p.kpi * r.fpu, 1)}) = ${f(r.spi, 1)} MPa`] });
  B.push({ t: "li", s: L.nn });
  B.push({ t: "eq", lines: [
    `n = \\f{${f(r.Ep, 0)}}{${f(r.Ec, 0)}} = ${f(r.n, 3)};   A_{p} = ${f(r.Ap, 1)} mm^{2};   A_{c} = ${f(r.Ac, 0)} mm^{2}`,
    `σ_{pt} = \\f{${f(r.spi, 1)} × (1 − ${r.k}/2)}{1 + ${f(r.n, 3)} × ${f(r.Ap, 1)}/${f(r.Ac, 0)}} = **${f(r.spt, 1)} MPa**`,
  ] });
  B.push({ t: "h2", s: `4.2. ${L.s42}` });
  B.push({ t: "p", s: L.s42p });
  B.push({ t: "p", s: L.a });
  B.push({ t: "eq", lines: [`Δσ_{r} = 0.5kσ_{pt} = 0.5 × ${r.k} × ${f(r.spt, 1)} = ${f(r.dsr, 2)} MPa`] });
  B.push({ t: "p", s: L.b });
  B.push({ t: "eq", lines: [`Δσ_{pψ} = \\f{nψσ_{cpt} + E_{p}ε_{s}}{1 + n(σ_{cpt}/σ_{pt})(1 + ψ/2)}`] });
  B.push({ t: "li", s: L.scpt });
  B.push({ t: "eq", lines: [
    `σ_{cpt} = σ_{pt}·A_{p}/A_{c} = ${f(r.spt, 1)} × ${f(r.Ap, 1)}/${f(r.Ac, 0)} = ${f(r.scpt, 2)} MPa`,
    `Δσ_{pψ} = \\f{${f(r.n, 3)} × ${r.psi} × ${f(r.scpt, 2)} + ${f(r.Ep, 0)} × ${r.eps_s}}{1 + ${f(r.n, 3)} × (${f(r.scpt, 2)}/${f(r.spt, 1)}) × (1 + ${r.psi}/2)} = ${f(r.dspsi, 2)} MPa`,
  ] });
  B.push({ t: "p", s: L.c });
  B.push({ t: "eq", lines: [`σ_{pe} = σ_{pt} − Δσ_{r} − Δσ_{pψ} = ${f(r.spt, 1)} − ${f(r.dsr, 2)} − ${f(r.dspsi, 2)} = ${f(r.spe, 1)} MPa`] });
  B.push({ t: "p", s: L.d });
  B.push({ t: "eq", lines: [`σ_{ce} = σ_{pe}\\f{A_{p}}{A_{c}} = ${f(r.spe, 1)} × \\f{${f(r.Ap, 1)}}{${f(r.Ac, 0)}} = **${f(r.sce, 2)} MPa**`] });
  B.push({ t: "p", s: L.sceChk(pct(r.sceDev), f(r.std.sce, 0), r.cls, r.checks.sce.ok) });

  B.push({ t: "h2", s: `4.3. ${L.s43}` });
  B.push({ t: "p", s: L.s43p });
  const kc = Number(p.kMcr) !== 1;
  B.push({ t: "eq", lines: [`M_{cr} = ${kc ? "k_{cr}·" : ""}(σ_{bt} + σ_{ce})·Z_{e}`] });
  B.push({ t: "p", s: L.where });
  B.push({ t: "li", s: L.Ze });
  B.push({ t: "eq", lines: [
    `I_{e} = \\f{π}{64}(D_{o}^{4} − D_{i}^{4}) + \\f{n}{2}A_{p}\\f{D_{p}^{2}}{4} = ${E(r.Ie)} mm^{4};   Z_{e} = ${E(r.Ze)} mm^{3}`,
  ] });
  if (kc) B.push({ t: "li", s: L.kMcr(p.kMcr) });
  B.push({ t: "eq", lines: [`M_{cr} = ${kc ? `${p.kMcr} × ` : ""}(${f(r.sbt, 2)} + ${f(r.sce, 2)}) × ${E(r.Ze)} × 10^{-6} = **${f(r.Mcr, 1)} kNm**`] });
  if (r.checks.Mcr) B.push({ t: "p", s: L.mcrChk(f(r.Mcr, 1), f(r.std.Mcr, 1), r.cls, f(r.checks.Mcr.ratio, 2), r.checks.Mcr.ok) });

  B.push({ t: "h2", s: `4.4. ${L.s44}` });
  B.push({ t: "p", s: `${L.s44p1}${p.eps_cu}.` });
  B.push({ t: "p", s: L.s44p2 });
  B.push({ t: "eq", lines: [
    `N_{u} = 0.85σ_{cu}A_{c} + ΣA_{si}f_{si}`,
    `M_{u} = 0.85σ_{cu}A_{c}y + ΣA_{si}f_{si}(0.5h − d_{i})`,
  ] });
  B.push({ t: "p", s: L.where });
  B.push({ t: "li", s: `${L.s44w}${p.gms}.` });
  B.push({ t: "fig", fig: mnFigure(r, lang), caption: L.figMN, width: 165 });
  B.push(...r5Tension(r,lang));
  const mnRows = r.mn.points.map((pt, i) => ({
    bold: Math.abs(pt.N) < 1e-9,
    cells: [String(i + 1), f(pt.N, 1), f(pt.x, 1), f(pt.M, 1)],
  }));
  B.push({ t: "table", cols: [20, 50, 50, 50], align: ["c", "r", "r", "r"], head: L.mnHead, rows: mnRows, keep: true });
  B.push({ t: "p", s: L.muChk(f(r.checks.Mu.ratio, 2), r.std.ratio, r.cls, r.checks.Mu.ok) });

  // 5 ------------------------------------------------------------------
  B.push({ t: "h1", s: `5. ${L.s5}` });
  B.push({ t: "p", s: L.s5p(f(r.L, 2), r.layers, r.SF) });
  B.push({ t: "eq", lines: [`q_{c} = ${f(r.Ao, 0)} × 10^{-6} × ${p.gamma} = ${f(r.qc, 3)} kN/m`] });
  const trRows = ["M1", "M2", "M3"].map((k, i) => ({
    cells: [L.tr[i], f(r[k], 1), f(r.checks[k].ratio, 2), r.checks[k].ok ? "OK" : L.trBad[i]],
  }));
  B.push({ t: "table", cols: [78, 24, 24, 49], align: ["l", "r", "r", "l"], head: L.trHead, rows: trRows });

  // 6 ------------------------------------------------------------------
  B.push({ t: "h1", s: `6. ${L.s6}`, minSpace: 85 });
  B.push({ t: "p", s: L.s6p });
  const note = (k) => (r.checks[k] ? (r.checks[k].ok ? L.ok : L.nok) : "");
  const res = [
    ["Ras", "R_{as}", "kN", r.Ras, ""],
    ["Ral", "R_{al}", "kN", r.Ral, ""],
    ["Pmax", "P_{max}", "kN", r.Pmax, ""],
    ["Ts", "T_{s}", "kN", r.Ts, ""],
    ["Qs", "Q_{s}", "kN", r.Qs, note("Qs")],
    ["Mcr", "M_{cr}", "kNm", r.Mcr, note("Mcr")],
    ["Mu", "M_{u}", "kNm", r.Mu, note("Mu")],
  ].map((x, i) => ({ cells: [String(i + 1), L.res[i], x[1], x[2], f(x[3], 1), x[4]] }));
  B.push({ t: "table", cols: [12, 70, 20, 16, 27, 30], align: ["c", "l", "c", "c", "r", "c"], head: L.resHead, rows: res, summary: true, keep: true });

  // Phụ lục --------------------------------------------------------------
  B.push({ t: "pagebreak" });
  B.push({ t: "h1", s: L.app });
  const ap = [];
  let no = 0;
  for (const g of GROUPS) {
    ap.push({ group: true, cells: ["", g[lang]] });
    for (const row of g.rows) {
      no++;
      ap.push({ cells: [String(no), row[lang], row.sym, unitText(row.unit, lang), f(getVal(r, row.key), row.dec), row.chk ? checkText(r, row.chk, lang) : ""] });
    }
  }
  ap.push({ group: true, cells: ["", L.coefs] });
  for (const c of COEFS) ap.push({ cells: ["", c[lang], "", c.unit, f(Number(p[c.key]), c.dec), ""] });
  ap.push({ group: true, cells: ["", L.stds] });
  for (const s of STD_ROWS) ap.push({ cells: ["", s[lang], s.sym, s.unit, f(getVal(r, s.key), s.dec), ""] });
  B.push({ t: "table", cols: [10, 68, 20, 15, 26, 36], align: ["c", "l", "c", "c", "r", "l"], head: L.appHead, rows: ap, small: true });
  return B;
}
