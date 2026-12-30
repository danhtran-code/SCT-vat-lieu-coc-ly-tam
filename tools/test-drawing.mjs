// Kiểm thử đọc thông số cọc từ chữ nhận dạng (OCR) của bản vẽ. Dữ liệu mẫu là trích đoạn chữ
// Tesseract đọc được từ các bản vẽ ví dụ (đã bỏ tên dự án), giữ nguyên lỗi OCR thường gặp.
import assert from "node:assert/strict";
import { extractPiles, fillDefaults, tableRows, pileCodes, textSpecs, materials, pcSize, pileInputs, textLines } from "../js/drawing.js";
import { pageList } from "../js/ocr.js";
import { calculate, DEFAULTS } from "../js/calc.js";
import { buildMultiReport } from "../js/multi-report.js";
import { reportToHtml } from "../js/render-html.js";

// 1. Bản vẽ chuẩn scan (có cột Dei, mất dấu thập phân: 7.1 → 71, 34.3 → 343).
const scan = `COC BE TONG LY TAM UNG SUAT TRƯỚC/ CONCRETE SPUN PILE PHC-A350-L-TCVN 7888: 2014 | ahi GHÚ VAT LIEW MATERIAL NOTE
CƯỜNG ĐỌ/ STRENGTH: 80 MPa
GIỚI HAN BEN KÉO/ TENSILE STRENGTH: 1420MPa
GIỚI HAN DEO! YIELD STRENGTH: 1275 MPa
KÍCH THƯỚC/ DIMENSION
CLASS    THÉP DỰ UNG LỰC/ PC BAR
Do
op
Di
Dei
Tpt
(mm) | (mm) | (mm) | (mm) | (mm) A  ØPC (mm)
170
PHC-A350-TCVN-7888:2014
350
290
220 | 220
65
71
7
343
51.5
3
12
PHC-A350-01-PV-REV.00`;

// 2. Bản vẽ AutoCAD (chữ SHX, phải OCR): không có cột Dei, chữ "A" của cột loại đứng trước Do.
const cad = `N PILE PHC-A300-L-TCVN 7888: 2014
CƯỜNG ĐỘỌ/ STRENGTH: fc = 80 MPa
GIỚI HẠN BÈN KÉO/ TENSILE STRENGTH: fpu = 1420 MPa
GIỚI HAN DẺO/ YIELD STRENGTH: fy = 1275 MPa
(mm)
ØPC (mm)
(nos)
(kN.m)
A
300
240
180
60
71
6
24.5
36.7
982`;

// 3. Hồ sơ mời thầu (trang chữ): ký hiệu PHC D600/400, "l8 thanh" = 18 thanh, dòng cường độ bị OCR làm sai.
const spec = `2. Thông số kỹ thuật Cọc bê tông ly tâm dự ứng lực (PHC D600/400 Loại A)
| Dư kính ngoài iD   600 mm; ns kinh ~   400 mm;  Sith hy
ưng độ lit nén mẫu trụ > > 80 MPa tml lap —  g> > 96 MPa);  cường
độ khi truyền dự ứng lực > 60 MPa.
Thép chủ ay ng Sh he Har)        l8 thanh Ø7,1 mm;  "Cường: độ ih kéo tiêu chuẩn > | 420 MPa,
Thép dai xoắn XŒpiel. Har)            Thép ki a8 mm; cường độ chịu kéo tiêu ¡ chuẩn > 600] MPa.`;

assert.deepEqual([pcSize("71"), pcSize("7,1"), pcSize("107"), pcSize("9"), pcSize("126"), pcSize("8")], [7.1, 7.1, 10.7, 9, 12.6, null]);

assert.deepEqual(tableRows(scan), [{ Do: 350, Dp: 290, t: 65, Di: 220, dpc: 7.1, N1: 7 }]);
assert.deepEqual(tableRows(cad), [{ Do: 300, Dp: 240, t: 60, Di: 180, cls: "A", dpc: 7.1, N1: 6 }]);
assert.deepEqual(materials(scan), { fcu: 80, fpu: 1420, fpy: 1275 });
assert.deepEqual(materials(cad), { fcu: 80, fpu: 1420, fpy: 1275 });
assert.deepEqual(materials(spec), { fcu: 80 });
assert.deepEqual(pileCodes(spec).map(({ at, ...c }) => c)[0], { kind: "PHC", Do: 600, cls: "A", Di: 400 });
assert.deepEqual(textSpecs(spec), { N1: 18, dpc: 7.1 });

