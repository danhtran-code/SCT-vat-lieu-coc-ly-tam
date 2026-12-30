import {setupLoads,loadDefaults,loadRows} from "./loads.js";
import {example1100} from "./example5574.js";
// Giao diện: đọc form → calculate() → hiện kết quả, xem trước báo cáo, xuất PDF/Excel.
import { calculate, DEFAULTS as R5_DEFAULTS, ecAIJ, epsCuAuto, migrateR5, STATE_REV } from "./calc.js";
import { DIAMETERS, DP, SECTION, lookup } from "./data.js";
import { fmt, richToHtml } from "./fmt.js";
import { buildReport, r5Tension, detailTable } from "./report.js";
import { reportToHtml } from "./render-html.js";
import { sectionFigure, mnFigure, figureToSvg } from "./figures.js";

import { calculate5574, VN_DEFAULTS } from "./vn.js";
import { shearSection } from "./checks5574.js";
import { report5574 } from "./view5574.js";

import { concrete, pcSteel, jis, cylinder, migrateMaterials } from "./materials.js";
import { jppFor, jppId, jppLabel, jppEntry, jppInputs, jppSame } from "./jpp.js";
import { initDrawingReader } from "./drawing-ui.js";

const DEFAULTS = { ...R5_DEFAULTS, ...VN_DEFAULTS, kind:"PHC", mixType:"std", jisType:"D" };
const TEXT_KEYS = new Set(["kind","cls","pcGrade","mixType","jisType","jpp","qjBasis","shearMethod","shearSec"]);
const STORE = "sct-coc-ly-tam.v1";
const OPTIONAL = new Set(["t", "Dp", "N1", "dpc", "Ec", "eps_cu", "sce_in"]);
const INFO_DEFAULTS = { company: "Công ty CP Đầu tư Phan Vũ", project: "", pile: "", author: "", checker: "", date: "" };

const $ = (s) => document.querySelector(s);
const form = $("#form");
const base = new URL(".", document.baseURI).href;

// GitHub Pages cho trình duyệt giữ index.html tới 10 phút. Nếu máy chủ đã có bản mới
// (version.json do tools/stamp.mjs tạo) thì tải lại trang một lần để lấy bản đó.
(async () => {
  const mine = document.querySelector('meta[name="app-version"]')?.content;
  if (!mine || location.protocol === "file:") return;
  try {
    const res = await fetch(`${base}version.json?t=${Date.now()}`, { cache: "no-store" });
    const { v } = await res.json();
    const key = `sct-reloaded-${v}`;
    if (v && v !== mine && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      location.reload();
    }
  } catch { /* ngoại tuyến hoặc không có version.json: dùng bản hiện có */ }
})();
let last = null;
let method = "r5";

// ------------------------------------------------------------------ khởi tạo
const doSel = form.elements.Do;
doSel.innerHTML = DIAMETERS.map((d) => `<option value="${d}">${d}</option>`).join("");

const fields = form.elements;
for (const {B} of concrete) fields.B.add(new Option("B" + B, B));
for (const [key, row] of Object.entries(pcSteel)) {
  const label = row.family === "jis" ? "JIS G 3137 · D 1275/1420"
    : (row.family === "wire" ? "Dây " : "Thanh ") + row.grade + " · " + row.code;
  fields.pcGrade.add(new Option(label,key));
}
fields.pcGrade.add(new Option("Nhập theo hồ sơ","custom"));

// ------------------------------------------------------------------ cọc chuẩn
// Chủng loại PC/PHC: cấu tạo theo bảng thông số cọc điển hình TCVN 7888 theo loại A–C,
// hoặc chọn một cọc JP-PHC/ST. PRC: theo catalog JP-CPRC (TCVN 7888 không có PRC).
// Đổi chủng loại, đường kính, loại cọc hay cọc chuẩn thì điền lại các ô theo cọc chuẩn.
const MAT_KEYS = ["mixType", "Ec", "kbt", "kt", "eps_cu", "sce_in", "jisType"];

function setFields(values) {
  for (const [k, v] of Object.entries(values)) if (fields[k]) fields[k].value = v ?? "";
}

