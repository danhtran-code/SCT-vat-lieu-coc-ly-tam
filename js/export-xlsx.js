import {figureToSvg} from "./figures.js";
// Xuất file Excel (ExcelJS): bảng tính có công thức như sheet "Bang tinh" của file gốc,
// bảng tổng hợp kết quả và bảng đường cong M-N.
import { GROUPS, COEFS, STD_ROWS, getVal, unitText } from "./rows.js";
import { texts, r5Tension } from "./report.js";
import { plain } from "./fmt.js";

const numFmt = (dec) => (dec === "e" ? "0.000E+00" : dec === null || dec === undefined ? "@" : dec === 0 ? "0" : `0.${"0".repeat(dec)}`);
const thin = { style: "thin", color: { argb: "FF9AA5B1" } };
const border = { top: thin, left: thin, bottom: thin, right: thin };
const RED = "FFC00000";
const BLUE = "FF143C6E";

export async function exportXlsx(r, info, lang = "vi") {
  const L = texts(lang);
  const vi = lang !== "en";
  const wb = new window.ExcelJS.Workbook();
  wb.creator = info.author || "";
  wb.created = new Date();

  const sum = wb.addWorksheet(vi ? "Tong hop" : "Summary", { pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const ws = wb.addWorksheet(vi ? "Bang tinh" : "Calculation", { pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  const mn = wb.addWorksheet("M-N");
  const WS = `'${ws.name}'`;

  // ---------------------------------------------------------------- Bảng tính
  ws.columns = [{ width: 6 }, { width: 52 }, { width: 11 }, { width: 9 }, { width: 14 }, { width: 11 }, { width: 22 }];
  ws.mergeCells("A1:G1"); ws.mergeCells("A2:G2");
  ws.getCell("A1").value = L.title1;
  ws.getCell("A2").value = L.title2;
  for (const a of ["A1", "A2"]) {
    ws.getCell(a).font = { bold: true, size: 13, color: { argb: BLUE } };
    ws.getCell(a).alignment = { horizontal: "center" };
  }
  ws.getCell("A3").value = vi
    ? "Ô chữ đỏ là dữ liệu nhập — sửa trực tiếp, các ô còn lại tự tính lại. Riêng Mu lấy từ sheet M-N (tính bằng chương trình), không tự cập nhật khi đổi dữ liệu."
    : "Red cells are inputs — edit them and the other cells recalculate. Mu is taken from sheet M-N (computed by the web app) and does not update automatically.";
  ws.mergeCells("A3:G3");
  ws.getCell("A3").font = { italic: true, size: 9, color: { argb: "FF5A6470" } };
  ws.getCell("A3").alignment = { wrapText: true };
  ws.getRow(3).height = 26;

  const head = vi ? ["TT", "Thông số", "Ký hiệu", "Đơn vị", "Giá trị", "Tỷ số", "Kiểm tra"] : ["No.", "Parameters", "Symbol", "Unit", "Value", "Ratio", "Check"];
  const hr = ws.getRow(5);
  hr.values = head;
  hr.eachCell((c) => { c.font = { bold: true }; c.alignment = { horizontal: "center", vertical: "middle" }; c.border = border; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE4EBF3" } }; });

  // lượt 1: định vị ô
  const layout = [];
  const addr = {};
  let row = 6;
  const sections = [
    ...GROUPS.map((g) => ({ title: g[lang], rows: g.rows })),
    { title: L.coefs, rows: COEFS.map((c) => ({ ...c, sym: "", coef: true })) },
    { title: r.std.src === "jpp" ? (vi ? "Giá trị tham chiếu catalog JPP: " : "JPP catalogue reference: ") + r.std.label : L.stds, rows: STD_ROWS.map((s) => ({ ...s, std: true })) },
  ];
  for (const s of sections) {
    layout.push({ row: row++, group: s.title });
    for (const rw of s.rows) { addr[rw.key] = `E${row}`; layout.push({ row: row++, rw }); }
  }
  const MN_FIRST = 5;
  const muRow = MN_FIRST + r.mn.points.findIndex(pt=>pt.N===0); // điểm N = 0 trên sheet M-N
  const sub = (tpl) => tpl.replace(/\{([\w.]+)\}/g, (_, k) => {
    if (!addr[k]) throw new Error(`Excel: không tìm thấy ô cho {${k}}`);
    return addr[k];
  });

  // công thức đặc biệt
  const special = {
    ...(r.sceUser ? { sce: null, spe: "{sce}*{Acr}/{Ap}" } : {}),
    Ec: r.EcAuto ? "33500*0.95*(25/24)^2*({fcu}/60)^(1/3)" : null,
    Mu: `'M-N'!D${muRow}`,
  };
  const INPUTS = new Set(["kind", "cls", "Do", "t", "Dp", "N1", "dpc", "fcu", "Ec", "eps_s", "psi", "fpu", "fpy", "Ep", "k", "L", "layers", "ns", "ds", "Dr", "fry", "Er"]);

  const jpp = r.std.src === "jpp";
  // [tỷ số, điều kiện đạt (F# = ô tỷ số), chữ khi không đạt, định dạng]
  const NOK = vi ? "Không thỏa TCVN" : "Not satisfied";
  const NOK2 = vi ? "Không đảm bảo" : "Not satisfied";
  const checkF = {
    sce: ["({sce}-{std.sce})/{std.sce}", "F#>=-0.05", vi ? "Không thỏa" : "Not satisfied", "0.0%"], // > +5 %: cảnh báo trên web
    Mcr: ["{Mcr}/{std.Mcr}", jpp ? "F#>=0.95" : "F#>=1", NOK, "0.00"],
    Mu: [jpp ? "{Mu}/{std.Mu}" : r.checks.Mu?.ref === "table" ? "{Mu}/{std.Mcr}" : "{Mu}/{Mcr}", jpp ? "F#>=0.95" : "F#>={std.ratio}", NOK, "0.00"],
    Qs: ["{Qs}/{std.Q}", jpp ? "F#>=0.95" : "F#>=1", NOK, "0.00"],
    M1: ["{Mcr}/{M1}", "F#>{SF}", vi ? "Không đảm bảo – không cẩu móc C 2 đầu" : NOK2, "0.00"],
    M2: ["{Mcr}/{M2}", "F#>{SF}", NOK2, "0.00"],
    M3: ["{Mcr}/{M3}", "F#>{SF}", NOK2, "0.00"],
  };

  // lượt 2: ghi ô
  const checkTxt = {};
  let no = 0;
  for (const it of layout) {
    const xr = ws.getRow(it.row);
    if (it.group) {
      ws.mergeCells(`B${it.row}:G${it.row}`);
      xr.getCell(2).value = it.group;
      for (let c = 1; c <= 7; c++) {
        const cell = xr.getCell(c);
        cell.font = { bold: true };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F5F8" } };
        cell.border = border;
      }
      continue;
    }
    const rw = it.rw;
    const v = rw.coef ? Number(r.p[rw.key]) : getVal(r, rw.key);
    if (!rw.coef && !rw.std) xr.getCell(1).value = ++no;
    xr.getCell(2).value = rw[lang];
    xr.getCell(3).value = plain(rw.sym || "");
    xr.getCell(4).value = unitText(rw.unit, lang);
    const c = xr.getCell(5);
    const tpl = special[rw.key] !== undefined ? special[rw.key] : rw.xl;
    const result = v === null || v === undefined || (typeof v === "number" && !Number.isFinite(v)) ? null : v;
    if (tpl) c.value = { formula: sub(tpl), result: result ?? undefined };
    else c.value = result;
    c.numFmt = numFmt(rw.dec);
    const isInput = INPUTS.has(rw.key) || rw.coef || rw.std || (r.sceUser && rw.key === "sce");
    c.font = isInput ? { bold: true, color: { argb: RED } } : { bold: ["Mcr", "Mu", "Ral", "Ras", "Pmax", "Ts", "Qs"].includes(rw.key) };
    if (rw.chk && checkF[rw.chk] && r.checks[rw.chk]) {
      const [fr, cond, nok, nf] = checkF[rw.chk];
      xr.getCell(6).value = { formula: sub(fr), result: r.checks[rw.chk].ratio };
      xr.getCell(6).numFmt = nf;
      checkTxt[rw.chk] = r.checks[rw.chk].ok ? "OK" : nok;
      const fg = `IF(${sub(cond).replace(/F#/g, `F${it.row}`)},"OK","${nok}")`;
      xr.getCell(7).value = { formula: fg, result: checkTxt[rw.chk] };
    }
    for (let k = 1; k <= 7; k++) {
      const cell = xr.getCell(k);
      cell.border = border;
      cell.alignment = { vertical: "middle", horizontal: k === 2 || k === 7 ? "left" : k === 5 || k === 6 ? "right" : "center", wrapText: k === 2 || k === 7 };
    }
  }
  ws.views = [{ state: "frozen", ySplit: 5 }];

  // ---------------------------------------------------------------- M-N
  mn.columns = [{ width: 8 }, { width: 16 }, { width: 18 }, { width: 16 }, { width: 16 }, { width: 3 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }];
  mn.mergeCells("A1:E1");
  mn.getCell("A1").value = L.figMN.replace(/^[^.]*\.\s*/, "");
  mn.getCell("A1").font = { bold: true, size: 12, color: { argb: BLUE } };
  mn.mergeCells("A2:E3");
  mn.getCell("A2").value = vi
    ? `Mcr(N) = Mcr + N·Ze/Ae (JIS A 5373 E.1), chỉ trong đoạn nằm dưới đường cực hạn. JIS A 5373 / COPITA: bê tông song tuyến tới σcu, εcu = ${r.ecu}; thép PC ba đoạn σpy → σpu tại 0.015, εpu = ${r.p.eps_pu}; ứng suất trước bằng dời gốc; 40 thanh quy đổi trên vòng Dp; γm thép = ${r.p.gms}. x là độ sâu trục trung hòa. N âm là kéo. Nmin = −Ap·σpu/γm${r.prc ? ` − Ar·σry. PRC theo JP S-601-05: ${r.ns} thép thường Ø${r.ds} trên vòng ${r.Dr} mm, đàn – dẻo σry = ${r.fry} MPa` : ""}.`
    : `Mcr(N) = Mcr + N·Ze/Ae (JIS A 5373 E.1), only where it lies below the ultimate curve. JIS A 5373 / COPITA: bilinear concrete to σcu, εcu = ${r.ecu}; trilinear PC-bar σpy to σpu at 0.015, εpu = ${r.p.eps_pu}; prestress by origin shift; 40 equivalent bars on Dp; steel γm = ${r.p.gms}. x is the neutral-axis depth. Negative N denotes tension. Nmin = −Ap·σpu/γm${r.prc ? ` − Ar·σry. PRC per JP S-601-05: ${r.ns} deformed bars Ø${r.ds} on ${r.Dr} mm ring, elastic–plastic σry = ${r.fry} MPa` : ""}.`;
  mn.getCell("A2").alignment = { wrapText: true, vertical: "top" };
  mn.getCell("A2").font = { size: 9, italic: true };
  const mh = mn.getRow(4);
  mh.values = [...L.mnHead.map(plain), vi ? "Mcr(N) (kNm)" : "Mcr(N) (kNm)"];
  mh.eachCell((c) => { c.font = { bold: true }; c.alignment = { horizontal: "center", wrapText: true }; c.border = border; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE4EBF3" } }; });
  mh.height = 30;
  // Đường M–N cho phép dài hạn, ngắn hạn (JP S-601-05), mỗi đường có điểm N riêng.
  ["long", "short"].forEach((k, j) => {
    const c0 = 7 + 2 * j, a = r.allow[k];
    const lab = vi ? (k === "long" ? "dài hạn" : "ngắn hạn") : (k === "long" ? "long term" : "short term");
    mn.getCell(4, c0).value = `N ${lab} (kN)`;
    mn.getCell(4, c0 + 1).value = `${k === "long" ? "Mal" : "Mas"} (kNm)`;
    for (const c of [c0, c0 + 1]) { const x = mn.getCell(4, c); x.font = { bold: true }; x.alignment = { horizontal: "center", wrapText: true }; x.border = border; x.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F2E6" } }; }
    a.points.forEach((pt, i) => {
      const n = mn.getCell(MN_FIRST + i, c0), m = mn.getCell(MN_FIRST + i, c0 + 1);
      n.value = pt.N; m.value = pt.M; n.numFmt = "0.0"; m.numFmt = "0.00"; n.border = border; m.border = border;
    });
  });
  const cr = r.mn.crack;
  r.mn.points.forEach((pt, i) => {
    const xr = mn.getRow(MN_FIRST + i);
    const mcrN = cr && pt.N >= cr.start.N && pt.N <= cr.end.N ? r.Mcr + cr.slope * pt.N : null;
    xr.values = [i + 1, pt.N, pt.x, pt.M, mcrN];
    xr.getCell(2).numFmt = "0.0"; xr.getCell(3).numFmt = "0.0"; xr.getCell(4).numFmt = "0.00"; xr.getCell(5).numFmt = "0.00";
    for (let k = 1; k <= 5; k++) {
      const cell = xr.getCell(k);
      cell.border = border;
      if (pt.N === 0) { cell.font = { bold: true }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF6D6" } }; }
    }
  });

  const tension=r5Tension(r,lang);
  const end=MN_FIRST+r.mn.points.length;
  mn.mergeCells(end,1,end,5);
  mn.getCell(end,1).value=tension[0].s;
  mn.getCell(end,1).alignment={wrapText:true};
  mn.getRow(end).height=65;
  if(r.mn.demand){
    const d=r.mn.demand;
    const tb=tension.find(b=>b.t==="table");
    mn.addRow(tb.head);
    const cells=tb.rows[0].cells;
    mn.addRow([d.N,d.M,d.limit,cells[3],cells[4],d.Mal,cells[6],d.Mas,cells[8]]);
    mn.getColumn(5).width=22;
  }

  if (typeof document!=="undefined") {
    const image=wb.addImage({base64:await chartPNG(tension.at(-1).fig),extension:"png"});
    mn.addImage(image,{tl:{col:0,row:end+3},ext:{width:540,height:330}});
  }
  // ---------------------------------------------------------------- Tổng hợp
  sum.columns = [{ width: 6 }, { width: 44 }, { width: 10 }, { width: 8 }, { width: 13 }, { width: 18 }];
  sum.mergeCells("A1:F1"); sum.mergeCells("A2:F2");
  sum.getCell("A1").value = L.title1;
  sum.getCell("A2").value = L.title2;
  for (const a of ["A1", "A2"]) { sum.getCell(a).font = { bold: true, size: 13, color: { argb: BLUE } }; sum.getCell(a).alignment = { horizontal: "center" }; }
  let sr = 4;
  for (const k of ["company", "project", "pile", "author", "checker", "date"]) {
    if (!info[k]) continue;
    sum.getCell(`A${sr}`).value = L.info[k];
    sum.mergeCells(`A${sr}:B${sr}`);
    sum.getCell(`A${sr}`).font = { bold: true };
    sum.getCell(`C${sr}`).value = info[k];
    sum.mergeCells(`C${sr}:F${sr}`);
    sr++;
  }
  sr++;
  const sh = sum.getRow(sr);
  sh.values = L.resHead.map(plain);
  sh.eachCell((c) => { c.font = { bold: true }; c.alignment = { horizontal: "center" }; c.border = border; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE4EBF3" } }; });
  sr++;
  const items = [["Ras", "Ras", "kN"], ["Ral", "Ral", "kN"], ["Pmax", "Pmax", "kN"], ["Ts", "Ts", "kN"], ["Qs", "Qs", "kN", "Qs"], ["Mcr", "Mcr", "kNm", "Mcr"], ["Mu", "Mu", "kNm", "Mu"]];
  const rowOf = (key) => addr[key].slice(1);
  items.forEach(([key, sym, unit, chk], i) => {
    const xr = sum.getRow(sr);
    xr.getCell(1).value = i + 1;
    xr.getCell(2).value = L.res[i];
    xr.getCell(3).value = sym;
    xr.getCell(4).value = unit;
    xr.getCell(5).value = { formula: `${WS}!${addr[key]}`, result: r[key] };
    xr.getCell(5).numFmt = "0.0";
    xr.getCell(5).font = { bold: true };
    if (chk && r.checks[chk]) xr.getCell(6).value = { formula: `${WS}!G${rowOf(key)}`, result: checkTxt[chk] };
    for (let k = 1; k <= 6; k++) {
      const cell = xr.getCell(k);
      cell.border = border;
      cell.alignment = { horizontal: k === 2 ? "left" : k === 5 ? "right" : "center" };
    }
    sr++;
  });
  sr++;
  sum.getCell(`A${sr}`).value = vi
    ? `Cọc loại ${r.cls}, D${r.Do} × t${r.t}, ${r.N1} Ø${r.dpc}, σcu = ${r.fcu} MPa. Chi tiết xem sheet "${ws.name}" và "M-N".`
    : `Class ${r.cls}, D${r.Do} × t${r.t}, ${r.N1} Ø${r.dpc}, σcu = ${r.fcu} MPa. See sheets "${ws.name}" and "M-N" for details.`;
  sum.mergeCells(`A${sr}:F${sr}`);
  sum.getCell(`A${sr}`).font = { italic: true, size: 9 };

  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// Snapshot of the nonlinear solution. Keep numeric cells for downstream checks.
export async function export5574(r, view, lang) {
  const wb = new window.ExcelJS.Workbook();
  const pageSetup = { paperSize:9, orientation:"portrait", fitToPage:true, fitToWidth:1, fitToHeight:0 };
  const header = (sheet, cells) => {
    const row = sheet.addRow(cells);
    row.eachCell(cell => {
      cell.font = { bold:true, color:{argb:BLUE} };
      cell.fill = { type:"pattern", pattern:"solid", fgColor:{argb:"FFE4EBF3"} };
      cell.border = border;
    });
    return row;
  };
  if (!r.designOnly) {
    const ws = wb.addWorksheet("TCVN 5574", { pageSetup });
    const mn = wb.addWorksheet("N-M", { pageSetup, views:[{ state:"frozen", ySplit:1 }] });
    ws.columns = [7, 48, 16, 12, 19].map(width => ({ width }));
    mn.columns = [19, 19, 20, 20].map(width => ({ width }));
    const line = (text, height = 20, bold = false) => {
      const row = ws.addRow([text]);
      ws.mergeCells(row.number, 1, row.number, 5);
      row.height = height;
      row.getCell(1).alignment = { vertical:"middle", wrapText:true };
      row.getCell(1).font = { bold, color:{argb:BLUE} };
    };
    line(view.title + " · " + view.subtitle, 24, true);
    for (const [key,value] of view.meta) line(key + " — " + value);
    line(lang === "en" ? "Fixed results. Change inputs and recalculate in the app."
      : "Bảng kết quả tĩnh. Thay đổi dữ liệu và tính lại trong ứng dụng.");
    header(ws, texts(lang).th);
    for (const [label, rows] of view.groups) {
      line(label, 20, true);
      rows.forEach(([name,sym,unit,value,dec=2],i) => {
        const row = ws.addRow([i+1, name, plain(sym), unit, value ?? "—"]);
        row.getCell(5).numFmt = numFmt(dec);
        row.eachCell(cell => { cell.border = border; });
      });
    }
    const summary=wb.addWorksheet("Checks",{pageSetup});
    summary.columns=[35,16,18,18,20].map(width=>({width}));
    header(summary,view.summary.head);
    for(const cells of view.summary.rows)summary.addRow(cells);
    for(const note of view.summary.notes){
      const row=summary.addRow([note]);
      summary.mergeCells(row.number,1,row.number,5);
      row.getCell(1).alignment={wrapText:true};
      row.height=80;
    }
    line(view.status, 22, true);
    line(view.note, 50);
    header(mn, ["N (kN)", "M (kN·m)", "ε top (‰)", "ε bottom (‰)"]);
    for (const {N,M,top,bottom} of r.mn.points) {
      mn.addRow([N,M,top*1000,bottom*1000]).eachCell(cell => { cell.numFmt = numFmt(4); });
    }
    const combos = wb.addWorksheet(lang==="en"?"Combinations":"To hop",{pageSetup});
    combos.columns=[13,15,15,15,19,14,14,28].map(width=>({width}));
    for(const block of view.summary.tables){
      if(block.t==="h1"){
        const row=combos.addRow([block.s]);
        combos.mergeCells(row.number,1,row.number,8);
        row.font={bold:true};
      } else {
        header(combos,block.head.map(plain));
        for(const row of block.rows) combos.addRow(row.cells.map(v=>/^-?[0-9]+(\.[0-9]+)?$/.test(v)?Number(v):v));
      }
    }
  }
  if (typeof document!=="undefined") {
    const plots=wb.addWorksheet(lang==="en"?"Diagrams":"Bieu do",{pageSetup});
    plots.getColumn(1).width=105;
    for(const [i,chart] of view.summary.charts.entries()){
      const start=1+i*25;
      const cell=plots.getCell(start,1);
      cell.value=(view.designTitle?view.designTitle+" · ":"")+chart.caption;
      cell.font={bold:true,color:{argb:BLUE}};
      cell.alignment={wrapText:true};
      plots.getRow(start).height=36;
      const id=wb.addImage({base64:await chartPNG(chart.fig),extension:"png"});
      plots.addImage(id,{tl:{col:0,row:start},ext:{width:680,height:416}});
      plots.getRow(start+24).addPageBreak();
    }
  }
  for(const s of view.series){
    const sheet=wb.addWorksheet(s.id,{pageSetup});
    sheet.columns=[18,18,18,18,18].map(width=>({width}));
    header(sheet,["N (kN)","M (kN·m)","Q (kN)","ε top (‰)","ε bottom (‰)"]);
    for(const p of s.points)sheet.addRow([p.N,p.M??null,p.capacity??null,p.top==null?null:1000*p.top,p.bottom==null?null:1000*p.bottom]);
  }
  return new Blob([await wb.xlsx.writeBuffer()], {
    type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
}

async function chartPNG(fig) {
  const canvas=document.createElement("canvas");
  canvas.width=fig.w*8;
  canvas.height=fig.h*8;
  const svg=figureToSvg(fig).replace("<svg ",`<svg width="${canvas.width}" height="${canvas.height}" `);
  const image=new Image();
  image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
  await image.decode();
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0);
  return canvas.toDataURL("image/png");
}
