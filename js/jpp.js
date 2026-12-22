// Danh mục cọc tham khảo Japan Pile (JPP): JP-PHC/ST (JIS A 5373) và JP-CPRC (COPITA, PRC).
// Dữ liệu trích từ catalog bằng tools/extract_jpp.py (js/jpp-data.js).
import { JPP } from "./jpp-data.js";

const SPEC_VI = { std: "", thick: " · dày", xthick: " · siêu dày" };
const SPEC_EN = { std: "", thick: " · thick", xthick: " · extra thick" };

export const jppId = (e) => `${e.s}${e.fc}-${e.cls}${e.spec && e.spec !== "std" ? "-" + e.spec : ""}-D${e.D}`;
const BY_ID = new Map(JPP.map((e) => [jppId(e), e]));

export const jppEntry = (id) => (id ? BY_ID.get(id) ?? null : null);
export const jppFor = (D) => JPP.filter((e) => e.D === D);

/** Tên ngắn, ví dụ "JP-PHC105 · B · t65 · 10φ10.0" hoặc "JP-CPRC85 · III · t65 · 6φ10.0 + 6D19". */
export function jppLabel(e, lang = "vi") {
  const spec = (lang === "en" ? SPEC_EN : SPEC_VI)[e.spec] ?? "";
  const pc = `${e.n}φ${e.dpc.toFixed(1)}`;
  return e.s === "PHC"
    ? `JP-PHC${e.fc === 85 ? "" : e.fc} · ${e.cls}${spec} · t${e.t} · ${pc}`
    : `JP-CPRC${e.fc} · ${e.cls} · t${e.t} · ${pc} + ${e.nr}${e.rebar}`;
}

/** σbt dùng trong catalog (suy từ Mc = (σbt + σce)·Ze): JP-PHC 7.5, phần PRC của JP-CPRC 6.5 MPa. */
export const jppSbt = (e) => (e.s === "PHC" ? 7.5 : 6.5);

/** Biến dạng cực hạn bê tông khi so với catalog: JP-PHC 0.003, JP-CPRC 0.0035 (JP S-601-05 Bảng 1). */
export const jppEcu = (e) => (e.s === "PHC" ? 0.003 : 0.0035);

/** σce thiết kế của catalog: JP-PHC dùng giá trị tính (計算値), JP-CPRC chỉ ghi một giá trị. */
export const jppSce = (e) => e.sceCalc ?? e.sce;

/** Các ô nhập điền khi chọn một cọc trong danh mục. */
export function jppInputs(e) {
  return {
    Do: e.D, t: e.t, Dp: e.pcd, N1: e.n, dpc: e.dpc,
    kind: e.s === "CPRC" ? "PRC" : "PHC", mixType: "custom", jisType: "D", fcu: e.fc, Ec: e.fc === 123 ? 42000 : 40000,
    kbt: +(jppSbt(e) / e.fc).toFixed(5), kt: +(5.5 / e.fc).toFixed(5), eps_cu: jppEcu(e), sce_in: jppSce(e),
    ...(e.s === "CPRC" ? { ns: e.nr, ds: e.ds, Ds: e.Dr ?? null, grade: 345 } : {}),
  };
}

/** Tên loại ngắn dùng cho dòng "Loại cọc", chân trang PDF: "JP-PHC105 B dày", "JP-CPRC85 III". */
export const jppClass = (e, lang = "vi") =>
  `JP-${e.s === "PHC" ? "PHC" + (e.fc === 85 ? "" : e.fc) : "CPRC" + e.fc} ${e.cls}${((lang === "en" ? SPEC_EN : SPEC_VI)[e.spec] ?? "").replace(" ·", "")}`;

/** Cọc cùng dòng (series, Fc, loại, kiểu thành) ở đường kính D; không có thì null. */
export function jppSame(e, D) {
  return e ? JPP.find((x) => x.D === D && x.s === e.s && x.fc === e.fc && x.cls === e.cls && x.spec === e.spec) ?? null : null;
}