function fillJpp(keep = fields.jpp.value) {
  const D = Number(doSel.value), kind = fields.kind.value;
  const s = kind === "PRC" ? "CPRC" : "PHC";
  const list = kind === "PC" ? [] : jppFor(D).filter((e) => e.s === s);
  const first = kind === "PRC"
    ? (list.length ? "Nhập theo hồ sơ" : "Nhập theo hồ sơ (catalog JP-CPRC không có D" + D + ")")
    : "TCVN 7888 · theo loại cọc A – C";
  fields.jpp.innerHTML = `<option value="">${first}</option>` + (list.length
    ? `<optgroup label="${kind === "PRC" ? "JP-CPRC (Japan Pile)" : "JP-PHC/ST · JIS A 5373 (Japan Pile)"} · D${D}">${list.map((e) => `<option value="${jppId(e)}">${jppLabel(e)}</option>`).join("")}</optgroup>`
    : "");
  fields.jpp.value = list.some((e) => jppId(e) === keep) ? keep : "";
  lastJpp = fields.jpp.value;
  syncPileUI();
}

function syncPileUI() {
  const kind = fields.kind.value, e = jppEntry(fields.jpp.value);
  $("#jpp-box").hidden = kind === "PC";
  $("#cls-box").hidden = !!e;
  $("#prc-box").hidden = kind !== "PRC";
  $("#std-hint").innerHTML = e
    ? `Cọc chuẩn ${jppLabel(e)}: cấu tạo, vật liệu và σ<sub>ce</sub> điền theo catalog Japan Pile. Vẫn sửa được từng ô.`
    : kind === "PRC"
    ? "TCVN 7888 không quy định cọc PRC. Cấu tạo thép PC lấy theo bảng TCVN 7888 của loại cọc đã chọn, thép thường nhập theo hồ sơ."
    : "Các ô dưới tự điền theo bảng cấu tạo tham khảo (thực tế sản xuất) khi đổi chủng loại, đường kính hoặc loại cọc. Chiều dày t ở một số cỡ lớn hơn Bảng 1 TCVN 7888 (chú thích Bảng 1 cho phép tăng t). Vẫn sửa được từng ô.";
}

/** Cấu tạo thép PC theo bảng TCVN 7888 (loại cọc, đường kính); ô trống nếu bảng không có. */
function fillTable() {
  const D = Number(doSel.value), sec = SECTION[fields.cls.value] || {};
  setFields({ t: lookup(sec.t || [], null, D), Dp: lookup(DP, null, D), N1: lookup(sec.n || [], null, D), dpc: lookup(sec.d || [], null, D) });
}

let lastJpp = "";
function applyStandard(which) {
  const kind = fields.kind.value, D = Number(doSel.value);
  const prev = jppEntry(lastJpp);
  let next = fields.jpp.value;
  if (which !== "jpp") {
    const series = { PHC: "PHC", PRC: "CPRC" }[kind];
    const same = prev?.s === series ? jppSame(prev, D) : null;
    next = same ? jppId(same) : "";
    if (!same && kind === "PRC" && which !== "cls") {
      const list = jppFor(D).filter((e) => e.s === "CPRC");
      const pick = list.find((e) => e.fc === 85) ?? list[0];
      if (pick) next = jppId(pick);
    }
  }
  fillJpp(next);
  const e = jppEntry(fields.jpp.value);
  if (e) setFields(jppInputs(e));
  else {
    if (prev || which === "kind") setFields(Object.fromEntries(MAT_KEYS.map((k) => [k, DEFAULTS[k]])));
    fillTable();
    if (kind === "PRC" && (prev?.s === "CPRC" || !(Number(fields.ns.value) > 0)))
      setFields({ ns: fields.N1.value, ds: 16, Ds: "", grade: 400 });
  }
  lastJpp = fields.jpp.value;
  syncPileUI();
  syncR5();
}
fields.kind.addEventListener("change", () => applyStandard("kind"));
doSel.addEventListener("change", () => applyStandard("Do"));
fields.cls.addEventListener("change", () => applyStandard("cls"));
fields.jpp.addEventListener("change", () => applyStandard("jpp"));

function syncR5() {
  const mix = fields.mixType.value, grade = fields.jisType.value;
  const props = { fcu: mix === "std" ? cylinder[fields.kind.value === "PC" ? "PC" : "PHC"] : undefined, ...jis[grade] };
  for (const key of ["fcu","fpy","fpu"]) {
    fields[key].readOnly = props[key] !== undefined;
    if (fields[key].readOnly) fields[key].value = props[key];
  }
  $("#jis-ref").textContent = grade === "C" ? "Mẫu JP S 611-01 yêu cầu loại D hoặc tương đương. Kiểm tra lại điều kiện sử dụng loại C." : "";
}

