// Tính toán sức chịu tải vật liệu cọc bê tông ly tâm ứng lực trước theo TCVN 7888:2014.
// Mô hình gốc từ file Excel "SCTVL coc ly tam theo TCVN7888 R5 2.xlsm":
//   - sheet "Bang tinh"  : các đại lượng hình học, ứng suất, khả năng chịu lực
// Đường cong M-N cực hạn và Mu tính theo cách của JIS A 5373 / COPITA (xem phần M-N),
// không theo sheet "M-N Curves" của file gốc.
// Đơn vị: mm, MPa, kN, kNm (như file gốc).

import { DP, SECTION, MCR_STD, Q_STD, SCE_STD, MU_RATIO, lookup } from "./data.js";

import { cylinder, jis } from "./materials.js";
import { jppEntry, jppLabel, jppClass } from "./jpp.js";

export const DEFAULTS = {
  r5N: 0, r5M: 0,
  kind: null,        // Chủng loại PC / PHC / PRC; null: suy từ mixType và số thanh thép thường
  mixType: "std",    // "std": σcu tối thiểu theo TCVN 7888 mục 6.2; "custom": theo hồ sơ
  jpp: "",           // Cọc tham khảo trong danh mục Japan Pile (js/jpp.js); trống: theo bảng TCVN 7888
  sce_in: null,      // σce theo hồ sơ (MPa) — để trống: tính theo hao tổn Phụ lục A TCVN 7888
  cls: "A",          // Loại cọc (cấp tải) A / AB / B / C
  Do: 400,           // Đường kính ngoài (mm)
  t: null,           // Chiều dày thành (mm) — để trống: lấy theo bảng tra
  Dp: null,          // Đường kính vòng bố trí thép (mm) — để trống: theo bảng tra
  N1: null,          // Số thanh thép chủ — để trống: theo bảng tra
  dpc: null,         // Đường kính thép chủ (mm) — để trống: theo bảng tra
  fcu: cylinder.PHC,           // Cường độ chịu nén đặc trưng (MPa), mẫu trụ 150x300
  kbt: 0.1,          // σbt = kbt·σcu
  kt: 0.08,          // σt = kt·σcu (8–15 %)
  Ec: 40000,         // Module đàn hồi bê tông (MPa) — để trống: tự tính theo AIJ
  eps_s: 0.00015,    // Hệ số co ngót
  psi: 2,            // Hệ số từ biến
  fpu: jis.D.fpu,         // Giới hạn bền thép DƯL (MPa)
  fpy: jis.D.fpy,         // Giới hạn chảy thép DƯL (MPa)
  Ep: 200000,        // Module đàn hồi thép (MPa)
  k: 0.025,          // Hệ số chùng ứng suất
  kpi: 0.7,          // σpi = min(kpi·σpu, 0.8·σpy)
  kMcr: 1,           // Hệ số điều chỉnh Mcr (file Excel gốc dùng 0.8 ở ô K45)
  kMu: 1,            // Hệ số điều chỉnh Mu (ô K46)
  kRa: 1,            // Hệ số điều chỉnh Ral (ô K48)
  gms: 1,            // Hệ số vật liệu thép khi tính M-N (JIS/COPITA: không dùng hệ số)
  eps_cu: null,      // Biến dạng cực hạn của bê tông — để trống: 0,0025 (σcu < 105), 0,00265 (σcu ≥ 105)
  eps_pu: 0.05,      // Biến dạng cực hạn của thép PC
  L: 19,             // Chiều dài cọc (m)
  layers: 1,         // Số lớp cọc chất chồng
  SF: 1.6,           // Hệ số an toàn khi cẩu/xếp cọc
  gamma: 26,         // Trọng lượng riêng bê tông (kN/m³)
};

const isNum = (v) => v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
const num = (v) => Number(v);

/** Module đàn hồi theo AIJ (công thức ô I17 khi bỏ trống K17). */
/** Chủng loại cọc PC / PHC / PRC. Trạng thái cũ không có kind: PRC khi có thép thường. */
export function pileKind(p) {
  if (["PC", "PHC", "PRC"].includes(p.kind)) return p.kind;
  if (isNum(p.ns) && num(p.ns) > 0) return "PRC";
  return (p.mixType === "custom" ? p.customPile : p.mixType) === "PC" ? "PC" : "PHC";
}

export function ecAIJ(fcu) {
  return 33500 * 1 * 0.95 * (25 / 24) ** 2 * (fcu / 60) ** (1 / 3);
}

