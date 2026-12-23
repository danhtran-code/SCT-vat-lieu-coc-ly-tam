// So khớp js/calc.js với các giá trị Excel đã tính sẵn trong file gốc
// (SCTVL coc ly tam theo TCVN7888 R5 2.xlsm — cọc loại A, D400, t = 75, Ec = 40000).
// Riêng đường cong M-N và Mu không còn theo sheet "M-N Curves" của file gốc mà theo
// JIS A 5373 / COPITA, nên được kiểm tra với bảng JIS A 5373 E.1 (= TCVN 7888 Bảng 5).
// Chạy: node tools/test_calc.mjs
import { calculate, solveX, sectionForces, migrateR5 } from "../js/calc.js";

const r = calculate({ cls: "A", Do: 400, t: 75, kMcr: 0.8 }); // ô K45 của file gốc = 0.8

const expect = {
  Di: 250, d: 325, Dp: 320, N1: 10, dpc: 7.1,
  sbt: 8, st: 6.4, Ec: 40000,
  Ao: 76576.3209312512, Ap: 395.91921416865364, Ac: 76180.40171708255, n: 5,
  // Ie theo JP S-601-05 (1-3): ½·rp²·Ap·(n − 1). File R5 dùng n/2 (Ie = 1090228292.657, Mcr = 54.582).
  Ie: 1085160526.7156472, Ze: 5425802.633578236,
  spi: 993.9999999999999, spt: 956.7141751761518, scpt: 4.972164964769624,
  dsr: 11.958927189701898, dspsi: 75.78310549480608, spe: 868.9721424916438,
  sce: 4.51615848742099, Mcr: 54.32816454666512,
  Ral: 1663.8582065727414, Ras: 3327.716413145483, Pmax: 2662.1731305163867,
  Ts: 344.0427677897429, I: 1064889462.9502121, So: 4031250, Qs: 196.8936072287392,
  qc: 1.9909843442125315, M1: 89.84316853259048, M2: 17.968633706518098, M3: 39.93029712559577,
};

