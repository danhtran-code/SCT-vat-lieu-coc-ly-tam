# Báo cáo rà soát phương pháp tính theo tiêu chuẩn áp dụng (Rev 01)

- **Mã rà soát:** `Gem-check-rev 01`
- **Đối tượng rà soát:** Mã nguồn ứng dụng tính sức chịu tải vật liệu cọc bê tông ly tâm (PC, PHC, PRC) tại commit `fe360f7`
- **Các tệp đã kiểm tra:** `js/calc.js`, `js/data.js`, `js/materials.js`, `js/jpp.js`, `js/vn.js`, `js/checks5574.js`, `js/results5574.js`, `js/rows.js`, `js/report.js`, `js/view5574.js`, `js/export-xlsx.js`, `js/loads.js`, `js/app.js`, cùng bộ kiểm thử `tools/test_calc.mjs`, `tools/test5574.mjs`, `tools/test-tension.mjs` và tài liệu `README.md`, `SO-SANH.md`.
- **Tiêu chuẩn đối chiếu:**
  1. **TCVN 7888:2014** – *Cọc bê tông ly tâm ứng lực trước*
  2. **JIS A 5373:2016** / **COPITA 2009** / **JP S-601-05 (Japan Pile)** / **JIS G 3137:2020**
  3. **TCVN 5574:2018** – *Thiết kế kết cấu bê tông và bê tông cốt thép*

---

## 1. Kết luận tổng quan

Nhìn chung, ứng dụng được xây dựng bài bản, minh bạch về giả thiết kỹ thuật, có đối chiếu thực nghiệm tốt với bảng JIS A 5373 Phụ lục E (TCVN 7888 Bảng 5) và 301 cọc catalog Japan Pile, đồng thời triển khai khá đầy đủ mô hình biến dạng phi tuyến cho tiết diện vành khăn theo TCVN 5574:2018.

Tuy nhiên, qua rà soát sâu từng công thức và điều khoản tiêu chuẩn, **phương pháp tính hiện tại ĐẠT YÊU CẦU CƠ BẢN cho bài toán tham khảo/sơ bộ, nhưng CHƯA ĐẢM BẢO TUÂN THỦ HOÀN TOÀN** một số quy định chi tiết của TCVN 7888:2014, JP S-601-05 và TCVN 5574:2018. Đáng chú ý nhất có **3 vấn đề mức Cao** (có thể dẫn tới kết quả thiên về không an toàn hoặc sai điều kiện tiêu chuẩn) và **một số lỗi đồng bộ/giới hạn áp dụng mức Trung bình** cần xử lý trước khi dùng làm cơ sở thẩm tra/phê duyệt thiết kế chính thức.

### Bảng tóm tắt mức độ tuân thủ

| Hạng mục / Tiêu chuẩn | Mức độ tuân thủ | Ghi chú chính |
|---|---|---|
| **TCVN 7888:2014** – Phụ lục A (ứng suất trước) & Phụ lục B (nén dọc trục) | **Phù hợp (có lỗi nhỏ đồng bộ `kRa`, `α`)** | Công thức lõi khớp tiêu chuẩn; xuất Excel lệch web/PDF khi `kRa ≠ 1` hoặc PC có $\sigma_{cu} \ge 80$ MPa. |
| **TCVN 7888:2014** – Mục 6.3.3, 6.5, 6.6 & Bảng 1 | **Chưa đầy đủ** | $\sigma_{ce}$ chỉ kiểm tra cận dưới `-5%` (bỏ cận trên `+5%`); áp bảng cắt PHC cho cả cọc PC; chưa kiểm tra lớp bảo vệ 6.3.3. |
| **JIS A 5373 / COPITA / JP S-601-05** – M–N cực hạn, nứt, cho phép, cắt $Q_s$ | **Phù hợp tốt (có 2 sai lệch)** | Khớp chặt bảng JIS và catalog JPP; sai lệch công thức $I_e$ (`n/2` thay vì `(n-1)/2` cho $A_p$); đường cho phép PRC chưa khống chế ứng suất thép PC $\sigma_{pa}$. |
| **TCVN 5574:2018** – Vật liệu & TTGH I (uốn – nén – kéo phi tuyến 9.2.4) | **Phù hợp tốt (có giới hạn miền $\sigma_{sp}$)** | Bảng tra vật liệu, biểu đồ 2 đoạn/3 đoạn, $\gamma_{sp} = 0{,}9/1{,}1$, (52), (86) đúng; chưa giảm $E_b$ cho bê tông dưỡng hộ nhiệt (6.1.3.3); chặn chặt miền $\sigma_{sp}$ khiến một số cọc thực tế không chạy được. |
| **TCVN 5574:2018** – Hao tổn ứng suất trước (9.1) | **Phù hợp một phần** | Các công thức (207), (209), (211), (213), (215)–(220) cơ bản đúng; thiếu giảm $E_b$ khi dưỡng hộ nhiệt; cho phép chọn `0,9 Rbp` dù cọc nén đúng tâm (9.1.11 chỉ cho `0,7 Rbp`); chưa xét hệ số $(270-B)/210$ cho từ biến B70–B100. |
| **TCVN 5574:2018** – TTGH II (hình thành nứt & bề rộng nứt 8.2.2, 9.3.2) | **Có sai sót nghiêm trọng ở miền kéo** | Hình thành nứt 9.3.2.2.5 và (165) đúng; **lỗi tính $A_{bt}$ khi toàn tiết diện chịu kéo** cắt giảm 50% $A_{bt}$ trong khi lấy 100% $A_s$ → tính nhỏ bề rộng vết nứt tới ~40–50% (ví dụ PRC D1100: `0,144 mm` thay vì `0,245 mm`). |
| **TCVN 5574:2018** – Cắt (8.1.3) & `Qu JIS` | **Hạn chế phạm vi áp dụng** | Dùng công thức đơn giản (93)–(98) vốn chỉ hợp lệ ở cách gối $\ge 2{,}5 h_0$ (cọc chịu cắt lớn nhất ngay sát đài); quy đổi $b = 0{,}8 b_e$, $h_0 = j$ là giả thiết lai ngoài TCVN 5574; thiếu kiểm tra bước đai cấu tạo 10.3.4. |

---

## 2. Đánh giá chi tiết Tab 1: TCVN 7888:2014 · JIS A 5373 · JP S-601-05

### 2.1. Các nội dung đã đảm bảo theo tiêu chuẩn