function showMaterials(r) {
  const m = r.materials, steel = m?.steel;
  fields.Rb.value = m ? fmt(m.Rb,3) : "";
  $("#rbt").value = m ? fmt(m.mix.Rbt) : "";
  $("#mix-ref").textContent = m ? `Bảng 6 · Rb,n = ${m.mix.Rbn} MPa, Rbt,n = ${m.mix.Rbtn} MPa. Bảng 7 · Rb = ${m.mix.Rb} MPa × ${r.p.gammaB}.` : "";
  $("#rs-used").value = m ? fmt(m.Rs) : "";
  $("#es-used").value = m ? fmt(m.Es,0) : "";
  $("#rs-used").parentElement.hidden = fields.pcGrade.value === "custom";
  $("#es-used").parentElement.hidden = ["custom","jisD"].includes(fields.pcGrade.value);
  $("#rs-edit").hidden = fields.pcGrade.value !== "custom";
  $("#es-edit").hidden = !["custom","jisD"].includes(fields.pcGrade.value);
  const ref = $("#pc-ref");
  ref.classList.toggle("material-alert", steel?.family === "jis");
  ref.textContent = !steel ? "Kiểm tra Rs và Es theo hồ sơ vật liệu."
    : steel.family === "jis" ? "JIS G 3137, diện tích Bảng 5, cường độ Bảng 4 · Giả thiết dùng 1275 MPa làm Rs,n theo (14). Rs = 1275/1,15. Thép này ngoài Bảng 13. Cần xác nhận việc áp dụng và Es theo hồ sơ."
    : `Bảng 12 · Rs,n = ${steel.Rsn} MPa, Ø ${steel.diameters} mm. Rs theo Bảng 13, Es theo 6.2.3.3.`;
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const loadEditor=setupLoads($("#load-groups"),render);
$("#jump-loads").onclick=()=>{
  if (matchMedia("(max-width: 900px)").matches) $("#load-intro").scrollIntoView({block:"start"});
  else form.scrollTop=$("#load-intro").getBoundingClientRect().top-form.getBoundingClientRect().top+form.scrollTop-12;
  $("#load-groups input").focus({preventScroll:true});
};
$("#clear-loads").onclick=()=>{
  loadEditor.write({});
  render();
};

function setForm(state) {
  try { loadEditor.write(state.inp); }
  catch {
    loadEditor.write({});
    toast("Tổ hợp lưu trước đó không hợp lệ. Kiểm tra và nhập lại tải.",8000);
  }
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.dataset.info !== undefined) el.value = state.info?.[el.name] ?? "";
    else if (el.name in DEFAULTS) {
      const v = state.inp?.[el.name];
      el.value = v === null || v === undefined ? "" : v;
    }
  }
  if (!["PC", "PHC", "PRC"].includes(fields.kind.value)) fields.kind.value = "PHC";
  if (!["std", "custom"].includes(fields.mixType.value)) fields.mixType.value = "std";
  fillJpp(state.inp?.jpp ?? "");
  if (!fields.jpp.value && ["t", "Dp", "N1", "dpc"].every((k) => fields[k].value === "")) fillTable();
}

$("#sample-prc").addEventListener("click",()=>{
  const sample={...VN_DEFAULTS,...example1100,kind:"PRC"};
  for(const [key,value] of Object.entries(sample)) {
    if(form.elements[key])form.elements[key].value=value??"";
  }
  fillJpp("");
  loadEditor.write({});
  render();
});

function readForm() {
  syncR5();
  const inp = {}, info = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.dataset.info !== undefined) { info[el.name] = el.value.trim(); continue; }
    if (!(el.name in DEFAULTS)) continue;
    if (TEXT_KEYS.has(el.name)) { inp[el.name] = el.value; continue; }
    const raw = el.value.trim();
    if (raw === "") inp[el.name] = (OPTIONAL.has(el.name) || el.name in VN_DEFAULTS || ["fcu","fpu","fpy"].includes(el.name)) ? null : DEFAULTS[el.name];
    else inp[el.name] = Number(raw);
  }
  inp.loads=loadEditor.read();
  return { inp, info, method };
}

function defaults() {
  return { inp: { ...DEFAULTS }, info: { ...INFO_DEFAULTS, date: today() } };
}

