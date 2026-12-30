// Giao diện đọc bản vẽ: chọn tệp → đọc chữ (js/ocr.js) → nhận thông số cọc (js/drawing.js) →
// bảng thống kê các loại cọc cho người dùng kiểm tra, sửa → nhập một cọc vào tính toán hoặc
// xuất thuyết minh nhiều loại cọc (js/multi-report.js).
import { extractPiles, fillDefaults, pileInputs, pileLabel, SOURCES, PC_SIZES } from "./drawing.js";
import { DIAMETERS } from "./data.js";

const COLS = [
  { k: "kind", label: "Chủng loại", type: "select", options: ["PC", "PHC", "PRC"] },
  { k: "cls", label: "Loại", type: "select", options: ["A", "AB", "B", "C"] },
  { k: "Do", label: "D<sub>o</sub>", type: "select", options: DIAMETERS },
  { k: "t", label: "t", step: "any" },
  { k: "Dp", label: "D<sub>p</sub>", step: "any" },
  { k: "N1", label: "N<sub>1</sub>", step: "1" },
  { k: "dpc", label: "Ø<sub>pc</sub>", step: "any", list: "dwg-pc" },
  { k: "fcu", label: "σ<sub>cu</sub>", step: "any" },
  { k: "fpu", label: "σ<sub>pu</sub>", step: "any" },
  { k: "fpy", label: "σ<sub>py</sub>", step: "any" },
];
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * ctx: { apply(inputs, label), compute(inputs) → r (có r.errors), pdf(blocks, name, foot), toast(msg), info() }
 */
