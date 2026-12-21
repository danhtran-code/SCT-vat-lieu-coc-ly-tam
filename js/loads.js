// Each service row pairs the total and sustained actions for the same scenario.
export const states = [
  {id:"IS", title:"TTGH I · Ngắn hạn", keys:["NEd","MEd","QS"], labels:["N","|M|","|Q|"]},
  {id:"IL", title:"TTGH I · Dài hạn", keys:["NL","ML","QL"], labels:["N","|M|","|Q|"]},
  {id:"II", title:"TTGH II · Nứt", keys:["NS","MS","ND","MD"], labels:["N toàn","|M| toàn","N duy trì","|M| duy trì"]},
];
export const loadDefaults = Object.fromEntries(states.flatMap(s=>s.keys.map(k=>[k,0])));

export function loadRows(p) {
  const groups = {};
  for(const {id,keys} of states){
    const rows = p.loads?.[id] ?? [p];
    if(!Array.isArray(rows)) throw Error("Dữ liệu tổ hợp không hợp lệ.");
    groups[id] = (rows.length ? rows : [{}]).map((row,i)=>{
      const values = keys.map(k=>row?.[k] ?? 0);
      if(!values.every((v,j)=>Number.isFinite(v) && (keys[j].startsWith("N") || v>=0)))
        throw Error(`${id}${i+1} · N âm khi kéo, dương khi nén. |M| và |Q| phải không âm.`);
      return Object.fromEntries(keys.map((k,j)=>[k,values[j]]));
    });
  }
  return groups;
}

export function setupLoads(root, refresh) {
  function write(p) {
    const data = loadRows(p);
    root.replaceChildren();
    for(const {id,title,keys,labels} of states) {
      const group = document.createElement("fieldset");
      group.innerHTML = `<legend>${title}</legend><div class="load-grid" data-state="${id}">
        <div class="load-row"><span>Mã</span>${labels.map(label=>`<span>${label}</span>`).join("")}</div>
        </div><button type="button" class="load-add">+ Thêm tổ hợp</button>`;
      root.append(group);
      const grid=group.querySelector(".load-grid");
      grid.style.setProperty("--columns",keys.length);
      function number() {
        grid.querySelectorAll(".load-values").forEach((row,i)=>{
          const code=id+(i+1);
          row.firstChild.textContent=code;
          row.querySelectorAll("input").forEach((field,k)=>field.setAttribute("aria-label",code+" "+labels[k]));
          row.lastChild.setAttribute("aria-label","Xóa "+code);
        });
      }
      function append(values){
        const row=document.createElement("div");
        row.className="load-row load-values";
        row.innerHTML='<span></span>'+keys.map(k=>`<input type="number" ${k.startsWith("N")?'inputmode="text"':'inputmode="decimal" min="0"'} step="any" data-key="${k}" placeholder="0">`).join("")+'<button type="button" title="Xóa tổ hợp">×</button>';
        for(const field of row.querySelectorAll("input")) field.value=values[field.dataset.key]??0;
        grid.append(row);
        row.lastChild.onclick=()=>{
          if(grid.children.length===2) row.querySelectorAll("input").forEach(el=>el.value=0);
          else row.remove();
          number();
          refresh();
        };
        return row;
      }
      data[id].forEach(append);
      number();
      group.querySelector("button.load-add").onclick=()=>{
        const row=append({});
        number();
        row.querySelector("input").select();
        refresh();
      };
    }
  }
  function read() {
    const loads={};
    for(const group of root.querySelectorAll("[data-state]")){
      loads[group.dataset.state]=Array.from(group.querySelectorAll(".load-values"),row=>
        Object.fromEntries(Array.from(row.querySelectorAll("input"),el=>[el.dataset.key,Number(el.value)])));
    }
    return loads;
  }
  root.addEventListener("focusin",e=>{ if(e.target.value==="0")e.target.select(); });
  return {write,read};
}
