# Báo cáo phản biện rà soát tiêu chuẩn (Rev 02)

- **Mã rà soát:** `Gem-check-rev 02`
- **Đối tượng phản biện:**
  - Bản phản hồi [`reviews/Gem-check-rev 01 - phan hoi.md`](Gem-check-rev%2001%20-%20phan%20hoi.md)
  - Các commit sửa đổi sau `Gem-check-rev 01`: `f91880b`, `df35798`, `b1f38a1`, `6b5e253`, `65498d1` (so với mốc `89ce463`)
- **Các tệp đã kiểm tra trực tiếp:** `js/calc.js`, `js/checks5574.js`, `js/vn.js`, `js/results5574.js`, `js/rows.js`, `tools/test5574.mjs`, `tools/test-tension.mjs`, kèm chạy lại toàn bộ `npm test` và các kịch bản kiểm chứng biên.
- **Tiêu chuẩn đối chiếu:**
  1. **TCVN 7888:2014** – *Cọc bê tông ly tâm ứng lực trước*
  2. **JIS A 5373:2016** / **JP S-601-05 (Japan Pile)**
  3. **TCVN 5574:2018** (và bản gốc tham khảo **SP 63.13330.2012/2018**) – *Thiết kế kết cấu bê tông và bê tông cốt thép*

---

## 1. Đánh giá tổng quan

Bản phản hồi và hai đợt vá mã nguồn (`f91880b`, `b1f38a1`) đã tiếp thu và xử lý tốt phần lớn các kiến nghị từ `Gem-check-rev 01` (đặc biệt là đồng bộ $I_e$, $\alpha$, `kRa`, lớp bảo vệ 6.3.3, mở rộng mô hình thép PC chịu nén/nhánh 2, kiểm tra nén trước 9.2.3, và xử lý `N > N_cr,max` ở TTGH II). Toàn bộ bộ kiểm thử `npm test` hiện vượt qua (`pass`).

Tuy nhiên, qua kiểm tra chi tiết mã nguồn mới và đối chiếu nguyên văn tiêu chuẩn, cần chốt rõ 3 nhóm nội dung:

1. **Tiếp thu & đính chính 2 điểm trích dẫn từ Rev 01** (`T2-2` và `T2-3.2`) — đồng thời đính chính ngược lại khẳng định chưa chuẩn của bản phản hồi về sự tồn tại của hệ số $(270 - B)/210$ trong TCVN 5574:2018.
2. **Phát hiện 1 lỗi NGHIÊM TRỌNG mới phát sinh theo hướng KHÔNG AN TOÀN (+21% đến +50%)** ở phần tính cắt tổng quát mặc định (`T2-4`, `js/checks5574.js:91-116`) — **bắt buộc phải sửa trước khi phát hành/áp dụng thiết kế**.
3. **Phát hiện 1 kẽ hở mức Trung bình** ở công thức lọc thanh biên `y = 0` trong tính bề rộng vết nứt (`T2-1`, `js/checks5574.js:284`) gây sai lệch tới **8,9%** khi xoay góc vòng thép trong bài toán kéo đúng tâm đối xứng trục.

---

## 2. Các điểm Rev 01 tiếp thu & đính chính (Phản hồi đúng)

### 2.1. Mục T2-2 — Hệ số `0,89` cho mô đun đàn hồi $E_b$ (TCVN 5574:2018, Bảng 10)
- **Đính chính Rev 01:** Đối chiếu nguyên văn Chú thích 1, Bảng 10 TCVN 5574:2018 (tương ứng Bảng 6.11 SP 63.13330.2018), hệ số giảm `0,89` khi đóng rắn nhiệt ẩm ở áp suất khí quyển **chỉ áp dụng cho bê tông hạt nhỏ nhóm A**, **không áp dụng cho bê tông nặng** (cọc ly tâm sử dụng bê tông nặng cốt liệu lớn).
- **Đánh giá xử lý:** Giữ mặc định $E_b$ theo Bảng 10 và bổ sung ô nhập `EbUser` (`10 000–60 000 MPa`, `js/checks5574.js:26-27`) cho hồ sơ thí nghiệm thực tế (ví dụ bê tông chưng áp) là thỏa đáng. **Đóng mục T2-2.**