1. **Tính ứng suất hữu hiệu $\sigma_{ce}$ (Phụ lục A – TCVN 7888:2014, `js/calc.js:152-160`):**
   - Các công thức $\sigma_{pi} = \min(0{,}8\sigma_{py};\; 0{,}7\sigma_{pu})$, $\sigma_{pt} = \frac{\sigma_{pi}(1-k/2)}{1 + n A_p / A_c}$, $\sigma_{cpt} = \sigma_{pt} A_p / A_c$, $\Delta\sigma_r = 0{,}5 k \sigma_{pt}$, $\Delta\sigma_{p\psi} = \frac{n\psi\sigma_{cpt} + E_p\varepsilon_s}{1 + n(\sigma_{cpt}/\sigma_{pt})(1 + 0{,}5\psi)}$, $\sigma_{pe} = \sigma_{pt} - \Delta\sigma_r - \Delta\sigma_{p\psi}$ và $\sigma_{ce} = \sigma_{pe} A_p / A_c$ trùng khớp chính xác Phụ lục A (A.1)–(A.6).
   - Mở rộng cho cọc PRC dùng tiết diện quy đổi có kể thép thường $A_{c,r} = A_c + n_r A_r$ phù hợp JP S-601-05 mục 2.(1).
2. **Sức kháng nén dọc trục (Phụ lục B – TCVN 7888:2014, `js/calc.js:167-170`):**
   - $R_{al} = (\sigma_{cu}/\alpha - \sigma_{ce}/4) A_o$ với $\alpha = 4$ (PC) và $\alpha = 3{,}5$ (PHC, NPH); $R_{as} = 2 R_{al}$; $P_{max} = 0{,}8 R_{as}$ khớp đúng Phụ lục B.
   - Ràng buộc cường độ tối thiểu mẫu trụ $150\times 300$ mm: $\sigma_{cu} \ge 60$ MPa (PC) và $\ge 80$ MPa (PHC/NPH) đúng mục 6.2 (`js/calc.js:130`).
3. **Kiểm tra mô men uốn gãy $M_u$ theo mục 6.6 TCVN 7888:2014 (`js/calc.js:230-234`):**
   - Đã khắc phục lỗi của bảng tính Excel R5 gốc: so sánh $M_u \ge k \cdot M_{cr,tc}$ với $M_{cr,tc}$ lấy trực tiếp từ **Bảng 1** ($k = 1{,}5 / 1{,}65 / 1{,}8 / 2{,}0$ cho cấp A / AB / B / C), không phụ thuộc hệ số điều chỉnh `kMcr`.
4. **Đường cong tương tác M–N cực hạn và đường nứt $M_{cr}(N)$ (`js/calc.js:259-406`, `455-481`):**
   - Mô hình thớ theo JIS A 5373 Phụ lục E / COPITA 2009 / JP S-601-05 (tiết diện phẳng, bê tông song tuyến không nhân 0,85, thép PC 3 đoạn tới $\varepsilon_{pu} = 0{,}05$, dời gốc biến dạng trước $\sigma_{pe}/E_p + \sigma_{ce}/E_c$, trừ diện tích bê tông bị thép chiếm chỗ, tích phân Simpson tách điểm gãy) cho độ chính xác số học cao và khớp tốt với bảng JIS/TCVN 7888 Bảng 5 ($M/M_{JIS} = 1{,}005\text{–}1{,}122$, trung bình $1{,}050$) cũng như 301 cọc catalog JPP ($M_{cr}/M_c = 0{,}986\text{–}1{,}022$; $M_u/M_{u,JPP} = 0{,}964\text{–}1{,}018$).
5. **Khả năng chịu cắt $Q_s$ (JCI) và kiểm tra cẩu lắp – vận chuyển (`js/calc.js:175-178`, `218-222`):**
   - Công thức cắt ứng suất kéo chính tại trục trung hòa khớp công thức Hiệp hội Bê tông Nhật Bản và khớp $Q_u$ của catalog JP-PHC (`0,982–1,005`).
   - Ba sơ đồ mô men cẩu/xếp cọc ($M_1 = q_c L^2/8$, $M_2 = n_l \cdot 0{,}025 q_c L^2$, $M_3 = q_c L^2/18$) chính xác về cơ học kết cấu.

---

### 2.2. Các sai lệch, lỗi mã nguồn và điểm cần cải thiện ở Tab 1

#### [T1-1] Mức độ: CAO — Kiểm tra $\sigma_{ce}$ chỉ xét cận dưới `-5%`, bỏ qua cận trên `+5%` của mục 6.5 TCVN 7888:2014
- **Vị trí code:** `js/calc.js:227`, `js/export-xlsx.js:81`, `js/report.js:45, 215`.
- **Quy định tiêu chuẩn:** Mục **6.5 TCVN 7888:2014** quy định ứng suất hữu hiệu tính toán cho cấp A, AB, B, C tương ứng là 4, 6, 8, 10 MPa với **sai số cho phép là ± 5 %** (tức $-5\% \le \Delta \le +5\%$).
- **Thực tế trong code:** `ok: !(sceDev < -0.05)` chỉ kiểm tra không thấp hơn quá 5%.
- **Ví dụ định lượng:** Cọc loại A, D400, $t = 75$ mm (`test_calc.mjs`) có $\sigma_{ce} = 4{,}52$ MPa → lệch **+12,9%**, hoặc cọc loại C, D600 có lệch **+6,9%**, nhưng đều báo `Đạt` (`sceOk = true`).
- **Tác động & Khuyến nghị:** Ứng suất trước cao vượt quá dung sai có thể gây nứt dọc đầu cọc khi truyền lực hoặc làm sai lệch phân cấp sản phẩm theo tiêu chuẩn. Cần kiểm tra `Math.abs(sceDev) <= 0.05` đối với chế độ TCVN 7888 (hoặc ít nhất tách cảnh báo "Vượt +5%" để người thiết kế/sản xuất nhận biết).

#### [T1-2] Mức độ: TRUNG BÌNH – CAO — Công thức $I_e$ dùng `n/2` thay vì `(n − 1)/2` cho thép PC (không nhất quán nội bộ)
- **Vị trí code:** `js/calc.js:148`, `js/rows.js:68`, `js/report.js:376`.
- **Thực tế trong code:**
  ```js
  const Ie = (Math.PI / 64) * (Do ** 4 - Di ** 4) + (n / 2) * Ap * rp ** 2 + ((nr - 1) / 2) * Ar * rr ** 2;
  ```
