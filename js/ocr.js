// Đọc chữ trên bản vẽ PDF hoặc ảnh ngay trong trình duyệt, không gửi tệp đi đâu.
// - PDF có lớp chữ thật (xuất từ phần mềm với font TrueType): lấy chữ trực tiếp bằng pdf.js.
// - PDF scan hoặc PDF AutoCAD có chữ dạng nét (SHX): vẽ trang ra ảnh bằng pdf.js rồi nhận dạng
//   bằng Tesseract (tiếng Việt + tiếng Anh). Thư viện và dữ liệu ngôn ngữ nằm trong vendor/,
//   chỉ tải khi dùng chức năng này (khoảng 14 MB lần đầu, sau đó trình duyệt giữ trong bộ nhớ đệm).
import { tableRows, textSpecs, normalize } from "./drawing.js";

const PDFJS = new URL("../vendor/pdfjs-4.10.38/", import.meta.url).href;
const TESS = new URL("../vendor/tesseract-5.1.1/", import.meta.url).href;

// Độ phân giải vẽ trang để nhận dạng: 250 dpi đọc được bảng thông số chữ nhỏ trên bản vẽ A1,
// giới hạn cạnh dài để không vượt bộ nhớ của canvas.
const DPI = 250, MAX_SIDE = 7200;

let pdfjsPromise = null;
function loadPdfjs() {
  pdfjsPromise ??= import(PDFJS + "pdf.min.mjs").then((m) => {
    m.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
    return m;
  });
  return pdfjsPromise;
}

let tessPromise = null;
function loadTesseract() {
  tessPromise ??= new Promise((resolve, reject) => {
    if (window.Tesseract) return resolve(window.Tesseract);
    const s = document.createElement("script");
    s.src = TESS + "tesseract.min.js";
    s.onload = () => resolve(window.Tesseract);
    s.onerror = () => { tessPromise = null; reject(new Error("không tải được thư viện nhận dạng chữ")); };
    document.head.append(s);
  });
  return tessPromise;
}

/**
 * Làm sạch ảnh trước khi nhận dạng: đưa về đen trắng (ngưỡng 180) và xóa nét kẻ ngang, dọc dài
 * (đường lưới bảng, khung). Tesseract hay bỏ cả hàng số nằm trong ô bảng có viền; xóa viền thì
 * đọc được. lineMin: độ dài tối thiểu (px) của nét được coi là đường kẻ.
 */
export function cleanImage(img, lineMin) {
  const { width: W, height: H, data } = img;
  const dark = new Uint8Array(W * H);
  for (let i = 0, p = 0; i < dark.length; i++, p += 4)
    dark[i] = (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114) < 180 ? 1 : 0;
  const line = new Uint8Array(W * H);
  // Nét ngang.
  for (let y = 0; y < H; y++) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const d = x < W && dark[y * W + x];
      if (d && start < 0) start = x;
      else if (!d && start >= 0) { if (x - start >= lineMin) line.fill(1, y * W + start, y * W + x); start = -1; }
    }
  }
  // Nét dọc.
  for (let x = 0; x < W; x++) {
    let start = -1;
    for (let y = 0; y <= H; y++) {
      const d = y < H && dark[y * W + x];
      if (d && start < 0) start = y;
      else if (!d && start >= 0) { if (y - start >= lineMin) for (let k = start; k < y; k++) line[k * W + x] = 1; start = -1; }
    }
  }
  // Nới vùng đường kẻ 2 px để xóa cả mép răng cưa.
  const grow = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!line[y * W + x]) continue;
    for (let dy = -2; dy <= 2; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= H) continue;
      grow.fill(1, yy * W + Math.max(0, x - 2), yy * W + Math.min(W, x + 3));
    }
  }
  for (let i = 0, p = 0; i < dark.length; i++, p += 4) {
    const v = dark[i] && !grow[i] ? 0 : 255;
    data[p] = data[p + 1] = data[p + 2] = v; data[p + 3] = 255;
  }
  return img;
}

