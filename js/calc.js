// Tính toán sức chịu tải vật liệu cọc bê tông ly tâm ứng lực trước theo TCVN 7888:2014.
// Mô hình gốc từ file Excel "SCTVL coc ly tam theo TCVN7888 R5 2.xlsm":
//   - sheet "Bang tinh"  : các đại lượng hình học, ứng suất, khả năng chịu lực
//   - sheet "M-N Curves" + macro VBA Chay_M_N_Curves (Goal Seek) : đường cong M-N cực hạn, Mu
// Đơn vị: mm, MPa, kN, kNm (như file gốc).

import { DP, SECTION, MCR_STD, Q_STD, SCE_STD, MU_RATIO, lookup } from "./data.js";

import { cylinder, jis } from "./materials.js";

export const DEFAULTS = {
  r5N: 0, r5M: 0, customPile: "",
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
  kMcr: 0.8,         // Hệ số điều chỉnh Mcr (ô K45 trong file gốc)
  kMu: 1,            // Hệ số điều chỉnh Mu (ô K46)
  kRa: 1,            // Hệ số điều chỉnh Ral (ô K48)
  gms: 1.05,         // Hệ số vật liệu thép khi tính M-N
  eps_cu: 0.003,     // Biến dạng cực hạn của bê tông
  L: 19,             // Chiều dài cọc (m)
  layers: 1,         // Số lớp cọc chất chồng
  SF: 1.6,           // Hệ số an toàn khi cẩu/xếp cọc
  gamma: 26,         // Trọng lượng riêng bê tông (kN/m³)
};

const isNum = (v) => v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
const num = (v) => Number(v);

