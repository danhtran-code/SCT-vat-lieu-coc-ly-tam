// Nội dung báo cáo (theo sheet "TM" tiếng Việt và "Report_E" tiếng Anh của file gốc),
// dựng thành danh sách khối để vẽ ra HTML (xem trước) và PDF.
import { fmt } from "./fmt.js";
import { groupsFor, STD_ROWS, COEFS, getVal, unitText } from "./rows.js";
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
    s22p: "Mốc kéo Ts là lực kéo triệt tiêu lực nén trước hữu hiệu.",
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
    s43n: "Khi cọc chịu lực dọc N (nén dương), moment nứt thay đổi tuyến tính theo N, như các giá trị M_{11}, M_{21}, M_{31} của JIS A 5373 Phụ lục E và TCVN 7888 Bảng 5:",
    s43n2: (a, b, c, d) => `Đường nứt được chặn tại hai giao điểm với đường cong cực hạn ở mục 4.4: N = ${a} kN (M = ${b} kNm) và N = ${c} kN (M = ${d} kNm); ngoài đoạn này cọc phá hoại trước khi nứt. Phần N·Z_{e}/A_{e} không nhân hệ số k_{cr}.`,
    s44: "Moment kháng uốn cực hạn của cọc",
    s44p1: (ecu, epu) => `Moment kháng uốn cực hạn xác định từ biểu đồ tương tác M-N, tính theo cách dùng cho cọc bê tông đúc sẵn của JIS A 5373 (Phụ lục E, cũng là nguồn của TCVN 7888 Bảng 5) và sổ tay COPITA 2009: tiết diện phẳng, bê tông không chịu kéo. Trạng thái cực hạn là khi thớ bê tông chịu nén ngoài cùng đạt ε_{cu} = ${ecu} hoặc thép PC chịu kéo đạt ε_{pu} = ${epu}.`,
    s44p2: "Quan hệ ứng suất – biến dạng của vật liệu. Ứng suất trước được xét bằng cách dời gốc: thép PC kéo sẵn σ_{pe}/E_{p}, bê tông nén sẵn σ_{ce}/E_{c}.",
    s44w: (gm, auto) => `σ_{c}, ε_{c} là ứng suất, biến dạng nén của bê tông; σ_{pi}, ε_{pi} là ứng suất, biến dạng kéo của thép PC lớp i; A_{pi} là diện tích thép lớp i (thép quy đổi thành 40 thanh đều trên vòng D_{p}, tương đương ống thành mỏng); y là khoảng cách tới trọng tâm cọc. Diện tích bê tông trừ phần thép chiếm chỗ. Hệ số vật liệu thép γ_{m} = ${gm}${gm === 1 ? " (JIS không dùng hệ số vật liệu)" : ""}.${auto ? " ε_{cu} lấy theo COPITA: 0.0025 với PHC Fc85 và PC, 0.00265 với PHC Fc105." : ""}`,
    figMN: "Hình 2. Biểu đồ tương tác M–N: cực hạn, nứt, cho phép dài hạn và ngắn hạn",
    mnHead: ["Điểm", "Lực dọc N (kN)", "Trục trung hòa x (mm)", "Moment M (kNm)"],
    muChk: (ratio, req, cls, ok, table, mcr) => table
      ? `Theo TCVN 7888:2014 mục 6.6, moment uốn gãy không nhỏ hơn ${req} lần moment uốn nứt quy định ở Bảng 1 cho cọc loại ${cls} (M_{cr,tc} = ${mcr} kNm): M_{u}/M_{cr,tc} = ${ratio} — **${ok ? "Thỏa mãn" : "Không thỏa TCVN"}**.`
      : `Đường kính không có trong Bảng 1 nên so với moment nứt tính toán: M_{u}/M_{cr} = ${ratio} ≥ ${req} — **${ok ? "Thỏa mãn" : "Không thỏa TCVN"}**.`,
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
    prc: (ns, ds, Dr, fy) => `Cọc PRC: thêm ${ns} thanh thép thường Ø${ds} trên vòng D_{r} = ${Dr} mm, σ_{ry} = ${fy} MPa, E_{r} = 200000 MPa. Cách tính theo JP S-601-05 (Japan Pile) mục 2: ứng suất trước dùng tiết diện quy đổi có thép thường A_{c,r} = A_{c} + n_{r}A_{r} (n_{r} = E_{r}/E_{c}); I_{e}, A_{e} cộng thêm (n_{r} − 1)A_{r}; M–N cực hạn có thép thường đàn – dẻo lý tưởng (Hình 3). R_{al}, R_{as} theo Phụ lục B TCVN 7888 không kể thép thường.`,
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
    s22p: "Ts denotes the axial load cancelling the effective prestress.",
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
    s43n: "Under axial force N (compression positive) the cracking moment varies linearly with N, as the values M_{11}, M_{21}, M_{31} of JIS A 5373 Annex E and TCVN 7888 Table 5:",
    s43n2: (a, b, c, d) => `The cracking line is bounded by its two intersections with the ultimate curve of section 4.4: N = ${a} kN (M = ${b} kNm) and N = ${c} kN (M = ${d} kNm); outside this range the pile fails before cracking. The term N·Z_{e}/A_{e} is not multiplied by k_{cr}.`,
    s44: "Ultimate flexural capacity of the pile",
    s44p1: (ecu, epu) => `The ultimate bending moment is taken from the M–N interaction diagram, computed by the method used for precast concrete piles in JIS A 5373 (Annex E, also the source of TCVN 7888 Table 5) and the COPITA 2009 manual: plane sections, no concrete tension. The ultimate state is reached when the extreme compression fibre reaches ε_{cu} = ${ecu} or the PC-bar reaches ε_{pu} = ${epu} in tension.`,
    s44p2: "Material stress–strain relations. Prestress is included by shifting the origin: the PC-bar is pre-strained by σ_{pe}/E_{p} in tension and the concrete by σ_{ce}/E_{c} in compression.",
    s44w: (gm, auto) => `σ_{c}, ε_{c} are the concrete compressive stress and strain; σ_{pi}, ε_{pi} are the tensile stress and strain of PC-bar layer i; A_{pi} is the area of layer i (PC-bars converted into 40 equal bars on D_{p}, equivalent to a thin tube); y is the distance to the pile centroid. The concrete area excludes the bar holes. Steel material factor γ_{m} = ${gm}${gm === 1 ? " (JIS uses no material factor)" : ""}.${auto ? " ε_{cu} follows COPITA: 0.0025 for PHC Fc85 and PC, 0.00265 for PHC Fc105." : ""}`,
    figMN: "Figure 2. M–N interaction diagram: ultimate, cracking, long- and short-term allowable",
    mnHead: ["Point", "Axial force N (kN)", "Neutral axis x (mm)", "Moment M (kNm)"],
    muChk: (ratio, req, cls, ok, table, mcr) => table
      ? `Per TCVN 7888:2014 clause 6.6, the breaking moment shall not be less than ${req} times the cracking moment of Table 1 for class ${cls} (M_{cr,tc} = ${mcr} kNm): M_{u}/M_{cr,tc} = ${ratio} — **${ok ? "Satisfied" : "Not satisfied"}**.`
      : `The diameter is not in Table 1, so the calculated cracking moment is used: M_{u}/M_{cr} = ${ratio} ≥ ${req} — **${ok ? "Satisfied" : "Not satisfied"}**.`,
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
    prc: (ns, ds, Dr, fy) => `PRC pile: ${ns} non-prestressed deformed bars Ø${ds} on D_{r} = ${Dr} mm, σ_{ry} = ${fy} MPa, E_{r} = 200000 MPa. Method per JP S-601-05 (Japan Pile) section 2: prestress uses the transformed area with deformed bars A_{c,r} = A_{c} + n_{r}A_{r} (n_{r} = E_{r}/E_{c}); I_{e}, A_{e} include (n_{r} − 1)A_{r}; the ultimate M–N includes the deformed bars as elastic–perfectly plastic (Fig. 3). R_{al}, R_{as} per Annex B of TCVN 7888 ignore the deformed bars.`,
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
  const j = r.std.src === "jpp";
  if (chk === "Mu") return `${j ? "Mu/Mu,JPP" : c.ref === "table" ? "Mu/Mcr,tc" : "Mu/Mcr"} = ${fmt(c.ratio, 2)} · ${ok}`;
  if (chk === "Mcr") return `${j ? "Mcr/Mc,JPP" : "Mcr/Mcr,tc"} = ${fmt(c.ratio, 2)} · ${ok}`;
  if (chk === "Qs") return `${j ? "Qs/Qu,JPP" : "Qs/Qtc"} = ${fmt(c.ratio, 2)} · ${ok}`;
  return `K = ${fmt(c.ratio, 2)} · ${c.ok ? "OK" : lang === "en" ? "Not satisfied" : "Không đảm bảo"}`;
}