### 2.2. Mục T2-3.2 — Hệ số `(270 − B)/210` đối với bê tông B70–B100
- **Đính chính Rev 01:** Bảng 11 (hệ số từ biến $\varphi_{b,\text{cr}}$, mục 6.1.3.4 / SP 63 Bảng 6.12) quả thực ghi một cột chung `B60 đến B100` (`1,0 / 1,4 / 2,0`) và **không có** chú thích nhân hệ số $(270 - B)/210$. Rev 01 đã gắn nhầm hệ số này sang Bảng 11.
- **Phản biện ngược bản phản hồi:** Câu nhận định trong bản phản hồi (*"hệ số `(270 − B)/210` không có trong TCVN 5574:2018"*) là **chưa chính xác**. Hệ số này **có thực nguyên văn tại Chú thích 3, mục 6.1.3.2 TCVN 5574:2018**:
  > *"CHÚ THÍCH 3: Đối với bê tông cường độ cao (từ B70 đến B100) thì giá trị biến dạng tương đối trong bảng cần nhân thêm với hệ số `(270 − B)/210`."*
  
  Phạm vi áp dụng của hệ số này là **biến dạng tương đối giới hạn của bê tông khi tải trọng tác dụng dài hạn** ($\varepsilon_{b0}, \varepsilon_{b2}, \varepsilon_{bt0}, \varepsilon_{bt2}$), không phải hệ số từ biến $\varphi_{b,\text{cr}}$ ở Bảng 11.
- **Đánh giá xử lý:** Mục T2-3.2 về hao tổn từ biến được **đóng**; khuyến nghị đính chính câu trích dẫn trong biên bản phản hồi để đảm bảo chuẩn xác hồ sơ kỹ thuật.

### 2.3. Mục T1-3 — Ứng suất cho phép thép PC ($\sigma_{pa}$) trong đường M–N cho phép PRC (JP S-601-05)
- **Ghi nhận căn cứ:** Nếu quy chuẩn JP-CPRC (`JP S-601-05`) chỉ quy định bảng ứng suất cho phép cho bê tông (`30 / 60 MPa`) và cốt thép thường (`215 / 345 MPa`) mà không quy định $\sigma_{pa}$ cho thép PC (chỉ giới hạn $0{,}7\sigma_{pu}$ lúc tháo khuôn), và mô hình hiện tại khớp chặt catalog JP-CPRC (`0,998–1,033`), thì việc giữ nguyên [`allowCurve`](../js/calc.js) để đồng bộ catalog là hợp lý.
- **Khuyến nghị bổ sung:** Khi người dùng nhập **tiết diện PRC tùy chỉnh** (không thuộc tổ hợp chuẩn JP-CPRC, ví dụ ứng suất căng $\sigma_{pi}$ lớn hoặc thép thường cường độ cao), ứng suất thực trong thép PC $\sigma_p = \sigma_{pe} + E_p \Delta\varepsilon_p$ có thể vượt ngưỡng chảy danh nghĩa trước khi thép thường chạm $\sigma_{ra}$. Nên ghi chú rõ phạm vi giả thiết này trong báo cáo tab 7888/JPP (hoặc hiện cảnh báo nếu $\sigma_p$ vượt giới hạn đàn hồi thép PC).

---

## 3. Các điểm tiếp tục phản biện — Lỗi mới phát sinh trong code vừa sửa

### 3.1. [NGHIÊM TRỌNG — THIÊN VỀ KHÔNG AN TOÀN] Mục T2-4: Lỗi phạm vi `C` và công thức (97) trong chế độ cắt tổng quát mặc định (`js/checks5574.js:91-116`)

Chế độ cắt tổng quát theo (89)–(92), (96)–(98) vừa được thêm và **đặt làm mặc định** (`shearMethod: "general"`) hiện mắc **2 lỗi công thức nghiêm trọng**:

#### Lỗi 1: Chặn chiều dài hình chiếu tiết diện nghiêng $C \le 2 h_0$ cho cả $Q_b$ thay vì $C \le 3 h_0$ (với $C_0 = \min(C, 2h_0)$ cho $Q_{sw}$)