const full = (text) => extractPiles([{ page: 1, text }]).map(fillDefaults);
{
  const [a] = full(scan);
  assert.deepEqual(a.values, { kind: "PHC", cls: "A", Do: 350, t: 65, Dp: 290, N1: 7, dpc: 7.1, fcu: 80, fpu: 1420, fpy: 1275 });
  assert.ok(Object.values(a.src).every((s) => s === "drawing"));
  const [b] = full(cad);
  assert.deepEqual(b.values, { kind: "PHC", cls: "A", Do: 300, t: 60, Dp: 240, N1: 6, dpc: 7.1, fcu: 80, fpu: 1420, fpy: 1275 });
  const [c] = full(spec);
  assert.deepEqual(c.values, { kind: "PHC", Do: 600, t: 100, N1: 18, dpc: 7.1, cls: "A", fcu: 80, Dp: 500, fpu: 1420, fpy: 1275 });
  assert.deepEqual([c.src.Dp, c.src.fpu, c.src.t], ["catalog", "jis", "drawing"]);
}
// Nhiều trang cùng một cọc: gộp thành một loại; "t = 10 mm" của chi tiết khác bị loại.
{
  const piles = extractPiles([{ page: 1, text: "Cọc PHC D600/400 Loại A" }, { page: 2, text: spec }, { page: 3, text: "PHC-A600 mặt bích t = 10 mm" }]);
  assert.equal(piles.length, 1);
  assert.deepEqual(piles[0].pages, [1, 2, 3]);
}
// Bảng có nhiều hàng: mỗi hàng một loại cọc; thiếu thông số thì lấy mặc định.
{
  const two = `PHC-A400 PHC-B500 | 400 320 270 65 A 71 10 | 500 400 320 90 B 107 14`;
  const piles = full(two);
  assert.equal(piles.length, 2);
  assert.deepEqual(piles.map((p) => [p.values.cls, p.values.Do, p.values.t, p.values.N1, p.values.dpc]), [["A", 400, 65, 10, 7.1], ["B", 500, 90, 14, 10.7]]);
  const only = full("Cọc PC-B400")[0];
  assert.deepEqual(only.values, { kind: "PC", cls: "B", Do: 400, t: 75, Dp: 320, N1: 12, dpc: 9, fcu: 60, fpu: 1420, fpy: 1275 });
  assert.deepEqual([only.src.t, only.src.N1, only.src.fcu], ["catalog", "tcvn", "cylinder"]);
}
assert.deepEqual(pageList("", 3), [1, 2, 3]);
assert.deepEqual(pageList("2-3, 1, 9", 5), [1, 2, 3]);
assert.throws(() => pageList("a", 3));

// Thuyết minh nhiều loại cọc: tính từng cọc bằng tab TCVN 7888, bảng thống kê và phụ lục.
{
  const items = [...full(scan), ...full(spec), ...full("Cọc PC-B400")].map((p) => {
    const inp = { ...DEFAULTS, ...pileInputs(p.values) };
    return { ...p, label: `${p.values.kind}-${p.values.cls}${p.values.Do}`, r: calculate(inp) };
  });
  for (const it of items) assert.deepEqual(it.r.errors, [], it.label);
  const blocks = buildMultiReport(items, { company: "Công ty", date: "2026-12-30" }, "vi", "ban-ve.pdf");
  const html = reportToHtml(blocks);
  assert.ok(!/NaN|undefined|Infinity/.test(html));
  assert.equal(blocks.filter((b) => b.t === "h1" && /^Phụ lục \d/.test(b.s)).length, 3);
  assert.ok(html.includes("PHC-A600") && html.includes("Danh mục cọc của dự án bản vẽ cọc"));
  const en = reportToHtml(buildMultiReport(items, {}, "en", "x.pdf"));
  assert.ok(!/NaN|undefined/.test(en) && en.includes("Pile schedule"));
}
// PDF có lớp chữ, trang lưu xoay 270° (A3 đứng in ngang): hàng bảng nằm dọc trong tọa độ gốc,
// ô số liệu cỡ chữ khác nhau; ghi chú vật liệu bị dồn một dòng; ô ký hiệu ghi lệch loại (B thay AB).
{
  const vt = [0, -1, -1, 0, 1190.55, 841.89]; // viewport.transform của pdf.js: A3, /Rotate 270, tỷ lệ 1
  const cell = (str, y, size = 7.4, x = 84.6) => ({ str, transform: [0, -size, size, 0, x, y] });
  const items = [
    cell("PHC-AB800-L-TCVN 7888: 2014", 1100, 12, 820),
    cell("800", 1144.4, 12.5, 82.7), cell("700", 1118.7), cell("540", 1100.4), cell("540", 1081.7), cell("130", 1062.6),
    cell("10.7", 993.9), cell("24", 947.3), cell("471", 784.4), cell("777.2", 737.8),
    cell("Do", 1138, 6.2, 110.9), cell("Dp", 1116.9, 6.2, 110.9),
    cell("- GIỚI HẠN DẺO/ YIELD STRENGTH: 1275 MPa - GIỚI HẠN BỀN KÉO/ TENSILE STRENGTH: 1420MPa - CƯỜNG ĐỘ/ STRENGTH: 90 MPa", 900, 7.4, 600),
    cell("8. KÝ HIỆU/ CODE: PHC-B800-L-TCVN 7888:2014", 900, 7.4, 500),
    cell("PHC-AB800-TCVN-7888:2014", 300, 7.4, 60), cell("PHC-AB800-01-PV-REV.00", 300, 7.4, 40),
  ];
  const text = textLines(items, vt);
  assert.deepEqual(tableRows(text), [{ Do: 800, Dp: 700, t: 130, Di: 540, dpc: 10.7, N1: 24 }]);
  assert.deepEqual(materials(text), { fcu: 90, fpu: 1420, fpy: 1275 });
  const piles = extractPiles([{ page: 1, text }]);
  assert.equal(piles.length, 1);
  assert.deepEqual(piles[0].values, { kind: "PHC", cls: "AB", Do: 800, t: 130, Dp: 700, N1: 24, dpc: 10.7, fcu: 90, fpu: 1420, fpy: 1275 });
  // Hai loại khác nhau ghi ngang nhau thì vẫn là hai cọc.
  assert.equal(extractPiles([{ page: 1, text: "PHC-A500 và PHC-B500" }]).length, 2);
}
console.log("Đọc bản vẽ: bảng thông số, ký hiệu, hồ sơ chữ, lớp chữ trang xoay, mặc định theo chuẩn và thuyết minh nhiều cọc OK");
