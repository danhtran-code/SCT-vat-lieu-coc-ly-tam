// Giao diện: đọc form → calculate() → hiện kết quả, xem trước báo cáo, xuất PDF/Excel.
import { calculate, DEFAULTS, ecAIJ } from "./calc.js";
import { DIAMETERS, DP, SECTION, lookup } from "./data.js";
import { fmt, richToHtml } from "./fmt.js";
import { buildReport, texts } from "./report.js";
import { reportToHtml } from "./render-html.js";
import { sectionFigure, mnFigure, figureToSvg } from "./figures.js";

const STORE = "sct-coc-ly-tam.v1";
const OPTIONAL = new Set(["t", "Dp", "N1", "dpc", "Ec"]);
const INFO_DEFAULTS = { company: "Công ty CP Đầu tư Phan Vũ", project: "", pile: "", author: "", checker: "", date: "" };

const $ = (s) => document.querySelector(s);
const form = $("#form");
const base = new URL(".", document.baseURI).href;
let last = null;

// ------------------------------------------------------------------ khởi tạo
const doSel = form.elements.Do;
doSel.innerHTML = DIAMETERS.map((d) => `<option value="${d}">${d}</option>`).join("");

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function setForm(state) {
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.dataset.info !== undefined) el.value = state.info?.[el.name] ?? "";
    else if (el.name in DEFAULTS) {
      const v = state.inp?.[el.name];
      el.value = v === null || v === undefined ? "" : v;
    }
  }
}

function readForm() {
  const inp = {}, info = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.dataset.info !== undefined) { info[el.name] = el.value.trim(); continue; }
    if (!(el.name in DEFAULTS)) continue;
    if (el.name === "cls") { inp.cls = el.value; continue; }
    const raw = el.value.trim();
    if (raw === "") inp[el.name] = OPTIONAL.has(el.name) ? null : DEFAULTS[el.name];
    else inp[el.name] = Number(raw);
  }
  return { inp, info };
}

function defaults() {
  return { inp: { ...DEFAULTS }, info: { ...INFO_DEFAULTS, date: today() } };
}

function loadState() {
  let st = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved) st = { inp: { ...st.inp, ...saved.inp }, info: { ...st.info, ...saved.info } };
  } catch { /* bỏ qua */ }
  // liên kết chia sẻ: #k=v&...
  if (location.hash.length > 1) {
    const q = new URLSearchParams(location.hash.slice(1));
    for (const [k, v] of q) {
      if (k in DEFAULTS) st.inp[k] = k === "cls" ? v : v === "" ? null : Number(v);
      else if (k in INFO_DEFAULTS) st.info[k] = v;
    }
  }
  return st;
}

function shareLink() {
  const { inp, info } = readForm();
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(inp)) {
    if (v === DEFAULTS[k]) continue;
    q.set(k, v === null ? "" : String(v));
  }
  for (const [k, v] of Object.entries(info)) if (v && k !== "date") q.set(k, v);
  return `${location.origin}${location.pathname}#${q.toString()}`;
}

// ------------------------------------------------------------------ placeholder theo bảng tra
function updatePlaceholders(inp) {
  const cls = inp.cls, Do = inp.Do;
  const sec = SECTION[cls];
  const ph = {
    t: lookup(sec.t, null, Do), Dp: lookup(DP, null, Do),
    N1: lookup(sec.n, null, Do), dpc: lookup(sec.d, null, Do),
  };
  for (const [k, v] of Object.entries(ph)) form.elements[k].placeholder = v === null ? "N/A – cần nhập" : `${v} (bảng tra)`;
  form.elements.Ec.placeholder = `${Math.round(ecAIJ(Number(inp.fcu) || DEFAULTS.fcu))} (AIJ)`;
  for (const k of Object.keys(DEFAULTS)) {
    if (OPTIONAL.has(k) || k === "cls" || k === "Do") continue;
    const el = form.elements[k];
    if (el) el.placeholder = String(DEFAULTS[k]);
  }
}

// ------------------------------------------------------------------ hiển thị
const badge = (c, okTxt = "Đạt", badTxt = "Không đạt") =>
  c ? `<span class="badge ${c.ok ? "ok" : "bad"}">${c.ok ? okTxt : badTxt}</span>` : "";