Tại `js/checks5574.js:91` và `:106-115`:
```js
const Cs = Array.from({length:41}, (_, i) => h * (1 + i / 40)); // chỉ quét C ∈ [h0; 2h0]
...
const lim = v => Math.min(2.5*phi*T*b*h, Math.max(.5*phi*T*b*h, v));
const opt = q>0 ? Math.sqrt((use ? 1.5*phi*T*b : 6*q) / (.75*q)) * h : 2*h;
for (const C of [...Cs, Math.min(2*h, Math.max(h, opt))]) {
  const plain = lim(1.5*phi*T*b*h*h / C) / 1000;
  const Qb = q>0 ? (use ? plain : lim(6*h*h*q / C) / 1000) : plain;
  const Qsw = q>0 ? .75*q*C / 1000 : 0;
```

- **Căn cứ TCVN 5574:2018 điều 8.1.3.3.1 (SP 63.13330 điều 8.1.33):**
  - Công thức (90): $Q_b = \dfrac{1{,}5\,\varphi_n R_{bt} b h_0^2}{C}$, với điều kiện biên:
    $$0{,}5\,\varphi_n R_{bt} b h_0 \le Q_b \le 2{,}5\,\varphi_n R_{bt} b h_0$$
    Điều này tương ứng với miền chiều dài hình chiếu tiết diện nghiêng **$0{,}6 h_0 \le C \le 3 h_0$** (tại $C = 3 h_0$, $Q_b$ đạt cận dưới $Q_{b,\min} = 0{,}5\,\varphi_n R_{bt} b h_0$).
  - Công thức (91): $Q_{sw} = 0{,}75\,q_{sw} C_0$. **Chỉ riêng chiều dài $C_0$ dùng để tính lực trong cốt đai $Q_{sw}$** mới bị chặn ở $C_0 = \min(C,\ 2 h_0)$ (không lớn hơn $2 h_0$ và không lớn hơn $C$).
  - Trên đoạn $2 h_0 < C \le 3 h_0$, $Q_{sw}$ giữ nguyên bằng $0{,}75\,q_{sw}\cdot 2h_0 = 1{,}5\,q_{sw} h_0$, trong khi $Q_b$ **tiếp tục giảm đơn điệu** từ $0{,}75\,\varphi_n R_{bt} b h_0$ xuống $0{,}5\,\varphi_n R_{bt} b h_0$. Do phần mềm kiểm tra tại một tiết diện chịu lực cắt không đổi $Q$ (không trừ tải trọng phân bố dọc theo $C$), giá trị nhỏ nhất của $Q_b(C) + Q_{sw}(\min(C, 2h_0))$ luôn phải khảo sát tới **$C = 3 h_0$**!
- **Bằng chứng tự mâu thuẫn ngay trong code:**
  - Hàm `lim(...)` ở dòng 106 đặt cận dưới `0,5·φn·Rbt·b·h0` và cận trên `2,5·φn·Rbt·b·h0`, nhưng do $C$ chỉ chạy trong $[h_0;\ 2h_0]$ nên tỷ số $1{,}5 h_0 / C \in [0{,}75;\ 1{,}5]$ — **cả hai cận `0,5` và `2,5` đều trở thành mã chết (dead code)** đối với `plain`.
  - Chính test mới tại `tools/test5574.mjs:142-144` đang khẳng định kết quả sai lệch này (`n.concrete / o.concrete === 1.5`, tức không có đai vẫn lấy $Q_b = 0{,}75\,\varphi_n R_{bt} b h_0$ thay vì $0{,}5\,\varphi_n R_{bt} b h_0$).
- **Mức độ sai lệch định lượng** (kiểm chứng trực tiếp trên code hiện tại — PHC D600, $t=100\text{ mm}$, B80, $N = 1000\text{ kN}$, $b = 205{,}9\text{ mm}$, $h_0 = 481{,}3\text{ mm}$, $\varphi_n = 1{,}242$, $q_{sw,\min} = 108{,}1\text{ N/mm}$):