export function geometry(input) {
  const p = { ...DEFAULTS, ...input };
  const errors = [];
  const cls = p.cls;
  const Do = num(p.Do);

  // ---------------------------------------------------------------- cấu tạo
  const sec = SECTION[cls] || {};
  const tab = {
    t: sec.t ? lookup(sec.t, null, Do) : null,
    d: sec.d ? lookup(sec.d, null, Do) : null,
    n: sec.n ? lookup(sec.n, null, Do) : null,
    Dp: lookup(DP, null, Do),
  };

  const pick = (user, table, label) => {
    if (isNum(user)) return { v: num(user), src: num(user) === table ? "table" : "user" };
    if (table === null || table === undefined) {
      errors.push(`Bảng tra TCVN 7888 không có ${label} cho cọc loại ${cls} D${Do}: hãy nhập giá trị.`);
      return { v: NaN, src: "none" };
    }
    return { v: table, src: "table" };
  };
  const tP = pick(p.t, tab.t, "chiều dày thành t");
  const DpP = pick(p.Dp, tab.Dp, "đường kính vòng thép Dp");
  const N1P = pick(p.N1, tab.n, "số thanh thép N1");
  const dP = pick(p.dpc, tab.d, "đường kính thép Øpc");
  const t = tP.v, Dp = DpP.v, N1 = N1P.v, dpc = dP.v;

  const Di = Do - 2 * t;
  const d = Do - t;

  if (!errors.length && (!(t > 0) || !(Di > 0))) errors.push("Chiều dày thành t phải > 0 và nhỏ hơn Do/2.");
  if (!errors.length && (Dp >= Do || Dp <= Di)) errors.push("Đường kính vòng thép Dp phải nằm giữa Di và Do.");
  return { p, errors, cls, Do, t, Di, d, Dp, N1, dpc, src: { t: tP.src, Dp: DpP.src, N1: N1P.src, dpc: dP.src } };
}

