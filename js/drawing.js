// Đọc thông số cọc từ chữ nhận dạng (OCR) của bản vẽ hoặc hồ sơ cọc, rồi điền thông số còn thiếu
// theo chuẩn. Chỉ xử lý chuỗi, không phụ thuộc trình duyệt (kiểm thử trong tools/test-drawing.mjs).
//
// Nguồn đọc được:
// 1. Ký hiệu cọc: "PHC-A350-L-TCVN 7888:2014", "PHC D600/400 … Loại A", "PC-B400".
// 2. Hàng số liệu của bảng thông số trên bản vẽ chuẩn: Do Dp Di [Dei] t [loại] Ø N1 …;
//    kiểm tra Di = Do − 2t. OCR hay mất dấu thập phân (7.1 → 71): Ø được so với cỡ thép PC chuẩn.
// 3. Chữ trong hồ sơ: "18 thanh Ø7,1 mm", "chiều dày thành cọc t = 100 mm".
// 4. Ghi chú vật liệu: cường độ bê tông (MPa), giới hạn bền và giới hạn chảy thép PC.
import { DIAMETERS, DP, SECTION, lookup } from "./data.js";
import { PILE_STD } from "./pile-std.js";
import { cylinder, jis } from "./materials.js";

// Cỡ thép PC (JIS G 3137 và cỡ thường gặp), mm.
export const PC_SIZES = [7.1, 9, 10, 10.7, 11.2, 12.6];
const CLASSES = ["AB", "A", "B", "C"];

/** Bỏ dấu tiếng Việt, viết hoa, gom ký hiệu Ø mà OCR hay đọc sai. Giữ nguyên độ dài từng dòng không cần thiết. */
export function normalize(text) {
  return String(text ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "D").replace(/Ð/g, "D")
    .replace(/[ØøΦφ⌀∅]/g, "Ø")
    .toUpperCase();
}

const num = (s) => {
  if (s == null) return null;
  const v = Number(String(s).replace(",", ".").replace(/[^\d.]/g, ""));
  return String(s).match(/\d/) && Number.isFinite(v) ? v : null;
};

/** Đường kính thép PC từ chuỗi OCR: "7.1", "7,1", "71" (mất dấu chấm), "107", "9". */
export function pcSize(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  const v = num(s);
  if (v == null) return null;
  if (/[.,]/.test(s)) return PC_SIZES.find((d) => Math.abs(d - v) < 0.05) ?? null;
  if (PC_SIZES.includes(v)) return v;
  const tenth = v / 10;
  return PC_SIZES.find((d) => Math.abs(d - tenth) < 0.01) ?? null;
}