- **Phân tích:** Số hạng đầu $\frac{\pi}{64}(D_o^4 - D_i^4)$ là mô men quán tính toàn phần của vành khăn (đã bao gồm phần bê tông tại vị trí thép PC và thép thường). Để quy đổi chính xác tiết diện hỗn hợp và nhất quán với $A_e = A_o + (n-1)A_p + (n_r-1)A_r$ (`js/calc.js:427, 456`) cũng như chính số hạng thép thường `((nr - 1)/2) * Ar * rr^2` ngay trong cùng dòng lệnh, hệ số cho $A_p$ phải là `(n - 1) / 2`.
- **Ví dụ định lượng:** Dùng `n/2` làm tăng $I_e$ (và kéo theo $Z_e$, $M_{cr}$, $M_{al}$, $M_{as}$) thêm **+0,47%** ở A D400 t75, **+1,25%** ở C D600 và **+1,27%** ở C D1000 — thiên về không an toàn.
- **Khuyến nghị:** Sửa thành `(n - 1) / 2` (và cập nhật giá trị đối chiếu R5 nếu chấp nhận bỏ sai số kế thừa từ Excel R5; nếu giữ để khớp R5 thì phải ghi chú rõ là công thức gần đúng của bảng tính R5).

#### [T1-3] Mức độ: TRUNG BÌNH – CAO — Đường cong M–N cho phép của cọc PRC không kiểm tra ứng suất cho phép của thép PC ($\sigma_{pa}$)
- **Vị trí code:** `js/calc.js:319-324`, `354-361`, `436-447`.
- **Phân tích:** Theo JP S-601-05 mục 2.(2) và Bảng 3, trạng thái ứng suất cho phép của cọc PRC phải đồng thời thỏa mãn ứng suất bê tông $\sigma_c \le \sigma_{ca}$, thép thường $\sigma_r \le \sigma_{ra}$ **và thép PC $\sigma_p \le \sigma_{pa}$** (thường dài hạn $\sigma_{pa} = \min(0{,}6\sigma_{pu};\; 0{,}7\sigma_{py})$ hoặc kiểm tra theo quy định nhà sản xuất, ngắn hạn $\sigma_{pa} = \sigma_{py}$).
  - Trong `curvature(x, m, lim)` (`calc.js:319-324`), code chỉ khống chế `phiC` (bê tông) và `phiR` (thép thường), **không có `phiP` cho thép PC**, đồng thời hàm `sectionForces` vẫn gọi đường cong phi tuyến `m.steel(strain)`.
- **Ví dụ định lượng:** Với cọc PRC D1100 (`22Ø12.6 PC + 22Ø16 CB400-V`) tại $N = 0$:
  - Ở trạng thái **dài hạn** (`allow.long`), ứng suất kéo lớn nhất trong thép PC đạt **1002,0 MPa** (vượt $0{,}6\sigma_{pu} = 852$ MPa tới **17,6%** và vượt $0{,}7\sigma_{py} = 892{,}5$ MPa).
  - Ở trạng thái **ngắn hạn** (`allow.short`), thép PC đạt **1275,5 MPa** (đã bắt đầu vượt giới hạn chảy $\sigma_{py} = 1275$ MPa ngay trong đường "đàn hồi cho phép").
- **Khuyến nghị:** Bổ sung giới hạn ứng suất cho phép $\sigma_{pa}$ của thép PC trong `allowStress()` và `curvature()` khi tính đường M–N cho phép của PRC, đồng thời xác minh lại với JP S-601-05 Bảng 3 (đặc biệt khi vòng thép thường $D_r < D_p$).

#### [T1-4] Mức độ: TRUNG BÌNH — Lỗi không đồng bộ hệ số `kRa` và $\alpha$ giữa Web/PDF và Excel
- **Vị trí code:** `js/calc.js:167-171`, `js/rows.js:94`, `js/report.js:392`.
- **Thực tế trong code:**
  1. `js/calc.js:168` tính `Ral = (fcu / alpha - sce / 4) * Ao / 1000` (không nhân `kRa`), còn biến `RalR5 = Ral * num(p.kRa)` ở dòng 171 là **biến chết** (không được dùng ở bất kỳ đâu). Tuy nhiên:
     - `js/report.js:392` vẫn **in `·k_{Ra}`** trong công thức thuyết minh khi `kRa ≠ 1` (trái với con số thực tế!).
     - `js/rows.js:94` xuất công thức Excel `({fcu}/IF({fcu}<80,4,3.5)-{sce}/4)*{Ao}/1000*{kRa}` **CÓ nhân `{kRa}`**. Ví dụ với `kRa = 0,8`, cọc A D400 trên Web/PDF cho $R_{al} = 1477{,}9$ kN, còn Excel tính ra $1182{,}3$ kN!
  2. Công thức Excel ở `js/rows.js:94` chọn $\alpha$ bằng `IF({fcu}<80, 4, 3.5)`, khác với `js/calc.js:167` chọn theo chủng loại `pileType === "PC" ? 4 : 3.5`. Nếu người dùng thiết kế cọc **PC** nhưng bê tông thực tế $\sigma_{cu} = 80$ MPa, Web dùng $\alpha = 4$ (đúng Phụ lục B TCVN 7888) còn Excel nhảy sang $\alpha = 3{,}5$.
- **Khuyến nghị:** Thống nhất rõ một chính sách: hoặc bỏ hẳn `kRa` (vì ngoài Phụ lục B), hoặc áp nhất quán cho cả Web, PDF và Excel; công thức Excel nên tham chiếu ô `{kind}` (`IF({kind}="PC", 4, 3.5)`) thay vì `{fcu}<80`.

#### [T1-5] Mức độ: TRUNG BÌNH — Áp dụng tiêu chuẩn bền cắt Bảng 1 cho cọc PC (trái TCVN 7888:2014)
- **Vị trí code:** `js/calc.js:110-116, 235`.
- **Quy định tiêu chuẩn:** Chú thích Bảng 1 và mục **6.6 TCVN 7888:2014** ghi rõ: *"Tải trọng bền cắt chỉ áp dụng cho cọc PHC"* (và NPH).
- **Thực tế trong code:** Khi chọn `kind = "PC"`, chương trình vẫn tra `Q_STD` từ Bảng 1 và chấm đánh giá `Qs` → ví dụ cọc **PC A D400** ($\sigma_{cu} = 60$ MPa) cho $Q_s = 147{,}8\text{ kN} < Q_{tc} = 148{,}1$ kN và bị báo **Không đạt** oan!
- **Khuyến nghị:** Khi `kind === "PC"`, đặt `std.Q = null` (không đối chiếu Bảng 1).