export function calculate(input) {
  const { p, errors, cls, Do, t, Di, d, Dp, N1, dpc, src } = geometry(input);
  const jpp = jppEntry(p.jpp);
  const kind = pileKind(p);
  const std = jpp ? {
    src: "jpp", entry: jpp, label: jppLabel(jpp),
    sce: jpp.sceCalc ?? jpp.sce, ratio: null, Mcr: jpp.Mc, Mu: jpp.Mu,
    Q: jpp.s === "PHC" ? jpp.Qu : null, Nal: jpp.Nal,
  } : kind === "PRC" ? {
    src: "none", sce: null, ratio: null, Mcr: null, Q: null, // TCVN 7888 không quy định cọc PRC
  } : {
    src: "tcvn",
    sce: SCE_STD[cls],
    ratio: MU_RATIO[cls],
    Mcr: lookup(MCR_STD, cls, Do),
    Q: kind === "PC" ? null : lookup(Q_STD, cls, Do), // Bảng 1, chú thích: bền cắt chỉ áp dụng cho PHC
  };
  if (!jpp) std.Mu = std.Mcr == null ? null : std.ratio * std.Mcr;

  // ---------------------------------------------------------------- vật liệu
  const fcu = num(p.fcu);
  const sbt = fcu * num(p.kbt);
  const st = fcu * num(p.kt);
  const EcAuto = !isNum(p.Ec);
  const Ec = EcAuto ? ecAIJ(fcu) : num(p.Ec);
  const eps_s = num(p.eps_s), psi = num(p.psi);
  const fpu = num(p.fpu), fpy = num(p.fpy), Ep = num(p.Ep), k = num(p.k);

  // Phụ lục B chọn α theo chủng loại, không suy từ cường độ của cọc PC.
  const pileType = kind === "PC" ? "PC" : "PHC";
  if (!(Number.isFinite(fcu) && fcu >= cylinder[pileType]))
    errors.push(`Cọc ${kind} cần σcu ≥ ${cylinder[pileType]} MPa theo TCVN 7888:2014.`);
  if (!(p.kRa>0 && p.kMu>0 && Ec>0 && Ep>0)) errors.push("Kiểm tra hệ số điều chỉnh và mô đun đàn hồi. Các giá trị phải dương.");

  // ---------------------------------------------------------------- hình học
  const ro = Do / 2, ri = Di / 2, r = d / 2, rp = Dp / 2;
  const Ao = (Math.PI / 4) * (Do ** 2 - Di ** 2);
  const Ap = N1 * (Math.PI / 4) * dpc ** 2;
  // PRC (JP S-601-05, mục 2.(1)): một vòng thép thường không căng, dùng chung ô nhập với tab 5574.
  const ns = kind === "PRC" && isNum(p.ns) ? num(p.ns) : 0, ds = isNum(p.ds) ? num(p.ds) : 16;
  const Dr = isNum(p.Ds) ? num(p.Ds) : Dp, rr = Dr / 2;
  const fry = [300, 345, 400].includes(num(p.grade)) ? num(p.grade) : 400, Er = 200000; // CB300-V, SD345, CB400-V
  const Ar = ns > 0 ? ns * (Math.PI / 4) * ds ** 2 : 0;
  if (ns && !(Number.isInteger(ns) && ns >= 2 && ns <= 300 && ds > 0 && Dr - ds > Di && Dr + ds < Do))
    errors.push("Kiểm tra thép thường PRC: số thanh nguyên ≥ 2, đường kính và vòng thép nằm trong thành cọc.");
  const Ac = Ao - Ap - Ar;
  const n = Ep / Ec, nr = Er / Ec;
  const Acr = Ac + nr * Ar; // tiết diện bê tông quy đổi kể thép thường, chịu lực nén trước (Ace − n·Ap)
  const Ie = (Math.PI / 64) * (Do ** 4 - Di ** 4) + ((n - 1) / 2) * Ap * rp ** 2 + ((nr - 1) / 2) * Ar * rr ** 2;
  const Ze = (2 * Ie) / Do;

  // ---------------------------------------------------------------- ứng suất căng
  const spi = Math.min(0.8 * fpy, num(p.kpi) * fpu);
  const spt = (spi * (1 - k / 2)) / (1 + (n * Ap) / Acr);
  const scpt = (spt * Ap) / Acr;
  const dsr = 0.5 * k * spt;
  const dspsi = (n * psi * scpt + Ep * eps_s) / (1 + ((n * scpt) / spt) * (1 + 0.5 * psi));
  // σce theo hồ sơ (ví dụ catalog JPP) thay cho kết quả hao tổn; σpe suy ngược từ σce.
  const sceUser = isNum(p.sce_in) && num(p.sce_in) > 0;
  const spe = sceUser ? (num(p.sce_in) * Acr) / Ap : spt - dsr - dspsi;
  const sce = sceUser ? num(p.sce_in) : (spe * Ap) / Acr;
  const sceDev = std.sce == null ? null : (sce - std.sce) / std.sce;

  // ---------------------------------------------------------------- uốn
  const Mcr = ((sbt + sce) * Ze) / 1e6 * num(p.kMcr);

  // ---------------------------------------------------------------- dọc trục
  const alpha = pileType === "PC" ? 4 : 3.5;
  const Ral = (fcu / alpha - sce / 4) * Ao / 1000 * num(p.kRa);
  const Ras = 2 * Ral;
  const Pmax = 0.8 * Ras;
  const Ts = (sce * Acr) / 1000;

  // ---------------------------------------------------------------- cắt
  const I = (Math.PI / 4) * (ro ** 4 - ri ** 4);
  const So = (2 / 3) * (ro ** 3 - ri ** 3);
  const phi = 0.5;
  const Qs = ((2 * t * I) / So) * 0.5 * Math.sqrt((sce + 2 * phi * st) ** 2 - sce ** 2) / 1000;

  const base = {
    p, cls: jpp ? jppClass(jpp) : cls, Do, t, Di, d, Dp, N1, dpc, src,
    fcu, sbt, st, Ec, EcAuto, eps_s, psi, fpu, fpy, Ep, k,
    ro, ri, r, rp, Ao, Ap, Ac, n, Ie, Ze,
    ns, ds, Dr, rr, fry, Er, Ar, nr, Acr, prc: Ar > 0,
    passive: Array.from({ length: Ar > 0 ? ns : 0 }, (_, i) => ({ angle: (2 * i + 1) * Math.PI / ns })),
    spi, spt, scpt, dsr, dspsi, spe, sce, sceDev, sceUser,
    Mcr, kind, pileType, alpha, Ral, Ras, Pmax, Ts, I, So, phi, Qs, std,
    ecu: isNum(p.eps_cu) ? num(p.eps_cu) : epsCuAuto(fcu), ecuAuto: !isNum(p.eps_cu),
    // TCVN 7888 6.3.3: lớp bê tông bảo vệ thép ứng lực trước (mặt ngoài và mặt trong)
    cover: Math.min(Do - Dp, Dp - Di) / 2 - dpc / 2, coverMin: Do <= 400 ? 20 : Do <= 500 ? 25 : 35,
  };
  p.eps_cu = base.ecu; // giá trị thực dùng, để báo cáo và Excel hiển thị

  // ---------------------------------------------------------------- M-N cực hạn
  if (!(p.gms>0 && fpu>0 && Ap>0 && Ts>0 && Ts<Ap*fpu/p.gms/1000 && base.ecu>sce/Ec))
    errors.push("Kiểm tra thép PC, hệ số γm, biến dạng và ứng suất hữu hiệu. Cần 0 < Ts < Ap·σpu/γm.");
  if (!(fpy>0 && fpy<fpu && fpy/Ep<0.015 && p.eps_pu>0.015 && p.eps_pu>spe/Ep+sce/Ec))
    errors.push("Kiểm tra thép PC cho M-N: cần σpy < σpu, σpy/Ep < 0,015 và εpu > 0,015.");
  const mn = errors.length ? null : mnCurve(base, p);
  if (mn && (!(mn.Nmax>0 && mn.Nmin<0) ||
      mn.points.some(pt=>!Number.isFinite(pt.M) || pt.M<0)))
    errors.push("Không xác định được đường M–N. Kiểm tra tiết diện, vật liệu và ứng suất trước.");
  const Mu = mn ? mn.Mu * num(p.kMu) : NaN;
  if (mn) for (const pt of mn.points) pt.M *= num(p.kMu);
  if (mn) mn.crack = crackLine(base, mn.points);
  const allow = mn ? allowStress(base) : null;
  if (mn) for (const k of ["long", "short"]) Object.assign(allow[k], allowCurve(base, p, allow[k]));

  if (!Number.isFinite(p.r5N)||!Number.isFinite(p.r5M)||p.r5M<0)
    errors.push("Nhập lực dọc có dấu và trị tuyệt đối mô men không âm.");
  if (mn && !errors.length && (p.r5N || p.r5M)) {
    const N=p.r5N, M=p.r5M;
    const x=N>mn.Nmin && N<mn.Nmax ? solveX(N,base,p) : NaN;
    const limit=N===mn.Nmin || N===mn.Nmax ? 0 : Number.isFinite(x) ? sectionForces(x,base,p).M*num(p.kMu) : null;
    const exceeded = Object.entries({Ral,Pmax,Ras}).filter(([,value])=>N>value).map(([key])=>key);
    // Đường cực hạn có γm = 1 (phá hoại danh nghĩa); so thêm với M–N cho phép dài hạn và ngắn hạn (JP S-601-05).
    const Mal=allow.long.at(N), Mas=allow.short.at(N);
    mn.demand={N,M,limit,exceedsTs:N < -Ts,exceeded,Mal,Mas};
  }

  // ---------------------------------------------------------------- vận chuyển
  const L = num(p.L), layers = num(p.layers), SF = num(p.SF);
  const qc = (Ao * num(p.gamma)) / 1e6;
  const M1 = (qc * L ** 2) / 8;
  const M2 = layers * 0.025 * qc * L ** 2;
  const M3 = (qc * L ** 2) / 18;

  // Với cọc JPP: so với giá trị catalog, cho phép thấp hơn tới 5 % (sai khác mô hình), như σce.
  const jppOk = (x) => x >= 0.95;
  const checks = {
    sce: sceDev == null ? null : { ratio: sceDev, ok: !(sceDev < -0.05), high: !jpp && sceDev > 0.05 },
    Mcr: std.Mcr == null ? null : { ratio: Mcr / std.Mcr, ok: jpp ? jppOk(Mcr / std.Mcr) : Mcr / std.Mcr >= 1 },
    // TCVN 7888 §6.6 và JIS A 5373 E.1: Mu ≥ k·Mcr của Bảng 1. Ngoài bảng mới dùng Mcr tính toán.
    Mu: jpp ? { ratio: Mu / std.Mu, ok: jppOk(Mu / std.Mu), ref: "jpp" }
      : std.ratio == null ? null
      : std.Mcr == null
      ? { ratio: Mu / Mcr, ok: Mu / Mcr >= std.ratio, ref: "calc" }
      : { ratio: Mu / std.Mcr, ok: Mu / std.Mcr >= std.ratio, ref: "table" },
    Qs: std.Q == null ? null : { ratio: Qs / std.Q, ok: jpp ? jppOk(Qs / std.Q) : Qs / std.Q >= 1 },
    M1: { ratio: Mcr / M1, ok: Mcr / M1 > SF },
    M2: { ratio: Mcr / M2, ok: Mcr / M2 > SF },
    M3: { ratio: Mcr / M3, ok: Mcr / M3 > SF },
  };

  return { ...base, mn, Mu, allow, L, layers, SF, qc, M1, M2, M3, checks, errors };
}

