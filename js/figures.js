// Hình vẽ dạng danh sách nét (đơn vị mm) — vẽ được cả ra SVG (web) và jsPDF (báo cáo).
import { fmt } from "./fmt.js";

const PT = 25.4 / 72; // 1 pt = mm

// ---------------------------------------------------------------- mặt cắt cọc
export function sectionFigure(r, lang = "vi") {
  const W = 120, H = 78;
  const items = [];
  const cx = 78, cy = 40;
  const s = 62 / r.Do; // mm giấy / mm thật
  const Ro = (r.Do / 2) * s, Rp = (r.Dp / 2) * s, Ri = (r.Di / 2) * s;
  const ink = "#1b2733", thin = 0.18, thick = 0.45;

  // bê tông (tô nhạt) + đường bao
  items.push({ t: "ring", cx, cy, r1: Ro, r2: Ri, fill: "#e9eef3" });
  items.push({ t: "circle", cx, cy, r: Ro, w: thick, stroke: ink });
  items.push({ t: "circle", cx, cy, r: Ri, w: thick, stroke: ink });
  items.push({ t: "circle", cx, cy, r: Rp, w: thin, stroke: "#6b7a89", dash: [1.2, 0.8] });
  // trục
  const ext = Ro + 5;
  items.push({ t: "line", x1: cx - ext, y1: cy, x2: cx + ext, y2: cy, w: 0.15, stroke: "#c0392b", dash: [4, 1, 0.6, 1] });
  items.push({ t: "line", x1: cx, y1: cy - ext, x2: cx, y2: cy + ext, w: 0.15, stroke: "#c0392b", dash: [4, 1, 0.6, 1] });
  // thép
  const N = Math.max(1, Math.round(r.N1));
  const rb = Math.max(0.55, (r.dpc / 2) * s);
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / N + (r.offset||0);
    items.push({ t: "circle", cx: cx + Rp * Math.cos(a), cy: cy + Rp * Math.sin(a), r: rb, fill: ink });
  }
  for(const {angle} of r.passive||[]){
    const radius=(r.Dr??r.p.Ds??r.Dp)*s/2;
    items.push({t:"circle",cx:cx+radius*Math.sin(angle),cy:cy-radius*Math.cos(angle),
      r:Math.max(0.55,(r.ds??r.p.ds)*s/2),fill:"#bf5019"});
  }
  // chú thích thép
  const a0 = -Math.PI / 2 + (2 * Math.PI * Math.min(1, N - 1)) / N + (r.offset||0);
  const bx = cx + Rp * Math.cos(a0), by = cy + Rp * Math.sin(a0);
  const lx = cx + Ro * 0.75, ly = 4.5;
  items.push({ t: "line", x1: bx, y1: by, x2: lx, y2: ly, w: thin, stroke: ink });
  items.push({ t: "line", x1: lx, y1: ly, x2: lx + 22, y2: ly, w: thin, stroke: ink });
  items.push({ t: "text", x: lx + 1, y: ly - 1, s: `${fmt(r.N1, 0)} Ø${fmt(r.dpc, 1)}`, size: 8, b: true });

  // kích thước bên trái
  const dims = [
    { x: 6, R: Ro, lab: `Do = ${fmt(r.Do, 0)}` },
    { x: 15, R: Rp, lab: `Dp = ${fmt(r.Dp, 0)}` },
    { x: 24, R: Ri, lab: `Di = ${fmt(r.Di, 0)}` },
  ];
  for (const d of dims) {
    const y1 = cy - d.R, y2 = cy + d.R;
    items.push({ t: "line", x1: d.x - 1.5, y1, x2: cx, y2: y1, w: 0.12, stroke: "#8795a1" });
    items.push({ t: "line", x1: d.x - 1.5, y1: y2, x2: cx, y2: y2, w: 0.12, stroke: "#8795a1" });
    items.push({ t: "line", x1: d.x, y1, x2: d.x, y2, w: thin, stroke: ink });
    for (const yy of [y1, y2]) items.push({ t: "line", x1: d.x - 1, y1: yy + 1, x2: d.x + 1, y2: yy - 1, w: 0.35, stroke: ink });
    items.push({ t: "text", x: d.x - 1.2, y: cy, s: d.lab, size: 7.5, anchor: "middle", rot: -90 });
  }
  // chiều dày thành
  items.push({ t: "text", x: cx + Ro + 2, y: cy + 4.5, s: `t = ${fmt(r.t, 0)}`, size: 7.5 });
  return { w: W, h: H, items };
}

