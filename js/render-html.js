// Vẽ khối báo cáo ra HTML (xem trước trên trang web).
import { richToHtml } from "./fmt.js";
import { figureToSvg } from "./figures.js";

const A = { l: "left", c: "center", r: "right" };

export function reportToHtml(blocks) {
  const out = [];
  for (const b of blocks) {
    switch (b.t) {
      case "title":
        out.push(`<div class="r-title">${b.lines.map((l) => `<div>${richToHtml(l)}</div>`).join("")}</div>`);
        break;
      case "info":
        out.push(`<table class="r-info">${b.rows.map(([k, v]) => `<tr><th>${richToHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}</table>`);
        break;
      case "h1": out.push(`<h3 class="r-h1">${richToHtml(b.s)}</h3>`); break;
      case "h2": out.push(`<h4 class="r-h2">${richToHtml(b.s)}</h4>`); break;
      case "p": out.push(`<p class="r-p">${richToHtml(b.s)}</p>`); break;
      case "li": out.push(`<p class="r-li">– ${richToHtml(b.s)}</p>`); break;
      case "note": out.push(`<p class="r-note">${richToHtml(b.s)}</p>`); break;
      case "eq": out.push(`<div class="r-eq">${b.lines.map((l) => `<div>${richToHtml(l)}</div>`).join("")}</div>`); break;
      case "fig":
        out.push(`<figure class="r-fig" style="max-width:${b.width * 3.2}px">${figureToSvg(b.fig)}<figcaption>${richToHtml(b.caption)}</figcaption></figure>`);
        break;
      case "table": {
        const tot = b.cols.reduce((a, c) => a + c, 0);
        const cg = b.cols.map((c) => `<col style="width:${((100 * c) / tot).toFixed(1)}%">`).join("");
        const head = `<tr>${b.head.map((h, i) => `<th style="text-align:${A[b.align[i]] === "right" ? "right" : "center"}">${richToHtml(h)}</th>`).join("")}</tr>`;
        const body = b.rows.map((row) => {
          if (row.group) {
            return `<tr class="grp"><td style="text-align:center">${richToHtml(row.cells[0] || "")}</td><td colspan="${b.cols.length - 1}">${richToHtml(row.cells[1])}</td></tr>`;
          }
          return `<tr${row.bold ? ' class="hl"' : ""}>${row.cells.map((c, i) => `<td style="text-align:${A[b.align[i]]}">${richToHtml(c ?? "")}</td>`).join("")}</tr>`;
        }).join("");
        out.push(`<table class="r-table${b.small ? " small" : ""}${b.summary ? " summary" : ""}"><colgroup>${cg}</colgroup><thead>${head}</thead><tbody>${body}</tbody></table>`);
        break;
      }
      case "pagebreak": out.push(`<hr class="r-break">`); break;
    }
  }
  return out.join("\n");
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