| Kịch bản cốt đai | $q_{sw}$ (N/mm) | Code mới (`C ≤ 2h0`) | Đúng 8.1.3.3.1 (`C ≤ 3h0, C0 ≤ 2h0`) | Sai lệch (không an toàn) | Chế độ `simple` |
|---|---:|---:|---:|---:|---:|
| Không có đai | 0,0 | **193,9 kN** | **129,3 kN** | **+50,0%** | 129,3 kN |
| Đai thưa (`2Ø5@200`, $R_{sw}=200$) | 39,3 | **193,9 kN** | **129,3 kN** | **+50,0%** | 129,3 kN |
| Đai đạt (96) (`2Ø6@120`, $R_{sw}=240$) | 113,0 | **275,5 kN** | **210,8 kN** | **+30,7%** | 183,6 kN |
| Đai chuẩn (`2Ø6@100`, $R_{sw}=240$) | 135,6 | **291,8 kN** | **227,1 kN** | **+28,5%** | 194,5 kN |
| Đai dày (`2Ø8@100`, $R_{sw}=240$) | 241,2 | **368,0 kN** | **303,4 kN** | **+21,3%** | 245,3 kN |

#### Lỗi 2: Áp cận dưới `0,5·φn·Rbt·b·h0` và bỏ quên $\varphi_n$ trong công thức (97) (`js/checks5574.js:111`)
- Dòng 111 viết `lim(6*h*h*q/C)/1000` cho nhánh `qsw < 0,25·Rbt·b`:
  1. **Kẹp cận dưới `0,5·φn·Rbt·b·h0` là sai:** Khi sửa lỗi $C$ lên $3h_0$ (khi đó `plain = 0,5·φn·Rbt·b·h0`), `lim(...)` sẽ ép nâng $Q_b^{(97)}$ lên ít nhất `0,5·φn·Rbt·b·h0` ngay cả khi $q_{sw}$ cực nhỏ, rồi cộng thêm $Q_{sw} = 0{,}75\,q_{sw} C_0$ → `withSteel` luôn vượt `plain`, phá vỡ hoàn toàn bản chất công thức (97) (vốn làm giảm $Q_b$ tỷ lệ theo $q_{sw}$ khi đai thưa dưới ngưỡng (96)).
  2. **Thiếu hệ số $\varphi_n$** trong `6*h*h*q/C`: với cấu kiện có lực dọc, $M_b = 1{,}5\,\varphi_n R_{bt} b h_0^2$, cần xử lý nhất quán $\varphi_n$ giữa (96) và (97).
  3. **Mâu thuẫn ghi chú:** Tại `js/results5574.js:131`, điều kiện `if (model && !model.use)` luôn in `"Không tính đóng góp của đai"` kể cả khi chế độ `general` đang áp dụng nhánh (97) có kể cốt đai.

- **Kiến nghị sửa cho T2-4:**
  - Mở rộng miền tìm cực tiểu của $C$ tới $[0{,}6 h_0;\ 3 h_0]$ (hoặc $[h_0;\ 3 h_0]$ kèm điểm biên $C = 3 h_0$ và $C = 2 h_0$), với $C_0 = \min(C,\ 2 h_0)$ cho $Q_{sw} = 0{,}75\,q_{sw} C_0$.
  - Ở nhánh (97) (`!use`): không áp cận dưới `0,5·φn·Rbt·b·h0` cho $Q_b^{(97)}$ (chỉ áp cận trên `2,5·φn·Rbt·b·h0` nếu cần), bổ sung $\varphi_n$ nhất quán, rồi so sánh $\max\bigl(Q_b^{\text{không đai}},\ \min(Q_b^{(97)} + Q_{sw},\ Q_{\text{spacing}})\bigr)$.
  - Cập nhật lại `tools/test5574.mjs` (đảm bảo khi không có đai, chế độ `general` cho $Q_b = 0{,}5\,\varphi_n R_{bt} b h_0$ tại $C = 3 h_0$, khớp với (94)) và sửa ghi chú ở `js/results5574.js:131`, `:147`.

---

### 3.2. [TRUNG BÌNH] Mục T2-1: Lỗi nhạy góc xoay do thanh nằm trên biên `y = 0` trong bề rộng vết nứt (`js/checks5574.js:284`)

