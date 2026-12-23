// Danh mục các dòng của "Bảng tính" (theo sheet "Bang tinh" / "Cal_E" của file gốc).
// Dùng chung cho bảng kết quả trên web, phụ lục báo cáo PDF và file Excel.
//   key : khoá trong kết quả calculate()
//   sym : ký hiệu (cú pháp rich: _{} chỉ số dưới, ^{} chỉ số trên)
//   dec : số chữ số thập phân hiển thị ("e" = dạng luỹ thừa)
//   xl  : công thức Excel, {key} sẽ được thay bằng địa chỉ ô; không có xl = ô nhập
//   chk : khoá trong r.checks để hiện cột kiểm tra

export const GROUPS = [
  {
    vi: "Cấu tạo cọc", en: "Pile properties",
    rows: [
      { key: "kind", vi: "Chủng loại cọc", en: "Pile type", sym: "", unit: "", dec: null },
      { key: "cls", vi: "Loại cọc (cấp tải)", en: "Pile class", sym: "", unit: "", dec: null },
      { key: "Do", vi: "Đường kính cọc", en: "Outer diameter", sym: "D_{o}", unit: "mm", dec: 0 },
      { key: "t", vi: "Chiều dày thành cọc", en: "Wall thickness", sym: "t", unit: "mm", dec: 0 },
      { key: "Di", vi: "Đường kính trong của cọc", en: "Inner diameter", sym: "D_{i}", unit: "mm", dec: 0, xl: "{Do}-2*{t}" },
      { key: "d", vi: "Đường kính trung bình của cọc", en: "Average diameter of pile", sym: "d", unit: "mm", dec: 0, xl: "{Do}-{t}" },
      { key: "Dp", vi: "Đường kính bố trí dây thép", en: "PC-bar cage diameter", sym: "D_{p}", unit: "mm", dec: 0 },
      { key: "N1", vi: "Số lượng thép chủ", en: "Number of PC-bars", sym: "N_{1}", unit: "dây|pcs", dec: 0 },
      { key: "dpc", vi: "Đường kính thép chủ", en: "Diameter of PC-bar", sym: "Ø_{pc}", unit: "mm", dec: 1 },
    ],
  },
  {
    vi: "Đặc tính cơ lý của bê tông", en: "Characteristics of concrete",
    rows: [
      { key: "fcu", vi: "Cường độ chịu nén đặc trưng (mẫu trụ 150×300)", en: "Characteristic compressive strength (cylinder 150×300)", sym: "σ_{cu}", unit: "MPa", dec: 1 },
      { key: "sbt", vi: "Cường độ chịu uốn", en: "Flexural strength of concrete", sym: "σ_{bt}", unit: "MPa", dec: 2, xl: "{fcu}*{kbt}" },
      { key: "st", vi: "Cường độ chịu kéo dọc trục", en: "Axial tensile strength of concrete", sym: "σ_{t}", unit: "MPa", dec: 2, xl: "{fcu}*{kt}" },
      { key: "Ec", vi: "Module đàn hồi", en: "Modulus of elasticity", sym: "E_{c}", unit: "MPa", dec: 0 },
      { key: "eps_s", vi: "Hệ số co ngót", en: "Shrinkage of concrete", sym: "ε_{s}", unit: "-", dec: 5 },
      { key: "psi", vi: "Hệ số từ biến", en: "Creep factor", sym: "ψ", unit: "-", dec: 2 },
    ],
  },
  {
    vi: "Đặc tính cơ lý của thép dự ứng lực", en: "Characteristics of PC-bar",
    rows: [
      { key: "fpu", vi: "Giới hạn bền", en: "Ultimate tensile strength", sym: "σ_{pu}", unit: "MPa", dec: 0 },
      { key: "fpy", vi: "Giới hạn chảy", en: "Yield strength", sym: "σ_{py}", unit: "MPa", dec: 0 },
      { key: "Ep", vi: "Module đàn hồi", en: "Modulus of elasticity", sym: "E_{p}", unit: "MPa", dec: 0 },
      { key: "k", vi: "Hệ số chùng ứng suất", en: "Relaxation coefficient", sym: "k", unit: "-", dec: 3 },
    ],
  },
  {
    vi: "Thép thường không căng (PRC, JP S-601-05)", en: "Non-prestressed bars (PRC, JP S-601-05)", prc: true,
    rows: [
      { key: "ns", vi: "Số thanh thép thường", en: "Number of deformed bars", sym: "n_{r}", unit: "thanh|pcs", dec: 0 },
      { key: "ds", vi: "Đường kính thép thường", en: "Diameter of deformed bar", sym: "Ø_{r}", unit: "mm", dec: 0 },
      { key: "Dr", vi: "Đường kính vòng thép thường", en: "Deformed-bar cage diameter", sym: "D_{r}", unit: "mm", dec: 0 },
      { key: "fry", vi: "Giới hạn chảy thép thường", en: "Yield strength of deformed bar", sym: "σ_{ry}", unit: "MPa", dec: 0 },
      { key: "Er", vi: "Module đàn hồi thép thường", en: "Modulus of deformed bar", sym: "E_{r}", unit: "MPa", dec: 0 },
    ],
  },
  {
    vi: "Các thông số hình học cọc", en: "Pile geometric parameters",
    rows: [
      { key: "ro", vi: "Bán kính cọc", en: "Outer radius", sym: "r_{o}", unit: "mm", dec: 1, xl: "{Do}/2" },
      { key: "ri", vi: "Bán kính trong của cọc", en: "Inner radius", sym: "r_{i}", unit: "mm", dec: 1, xl: "{Di}/2" },
      { key: "r", vi: "Bán kính trung bình của bê tông cọc", en: "Average radius of pile concrete", sym: "r", unit: "mm", dec: 1, xl: "{d}/2" },
      { key: "rp", vi: "Bán kính bố trí dây thép", en: "Radius of PC-bar cage", sym: "r_{p}", unit: "mm", dec: 1, xl: "{Dp}/2" },
      { key: "Ao", vi: "Tiết diện cọc", en: "Cross-sectional area", sym: "A_{o}", unit: "mm²", dec: 0, xl: "PI()/4*({Do}^2-{Di}^2)" },
      { key: "Ap", vi: "Tổng diện tích thép chủ", en: "Sectional area of PC-bars", sym: "A_{p}", unit: "mm²", dec: 1, xl: "{N1}*PI()/4*{dpc}^2" },
      { key: "Ar", vi: "Tổng diện tích thép thường", en: "Sectional area of deformed bars", sym: "A_{r}", unit: "mm²", dec: 1, xl: "{ns}*PI()/4*{ds}^2", prc: true },
      { key: "Ac", vi: "Tiết diện ngang của bê tông", en: "Sectional area of concrete", sym: "A_{c}", unit: "mm²", dec: 0, xl: "{Ao}-{Ap}-{Ar}" },
      { key: "n", vi: "Hệ số quy đổi tiết diện thép/bê tông", en: "Modular ratio", sym: "n", unit: "-", dec: 3, xl: "{Ep}/{Ec}" },
      { key: "nr", vi: "Hệ số quy đổi thép thường/bê tông", en: "Modular ratio of deformed bars", sym: "n_{r}", unit: "-", dec: 3, xl: "{Er}/{Ec}", prc: true },
      { key: "Acr", vi: "Tiết diện bê tông quy đổi kể thép thường", en: "Concrete area transformed with deformed bars", sym: "A_{c,r}", unit: "mm²", dec: 0, xl: "{Ac}+{nr}*{Ar}", prc: true },
      { key: "Ie", vi: "Moment quán tính tiết diện quy đổi", en: "Moment of inertia of transformed section", sym: "I_{e}", unit: "mm⁴", dec: "e", xl: "PI()/64*({Do}^4-{Di}^4)+({n}-1)/2*{Ap}*{rp}^2+({nr}-1)/2*{Ar}*({Dr}/2)^2" },
      { key: "Ze", vi: "Moment kháng uốn tiết diện quy đổi", en: "Section modulus of transformed section", sym: "Z_{e}", unit: "mm³", dec: "e", xl: "2*{Ie}/{Do}" },
    ],
  },
  {
    vi: "Ứng suất căng", en: "Prestress and losses",
    rows: [
      { key: "spi", vi: "Ứng suất căng ban đầu của thép", en: "Initial prestress", sym: "σ_{pi}", unit: "MPa", dec: 1, xl: "MIN(0.8*{fpy},{kpi}*{fpu})" },
      { key: "spt", vi: "Ứng suất căng tính toán của thép", en: "Design tensile stress of prestressing steel", sym: "σ_{pt}", unit: "MPa", dec: 1, xl: "{spi}*(1-{k}/2)/(1+{n}*{Ap}/{Acr})" },
      { key: "scpt", vi: "Ứng suất căng tác dụng vào bê tông", en: "Prestressing stress applied to concrete", sym: "σ_{cpt}", unit: "MPa", dec: 2, xl: "{spt}*{Ap}/{Acr}" },
      { key: "dsr", vi: "Tổn hao ứng suất do chùng ứng suất", en: "Loss due to relaxation", sym: "Δσ_{r}", unit: "MPa", dec: 2, xl: "0.5*{k}*{spt}" },
      { key: "dspsi", vi: "Tổn hao ứng suất do co ngót và từ biến", en: "Loss due to creep and shrinkage", sym: "Δσ_{pψ}", unit: "MPa", dec: 2, xl: "({n}*{psi}*{scpt}+{Ep}*{eps_s})/(1+{n}*{scpt}/{spt}*(1+0.5*{psi}))" },
      { key: "spe", vi: "Ứng suất căng hữu hiệu của thanh thép", en: "Effective stress in prestressing steel", sym: "σ_{pe}", unit: "MPa", dec: 1, xl: "{spt}-{dsr}-{dspsi}" },
      { key: "sce", vi: "Ứng suất hữu hiệu trong bê tông", en: "Effective stress in concrete", sym: "σ_{ce}", unit: "MPa", dec: 2, xl: "{spe}*{Ap}/{Acr}", chk: "sce" },
    ],
  },
  {
    vi: "Khả năng chịu uốn", en: "Flexural capacity",
    rows: [
      { key: "Mcr", vi: "Moment kháng uốn nứt cọc", en: "Cracking bending moment", sym: "M_{cr}", unit: "kNm", dec: 1, xl: "({sbt}+{sce})*{Ze}/10^6*{kMcr}", chk: "Mcr" },
      { key: "Mu", vi: "Moment kháng uốn cực hạn", en: "Ultimate bending moment", sym: "M_{u}", unit: "kNm", dec: 1, chk: "Mu" },
    ],
  },
  {
    vi: "Khả năng chịu tải dọc trục", en: "Axial load-bearing capacity",
    rows: [
      { key: "alpha", vi: "Hệ số α (Phụ lục B: PC 4, PHC 3,5)", en: "Factor α (Annex B: PC 4, PHC 3.5)", sym: "α", unit: "-", dec: 1, xl: 'IF({kind}="PC",4,3.5)' },
      { key: "Ral", vi: "Khả năng chịu tải nén dọc trục dài hạn", en: "Long-term axial compressive capacity", sym: "R_{al}", unit: "kN", dec: 1, xl: "({fcu}/{alpha}-{sce}/4)*{Ao}/1000*{kRa}" },
      { key: "Ras", vi: "Khả năng chịu tải nén dọc trục ngắn hạn", en: "Short-term axial compressive capacity", sym: "R_{as}", unit: "kN", dec: 1, xl: "2*{Ral}" },
      { key: "Pmax", vi: "Tải thi công lớn nhất", en: "Maximum construction load", sym: "P_{max}", unit: "kN", dec: 1, xl: "0.8*{Ras}" },
      { key: "Ts", vi: "Khả năng chịu kéo dọc trục", en: "Axial tensile capacity", sym: "T_{s}", unit: "kN", dec: 1, xl: "{sce}*{Acr}/1000" },
    ],
  },
  {
    vi: "Khả năng chịu cắt", en: "Shear capacity",
    rows: [
      { key: "I", vi: "Moment quán tính tiết diện cọc", en: "Moment of inertia of pile", sym: "I", unit: "mm⁴", dec: "e", xl: "PI()/4*({ro}^4-{ri}^4)" },
      { key: "So", vi: "Moment tĩnh lớn nhất của tiết diện cọc", en: "First moment of area of pile", sym: "S_{o}", unit: "mm³", dec: "e", xl: "2/3*({ro}^3-{ri}^3)" },
      { key: "Qs", vi: "Khả năng chịu cắt của cọc", en: "Shear capacity of pile", sym: "Q_{s}", unit: "kN", dec: 1, xl: "2*{t}*{I}/{So}*0.5*SQRT(({sce}+2*0.5*{st})^2-{sce}^2)/1000", chk: "Qs" },
    ],
  },
  {
    vi: "Kiểm tra nứt khi cẩu lắp, vận chuyển cọc", en: "Cracking check during lifting and transportation",
    rows: [
      { key: "L", vi: "Chiều dài cọc", en: "Length of pile", sym: "L_{c}", unit: "m", dec: 2 },
      { key: "layers", vi: "Số lớp cọc chất chồng", en: "Number of stacked layers", sym: "n_{l}", unit: "lớp|layers", dec: 0 },
      { key: "qc", vi: "Trọng lượng 1 m dài cọc", en: "Self-weight of pile per metre", sym: "q_{c}", unit: "kN/m", dec: 3, xl: "{Ao}*{gamma}/10^6" },
      { key: "M1", vi: "Moment lớn nhất khi cẩu móc C tại 2 đầu cọc", en: "Max. moment, lifting with C-hooks at both ends", sym: "M_{1}", unit: "kNm", dec: 1, xl: "{qc}*{L}^2/8", chk: "M1" },
      { key: "M2", vi: "Moment lớn nhất khi xếp chồng cọc kê 2 gối tại L/5", en: "Max. moment, stacking on two supports at L/5", sym: "M_{2}", unit: "kNm", dec: 1, xl: "{layers}*0.025*{qc}*{L}^2", chk: "M2" },
      { key: "M3", vi: "Moment lớn nhất khi cẩu nâng 1 đầu tại L/3", en: "Max. moment, one-point lifting at L/3", sym: "M_{3}", unit: "kNm", dec: 1, xl: "{qc}*{L}^2/18", chk: "M3" },
    ],
  },
];