#### [T1-6] Mức độ: THẤP – TRUNG BÌNH — Chiều dày thành mặc định trong `js/data.js`, lớp bê tông bảo vệ (mục 6.3.3) và điểm kiểm tra N–M
1. **Chiều dày thành trong `js/data.js` khác Bảng 1 TCVN 7888:2014:** Nhiều cỡ cọc trong `js/data.js` lấy theo bảng R5 có $t$ dày hơn Bảng 1 chuẩn (ví dụ D300 C: 70 vs 60; D400 C: 75 vs 65; D450: 80 vs 70; D500 B/C: 90 vs 80; D600 C: 100 vs 90; D700–D1000 đều dày hơn 10 mm). Dù TCVN 7888 cho phép tăng $t$, ghi chú UI/thuyết minh nên ghi rõ *"bảng cấu tạo tham khảo theo thực tế sản xuất (R5), có thể dày hơn chiều dày danh nghĩa Bảng 1 TCVN 7888"* để tránh nhầm lẫn khi thẩm tra.
2. **Chưa kiểm tra lớp bê tông bảo vệ cốt thép dự ứng lực (mục 6.3.3 TCVN 7888:2014):** Tiêu chuẩn yêu cầu $c \ge 20$ mm ($D \le 400$), $\ge 25$ mm ($D \le 500$), $\ge 35$ mm ($D > 500$). Hiện `geometry()` chỉ kiểm tra `Di < Dp < Do`. Ngay trên bảng mặc định của app, cọc **B D600** ($t=90$, $D_p=500$, $\varnothing=10{,}7$) có lớp bảo vệ mặt trong chỉ là **34,65 mm < 35 mm** nhưng không hề có cảnh báo.
3. **Điểm kiểm tra nội lực `(r5N, r5M)` trên đường M–N cực hạn (`js/calc.js:209-215`):** Đường M–N của JIS/COPITA có hệ số vật liệu $\gamma_m = 1{,}0$ (là **đường phá hoại danh nghĩa**, không phải sức kháng thiết kế theo TCVN 5574). Cần hiển thị cảnh báo rõ khi người dùng nhập `(r5N, r5M)` để không nhầm lẫn so nội lực tính toán/tiêu chuẩn trực tiếp với đường phá hoại chưa có hệ số an toàn, thay vì so với đường **M–N cho phép dài hạn/ngắn hạn**.

---

## 3. Đánh giá chi tiết Tab 2: TCVN 5574:2018

### 3.1. Các nội dung đã đảm bảo theo tiêu chuẩn

1. **Thông số cường độ bê tông & cốt thép (`js/materials.js`, `js/checks5574.js:3`):**
   - $R_{b,n}, R_{bt,n}, R_b, R_{bt}$ (B40–B100) khớp chính xác Bảng 6 & Bảng 7 (đã kể Chú thích 5 Bảng 7 cho B70–B100).
   - $E_b$ (36000–43000 MPa) khớp Bảng 10 (cho bê tông đóng rắn tự nhiên).
   - Thép PC TCVN 6284-2 (dây 1470–1770, $E_s = 205000$ MPa), TCVN 6284-5 (thanh 835–1080, $E_s = 200000$ MPa) và thép thường CB300-V, CB400-V khớp Bảng 12, Bảng 13 và mục 6.2.3.3.
2. **Mô hình biến dạng phi tuyến TTGH I (8.1.2, 9.2.4, `js/vn.js`):**
   - Chia 600 dải vành khăn chính xác giải tích (sai số hội tụ so với 2400 dải $< 0{,}001$ kN·m), trừ diện tích bê tông bị các thanh PC/RC chiếm chỗ, bỏ bê tông chịu kéo.
   - Bê tông 2 đoạn ($\varepsilon_{b1,red} = 0{,}0015$, $\varepsilon_{b0} = 0{,}002$, $\varepsilon_{b2} = 0{,}0035$ cho $B \le 60$ và nội suy tuyến tính từ $0{,}0033$ tại B70 đến $0{,}0028$ tại B100) và điều kiện nén hoàn toàn theo công thức (86) đúng **mục 6.1.4.3 & 8.1.2.7**.
   - Dùng biểu đồ biến dạng ngắn hạn cho cả tải dài hạn ở TTGH I và xét thời hạn tải qua $\gamma_{b1} = 0{,}9$ trên $R_b$ là **đúng mục 6.1.4.5** TCVN 5574:2018.
   - Biểu đồ 3 đoạn thép PC có giới hạn chảy quy ước theo **mục 6.2.4.2**, công thức (19)–(20) (tuyến tính tới $0{,}9 R_s$, đi qua $(R_s/E_s + 0{,}002;\; R_s)$ lên tối đa $1{,}1 R_s$, chặn biến dạng ở $\varepsilon_{s0} = 0{,}015$).
   - Xét cả 2 hệ số độ chính xác căng $\gamma_{sp} = 0{,}9$ và $1{,}1$ theo **9.2.1.6**, lấy bao trong bất lợi hơn tại mỗi mức $N$.
   - Kiểm tra bổ sung kéo đúng tâm theo **công thức (52)**: $N_{u,t} = R_s A_p + R_s A_s$.
3. **Tính hình thành vết nứt TTGH II (8.2.2.2, 9.3.2.2.5, `js/checks5574.js:148-186`):**
   - Mô hình phi tuyến với bê tông 3 đoạn ($R_{b,n}$, $R_{bt,ser} = R_{bt,n}$), giới hạn biến dạng kéo $\varepsilon_{bt2} = 0{,}00015$, công thức (87) khi toàn tiết diện chịu kéo ($\varepsilon_{bt0} = 0{,}00010$).
   - Kiểm tra kéo đúng tâm theo **công thức (165)** với $P$ là ngoại lực (9.3.1.4): $N_{crc} = R_{bt,ser} A_{red} + P$, và xử lý thận trọng vùng chênh lệch giữa (165) với đường nứt phi tuyến (`review: true`).
4. **Tổ hợp bề rộng vết nứt ngắn hạn và dài hạn (`js/checks5574.js:324-328`):**
   - Công thức (156) ($a_{crc} = a_{crc,1}$ với $\varphi_1 = 1{,}4$) và (157) ($a_{crc} = a_{crc,1} + a_{crc,2} - a_{crc,3}$) triển khai chuẩn xác; đã khống chế ứng suất thép PC $\sigma_s \le R_{s,ser} - \sigma_{sp}$ theo 9.3.2.3.