function loadState() {
  let st = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    // The old 1000/80 demonstration was stored even if nobody edited the loads.
    if(saved?.inp && !saved.inp.loads && saved.inp.NEd===1000 && saved.inp.MEd===80 &&
       Object.keys(loadDefaults).slice(2).every(k=>!saved.inp[k])) Object.assign(saved.inp,loadDefaults);
    if (saved) method = saved.method === "5574" ? "5574" : "r5";
    if (saved) st = { inp: { ...st.inp, ...migrateR5(migrateMaterials(saved.inp || {}), saved.rev) }, info: { ...st.info, ...saved.info } };
  } catch { /* bỏ qua */ }
  // liên kết chia sẻ: #k=v&...
  if (location.hash.length > 1) {
    const q = new URLSearchParams(location.hash.slice(1));
    method = q.get("method") === "5574" ? "5574" : "r5";
    if (q.has("cls")) st = defaults();
    const incoming = {};
    for (const [k, v] of q) {
      if(k==="loads") {
        try { incoming.loads=loadRows({loads:JSON.parse(v)}); }
        catch { toast("Không đọc được tổ hợp trong liên kết. Hãy kiểm tra lại nội lực.",8000); incoming.loads=loadRows({}); }
      }
      else if (Object.hasOwn(DEFAULTS,k)) incoming[k] = TEXT_KEYS.has(k) ? v : v === "" ? null : Number(v);
      else if (Object.hasOwn(INFO_DEFAULTS,k)) st.info[k] = v;
    }
    Object.assign(st.inp, migrateR5(migrateMaterials(incoming), Number(q.get("rev")) || 1));
  }
  return st;
}

function shareLink() {
  const { inp, info } = readForm();
  const q = new URLSearchParams({method, rev: String(STATE_REV)});
  for (const [k, v] of Object.entries(inp)) {
    q.set(k, k==="loads" ? JSON.stringify(v) : v === null ? "" : String(v));
  }
  for (const [k, v] of Object.entries(info)) q.set(k, v);
  return `${location.origin}${location.pathname}#${q.toString()}`;
}

// ------------------------------------------------------------------ placeholder theo bảng tra
function updatePlaceholders(inp) {
  const cls = inp.cls, Do = inp.Do;
  const sec = SECTION[cls] || {};
  const ph = {
    t: lookup(sec.t || [], null, Do), Dp: lookup(DP, null, Do),
    N1: lookup(sec.n || [], null, Do), dpc: lookup(sec.d || [], null, Do),
  };
  for (const [k, v] of Object.entries(ph)) form.elements[k].placeholder = v === null ? "N/A – cần nhập" : `${v} (bảng tra)`;
  form.elements.Ec.placeholder = `${Math.round(ecAIJ(Number(inp.fcu) || DEFAULTS.fcu))} (AIJ)`;
  form.elements.eps_cu.placeholder = `${epsCuAuto(Number(inp.fcu) || DEFAULTS.fcu)} (COPITA)`;
  for (const k of Object.keys(DEFAULTS)) {
    if (OPTIONAL.has(k) || k in VN_DEFAULTS || ["fcu","fpu","fpy"].includes(k) || k === "cls" || k === "Do") continue;
    const el = form.elements[k];
    if (el) el.placeholder = String(DEFAULTS[k]);
  }
}

// ------------------------------------------------------------------ hiển thị
const badge = (c, okTxt = "Đạt", badTxt = "Không đạt") =>
  c ? `<span class="badge ${c.ok ? "ok" : "bad"}">${c.ok ? okTxt : badTxt}</span>` : "";