// ====================================================================== M-N
// Mô men cực hạn theo cách tính thông dụng cho cọc bê tông đúc sẵn của Nhật
// (COPITA, "既製コンクリート杭－基礎構造設計マニュアル－建築編", 2009; dùng trong
// BRI, báo cáo 195, mục 2.3.3, và JP S-601-05 mục 3-1). Đây là cơ sở các giá trị
// Mu trong JIS A 5373 Phụ lục E, chép lại ở TCVN 7888:2014 Bảng 5.
//   - Tiết diện phẳng; bê tông không chịu kéo.
//   - Bê tông: song tuyến, tăng theo Ec tới σcu rồi giữ σcu tới εcu (không có hệ số 0,85).
//   - Thép PC: ba đoạn, Ep tới σpy, tuyến tính tới σpu tại ε = 0,015, giữ σpu tới εpu.
//   - Ứng suất trước: dời gốc quan hệ ứng suất – biến dạng. Thép kéo sẵn σpe/Ep,
//     bê tông nén sẵn σce/Ec.
//   - Trạng thái cực hạn: thớ bê tông ngoài cùng đạt εcu hoặc thép PC đạt εpu.
// Thép quy đổi thành 40 thanh đều trên vòng Dp (tương đương ống thành mỏng).
// Biến x là độ sâu trục trung hòa thật (tổng biến dạng bê tông bằng 0), tính từ
// thớ nén. x âm: toàn tiết diện chịu kéo. x = ±∞: biến dạng đều.