const tokenize = (text) => normalize(text).split(/[\s|;:]+/).map((t) => t.replace(/^[([{'"‘’“”]+|[)\]}'"‘’“”,]+$/g, "")).filter(Boolean);
const isInt = (s) => /^\d+$/.test(s);

/**
 * Ghép chữ lớp text PDF thành dòng theo hướng hiển thị của trang (trang lưu xoay 90°/270° thì
 * hàng bảng nằm dọc trong tọa độ gốc). vt: viewport.transform của pdf.js. Hai mẩu chữ cùng dòng khi
 * tâm theo chiều cao lệch nhau không quá nửa cỡ chữ nhỏ hơn (ô số liệu cỡ chữ khác nhau vẫn ghép được).
 */
export function textLines(items, vt = [1, 0, 0, -1, 0, 0]) {
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const parts = [];
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const m = mul(vt, it.transform);
    const h = Math.hypot(m[2], m[3]) || 1;
    // Chỉ chữ nằm ngang khi hiển thị mới ghép dòng; chữ dọc (kích thước ghi xoay) đứng riêng.
    const flat = Math.abs(m[1]) < 0.1 * Math.abs(m[0]);
    parts.push({ x: m[4], cy: m[5] - h / 2, h, str: it.str, flat });
  }
  parts.sort((a, b) => a.cy - b.cy || a.x - b.x);
  const lines = [];
  for (const p of parts) {
    const line = p.flat && lines.findLast((l) => l.flat && Math.abs(l.cy - p.cy) <= 0.5 * Math.min(l.h, p.h));
    if (line) line.items.push(p);
    else lines.push({ cy: p.cy, h: p.h, flat: p.flat, items: [p] });
  }
  return lines.sort((a, b) => a.cy - b.cy)
    .map((l) => l.items.sort((a, b) => a.x - b.x).map((p) => p.str.trim()).join(" ")).join("\n");
}

/** Hàng số liệu của bảng thông số cọc: Do Dp Di [Dei] t [loại] Ø N1. */
export function tableRows(text) {
  const tok = tokenize(text), out = [];
  for (let i = 0; i < tok.length - 4; i++) {
    if (!isInt(tok[i])) continue;
    const Do = +tok[i];
    if (!DIAMETERS.includes(Do)) continue;
    const Dp = isInt(tok[i + 1]) ? +tok[i + 1] : null, Di = isInt(tok[i + 2]) ? +tok[i + 2] : null;
    if (!(Dp > 0.55 * Do && Dp < Do && Di >= 0.3 * Do && Di < Dp)) continue;
    let k = -1;
    for (const j of [i + 3, i + 4]) {
      if (isInt(tok[j]) && Math.abs(Do - 2 * +tok[j] - Di) <= 4) { k = j; break; }
    }
    if (k < 0) continue;
    const row = { Do, Dp, t: +tok[k], Di };
    let m = k + 1;
    if (CLASSES.includes(tok[m])) row.cls = tok[m++];
    else if (CLASSES.includes(tok[i - 1])) row.cls = tok[i - 1];
    const d = pcSize(tok[m]);
    if (d != null) {
      row.dpc = d;
      if (isInt(tok[m + 1]) && +tok[m + 1] >= 3 && +tok[m + 1] <= 80) row.N1 = +tok[m + 1];
    }
    out.push(row);
    i = k;
  }
  return out;
}

/** Ký hiệu cọc trong chữ: chủng loại, loại (cấp tải), Do, Di. */
export function pileCodes(text) {
  const s = normalize(text), out = [];
  const re = /\b(PHC|PRC|NPH|PC)\s*[-–—]?\s*(AB|A|B|C)?\s*[-–—]?\s*D?\s*(\d{3,4})\b(?:\s*\/\s*(\d{3,4}))?/g;
  for (const m of s.matchAll(re)) {
    const Do = +m[3];
    if (!DIAMETERS.includes(Do)) continue;
    const code = { kind: m[1] === "NPH" ? "PHC" : m[1], Do, at: m.index };
    let cls = m[2];
    if (!cls) {
      const near = s.slice(m.index, m.index + m[0].length + 80).match(/\b(?:LOAI|TYPE|CLASS|CAP TAI)\s*[:.]?\s*(AB|A|B|C)\b/);
      if (near) cls = near[1];
    }
    if (cls) code.cls = cls;
    const Di = m[4] ? +m[4] : null;
    if (Di && Di < Do && Di >= 0.3 * Do) code.Di = Di;
    out.push(code);
  }
  return out;
}

/** Thép PC và chiều dày viết thành chữ trong hồ sơ. */
export function textSpecs(text) {
  const s = normalize(text), out = {};
  // OCR hay đọc số 1 đứng đầu thành chữ l hoặc I ("l8 thanh" = 18 thanh).
  const steel = s.match(/(?<![A-Z\d.,])([LI1]?\d|\d{2})\s*(?:THANH|SOI|BARS?|NOS|CAY)?\s*[Ø@©]\s*(\d{1,2}(?:[.,]\d)?)(?![\d])/);
  if (steel) {
    const N1 = +steel[1].replace(/[LI]/, "1"), dpc = pcSize(steel[2]);
    if (dpc != null && N1 >= 3 && N1 <= 80) Object.assign(out, { N1, dpc });
  }
  const t = s.match(/(?:CHIEU DAY(?: THANH(?: COC)?)?|THICKNESS|\bT)\s*[=:]\s*(\d{2,3})\s*MM/);
  if (t) out.t = +t[1];
  const Do = s.match(/(?:DUONG KINH NGOAI|OUTER DIAMETER|\bDO)\s*[=:]?\s*(\d{3,4})\s*MM/);
  if (Do && DIAMETERS.includes(+Do[1])) out.Do = +Do[1];
  const Di = s.match(/(?:DUONG KINH TRONG|INNER DIAMETER|\bDI)\s*[=:]?\s*(\d{3,4})\s*MM/);
  if (Di) out.Di = +Di[1];
  return out;
}

/** Vật liệu trong ghi chú: cường độ bê tông fcu, giới hạn bền fpu và giới hạn chảy fpy của thép PC. */
export function materials(text) {
  // Tách theo dòng và theo mục ("- ", ";", "1. ") vì lớp chữ PDF hay dồn nhiều ghi chú vào một dòng.
  const lines = normalize(text).split(/\n|;|\s[-–•]\s|\s(?=\d{1,2}\.\s+[A-Z])/), out = {};
  for (const raw of lines) {
    // Dấu tách nghìn và nhiễu OCR trong số 4 chữ số: "1,420", "1 420", "1, -420" = 1420.
    const line = raw.replace(/(?<![\d.,])([12])\s?[.,]?\s?-?\s?(\d{3})(?![\d.,])/g, "$1$2");
    if (out.fcu == null && /(STRENGTH|CUONG DO|UNG DO|\bFC\b|\bFCU\b|\bMAC\b|MAU TRU|CHIU NEN|COMPRESSIVE|BE TONG|CONCRETE)/.test(line) &&
        !/(TRUYEN|TRANSFER|KEO|TENSILE|DEO|YIELD|CHAY|DAI|SPIRAL|THEP|STEEL|PC BAR|BEN)/.test(line)) {
      const m = line.match(/(?<![\d.,])(\d{2,3})(?![\d.,])\s*MPA/);
      if (m && +m[1] >= 40 && +m[1] <= 130) out.fcu = +m[1];
    }
    if (out.fpu == null && /(TENSILE|BEN KEO|CHIU KEO|FPU)/.test(line) && !/(DAI|SPIRAL)/.test(line)) {
      const m = line.match(/(?<!\d)(1[0-9]{3}|2[0-4][0-9]{2})(?!\d)\s*MPA/);
      if (m) out.fpu = +m[1];
    }
    if (out.fpy == null && /(YIELD|GIOI HAN (?:DEO|CHAY)|FPY|\bFY\b)/.test(line)) {
      const m = line.match(/(?<!\d)(1[0-9]{3}|2[0-4][0-9]{2})(?!\d)\s*MPA/);
      if (m) out.fpy = +m[1];
    }
  }
  return out;
}

// Chiều dày thành hợp lý so với đường kính (loại bỏ "t = 10 mm" của mặt bích, bản mã…).
const tOk = (Do, t) => t >= 0.08 * Do && t <= 0.4 * Do;

const FIELDS = ["kind", "cls", "Do", "t", "Dp", "N1", "dpc", "fcu", "fpu", "fpy"];
const key = (p) => [p.kind, p.cls, p.Do, p.t, p.Dp, p.N1, p.dpc].join("|");

/**
 * Gom các loại cọc trong một tài liệu.
 * pages: [{page, text}]. Trả về danh sách cọc { values, src, pages, code }, src[field] = "drawing".
 */
// Cùng chủng loại và Do mà ký hiệu ghi loại khác nhau (tên bản vẽ PHC-AB800, một ô ghi chú PHC-B800):
// loại xuất hiện nhiều gấp đôi các loại kia thì coi là lỗi ghi chép, lấy loại đó.
function majorityClass(codes) {
  const groups = new Map();
  for (const c of codes) {
    const k = c.kind + "|" + c.Do;
    groups.set(k, [...(groups.get(k) ?? []), c]);
  }
  for (const list of groups.values()) {
    const n = {};
    for (const c of list) if (c.cls) n[c.cls] = (n[c.cls] ?? 0) + 1;
    const [best, ...rest] = Object.entries(n).sort((a, b) => b[1] - a[1]);
    if (best && rest.length && best[1] >= 2 * rest.reduce((s, r) => s + r[1], 0)) for (const c of list) c.cls = best[0];
  }
  return codes;
}

export function extractPiles(pages) {
  const found = [];
  const docMat = {};
  for (const { page, text } of pages) {
    const mat = materials(text);
    for (const [k, v] of Object.entries(mat)) docMat[k] ??= v;
    const rows = tableRows(text), codes = majorityClass(pileCodes(text)), spec = textSpecs(text);
    const add = (v) => found.push({ v: { ...v }, page, mat });
    if (rows.length) {
      for (const row of rows) {
        const c = codes.find((c) => c.Do === row.Do);
        add({ kind: c?.kind, cls: row.cls ?? c?.cls, Do: row.Do, t: row.t, Dp: row.Dp, N1: row.N1, dpc: row.dpc });
      }
    } else if (codes.length) {
      const seen = new Set();
      for (const c of codes) {
        const v = { kind: c.kind, cls: c.cls, Do: c.Do, t: c.Di ? (c.Do - c.Di) / 2 : undefined };
        if (spec.Do === c.Do || spec.Do == null) {
          if (spec.t != null && v.t == null && tOk(c.Do, spec.t)) v.t = spec.t;
          if (spec.Di != null && v.t == null && tOk(c.Do, (c.Do - spec.Di) / 2)) v.t = (c.Do - spec.Di) / 2;
          if (spec.N1 != null) Object.assign(v, { N1: spec.N1, dpc: spec.dpc });
        }
        const k = [v.kind, v.cls, v.Do, v.t].join("|");
        if (!seen.has(k)) { seen.add(k); add(v); }
      }
    } else if (spec.Do != null) {
      const t = spec.t ?? (spec.Di ? (spec.Do - spec.Di) / 2 : undefined);
      add({ Do: spec.Do, t: tOk(spec.Do, t) ? t : undefined, N1: spec.N1, dpc: spec.dpc });
    }
  }
  // Gộp: cùng Do và không mâu thuẫn thì bổ sung cho nhau (ví dụ ký hiệu ở trang 1, thép ở trang 2).
  const piles = [];
  for (const f of found) {
    const v = Object.fromEntries(Object.entries(f.v).filter(([, x]) => x != null));
    const same = piles.find((p) => p.values.Do === v.Do && FIELDS.every((k) => p.values[k] == null || v[k] == null || p.values[k] === v[k]));
    if (same) {
      for (const [k, x] of Object.entries(v)) same.values[k] ??= x;
      if (!same.pages.includes(f.page)) same.pages.push(f.page);
      for (const [k, x] of Object.entries(f.mat)) same.mat[k] ??= x;
    } else piles.push({ values: v, pages: [f.page], mat: { ...f.mat } });
  }
  // Bỏ cọc chỉ có Do khi đã có cọc cùng Do đầy đủ hơn.
  const kept = piles.filter((p) => Object.keys(p.values).length > 1 || !piles.some((q) => q !== p && q.values.Do === p.values.Do));
  return kept.map((p) => {
    const values = { ...p.values };
    for (const k of ["fcu", "fpu", "fpy"]) if (values[k] == null && (p.mat[k] ?? docMat[k]) != null) values[k] = p.mat[k] ?? docMat[k];
    const src = Object.fromEntries(Object.keys(values).map((k) => [k, "drawing"]));
    return { values, src, pages: p.pages.sort((a, b) => a - b) };
  });
}

// Nguồn mặc định, hiện cho người dùng.
export const SOURCES = {
  drawing: "Đọc từ bản vẽ",
  edited: "Người dùng sửa",
  catalog: "Danh mục cọc của dự án bản vẽ cọc (cấu tạo dùng nhiều nhất theo đường kính)",
  tcvn: "Bảng cấu tạo TCVN 7888:2014 theo loại cọc",
  tcvnDp: "Bảng đường kính vòng thép Dp theo TCVN 7888",
  cylinder: "Cường độ bê tông tối thiểu TCVN 7888 mục 6.2 (mẫu trụ)",
  jis: "Thép PC JIS G 3137 loại D (σpu 1420, σpy 1275 MPa)",
  assumed: "Giả định mặc định",
};

/**
 * Điền thông số còn thiếu theo chuẩn:
 * - chủng loại PHC, loại A;
 * - t, Dp theo danh mục cọc của dự án bản vẽ cọc (cấu tạo dùng nhiều nhất của đường kính đó),
 *   không có thì theo bảng TCVN 7888;
 * - thép PC (N1, Ø) theo bảng cấu tạo TCVN 7888 của loại cọc vì thép phụ thuộc cấp tải;
 * - bê tông: PC theo mức tối thiểu TCVN 7888 (60 MPa), PHC theo danh mục (80 MPa);
 * - thép PC JIS G 3137 loại D.
 */
export function fillDefaults(pile) {
  const v = { ...pile.values }, src = { ...pile.src };
  const set = (k, value, from) => { if (v[k] == null && value != null) { v[k] = value; src[k] = from; } };
  set("kind", "PHC", "assumed");
  set("cls", "A", "assumed");
  const std = PILE_STD[v.Do], sec = SECTION[v.cls] ?? SECTION.A;
  set("t", std?.t, "catalog");
  set("t", lookup(sec.t, null, v.Do), "tcvn");
  set("Dp", std?.DpByT?.[v.t], "catalog");
  set("Dp", lookup(DP, null, v.Do), "tcvnDp");
  set("N1", lookup(sec.n, null, v.Do), "tcvn");
  set("dpc", lookup(sec.d, null, v.Do), "tcvn");
  if (v.kind === "PC") set("fcu", cylinder.PC, "cylinder");
  set("fcu", std?.fc, "catalog");
  set("fcu", cylinder.PHC, "cylinder");
  set("fpu", jis.D.fpu, "jis");
  set("fpy", jis.D.fpy, "jis");
  return { ...pile, values: v, src };
}

/** Ký hiệu ngắn để hiện trong bảng thống kê và báo cáo, ví dụ "PHC-A400 t75 · 10Ø7.1". */
export function pileLabel(v) {
  return `${v.kind ?? "?"}-${v.cls ?? "?"}${v.Do ?? "?"}`;
}

/** Ô nhập của tab TCVN 7888 tương ứng một cọc đọc từ bản vẽ. */
export function pileInputs(v) {
  const stdConcrete = cylinder[v.kind === "PC" ? "PC" : "PHC"];
  const stdSteel = v.fpu === jis.D.fpu && v.fpy === jis.D.fpy;
  return {
    kind: v.kind === "PRC" ? "PRC" : v.kind === "PC" ? "PC" : "PHC",
    cls: v.cls, Do: v.Do, t: v.t, Dp: v.Dp, N1: v.N1, dpc: v.dpc, jpp: "",
    mixType: v.fcu === stdConcrete ? "std" : "custom", fcu: v.fcu,
    jisType: stdSteel ? "D" : "custom", fpu: v.fpu, fpy: v.fpy,
  };
}
