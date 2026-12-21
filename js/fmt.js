// Định dạng số và cú pháp chữ "giàu" (chỉ số trên/dưới, phân số) dùng chung cho HTML và PDF.

export function fmt(v, dec = 2) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "string") return v;
  if (!Number.isFinite(v)) return "—";
  if (dec === "e") {
    if (v === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(v)));
    const m = v / 10 ** e;
    return `${m.toFixed(3)}×10^{${e}}`;
  }
  return v.toFixed(dec);
}

/** Bỏ cú pháp rich để lấy chữ thường (cho Excel, tên file...). */
export function plain(s) {
  return String(s)
    .replace(/\\f\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, "($1)/($2)")
    .replace(/×10\^\{(-?\d+)\}/g, "E$1")
    .replace(/[_^]\{([^{}]*)\}/g, "$1");
}

/**
 * Phân tích chuỗi rich thành danh sách nút:
 *   {k:"t", s, lv:"n"|"sub"|"sup", b}   chữ
 *   {k:"f", num:[...], den:[...]}       phân số  \f{tử}{mẫu}
 * Cú pháp: x_{i} chỉ số dưới, x^{2} chỉ số trên, **đậm**, \f{a}{b} phân số.
 */
export function parseRich(str) {
  const s = String(str);
  let i = 0;
  let bold = false;
  const readGroup = () => {
    // s[i] === "{"
    let depth = 0, start = i + 1;
    for (; i < s.length; i++) {
      if (s[i] === "{") depth++;
      else if (s[i] === "}") { depth--; if (depth === 0) { const g = s.slice(start, i); i++; return g; } }
    }
    return s.slice(start);
  };
  const out = [];
  let buf = "";
  const flush = () => { if (buf) { out.push({ k: "t", s: buf, lv: "n", b: bold }); buf = ""; } };
  while (i < s.length) {
    const c = s[i];
    if ((c === "_" || c === "^") && s[i + 1] === "{") {
      flush();
      i++;
      const g = readGroup();
      out.push({ k: "t", s: g, lv: c === "_" ? "sub" : "sup", b: bold });
    } else if (c === "\\" && s[i + 1] === "f" && s[i + 2] === "{") {
      flush();
      i += 2;
      const a = readGroup();
      const b = s[i] === "{" ? readGroup() : "";
      out.push({ k: "f", num: parseRich(a), den: parseRich(b), b: bold });
    } else if (c === "*" && s[i + 1] === "*") {
      flush();
      bold = !bold;
      i += 2;
    } else {
      buf += c;
      i++;
    }
  }
  flush();
  return out;
}

export function richToHtml(str) {
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const nodes = typeof str === "string" ? parseRich(str) : str;
  return nodes.map((n) => {
    if (n.k === "f") {
      return `<span class="frac"><span class="num">${richToHtml(n.num)}</span><span class="den">${richToHtml(n.den)}</span></span>`;
    }
    let h = esc(n.s);
    if (n.lv === "sub") h = `<sub>${h}</sub>`;
    else if (n.lv === "sup") h = `<sup>${h}</sup>`;
    return n.b ? `<b>${h}</b>` : h;
  }).join("");
}