5. **Hệ số $\varphi_n$ trong cắt (`js/checks5574.js:46-48, 70-76`):**
   - Công thức từng đoạn của $\varphi_n$ (nén: $1 + \sigma_m/R_b$, $1{,}25$, $5(1-\sigma_m/R_b)$; kéo: $1 - \sigma_t/(2 R_{bt})$ tới $\sigma_t \le R_{bt}$) và việc nhân $\varphi_n$ vào vế phải của cả (88) và (94) đều **đúng mục 8.1.3.3.2** TCVN 5574:2018.

---

### 3.2. Các sai lệch, lỗi mô hình và giới hạn áp dụng ở Tab 2

#### [T2-1] Mức độ: CAO (Thiên về KHÔNG AN TOÀN) — Lỗi tính diện tích bê tông vùng kéo $A_{bt}$ khi toàn tiết diện chịu kéo trong công thức bề rộng vết nứt (174)
- **Vị trí code:** `js/checks5574.js:235-240, 248`.
- **Thực tế trong code:**
  ```js
  const tension = bars.filter(b => s.e + s.k * b.y < 0);
  const As = tension.reduce((a, b) => a + b.a, 0);
  const xt = cr.top <= 0 ? D : -D * cr.bottom / (cr.top - cr.bottom);
  const h = Math.min(r, Math.max(xt, 2 * (r + Math.min(...tension.map(b => b.y)))));
  const Abt = area(h - r) - area(-r);
  ```
- **Phân tích lỗi:**
  1. **Khi chịu kéo đúng tâm hoặc kéo lệch tâm nhỏ (`cr.top <= 0`, toàn tiết diện chịu kéo):** Toàn bộ cốt thép cả vòng (360°) đều nằm trong `tension`, nên mẫu số `As` lấy **100% tổng diện tích cốt thép** ($A_p + A_s$). Tuy nhiên, dòng 239 luôn chặn `h = Math.min(r, ...)` tức tối đa $0{,}5 D$ → tử số `Abt` chỉ lấy **50% diện tích vành khăn bê tông** ($0{,}5 A_o$)! Sự bất nhất này làm tỷ số $A_{bt}/A_s$ bị **giảm đúng một nửa**, khiến khoảng cách vết nứt $l_s$ và bề rộng vết nứt $a_{crc}$ bị tính thấp hơn thực tế rất mạnh!
  2. **Ví dụ định lượng trên chính ví dụ `example1100` (PRC D1100, 22 PC Ø12.6 + 22 RC Ø16):** Xét kéo đúng tâm $N = -3800$ kN, $M = 0$ ($N_{crc} = 3578{,}8$ kN):
     - Code tính: $A_{bt} = 0{,}5 A_o = 211\,115$ mm², $A_s = 7\,173$ mm² → $l_s = 235{,}4$ mm → **$a_{crc} = 0{,}144$ mm** (báo **Đạt** so với $[a] = 0{,}20$ mm!).
     - Tính nhất quán toàn tiết diện ($A_{bt} = A_o = 422\,230$ mm² cho cùng $A_s = 7\,173$ mm²): $l_s = \min(400;\; 470{,}9) = 400$ mm → **$a_{crc} = 0{,}245$ mm** (**Vượt** giới hạn $0{,}20$ mm tới 22,5% — chênh lệch **+70%** so với kết quả phần mềm!).
  3. **Cận dưới `2a` trong (174):** Code dùng `r + Math.min(...tension.map(b => b.y))` là khoảng cách từ mép kéo tới **thanh ngoài cùng**, không phải khoảng cách $a$ tới **trọng tâm nhóm cốt thép chịu kéo** theo mục 8.2.2.3.3. Với tiết diện vành khăn bố trí thép theo vòng, trọng tâm thép kéo nằm sâu hơn nhiều so với thanh mép ngoài, nên dùng thanh mép ngoài làm cận dưới $2a$ nhỏ hơn quy định (thiên về không an toàn khi $x_t$ nhỏ).
- **Khuyến nghị:**
  - Khi toàn tiết diện chịu kéo (`cr.top <= 0` hoặc `tension.length === bars.length`), lấy $A_{bt}$ bằng toàn bộ diện tích bê tông $A_o$ (hoặc chia đối xứng nửa tiết diện cho cả $A_{bt}$ lẫn $A_s$, cho cùng tỷ số $A_o / A_{s,tot}$).
  - Với cận dưới `2a` trong uốn/nén lệch tâm, tính $a = r + \frac{\sum a_i y_i}{\sum a_i}$ theo trọng tâm thực của nhóm thanh chịu kéo (hoặc nhóm thanh nằm trong vùng $h_t$).

#### [T2-2] Mức độ: CAO — Chưa giảm mô đun đàn hồi $E_b$ cho bê tông bảo dưỡng nhiệt (mục 6.1.3.3 TCVN 5574:2018)
- **Vị trí code:** `js/checks5574.js:3, 16, 33`.
- **Quy định tiêu chuẩn:** **Chú thích 1 Bảng 10 / mục 6.1.3.3 TCVN 5574:2018** quy định giá trị $E_b$ trong Bảng 10 áp dụng cho bê tông đóng rắn tự nhiên; đối với bê tông được **xử lý nhiệt ẩm** (chưng hơi áp suất khí quyển), $E_b$ phải nhân với hệ số **0,89** (và với bê tông hấp chưng áp áp suất cao như quy trình sản xuất cọc PHC tiêu chuẩn, mô đun đàn hồi cần lấy theo số liệu thí nghiệm hoặc hệ số giảm tương ứng).
- **Thực tế trong code:** Luôn lấy nguyên $E_b$ Bảng 10 (kể cả khi người dùng bật `heat = 1` ở phần hao tổn ứng suất trước!).
- **Tác động:** $E_b$ lớn hơn thực tế làm: (i) giảm tỷ số $\alpha = E_s / E_b$, làm đánh giá thấp $A_{red}$ và sai lệch $N_{crc}$, $M_{crc}$; (ii) đánh giá thấp hao tổn từ biến $\Delta\sigma_{sp6}$ (~10%), làm $\sigma_{sp}$ hữu hiệu cao giả tạo (thiên về không an toàn cho chống nứt và kéo).
- **Khuyến nghị:** Khi `heat = 1` (hoặc có tùy chọn chế độ dưỡng hộ: tự nhiên / chưng hơi / chưng áp), nhân $E_b$ với `0,89` theo 6.1.3.3 (hoặc cho phép nhập $E_b$ thí nghiệm theo hồ sơ nhà máy cọc).