// Hệ số tính toán (các ô hệ số trong file gốc) — chỉ dùng trong Excel / phụ lục
export const COEFS = [
  { key: "kbt", vi: "Tỷ lệ σbt / σcu", en: "Ratio σbt / σcu", unit: "-", dec: 3 },
  { key: "kt", vi: "Tỷ lệ σt / σcu", en: "Ratio σt / σcu", unit: "-", dec: 3 },
  { key: "kpi", vi: "Tỷ lệ σpi / σpu", en: "Ratio σpi / σpu", unit: "-", dec: 2 },
  { key: "kMcr", vi: "Hệ số điều chỉnh Mcr", en: "Adjustment factor for Mcr", unit: "-", dec: 2 },
  { key: "kMu", vi: "Hệ số điều chỉnh Mu", en: "Adjustment factor for Mu", unit: "-", dec: 2 },
  { key: "kRa", vi: "Hệ số điều chỉnh Ral", en: "Adjustment factor for Ral", unit: "-", dec: 2 },
  { key: "gms", vi: "Hệ số vật liệu thép (M-N)", en: "Material factor of PC-bar (M-N)", unit: "-", dec: 2 },
  { key: "eps_cu", vi: "Biến dạng cực hạn của bê tông", en: "Ultimate concrete strain", unit: "-", dec: 5 },
  { key: "eps_pu", vi: "Biến dạng cực hạn của thép PC", en: "Ultimate strain of PC-bar", unit: "-", dec: 3 },
  { key: "gamma", vi: "Trọng lượng riêng bê tông", en: "Unit weight of concrete", unit: "kN/m³", dec: 1 },
  { key: "SF", vi: "Hệ số an toàn khi cẩu, xếp cọc", en: "Safety factor for lifting/stacking", unit: "-", dec: 2 },
];