const NBAR = 40;
const EPS_PU2 = 0.015; // biến dạng thép khi đạt σpu (COPITA, JP S-601 Hình 2)

/** εcu theo COPITA: PHC Fc85 và PC 0,0025; PHC Fc105 0,00265. */
export function epsCuAuto(fcu) {
  return fcu >= 105 ? 0.00265 : 0.0025;
}

/** Các đại lượng vật liệu dùng chung cho mô hình M-N. */
function mnModel(s, p) {
  const gm = num(p.gms);
  const ecu = s.ecu, epu = num(p.eps_pu);
  const fc = s.fcu, ecy = fc / s.Ec;
  const fpy = s.fpy / gm, fpu = s.fpu / gm, epy = s.fpy / s.Ep;
  const pseps = s.spe / s.Ep + s.sce / s.Ec; // biến dạng kéo của thép khi bê tông về 0
  const R = s.Do / 2, Ri = s.Di / 2, rp = s.Dp / 2;
  const dbar = R + rp; // độ sâu thanh thép xa nhất
  const steel = (e) => { // e > 0: kéo
    const a = Math.abs(e);
    const f = a <= epy ? s.Ep * a / gm
      : a <= EPS_PU2 ? fpy + (fpu - fpy) * (a - epy) / (EPS_PU2 - epy) : fpu;
    return Math.sign(e) * f;
  };
  const conc = (e) => (e <= 0 ? 0 : e < ecy ? s.Ec * e : fc);
  const ys = Array.from({ length: NBAR / 2 }, (_, i) => rp * Math.cos((Math.PI / NBAR) * (2 * i + 1)));
  // Thép thường PRC (JP S-601-05 Hình 3): đàn dẻo lý tưởng Er, σry; không có ứng suất ban đầu,
  // biến dạng bằng biến dạng bê tông cùng thớ (gốc khi bê tông về 0, như macro nmprc).
  const rebar = (e) => Math.sign(e) * Math.min(Math.abs(e) * s.Er, s.fry);
  const yr = s.Ar > 0 ? Array.from({ length: NBAR / 2 }, (_, i) => s.rr * Math.cos((Math.PI / NBAR) * (2 * i + 1))) : [];
  return { gm, ecu, epu, fc, ecy, pseps, R, Ri, rp, dbar, steel, conc, ys, Abar: s.Ap / NBAR,
    rebar, yr, Arbar: s.Ar / NBAR, dr: R + (s.rr || 0) };
}

// Bề rộng vành khăn tại độ sâu d (tính từ thớ nén).
function width(d, R, Ri) {
  const y = R - d;
  const w = (r) => (Math.abs(y) < r ? 2 * Math.sqrt(r * r - y * y) : 0);
  return w(R) - w(Ri);
}