export function r5Tension(r,lang="vi") {
  const en=lang==="en",d=r.mn.demand;
  const note=en?"Negative N denotes tension. The branch beyond −Ts uses the PC-bar law up to ε_{pu}. Nmin is not an allowable tensile load under TCVN 7888. Verify anchorage and joints separately."
    :"N âm là kéo. Đoạn sau −Ts dùng quan hệ ứng suất của thép PC tới ε_{pu}. Nmin không phải tải kéo cho phép theo TCVN 7888. Kiểm tra riêng neo và mối nối.";
  const lines=[{t:"note",s:note},{t:"eq",lines:[(r.prc?"N_{min} = −(A_{p}·σ_{pu}/γ_{m} + A_{r}·σ_{ry})/1000 = ":"N_{min} = −A_{p}·σ_{pu}/(1000·γ_{m}) = ")+fmt(r.mn.Nmin)+" kN"]}];
  lines.push({t:"note",s:en
    ?`Both ends of the curve close at M = 0: N_{min} with all PC-bars at ε_{pu}${r.prc?" (deformed bars yielded)":""}, and N_{0} = ${fmt(r.mn.Nmax,1)} kN with the whole section at ε_{cu} (uniform compression).`
    :`Hai đầu đường cong khép về M = 0: N_{min} khi toàn bộ thép PC đạt ε_{pu}${r.prc?" (thép thường đã chảy)":""}, và N_{0} = ${fmt(r.mn.Nmax,1)} kN khi toàn tiết diện đạt ε_{cu} (nén đều).`});
  if(d){
    const label=d.limit==null?(en?"Outside N range":"Ngoài miền N"):d.M>d.limit?(en?"Moment exceeded":"Vượt M"):(en?"Inside curve":"Trong đường bao");
    const axial=d.exceedsTs?(en?"Beyond −Ts":"Vượt mốc −Ts"):"—";
    const al=(v)=>v==null?(en?"Outside":"Ngoài miền"):d.M>v?(en?"Exceeded":"Vượt"):(en?"Within":"Đạt");
    lines.push({t:"table",head:["N (kN)","|M| (kN·m)","Mu (kN·m)","N–M","Ts","Mal (kN·m)",en?"Long term":"Dài hạn","Mas (kN·m)",en?"Short term":"Ngắn hạn"],
      cols:[20,20,20,26,22,22,20,22,20],align:["r","r","r","c","c","r","c","r","c"],
      rows:[{cells:[fmt(d.N),fmt(d.M),fmt(d.limit),label,axial,fmt(d.Mal),al(d.Mal),fmt(d.Mas),al(d.Mas)]}]});
    lines.push({t:"note",s:en?"Mu is the nominal failure curve (γm = 1, JIS A 5373 / COPITA) and has no safety margin. Compare service actions with the allowable long-term (Mal) and short-term (Mas) curves of JP S-601-05."
      :"Mu là đường phá hoại danh nghĩa (γm = 1, JIS A 5373 / COPITA), chưa có hệ số an toàn. Nội lực sử dụng cần so với đường cho phép dài hạn (Mal) và ngắn hạn (Mas) theo JP S-601-05."});
  }
  const series={id:"M–N",color:"#075586",points:r.mn.points.filter(pt=>pt.N<=0),
    demands:d?.N<0?[{...d,code:"N–M"}]:[],signLabel:en?"N < 0 tension":"N < 0 kéo"};
  lines.push({t:"fig",fig:interaction([series]),width:140,caption:en?"Tensile and eccentric tension branch":"Miền kéo và kéo lệch tâm"});
  return lines;
}