let fail = 0;
const close = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
for (const [k, v] of Object.entries(expect)) {
  const ok = close(r[k], v, 1e-6);
  if (!ok) { fail++; console.log(`SAI  ${k}: ${r[k]} ≠ ${v}`); }
}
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
// Bảng JIS A 5373 E.1 (= TCVN 7888 Bảng 5): mô men gãy dưới lực nén N1, N2, N3.
// Tiết diện tra bảng của app khác đôi chút tiết diện chuẩn JIS, nên chỉ yêu cầu
// M ≥ 0,98·M_JIS và không vượt quá 20 %; trung bình phải nằm trong 1,00–1,10.
const JIS = {
  300:[392.4,784.8,1177,{A:[77.5,105.9,122.6],B:[95.2,117.7,127.5],C:[106.9,123.6,130.5]}],
  400:[588.6,1177,1766,{A:[163.8,223.7,259.0],B:[201.1,249.2,269.8],C:[234.5,266.8,277.6]}],
  600:[1275,2551,3826,{A:[522.9,723.0,839.7],B:[671.0,823.1,886.8],C:[765.2,877.0,909.4]}],
  800:[1962,3924,5886,{A:[1143,1579,1855],B:[1446,1796,1967],C:[1679,1936,2027]}],
  1000:[2943,5886,8829,{A:[2159,3004,3502],B:[2750,3403,3697],C:[3143,3633,3810]}],
  1200:[3924,7848,11770,{A:[3555,4983,5852],B:[4598,5754,6272],C:[5331,6208,6471]}],
};
{
  const ratios = [];
  for (const [D, [N1, N2, N3, byCls]] of Object.entries(JIS)) for (const [cls, Mj] of Object.entries(byCls)) {
    const q = calculate({ cls, Do: Number(D) });
    [N1, N2, N3].forEach((N, i) => {
      const ratio = sectionForces(solveX(N, q, q.p), q, q.p).M / Mj[i];
      ratios.push(ratio);
      if (!(ratio >= 0.98 && ratio <= 1.2)) { fail++; console.log(`SAI  JIS ${cls} D${D} N=${N}: M/M_JIS = ${ratio.toFixed(3)}`); }
    });
  }
  const mean = ratios.reduce((a, b) => a + b) / ratios.length;
  if (!(mean >= 1 && mean <= 1.1)) { fail++; console.log(`SAI  trung bình M/M_JIS = ${mean.toFixed(3)}`); }
  console.log(`M/M_JIS tại N1–N3: ${Math.min(...ratios).toFixed(3)}–${Math.max(...ratios).toFixed(3)}, trung bình ${mean.toFixed(3)}`);
}
// Đường nứt Mcr(N) = Mcr + N·Ze/Ae so với JIS M11, M21, M31 (cùng tiết diện tra bảng),
// hai đầu nằm trên đường cực hạn, và đường nứt không vượt đường cực hạn.
{
  const JISCR = {
    300:[392.4,784.8,1177,{A:[44.1,64.7,84.4],B:[54.0,74.6,94.2],C:[58.9,79.5,99.1]}],
    400:[588.6,1177,1766,{A:[97.1,139.3,182.5],B:[116.7,158.9,202.1],C:[130.5,173.6,215.8]}],
    600:[1275,2551,3826,{A:[309.0,452.2,594.5],B:[388.5,530.7,673.9],C:[427.7,570.9,713.2]}],
    800:[1962,3924,5886,{A:[692.6,991.8,1292],B:[839.7,1140,1440],C:[935.9,1235,1534]}],
    1000:[2943,5886,8829,{A:[1306,1876,2446],B:[1598,2167,2736],C:[1745,2314,2882]}],
    1200:[3924,7848,11770,{A:[2080,2982,3885],B:[2552,3435,4319],C:[2834,3706,4578]}],
  };
  const ratios = [];
  for (const [D, [N1, N2, N3, byCls]] of Object.entries(JISCR)) for (const [cls, Mj] of Object.entries(byCls)) {
    const q = calculate({ cls, Do: Number(D), kMcr: 0.8 }), cr = q.mn.crack; // 0.8 như Excel gốc
    [N1, N2, N3].forEach((N, i) => ratios.push((q.Mcr + cr.slope * N) / Mj[i]));
    const Mu = (N) => sectionForces(solveX(N, q, q.p), q, q.p).M;
    for (const e of [cr.start, cr.end]) if (e.M > 0 && Math.abs(Mu(e.N) - e.M) > 0.01 * Math.max(1, e.M)) { fail++; console.log(`SAI  đầu đường nứt không nằm trên đường cực hạn ${cls} D${D}`); }
    for (let t = 0.05; t < 1; t += 0.1) { const N = cr.start.N + t * (cr.end.N - cr.start.N); if (q.Mcr + cr.slope * N > Mu(N) * 1.001) { fail++; console.log(`SAI  đường nứt vượt đường cực hạn ${cls} D${D} N=${N}`); break; } }
  }
  const mean = ratios.reduce((a, b) => a + b) / ratios.length;
  if (Math.min(...ratios) < 0.9 || Math.max(...ratios) > 1.05) { fail++; console.log(`SAI  Mcr(N)/JIS ngoài 0,90–1,05`); }
  console.log(`Mcr(N)/M_JIS tại N1–N3: ${Math.min(...ratios).toFixed(3)}–${Math.max(...ratios).toFixed(3)}, trung bình ${mean.toFixed(3)}`);
  const k = r.mn.crack;
  if (!close(k.slope, r.Ze / (r.Ao + (r.n - 1) * r.Ap) / 1000, 1e-12) || !close(k.points.find((q) => q.N === 0).M, r.Mcr, 1e-12)) { fail++; console.log("SAI  công thức đường nứt"); }
}
// Cân bằng: mỗi điểm trên đường cong cho đúng N; εcu, εpu không bị vượt
for (const pt of r.mn.points) {
  if (pt.x == null) continue;
  const s = sectionForces(pt.x, r, r.p);
  if (!close(s.N, pt.N, 1e-6)) { fail++; console.log(`SAI  cân bằng tại N=${pt.N}: ${s.N}`); }
  if (s.epsTop > r.ecu * (1 + 1e-9) || s.epsSteel > r.p.eps_pu * (1 + 1e-9)) { fail++; console.log(`SAI  vượt biến dạng cực hạn tại N=${pt.N}`); }
}
if (r.ecu !== 0.0025 || !r.ecuAuto) { fail++; console.log(`SAI  εcu tự động = ${r.ecu}`); }
if (calculate({ fcu: 105 }).ecu !== 0.00265) { fail++; console.log("SAI  εcu với σcu = 105"); }
// Tiêu chí 6.6: so với Mcr của Bảng 1, không phụ thuộc kMcr
{
  const a = calculate({ cls: "A", Do: 400, kMcr: 0.6 }), b = calculate({ cls: "A", Do: 400 });
  if (a.checks.Mu.ref !== "table" || !close(a.checks.Mu.ratio, b.Mu / b.std.Mcr, 1e-12) || !close(a.checks.Mu.ratio, b.checks.Mu.ratio, 1e-12)) { fail++; console.log("SAI  tiêu chí Mu phải dùng Mcr Bảng 1"); }
  const c = calculate({ cls: "A", Do: 650, t: 90, Dp: 540, N1: 16, dpc: 9 });
  if (c.checks.Mu.ref !== "calc") { fail++; console.log("SAI  ngoài Bảng 1 phải dùng Mcr tính toán"); }
}
// Trạng thái lưu từ bản cũ chuyển sang mặc định mới; giá trị người dùng tự đặt được giữ
{
  const m = migrateR5({ gms: 1.05, eps_cu: 0.003 }), keep = migrateR5({ gms: 1.05, eps_cu: 0.003, eps_pu: 0.05 });
  if (m.gms !== 1 || m.eps_cu !== null || keep.gms !== 1.05 || keep.eps_cu !== 0.003) { fail++; console.log("SAI  migrateR5"); }
  // kMcr: mặc định mới 1; 0.8 cũ (rev < 2) chuyển thành 1, còn rev 2 giữ nguyên giá trị người dùng
  const k1 = migrateR5({ kMcr: 0.8, eps_pu: 0.05 }), k2 = migrateR5({ kMcr: 0.8, eps_pu: 0.05 }, 2), k3 = migrateR5({ kMcr: 0.9, eps_pu: 0.05 });
  if (calculate({}).p.kMcr !== 1 || k1.kMcr !== 1 || k2.kMcr !== 0.8 || k3.kMcr !== 0.9) { fail++; console.log("SAI  mặc định / chuyển đổi kMcr"); }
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

// PRC (JP S-601-05): đối chiếu ví dụ PRC trong file MNQ-PRC-Pile-JPP (sheet Out):
// D400 t75, Fc80, Ec 40000, εcu 0.0035, 10φ7.1 + 5D6 trên vòng 320, σce = 4.52 MPa.
// File Nhật lấy σru = 570 MPa cho CB400-V, nên ở đây đặt fry = 570 để so cùng giả thiết.
{
  const { mnCurve } = await import("../js/calc.js");
  const base = calculate({ Do: 400, cls: "A", t: 75, Dp: 320, N1: 10, dpc: 7.1, fcu: 80, Ec: 40000, eps_cu: 0.0035, ns: 5, ds: 6, Ds: 320, grade: 400 });
  if (base.errors.length || !base.prc) { fail++; console.log("SAI  PRC JP: lỗi", base.errors); }
  const s = { ...base, fry: 570, sce: 4.52 }; s.spe = s.sce * s.Acr / s.Ap;
  const mn = mnCurve(s, base.p);
  const jp = [[-224.3, 73.5], [85.3, 121.2], [757, 209.4], [1562, 289], [2607.8, 326], [3645.1, 281.3], [4771.3, 165.2], [5586.5, 66.4]];
  let worst = Math.max(Math.abs(mn.Nmin / -642.8 - 1), Math.abs(mn.Nmax / 6085 - 1));
  for (const [N, M] of jp) worst = Math.max(worst, Math.abs(sectionForces(solveX(N, s, base.p), s, base.p).M / M - 1));
  if (!(worst < 0.005)) { fail++; console.log("SAI  PRC so với file JP: lệch", worst); }
  else console.log(`PRC khớp file JP: lệch lớn nhất ${(worst * 100).toFixed(2)} %`);
  // Thép thường làm tăng Mu, Nmin âm hơn đúng bằng Ar·σry; ns = 0 giữ nguyên PHC
  const phc = calculate({ Do: 600, cls: "A" }), prc = calculate({ Do: 600, cls: "A", ns: 8, ds: 16, grade: 400 });
  const zero = calculate({ Do: 600, cls: "A", ns: 0, ds: 16, grade: 400 });
  if (zero.Mu !== phc.Mu || zero.sce !== phc.sce || zero.prc) { fail++; console.log("SAI  ns = 0 phải trùng PHC"); }
  if (!(prc.Mu > phc.Mu && prc.sce < phc.sce && Math.abs(prc.mn.Nmin - (phc.mn.Nmin - prc.Ar * 400 / 1000)) < 1e-6)) { fail++; console.log("SAI  PRC D600"); }
  if (Math.abs(prc.sce - prc.spe * prc.Ap / (prc.Ac + prc.nr * prc.Ar)) > 1e-9) { fail++; console.log("SAI  σce PRC"); }
  if (!calculate({ Do: 600, cls: "A", ns: 8, ds: 16, Ds: 590 }).errors.length) { fail++; console.log("SAI  vòng thép thường ngoài thành"); }
  const { buildReport } = await import("../js/report.js");
  const { reportToHtml } = await import("../js/render-html.js");
  for (const lang of ["vi", "en"]) {
    const html = reportToHtml(buildReport(prc, {}, lang));
    if (/NaN|undefined|Infinity/.test(html) || !html.includes("JP S-601-05") || !html.includes("A_{c,r}") && !html.includes("c,r")) { fail++; console.log("SAI  báo cáo PRC", lang); }
    if (reportToHtml(buildReport(phc, {}, lang)).includes("S-601-05 (Japan Pile) mục 2")) { fail++; console.log("SAI  báo cáo PHC có ghi chú PRC"); }
  }
}

// Danh mục JPP: mọi cọc trong catalog tính được và khớp giá trị công bố
{
  const { JPP } = await import("../js/jpp-data.js");
  const { jppId, jppInputs } = await import("../js/jpp.js");
  const { buildReport } = await import("../js/report.js");
  const { reportToHtml } = await import("../js/render-html.js");
  const span = { Mcr: [9, 0], Mu: [9, 0], Qs: [9, 0] };
  for (const e of JPP) {
    const q = calculate({ cls: "A", ...jppInputs(e), jpp: jppId(e) });
    if (q.errors.length || q.std.src !== "jpp" || q.sce !== (e.sceCalc ?? e.sce)) { fail++; console.log("SAI  JPP", jppId(e), q.errors); continue; }
    for (const k of Object.keys(span)) if (q.checks[k]) span[k] = [Math.min(span[k][0], q.checks[k].ratio), Math.max(span[k][1], q.checks[k].ratio)];
    // M–N cho phép (JP S-601-05): PRC theo mô hình thớ khớp catalog; PHC lệch do catalog làm tròn và σce cận dưới.
    const tol = e.s === "CPRC" ? [0.99, 1.04] : [0.94, 1.08];
    for (const [k, ref] of [["long", e.Mal], ["short", e.Mas]]) {
      const x = q.allow[k].M0 / ref;
      if (!(x >= tol[0] && x <= tol[1])) { fail++; console.log("SAI  M cho phép", jppId(e), k, x.toFixed(3)); }
    }
    if (e.s === "PHC" && !(q.allow.long.Nmax / e.Nal > 0.99 && q.allow.long.Nmax / e.Nal < 1.03)) { fail++; console.log("SAI  Nal", jppId(e)); }
  }
  const within = { Mcr: [0.97, 1.05], Mu: [0.95, 1.03], Qs: [0.98, 1.02] };
  for (const [k, [lo, hi]] of Object.entries(within))
    if (!(span[k][0] >= lo && span[k][1] <= hi)) { fail++; console.log("SAI  JPP", k, span[k]); }
  console.log(`JPP ${JPP.length} cọc: Mcr/Mc ${span.Mcr.map((v) => v.toFixed(3)).join("–")}, Mu/Mu ${span.Mu.map((v) => v.toFixed(3)).join("–")}, Qs/Qu ${span.Qs.map((v) => v.toFixed(3)).join("–")}`);
  for (const e of [JPP[0], JPP.find((x) => x.s === "CPRC" && x.D === 800)]) for (const lang of ["vi", "en"]) {
    const html = reportToHtml(buildReport(calculate({ cls: "A", ...jppInputs(e), jpp: jppId(e) }), {}, lang));
    if (/NaN|undefined|Infinity/.test(html) || !html.includes("JP-")) { fail++; console.log("SAI  báo cáo JPP", jppId(e), lang); }
  }
  // σce theo hồ sơ: σpe suy ngược, Ts theo σce nhập
  const u = calculate({ Do: 400, cls: "A", sce_in: 5 });
  if (!(u.sceUser && u.sce === 5 && Math.abs(u.spe * u.Ap / u.Acr - 5) < 1e-12 && Math.abs(u.Ts - 5 * u.Acr / 1000) < 1e-9)) { fail++; console.log("SAI  σce theo hồ sơ"); }

  // Chủng loại cọc: thép thường chỉ tính với PRC; PRC ngoài catalog không có giá trị quy định để so sánh.
  const phc = calculate({ Do: 600, cls: "A", kind: "PHC", ns: 8, ds: 16 });
  const prc = calculate({ Do: 1100, cls: "A", kind: "PRC", ns: 8, ds: 16 });
  const pc = calculate({ Do: 400, cls: "A", kind: "PC", mixType: "std", fcu: 60 });
  if (phc.prc || phc.Ar !== 0 || !prc.prc || prc.errors.length || prc.std.src !== "none" || prc.checks.Mcr || prc.checks.Mu || prc.checks.sce || pc.alpha !== 4 || pc.errors.length)
    { fail++; console.log("SAI  chủng loại cọc", phc.Ar, prc.errors, prc.std.src, pc.alpha, pc.errors); }
  const mig = migrateR5({ mixType: "PC" }), mig2 = migrateR5({ mixType: "custom", customPile: "NPH", ns: 6 });
  if (mig.kind !== "PC" || mig.mixType !== "std" || mig2.kind !== "PRC" || mig2.mixType !== "custom" || "customPile" in mig2) { fail++; console.log("SAI  chuyển trạng thái cũ", mig, mig2); }
  // Thuyết minh chỉ trình bày kết quả; đánh giá chỉ còn ở cẩu lắp và nội lực người dùng nhập.
  for (const q of [calculate({ Do: 400, cls: "A" }), prc, calculate({ cls: "A", ...jppInputs(JPP[0]), jpp: jppId(JPP[0]) })]) {
    const html = reportToHtml(buildReport(q, {}, "vi"));
    if (/NaN|undefined|Infinity|Tiêu chí|Thỏa mãn|Không thỏa|Tỷ số|catalog JPP|R5/.test(html)) { fail++; console.log("SAI  thuyết minh còn đánh giá", q.cls, q.Do, html.match(/Tiêu chí|Thỏa mãn|Không thỏa|Tỷ số|catalog JPP|R5|NaN|undefined/g)); }
  }
}

// Rà soát Gem-check-rev 01: bền cắt Bảng 1 chỉ cho PHC; σce ±5 % (6.5); lớp bảo vệ 6.3.3; kRa áp nhất quán.
{
  const pc = calculate({ Do: 400, cls: "A", kind: "PC", fcu: 60 }), phc = calculate({ Do: 400, cls: "A" });
  if (pc.std.Q !== null || pc.checks.Qs !== null || phc.std.Q !== 148.1) { fail++; console.log("SAI  bền cắt PC", pc.std.Q, phc.std.Q); }
  const hi = calculate({ Do: 400, cls: "AB" }), lo = calculate({ Do: 700, cls: "AB" });
  if (!(hi.checks.sce.ok && hi.checks.sce.high) || lo.checks.sce.ok || lo.checks.sce.high) { fail++; console.log("SAI  σce ±5 %", hi.checks.sce, lo.checks.sce); }
  const b600 = calculate({ Do: 600, cls: "B" });
  if (!(b600.coverMin === 35 && b600.cover < 35 && b600.cover > 34)) { fail++; console.log("SAI  lớp bảo vệ", b600.cover); }
  // T1-6.3: điểm N–M nhập tay so thêm với đường cho phép dài hạn và ngắn hạn
  const dm = calculate({ Do: 400, cls: "A", r5N: 0, r5M: 30 }).mn.demand, base0 = calculate({ Do: 400, cls: "A" });
  if (!(Math.abs(dm.Mal - base0.allow.long.M0) < 1e-6 && Math.abs(dm.Mas - base0.allow.short.M0) < 1e-6)) { fail++; console.log("SAI  Mal/Mas tại N", dm); }
  const dp = calculate({ Do: 1100, cls: "A", kind: "PRC", ns: 8, ds: 16, r5N: 0, r5M: 30 });
  if (!(Math.abs(dp.mn.demand.Mal - dp.allow.long.M0) < 0.01 * dp.allow.long.M0)) { fail++; console.log("SAI  Mal PRC", dp.mn.demand.Mal, dp.allow.long.M0); }
  const k = calculate({ Do: 400, cls: "A", kRa: 0.8 });
  if (Math.abs(k.Ral - 0.8 * phc.Ral) > 1e-9 || Math.abs(k.Ras - 2 * k.Ral) > 1e-9) { fail++; console.log("SAI  kRa", k.Ral, phc.Ral); }
}

console.log(fail ? `${fail} lỗi` : "Khớp Excel và bảng JIS ✔");
process.exit(fail ? 1 : 0);