// ∫ f(d)·b(d) dd và ∫ f(d)·b(d)·(R − d) dd trên [a, b], Simpson từng đoạn
// tách tại mép trong, mép ngoài và điểm chuyển đàn hồi – dẻo.
function integrate(f, a, b, m) {
  const cuts = [a, b, m.R - m.Ri, m.R + m.Ri].filter((v) => v >= a && v <= b).sort((u, v) => u - v);
  let F = 0, M = 0;
  for (let k = 0; k + 1 < cuts.length; k++) {
    const lo = cuts[k], hi = cuts[k + 1];
    if (hi - lo < 1e-12) continue;
    const n = 64, h = (hi - lo) / n;
    for (let i = 0; i <= n; i++) {
      const d = lo + i * h;
      const wgt = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * h / 3;
      const q = f(d) * width(d, m.R, m.Ri) * wgt;
      F += q; M += q * (m.R - d);
    }
  }
  return { F, M };
}

/** Độ cong φ (1/mm) và biến dạng thớ nén khi trục trung hòa ở độ sâu x. */
function curvature(x, m, lim) {
  if (lim) { // trạng thái cho phép (PRC): bê tông nén tới σca hoặc thép thường kéo tới σra
    const phiC = x > 0 ? lim.ec / x : Infinity;
    const phiR = m.yr.length && x < m.dr ? lim.er / (m.dr - x) : Infinity;
    return { phi: Math.min(phiC, phiR), mode: phiC <= phiR ? "concrete" : "rebar" };
  }
  const phiS = x < m.dbar ? (m.epu - m.pseps) / (m.dbar - x) : Infinity; // thép đạt εpu
  const phiC = x > 0 ? m.ecu / x : Infinity;                              // bê tông đạt εcu
  const phi = Math.min(phiS, phiC);
  return { phi, mode: phiC <= phiS ? "concrete" : "steel" };
}

export function sectionForces(x, s, p, lim = null) {
  const m = mnModel(s, p);
  // biến dạng nén tổng của bê tông tại độ sâu d
  let ec, mode, phi = 0;
  if (x === Infinity) { ec = () => (lim ? lim.ec : m.ecu); mode = "concrete"; }
  else if (x === -Infinity) { ec = lim ? () => -lim.er : () => m.pseps - m.epu; mode = "steel"; }
  else { ({ phi, mode } = curvature(x, m, lim)); ec = (d) => phi * (x - d); }

  // bê tông: chỉ vùng nén [0, min(x, Do)]; tách tại điểm đạt εcy
  let Fc = 0, Mc = 0;
  const top = Math.min(Number.isFinite(x) ? x : x > 0 ? s.Do : 0, s.Do);
  if (top > 0) {
    const cuts = [0, top];
    if (phi > 0) { const dy = x - m.ecy / phi; if (dy > 0 && dy < top) cuts.splice(1, 0, dy); }
    for (let k = 0; k + 1 < cuts.length; k++) {
      const r = integrate((d) => m.conc(ec(d)), cuts[k], cuts[k + 1], m);
      Fc += r.F; Mc += r.M;
    }
  }

  // thép PC (20 cặp đối xứng); trừ phần bê tông bị thanh thép chiếm chỗ
  let Fs = 0, Ms = 0;
  const bars = [];
  for (const y of m.ys) for (const yy of [y, -y]) {
    const e = ec(m.R - yy);
    const strain = m.pseps - e;       // kéo dương
    const f = m.steel(strain);
    const F = (-f * m.Abar - m.conc(e) * m.Abar) / 1000; // kN, nén dương
    Fs += F; Ms += F * yy;
    bars.push({ y: yy, strain, f, F });
  }
  // thép thường PRC (20 cặp đối xứng), cũng trừ bê tông chỗ thanh
  let Fr = 0, Mr = 0;
  for (const y of m.yr) for (const yy of [y, -y]) {
    const e = ec(m.R - yy);
    const F = ((m.rebar(e) - m.conc(e)) * m.Arbar) / 1000;
    Fr += F; Mr += F * yy;
  }
  Fs += Fr; Ms += Mr;
  const N = Fc / 1000 + Fs;
  const M = (Mc / 1000 + Ms) / 1000;
  const yc = Fc > 0 ? Mc / Fc : 0;
  return { N, M: Math.abs(M) < 1e-12 ? 0 : M, Fc: Fc / 1000, yc, Fs, Ms, Fr, Mr, bars, x, phi, mode,
    epsTop: ec(0), epsSteel: Math.max(...bars.map((b) => b.strain)) };
}