// ---------------------------------------------------------------------- thuyết minh
// Bố cục: 1. Cơ sở lý thuyết (chỉ công thức) → 2. Thông số đầu vào (bảng)
// → 3. Kết quả tính toán (bảng, biểu đồ) → 4. Kết luận.
const N = {
  vi: {
    s1: "CƠ SỞ LÝ THUYẾT",
    s1p: (prc, jpp) => `Cọc bê tông ly tâm ứng lực trước tính theo TCVN 7888:2014 (Phụ lục A, B). Moment uốn cực hạn và quan hệ M–N tính theo cách của JIS A 5373 Phụ lục E và sổ tay COPITA.${prc ? " Cọc PRC (có thép thường không căng) bổ sung theo JP S-601-05 của Japan Pile." : ""}${jpp ? " Cấu tạo và vật liệu lấy theo catalog Japan Pile (JPP)." : ""} Ký hiệu và đơn vị: mm, MPa, kN, kNm; N dương là nén.`,
    t11: "Đặc trưng tiết diện",
    t12: "Ứng suất trước hữu hiệu (TCVN 7888, Phụ lục A)",
    t12user: "Báo cáo dùng σ_{ce} theo hồ sơ (người dùng nhập) thay cho kết quả hao tổn; σ_{pe} suy ngược: σ_{pe} = σ_{ce}·A_{c}'/A_{p}. Các đại lượng hao tổn chỉ để tham khảo.",
    t13: "Khả năng chịu tải dọc trục (TCVN 7888, Phụ lục B)",
    alpha: "α = 4 với cọc PC, α = 3.5 với cọc PHC và NPH; R_{as} là khả năng chịu nén ngắn hạn; P_{max} là tải thi công lớn nhất (80 % R_{as}); T_{s} là lực kéo làm triệt tiêu nén trước.",
    t14: "Khả năng chịu cắt",
    t14p: "Theo công thức của Hiệp hội Bê tông Nhật Bản (ứng suất kéo chính không vượt σ_{t}):",
    t14w: "t là chiều dày thành cọc; r_{o}, r_{i} là bán kính ngoài, trong; φ = 0.5; σ_{t} = k_{t}·σ_{cu} là cường độ chịu kéo dọc trục của bê tông.",
    t15: "Moment kháng uốn nứt",
    t15w: (kc) => `σ_{bt} = k_{bt}·σ_{cu} là cường độ chịu kéo khi uốn của bê tông${kc ? "; k_{cr} là hệ số điều chỉnh moment nứt" : ""}. Khi có lực dọc N, moment nứt thay đổi tuyến tính theo N (JIS A 5373 Phụ lục E, TCVN 7888 Bảng 5). Đường nứt chỉ có nghĩa trong đoạn nằm dưới đường cực hạn; phần N·Z_{e}/A_{e} không nhân k_{cr}.`,
    t16: "Moment kháng uốn cực hạn và biểu đồ tương tác M–N",
    t16mu: "Moment kháng uốn cực hạn M_{u} là moment của biểu đồ M–N tại N = 0 (nhân hệ số k_{Mu} nếu có).",
    tA: "Biểu đồ M–N cho phép dài hạn và ngắn hạn (JP S-601-05)",
    tAphc: "Cọc PC, PHC: tiết diện quy đổi đàn hồi, không nứt. Moment cho phép là giá trị nhỏ hơn giữa điều kiện thớ nén và thớ kéo:",
    tAphcW: (a) => `σ_{ca} = σ_{cu}/α (dài hạn, α = ${a} như mục 1.3), 2σ_{ca} (ngắn hạn); σ_{ta} = σ_{ce}/4 (dài hạn), σ_{ce}/2 (ngắn hạn) là ứng suất kéo cho phép khi uốn.`,
    tAprc: "Cọc PRC: mô hình thớ như mục 1.6 nhưng vật liệu làm việc đàn hồi và bỏ qua bê tông chịu kéo. Trạng thái cho phép đạt khi thớ bê tông nén ngoài cùng tới σ_{ca} hoặc thép thường chịu kéo ngoài cùng tới σ_{ra} (JP S-601-05 mục 2-1 d). JP S-601-05 không quy định ứng suất cho phép của thép PC ở trạng thái này; với tiết diện PRC khác cấu tạo của Japan Pile (σ_{pi} lớn, thép thường cường độ cao), người thiết kế cần kiểm tra thêm ứng suất thép PC σ_{p} = σ_{pe} + E_{p}Δε_{p} không vượt giới hạn đàn hồi:",
    tAprcW: (a, ral, fy) => `σ_{ca} = σ_{cu}/α (dài hạn, α = ${a}), 2σ_{ca} (ngắn hạn); σ_{ra} = ${ral} MPa (dài hạn), σ_{ry} = ${fy} MPa (ngắn hạn).`,
    t17: "Kiểm tra nứt khi cẩu lắp, vận chuyển",
    t17w: "L_{c} là chiều dài cọc; n_{l} là số lớp cọc chất chồng; γ là trọng lượng riêng bê tông; [K] là hệ số an toàn yêu cầu.",
    t18: "Tiêu chí đánh giá",
    critT: (cls) => [
      `σ_{ce} không thấp hơn ứng suất hữu hiệu quy định của cọc loại ${cls} quá 5 % (TCVN 7888 Bảng 1).`,
      "M_{cr} ≥ M_{cr,tc} (TCVN 7888 Bảng 1); khi đường kính không có trong bảng thì không kiểm tra.",
      "M_{u} ≥ k·M_{cr,tc} (TCVN 7888 mục 6.6; k = 1.5 / 1.8 / 2.0 tùy loại cọc); ngoài bảng thì so với M_{cr} tính toán.",
      "Q_{s} ≥ Q_{tc} (TCVN 7888 Bảng 1).",
      "K_{i} = M_{cr}/M_{i} > [K] với ba trường hợp cẩu lắp, xếp cọc.",
    ],
    critJ: (name) => [
      `Cọc tham chiếu ${name} trong catalog Japan Pile. Kết quả tính được so với giá trị catalog: σ_{ce}, M_{cr}, M_{u}${" "}và Q_{s} (JP-PHC) không thấp hơn giá trị catalog quá 5 % (sai khác do mô hình tính).`,
      "R_{al} theo TCVN 7888 và N_{al} của catalog (JP: N_{al} = (σ_{ca} − σ_{ce})·A_{e}) khác định nghĩa, chỉ để tham khảo.",
      "K_{i} = M_{cr}/M_{i} > [K] với ba trường hợp cẩu lắp, xếp cọc.",
    ],
    s2: "THÔNG SỐ ĐẦU VÀO",
    s2p: "Thông số hình học, cốt thép và vật liệu dùng trong tính toán:",
    s2coef: "Hệ số tính toán",
    s2ref: (jpp) => jpp ? "Giá trị tham chiếu theo catalog Japan Pile (JPP), N = 0" : "Giá trị quy định theo TCVN 7888:2014",
    s2user: "σ_{ce} theo hồ sơ",
    s3: "KẾT QUẢ TÍNH TOÁN",
    r31: "Đặc trưng tiết diện",
    r32: "Ứng suất trước và hao tổn",
    r33: "Khả năng chịu lực",
    r33head: ["TT", "Đại lượng", "Ký hiệu", "Đơn vị", "Giá trị", "Yêu cầu", "Tỷ số", "Đánh giá"],
    r34: "Biểu đồ tương tác M–N",
    crHead: ["Đại lượng", "Ký hiệu", "Giá trị"],
    cr: ["Diện tích quy đổi", "Hệ số Z_{e}/A_{e}", "Đầu nứt phía kéo (N; M)", "Đầu nứt phía nén (N; M)"],
    r35: "Cẩu lắp, vận chuyển",
    r36: "So sánh với catalog Japan Pile",
    cmpHead: ["Đại lượng", "Ký hiệu", "Đơn vị", "Tính toán", "Catalog JPP", "Tỷ số"],
    cmp: { sce: "Ứng suất hữu hiệu", Ie: "Moment quán tính quy đổi", Ze: "Moment kháng uốn quy đổi", Mcr: "Moment nứt", Mu: "Moment cực hạn", Qs: "Lực cắt (JP-PHC: Q_{u})", Nal: "Nén dài hạn (định nghĩa khác)", Mal: "Moment cho phép dài / ngắn hạn", Qal: "Lực cắt cho phép dài / ngắn hạn", Qu: "Lực cắt cực hạn PRC (M/Qd = 1.0 / 1.5 / 2.0)", Qas: "Lực cắt ngắn hạn PRC (M/Qd = 1.0 / 1.5 / 2.0)" },
    cmpNote: "Catalog: σ_{bt} = 7.5 MPa (JP-PHC), 6.5 MPa (phần PRC của JP-CPRC); Q_{u} của JP-PHC tương ứng σ_{t} = 5.5 MPa. Khi chọn cọc trong danh mục, ứng dụng điền các giá trị này cùng σ_{ce} của catalog và ε_{cu} = 0.003 (JP-PHC), 0.0035 (JP-CPRC, JP S-601-05 Bảng 1).",
    s4: "KẾT LUẬN",
    s4p: "Kết quả khả năng chịu tải theo vật liệu của cọc:",
    none: "—",
    req: { sce: (v) => `≥ 0.95 × ${v}`, ge: (v) => `≥ ${v}`, gt: (v) => `> ${v}` },
  },
  en: {
    s1: "THEORETICAL BASIS",
    s1p: (prc, jpp) => `Spun prestressed concrete piles are calculated to TCVN 7888:2014 (Annexes A, B). The ultimate moment and the M–N relation follow JIS A 5373 Annex E and the COPITA manual.${prc ? " PRC piles (with non-prestressed deformed bars) follow JP S-601-05 of Japan Pile." : ""}${jpp ? " Geometry and materials are taken from the Japan Pile (JPP) catalogue." : ""} Units: mm, MPa, kN, kNm; positive N is compression.`,
    t11: "Section properties",
    t12: "Effective prestress (TCVN 7888, Annex A)",
    t12user: "The report uses the effective prestress σ_{ce} entered by the user instead of the loss calculation; σ_{pe} is back-calculated: σ_{pe} = σ_{ce}·A_{c}'/A_{p}. Losses are shown for reference only.",
    t13: "Axial load-bearing capacity (TCVN 7888, Annex B)",
    alpha: "α = 4 for PC piles, α = 3.5 for PHC and NPH piles; R_{as} is the short-term compressive capacity; P_{max} is the maximum construction load (80 % of R_{as}); T_{s} is the tension cancelling the prestress.",
    t14: "Shear capacity",
    t14p: "Japan Concrete Institute formula (principal tensile stress not exceeding σ_{t}):",
    t14w: "t is the wall thickness; r_{o}, r_{i} are the outer and inner radii; φ = 0.5; σ_{t} = k_{t}·σ_{cu} is the axial tensile strength of concrete.",
    t15: "Cracking moment",
    t15w: (kc) => `σ_{bt} = k_{bt}·σ_{cu} is the flexural tensile strength of concrete${kc ? "; k_{cr} is the adjustment factor for the cracking moment" : ""}. Under axial force N the cracking moment varies linearly with N (JIS A 5373 Annex E, TCVN 7888 Table 5). The cracking line applies only below the ultimate curve; the term N·Z_{e}/A_{e} is not multiplied by k_{cr}.`,
    t16: "Ultimate moment and M–N interaction diagram",
    t16mu: "The ultimate moment M_{u} is the moment of the M–N diagram at N = 0 (multiplied by k_{Mu} if any).",
    tA: "Allowable M–N diagrams, long term and short term (JP S-601-05)",
    tAphc: "PC and PHC piles: elastic uncracked transformed section. The allowable moment is the smaller of the compression-fibre and tension-fibre conditions:",
    tAphcW: (a) => `σ_{ca} = σ_{cu}/α (long term, α = ${a} as in 1.3), 2σ_{ca} (short term); σ_{ta} = σ_{ce}/4 (long term), σ_{ce}/2 (short term) is the allowable flexural tensile stress.`,
    tAprc: "PRC piles: fibre model as in 1.6 with elastic materials and no concrete tension. The allowable state is reached when the extreme compression fibre reaches σ_{ca} or the extreme tensile deformed bar reaches σ_{ra} (JP S-601-05 section 2-1 d). JP S-601-05 gives no allowable PC steel stress for this state; for PRC sections that differ from Japan Pile details (high σ_{pi}, high-strength deformed bars) the designer should also check that the PC stress σ_{p} = σ_{pe} + E_{p}Δε_{p} stays elastic:",
    tAprcW: (a, ral, fy) => `σ_{ca} = σ_{cu}/α (long term, α = ${a}), 2σ_{ca} (short term); σ_{ra} = ${ral} MPa (long term), σ_{ry} = ${fy} MPa (short term).`,
    t17: "Cracking check during lifting and transportation",
    t17w: "L_{c} is the pile length; n_{l} is the number of stacked layers; γ is the unit weight of concrete; [K] is the required safety factor.",
    t18: "Assessment criteria",
    critT: (cls) => [
      `σ_{ce} not more than 5 % below the specified effective prestress of class ${cls} (TCVN 7888 Table 1).`,
      "M_{cr} ≥ M_{cr,tc} (TCVN 7888 Table 1); not checked for diameters outside the table.",
      "M_{u} ≥ k·M_{cr,tc} (TCVN 7888 clause 6.6; k = 1.5 / 1.8 / 2.0 by class); outside the table the calculated M_{cr} is used.",
      "Q_{s} ≥ Q_{tc} (TCVN 7888 Table 1).",
      "K_{i} = M_{cr}/M_{i} > [K] for the three lifting and stacking cases.",
    ],
    critJ: (name) => [
      `Reference pile ${name} of the Japan Pile catalogue. Calculated σ_{ce}, M_{cr}, M_{u} and Q_{s} (JP-PHC) shall not be more than 5 % below the catalogue values (modelling differences).`,
      "R_{al} of TCVN 7888 and the catalogue N_{al} (JP: N_{al} = (σ_{ca} − σ_{ce})·A_{e}) are defined differently; shown for reference only.",
      "K_{i} = M_{cr}/M_{i} > [K] for the three lifting and stacking cases.",
    ],
    s2: "INPUT DATA",
    s2p: "Geometry, reinforcement and material properties used in the calculation:",
    s2coef: "Calculation factors",
    s2ref: (jpp) => jpp ? "Reference values from the Japan Pile (JPP) catalogue, N = 0" : "Specified values according to TCVN 7888:2014",
    s2user: "Effective prestress per project data",
    s3: "CALCULATION RESULTS",
    r31: "Section properties",
    r32: "Prestress and losses",
    r33: "Capacities",
    r33head: ["No.", "Quantity", "Symbol", "Unit", "Value", "Requirement", "Ratio", "Assessment"],
    r34: "M–N interaction diagram",
    crHead: ["Quantity", "Symbol", "Value"],
    cr: ["Transformed area", "Ratio Z_{e}/A_{e}", "Cracking end, tension side (N; M)", "Cracking end, compression side (N; M)"],
    r35: "Lifting and transportation",
    r36: "Comparison with the Japan Pile catalogue",
    cmpHead: ["Quantity", "Symbol", "Unit", "Calculated", "JPP catalogue", "Ratio"],
    cmp: { sce: "Effective prestress", Ie: "Transformed moment of inertia", Ze: "Transformed section modulus", Mcr: "Cracking moment", Mu: "Ultimate moment", Qs: "Shear (JP-PHC: Q_{u})", Nal: "Long-term axial (other definition)", Mal: "Allowable moment long / short term", Qal: "Allowable shear long / short term", Qu: "PRC ultimate shear (M/Qd = 1.0 / 1.5 / 2.0)", Qas: "PRC short-term shear (M/Qd = 1.0 / 1.5 / 2.0)" },
    cmpNote: "Catalogue: σ_{bt} = 7.5 MPa (JP-PHC), 6.5 MPa (PRC part of JP-CPRC); Q_{u} of JP-PHC corresponds to σ_{t} = 5.5 MPa. Selecting a catalogue pile fills these values together with the catalogue σ_{ce} and ε_{cu} = 0.003 (JP-PHC), 0.0035 (JP-CPRC, JP S-601-05 Table 1).",
    s4: "CONCLUSION",
    s4p: "Load-bearing capacity of the pile governed by material:",
    none: "—",
    req: { sce: (v) => `≥ 0.95 × ${v}`, ge: (v) => `≥ ${v}`, gt: (v) => `> ${v}` },
  },
};