- **Ghi nhận:** Cách sửa mới tại `width()` (`js/checks5574.js:273-302`) — giữ giới hạn $A_{bt} \le 0{,}5 h$ theo 8.2.2.3.3, lấy $A_s$ là các thanh nằm trong $A_{bt}$, tính $a$ theo hợp lực thép chịu kéo và xét $N + P < 0$ cho $\varphi_3 = 1{,}2$ (theo 9.3.1.4) — đã khắc phục đúng sai số giảm một nửa của phiên bản trước ở bài toán mẫu `D1100`.
- **Kẽ hở còn tồn tại:**
  ```js
  const tension = all.filter(b => b.y <= h - r + 1e-9);
  ```
  Khi cọc chịu **kéo đúng tâm ($M = 0$)** (hoặc kéo lệch tâm lớn có $x_t \ge 0{,}5 D$), đường biên cắt `Abt` đi chính xác qua tâm $y = h - r = 0$. Với số thanh chia hết cho 4 (`8, 12, 16, 20, 24`), có **2 thanh nằm đúng trên biên $y = 0$** (`90°` và `270°`). Điều kiện `<= h - r + 1e-9` gom **100% diện tích cả 2 thanh biên này** vào nửa tiết diện `Abt = 0,5 Ao` (thay vì chia đôi 50% cho mỗi nửa), làm bài toán kéo đúng tâm đối xứng trục bị phụ thuộc vào góc xoay `phase` khi $l_s$ chưa chạm trần `400 mm`:
  - **Kiểm chứng trên code hiện tại:**
    - PRC D600 (`12Ø10,7 + 12Ø20`), kéo đúng tâm $N = -2600\text{ kN}, M = 0$: `phase = 0` → **`0,3458 mm`**, `phase = 1` → **`0,3175 mm`** (**sai khác 8,9%**).
    - PRC D1100 (`24Ø12,6 + 24Ø25`), kéo đúng tâm $N = -6500\text{ kN}, M = 0$: `phase = 0` → **`0,3029 mm`**, `phase = 1` → **`0,2888 mm`** (**sai khác 4,9%**).
- **Kiến nghị sửa:**
  - Khi cộng $A_s$ trong $A_{bt}$, các thanh nằm đúng trên đường biên $|y - (h - r)| \le 10^{-9}$ chỉ cộng `0,5 * b.a` (hoặc với trạng thái kéo đúng tâm thuần túy $k = 0$, lấy trực tiếp $A_{bt} / A_s = A_o / (A_p + A_s)$).
  - Truyền trực tiếp lực dọc $N$ thực của tổ hợp vào `width()` để tính `phi3 = N * 1000 + P < 0 ? 1.2 : 1` thay vì dùng `cr.N` (dòng 289) cho sạch ngữ nghĩa.

---

### 3.3. Các ghi chú nhỏ ở những mục đã sửa

1. **T1-1 ($\sigma_{ce} > +5\%$ cảnh báo vàng, vẫn `ok: true`):** Đồng thuận theo quyết định của chủ đầu tư vì nén trước cao hơn thiên về an toàn cho $M_{cr}$. Tuy nhiên cần lưu ý ranh giới áp dụng: đối với công tác **kiểm định / chứng nhận hợp chuẩn sản phẩm theo TCVN 7888:2014 mục 6.5**, dung sai cho phép là `±5%` (vượt `+5%` vẫn không đạt dung sai sản phẩm và cần kiểm tra nén bê tông khi truyền lực).
2. **T2-3.4 (Kiểm tra giai đoạn nén trước 9.2.3 eq. (224), `js/checks5574.js:50-55`):** Công thức $N_p = (1{,}1\sigma_{sp(1)} - 330) A_p \le R_b(R_{bp}) A_c + \min(R_{sc}, 330) A_s$ và nội suy Bảng 7 (`rbAt`) bám sát 9.2.3 TCVN 5574:2018. Hai điểm nhỏ cần ghi nhận:
   - Chưa kể độ lệch tâm ngẫu nhiên $e_a$ theo 8.1.2.2.2 trong bài toán nén đúng tâm giai đoạn truyền lực (thực tế thường còn dư nhiều khi $R_{bp} \ge 35\text{–}45\text{ MPa}$, nhưng nên biết đây là kiểm tra nén đúng tâm lý thuyết).
   - Dòng 54 đang hardcode `p.grade===300?260:p.grade===345?300:350` lặp lại bảng quy đổi ở `js/vn.js:16` — nên gom dùng chung một hàm/hằng số để tránh lệch khi mở rộng mác thép.
