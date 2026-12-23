// MPa, bê tông nặng. TCVN 5574:2018, Bảng 6 và 7.
// Chú thích 5 Bảng 7 đã xét hệ số giảm của bê tông B70 đến B100.
export const concrete = [
  // B   Rbn  Rbtn   Rb    Rbt
  [40,   29,  2.10,  22,   1.40],
  [45, 32.5,  2.25,  25,   1.50],
  [50,   36,  2.45,  27.5, 1.60],
  [55, 39.5,  2.60,  30,   1.70],
  [60,   43,  2.75,  33,   1.80],
  [70,   50,  3.00,  37,   1.90],
  [80,   57,  3.30,  41,   2.10],
  [90,   64,  3.60,  44,   2.15],
  [100,  71,  3.80,  47.5, 2.20],
].map(([B,Rbn,Rbtn,Rb,Rbt]) => ({B,Rbn,Rbtn,Rb,Rbt}));

// JIS G 3137:2020, Bảng 2 và 4. TCVN 7888:2014, 6.2 (mẫu trụ 150 × 300).
export const jis = {
  C: { fpy:1080, fpu:1230 },
  D: { fpy:1275, fpu:1420 },
};
export const cylinder = { PC:60, PHC:80, NPH:80 };

// Chỉ dùng cho thép đặc có giới hạn chảy quy ước, không dùng diện tích tròn cho cáp.
const bar = (Rsn,Rs) => ({
  family:"bar", code:"TCVN 6284-5", grade:Rsn, Rsn, Rs, Es:200000,
  diameters:"15–40", accepts:d => d>=15 && d<=40
});
const wire = (grade,Rsn,Rs,sizes) => ({
  family:"wire", code:"TCVN 6284-2", grade, Rsn, Rs, Es:205000,
  diameters:sizes.join(" · "), accepts:d => sizes.includes(d)
});
const jSizes = [7.1,9,10,10.7,11.2,12.6];
export const pcSteel = {
  // Giả thiết áp dụng (14) cho thép JIS. Không có dòng 1275 trong Bảng 13.
  jisD: { family:"jis", code:"JIS G 3137", grade:"D", Rsn:jis.D.fpy, Rs:jis.D.fpy/1.15,
    diameters:jSizes.join(" · "), accepts:d => jSizes.includes(d) },
  wire1470: wire(1470,1200,1040,[9,10,12.2]),
  wire1570: wire(1570,1300,1130,[7,8,10,12.2]),
  wire1670: wire(1670,1400,1220,[4,5,6,7,8]),
  wire1770: wire(1770,1500,1300,[4,5,6]),
  bar835: bar(835,730), bar930: bar(930,810), bar1080: bar(1080,940),
};

// Rs = Rsc của thép thường (MPa) theo mác: CB300 → 260, CB400 → 350 (Bảng 13); SD345 (JIS G 3112) → 300 (giả thiết).
export function passiveFy(grade){
  return grade===300?260:grade===400?350:grade===345?300:0;
}
export function materials5574(p) {
  const mix = concrete.find(row => row.B === p.B);
  if (!mix) throw Error("Chọn cấp bê tông nặng trong bảng tra.");
  const steel = Object.hasOwn(pcSteel,p.pcGrade) ? pcSteel[p.pcGrade] : null;
  if (!steel && p.pcGrade !== "custom") throw Error("Chọn loại thép PC.");
  if (!(p.gammaB > 0 && p.gammaB <= 1)) throw Error("Hệ số điều kiện làm việc phải lớn hơn 0 và không vượt quá 1.");
  return { mix, steel, Rb:mix.Rb*p.gammaB, Rs:steel ? steel.Rs : p.Rs, Es:steel?.Es ?? p.Es };
}

// Dữ liệu cũ không lưu tên loại vật liệu. Giữ số nhập riêng, không gắn nhãn tiêu chuẩn.
export function migrateMaterials(inp) {
  const p = { ...inp };
  // Preserve reduced design strengths from old links. Require review of larger values.
  if (!("gammaB" in p) && "Rb" in p) {
    const base = concrete.find(row => row.B === p.B)?.Rb;
    p.gammaB = base && p.Rb > 0 && p.Rb <= base ? p.Rb/base : null;
  }
  if (!p.pcGrade && ("Rs" in p || "Es" in p))
    p.pcGrade = p.Rs === 1100 && p.Es === 200000 ? "jisD" : "custom";
  if (!p.mixType && "fcu" in p) p.mixType = p.fcu === 80 ? "PHC" : "custom";
  if (!p.jisType && ("fpy" in p || "fpu" in p))
    p.jisType = p.fpy === jis.D.fpy && p.fpu === jis.D.fpu ? "D" : "custom";
  return p;
}