function render() {
  const { inp, info } = readForm();
  try {
    loadRows(inp);
    localStorage.setItem(STORE, JSON.stringify({ inp, info, method, rev: STATE_REV }));
  } catch { /* preserve last valid loads, or storage unavailable */ }
  updatePlaceholders(inp);
  const vn = method === "5574";
  const lang = $("#lang").value;
  // Thép thường chỉ tính khi chủng loại là PRC (ô nhập dùng chung hai tab).
  const r = vn ? calculate5574({ ...inp, ns: inp.kind === "PRC" ? inp.ns : 0 }) : calculate(inp);
  if (vn && r.Do > 0 && r.t > 0) {
    const q = shearSection(r.Do, r.t, inp.shearSec, r.Dp);
    fields.bw.placeholder = q.mode === "2t" ? `${fmt(q.b, 0)} (2t)` : `${fmt(q.b, 0)} (JP: 0,8·be)`;
    fields.hwork.placeholder = q.mode === "2t" ? `${fmt(q.h, 0)} (D/2 + Dp/π)` : `${fmt(q.h, 0)} (JP: 7/8·d)`;
    const fc = Number.isFinite(inp.fcu) && inp.fcu > 0 ? inp.fcu : 80;
    fields.fcQ.placeholder = inp.qjBasis === "jp" ? `${fmt(Math.min(fc, 85), 0)} (σcu ≤ 85)` : `${fmt(r.p?.Rb, 1)} (Rb)`;
  }
  fields.sp.readOnly=inp.jack!=null;
  fields.rcLoss.readOnly=inp.jack!=null;
  $("#effective").textContent=vn&&inp.jack!=null?
    "Dùng σsp tính từ hao tổn = "+fmt(r.pre?.sp)+" MPa. Bỏ qua giá trị thủ công.":"";
  if(vn) showMaterials(r);
  else if (!(inp.fpu >= inp.fpy && inp.fpy > 0))
    r.errors.push("Nhập giới hạn bền và giới hạn chảy dương, với σpu ≥ σpy.");
  else if (inp.jisType !== "custom" && !r.errors.length && !pcSteel.jisD.accepts(r.dpc))
    r.errors.push("Đường kính không thuộc Bảng 2 JIS G 3137. Kiểm tra Ø hoặc chọn nhập thép theo hồ sơ.");
  if (vn && [...form.elements].some(el => el.validity?.badInput && !el.closest("[hidden]"))) {
    r.errors.push("Kiểm tra định dạng các ô số.");
  }
  last = null;
  $("#vn-scope").hidden = !vn;
  $("#jump-loads").hidden = !vn;
  $("#load-output").hidden = r.errors.length>0;
  $("#kpis").hidden = false;
  $(".figs").hidden = false;
  $("#btn-csv").hidden = r.errors.length > 0;
  $("#btn-csv").textContent=vn?"Tải các đường M–N và N–Q (.csv)":"Tải đường M–N (.csv)";

  const err = $("#errors");
  if (r.errors.length) {
    err.hidden = false;
    err.textContent = r.errors.join(" ");
    for (const id of ["#kpis", "#fig-sec", "#fig-mn", "#detail", "#report"]) $(id).innerHTML = "";
    setExportEnabled(false);
    return;
  }
  err.hidden = true;
  setExportEnabled(true);

  const view = vn ? report5574(r, info, lang) : null;
  const blocks = vn ? view.blocks : buildReport(r, info, lang);
  last = { r, info, lang, view, blocks, name:fileBase(r, lang) + (vn ? "-TCVN5574" : "") };
  $("#report").innerHTML = reportToHtml(blocks);
  const ch = r.checks;
  const card = (sym, label, v, unit, extra = "") =>
    `<div class="kpi"><div class="k-sym">${richToHtml(sym)}</div><div class="k-val">${fmt(v, 1)}<small> ${unit}</small></div><div class="k-lab">${label}</div>${extra}</div>`;
  if (vn) {
    $("#kpis").hidden = r.designOnly;
    $(".figs").hidden = r.designOnly;
    const missing = "";
    $("#load-output").innerHTML = r.designOnly
      ? '<p class="design-mode">Chế độ biểu đồ · Chưa có tổ hợp khác 0. Không kiểm tra tải.'+missing+'</p>'
      : reportToHtml(view.summary.tables);
    $("#kpis").innerHTML = [
      card("N_{u,t}", "Chịu kéo đúng tâm (52)", r.extra.Nut, "kN"),
      card("N_{crc}", "Kéo hình thành nứt (165)", r.extra.Ncrc, "kN"),
      card("N_{min}", "Kéo đều · mô hình 9.2.4", r.min, "kN"),
      card("N_{0}", "TTGH I · Nén ngắn hạn", r.max, "kN"),
      card("M_{0}", "TTGH I · Uốn ngắn hạn", r.mn.points.find(pt=>pt.N===0).M, "kN·m"),
      card("M_{u,L}", "Uốn thuần dài hạn", r.longPoints.find(pt=>pt.N===0).M, "kN·m"),
      card("M_{crc}", "Hình thành nứt tại N = 0", r.extra.cr?.find(pt=>pt.N===0)?.M, "kN·m"),
    ].join("");
    if(r.designOnly) {
      $("#detail").innerHTML=reportToHtml(view.detail);
      return;
    }
    $("#fig-sec").innerHTML = figureToSvg(view.sec);
    $("#fig-mn").innerHTML = figureToSvg(view.graph);
    $("#detail").innerHTML = '<h3 class="sec">Bảng tính chi tiết · TCVN 5574:2018</h3>' + reportToHtml(view.detail.filter(b=>!view.summary.tables.includes(b)));
    return;
  }
  const jpp = r.std.src === "jpp";
  const tension=r5Tension(r,lang);
  $("#load-output").innerHTML=reportToHtml(tension);
  $("#kpis").innerHTML = [
    card("R_{as}", "Nén dọc trục ngắn hạn", r.Ras, "kN"),
    card("R_{al}", "Nén dọc trục dài hạn", r.Ral, "kN"),
    card("P_{max}", "Tải thi công lớn nhất", r.Pmax, "kN"),
    card("T_{s}", "Lực kéo mất nén trước", r.Ts, "kN"),
    card("N_{0}", "Nén đều · đường M–N", r.mn.Nmax, "kN"),
    card("N_{min}", "Kéo đều · đường M–N", r.mn.Nmin, "kN"),
    card("Q_{s}", "Chịu cắt", r.Qs, "kN", ch.Qs ? `<div class="k-chk">Q<sub>${jpp ? "u,JPP" : "tc"}</sub> = ${fmt(r.std.Q, 1)} · ${badge(ch.Qs)}</div>` : ""),
    card("M_{cr}", "Moment kháng uốn nứt", r.Mcr, "kNm", ch.Mcr ? `<div class="k-chk">M<sub>${jpp ? "c,JPP" : "cr,tc"}</sub> = ${fmt(r.std.Mcr, 1)} · ${badge(ch.Mcr)}</div>` : ""),
    card("M_{u}", "Moment kháng uốn cực hạn", r.Mu, "kNm", !ch.Mu ? "" : jpp ? `<div class="k-chk">M<sub>u,JPP</sub> = ${fmt(r.std.Mu, 1)} · tỷ số ${fmt(ch.Mu.ratio, 2)} · ${badge(ch.Mu)}</div>` : `<div class="k-chk">M<sub>u</sub>/M<sub>cr${ch.Mu.ref === "table" ? ",tc" : ""}</sub> = ${fmt(ch.Mu.ratio, 2)} ≥ ${r.std.ratio} · ${badge(ch.Mu)}</div>`),
    card("M_{al}", "Moment cho phép dài hạn (N = 0)", r.allow.long.M0, "kNm"),
    card("M_{as}", "Moment cho phép ngắn hạn (N = 0)", r.allow.short.M0, "kNm"),
    card("σ_{ce}", "Ứng suất hữu hiệu bê tông", r.sce, "MPa", ch.sce ? `<div class="k-chk">${jpp ? "catalog JPP" : "quy định"} ${fmt(r.std.sce, 1)} MPa${r.sceUser ? " · nhập theo hồ sơ" : ""} · ${ch.sce.ok && ch.sce.high ? `<span class="badge hi">+${fmt(ch.sce.ratio * 100, 1)}% &gt; 5%</span>` : badge(ch.sce)}</div>` : r.sceUser ? '<div class="k-chk">nhập theo hồ sơ</div>' : ""),
  ].join("");

  $("#fig-sec").innerHTML = figureToSvg(sectionFigure(r));
  $("#fig-mn").innerHTML = figureToSvg(mnFigure(r,lang));

  const detail = detailTable(r, lang);
  const transport = ["M1", "M2", "M3"].map((k) => ch[k]);
  const warn = (transport.some((c) => !c.ok)
    ? `<p class="warn">Lưu ý cẩu lắp/vận chuyển: ${["M1", "M2", "M3"].filter((k) => !ch[k].ok).map((k) => `${k} (K = ${fmt(ch[k].ratio, 2)} &lt; ${r.SF})`).join(", ")} — xem mục 3.5 của báo cáo.</p>`
    : "") +
    (ch.sce?.high ? `<p class="warn">σ<sub>ce</sub> = ${fmt(r.sce, 2)} MPa cao hơn giá trị cấp tải ${fmt(r.std.sce, 0)} MPa là ${fmt(ch.sce.ratio * 100, 1)}%, vượt sai số ±5% của TCVN 7888:2014 mục 6.5. Về khả năng chịu lực, kết quả thiên về an toàn nên không đánh Không đạt. Về dung sai sản phẩm theo mục 6.5, cọc không đạt cấp tải danh nghĩa: kiểm tra lại cấp tải hoặc cấu tạo thép, và kiểm tra ứng suất nén bê tông khi truyền lực.</p>` : "") +
    (r.cover < r.coverMin ? `<p class="warn">Lớp bê tông bảo vệ thép ứng lực trước ${fmt(r.cover, 1)} mm &lt; ${r.coverMin} mm theo TCVN 7888:2014 mục 6.3.3 (min của (Do − Dp)/2 và (Dp − Di)/2, trừ Ø/2).</p>` : "");
  $("#detail").innerHTML = `<h3 class="sec">Bảng tính chi tiết</h3>${warn}${reportToHtml([detail])}`;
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
  if (r.std?.src === "jpp") return `SCT-coc-ly-tam-JP-${r.p.jpp}${lang === "en" ? "-EN" : ""}`;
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
const methods = [...document.querySelectorAll(".method")];
function activate(next) {
  method = next;
  const vn = method === "5574";
  for (const button of methods) {
    const selected = button.dataset.method === method;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected) $("#workspace").setAttribute("aria-labelledby", button.id);
  }
  $("#vn-inputs").hidden = !vn;
  $("#prc-vn").hidden = !vn;
  $("#prc-r5").hidden = vn;
  $("#r5-inputs").hidden = vn;
  form.scrollTop = 0;
  render();
}
for (const button of methods) {
  button.onclick = () => activate(button.dataset.method);
  button.onkeydown = e => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      const other = methods.find(x => x !== button);
      other.focus();
      other.click();
    }
  };
}
form.addEventListener("submit", e => e.preventDefault());