/** Module đàn hồi theo AIJ (công thức ô I17 khi bỏ trống K17). */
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
    if (isNum(user)) return { v: num(user), src: "user" };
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
  const std = {
    sce: SCE_STD[cls],
    ratio: MU_RATIO[cls],
    Mcr: lookup(MCR_STD, cls, Do),
    Q: lookup(Q_STD, cls, Do),
  };
  std.Mu = std.Mcr === null ? null : std.ratio * std.Mcr;

  // ---------------------------------------------------------------- vật liệu
  const fcu = num(p.fcu);
  const sbt = fcu * num(p.kbt);
  const st = fcu * num(p.kt);
  const EcAuto = !isNum(p.Ec);
  const Ec = EcAuto ? ecAIJ(fcu) : num(p.Ec);
  const eps_s = num(p.eps_s), psi = num(p.psi);
  const fpu = num(p.fpu), fpy = num(p.fpy), Ep = num(p.Ep), k = num(p.k);

  // Phụ lục B chọn α theo chủng loại, không suy từ cường độ của cọc PC.
  const pileType = p.mixType === "custom" ? p.customPile : p.mixType ?? "PHC";
  if (!Object.hasOwn(cylinder,pileType)) errors.push("Chọn chủng loại PC, PHC hoặc NPH theo hồ sơ để xác định α.");
  else if (!(Number.isFinite(fcu) && fcu >= cylinder[pileType]))
    errors.push(`Cọc ${pileType} cần σcu ≥ ${cylinder[pileType]} MPa theo TCVN 7888:2014.`);
  if (!(p.kRa>0 && p.kMu>0 && Ec>0 && Ep>0)) errors.push("Kiểm tra hệ số điều chỉnh và mô đun đàn hồi. Các giá trị phải dương.");

  // ---------------------------------------------------------------- hình học
  const ro = Do / 2, ri = Di / 2, r = d / 2, rp = Dp / 2;
  const Ao = (Math.PI / 4) * (Do ** 2 - Di ** 2);
  const Ap = N1 * (Math.PI / 4) * dpc ** 2;
  const Ac = Ao - Ap;
  const n = Ep / Ec;
  const Ie = (Math.PI / 64) * (Do ** 4 - Di ** 4) + (n / 2) * Ap * rp ** 2;
  const Ze = (2 * Ie) / Do;

  // ---------------------------------------------------------------- ứng suất căng
  const spi = Math.min(0.8 * fpy, num(p.kpi) * fpu);
  const spt = (spi * (1 - k / 2)) / (1 + (n * Ap) / Ac);
  const scpt = (spt * Ap) / Ac;
  const dsr = 0.5 * k * spt;
  const dspsi = (n * psi * scpt + Ep * eps_s) / (1 + ((n * scpt) / spt) * (1 + 0.5 * psi));
  const spe = spt - dsr - dspsi;
  const sce = (spe * Ap) / Ac;
  const sceDev = (sce - std.sce) / std.sce;

  // ---------------------------------------------------------------- uốn
  const Mcr = ((sbt + sce) * Ze) / 1e6 * num(p.kMcr);

  // ---------------------------------------------------------------- dọc trục
  const alpha = pileType === "PC" ? 4 : 3.5;
  const Ral = (fcu / alpha - sce / 4) * Ao / 1000;
  const Ras = 2 * Ral;
  const Pmax = 0.8 * Ras;
  const RalR5 = Ral * num(p.kRa); // K48 riêng của bảng tính, ngoài Phụ lục B
  const Ts = (sce * Ac) / 1000;

  // ---------------------------------------------------------------- cắt
  const I = (Math.PI / 4) * (ro ** 4 - ri ** 4);
  const So = (2 / 3) * (ro ** 3 - ri ** 3);
  const phi = 0.5;
  const Qs = ((2 * t * I) / So) * 0.5 * Math.sqrt((sce + 2 * phi * st) ** 2 - sce ** 2) / 1000;

  const base = {
    p, cls, Do, t, Di, d, Dp, N1, dpc, src,
    fcu, sbt, st, Ec, EcAuto, eps_s, psi, fpu, fpy, Ep, k,
    ro, ri, r, rp, Ao, Ap, Ac, n, Ie, Ze,
    spi, spt, scpt, dsr, dspsi, spe, sce, sceDev,
    Mcr, pileType, alpha, Ral, Ras, Pmax, RalR5, Ts, I, So, phi, Qs, std,
  };

  // ---------------------------------------------------------------- M-N cực hạn
  if (!(p.gms>0 && fpu>0 && Ap>0 && Ts>0 && Ts<Ap*fpu/p.gms/1000 && p.eps_cu>sce/Ec))
    errors.push("Kiểm tra thép PC, hệ số γm, biến dạng và ứng suất hữu hiệu. Cần 0 < Ts < Ap·σpu/γm.");
  const mn = errors.length ? null : mnCurve(base, p);
  if (mn && (!(mn.Nmax>0 && mn.originalMax>0 && mn.originalMax<mn.Nmax) ||
      mn.points.some(pt=>!Number.isFinite(pt.M) || pt.M<0)))
    errors.push("Không xác định được nhánh nén R5. Kiểm tra tiết diện, vật liệu và ứng suất trước.");
  const Mu = mn ? mn.Mu * num(p.kMu) : NaN;
  if (mn) for (const pt of mn.points) pt.M *= num(p.kMu);

  if (!Number.isFinite(p.r5N)||!Number.isFinite(p.r5M)||p.r5M<0)
    errors.push("Nhập lực dọc có dấu và trị tuyệt đối mô men không âm.");
  if (mn && !errors.length && (p.r5N || p.r5M)) {
    const N=p.r5N, M=p.r5M;
    const x=N>mn.Nmin && N<mn.Nmax ? solveX(N,base,p) : NaN;
    const limit=N===mn.Nmin || N===mn.Nmax ? 0 : Number.isFinite(x) ? sectionForces(x,base,p).M*num(p.kMu) : null;
    const exceeded = Object.entries({Ral,Pmax,Ras}).filter(([,value])=>N>value).map(([key])=>key);
    mn.demand={N,M,limit,exceedsTs:N < -Ts,exceeded};
  }

  // ---------------------------------------------------------------- vận chuyển
  const L = num(p.L), layers = num(p.layers), SF = num(p.SF);
  const qc = (Ao * num(p.gamma)) / 1e6;
  const M1 = (qc * L ** 2) / 8;
  const M2 = layers * 0.025 * qc * L ** 2;
  const M3 = (qc * L ** 2) / 18;

  const checks = {
    sce: { ratio: sceDev, ok: !(sceDev < -0.05) },
    Mcr: std.Mcr === null ? null : { ratio: Mcr / std.Mcr, ok: Mcr / std.Mcr >= 1 },
    Mu: { ratio: Mu / Mcr, ok: Mu / Mcr >= std.ratio },
    Qs: std.Q === null ? null : { ratio: Qs / std.Q, ok: Qs / std.Q >= 1 },
    M1: { ratio: Mcr / M1, ok: Mcr / M1 > SF },
    M2: { ratio: Mcr / M2, ok: Mcr / M2 > SF },
    M3: { ratio: Mcr / M3, ok: Mcr / M3 > SF },
  };

  return { ...base, mn, Mu, L, layers, SF, qc, M1, M2, M3, checks, errors };
}

// ====================================================================== M-N
// Sheet "M-N Curves": tiết diện thép quy đổi thành 40 thanh đều nhau trên vòng Dp
// (20 cặp đối xứng), bê tông vùng nén dạng khối chữ nhật 0.85σcu trên chiều sâu 0.9x,
// biến dạng bê tông thớ ngoài εcu = 0.003. Với mỗi lực dọc N, tìm x sao cho
// ΣF = N (Goal Seek trong macro) rồi lấy M.

const NBAR = 40;

