// Gắn dấu phiên bản (hash nội dung) vào đường dẫn JS/CSS trong index.html để trình duyệt
// không dùng lẫn tệp cũ trong bộ nhớ đệm. GitHub Pages cho phép giữ mọi tệp 10 phút
// (cache-control: max-age=600) và không cho đổi header, nên đổi URL là cách duy nhất.
//
// - Mỗi module trong js/ được ánh xạ qua import map: "./js/calc.js" → "./js/calc.js?v=<hash>".
//   Import map áp dụng cho cả import tĩnh lẫn import() động giữa các module.
// - css/style.css, vendor/*.js và js/app.js trong thẻ <link>/<script> cũng gắn ?v=<hash>.
//
// - Phiên bản chung (hash của mọi dấu ở trên) ghi vào <meta name="app-version"> và
//   version.json. Khi mở trang, js/app.js tải version.json không qua bộ nhớ đệm; nếu
//   máy chủ đã có bản mới hơn index.html đang dùng thì tải lại trang một lần.
//
// Chạy: node tools/stamp.mjs          (ghi lại index.html, version.json)
//       node tools/stamp.mjs --check  (báo lỗi nếu index.html chưa cập nhật; dùng trong npm test)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const hash = (rel) => createHash("sha256").update(readFileSync(join(root, rel))).digest("hex").slice(0, 10);
const indexPath = join(root, "index.html");
const before = readFileSync(indexPath, "utf8");

const modules = readdirSync(join(root, "js")).filter((f) => f.endsWith(".js")).sort();
const map = Object.fromEntries(modules.map((f) => [`./js/${f}`, `./js/${f}?v=${hash(`js/${f}`)}`]));
const block = `<!-- importmap:start (tạo bởi tools/stamp.mjs, không sửa tay) -->
<script type="importmap">
${JSON.stringify({ imports: map }, null, 2)}
</script>
<!-- importmap:end -->`;

let html = before;
const re = /<!-- importmap:start[\s\S]*?<!-- importmap:end -->/;
if (re.test(html)) html = html.replace(re, block);
else {
  // Import map phải đứng trước mọi <script type="module">.
  const at = html.indexOf('<script type="module"');
  if (at < 0) throw new Error("index.html: không tìm thấy <script type=\"module\">");
  html = html.slice(0, at) + block + "\n" + html.slice(at);
}
// Gắn ?v= cho tệp tham chiếu trực tiếp trong HTML.
html = html.replace(/(href|src)="((?:css|vendor|js)\/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"/g,
  (_, attr, path) => `${attr}="${path}?v=${hash(path)}"`);

// Phiên bản chung: hash của toàn bộ URL đã gắn dấu.
const stamped = [...Object.values(map), ...[...html.matchAll(/(?:href|src)="([^"]+\?v=[0-9a-f]+)"/g)].map((m) => m[1])].sort();
const version = createHash("sha256").update(stamped.join("\n")).digest("hex").slice(0, 12);
const meta = `<meta name="app-version" content="${version}">`;
html = /<meta name="app-version" content="[0-9a-f]*">/.test(html)
  ? html.replace(/<meta name="app-version" content="[0-9a-f]*">/, meta)
  : html.replace(/<meta charset="utf-8">/i, (m) => `${m}\n${meta}`);
if (!html.includes(meta)) throw new Error("index.html: không chèn được <meta name=\"app-version\">");
const versionPath = join(root, "version.json");
const versionJson = JSON.stringify({ v: version }) + "\n";
let versionBefore = "";
try { versionBefore = readFileSync(versionPath, "utf8"); } catch { /* chưa có */ }

if (process.argv.includes("--check")) {
  if (html !== before || versionJson !== versionBefore) {
    console.error("index.html chưa cập nhật dấu phiên bản. Chạy: node tools/stamp.mjs");
    process.exit(1);
  }
  console.log("Dấu phiên bản JS/CSS trong index.html đã cập nhật ✔");
} else {
  writeFileSync(indexPath, html);
  writeFileSync(versionPath, versionJson);
  console.log(html === before && versionJson === versionBefore ? "index.html không đổi"
    : `Đã gắn dấu phiên bản ${version} cho ${modules.length} module và tệp CSS/vendor`);
}
