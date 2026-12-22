// Vẽ khối báo cáo ra PDF khổ A4 bằng jsPDF (font OpenSans có dấu tiếng Việt).
import { parseRich } from "./fmt.js";
import { figureToPdf } from "./figures.js";

const PT = 25.4 / 72;
const PAGE = { w: 210, h: 297, l: 20, r: 15, t: 20, b: 18 };
const CW = PAGE.w - PAGE.l - PAGE.r;
const F = { normal: "OpenSans", bold: "OpenSansB", italic: "OpenSansI" };

let fontCache = null;
async function loadFonts(base) {
  if (fontCache) return fontCache;
  const files = { OpenSans: "OpenSans-Regular.ttf", OpenSansB: "OpenSans-Bold.ttf", OpenSansI: "OpenSans-Italic.ttf" };
  const out = {};
  for (const [k, file] of Object.entries(files)) {
    const buf = await (await fetch(`${base}fonts/${file}`)).arrayBuffer();
    let bin = "";
    const u8 = new Uint8Array(buf);
    for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    out[k] = btoa(bin);
  }
  fontCache = out;
  return out;
}

// ------------------------------------------------------------------ chữ rich
class Rich {
  constructor(doc) { this.doc = doc; }
  font(bold, italic, size) {
    this.doc.setFont(bold ? F.bold : italic ? F.italic : F.normal, "normal");
    this.doc.setFontSize(size);
  }
  width(nodes, size, italic = false) {
    let w = 0;
    for (const n of nodes) w += this.nodeW(n, size, italic);
    return w;
  }
  nodeW(n, size, italic) {
    if (n.k === "f") {
      const s2 = size * 0.85;
      return Math.max(this.width(n.num, s2, italic), this.width(n.den, s2, italic)) + 1.2;
    }
    this.font(n.b, italic, n.lv === "n" ? size : size * 0.7);
    return this.doc.getTextWidth(n.s);
  }
  metrics(nodes, size) {
    const em = size * PT;
    const frac = nodes.some((n) => n.k === "f");
    const sub = nodes.some((n) => n.lv === "sub");
    return frac ? { asc: 1.35 * em, desc: 1.0 * em } : { asc: 0.95 * em, desc: (sub ? 0.4 : 0.3) * em };
  }
  draw(nodes, x, y, size, italic = false, color = [27, 39, 51]) {
    const em = size * PT;
    for (const n of nodes) {
      if (n.k === "f") {
        const s2 = size * 0.85;
        const wn = this.width(n.num, s2, italic), wd = this.width(n.den, s2, italic);
        const w = Math.max(wn, wd) + 1.2;
        const bar = y - 0.3 * em;
        this.draw(n.num, x + (w - wn) / 2, bar - 0.28 * em, s2, italic, color);
        this.draw(n.den, x + (w - wd) / 2, bar + 0.25 * em + 0.72 * s2 * PT, s2, italic, color);
        this.doc.setDrawColor(...color);
        this.doc.setLineWidth(0.2);
        this.doc.line(x + 0.3, bar, x + w - 0.3, bar);
        x += w;
        continue;
      }
      const fs = n.lv === "n" ? size : size * 0.7;
      this.font(n.b, italic, fs);
      this.doc.setTextColor(...color);
      const dy = n.lv === "sub" ? 0.28 * em : n.lv === "sup" ? -0.38 * em : 0;
      this.doc.text(n.s, x, y + dy);
      x += this.doc.getTextWidth(n.s);
    }
  }
  /** Ngắt dòng theo khoảng trắng → mảng dòng, mỗi dòng là mảng nút. */
  wrap(str, size, maxW, italic = false) {
    const nodes = typeof str === "string" ? parseRich(str) : str;
    const words = [];
    let cur = { nodes: [], space: false };
    const push = () => { if (cur.nodes.length) words.push(cur); };
    for (const n of nodes) {
      if (n.k === "t" && n.lv === "n") {
        const parts = n.s.split(/(\s+)/);
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { push(); cur = { nodes: [], space: true }; }
          else cur.nodes.push({ ...n, s: part });
        }
      } else cur.nodes.push(n);
    }
    push();
    this.font(false, italic, size);
    const sp = this.doc.getTextWidth(" ");
    const lines = [];
    let line = [], lw = 0;
    for (const w of words) {
      const ww = this.width(w.nodes, size, italic);
      const add = (line.length && w.space ? sp : 0) + ww;
      if (line.length && lw + add > maxW) {
        lines.push(line);
        line = [...w.nodes]; lw = ww;
      } else {
        if (line.length && w.space) line.push({ k: "t", s: " ", lv: "n", b: false });
        line.push(...w.nodes); lw += add;
      }
    }
    if (line.length) lines.push(line);
    return lines.length ? lines : [[]];
  }
}