#### [T2-3] Mức độ: CAO — Giới hạn ứng suất truyền lực `transfer = 0,9` vi phạm mục 9.1.11 đối với cọc chịu nén đúng tâm, và thiếu các điều kiện chi tiết của mục 9.1
- **Vị trí code:** `js/checks5574.js:29, 34-38`, `js/results5574.js:80`.
- **Phân tích theo mục 9.1 TCVN 5574:2018:**
  1. **Giới hạn $\sigma_{bp} / R_{bp}$ (mục 9.1.11):** TCVN 5574:2018 cho phép $\sigma_{bp} \le 0{,}9 R_{bp}$ **chỉ khi** ứng suất tại thớ đang xét **giảm đi** dưới tác dụng của ngoại lực (ví dụ dầm uốn nén lệch tâm); còn khi ứng suất **không giảm hoặc tăng lên** dưới ngoại lực (như **cọc ly tâm nén trước đúng tâm chịu tải nén trục**), giới hạn tối đa là **$0{,}7 R_{bp}$**. Việc UI/code cho phép chọn `transfer = 0.9` trên mô hình truyền lực đúng tâm của cọc dễ dẫn tới vi phạm mục 9.1.11.
  2. **Hệ số từ biến $\varphi_{b,cr}$ cho bê tông B70–B100 (mục 6.1.3.2 & 9.1.9):** Với bê tông cường độ cao B70–B100, TCVN 5574:2018 quy định hệ số từ biến Bảng 11 phải nhân hệ số $(270-B)/210$ (còn với bê tông chưng áp cần số liệu thí nghiệm). Chương trình yêu cầu nhập tay `creep` nhưng không hỗ trợ tra bảng và không cảnh báo quy tắc B70–B100.
  3. **Hàm lượng cốt thép cản từ biến trong (219)/(220) và ứng suất $\sigma_{RC}$ cho cọc PRC (`checks5574.js:35, 38`):**
     - Mẫu số `flow` chỉ lấy `alpha * Ap / A`, chưa xét phần cốt thép thường $A_s$ cùng tham gia cản từ biến của bê tông trên vòng thép PRC.
     - Dòng 38 đặt `rc = shrink + flow`, lấy nguyên hao tổn của thép PC (tính theo `Es` của thép PC, ví dụ 205000 MPa với dây) gán cho thép thường ($E_s = 200000$ MPa). Sai khác nhỏ (~2,5% với dây), nhưng về nguyên tắc nên tách riêng $E_s$ của thép thường.
  4. **Chưa kiểm tra khả năng chịu lực & chống nứt ở giai đoạn truyền ứng suất** (dùng cường độ truyền lực $R_{bp}$, $R_{btp}$ theo mục 9.2.1.4 & 9.3.1.2) ngoài mỗi điều kiện $\sigma_{bp} \le k R_{bp}$.

#### [T2-4] Mức độ: TRUNG BÌNH – CAO — Phạm vi hạn chế của phương pháp cắt đơn giản (93)–(98), quy đổi tiết diện vành khăn và công thức lai `Q-JIS`
- **Vị trí code:** `js/checks5574.js:52-131`.
- **Phân tích:**
  1. **Công thức đơn giản (93)–(98) không phù hợp cho tiết diện nguy hiểm nhất của cọc (đầu cọc ngàm trong đài):**
     - Công thức (93)–(95) của TCVN 5574:2018 chỉ hợp lệ cho tiết diện **cách gối $\ge 2{,}5 h_0$** với tải phân bố đều; trong khi đó trên thực tế thiết kế móng cọc chịu tải ngang/động đất, lực cắt lớn nhất $Q_{max}$ xuất hiện **ngay tại mặt ngàm dưới đáy đài** (khoảng cách $0 \text{ đến } 2 h_0$)!
     - Hơn nữa, dùng (94) ($Q_{b,1} = 0{,}5\varphi_n R_{bt} b h_0$) thay vì công thức tổng quát (89)–(92) (8.1.3.3.1, tối ưu chiều dài hình chiếu vết nứt nghiêng $c \in [h_0, 2h_0]$) sẽ quá bảo thủ khi không có cốt đai (thấp hơn 2–3 lần so với $Q_b = 1{,}5\varphi_n R_{bt} b h_0^2 / c$) và loại bỏ hoàn toàn đóng góp của cốt đai xoắn mảnh khi $q_{sw} < 0{,}25 R_{bt} b$.
  2. **Thiếu kiểm tra bước đai cấu tạo tối đa theo mục 10.3.4:** Code chỉ kiểm tra $s_w \le R_{bt} b h_0^2 / Q$ (98), chưa ràng buộc bước đai tối đa về cấu tạo ($s_w \le \min(0{,}5 h_0;\; 300\text{ mm})$).
  3. **Giả thiết quy đổi vành khăn sang chữ nhật ($b = 0{,}80 b_e$, $h_0 = 7/8(D - t/2)$):**
     - Hệ số `0,80` và $j = \frac{7}{8}d$ trong JP S-601-05 (4.5) là hệ số thực nghiệm gắn liền với công thức thực nghiệm Nhật Bản (hiệu chuẩn cho $Q_u$); ghép hai hệ số này vào công thức cắt TCVN 5574:2018 (vốn định nghĩa $b$ là bề rộng sườn thực và $h_0$ là chiều cao làm việc đến trọng tâm thép kéo, lớn hơn $j$) làm giảm tích $b h_0$ xuống khá nhỏ (~0,55 $A_o$). App đã ghi rõ đây là giả thiết cần kỹ sư xác nhận — điểm cộng về minh bạch, nhưng nên bổ sung tùy chọn hoặc thuyết minh đối chiếu với cách quy đổi tiết diện vành khăn theo trường phái Nga/TCVN (xét bề rộng sườn thực $b = 2t$ hoặc bề rộng tương đương theo mô men tĩnh $2tI/S_o$).
  4. **Công thức `Qu JIS` ở chế độ mặc định `"vn"` (`checks5574.js:100-131`):** Việc thay cường độ mẫu trụ tiêu chuẩn $F_c$ và giới hạn chảy $\sigma_{wy}$ trong công thức thực nghiệm Nhật bằng cường độ tính toán TCVN ($R_b$, $R_{sw}$) là **phép lai ngoài quy phạm** (không thuộc TCVN 5574 cũng không đúng bản gốc JP S-601-05). Cần nhấn mạnh rõ trong báo cáo rằng chỉ dùng để tham khảo định tính.

#### [T2-5] Mức độ: TRUNG BÌNH — Miền ứng suất trước $\sigma_{sp}$ bị chặn quá hẹp trong mô hình TTGH I
- **Vị trí code:** `js/vn.js:25-26, 65-70`.
- **Thực tế trong code:**
  ```js
  if (!concrete.some(row => row.B === B) || p >= 0.9 * S || p < E * u || S / E + 0.002 >= 0.015)
    throw Error(...);
  ```