// ---------------------------------------------------------------- biểu đồ M-N
function niceStep(range, n) {
  const raw = range / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

export function mnFigure(r, lang = "vi") {
  const W = 170, H = 100;
  const L = 20, R = 164, T = 10, B = 84;
  const items = [];
  const pts = r.mn.points.filter((p) => Number.isFinite(p.M));
  const Ns = pts.map((p) => p.N), Ms = pts.map((p) => p.M);
  const demand = r.mn.demand;
  const allow = r.allow ? [["long", "#2e7d32", lang === "en" ? "Allowable, long term" : "Cho phép dài hạn", "Mal"], ["short", "#b26a00", lang === "en" ? "Allowable, short term" : "Cho phép ngắn hạn", "Mas"]]
    .filter(([k]) => r.allow[k]?.points?.every((q) => Number.isFinite(q.M))) : [];
  for (const [k] of allow) for (const q of r.allow[k].points) { Ns.push(q.N); Ms.push(q.M); }
  if (demand) {
    Ns.push(demand.N, 0);
    Ms.push(demand.M);
  }
  const xs = niceStep(Math.max(...Ns) - Math.min(...Ns), 8);
  const x0 = Math.floor(Math.min(...Ns) / xs) * xs, x1 = Math.ceil(Math.max(...Ns) / xs) * xs;
  const ys = niceStep(Math.max(...Ms, r.Mcr ?? 0) * 1.08, 6);
  const y0 = 0, y1 = Math.ceil((Math.max(...Ms, r.Mcr ?? 0) * 1.08) / ys) * ys;
  const X = (v) => L + ((v - x0) / (x1 - x0)) * (R - L);
  const Y = (v) => B - ((v - y0) / (y1 - y0)) * (B - T);
  const ink = "#1b2733", grid = "#dde3e9";
  const en = lang === "en", hover = [];
  const hv = (q, title, color, point) => Number.isFinite(q.M) && hover.push([+X(q.N).toFixed(2), +Y(q.M).toFixed(2), title,
    "N = " + fmt(q.N, 1) + " kN · M = " + fmt(q.M, 2) + " kNm", color, point ? 1 : undefined]);

  for (let v = x0; v <= x1 + 1e-9; v += xs) {
    items.push({ t: "line", x1: X(v), y1: T, x2: X(v), y2: B, w: 0.12, stroke: grid });
    items.push({ t: "text", x: X(v), y: B + 4, s: fmt(v, 0), size: 6.5, anchor: "middle", color: "#4a5866" });
  }
  for (let v = y0; v <= y1 + 1e-9; v += ys) {
    items.push({ t: "line", x1: L, y1: Y(v), x2: R, y2: Y(v), w: 0.12, stroke: grid });
    items.push({ t: "text", x: L - 1.5, y: Y(v) + 1.1, s: fmt(v, 0), size: 6.5, anchor: "end", color: "#4a5866" });
  }
  items.push({ t: "rect", x: L, y: T, w: R - L, h: B - T, w0: 0.3, stroke: ink });
  if (x0 < 0 && x1 > 0) items.push({ t: "line", x1: X(0), y1: T, x2: X(0), y2: B, w: 0.25, stroke: "#8795a1" });

  // đường cong M-N
  const xy = pts.map((p) => [X(p.N), Y(p.M)]);
  const curve = xy;
  items.push({ t: "poly", pts: curve, w: 0.6, stroke: "#1f5f9e" });
  for (const q of pts) hv(q, en ? "Ultimate Mu" : "Cực hạn Mu", "#1f5f9e");
  if (r.mn.originalMin != null) {
    const x=X(r.mn.originalMin);
    items.push({t:"line",x1:x,x2:x,y1:T+5,y2:B,w:.3,stroke:"#ad6213",dash:[1,1]});
    items.push({t:"text",x,y:T+4,s:"−Ts",anchor:"middle",size:7,color:"#ad6213"});
  }
  // Đường nứt Mcr(N) = Mcr + N·Ze/Ae, chặn bởi đường cực hạn (JIS A 5373 E.1)
  const cr = r.mn.crack;
  if (cr) {
    items.push({ t: "poly", pts: cr.points.map((q) => [X(q.N), Y(q.M)]), w: 0.4, stroke: "#c0392b", dash: [1.5, 1] });
    for (const q of cr.points) hv(q, en ? "Cracking Mcr(N)" : "Nứt Mcr(N)", "#c0392b");
    items.push({ t: "circle", cx: X(0), cy: Y(r.Mcr), r: 0.9, fill: "#c0392b" });
    items.push({ t: "text", x: X(0) + 2, y: Y(r.Mcr) + 4, s: `Mcr = ${fmt(r.Mcr, 1)} kNm`, size: 6.5, color: "#c0392b" });
    const e = cr.end;
    items.push({ t: "text", x: X(e.N) - 2.5, y: Y(e.M) + 5, s: "Mcr(N)", size: 6.5, anchor: "end", color: "#c0392b" });
  }
  // Đường M–N cho phép dài hạn, ngắn hạn (JP S-601-05)
  allow.forEach(([k, color, name, sym], i) => {
    const a = r.allow[k];
    items.push({ t: "poly", pts: a.points.map((q) => [X(q.N), Y(q.M)]), w: 0.45, stroke: color, dash: k === "long" ? [2.4, 0.9] : [0.9, 0.7] });
    for (const q of a.points) hv(q, name + " " + sym, color);
    const ly = T + 5 + i * 4.5;
    const lx = R - 66;
    items.push({ t: "line", x1: lx, y1: ly - 1, x2: lx + 7, y2: ly - 1, w: 0.45, stroke: color, dash: k === "long" ? [2.4, 0.9] : [0.9, 0.7] });
    items.push({ t: "text", x: lx + 8.5, y: ly, s: `${name} · ${sym}(N=0) = ${fmt(a.M0, 1)} kNm`, size: 6, color });
  });
  if (demand) {
    const x = X(demand.N), y = Y(demand.M);
    const stroke = "#b43922";
    items.push({ t: "line", x1: L, y1: y, x2: x, y2: y, w: 0.3, stroke, dash: [1, 1] });
    items.push({ t: "line", x1: x, y1: B, x2: x, y2: y, w: 0.3, stroke, dash: [1, 1] });
    items.push({ t: "circle", cx: x, cy: y, r: 1.5, fill: stroke });
    hv(demand, en ? "Design point" : "Nội lực", stroke, true);
    items.push({ t: "text", x: R, y: B + 14, anchor: "end", size: 7, color: stroke,
      s: (lang === "en" ? "Design point" : "Nội lực") + " (N, M) = (" + fmt(demand.N) + " kN, " + fmt(demand.M) + " kNm)" });
  } else {
    // Mu tại N = 0
    items.push({ t: "circle", cx: X(0), cy: Y(r.Mu), r: 1.1, fill: "#c0392b" });
    items.push({ t: "text", x: X(0) + 2, y: Y(r.Mu) - 2, s: `Mu = ${fmt(r.Mu, 1)} kNm`, size: 7, b: true, color: "#c0392b" });

  }
  const tN = lang === "en" ? "Axial force N (kN)" : "Lực dọc trục N (kN)";
  const tM = lang === "en" ? "Bending moment M (kNm)" : "Moment uốn M (kNm)";
  const tt = lang === "en" ? (r.allow ? "M–N interaction: ultimate, cracking and allowable" : "Ultimate M-N interaction curve") : (r.allow ? "Quan hệ M–N: cực hạn, nứt và cho phép" : "Quan hệ M-N trạng thái cực hạn");
  items.push({ t: "text", x: (L + R) / 2, y: B + 10, s: tN, size: 7.5, anchor: "middle" });
  items.push({ t: "text", x: 6, y: (T + B) / 2, s: tM, size: 7.5, anchor: "middle", rot: -90 });
  items.push({ t: "text", x: (L + R) / 2, y: T - 3, s: tt, size: 8.5, anchor: "middle", b: true });
  if (!demand) items.push({ t: "text", x: L + 2, y: B - 2, s: lang === "en" ? "(Tension)" : "(Kéo)", size: 6.5, color: "#4a5866" });
  if (!demand) items.push({ t: "text", x: R - 2, y: B - 2, s: lang === "en" ? "(Compression)" : "(Nén)", size: 6.5, anchor: "end", color: "#4a5866" });
  return { w: W, h: H, items, hover };
}

// ---------------------------------------------------------------- SVG
export function figureToSvg(fig, cls = "") {
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const parts = [];
  for (const it of fig.items) {
    const dash = it.dash ? ` stroke-dasharray="${it.dash.join(" ")}"` : "";
    switch (it.t) {
      case "line":
        parts.push(`<line x1="${it.x1}" y1="${it.y1}" x2="${it.x2}" y2="${it.y2}" stroke="${it.stroke || "#000"}" stroke-width="${it.w}"${dash}/>`);
        break;
      case "rect":
        parts.push(`<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" fill="none" stroke="${it.stroke}" stroke-width="${it.w0}"/>`);
        break;
      case "circle":
        parts.push(`<circle cx="${it.cx}" cy="${it.cy}" r="${it.r}" fill="${it.fill || "none"}" ${it.stroke ? `stroke="${it.stroke}" stroke-width="${it.w}"` : ""}${dash}/>`);
        break;
      case "ring":
        parts.push(`<path d="M${it.cx - it.r1},${it.cy}a${it.r1},${it.r1} 0 1,0 ${2 * it.r1},0a${it.r1},${it.r1} 0 1,0 ${-2 * it.r1},0Z M${it.cx - it.r2},${it.cy}a${it.r2},${it.r2} 0 1,1 ${2 * it.r2},0a${it.r2},${it.r2} 0 1,1 ${-2 * it.r2},0Z" fill="${it.fill}" fill-rule="evenodd"/>`);
        break;
      case "poly":
        parts.push(`<polyline points="${it.pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${it.stroke}" stroke-width="${it.w}" stroke-linejoin="round"${dash}/>`);
        break;
      case "text": {
        const tr = it.rot ? ` transform="rotate(${it.rot} ${it.x} ${it.y})"` : "";
        parts.push(`<text x="${it.x}" y="${it.y}" font-size="${it.size * PT}" text-anchor="${it.anchor || "start"}" fill="${it.color || "#1b2733"}"${it.b ? ' font-weight="700"' : ""}${tr}>${esc(it.s)}</text>`);
        break;
      }
    }
  }
  // Dữ liệu rê chuột (web): [x, y, tiêu đề, giá trị, màu, là điểm nội lực]; app.js hiện tooltip.
  const hv = fig.hover?.length ? ` data-hover="${esc(JSON.stringify(fig.hover)).replace(/"/g, "&quot;")}"` : "";
  if (hv) parts.push(`<circle class="hv-dot" r="1.6" cx="-10" cy="-10" fill="none" stroke-width="0.5"/>`);
  return `<svg class="${cls}"${hv} viewBox="0 0 ${fig.w} ${fig.h}" xmlns="http://www.w3.org/2000/svg" font-family="Open Sans, sans-serif">${parts.join("")}</svg>`;
}

// ---------------------------------------------------------------- jsPDF
export function figureToPdf(doc, fig, ox, oy, scale = 1, fonts = {}) {
  const hex = (c) => {
    const h = (c || "#000000").replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const P = (x, y) => [ox + x * scale, oy + y * scale];
  for (const it of fig.items) {
    doc.setLineDashPattern(it.dash ? it.dash.map((d) => d * scale) : [], 0);
    switch (it.t) {
      case "line": {
        doc.setDrawColor(...hex(it.stroke)); doc.setLineWidth(it.w * scale);
        const [a, b] = P(it.x1, it.y1), [c, d] = P(it.x2, it.y2);
        doc.line(a, b, c, d);
        break;
      }
      case "rect": {
        doc.setDrawColor(...hex(it.stroke)); doc.setLineWidth(it.w0 * scale);
        const [a, b] = P(it.x, it.y);
        doc.rect(a, b, it.w * scale, it.h * scale, "S");
        break;
      }
      case "circle": {
        const [a, b] = P(it.cx, it.cy);
        if (it.fill) doc.setFillColor(...hex(it.fill));
        if (it.stroke) { doc.setDrawColor(...hex(it.stroke)); doc.setLineWidth(it.w * scale); }
        doc.circle(a, b, it.r * scale, it.fill && it.stroke ? "FD" : it.fill ? "F" : "S");
        break;
      }
      case "ring": {
        // tô vành khăn bằng nhiều đường tròn dày
        const [a, b] = P(it.cx, it.cy);
        doc.setDrawColor(...hex(it.fill));
        const wdt = (it.r1 - it.r2) * scale;
        doc.setLineWidth(wdt);
        doc.circle(a, b, (it.r1 + it.r2) / 2 * scale, "S");
        break;
      }
      case "poly": {
        doc.setDrawColor(...hex(it.stroke)); doc.setLineWidth(it.w * scale);
        const pts = it.pts.map(([x, y]) => P(x, y));
        const segs = [];
        for (let i = 1; i < pts.length; i++) segs.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
        doc.lines(segs, pts[0][0], pts[0][1], [1, 1], "S", false);
        break;
      }
      case "text": {
        const [a, b] = P(it.x, it.y);
        doc.setFont(it.b ? fonts.bold : fonts.normal, "normal");
        doc.setFontSize(it.size * scale);
        doc.setTextColor(...hex(it.color || "#1b2733"));
        const opt = { align: it.anchor === "middle" ? "center" : it.anchor === "end" ? "right" : "left" };
        if (it.rot) {
          // jsPDF: angle ngược chiều kim đồng hồ; căn giữa thủ công
          const wdt = doc.getTextWidth(it.s);
          const off = opt.align === "center" ? wdt / 2 : opt.align === "right" ? wdt : 0;
          doc.text(it.s, a, b + off, { angle: -it.rot });
        } else {
          doc.text(it.s, a, b, opt);
        }
        break;
      }
    }
  }
  doc.setLineDashPattern([], 0);
  doc.setTextColor(0, 0, 0);
}

// Same axes in the individual plots and the comparison plot.
// N on the horizontal axis (tension left, compression right), M or Q on the vertical axis.
export function interaction(series){
  const items=[],hover=[],w=170,h=104;
  const L=22,R=158,T=14,B=85;
  const loads=series.flatMap(s=>s.demands || []);
  const all=series.flatMap(s=>s.points).concat(loads);
  const shear=series[0].id.startsWith("Q");
  const val=p=>shear?p.capacity:p.M;
  const unit=shear?"kN":"kN·m",sym=shear?"Q":"M";
  const vs=niceStep(Math.max(1,...all.map(val))*1.04,5);
  const nv=Math.ceil(Math.max(1,...all.map(val))*1.04/vs);
  const low=Math.min(0,...all.map(p=>p.N)), high=Math.max(0,...all.map(p=>p.N));
  const ns=niceStep(Math.max(1,high-low)*1.04,7);
  const left=Math.floor(low/ns), nn=Math.ceil(high/ns)-left;
  const X=p=>L+(R-L)*(p.N/ns-left)/nn,Y=p=>B-(B-T)*val(p)/(nv*vs);
  const label=(x,y,s,anchor="middle",color="#263f55")=>items.push({t:"text",x,y,s,anchor,color,size:7});
  for(let i=0;i<=nn;i++){
    const x=L+(R-L)*i/nn, tick=i+left;
    items.push({t:"line",x1:x,x2:x,y1:T,y2:B,stroke:tick?"#d3dde4":"#344960",w:tick?.18:.4});
    label(x,90,fmt(tick*ns,Number(ns<1)));
  }
  for(let i=0;i<=nv;i++){
    const y=B-(B-T)*i/nv;
    items.push({t:"line",x1:L,x2:R,y1:y,y2:y,stroke:i?"#d3dde4":"#344960",w:i?.18:.4});
    label(L-2,y+1,fmt(i*vs,Number(vs<1)),"end");
  }
  label(L-2,T-4,sym+" ("+unit+")","end");
  label(R,97,"N (kN)","end");
  if(low<0)label(L,97,series[0].signLabel || "N < 0 kéo   /   N > 0 nén","start","#724321");
  const tags=[];
  const fN=v=>fmt(v,Math.abs(v)<10?2:1), fV=v=>fmt(v,Math.abs(v)<10?2:1);
  series.forEach(({id,label:name,color,points,demands=[]},i)=>{
    label(36+i*32,9,id,"middle",color);
    items.push({t:"poly",pts:points.map(p=>[X(p),Y(p)]),stroke:color,w:.65,
      dash:id==="Q-JIS"?[2.5,1.2]:undefined});
    for(const p of points)if(!p.closing&&Number.isFinite(val(p)))
      hover.push([+X(p).toFixed(2),+Y(p).toFixed(2),id+(name?" · "+name:""),"N = "+fN(p.N)+" kN · "+sym+" = "+fV(val(p))+" "+unit,color]);
    for(const demand of demands){
      const ink=series.length===1?"#b73028":color;
      const x=X(demand),y=Y(demand);
      items.push({t:"circle",cx:x,cy:y,r:1.25,fill:ink});
      hover.push([+x.toFixed(2),+y.toFixed(2),demand.code,"N = "+fN(demand.N)+" kN · "+sym+" = "+fV(val(demand))+" "+unit,ink,1]);
      const offsets=[-2,3,-6,7,-10,11];
      for(const dy of offsets){
        const tx=x+(x>140?-2:2),ty=y+dy;
        const center=tx+(x>140?-5:5);
        if(ty<T||ty>B+1||tags.some(t=>Math.abs(t.x-center)<11&&Math.abs(t.y-ty)<3.5))continue;
        if(Math.abs(dy)>4)items.push({t:"line",x1:x,x2:tx,y1:y,y2:ty-1,stroke:ink,w:.12});
        label(tx,ty,demand.code,x>140?"end":"start",ink);
        tags.push({x:center,y:ty});
        break;
      }
    }
  });
  return {items,w,h,hover};
}