export function initDrawingReader(ctx) {
  const $ = (s) => document.querySelector(s);
  const file = $("#dwg-file"), pages = $("#dwg-pages"), read = $("#dwg-read");
  const dlg = $("#dwg-dialog"), prog = $("#dwg-progress"), bar = prog.querySelector("progress"), status = prog.querySelector("span");
  const out = $("#dwg-result"), foot = $("#dwg-foot");
  let items = [], raw = [], source = "", busy = null;

  file.addEventListener("change", () => {
    read.disabled = !file.files.length;
    pages.placeholder = file.files[0] && !/\.pdf$/i.test(file.files[0].name) ? "Ảnh: một trang" : "Tất cả · VD 1-3, 6";
  });
  read.addEventListener("click", start);
  $("#dwg-open").addEventListener("click", () => { if (items.length || raw.length) { showResult(); dlg.showModal(); } });
  $("#dwg-cancel").addEventListener("click", () => busy?.abort());
  $("#dwg-close").addEventListener("click", () => { busy?.abort(); dlg.close(); });
  dlg.addEventListener("cancel", () => busy?.abort());

  async function start() {
    const f = file.files[0];
    if (!f) return;
    busy = new AbortController();
    source = f.name;
    out.innerHTML = ""; foot.hidden = true; prog.hidden = false; $("#dwg-cancel").hidden = false;
    bar.value = 0; status.textContent = "Chuẩn bị…";
    dlg.showModal();
    read.disabled = true;
    const t0 = Date.now();
    try {
      const { readDocument } = await import("./ocr.js");
      const res = await readDocument(f, {
        pages: pages.value, signal: busy.signal,
        onProgress: ({ page, index, total, stage, progress }) => {
          bar.value = (index + (progress || 0)) / total;
          status.textContent = `${stage} · trang ${page} (${index + 1}/${total})`;
        },
      });
      raw = res.pages;
      items = extractPiles(raw).map((p) => ({ ...fillDefaults(p), include: true })).map((p) => ({ ...p, label: pileLabel(p.values) }));
      const how = raw.some((p) => p.method === "ocr") ? "nhận dạng chữ" : "lớp chữ của PDF";
      status.textContent = `Đã đọc ${raw.length}/${res.count} trang bằng ${how} trong ${Math.round((Date.now() - t0) / 1000)} giây.`;
      bar.value = 1;
      $("#dwg-open").hidden = false;
      showResult();
    } catch (e) {
      if (e.name === "AbortError" || busy.signal.aborted) status.textContent = "Đã hủy đọc bản vẽ.";
      else { console.error(e); status.textContent = "Không đọc được tệp: " + e.message; }
    } finally {
      busy = null;
      read.disabled = !file.files.length;
      $("#dwg-cancel").hidden = true;
    }
  }

  function showResult() {
    foot.hidden = false;
    const n = items.length;
    const head = `<p>${n ? `Tìm thấy <b>${n}</b> loại cọc trong <i>${esc(source)}</i>. Kiểm tra và sửa thông số trước khi dùng.` :
      `Không tìm thấy thông số cọc trong <i>${esc(source)}</i>. Kiểm tra trang đã chọn và chất lượng bản scan, xem chữ nhận dạng ở dưới, hoặc thêm cọc và nhập tay.`}
      Ô <span class="dflt-key">tô vàng</span> lấy mặc định theo chuẩn vì bản vẽ không thể hiện; rê chuột lên ô để xem nguồn.</p>`;
    const rows = items.map((it, i) => `<tr data-i="${i}">
      <td><input type="checkbox" data-f="include" ${it.include ? "checked" : ""} title="Đưa vào thuyết minh"></td>
      <td><input type="text" data-f="label" value="${esc(it.label)}" size="11"></td>
      ${COLS.map((c) => {
        const v = it.values[c.k], s = it.src[c.k];
        const cls = s && s !== "drawing" && s !== "edited" ? "dflt" : "";
        const title = esc(SOURCES[s] ?? "");
        const input = c.type === "select"
          ? `<select data-f="${c.k}">${c.options.map((o) => `<option ${String(o) === String(v) ? "selected" : ""}>${o}</option>`).join("")}</select>`
          : `<input type="number" data-f="${c.k}" step="${c.step}" min="0" value="${v ?? ""}" ${c.list ? `list="${c.list}"` : ""}>`;
        return `<td class="${cls}" title="${title}">${input}</td>`;
      }).join("")}
      <td class="pg">${it.pages?.length ? it.pages.join(", ") : "—"}</td>
      <td class="act"><button type="button" class="btn small" data-act="use">Nhập</button>
        <button type="button" class="btn ghost small" data-act="del" title="Bỏ cọc này">×</button></td>
    </tr>`).join("");
    out.innerHTML = head + `<div class="dwg-scroll"><table class="dwg-table">
      <thead><tr><th></th><th>Ký hiệu</th>${COLS.map((c) => `<th>${c.label}</th>`).join("")}<th>Trang</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <datalist id="dwg-pc">${PC_SIZES.map((d) => `<option value="${d}">`).join("")}</datalist>
      <p class="hint">Đơn vị mm và MPa. Mặc định: t và D<sub>p</sub> theo cấu tạo dùng nhiều nhất của đường kính đó trong danh mục cọc của dự án bản vẽ cọc; thép PC theo bảng cấu tạo TCVN 7888 của loại cọc; σ<sub>cu</sub> 80 MPa (PHC) hoặc 60 MPa (PC); thép PC JIS G 3137 loại D. Cọc PRC: thép thường chưa đọc từ bản vẽ, nhập tay sau khi bấm Nhập.</p>
      ${raw.length ? `<details class="dwg-raw"><summary>Xem chữ nhận dạng (${raw.length} trang)</summary>${raw.map((p) => `<h4>Trang ${p.page} · ${p.method === "ocr" ? "nhận dạng chữ" : "lớp chữ PDF"}</h4><pre>${esc(p.text)}</pre>`).join("")}</details>` : ""}`;
  }

  out.addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-i]"), f = e.target.dataset.f;
    if (!tr || !f) return;
    const it = items[+tr.dataset.i];
    if (f === "include") { it.include = e.target.checked; return; }
    if (f === "label") { it.label = e.target.value.trim() || pileLabel(it.values); return; }
    const raw = e.target.value.trim();
    it.values[f] = ["kind", "cls"].includes(f) ? raw : raw === "" ? null : Number(raw);
    it.src[f] = "edited";
    e.target.closest("td").classList.remove("dflt");
    e.target.closest("td").title = SOURCES.edited;
  });
  out.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const i = +b.closest("tr").dataset.i;
    if (b.dataset.act === "del") { items.splice(i, 1); showResult(); return; }
    const it = items[i];
    const missing = ["Do", "t", "Dp", "N1", "dpc", "fcu", "fpu", "fpy"].filter((k) => !(it.values[k] > 0));
    if (missing.length) { ctx.toast("Nhập đủ " + missing.join(", ") + " trước khi dùng cọc này."); return; }
    ctx.apply(pileInputs(it.values), it.label);
    dlg.close();
    ctx.toast(`Đã nhập ${it.label} vào tab TCVN 7888 · JIS.`);
  });
  $("#dwg-add").addEventListener("click", () => {
    const base = fillDefaults({ values: { Do: 400 }, src: { Do: "edited" }, pages: [] });
    items.push({ ...base, include: true, label: pileLabel(base.values) });
    showResult();
  });
  $("#dwg-pdf").addEventListener("click", async () => {
    const list = items.filter((it) => it.include);
    if (!list.length) { ctx.toast("Chọn ít nhất một cọc để xuất thuyết minh."); return; }
    const btn = $("#dwg-pdf");
    btn.disabled = true; btn.textContent = "Đang tính và tạo PDF…";
    try {
      const done = [];
      for (const it of list) {
        const r = ctx.compute(pileInputs(it.values));
        if (r.errors?.length) throw new Error(`${it.label}: ${r.errors.join(" ")}`);
        done.push({ ...it, r });
      }
      const { buildMultiReport } = await import("./multi-report.js");
      const lang = document.querySelector("#lang").value;
      const blocks = buildMultiReport(done, ctx.info(), lang, source);
      const name = `SCT-coc-${done.length}-loai-${source.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").slice(0, 40)}`;
      await ctx.pdf(blocks, name, lang === "en" ? `${done.length} pile types` : `${done.length} loại cọc`);
    } catch (e) {
      console.error(e);
      alert("Không tạo được thuyết minh: " + e.message);
    } finally {
      btn.disabled = false; btn.textContent = "Xuất thuyết minh các cọc đã chọn (PDF)";
    }
  });
  return { get items() { return items; } };
}