/** Danh sách trang từ chuỗi "1-3, 6"; trống thì lấy tất cả. */
export function pageList(spec, count) {
  const s = String(spec ?? "").trim();
  if (!s) return Array.from({ length: count }, (_, i) => i + 1);
  const out = new Set();
  for (const part of s.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error(`Không hiểu trang "${part}". Viết ví dụ 1-3, 6.`);
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let p = Math.min(a, b); p <= Math.max(a, b); p++) if (p >= 1 && p <= count) out.add(p);
  }
  if (!out.size) throw new Error(`Tài liệu có ${count} trang, không có trang nào khớp "${s}".`);
  return [...out].sort((x, y) => x - y);
}

// Chữ của lớp text PDF, gom theo dòng (cùng tọa độ y).
function textLayer(content) {
  const lines = new Map();
  for (const it of content.items) {
    if (!it.str?.trim()) continue;
    const y = Math.round(it.transform[5]);
    const line = lines.get(y) ?? [];
    line.push([it.transform[4], it.str]);
    lines.set(y, line);
  }
  return [...lines.entries()].sort((a, b) => b[0] - a[0])
    .map(([, l]) => l.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(" ")).join("\n");
}
// Lớp chữ dùng được khi có đủ chữ và số (PDF AutoCAD chữ SHX thường không có hoặc chỉ vài ký tự).
const usable = (text) => text.replace(/\s/g, "").length > 80 && /\d{3}/.test(text);

/**
 * Đọc chữ từng trang. onProgress({page, index, total, stage, progress}).
 * Trả về { pages: [{page, text, method}], count }.
 */