const toX = (t, Do) => Do * Math.tan((Math.PI / 2) * t);

/** Tìm độ sâu trục trung hòa x (mm) để ΣF = N bằng chia đôi. */
export function solveX(N, s, p, lim = null) {
  const F = (t) => sectionForces(toX(t, s.Do), s, p, lim).N;
  let lo = -1 + 1e-12, hi = 1 - 1e-12;
  if (!(F(lo) < N && F(hi) > N)) return NaN;
  for (let it = 0; it < 200; it++) {
    const mid = 0.5 * (lo + hi);
    if (F(mid) < N) lo = mid; else hi = mid;
    if (hi - lo < 1e-13) break;
  }
  return toX(0.5 * (lo + hi), s.Do);
}

export function mnCurve(s, p) {
  const Nmin = sectionForces(-Infinity, s, p).N; // thép đều tại εpu: −Ap·σpu/γm − Ar·σry
  const Nmax = sectionForces(Infinity, s, p).N;  // bê tông đều tại εcu
  const Ns = [];
  for (let i = 1; i <= 16; i++) Ns.push(i === 16 ? 0 : Nmin * (16 - i) / 16);
  for (let j = 1; j < 24; j++) Ns.push(Nmax * j / 24);
  Ns.push(Nmax * 0.99); // khép mượt về M = 0 ở đầu nén
  const points = [{ N: Nmin, x: null, M: 0 }, ...Ns.map((N) => {
    const x = solveX(N, s, p);
    const r = Number.isFinite(x) ? sectionForces(x, s, p) : null;
    return { N, x, M: r ? r.M : NaN, mode: r?.mode };
  }), { N: Nmax, x: null, M: 0 }];
  const i0 = points.findIndex((pt) => pt.N === 0);
  return { Nmin, Nmax, points, originalMin: -s.Ts, Mu: points[i0].M };
}

// ====================================================================== M–N cho phép
// JP S-601-05 (Japan Pile), cũng là cách của catalog JP-PHC/ST và JP-CPRC:
//  - cọc PC, PHC (phần PHC, mục 3.(2)): tiết diện đàn hồi không nứt
//      M_ca = Ze(σca − σce − N/Ae),  M_ta = Ze(σce + N/Ae + σta),  M_a = min(M_ca, M_ta);
//  - cọc PRC (mục 2.(2)): mô hình thớ, bỏ qua bê tông chịu kéo; đạt khi thớ bê tông nén ngoài
//    cùng tới σca hoặc thép thường chịu kéo ngoài cùng tới σra.
// σca dài hạn = σcu/α (α như R_al của TCVN 7888 Phụ lục B: Fc/3.5 với PHC), ngắn hạn = 2σca;
// σta = σce/4 (dài hạn), σce/2 (ngắn hạn); σra = 215 MPa (195 với CB300-V và SD345 từ D29) dài hạn,
// bằng σry khi ngắn hạn (JP S-601-05 Bảng 1, Bảng 3).
export function allowStress(s) {
  const sca = s.fcu / s.alpha;
  const ral = s.fry <= 300 || (s.fry === 345 && s.ds >= 28.6) ? 195 : 215;
  return {
    long: { sca, sta: s.sce / 4, sra: ral },
    short: { sca: 2 * sca, sta: s.sce / 2, sra: s.fry },
  };
}