// Giá trị quy định trong TCVN 7888 (lấy từ bảng tra)
export const STD_ROWS = [
  { key: "std.sce", vi: "Ứng suất hữu hiệu quy định", en: "Specified effective prestress", sym: "σ_{ce,tc}", unit: "MPa", dec: 1 },
  { key: "std.Mcr", vi: "Moment uốn nứt quy định", en: "Specified cracking moment", sym: "M_{cr,tc}", unit: "kNm", dec: 1 },
  { key: "std.ratio", vi: "Tỷ số Mu/Mcr,tc tối thiểu", en: "Minimum ratio Mu/Mcr,tc", sym: "M_{u}/M_{cr,tc}", unit: "-", dec: 2 },
  { key: "std.Mu", vi: "Moment uốn cực hạn yêu cầu / tham chiếu", en: "Required / reference ultimate moment", sym: "M_{u,tc}", unit: "kNm", dec: 1 },
  { key: "std.Q", vi: "Lực cắt quy định", en: "Specified shear force", sym: "Q_{tc}", unit: "kN", dec: 1 },
];

export function getVal(r, key) {
  if (key.startsWith("std.")) return r.std[key.slice(4)];
  if (key in r) return r[key];
  return r.p[key];
}

export function unitText(u, lang) {
  if (!u.includes("|")) return u;
  const [vi, en] = u.split("|");
  return lang === "en" ? en : vi;
}

/** Nhóm và dòng hiển thị trong báo cáo: cọc PHC (không có thép thường) ẩn các dòng PRC. */
export function groupsFor(r) {
  return GROUPS.filter((g) => r.prc || !g.prc)
    .map((g) => ({ ...g, rows: g.rows.filter((row) => r.prc || !row.prc) }));
}