export async function readDocument(file, { pages: spec = "", onProgress = () => {}, signal } = {}) {
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  let worker = null;
  const stop = () => worker?.terminate();
  signal?.addEventListener("abort", stop, { once: true });
  const check = () => { if (signal?.aborted) throw new DOMException("Đã hủy", "AbortError"); };
  async function ocr(image, info) {
    if (!worker) {
      onProgress({ ...info, stage: "Tải bộ nhận dạng chữ", progress: 0 });
      const T = await loadTesseract();
      check();
      worker = await T.createWorker(["vie", "eng"], 1, {
        workerPath: TESS + "worker.min.js", corePath: TESS + "core/", langPath: TESS + "lang/",
        gzip: true, workerBlobURL: false,
        logger: (m) => { if (m.status === "recognizing text") onProgress({ ...info, stage: "Nhận dạng chữ", progress: m.progress }); },
      });
      // Chế độ chữ thưa: bản vẽ có chữ rải rác trong bảng, ghi chú, khung tên.
      await worker.setParameters({ tessedit_pageseg_mode: "11", preserve_interword_spaces: "1" });
    }
    check();
    const { data } = await worker.recognize(image, {}, { text: true, blocks: true });
    return data;
  }
  // Đọc lại một vùng của trang, phóng to k lần (chữ nhỏ trong bảng, dòng ghi chú bị sót số).
  // Cắt từ ảnh gốc (chưa làm đậm nét), phóng to rồi mới làm sạch.
  async function reread(canvas, [x0, y0, x1, y1], info, k, lineMin, psm = "11") {
    x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
    x1 = Math.min(canvas.width, Math.round(x1)); y1 = Math.min(canvas.height, Math.round(y1));
    if (x1 - x0 < 8 || y1 - y0 < 8) return "";
    const c = document.createElement("canvas");
    c.width = Math.round((x1 - x0) * k); c.height = Math.round((y1 - y0) * k);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingEnabled = k > 1;
    g.imageSmoothingQuality = "high";
    g.drawImage(canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
    g.putImageData(cleanImage(g.getImageData(0, 0, c.width, c.height), Math.round(lineMin * k)), 0, 0);
    if (psm !== "11") await worker.setParameters({ tessedit_pageseg_mode: psm });
    try { return (await ocr(c, info)).text; }
    finally {
      if (psm !== "11") await worker.setParameters({ tessedit_pageseg_mode: "11" });
      c.width = c.height = 0;
    }
  }
  // Bản vẽ: ảnh đã làm sạch; nếu chưa đọc được hàng số liệu của bảng thông số thì cắt dải ngay dưới
  // tiêu đề bảng ("KÍCH THƯỚC / DIMENSION") và đọc lại riêng dải đó (đọc cả trang hay sót hàng số).
  // dpi: độ phân giải đã vẽ trang; ảnh tải lên không rõ dpi thì ước theo cạnh dài.
  async function ocrCanvas(canvas, info, dpi) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    // Đường kẻ: nét thẳng dài từ 6 mm (60 px ở 250 dpi), dài hơn nét chữ của bản vẽ.
    const lineMin = dpi ? Math.max(20, Math.round(6 / 25.4 * dpi)) : Math.max(30, Math.round(Math.max(canvas.width, canvas.height) / 70));
    const orig = document.createElement("canvas");
    orig.width = canvas.width; orig.height = canvas.height;
    orig.getContext("2d").drawImage(canvas, 0, 0);
    ctx.putImageData(cleanImage(ctx.getImageData(0, 0, canvas.width, canvas.height), lineMin), 0, 0);
    try { return await readClean(canvas, orig, info, lineMin); }
    finally { orig.width = orig.height = 0; }
  }
  async function readClean(canvas, orig, info, lineMin) {
    const data = await ocr(canvas, info);
    let text = data.text;
    const W = canvas.width, H = canvas.height;
    const lines = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));
    // Bảng thông số: chưa có hàng nào đủ cả số lượng thép thì đọc lại dải dưới tiêu đề bảng.
    if (!tableRows(text).some((r) => r.N1)) {
      // Tiêu đề cột "KÍCH THƯỚC / DIMENSION" đứng riêng một dòng (không lấy câu ghi chú có chữ DIMENSIONS).
      const anchors = lines.filter((l) => /^\W*(KICH THUOC\W*(DIMENSIONS?)?|DIMENSIONS?)\W*$/.test(normalize(l.text).trim())).slice(0, 2);
      // Chữ thưa trước; còn sót ô (số đứng một mình như N1 = 6) thì đọc theo khối.
      read: for (const { bbox: b } of anchors) for (const psm of ["11", "6"]) {
        onProgress({ ...info, stage: "Đọc lại bảng thông số", progress: 0 });
        text += "\n" + await reread(orig, [b.x0 - 0.03 * W, b.y0 - 0.005 * H, b.x0 + 0.75 * W, b.y0 + 0.10 * H], info, 1.5, lineMin, psm);
        if (tableRows(text).some((r) => r.N1)) break read;
      }
    }
    // Ghi chú thép chủ ("18 thanh Ø7,1") bị sót số lượng: phóng to dòng đó và đọc lại.
    if (!tableRows(text).some((r) => r.N1) && textSpecs(text).N1 == null) {
      const steel = lines.filter((l) => /(THANH|BARS?|SOI)\s*[Ø@©]|[Ø@©]\s*\d/.test(normalize(l.text)) && !/DAI|SPIRAL/.test(normalize(l.text))).slice(0, 3);
      for (const { bbox: b } of steel) {
        const h = b.y1 - b.y0;
        onProgress({ ...info, stage: "Đọc lại ghi chú thép", progress: 0 });
        text += "\n" + await reread(orig, [b.x0 - 6 * h, b.y0 - 0.4 * h, b.x1 + 2 * h, b.y1 + 0.4 * h], info, 2, lineMin, "6");
        if (textSpecs(text).N1 != null) break;
      }
    }
    return text;
  }
  try {
    if (!isPdf) {
      const info = { page: 1, index: 0, total: 1 };
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * k); canvas.height = Math.round(bitmap.height * k);
      canvas.getContext("2d", { willReadFrequently: true }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const text = await ocrCanvas(canvas, info);
      canvas.width = canvas.height = 0;
      return { pages: [{ page: 1, text, method: "ocr" }], count: 1 };
    }
    const pdfjs = await loadPdfjs();
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const list = pageList(spec, doc.numPages);
    const out = [];
    for (const [index, n] of list.entries()) {
      check();
      const info = { page: n, index, total: list.length };
      onProgress({ ...info, stage: "Đọc trang", progress: 0 });
      const page = await doc.getPage(n);
      const layer = textLayer(await page.getTextContent());
      if (usable(layer)) { out.push({ page: n, text: layer, method: "text" }); continue; }
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(DPI / 72, MAX_SIDE / Math.max(base.width, base.height));
      const vp = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      page.cleanup();
      const text = await ocrCanvas(canvas, info, scale * 72);
      canvas.width = canvas.height = 0;
      out.push({ page: n, text, method: "ocr" });
    }
    return { pages: out, count: doc.numPages };
  } finally {
    signal?.removeEventListener("abort", stop);
    await worker?.terminate();
  }
}