let timer = 0;
form.addEventListener("input", () => {
  clearTimeout(timer);
  last = null;
  setExportEnabled(false);
  $("#btn-csv").hidden = true;
  timer = setTimeout(render, 120);
});
form.addEventListener("change", () => { clearTimeout(timer); render(); });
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
  if (method==="5574" && !last) { toast("Kiểm tra dữ liệu trước khi chia sẻ."); return; }
  const url = shareLink();
  try { await navigator.clipboard.writeText(url); toast("Đã sao chép liên kết chứa số liệu đang nhập."); }
  catch { prompt("Sao chép liên kết:", url); }
});

$("#btn-csv").addEventListener("click", () => {
  if (!last) return;
  const series=last.view?.series ?? [{id:"TCVN7888-JIS",points:last.r.mn.points},
    {id:"allow-long",points:last.r.allow.long.points},{id:"allow-short",points:last.r.allow.short.points}];
  const lines=series.flatMap(s=>s.points.map(p=>
    [s.id,p.N,p.M,p.capacity,p.top,p.bottom].join(",")));
  const csv = ["case,N_kN,M_kNm,Q_kN,eps_top,eps_bottom", ...lines].join("\n");
  download(new Blob([csv], {type:"text/csv"}), last.name + ".csv");
});

$("#btn-pdf").addEventListener("click", async () => {
  if (!last) return;
  const snapshot = last;
  const btn = $("#btn-pdf");
  btn.disabled = true; btn.textContent = "Đang tạo PDF…";
  try {
    const { reportToPdf } = await import("./render-pdf.js");
    const { lang, blocks, info, r, name } = snapshot;
    const head = [info.company, info.project].filter(Boolean).join(" · ") || blocks[0].lines[0];
    const foot = info.pile || (snapshot.view && r.As ? "PRC D"+r.Do : "") || (r.std?.src === "jpp" ? `${r.cls} – D${r.Do}` : `${r.kind ?? ""} ${lang === "en" ? "class" : "loại"} ${r.cls} – D${r.Do}`.trim());
    const doc = await reportToPdf(blocks, { base, header: head, footerLeft: foot, lang, standard: snapshot.view ? "TCVN 5574:2018" : "TCVN 7888:2014" });
    doc.save(name + ".pdf");
  } catch (e) {
    console.error(e);
    alert("Không tạo được PDF: " + e.message);
  } finally {
    btn.disabled = !last; btn.textContent = "Xuất PDF";
  }
});