- **Ví dụ định lượng (với bê tông B60, thép JIS D có $R_s = 1108{,}7$ MPa, $E_s = 200000$ MPa):**
  - Do xét $\gamma_{sp} = 0{,}9$ và $1{,}1$, cận dưới thực tế bị đẩy lên: $\sigma_{sp} \ge \frac{200000 \times 0{,}0035}{0{,}9} = \mathbf{777{,}8\text{ MPa}}$ (với thép dây $E_s = 205000$ MPa lên tới **797,2 MPa**!).
  - Cận trên thực tế bị ép xuống: $\sigma_{sp} < \frac{0{,}9 \times 1108{,}7}{1{,}1} = \mathbf{907{,}1\text{ MPa}}$.
  - Kiểm chứng chạy code: `sp = 777` MPa và `sp = 910` MPa đều **báo lỗi từ chối tính**!
- **Tác động:** Rất nhiều cọc PC/PHC thực tế có $\sigma_{sp}$ nằm trong khoảng 700–775 MPa (cọc tổn hao lớn hoặc cấp thép thấp hơn) hoặc 910–950 MPa (cọc PHC căng 0,7 $\sigma_{pu} = 994$ MPa với hao tổn thấp).
- **Khuyến nghị:**
  1. Cho phép thép PC đi vào miền chịu nén khi $\varepsilon_s = \varepsilon_{sp0} - \varepsilon_b < 0$ (giới hạn ứng suất nén thép PC theo $R_{sc}$ / biểu đồ đàn hồi nén theo 6.2.4) để gỡ bỏ giới hạn nhân tạo `p >= E * u`.
  2. Khi $0{,}9 R_s < \gamma_{sp}\sigma_{sp} \le R_s$, tính biến dạng căng ban đầu $\varepsilon_{sp0}$ theo nhánh 2 của biểu đồ 3 đoạn thay vì chặn cứng `p < 0.9 * S`.

#### [T2-6] Mức độ: TRUNG BÌNH — Các chi tiết nhỏ khác trong Tab 2
1. **Hệ số $\varphi_3$ trong tính bề rộng vết nứt (`js/checks5574.js:250`):** Code lấy $\varphi_3 = 1{,}2$ cho mọi trường hợp `cr.N < 0` (kể cả khi lực dọc ngoài kéo nhỏ nhưng tổng $N + P > 0$, tức tiết diện thực chất vẫn là nén lệch tâm!). Cách lấy này thiên về an toàn (tăng 20% bề rộng vết nứt khi $N < 0$ và $N + P > 0$), nhưng nên ghi chú rõ là giả thiết thận trọng hơn mục 8.2.2.3.1.
2. **Trường hợp tải sử dụng nén lớn hơn `last.N` (`js/checks5574.js:170, 224-228`):** Nếu tổ hợp TTGH II có $N > N(\varepsilon_{top}=\varepsilon_{b2}, \varepsilon_{bot}=-\varepsilon_{bt2})$, hàm `check(N, M)` trả về `null` và báo `"Ngoài miền / Chưa đủ dữ liệu"` thay vì kiểm tra ứng suất nén tối đa của bê tông ở trạng thái sử dụng (và kết luận không nứt nếu $M = 0$).
3. **Bỏ qua ứng suất nén ban đầu `rc` của thép thường PRC ở TTGH I (`js/vn.js:72`):** Trong khi TTGH II đã cộng `initial = +rc` cho thép thường (`checks5574.js:138`), TTGH I chưa cộng $\varepsilon_{rc} = \sigma_{rc}/E_s$ vào biến dạng thép thường (ảnh hưởng nhỏ ở các thanh gần trục trung hòa chưa đạt chảy dẻo).
4. **Cốt thép JIS G 3137 loại D và JIS G 3112 SD345 ngoài Bảng 12–13 TCVN 5574:2018:**
   - Giả thiết quy đổi $R_s = R_{s,n}/1{,}15$ theo (14) hợp lý về kỹ thuật nhưng **không có trong Bảng 13** (ứng dụng đã cảnh báo rất tốt cho JIS D; tuy nhiên với SD345 khi chọn cọc JP-CPRC cũng nên hiển thị cảnh báo tương tự ngay trên giao diện và thuyết minh, đồng thời làm rõ việc chọn $\varphi_2 = 0{,}5$ cho thanh PC rãnh xoắn JIS G 3137 thay vì $0{,}8$).

---

## 4. Tính nhất quán liên Tab & Phạm vi thiết kế chưa bao gồm

### 4.1. Hai điểm dễ gây nhầm lẫn khi đối chiếu giữa Tab 1 và Tab 2

1. **Khác biệt bản chất giữa $\sigma_{pe}$ (Tab 1 – TCVN 7888) và $\sigma_{sp}$ (Tab 2 – TCVN 5574):**
   - Trong Tab 1 (Phụ lục A TCVN 7888), $\sigma_{pe}$ là ứng suất hữu hiệu **sau khi đã trừ co ngắn đàn hồi** của bê tông.
   - Trong Tab 2 (Điều 9.1 & 9.2.4 TCVN 5574), $\sigma_{sp}$ được định nghĩa **chưa trừ co ngắn đàn hồi** (vì co ngắn đàn hồi được kể tự động khi đưa lực $P = \sigma_{sp} A_p$ tác dụng lên tiết diện quy đổi $A_{red}$ và khi đặt $\varepsilon_{sp0} = \sigma_{sp}/E_s$ tại gốc $\varepsilon_b = 0$).
   - Nếu kỹ sư lấy trực tiếp giá trị $\sigma_{pe}$ từ Tab 1 nhập sang ô $\sigma_{sp}$ thủ công ở Tab 2 sẽ bị **trừ trùng co ngắn đàn hồi** (thiếu hụt ~20–50 MPa ứng suất trước, làm giảm $M_{crc}$ và $N_{crc}$). Nên ghi chú cảnh báo trực tiếp cạnh ô nhập `sp` trên giao diện.
2. **Khác biệt diện tích thanh thép PC JIS G 3137 giữa hai Tab:**
   - Tab 1 (`js/calc.js:137`) tính diện tích hình tròn $\pi d^2/4$ (ví dụ Ø7,1 = `39,59 mm²`, Ø12,6 = `124,69 mm²`).
   - Tab 2 (`js/vn.js:7`) dùng diện tích danh nghĩa Bảng 5 JIS G 3137 (`40 mm²`, `125 mm²`). Chênh lệch nhỏ ($\le 1\%$), nhưng cần thống nhất hoặc ghi rõ trong cả hai thuyết minh.

