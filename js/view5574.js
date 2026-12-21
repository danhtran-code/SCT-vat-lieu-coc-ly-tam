// One set of rows and figures for the interactive view, report and spreadsheet.
import { fmt } from "./fmt.js";
import { texts } from "./report.js";
import { sectionFigure, mnFigure } from "./figures.js";

export function report5574(r, info, lang) {
  const L = texts(lang);
  const tr = (vi, en) => lang === "en" ? en : vi;
  const { B, Rb, Rs, Es, sp, NEd, MEd } = r.p;
  const { limit, mn } = r;
  const { mix, steel } = r.materials;
  const steelSource = !steel ? tr("Thép theo hồ sơ", "Steel per project data")
    : steel.family === "jis" ? tr("JIS G 3137 D · Bảng 4. Giả thiết áp dụng (14) ngoài Bảng 13, cần xác nhận Rs,n và Es.",
      "JIS G 3137 D · Table 4. Assumed use of (14) outside Table 13. Verify Rs,n and Es.")
    : steel.code + " · " + steel.grade + tr(" · Bảng 12, 13 và 6.2.3.3", " · Tables 12, 13 and 6.2.3.3");
  const status = !limit ? tr("Vượt giới hạn nén", "Axial limit exceeded")
    : r.ok ? tr("Trong miền N–M", "Inside N–M envelope") : tr("Vượt giới hạn uốn", "Moment limit exceeded");
  const title = tr("SỨC KHÁNG TIẾT DIỆN CỌC LY TÂM", "SPUN PILE SECTION RESISTANCE");
  const subtitle = tr("TCVN 5574:2018 · Điều 9.2.4", "TCVN 5574:2018 · Clause 9.2.4");
  const note = tr("Tải ngắn hạn, một vòng thép PC bám dính, uốn một phương. Nội lực phải xét lệch tâm và hiệu ứng bậc hai. Chưa kiểm tra ổn định, nứt, cắt và đất nền.",
    "Short-term loading, one ring of bonded PC bars, uniaxial bending. Include eccentricity and second-order effects in design actions. Stability, cracking, shear and soil resistance are outside this check.");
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
      [tr("Diện tích thép", "Steel area"), "A_{p}", "mm²", r.Ap],
      [tr("Diện tích bê tông thuần", "Net concrete area"), "A_{c}", "mm²", r.Ac],
    ]],
    [tr("Vật liệu và nội lực", "Materials and design actions"), [
      [tr("Cấp bê tông", "Concrete class"), "B", "—", "B"+B],
      [tr("Cường độ nén bảng 7 × hệ số", "Table 7 compression × factor") + " (" + mix.Rb + " × " + r.p.gammaB + ")", "R_{b}", "MPa", Rb, 3],
      [tr("Kéo bảng 7, chỉ tham khảo", "Table 7 tension, reference only"), "R_{bt}", "MPa", mix.Rbt],
      [tr("Biến dạng nén giới hạn khi uốn", "Ultimate bending strain"), "ε_{b2}", "‰", r.u*1000, 4],
      ...(steel ? [[steel.family === "jis" ? tr("Giới hạn chảy giả định theo JIS","Assumed JIS proof stress") : tr("Cường độ tiêu chuẩn bảng 12","Table 12 characteristic strength"), "R_{s,n}", "MPa", steel.Rsn]] : []),
      [steel?.family === "jis" ? "JIS D · 1275 / 1.15 (14)" : tr("Cường độ kéo tính toán của thép", "Design tensile strength of steel"), "R_{s}", "MPa", Rs],
      [tr("Mô đun đàn hồi thép", "Steel modulus"), "E_{s}", "MPa", Es],
      [tr("Ứng suất sau hao tổn", "Prestress after losses"), "σ_{sp}", "MPa", sp],
      [tr("Lực nén tính toán", "Design compression"), "N", "kN", NEd],
      [tr("Mô men tính toán", "Design moment"), "|M|", "kN·m", MEd],
    ]],
    [tr("Giới hạn tiết diện", "Section limits"), [
      [tr("Nén đều tại M = 0", "Uniform compression at M = 0"), "N_{0}", "kN", r.max],
      [tr("Uốn thuần tại N = 0", "Pure bending at N = 0"), "M_{0}", "kN·m", mn.points[0].M],
      [tr("Mô men giới hạn tại N nhập", "Moment limit at design N"), "M_{u}(N)", "kN·m", limit?.M],
      [tr("Biến dạng biên trên tại giới hạn", "Top strain at limit"), "ε_{top}", "‰", limit && limit.top*1000, 4],
      [tr("Biến dạng biên dưới tại giới hạn", "Bottom strain at limit"), "ε_{bot}", "‰", limit && limit.bottom*1000, 4],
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
    "A_{p} = N_{1}·π·Ø_{pc}^{2}/4       A_{c} = π·t·(D_{o} − t) − A_{p}",
    "N_{0} = [R_{b}·A_{c} − (σ_{sp} − 0.002·E_{s})·A_{p}]/1000 = "+fmt(r.max)+" kN",
    "N = ΣF_{i}/1000       M = |ΣF_{i}·y_{i}|/10^{6}"
  ]};
  const model = {t:"p",s:tr("Chia tiết diện thành 600 dải. Bỏ bê tông kéo, trừ phần bê tông tại thanh. Dùng biểu đồ hai đoạn cho bê tông và ba đoạn cho thép PC. Giải cân bằng tại N nhập với nén dương.",
    "600 strips, excluding tensile concrete and concrete displaced by bars. Bilinear concrete and trilinear PC steel. Equilibrium is solved at design N with compression positive.")};
  const sec = sectionFigure(r,lang), graph = mnFigure(r,lang);
  const blocks = [
    {t:"title",lines:[title,subtitle]}, ...(meta.length?[{t:"info",rows:meta}]:[]),
    {t:"fig",fig:sec,caption:L.figSec,width:65}, table([0,1]),
    {t:"pagebreak"}, {t:"h1",s:tr("Kiểm tra nén và uốn", "Compression and bending check")},
    model, eq, table([2]), {t:"h2",s:status}, {t:"note",s:note},
    {t:"fig",fig:graph,caption:tr("Hình 2. Đường giới hạn và điểm nội lực", "Figure 2. Envelope and design point"),width:142},
    { ...curve, rows:curve.rows.filter((_,i) => i%2===0) }
  ];
  return { title,subtitle,meta,note,groups,status,sec,graph,blocks,detail:[{t:"note",s:steelSource},table([0,1,2]),model,eq,curve] };
}
