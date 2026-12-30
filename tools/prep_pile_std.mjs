// Sinh js/pile-std.js: cấu tạo cọc dùng nhiều nhất theo đường kính, thống kê từ danh mục cọc
// của dự án bản vẽ cọc (ban-ve-coc-web/assets/danh_muc_coc.json, 1384 loại cọc sản xuất thực tế).
// Dùng để điền thông số mà bản vẽ không thể hiện.
// Chạy: node tools/prep_pile_std.mjs [đường dẫn danh_muc_coc.json]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2] ?? join(root, "../ban-ve-coc-web/assets/danh_muc_coc.json");
const cat = JSON.parse(readFileSync(src, "utf8"));
const col = Object.fromEntries(cat.columns.map((c, i) => [c, i]));
const rows = cat.rows.map((r) => ({ Do: r[col.Do], fc: r[col.BE_TONG], t: r[col.Tbt], Dp: r[col.Dp], N1: r[col.N1], d: r[col.D_PC], n: r[col.n] }));

// Giá trị có tổng số lần dùng lớn nhất; hoà thì lấy giá trị nhỏ hơn.
function mode(list, key) {
  const count = new Map();
  for (const r of list) count.set(r[key], (count.get(r[key]) ?? 0) + r.n);
  return [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null;
}
const out = {};
for (const Do of [...new Set(rows.map((r) => r.Do))].sort((a, b) => a - b)) {
  const list = rows.filter((r) => r.Do === Do);
  const byT = {};
  for (const t of [...new Set(list.map((r) => r.t))].sort((a, b) => a - b)) byT[t] = mode(list.filter((r) => r.t === t), "Dp");
  const t = mode(list, "t");
  out[Do] = { count: list.reduce((s, r) => s + r.n, 0), fc: mode(list, "fc"), t, Dp: byT[t], DpByT: byT };
}
const text = `// Tạo bởi tools/prep_pile_std.mjs, không sửa tay.
// Cấu tạo dùng nhiều nhất theo đường kính ngoài Do (mm), thống kê từ danh mục cọc của dự án bản vẽ cọc
// (${cat.source}, ${rows.length} loại cọc): fc mác bê tông (MPa), t chiều dày thành, Dp vòng thép,
// DpByT: Dp dùng nhiều nhất theo từng t. count: số lần dùng trong danh mục.
export const PILE_STD = ${JSON.stringify(out)};
`;
writeFileSync(join(root, "js/pile-std.js"), text);
console.log(Object.entries(out).map(([D, v]) => `D${D}: fc ${v.fc}, t ${v.t}, Dp ${v.Dp} (${v.count})`).join("\n"));
