"""Trích bảng thông số cọc JPP (Japan Pile) từ catalog PDF trong Ref/ thành js/jpp-data.js.

Chạy: uv run --no-project --with pymupdf python -I tools/extract_jpp.py Ref/JP-PHC_ST.pdf Ref/cprc.pdf
Ref/ là tài liệu nội bộ, không commit; dữ liệu đã trích nằm trong js/jpp-data.js.
"""
import json, math, sys
import pymupdf

def num(s):
    if s is None: return None
    s = s.replace(" ", "").replace(",", "")
    try: return float(s)
    except ValueError: return None

def fill(rows, cols):
    """Ô gộp (None) lấy giá trị ô phía trên trong cùng cột."""
    prev = [None] * cols
    out = []
    for r in rows:
        r = list(r) + [None] * (cols - len(r))
        r = [prev[i] if r[i] is None else r[i] for i in range(cols)]
        prev = r
        out.append(r)
    return out

def tables(doc, page):
    return [t for t in doc[page - 1].find_tables().tables]

ROMAN = {"Ⅰ": "I", "Ⅱ": "II", "Ⅲ": "III", "Ⅳ": "IV", "Ⅴ": "V", "Ⅵ": "VI", "Ⅰ'": "I'", "Ⅱ'": "II'", "Ⅲ'": "III'", "Ⅳ'": "IV'"}
SPEC = {"標準": "std", "特厚": "thick", "超特厚": "xthick"}
REBAR = {"D13": 12.7, "D16": 15.9, "D19": 19.1, "D22": 22.2, "D25": 25.4, "D29": 28.6, "D32": 31.8}

def phc(path):
    d = pymupdf.open(path)
    out = []
    for sec, perf in ((2, 3), (4, 5), (6, 7)):
        a = tables(d, sec)[0].extract()[2:]
        b = tables(d, perf)[0].extract()[3:]
        assert len(a) == len(b), (sec, len(a), len(b))
        a = fill(a, 14)
        for r, q in zip(a, b):
            if num(r[0]) is None: continue
            out.append(dict(
                s="PHC", D=num(r[0]), fc=num(r[1]), cls=r[2].strip(), spec=SPEC.get(r[3].strip(), r[3].strip()),
                t=num(r[4]), dpc=num(r[5]), n=int(num(r[6])), Ap=num(r[7]), pcd=num(r[8]),
                Ao=num(r[9]) * 100, Ae=num(r[10]) * 100, Io=num(r[11]) * 1e4, Ie=num(r[12]) * 1e4,
                Ze=num(q[1]) * 1e3, sce=num(q[2]), sceCalc=num(q[3]), Mal=num(q[4]), Mas=num(q[5]),
                Mc=num(q[6]), Mu=num(q[7]), Qal=num(q[8]), Qas=num(q[9]), Qu=num(q[10]), Nal=num(q[11])))
    return out

def cprc(path, pcd):
    d = pymupdf.open(path)
    out = []
    for sec, perf in ((2, 3), (4, 5), (6, 7)):
        a = fill(tables(d, sec)[0].extract()[3:], 21)
        tb = [t for t in tables(d, perf) if len(t.extract()[0]) == 12]
        b = fill(tb[-1].extract()[4:], 12)
        assert len(a) == len(b), (sec, len(a), len(b))
        for r, q in zip(a, b):
            D, n, Ap, nr, Ar = num(r[0]), int(num(r[5])), num(r[6]), int(num(r[8])), num(r[9])
            Io, Ie = num(r[13]) * 1e4, num(r[14]) * 1e4
            P = pcd[D]
            # Catalog không ghi vòng thép thường: suy từ Ie = Io + (n − 1)·(Ap·PCD² + Ar·Dr²)/8, n = 5.
            Dr = math.sqrt(max(0.0, (Ie - Io) * 8 / 4 - Ap * P * P) / Ar)
            out.append(dict(
                s="CPRC", D=D, fc=num(r[1]), cls=ROMAN.get(r[2].strip(), r[2].strip()), t=num(r[3]),
                dpc=num(r[4]), n=n, Ap=Ap, pcd=P, rebar=r[7].strip(), ds=REBAR[r[7].strip()], nr=nr, Ar=Ar,
                Dr=round(Dr, 1), Ao=num(r[10]) * 100, Ae=num(r[11]) * 100, So=num(r[12]) * 1e3, Io=Io, Ie=Ie,
                Ze=num(r[15]) * 1e3, sce=num(r[16]),
                sw490=[num(r[17]), num(r[18])], sw785=[num(r[19]), num(r[20])],
                Mc=num(q[0]), Mal=num(q[1]), Mas=num(q[2]), Mu=num(q[3]), Qal=num(q[4]),
                Qas=[num(q[5]), num(q[6]), num(q[7])], Qu=[num(q[8]), num(q[9]), num(q[10])], Nal=num(q[11])))
    return out

if __name__ == "__main__":
    p = phc(sys.argv[1])
    pcd = {}
    for e in p: pcd.setdefault(e["D"], e["pcd"])
    c = cprc(sys.argv[2], pcd)
    js = ("// Thông số cọc tham khảo Japan Pile (JPP), trích từ catalog JP-PHC/ST và JP-CPRC\n"
          "// bằng tools/extract_jpp.py. Đơn vị mm, mm², mm⁴, MPa, kN, kN·m. Không sửa tay.\n"
          "export const JPP = " + json.dumps(p + c, ensure_ascii=False, separators=(",", ":")) + ";\n")
    open("js/jpp-data.js", "w", encoding="utf-8").write(js)
    print(len(p), "PHC,", len(c), "CPRC")