$("#btn-xlsx").addEventListener("click", async () => {
  if (!last) return;
  const snapshot = last;
  const btn = $("#btn-xlsx");
  btn.disabled = true; btn.textContent = "Đang tạo Excel…";
  try {
    if (!window.ExcelJS) throw new Error("thư viện ExcelJS chưa tải xong, thử lại sau giây lát");
    const { exportXlsx, export5574 } = await import("./export-xlsx.js");
    const { r, info, view, lang, name } = snapshot;
    const blob = view ? await export5574(r, view, lang) : await exportXlsx(r, info, lang);
    download(blob, name + ".xlsx");
  } catch (e) {
    console.error(e);
    alert("Không tạo được Excel: " + e.message);
  } finally {
    btn.disabled = !last; btn.textContent = "Xuất Excel";
  }
});

// Rê chuột lên biểu đồ: hiện giá trị của điểm gần nhất (dữ liệu data-hover do figureToSvg ghi).
const tip = document.createElement("div");
tip.className = "chart-tip";
tip.hidden = true;
document.body.append(tip);
let activeSvg = null;
function hideTip(svg) {
  tip.hidden = true;
  svg?.querySelector(".hv-dot")?.setAttribute("cx", -10);
}
document.addEventListener("pointermove", (ev) => {
  const svg = ev.target.closest?.("svg[data-hover]");
  if (svg !== activeSvg) { if (activeSvg) hideTip(activeSvg); activeSvg = svg; }
  if (!svg) return;
  const data = svg._hover ??= JSON.parse(svg.dataset.hover);
  const m = svg.getScreenCTM();
  if (!m) return;
  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  let best = null, dist = Infinity;
  for (const h of data) {
    // Ưu tiên điểm nội lực khi gần như trùng với điểm trên đường.
    const d = Math.hypot(h[0] - p.x, h[1] - p.y) - (h[5] ? 1 : 0);
    if (d < dist) { dist = d; best = h; }
  }
  if (!best || dist > 6) return hideTip(svg);
  const dot = svg.querySelector(".hv-dot");
  dot.setAttribute("cx", best[0]); dot.setAttribute("cy", best[1]); dot.setAttribute("stroke", best[4]);
  tip.innerHTML = `<b style="color:${best[4]}">${best[2]}</b><br>${best[3]}`;
  tip.hidden = false;
  const x = ev.clientX + 14, y = ev.clientY + 14;
  tip.style.left = Math.min(x, innerWidth - tip.offsetWidth - 8) + "px";
  tip.style.top = (y + tip.offsetHeight > innerHeight ? ev.clientY - tip.offsetHeight - 10 : y) + "px";
});