const rowCells = (r, row, lang, no) => [String(no), row[lang], row.sym, unitText(row.unit, lang), fmt(getVal(r, row.key), row.dec)];
const HEAD5 = [12, 88, 22, 22, 31];

/** Bảng tính chi tiết đầy đủ (hiển thị trên web, mục "Bảng tính chi tiết"). */
export function detailTable(r, lang = "vi") {
  const L = texts(lang), p = r.p, f = fmt;
  const ap = [];
  let no = 0;
  for (const g of groupsFor(r)) {
    ap.push({ group: true, cells: ["", g[lang]] });
    for (const row of g.rows) {
      no++;
      ap.push({ cells: [String(no), row[lang], row.sym, unitText(row.unit, lang), f(getVal(r, row.key), row.dec), row.chk ? checkText(r, row.chk, lang) : ""] });
    }
  }
  ap.push({ group: true, cells: ["", L.coefs] });
  for (const c of COEFS) ap.push({ cells: ["", c[lang], "", c.unit, f(Number(p[c.key]), c.dec), ""] });
  ap.push({ group: true, cells: ["", N[lang === "en" ? "en" : "vi"].s2ref(r.std.src === "jpp")] });
  for (const s of refRows(r, lang)) ap.push({ cells: ["", s[0], s[1], s[2], s[3], ""] });
  return { t: "table", cols: [10, 68, 20, 15, 26, 36], align: ["c", "l", "c", "c", "r", "l"], head: L.appHead, rows: ap, small: true };
}