3. **T2-3.3 ($\mu_{sp}$ và $\sigma_{RC}$):** Giữ $\mu_{sp} = A_p / A$ đúng chữ nghĩa công thức (216) (thiên về an toàn do cho hao tổn từ biến lớn hơn). Với cọc PRC dùng cáp $E_{s,PC} = 195\text{ GPa}$ và thép thường $E_{s,RC} = 200\text{ GPa}$, lấy $\sigma_{RC} = \Delta\sigma_{sp5} + \Delta\sigma_{sp6}$ có chênh lệch nhỏ ~2,5% theo tỷ số mô đun (chấp nhận được).
4. **T2-5 (Mô hình thép PC mở rộng, `js/vn.js:25-32`):** Triển khai gọn và chuẩn xác (nhánh nén đến $-R_{sc} = 400 / 500\text{ MPa}$, mở rộng tới $1{,}1 R_s$, đưa $\sigma_{RC}$ vào TTGH I). Lưu ý nhỏ: khi $1{,}1\sigma_{sp} > 0{,}9 R_s$, nghịch đảo `e0` trên nhánh 2 khiến quá trình giảm ứng suất khi bê tông bị nén đi theo độ dốc nhánh 2 thay vì $E_s$, nhưng thiên về an toàn cho $N_{\max}$ nên chấp nhận được.

---

## 4. Bảng tổng hợp trạng thái các hạng mục sau Rev 02

| Mã mục | Nội dung | Trạng thái | Hành động tiếp theo |
|---|---|---|---|
| **T1-1** | Dung sai `σce > +5%` cảnh báo vàng | **Đóng có điều kiện** | Giữ theo quyết định CĐT; ghi chú ranh giới hợp chuẩn TCVN 7888 §6.5 |
| **T1-2** | Hệ số `(n−1)/2` trong `Ie` (JS & Excel) | **Đã đóng** | Không cần xử lý thêm |
| **T1-3** | `σpa` thép PC trong M–N cho phép PRC | **Đóng có khuyến nghị** | Cân nhắc thêm ghi chú/cảnh báo nhẹ cho tiết diện PRC tùy biến |
| **T1-4** | Lớp bảo vệ 6.3.3, `Q_std` PC, `Ral`, `Mal/Mas` | **Đã đóng** | Không cần xử lý thêm |
| **T1-5** | Hệ số `α` trong công thức Excel `Ral` | **Đã đóng** | Không cần xử lý thêm |
| **T1-6** | Thuyết minh hệ số `kRa`, `kMu` | **Đã đóng** | Không cần xử lý thêm |
| **T2-1** | Bề rộng vết nứt `Abt / As`, `a`, `φ3` | **Mở — cần vá nhỏ** | Chia đôi diện tích thanh nằm đúng biên `y = h − r` (lệch tới 8,9% khi kéo đúng tâm) |
| **T2-2** | Hệ số `0,89` cho $E_b$ + `EbUser` | **Đã đóng** | Rev 01 đính chính Chú thích 1 Bảng 10 |
| **T2-3.1, 3.3, 3.4** | Mác `B`, `μsp`/`σRC`, truyền lực 9.2.3 (224) | **Đã đóng** | 2 ghi chú nhỏ ở 9.2.3 |
| **T2-3.2** | Hệ số `(270 − B)/210` | **Đã đóng** | Rev 01 đính chính Bảng 11; lưu ý phản hồi hệ số này nằm ở **6.1.3.2** |
| **T2-4** | Cắt tổng quát (89)–(92), (96)–(98) | **CHƯA ĐẠT — SỬA GẤP** | Mở $C$ tới $3h_0$ với $C_0 = \min(C, 2h_0)$ cho $Q_{sw}$; bỏ cận dưới `0,5` & xét $\varphi_n$ ở (97); cập nhật test & ghi chú |
| **T2-5** | Mô hình thép PC mở rộng & $\sigma_{RC}$ ở TTGH I | **Đã đóng** | Không cần xử lý thêm |
| **T2-6** | `N > N_cr,max` ở TTGH II & ghi chú `SD345` | **Đã đóng** | Không cần xử lý thêm |