export function sectionForces(x, s, p) {
  const R = s.Do / 2;              // V73 / L6/2
  const Ri = s.Di / 2;             // V74
  const EpG = s.Ep;                // MPa
  const gm = num(p.gms);
  const fpu = s.fpu;
  const eps_pt = s.spt / EpG;      // H45: biến dạng căng trước (dùng σpt)
  const eps_ce = s.sce / s.Ec;     // T45
  const epsTop = num(p.eps_cu) - eps_ce; // V45

  // luật ứng suất – biến dạng thép DƯL (F61, G61, I61)
  const e1 = (0.8 * fpu) / EpG / gm;
  const F61 = (0.8 * fpu) / gm;
  const G61 = ((0.2 * fpu) / gm) / (0.005 + (0.2 * fpu) / EpG / gm);
  const fmax = fpu / gm;

  // Khi độ cong bằng 0, tất cả thanh có cùng biến dạng. Dùng cùng luật
  // ứng suất ở giới hạn này để tránh chia vô cực cho vô cực.
  const uniform = x === Infinity;
  const Abar = s.Ap / NBAR;
  let Fs = 0, Ms = 0; // kN, kNmm
  const bars = [];
  for (let i = 1; i <= NBAR / 2; i++) {
    const y = (s.Dp / 2) * Math.cos((Math.PI / NBAR) * (2 * i - 1));
    const strain = -eps_pt + (uniform ? epsTop : epsTop * (y + x - R) / x);
    let f = 0;
    if (strain < 0) {
      f = strain > -e1 ? strain * EpG : Math.max(-fmax, -F61 - G61 * (-strain - e1));
    }
    const F = (f * Abar * 2) / 1000;
    Fs += F;
    Ms += F * y;
    bars.push({ y, strain, f, F });
  }

  // bê tông: hình viên phân ngoài trừ hình viên phân trong (V73..Y82)
  const a = R - 0.9 * x;
  const seg = (rad) => {
    const c = Math.min(1, Math.max(-1, a / rad));
    const th = 2 * Math.acos(c);
    const chord = 2 * Math.sqrt(Math.max(0, rad * rad - a * a));
    const A = (rad * rad) / 2 * (th - Math.sin(th));
    const yb = A > 0 ? chord ** 3 / 12 / A : 0;
    return { th, chord, A, y: yb };
  };
  const out = seg(R);
  const blk = 0.9 * x;
  const sw = blk < R - Ri ? 0 : blk > R + Ri ? 2 : 1;
  const inn = sw === 0 ? { th: 0, chord: 0, A: 0, y: 0 }
    : sw === 2 ? { th: 2 * Math.PI, chord: 0, A: Math.PI * Ri * Ri, y: 0 }
    : seg(Ri);
  const Acomp = uniform ? s.Ao : out.A - inn.A;
  if (uniform) Ms = 0; // đối xứng qua tâm
  const yc = Acomp > 0 ? (out.A * out.y - inn.A * inn.y) / Acomp : 0;
  const fc = 0.85 * s.fcu;
  const Fc = (fc * Acomp) / 1000;

  return { N: Fc + Fs, M: (Fc * yc + Ms) / 1000, Fc, yc, Acomp, Fs, Ms, bars, x };
}

/** Tìm x (mm) để ΣF = N bằng chia đôi (thay cho Goal Seek). */
export function solveX(N, s, p) {
  const F = (x) => sectionForces(x, s, p).N;
  let lo = 1e-6, hi = s.Do;
  if (F(lo) > N) return NaN;
  let guard = 0;
  while (F(hi) < N) {
    hi *= 2;
    if (++guard > 40) return NaN;
  }
  for (let it = 0; it < 200; it++) {
    const mid = 0.5 * (lo + hi);
    if (F(mid) < N) lo = mid; else hi = mid;
    if (hi - lo < 1e-10 * hi) break;
  }
  return 0.5 * (lo + hi);
}

export function mnCurve(s, p) {
  const originalMin = -s.Ts;                                              // AB38
  const originalMax = (0.85 * s.fcu * s.Ac) / 1000 - (s.spt * s.Ap) / 1000; // AB39
  // AB39 là điểm lấy mẫu cuối của Excel. R5 dùng diện tích khối nén
  // nguyên vành ở x → ∞. Nmax này độc lập với Ral, Ras của Phụ lục B.
  const Nmax = sectionForces(Infinity,s,p).N;
  const Ns = [];
  // x → 0: compression block vanishes, all equivalent bars reach fpu/γm.
  const Nmin = -s.Ap * s.fpu / p.gms / 1000;
  const count = Nmin < originalMin ? 12 : 0;
  for (let i = 0; i < count; i++) Ns.push(Nmin + i*(originalMin-Nmin)/count);
  for (let i = 0; i <= 3; i++) Ns.push(originalMin * ((3-i)/3) || 0);
  for (let j = 1; j <= 12; j++) Ns.push(originalMax * (j/12));
  for (let j = 1; j < 12; j++) Ns.push(originalMax + (Nmax-originalMax)*(j/12));
  const points = Ns.map((N) => {
    if (N === Nmin) return { N, x:0, M:0 };
    const x = solveX(N, s, p);
    const r = Number.isFinite(x) ? sectionForces(x, s, p) : null;
    return { N, x, M: r ? r.M : NaN };
  });
  points.push({N:Nmax, x:null, M:0});
  return { Nmin, Nmax, points, originalMin, originalMax, Mu: points[count+3].M };
}