/** Giá trị tham chiếu: [tên, ký hiệu, đơn vị, giá trị đã định dạng]. */
function refRows(r, lang) {
  const f = fmt, en = lang === "en", s = r.std;
  if (s.src === "jpp") {
    const e = s.entry, pair = (a) => a.map((v) => f(v, 0)).join(" / ");
    return [
      [en ? "Catalogue pile" : "Cọc trong catalog", "", "", s.label],
      [en ? "Effective prestress" : "Ứng suất hữu hiệu", "σ_{ce,JPP}", "MPa", f(s.sce, 1)],
      [en ? "Cracking moment" : "Moment nứt", "M_{c,JPP}", "kNm", f(e.Mc, 1)],
      [en ? "Ultimate moment" : "Moment cực hạn", "M_{u,JPP}", "kNm", f(e.Mu, 1)],
      [en ? "Allowable moment long / short term" : "Moment cho phép dài / ngắn hạn", "M_{al} / M_{as}", "kNm", `${f(e.Mal, 1)} / ${f(e.Mas, 1)}`],
      ...(e.s === "PHC"
        ? [[en ? "Shear long / short / ultimate" : "Lực cắt dài / ngắn hạn / cực hạn", "Q_{al} / Q_{as} / Q_{u}", "kN", `${f(e.Qal, 0)} / ${f(e.Qas, 0)} / ${f(e.Qu, 0)}`]]
        : [[en ? "Allowable shear, long term" : "Lực cắt cho phép dài hạn", "Q_{al}", "kN", f(e.Qal, 0)],
           [en ? "Short-term shear, M/Qd = 1.0 / 1.5 / 2.0" : "Lực cắt ngắn hạn, M/Qd = 1.0 / 1.5 / 2.0", "Q_{as}", "kN", pair(e.Qas)],
           [en ? "Ultimate shear, M/Qd = 1.0 / 1.5 / 2.0" : "Lực cắt cực hạn, M/Qd = 1.0 / 1.5 / 2.0", "Q_{u}", "kN", pair(e.Qu)]]),
      [en ? "Long-term allowable axial force" : "Lực dọc cho phép dài hạn", "N_{al}", "kN", f(e.Nal, 0)],
    ];
  }
  return STD_ROWS.map((x) => [x[lang], x.sym, x.unit, fmt(getVal(r, x.key), x.dec)]);
}

