// So khớp js/calc.js với các giá trị Excel đã tính sẵn trong file gốc
// (SCTVL coc ly tam theo TCVN7888 R5 2.xlsm — cọc loại A, D400, t = 75, Ec = 40000).
// Chạy: node tools/test_calc.mjs
import { calculate } from "../js/calc.js";

const r = calculate({ cls: "A", Do: 400, t: 75 });

const expect = {
  Di: 250, d: 325, Dp: 320, N1: 10, dpc: 7.1,
  sbt: 8, st: 6.4, Ec: 40000,
  Ao: 76576.3209312512, Ap: 395.91921416865364, Ac: 76180.40171708255, n: 5,
  Ie: 1090228292.657006, Ze: 5451141.46328503,
  spi: 993.9999999999999, spt: 956.7141751761518, scpt: 4.972164964769624,
  dsr: 11.958927189701898, dspsi: 75.78310549480608, spe: 868.9721424916438,
  sce: 4.51615848742099, Mcr: 54.581880393461915, Mu: 91.86577650518812,
  Ral: 1663.8582065727414, Ras: 3327.716413145483, Pmax: 2662.1731305163867,
  Ts: 344.0427677897429, I: 1064889462.9502121, So: 4031250, Qs: 196.8936072287392,
  qc: 1.9909843442125315, M1: 89.84316853259048, M2: 17.968633706518098, M3: 39.93029712559577,
};
// Cột AB/AC của sheet M-N Curves (kết quả macro Goal Seek)
const mnExcel = [
  [-344.0427677897429, 35.34342053223432], [-229.36184519316197, 55.00166270998922],
  [-114.680922596581, 73.81752357676348], [0, 91.86577650518812],
  [400.12381602848836, 149.44283659029804], [800.2476320569767, 199.08463931049897],
  [1200.371448085465, 237.95579886922732], [1600.4952641139535, 266.0266205862429],
  [2000.6190801424418, 281.9216600720839], [2400.74289617093, 284.03178140734593],
  [2800.8667121994185, 271.74275000251055], [3200.990528227907, 245.3399773026126],
  [3601.1143442563953, 206.51571169347068], [4001.2381602848836, 157.57444933831502],
  [4401.361976313372, 100.66761859824196], [4801.48579234186, 34.74603000141196],
];

let fail = 0;
const close = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
for (const [k, v] of Object.entries(expect)) {
  const ok = close(r[k], v, 1e-6);
  if (!ok) { fail++; console.log(`SAI  ${k}: ${r[k]} ≠ ${v}`); }
}
// 16 điểm của Excel bắt đầu tại N = −Ts (AB38); trước/sau đó là phần nối dài tới trục hoành
const i0 = r.mn.points.findIndex((pt) => close(pt.N, mnExcel[0][0], 1e-9));
if (i0 < 0) { fail++; console.log("SAI  không tìm thấy điểm N = −Ts trên đường cong"); }
mnExcel.forEach(([N, M], i) => {
  const pt = r.mn.points[i0 + i] ?? { N: NaN, M: NaN };
  const okN = close(pt.N, N, 1e-9);
  const okM = close(pt.M, M, 1e-5); // Goal Seek của Excel dừng ở |ΣF − N| ≈ 1e-6
  if (!okN || !okM) { fail++; console.log(`SAI  M-N #${i}: N=${pt.N} M=${pt.M} ≠ (${N}, ${M})`); }
});
// Đường cong phải chạm trục hoành (M = 0) ở cả đầu kéo và đầu nén, N tăng dần
{
  const pts = r.mn.points, first = pts[0], lastPt = pts[pts.length - 1];
  if (first.M !== 0 || first.N !== r.mn.Nmin) { fail++; console.log(`SAI  đầu kéo không chạm trục: N=${first.N} M=${first.M}`); }
  if (lastPt.M !== 0 || lastPt.N !== r.mn.Nmax) { fail++; console.log(`SAI  đầu nén không chạm trục: N=${lastPt.N} M=${lastPt.M}`); }
  if (pts.some((pt, i) => i && !(pt.N > pts[i - 1].N))) { fail++; console.log("SAI  N không tăng dần"); }
  if (pts.some((pt) => !(pt.M >= 0))) { fail++; console.log("SAI  có điểm M âm hoặc NaN"); }
  // M giảm dần về 0 ở hai đầu (không nhảy đột ngột): hai điểm sát đầu nén nhỏ hơn đỉnh nhiều
  const Mpeak = Math.max(...pts.map((pt) => pt.M));
  if (!(pts[pts.length - 2].M < 0.1 * Mpeak)) { fail++; console.log(`SAI  nhánh nén rơi đột ngột về 0 (M áp chót = ${pts[pts.length - 2].M})`); }
}
console.log(`Kiểm tra checks: Mcr/Mcr_tc=${r.checks.Mcr.ratio.toFixed(4)} Mu/Mcr=${r.checks.Mu.ratio.toFixed(4)} Qs/Q_tc=${r.checks.Qs.ratio.toFixed(4)}`);
if (r.errors.length) { fail++; console.log("Lỗi:", r.errors); }

// Thêm: mọi tổ hợp loại × đường kính có trong bảng tra đều phải tính được
import { CLASSES, DIAMETERS } from "../js/data.js";
for (const cls of CLASSES) for (const Do of DIAMETERS) {
  const q = calculate({ cls, Do });
  if (q.errors.length) continue; // N/A trong bảng
  const bad = q.mn.points.filter((pt) => !Number.isFinite(pt.M));
  if (bad.length || !(q.Mu > 0)) { fail++; console.log(`SAI  ${cls} D${Do}: M-N không giải được`); }
}

console.log(fail ? `${fail} lỗi` : "Tất cả khớp với Excel ✔");
process.exit(fail ? 1 : 0);