### 4.2. Các kiểm tra bắt buộc theo tiêu chuẩn thiết kế móng cọc nằm ngoài phạm vi phần mềm

Phần mềm hiện **chỉ kiểm tra sức kháng tại một tiết diện ngang đơn lẻ** (phần lớn các giới hạn này đã được tác giả ghi nhận trong `SO-SANH.md`, nhưng khi thẩm tra hồ sơ thiết kế cọc bắt buộc phải bổ sung riêng):
1. **Độ lệch tâm ngẫu nhiên $e_a$ (TCVN 5574:2018 mục 8.1.2.2.2)** và **hiệu ứng uốn dọc / bậc hai $\eta$ (mục 8.1.2.4)** đối với đoạn cọc nằm trong đất yếu hoặc nhô khỏi mặt đất/đáy sông.
2. **Tính toán theo tiết diện nghiêng chịu mô men uốn (mục 8.1.3.4)** và **hình thành vết nứt nghiêng (mục 9.3.2.4)** — đặc biệt quan trọng ở đoạn đầu cọc chịu lực cắt ngang lớn.
3. **Chiều dài truyền lực ứng suất trước $l_p$ (mục 9.1.12)** và **nén cục bộ / tách dọc đầu cọc** trong phạm vi đoạn truyền ứng suất ở hai đầu đoạn cọc.
4. **Liên kết đầu cọc vào đài móng**, **mối nối hàn / mối nối cơ khí giữa các đoạn cọc** (mục 6.7 TCVN 7888:2014), và **khả năng neo cốt thép PC/RC** khi cọc chịu kéo nhổ.
5. **Tác động thi công đóng/ép cọc** (ứng suất xung kích khi đóng búa, hệ số động khi cẩu/vận chuyển theo TCVN 5574 mục 5.1.5: 1,6 khi vận chuyển, 1,4 khi cẩu lắp — lưu ý Tab 1 đang dùng hệ số an toàn chung `SF = 1,6` so với $M_{cr}$).
6. **Yêu cầu độ bền lâu trong môi trường xâm thực** (nước ngầm, đất nhiễm mặn/sun phát): chọn xi măng bền sun phát (TCVN 7888 mục 6.1.1), giới hạn bề rộng vết nứt theo cấp chống nứt Bảng 17 TCVN 5574:2018 và chiều dày lớp bảo vệ.

---

## 5. Kiến nghị khắc phục theo thứ tự ưu tiên

| Ưu tiên | Mã mục | Nội dung cần sửa trong code | Tệp liên quan |
|---|---|---|---|
| **P0 (Khẩn cấp)** | `[T2-1]` | Sửa công thức tính $A_{bt}$ khi toàn tiết diện chịu kéo (không chặn $h_t \le 0{,}5 D$ khi đang lấy toàn bộ $A_s$ cả vòng) và tính $a$ theo trọng tâm nhóm thanh thép chịu kéo. | `js/checks5574.js:238-240` |
| **P0 (Khẩn cấp)** | `[T2-2]` | Bổ sung hệ số giảm $E_b$ (nhân `0,89` theo 6.1.3.3 Chú thích 1 khi dưỡng hộ nhiệt `heat = 1`, hoặc cho nhập $E_b$ thực tế cho bê tông chưng áp). | `js/checks5574.js:3, 16` |
| **P1 (Quan trọng)** | `[T1-1]` | Kiểm tra đủ cả hai cận `±5%` cho $\sigma_{ce}$ theo mục 6.5 TCVN 7888:2014 (hoặc tách rõ cảnh báo vượt `+5%`). | `js/calc.js:227`, `js/export-xlsx.js:81`, `js/report.js:45,215` |
| **P1 (Quan trọng)** | `[T1-2]` | Sửa $I_e$ dùng `(n - 1)/2` thay vì `n/2` cho $A_p$ để nhất quán với $A_e$ và $A_r$. | `js/calc.js:148`, `js/rows.js:68`, `js/report.js:376` |
| **P1 (Quan trọng)** | `[T1-3]` | Thêm điều kiện khống chế ứng suất cho phép thép PC ($\sigma_{pa}$) trong đường M–N cho phép của cọc PRC (`allowCurve`). | `js/calc.js:319-324, 417-447` |
| **P1 (Quan trọng)** | `[T2-3]` | Khóa/cảnh báo giới hạn truyền lực ở `0,7 Rbp` cho cọc nén đúng tâm theo 9.1.11; thêm nhắc hệ số $(270-B)/210$ cho từ biến B70–B100. | `js/checks5574.js:29, 35` |
| **P1 (Quan trọng)** | `[T1-4]` | Đồng bộ `kRa` và quy tắc chọn $\alpha$ theo chủng loại PC/PHC giữa `calc.js`, `report.js` và `rows.js` (Excel). | `js/calc.js:167-171`, `js/rows.js:94`, `js/report.js:392` |
| **P1 (Quan trọng)** | `[T1-5]` | Không chấm kiểm tra lực cắt Bảng 1 (`Q_STD`) cho cọc `PC` (chỉ áp dụng cho PHC/NPH theo Chú thích Bảng 1 và mục 6.6 TCVN 7888). | `js/calc.js:110-116, 235` |
| **P2 (Cải thiện)** | `[T2-4]` | Bổ sung tính cắt tổng quát theo (89)–(92) (cho tiết diện gần đài $< 2{,}5 h_0$ và khi $q_{sw} < 0{,}25 R_{bt} b$) và kiểm tra bước đai cấu tạo tối đa 10.3.4. | `js/checks5574.js:58-90` |
| **P2 (Cải thiện)** | `[T2-5]` | Mở rộng mô hình thép PC trong `vn.js` cho phép chịu nén khi $\varepsilon_s < 0$ và xử lý $\sigma_{sp} > 0{,}9 R_s$ bằng nhánh 2 của biểu đồ 3 đoạn. | `js/vn.js:25, 65-70` |
| **P2 (Cải thiện)** | `[T1-6]` | Thêm kiểm tra/cảnh báo lớp bê tông bảo vệ cốt thép dự ứng lực theo mục 6.3.3 TCVN 7888:2014 và cảnh báo quy đổi $\sigma_{pe} \leftrightarrow \sigma_{sp}$ giữa 2 tab. | `js/calc.js:96`, `js/app.js` |