setForm(loadState());
activate(method);

// Đọc bản vẽ: nhập một cọc vào tab TCVN 7888 hoặc tính nhiều cọc cho thuyết minh chung.
const MAT_RESET = () => Object.fromEntries(MAT_KEYS.map((k) => [k, DEFAULTS[k]]));
const prcDefaults = (q) => q.kind === "PRC" && !(Number(q.ns) > 0) ? { ns: q.N1, ds: 16, Ds: null, grade: 400 } : {};
initDrawingReader({
  apply(inputs, label) {
    if (method !== "r5") activate("r5");
    setFields(MAT_RESET());
    setFields(inputs);
    fillJpp("");
    lastJpp = "";
    setFields(prcDefaults({ ...inputs, ns: fields.ns.value }));
    fields.pile.value = label;
    syncPileUI();
    syncR5();
    render();
  },
  compute(inputs) {
    const { inp } = readForm();
    const q = { ...inp, ...MAT_RESET(), ...inputs, r5N: 0, r5M: 0 };
    Object.assign(q, prcDefaults(q));
    const r = calculate(q);
    if (!(q.fpu >= q.fpy && q.fpy > 0)) r.errors.push("Nhập giới hạn bền và giới hạn chảy dương, với σpu ≥ σpy.");
    else if (q.jisType !== "custom" && !r.errors.length && !pcSteel.jisD.accepts(r.dpc))
      r.errors.push("Đường kính không thuộc Bảng 2 JIS G 3137.");
    return r;
  },
  async pdf(blocks, name, foot) {
    const { reportToPdf } = await import("./render-pdf.js");
    const { info } = readForm();
    const head = [info.company, info.project].filter(Boolean).join(" · ") || blocks[0].lines[0];
    const doc = await reportToPdf(blocks, { base, header: head, footerLeft: foot, lang: $("#lang").value, standard: "TCVN 7888:2014" });
    doc.save(name + ".pdf");
  },
  toast,
  info: () => readForm().info,
});