// ------------------------------------------------------------------ dựng PDF
export async function reportToPdf(blocks, { base = "./", header = "", footerLeft = "", lang = "vi", standard = "TCVN 7888:2014" } = {}) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const fonts = await loadFonts(base);
  for (const [k, b64] of Object.entries(fonts)) {
    doc.addFileToVFS(`${k}.ttf`, b64);
    doc.addFont(`${k}.ttf`, k, "normal");
  }
  const R = new Rich(doc);
  let y = PAGE.t;
  const bottom = PAGE.h - PAGE.b;
  const newPage = () => { doc.addPage(); y = PAGE.t; };
  const need = (h) => { if (y + h > bottom) newPage(); };

  const para = (s, size, indent = 0, opts = {}) => {
    const lines = R.wrap(s, size, CW - indent, opts.italic);
    const lh = size * PT * 1.45;
    for (const ln of lines) {
      const m = R.metrics(ln, size);
      const h = Math.max(lh, m.asc + m.desc + 0.6);
      need(h);
      R.draw(ln, PAGE.l + indent, y + m.asc, size, opts.italic, opts.color);
      y += h;
    }
  };

  for (let bi = 0; bi < blocks.length; bi++) {
    const b = blocks[bi];
    switch (b.t) {
      case "title": {
        for (const l of b.lines) {
          R.font(true, false, 13);
          doc.setTextColor(20, 60, 110);
          doc.text(l, PAGE.w / 2 + (PAGE.l - PAGE.r) / 2, y + 5, { align: "center" });
          y += 7;
        }
        y += 3;
        break;
      }
      case "info": {
        const lh = 5.2;
        const h = b.rows.length * lh + 3;
        need(h);
        doc.setDrawColor(190, 200, 210); doc.setLineWidth(0.2);
        doc.setFillColor(246, 248, 250);
        doc.rect(PAGE.l, y, CW, h, "FD");
        let yy = y + 1.5;
        for (const [k, v] of b.rows) {
          R.font(true, false, 9); doc.setTextColor(70, 85, 100);
          doc.text(`${k}:`, PAGE.l + 3, yy + 3.6);
          R.font(false, false, 9); doc.setTextColor(27, 39, 51);
          doc.text(String(v), PAGE.l + 42, yy + 3.6);
          yy += lh;
        }
        y += h + 4;
        break;
      }
      case "h1": {
        need(b.minSpace || 30);
        y += 3;
        para(b.s, 11, 0, { color: [20, 60, 110] });
        y += 1;
        break;
      }
      case "h2": {
        need(b.minSpace || 22);
        y += 1;
        para(b.s, 10.5, 0, { color: [20, 60, 110] });
        break;
      }
      case "p": if (b.minSpace) need(b.minSpace); para(b.s, 10, 0); break;
      case "li": para(`– ${b.s}`, 10, 4); break;
      case "note": para(b.s, 8.5, 0, { italic: true, color: [90, 100, 110] }); y += 1; break;
      case "eq": {
        y += 0.8;
        for (const l of b.lines) {
          const nodes = parseRich(l);
          let size = 10.5;
          const avail = CW - 12;
          const w = R.width(nodes, size);
          if (w > avail) size *= avail / w;
          const m = R.metrics(nodes, size);
          const h = m.asc + m.desc + 1.2;
          need(h);
          R.draw(nodes, PAGE.l + 12, y + m.asc, size);
          y += h;
        }
        y += 1;
        break;
      }
      case "fig": {
        const sc = b.width / b.fig.w;
        const h = b.fig.h * sc + 7;
        need(h);
        figureToPdf(doc, b.fig, PAGE.l + (CW - b.width) / 2, y, sc, { normal: F.normal, bold: F.bold });
        y += b.fig.h * sc + 1;
        R.font(false, true, 9); doc.setTextColor(70, 85, 100);
        doc.text(b.caption, PAGE.l + CW / 2, y + 3.5, { align: "center" });
        y += 7;
        break;
      }
      case "table": table(doc, R, b); break;
      case "pagebreak": newPage(); break;
    }
  }

  function table(doc, R, b) {
    const size = b.small ? 8 : 9;
    const tot = b.cols.reduce((a, c) => a + c, 0);
    const cw = b.cols.map((c) => (c * CW) / tot);
    const pad = 1.3, lh = size * PT * 1.35;
    const cellLines = (txt, w, bold) => R.wrap(bold ? `**${txt}**` : txt, size, w - 2 * pad);
    const rowH = (lines) => Math.max(...lines.map((ls) => ls.reduce((h, ln) => {
      const m = R.metrics(ln, size); return h + Math.max(lh, m.asc + m.desc + 0.4);
    }, 0))) + 2 * pad;
    const drawCells = (cells, widths, aligns, fill, bold) => {
      const lines = cells.map((c, i) => cellLines(c ?? "", widths[i], bold));
      const h = rowH(lines);
      return {
        h,
        draw: () => {
          let x = PAGE.l;
          doc.setDrawColor(150, 160, 170); doc.setLineWidth(0.15);
          cells.forEach((_, i) => {
            if (fill) doc.setFillColor(...fill);
            doc.rect(x, y, widths[i], h, fill ? "FD" : "S");
            let yy = y + pad;
            for (const ln of lines[i]) {
              const m = R.metrics(ln, size);
              const lw = R.width(ln, size);
              const a = aligns[i];
              const tx = a === "r" ? x + widths[i] - pad - lw : a === "c" ? x + (widths[i] - lw) / 2 : x + pad;
              const ok = /^(OK|Thỏa mãn|Satisfied)$/.test(cells[i]);
              const bad = /Không|Not satisfied/.test(cells[i]);
              R.draw(ln, tx, yy + m.asc, size, false, ok ? [30, 120, 60] : bad ? [180, 40, 40] : [27, 39, 51]);
              yy += Math.max(lh, m.asc + m.desc + 0.4);
            }
            x += widths[i];
          });
          y += h;
        },
      };
    };
    const head = () => {
      const r = drawCells(b.head, cw, b.head.map(() => "c"), [228, 235, 243], true);
      r.draw();
    };
    const hdr = drawCells(b.head, cw, b.head.map(() => "c"), [228, 235, 243], true);
    // giữ nguyên bảng nhỏ trên một trang
    const rowsH = b.rows.map((row) => (row.group
      ? drawCells([row.cells[0] || "", row.cells[1]], [cw[0], CW - cw[0]], ["c", "l"], [242, 245, 248], true).h
      : drawCells(row.cells, cw, b.align, row.bold ? [255, 246, 214] : null, row.bold).h));
    const total = hdr.h + rowsH.reduce((a, c) => a + c, 0);
    if (b.keep && total < bottom - PAGE.t) need(total);
    else need(hdr.h + (rowsH[0] || 0) + (rowsH[1] || 0));
    head();
    b.rows.forEach((row, i) => {
      const needH = rowsH[i] + (row.group ? rowsH[i + 1] || 0 : 0);
      if (y + needH > bottom) { newPage(); head(); }
      const r = row.group
        ? drawCells([row.cells[0] || "", row.cells[1]], [cw[0], CW - cw[0]], ["c", "l"], [242, 245, 248], true)
        : drawCells(row.cells, cw, b.align, row.bold ? [255, 246, 214] : null, row.bold);
      r.draw();
    });
    y += 3;
  }

  // đầu trang / chân trang
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    R.font(false, true, 7.5);
    doc.setTextColor(110, 120, 130);
    doc.text(header, PAGE.l, 11);
    doc.text(standard, PAGE.w - PAGE.r, 11, { align: "right" });
    doc.setDrawColor(190, 200, 210); doc.setLineWidth(0.2);
    doc.line(PAGE.l, 12.5, PAGE.w - PAGE.r, 12.5);
    doc.line(PAGE.l, PAGE.h - 11, PAGE.w - PAGE.r, PAGE.h - 11);
    doc.text(footerLeft, PAGE.l, PAGE.h - 7);
    doc.text(`${lang === "en" ? "Page" : "Trang"} ${i}/${n}`, PAGE.w - PAGE.r, PAGE.h - 7, { align: "right" });
  }
  return doc;
}