export function buildReport(r, info, lang = "vi") {
  const L = texts(lang), M = N[lang === "en" ? "en" : "vi"];
  const p = r.p, f = fmt, E = (v) => f(v, "e");
  const jpp = r.std.src === "jpp", prc = !!r.prc;
  const AC = prc ? "A_{c,r}" : "A_{c}";
  const B = [];
  let fig = 0, tab = 0;
  const figCap = (s) => `${lang === "en" ? "Figure" : "Hình"} ${++fig}. ${s}`;
  const tabTitle = (s) => ({ t: "p", s: `**${lang === "en" ? "Table" : "Bảng"} ${++tab}. ${s}**`, minSpace: 40 });

  B.push({ t: "title", lines: [L.title1, L.title2] });
  const inf = [];
  for (const k of ["company", "project", "pile", "author", "checker", "date"]) if (info[k]) inf.push([L.info[k], info[k]]);
  if (inf.length) B.push({ t: "info", rows: inf });

  // 1. Cơ sở lý thuyết ---------------------------------------------------
  B.push({ t: "h1", s: `1. ${M.s1}` });
  B.push({ t: "p", s: M.s1p(prc, jpp) });

  B.push({ t: "h2", s: `1.1. ${M.t11}` });
  B.push({ t: "eq", lines: [
    `A_{o} = \\f{π}{4}(D_{o}^{2} − D_{i}^{2});   A_{p} = N_{1}·\\f{π·Ø_{pc}^{2}}{4}${prc ? ";   A_{r} = n_{r}·\\f{π·Ø_{r}^{2}}{4}" : ""}`,
    `A_{c} = A_{o} − A_{p}${prc ? " − A_{r}" : ""};   n = \\f{E_{p}}{E_{c}}${prc ? ";   n_{r} = \\f{E_{r}}{E_{c}};   A_{c,r} = A_{c} + n_{r}A_{r}" : ""}`,
    `I_{e} = \\f{π}{64}(D_{o}^{4} − D_{i}^{4}) + \\f{n − 1}{2}A_{p}\\f{D_{p}^{2}}{4}${prc ? " + \\f{n_{r} − 1}{2}A_{r}\\f{D_{r}^{2}}{4}" : ""};   Z_{e} = \\f{2I_{e}}{D_{o}}`,
  ] });
  if (prc) B.push({ t: "note", s: L.prc(r.ns, f(r.ds, 1), f(r.Dr, 0), f(r.fry, 0)) });
  B.push({ t: "note", s: lang === "en"
    ? "A_{p} uses the circular area π·Ø²/4, as in the JIS A 5373 and Japan Pile calculations this tab is checked against. The TCVN 5574 tab uses the JIS G 3137 Table 5 nominal area (e.g. Ø7.1: 40 mm² vs 39.6 mm²); the difference is ≤ 1 %."
    : "A_{p} tính theo diện tích hình tròn π·Ø²/4, như cách tính của JIS A 5373 và Japan Pile mà tab này đối chiếu. Tab TCVN 5574 dùng diện tích danh nghĩa Bảng 5 JIS G 3137 (ví dụ Ø7,1: 40 mm² so với 39,6 mm²); chênh lệch ≤ 1 %." });

  B.push({ t: "h2", s: `1.2. ${M.t12}` });
  B.push({ t: "eq", lines: [
    `σ_{pi} = min(0.8σ_{py}; k_{pi}σ_{pu});   σ_{pt} = \\f{σ_{pi}(1 − k/2)}{1 + n·A_{p}/${AC}};   σ_{cpt} = σ_{pt}\\f{A_{p}}{${AC}}`,
    `Δσ_{r} = 0.5kσ_{pt};   Δσ_{pψ} = \\f{nψσ_{cpt} + E_{p}ε_{s}}{1 + n(σ_{cpt}/σ_{pt})(1 + ψ/2)}`,
    `σ_{pe} = σ_{pt} − Δσ_{r} − Δσ_{pψ};   σ_{ce} = σ_{pe}\\f{A_{p}}{${AC}}`,
  ] });
  B.push({ t: "li", s: L.spi.replace(/, xác định theo điều kiện:|, determined by:/, ";") + " " + L.nn });
  if (r.sceUser) B.push({ t: "note", s: M.t12user.replace(/A_\{c\}'/g, AC) });

  B.push({ t: "h2", s: `1.3. ${M.t13}` });
  const kRa = Number(p.kRa) !== 1;
  B.push({ t: "eq", lines: [
    `R_{al} = (\\f{σ_{cu}}{α} − \\f{σ_{ce}}{4})·A_{o}${kRa ? "·k_{Ra}" : ""};   R_{as} = 2R_{al};   P_{max} = 0.8R_{as};   T_{s} = σ_{ce}·${AC}`,
  ] });
  B.push({ t: "li", s: M.alpha });

  B.push({ t: "h2", s: `1.4. ${M.t14}` });
  B.push({ t: "p", s: M.t14p });
  B.push({ t: "eq", lines: [
    `Q_{s} = \\f{2tI}{S_{o}}·\\f{1}{2}·√((σ_{ce} + 2φσ_{t})^{2} − σ_{ce}^{2});   I = \\f{π}{4}(r_{o}^{4} − r_{i}^{4});   S_{o} = \\f{2}{3}(r_{o}^{3} − r_{i}^{3})`,
  ] });
  B.push({ t: "li", s: M.t14w });

  B.push({ t: "h2", s: `1.5. ${M.t15}` });
  const kc = Number(p.kMcr) !== 1;
  B.push({ t: "eq", lines: [
    `M_{cr} = ${kc ? "k_{cr}·" : ""}(σ_{bt} + σ_{ce})·Z_{e};   M_{cr}(N) = M_{cr} + N·\\f{Z_{e}}{A_{e}};   A_{e} = A_{o} + (n − 1)A_{p}${prc ? " + (n_{r} − 1)A_{r}" : ""}`,
  ] });
  B.push({ t: "li", s: M.t15w(kc) });

  B.push({ t: "h2", s: `1.6. ${M.t16}` });
  B.push({ t: "p", s: L.s44p1(f(r.ecu, 5), p.eps_pu) + " " + L.s44p2 });
  B.push({ t: "eq", lines: [
    `σ_{c} = E_{c}ε_{c} (ε_{c} ≤ σ_{cu}/E_{c});   σ_{c} = σ_{cu} (σ_{cu}/E_{c} < ε_{c} ≤ ε_{cu})`,
    `σ_{p} = E_{p}ε_{p} (ε_{p} ≤ σ_{py}/E_{p});   σ_{p} = σ_{py} + (σ_{pu} − σ_{py})·\\f{ε_{p} − σ_{py}/E_{p}}{0.015 − σ_{py}/E_{p}} (ε_{p} ≤ 0.015);   σ_{p} = σ_{pu} (ε_{p} ≤ ε_{pu})`,
    `ε_{pi} = σ_{pe}/E_{p} + σ_{ce}/E_{c} − ε_{c}(y_{i})`,
    ...(prc ? [`σ_{r} = E_{r}ε_{c}(y_{i}), |σ_{r}| ≤ σ_{ry}`] : []),
    `N = ∫σ_{c}dA − ΣA_{pi}σ_{pi}/γ_{m}${prc ? " + ΣA_{ri}σ_{ri}" : ""};   M = ∫σ_{c}y dA − ΣA_{pi}σ_{pi}y_{i}/γ_{m}${prc ? " + ΣA_{ri}σ_{ri}y_{i}" : ""}`,
  ] });
  B.push({ t: "li", s: L.s44w(p.gms, r.ecuAuto) });
  B.push({ t: "li", s: M.t16mu });

  B.push({ t: "h2", s: `1.7. ${M.tA}` });
  if (prc) {
    B.push({ t: "p", s: M.tAprc });
    B.push({ t: "eq", lines: [
      `σ_{c}(y_{top}) = E_{c}ε_{c} ≤ σ_{ca};   |σ_{r}| = E_{r}|ε_{r}| ≤ σ_{ra};   N = ∫σ_{c}dA − ΣA_{pi}σ_{pi} + ΣA_{ri}σ_{ri};   M_{a} = ∫σ_{c}y dA − ΣA_{pi}σ_{pi}y_{i} + ΣA_{ri}σ_{ri}y_{i}`,
    ] });
    B.push({ t: "li", s: M.tAprcW(r.alpha, f(r.allow.long.sra, 0), f(r.fry, 0)) });
  } else {
    B.push({ t: "p", s: M.tAphc });
    B.push({ t: "eq", lines: [
      `M_{ca} = Z_{e}(σ_{ca} − σ_{ce} − \\f{N}{A_{e}});   M_{ta} = Z_{e}(σ_{ce} + \\f{N}{A_{e}} + σ_{ta});   M_{a} = min(M_{ca}; M_{ta})`,
    ] });
    B.push({ t: "li", s: M.tAphcW(r.alpha) });
  }

  B.push({ t: "h2", s: `1.8. ${M.t17}` });
  B.push({ t: "eq", lines: [
    `q_{c} = A_{o}·γ;   M_{1} = \\f{q_{c}L_{c}^{2}}{8};   M_{2} = n_{l}·0.025q_{c}L_{c}^{2};   M_{3} = \\f{q_{c}L_{c}^{2}}{18};   K_{i} = \\f{M_{cr}}{M_{i}} > [K]`,
  ] });
  B.push({ t: "li", s: M.t17w });


  // 2. Thông số đầu vào --------------------------------------------------
  B.push({ t: "pagebreak" });
  B.push({ t: "h1", s: `2. ${M.s2}` });
  B.push({ t: "p", s: M.s2p });
  B.push({ t: "fig", fig: sectionFigure(r, lang), caption: figCap(L.figSec.replace(/^(Hình|Figure) 1\. /, "")), width: 100 });
  const groups = groupsFor(r);
  const inputs = groups.slice(0, prc ? 4 : 3);
  const letters = "ABCDEFG";
  const inRows = [];
  inputs.forEach((g, gi) => {
    inRows.push({ group: true, cells: [letters[gi], g[lang]] });
    g.rows.forEach((row, i) => inRows.push({ cells: rowCells(r, row, lang, i + 1) }));
  });
  B.push(tabTitle(lang === "en" ? "Pile geometry and materials" : "Cấu tạo và vật liệu cọc"));
  B.push({ t: "table", cols: HEAD5, align: ["c", "l", "c", "c", "r"], head: L.th, rows: inRows });
  if (r.src && Object.values(r.src).includes("table") && !jpp) B.push({ t: "note", s: L.srcNote });

  // 3. Kết quả -----------------------------------------------------------
  B.push({ t: "pagebreak" });
  B.push({ t: "h1", s: `3. ${M.s3}` });
  const byTitle = (vi) => groups.find((g) => g.vi === vi);
  const groupTable = (g) => ({ t: "table", cols: HEAD5, align: ["c", "l", "c", "c", "r"], head: L.th,
    rows: g.rows.map((row, i) => ({ cells: rowCells(r, row, lang, i + 1) })) });
  B.push({ t: "h2", s: `3.1. ${M.r31}` });
  B.push(groupTable(byTitle("Các thông số hình học cọc")));
  B.push({ t: "h2", s: `3.2. ${M.r32}` });
  B.push(groupTable(byTitle("Ứng suất căng")));
  if (r.sceUser) B.push({ t: "note", s: M.t12user.replace(/A_\{c\}'/g, AC) });

  B.push({ t: "h2", s: `3.3. ${M.r33}`, minSpace: 75 });
  const capRows = [
    [L.res[1], "R_{al}", "kN", f(r.Ral, 1)],
    [L.res[0], "R_{as}", "kN", f(r.Ras, 1)],
    [L.res[2], "P_{max}", "kN", f(r.Pmax, 1)],
    [L.res[3], "T_{s}", "kN", f(r.Ts, 1)],
    [L.res[4], "Q_{s}", "kN", f(r.Qs, 1)],
    [L.res[5], "M_{cr}", "kNm", f(r.Mcr, 1)],
    [L.res[6], "M_{u}", "kNm", f(r.Mu, 1)],
    [lang === "en" ? "Allowable moment, long term (N = 0)" : "Moment cho phép dài hạn (N = 0)", "M_{al}", "kNm", f(r.allow.long.M0, 1)],
    [lang === "en" ? "Allowable moment, short term (N = 0)" : "Moment cho phép ngắn hạn (N = 0)", "M_{as}", "kNm", f(r.allow.short.M0, 1)],
  ];
  B.push({ t: "table", cols: HEAD5, align: ["c", "l", "c", "c", "r"], head: L.th,
    rows: capRows.map((x, i) => ({ cells: [String(i + 1), ...x] })), keep: true });

  B.push({ t: "h2", s: `3.4. ${M.r34}` });
  B.push({ t: "fig", fig: mnFigure(r, lang), caption: figCap(L.figMN.replace(/^(Hình|Figure) 2\. /, "")), width: 165 });
  const cr = r.mn?.crack;
  if (cr) B.push({ t: "table", cols: [80, 30, 60], align: ["l", "c", "r"], head: M.crHead, rows: [
    [M.cr[0], "A_{e}", `${f(cr.Ae, 0)} mm²`],
    [M.cr[1], "Z_{e}/A_{e}", `${f(cr.slope * 1000, 1)} mm`],
    [M.cr[2], "", `${f(cr.start.N, 0)} kN; ${f(cr.start.M, 1)} kNm`],
    [M.cr[3], "", `${f(cr.end.N, 0)} kN; ${f(cr.end.M, 1)} kNm`],
  ].map((cells) => ({ cells })), small: true });
  {
    const en = lang === "en", A = r.allow;
    const sr = prc ? ["σ_{ra}", en ? "Allowable stress of deformed bar" : "Ứng suất cho phép thép thường", "sra"] : ["σ_{ta}", en ? "Allowable flexural tensile stress" : "Ứng suất kéo cho phép khi uốn", "sta"];
    B.push({ t: "table", cols: [70, 25, 40, 40], align: ["l", "c", "r", "r"],
      head: [en ? "Allowable state" : "Trạng thái cho phép", en ? "Symbol" : "Ký hiệu", en ? "Long term" : "Dài hạn", en ? "Short term" : "Ngắn hạn"],
      rows: [
        [en ? "Allowable compressive stress of concrete (MPa)" : "Ứng suất nén cho phép bê tông (MPa)", "σ_{ca}", f(A.long.sca, 2), f(A.short.sca, 2)],
        [sr[1] + " (MPa)", sr[0], f(A.long[sr[2]], 2), f(A.short[sr[2]], 2)],
        [en ? "Allowable moment at N = 0 (kNm)" : "Moment cho phép tại N = 0 (kNm)", "M_{a}", f(A.long.M0, 1), f(A.short.M0, 1)],
        [en ? "Uniform compression (kN)" : "Nén đều (kN)", "N_{a,max}", f(A.long.Nmax, 0), f(A.short.Nmax, 0)],
        [en ? "Uniform tension (kN)" : "Kéo đều (kN)", "N_{a,min}", f(A.long.Nmin, 0), f(A.short.Nmin, 0)],
      ].map((cells) => ({ cells })), small: true, keep: true });
  }
  const tension = r5Tension(r, lang);
  B.push(...tension.filter((b) => b.t !== "fig"));

  B.push({ t: "h2", s: `3.5. ${M.r35}` });
  B.push({ t: "p", s: L.s5p(f(r.L, 2), r.layers, r.SF).replace(/:$/, ` = ${f(r.qc, 3)} kN/m.`) });
  const trRows = ["M1", "M2", "M3"].map((k, i) => ({
    cells: [L.tr[i], f(r[k], 1), f(r.checks[k].ratio, 2), r.checks[k].ok ? "OK" : L.trBad[i]],
  }));
  B.push({ t: "table", cols: [78, 24, 24, 49], align: ["l", "r", "r", "l"], head: L.trHead, rows: trRows });

  // 4. Kết luận ----------------------------------------------------------
  B.push({ t: "h1", s: `4. ${M.s4}`, minSpace: 85 });
  B.push({ t: "p", s: M.s4p });
  const res = [
    ["R_{as}", "kN", r.Ras],
    ["R_{al}", "kN", r.Ral],
    ["P_{max}", "kN", r.Pmax],
    ["T_{s}", "kN", r.Ts],
    ["Q_{s}", "kN", r.Qs],
    ["M_{cr}", "kNm", r.Mcr],
    ["M_{u}", "kNm", r.Mu],
    ["M_{al}", "kNm", r.allow.long.M0, lang === "en" ? "Allowable moment, long term (N = 0)" : "Moment cho phép dài hạn (N = 0)"],
    ["M_{as}", "kNm", r.allow.short.M0, lang === "en" ? "Allowable moment, short term (N = 0)" : "Moment cho phép ngắn hạn (N = 0)"],
  ].map((x, i) => ({ cells: [String(i + 1), x[3] ?? L.res[i], x[0], x[1], f(x[2], 1)] }));
  B.push({ t: "table", cols: [12, 90, 22, 22, 29], align: ["c", "l", "c", "c", "r"], head: L.th, rows: res, summary: true, keep: true });
  const bad = ["M1", "M2", "M3"].filter((k) => !r.checks[k].ok);
  if (bad.length) B.push({ t: "note", s: (lang === "en" ? "Lifting/stacking not satisfied: " : "Cẩu lắp/xếp cọc không đảm bảo: ") + bad.map((k) => `${k} (K = ${f(r.checks[k].ratio, 2)} < ${r.SF})`).join(", ") + "." });
  return B;
}
