// Thuyết minh nhiều loại cọc đọc từ bản vẽ: bảng thống kê các loại cọc và kết quả chính,
// ghi rõ thông số nào lấy mặc định theo chuẩn, sau đó là thuyết minh đầy đủ của từng loại cọc.
import { fmt } from "./fmt.js";
import { buildReport } from "./report.js";
import { SOURCES } from "./drawing.js";

const T = {
  vi: {
    title: ["THỐNG KÊ VÀ TÍNH TOÁN CÁC LOẠI CỌC BÊ TÔNG LY TÂM", "THEO TCVN 7888:2014"],
    info: { company: "Đơn vị", project: "Công trình / dự án", file: "Tài liệu đọc", author: "Người lập", checker: "Người kiểm tra", date: "Ngày" },
    h1: "Thống kê các loại cọc",
    intro: (n, file) => `Tài liệu ${file} có ${n} loại cọc. Thông số đọc từ bản vẽ bằng nhận dạng chữ và đã được người dùng kiểm tra trước khi tính. Thông số bản vẽ không thể hiện được lấy mặc định theo chuẩn, đánh dấu * trong bảng và liệt kê nguồn ở mục 2.`,
    head1: ["STT", "Ký hiệu", "Chủng loại · loại", "Do × t (mm)", "Dp (mm)", "Thép PC", "σcu (MPa)", "Trang"],
    h2: "Kết quả chính",
    head2: ["STT", "Ký hiệu", "Mcr (kNm)", "Mu (kNm)", "Ral (kN)", "Ras (kN)", "Qs (kN)", "σce (MPa)", "So với TCVN 7888"],
    h3: "Thông số lấy mặc định theo chuẩn",
    none: "Mọi thông số đều đọc được từ bản vẽ.",
    pass: "Đạt", fail: "Không đạt", na: "—",
    star: "* lấy mặc định theo chuẩn.",
    detail: (i, label) => `Phụ lục ${i}. Thuyết minh cọc ${label}`,
  },
  en: {
    title: ["SCHEDULE AND CALCULATION OF SPUN CONCRETE PILES", "ACCORDING TO TCVN 7888:2014"],
    info: { company: "Company", project: "Project", file: "Source document", author: "Prepared by", checker: "Checked by", date: "Date" },
    h1: "Pile schedule",
    intro: (n, file) => `Document ${file} contains ${n} pile types. Parameters were read from the drawing by text recognition and checked by the user before calculation. Parameters not shown on the drawing take standard defaults, marked * in the table and listed with their source in section 2.`,
    head1: ["No.", "Mark", "Type · class", "Do × t (mm)", "Dp (mm)", "PC bars", "σcu (MPa)", "Page"],
    h2: "Main results",
    head2: ["No.", "Mark", "Mcr (kNm)", "Mu (kNm)", "Ral (kN)", "Ras (kN)", "Qs (kN)", "σce (MPa)", "Against TCVN 7888"],
    h3: "Parameters taken from standard defaults",
    none: "All parameters were read from the drawing.",
    pass: "Pass", fail: "Fail", na: "—",
    star: "* standard default.",
    detail: (i, label) => `Appendix ${i}. Pile ${label}`,
  },
};

const NAMES = { kind: "chủng loại", cls: "loại cọc", t: "t", Dp: "Dp", N1: "N1", dpc: "Ø", fcu: "σcu", fpu: "σpu", fpy: "σpy" };

/**
 * items: [{ label, values, src, pages, r }] với r = calculate(...) của tab TCVN 7888.
 * Trả về các khối báo cáo cho reportToPdf / reportToHtml.
 */
export function buildMultiReport(items, info, lang = "vi", file = "") {
  const L = T[lang === "en" ? "en" : "vi"], f = fmt;
  const star = (it, k, s) => (it.src[k] && it.src[k] !== "drawing" && it.src[k] !== "edited" ? s + "*" : s);
  const B = [{ t: "title", lines: L.title }];
  const inf = [];
  for (const k of ["company", "project", "author", "checker", "date"]) if (info[k]) inf.push([L.info[k], info[k]]);
  if (file) inf.splice(Math.min(2, inf.length), 0, [L.info.file, file]);
  if (inf.length) B.push({ t: "info", rows: inf });

  B.push({ t: "h1", s: `1. ${L.h1}` });
  B.push({ t: "p", s: L.intro(items.length, file || "—") });
  B.push({ t: "table", small: true, cols: [10, 30, 26, 26, 16, 24, 18, 16], align: ["c", "l", "c", "c", "c", "c", "c", "c"], head: L.head1,
    rows: items.map((it, i) => { const v = it.values; return { cells: [
      String(i + 1), it.label,
      star(it, "kind", v.kind) + " · " + star(it, "cls", v.cls),
      `${f(v.Do, 0)} × ${star(it, "t", f(v.t, 0))}`,
      star(it, "Dp", f(v.Dp, 0)),
      `${star(it, "N1", f(v.N1, 0))} Ø${star(it, "dpc", f(v.dpc, 1))}`,
      star(it, "fcu", f(v.fcu, 0)),
      it.pages?.length ? it.pages.join(", ") : "—",
    ] }; }) });
  B.push({ t: "note", s: L.star });

  B.push({ t: "h2", s: `1.1. ${L.h2}` });
  const verdict = (r) => {
    const list = ["Mcr", "Mu", "Qs", "sce"].map((k) => r.checks?.[k]).filter(Boolean);
    return !list.length ? L.na : list.every((c) => c.ok) ? L.pass : L.fail;
  };
  B.push({ t: "table", small: true, cols: [10, 30, 18, 18, 18, 18, 18, 18, 26], align: ["c", "l", "r", "r", "r", "r", "r", "r", "c"], head: L.head2,
    rows: items.map((it, i) => ({ cells: [String(i + 1), it.label, f(it.r.Mcr, 1), f(it.r.Mu, 1), f(it.r.Ral, 0), f(it.r.Ras, 0), f(it.r.Qs, 1), f(it.r.sce, 2), verdict(it.r)] })) });

  B.push({ t: "h1", s: `2. ${L.h3}` });
  const lines = items.map((it) => {
    const groups = {};
    for (const [k, s] of Object.entries(it.src)) if (s !== "drawing" && s !== "edited" && NAMES[k]) (groups[s] ??= []).push(NAMES[k]);
    const parts = Object.entries(groups).map(([s, ks]) => `${ks.join(", ")}: ${SOURCES[s] ?? s}`);
    return parts.length ? `${it.label}: ${parts.join("; ")}.` : null;
  }).filter(Boolean);
  if (lines.length) for (const s of lines) B.push({ t: "li", s });
  else B.push({ t: "p", s: L.none });

  items.forEach((it, i) => {
    B.push({ t: "pagebreak" });
    B.push({ t: "h1", s: L.detail(i + 1, it.label) });
    const blocks = buildReport(it.r, { ...info, pile: it.label }, lang);
    B.push(...blocks.filter((b) => b.t !== "info"));
  });
  return B;
}