function render() {
  const { inp, info } = readForm();
  localStorage.setItem(STORE, JSON.stringify({ inp, info }));
  updatePlaceholders(inp);
  const r = calculate(inp);
  last = { r, info };

  const err = $("#errors");
  if (r.errors.length) {
    err.hidden = false;
    err.innerHTML = r.errors.map((e) => `<div>⚠ ${e}</div>`).join("");
    for (const id of ["#kpis", "#fig-sec", "#fig-mn", "#detail", "#report"]) $(id).innerHTML = "";
    setExportEnabled(false);
    return;
  }
  err.hidden = true;
  setExportEnabled(true);

  const ch = r.checks;
  const card = (sym, label, v, unit, extra = "") =>
    `<div class="kpi"><div class="k-sym">${richToHtml(sym)}</div><div class="k-val">${fmt(v, 1)}<small> ${unit}</small></div><div class="k-lab">${label}</div>${extra}</div>`;
  $("#kpis").innerHTML = [
    card("R_{as}", "Nén dọc trục ngắn hạn", r.Ras, "kN"),
    card("R_{al}", "Nén dọc trục dài hạn", r.Ral, "kN"),
    card("P_{max}", "Tải thi công lớn nhất", r.Pmax, "kN"),
    card("T_{s}", "Kéo dọc trục", r.Ts, "kN"),
    card("Q_{s}", "Chịu cắt", r.Qs, "kN", ch.Qs ? `<div class="k-chk">Q<sub>tc</sub> = ${fmt(r.std.Q, 1)} · ${badge(ch.Qs)}</div>` : ""),
    card("M_{cr}", "Moment kháng uốn nứt", r.Mcr, "kNm", ch.Mcr ? `<div class="k-chk">M<sub>cr,tc</sub> = ${fmt(r.std.Mcr, 1)} · ${badge(ch.Mcr)}</div>` : ""),
    card("M_{u}", "Moment kháng uốn cực hạn", r.Mu, "kNm", `<div class="k-chk">M<sub>u</sub>/M<sub>cr</sub> = ${fmt(ch.Mu.ratio, 2)} ≥ ${r.std.ratio} · ${badge(ch.Mu)}</div>`),
    card("σ_{ce}", "Ứng suất hữu hiệu bê tông", r.sce, "MPa", `<div class="k-chk">quy định ${r.std.sce} MPa · ${badge(ch.sce)}</div>`),
  ].join("");

  $("#fig-sec").innerHTML = figureToSvg(sectionFigure(r));
  $("#fig-mn").innerHTML = figureToSvg(mnFigure(r));

  const lang = $("#lang").value;
  const blocks = buildReport(r, info, lang);
  const detail = blocks[blocks.length - 1];
  const transport = ["M1", "M2", "M3"].map((k) => ch[k]);
  const warn = transport.some((c) => !c.ok)
    ? `<p class="warn">Lưu ý cẩu lắp/vận chuyển: ${["M1", "M2", "M3"].filter((k) => !ch[k].ok).map((k) => `${k} (K = ${fmt(ch[k].ratio, 2)} &lt; ${r.SF})`).join(", ")} — xem mục 5 của báo cáo.</p>`
    : "";
  $("#detail").innerHTML = `<h3 class="sec">Bảng tính chi tiết</h3>${warn}${reportToHtml([detail])}`;
  $("#report").innerHTML = reportToHtml(blocks);
}

function setExportEnabled(on) {
  for (const id of ["#btn-pdf", "#btn-xlsx"]) $(id).disabled = !on;
}

function toast(msg, ms = 2500) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, ms);
}

function fileBase(r, lang = "vi") {
  const tStr = r.src.t === "user" ? `-t${r.t}` : "";
  return `SCT-coc-ly-tam-${r.cls}-D${r.Do}${tStr}${lang === "en" ? "-EN" : ""}`;
}

function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ------------------------------------------------------------------ sự kiện
let timer = 0;
form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 120); });
form.addEventListener("change", render);
$("#lang").addEventListener("change", render);

document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === b));
  $("#tab-res").hidden = b.dataset.tab !== "res";
  $("#tab-rep").hidden = b.dataset.tab !== "rep";
}));

$("#btn-reset").addEventListener("click", () => {
  if (!confirm("Đặt lại toàn bộ số liệu về giá trị mặc định?")) return;
  history.replaceState(null, "", location.pathname);
  setForm(defaults());
  render();
});

$("#btn-link").addEventListener("click", async () => {
  const url = shareLink();
  try { await navigator.clipboard.writeText(url); toast("Đã sao chép liên kết chứa số liệu đang nhập."); }
  catch { prompt("Sao chép liên kết:", url); }
});

$("#btn-pdf").addEventListener("click", async () => {
  if (!last || last.r.errors.length) return;
  const btn = $("#btn-pdf");
  btn.disabled = true; btn.textContent = "Đang tạo PDF…";
  try {
    const { reportToPdf } = await import("./render-pdf.js");
    const lang = $("#lang").value;
    const L = texts(lang);
    const blocks = buildReport(last.r, last.info, lang);
    const head = [last.info.company, last.info.project].filter(Boolean).join(" · ") || L.title1;
    const foot = last.info.pile || `${lang === "en" ? "Class" : "Cọc loại"} ${last.r.cls} – D${last.r.Do}`;
    const doc = await reportToPdf(blocks, { base, header: head, footerLeft: foot, lang });
    doc.save(`${fileBase(last.r, lang)}.pdf`);
  } catch (e) {
    console.error(e);
    alert("Không tạo được PDF: " + e.message);
  } finally {
    btn.disabled = false; btn.textContent = "Xuất PDF";
  }
});

$("#btn-xlsx").addEventListener("click", async () => {
  if (!last || last.r.errors.length) return;
  const btn = $("#btn-xlsx");
  btn.disabled = true; btn.textContent = "Đang tạo Excel…";
  try {
    if (!window.ExcelJS) throw new Error("thư viện ExcelJS chưa tải xong, thử lại sau giây lát");
    const { exportXlsx } = await import("./export-xlsx.js");
    const blob = await exportXlsx(last.r, last.info, $("#lang").value);
    download(blob, `${fileBase(last.r, $("#lang").value)}.xlsx`);
  } catch (e) {
    console.error(e);
    alert("Không tạo được Excel: " + e.message);
  } finally {
    btn.disabled = false; btn.textContent = "Xuất Excel";
  }
});

setForm(loadState());
render();