export function allowCurve(s, p, a) {
  const Ae = s.Ao + (s.n - 1) * s.Ap + (s.nr - 1) * s.Ar;
  if (!(s.Ar > 0)) {
    const kM = s.Ze / 1e6, kN = Ae / 1000;
    const Nmin = -(s.sce + a.sta) * kN, Nmax = (a.sca - s.sce) * kN;
    const Np = ((a.sca - a.sta) / 2 - s.sce) * kN;
    const M = (N) => Math.max(0, kM * Math.min(a.sca - s.sce - N / kN, s.sce + N / kN + a.sta));
    const Ns = [Nmin, ...(Nmin < 0 && Np > 0 ? [0] : []), Np, ...(Np < 0 && Nmax > 0 ? [0] : []), Nmax];
    const at = (N) => (N >= Nmin && N <= Nmax ? M(N) : null);
    return { Ae, Nmin, Nmax, M0: M(0), points: Ns.map((N) => ({ N, M: M(N) })), model: "elastic", at };
  }
  const lim = { ec: a.sca / s.Ec, er: a.sra / s.Er };
  const Nmin = sectionForces(-Infinity, s, p, lim).N, Nmax = sectionForces(Infinity, s, p, lim).N;
  const Ns = [];
  for (let i = 1; i <= 12; i++) Ns.push(i === 12 ? 0 : Nmin * (12 - i) / 12);
  for (let j = 1; j < 20; j++) Ns.push(Nmax * j / 20);
  Ns.push(Nmax * 0.99);
  const points = [{ N: Nmin, M: 0 }, ...Ns.map((N) => {
    const x = solveX(N, s, p, lim);
    return { N, M: Number.isFinite(x) ? sectionForces(x, s, p, lim).M : NaN };
  }), { N: Nmax, M: 0 }];
  const at = (N) => {
    if (!(N >= Nmin && N <= Nmax)) return null;
    if (N === Nmin || N === Nmax) return 0;
    const x = solveX(N, s, p, lim);
    return Number.isFinite(x) ? sectionForces(x, s, p, lim).M : null;
  };
  return { Ae, Nmin, Nmax, M0: points.find((pt) => pt.N === 0).M, points, model: "fiber", at };
}

// ====================================================================== N–Mcr
// Đường nứt theo JIS A 5373 E.1 / TCVN 7888 Bảng 5 (M11, M21, M31) và
// JP S-601 (Get_NMc_PRC): Mcr(N) = (σbt + σce + N/Ae)·Ze, tuyến tính theo N.
// Phần tại N = 0 lấy đúng Mcr đã tính (kể cả hệ số kMcr); phần N·Ze/Ae là cơ học
// thuần nên không nhân kMcr. Ae = Ao + (n − 1)·Ap. Đường bị chặn ở hai giao điểm với
// đường cong cực hạn: ngoài đoạn đó cọc phá hoại trước khi nứt.
export function crackLine(s, pts) {
  const Ae = s.Ao + (s.n - 1) * s.Ap + (s.nr - 1) * s.Ar;
  const k = s.Ze / Ae / 1000;           // kNm/kN
  const f = (N) => s.Mcr + k * N;
  const g = (pt) => f(pt.N) - pt.M;     // > 0: đường nứt nằm ngoài đường cực hạn
  const cross = (a, b) => {             // giao của đường nứt với đoạn a–b
    const t = g(a) / (g(a) - g(b));
    const N = a.N + t * (b.N - a.N);
    return { N, M: f(N) };
  };
  const N0 = -s.Mcr / k;                // đường nứt cắt trục M = 0 (kéo)
  let start = null, end = null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (!start) {
      if (a.N <= N0 && N0 <= b.N && f(N0) <= a.M + (N0 - a.N) * (b.M - a.M) / (b.N - a.N) + 1e-9) start = { N: N0, M: 0 };
      else if (g(a) > 0 && g(b) <= 0) start = cross(a, b);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const a = pts[i - 1], b = pts[i];
    if (g(b) > 0 && g(a) <= 0) { end = cross(a, b); break; }
  }
  if (!start || !end || !(end.N > start.N)) return null;
  const points = [start, ...(start.N < 0 && end.N > 0 ? [{ N: 0, M: f(0) }] : []), end];
  return { Ae, slope: k, start, end, points };
}

/** Phiên bản mặc định của trạng thái lưu và link chia sẻ. 2: kMcr mặc định 1 (trước là 0.8). */
export const STATE_REV = 2;

/** Trạng thái lưu từ bản cũ chuyển sang mặc định mới.
 *  - Không có eps_pu: mô hình R5 cũ (γm = 1,05, εcu = 0,003).
 *  - rev < 2: kMcr = 0.8 là mặc định cũ, chuyển thành 1. */
export function migrateR5(inp, rev = 1) {
  const q = { ...inp };
  // Bản cũ: mixType PC/PHC/NPH vừa là chủng loại vừa chọn σcu; PRC khi có thép thường.
  if (!q.kind && ("mixType" in q || "ns" in q)) q.kind = pileKind(q);
  if (["PC", "PHC", "NPH"].includes(q.mixType)) q.mixType = "std";
  delete q.customPile;
  if (!(rev >= 2) && q.kMcr === 0.8) q.kMcr = DEFAULTS.kMcr;
  if (!("eps_pu" in q)) {
    if (q.gms === 1.05) q.gms = DEFAULTS.gms;
    if (q.eps_cu === 0.003) q.eps_cu = null;
  }
  return q;
}
