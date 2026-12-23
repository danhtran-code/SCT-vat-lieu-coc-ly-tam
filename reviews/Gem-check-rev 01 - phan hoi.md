# Phản hồi báo cáo rà soát Gem-check-rev 01

- **Báo cáo được phản hồi:** `reviews/Gem-check-rev 01.md` (rà soát tại commit `fe360f7`)
- **Commit sửa lỗi:**
  - `f91880b` — *Fixes from review Gem-check-rev 01* (đợt 1);
  - `b1f38a1` — *Complete Gem-check-rev 01 follow-up items* (đợt 2, các mục còn lại).
- **Trạng thái:** mọi mục được chấp nhận hoặc ghi nhận đều đã xử lý.
- **Cách đối chiếu:** từng mục được kiểm tra lại trên văn bản gốc TCVN 7888:2014, TCVN 5574:2018 (bản scan) và JP S-601-05 (bản có lớp chữ), sau đó chạy lại mã để xác nhận con số.

## 1. Tóm tắt

| Mã | Nội dung | Kết luận | Xử lý |
|---|---|---|---|
| T1-1 | σce chỉ xét cận dưới −5 % | **Chấp nhận** | Đã sửa: trên +5 % tô vàng cảnh báo (chủ đầu tư thống nhất) |
| T1-2 | Ie dùng n/2 thay vì (n − 1)/2 | **Chấp nhận** | Đã sửa |
| T1-3 | M–N cho phép PRC thiếu σpa của thép PC | **Không chấp nhận** | Giữ nguyên |
| T1-4 | kRa và α lệch giữa web và Excel | **Chấp nhận** | Đã sửa |
| T1-5 | Chấm bền cắt Bảng 1 cho cọc PC | **Chấp nhận** | Đã sửa |
| T1-6 | Chiều dày t, lớp bảo vệ 6.3.3, điểm N–M | **Chấp nhận** | Đã sửa cả ba |
| T2-1 | Abt khi toàn tiết diện chịu kéo | **Chấp nhận vấn đề, sửa theo cách khác** | Đã sửa |
| T2-2 | Giảm Eb × 0,89 khi dưỡng hộ nhiệt | **Không chấp nhận** | Giữ nguyên; thêm ô nhập Eb theo hồ sơ |
| T2-3 | 9.1.11, từ biến B70–B100, σRC, truyền lực | **Chấp nhận một phần** | Bổ sung ghi chú; thêm kiểm tra 9.2.3 |
| T2-4 | Phạm vi công thức cắt, quy đổi vành khăn, Qu JIS | **Đồng ý về giới hạn** | Đã bổ sung (89)–(92), 10.3.4.3, b = 2t |
| T2-5 | Miền σsp bị chặn hẹp | **Chấp nhận** | Đã mở rộng mô hình thép PC |
| T2-6 | φ3, N lớn, σRC ở TTGH I, SD345 | **Chấp nhận** | Đã sửa cả bốn |
| 4.1 | σpe (7888) và σsp (5574); diện tích thép JIS | **Chấp nhận một phần** | Ghi chú; giữ hai cách tính diện tích, có lý do |
| 4.2 | Các kiểm tra ngoài phạm vi | **Đồng ý** | Đã nêu trong SO-SANH.md |

Ba mục được báo cáo xếp mức **Cao** là T2-1, T2-2 và T2-3. Kết quả đối chiếu với văn bản gốc:

- **T2-1:** có lỗi thật và đã sửa.
- **T2-2:** không đúng với tiêu chuẩn.
- **T2-3:** đúng một phần. Hai trong số các căn cứ nêu ra không có trong TCVN 5574:2018.

## 2. Tab TCVN 7888 · JIS

### T1-1 — σce ±5 % (mục 6.5) · Chấp nhận

Mục 6.5 ghi: "Ứng suất hữu hiệu tính toán cho từng cấp tải A, AB, B và C tương ứng là 4 MPa; 6 MPa, 8 MPa và 10 MPa với sai số cho phép là ± 5 %."

Đã sửa như sau:

- Dưới −5 % vẫn là **Không đạt**.
- Trên +5 % hiện cảnh báo (nhãn vàng và một dòng lưu ý) nhưng không đánh Không đạt.

Chủ đầu tư đã thống nhất cách xử lý này: chỉ tô vàng khi lớn hơn +5 %.

Lý do không đánh Không đạt: khi áp ±5 % cho toàn bộ bảng cấu tạo tham khảo, đa số cọc vượt cận trên, có cọc tới +28 % (ví dụ A D400, AB D400). Cấu tạo này thiên về an toàn chịu lực. Nó cho thấy cọc thuộc cấp tải cao hơn danh nghĩa, không phải lỗi an toàn. Cảnh báo giúp người thiết kế và nhà sản xuất nhận ra để xem lại cấp tải hoặc cấu tạo thép.

### T1-2 — Ie · Chấp nhận

JP S-601-05 mục (1-3) ghi: Ie = π/64·(D⁴ − d⁴) + ½·rp²·Ap·(Ep/Ec − 1). Hệ số đúng là (n − 1)/2, khớp với số hạng của thép thường và với Ae.

Ảnh hưởng sau khi sửa:

- Ie và Mcr giảm 0,47 % ở cọc A D400 t75.
- Đối chiếu 301 cọc catalog JPP: Mcr/Mc từ 0,986–1,022 thành 0,978–1,014.

Giá trị đối chiếu với file Excel R5 trong bộ test đã cập nhật, kèm ghi chú rằng R5 dùng n/2.

### T1-3 — σpa của thép PC trong M–N cho phép PRC · Không chấp nhận

JP S-601-05 mục (2-1)d định nghĩa: "許容曲げ耐力とは、圧縮側最外縁のコンクリートまたは引張側最外縁の鋼材の応力度が許容応力度に達した時". Nghĩa là mô men cho phép đạt khi bê tông nén ngoài cùng hoặc **thép** chịu kéo ngoài cùng đạt ứng suất cho phép.

Bảng ứng suất cho phép đi kèm các biểu đồ N–M của JP-PRC chỉ có hai loại vật liệu:

| Vật liệu | Dài hạn | Ngắn hạn |
|---|---|---|
| Bê tông | 30 MPa | 60 MPa |
| Thép thường (鉄筋) | 215 MPa | 345 MPa |

Bảng này **không có** giá trị cho thép PC. Giới hạn 0,7σpu = 994 MPa trong JP S-601-05 chỉ áp dụng cho thép PC lúc tháo khuôn (脱型時). App đã kiểm tra giới hạn này qua σpi ≤ min(0,8σpy; kpi·σpu).

Kết quả của app cũng khớp catalog JP-CPRC (Mal, Mas = 0,998–1,033). Nếu thêm điều kiện σpa, kết quả sẽ lệch khỏi catalog.

Ghi nhận: ứng suất thép PC ở trạng thái ngắn hạn có thể tới gần σpy, như báo cáo chỉ ra. Nếu cần, có thể hiển thị thêm giá trị này để tham khảo.

### T1-4 — kRa và α · Chấp nhận

Đã sửa:

- Ral nhân kRa (giống kMcr, kMu) trên web, thuyết minh và Excel.
- Xóa biến `RalR5` không dùng đến.
- Excel có thêm dòng α = IF(chủng loại = "PC"; 4; 3,5), thay cho điều kiện σcu < 80. Đã xuất thử: ô α cho kết quả 4 với cọc PC.

### T1-5 — Bền cắt Bảng 1 cho cọc PC · Chấp nhận

Chú thích Bảng 1 ghi: "Tải trọng bền cắt chỉ áp dụng cho cọc PHC". Mục 6.6 cũng ghi độ bền cắt "chỉ áp dụng đối với cọc PHC, NPH".

Cọc PC không còn bị so với Qtc.

### T1-6 · Chấp nhận

1. **Chiều dày t.** Ghi chú trên giao diện nay nói rõ bảng tự điền là bảng cấu tạo tham khảo theo thực tế sản xuất. Một số cỡ có t lớn hơn Bảng 1, điều mà chú thích Bảng 1 cho phép ("có thể tăng chiều dày thành cọc").
2. **Lớp bảo vệ 6.3.3.** Đã thêm cảnh báo khi min((Do − Dp)/2; (Dp − Di)/2) − Ø/2 nhỏ hơn mức tối thiểu:

   | Đường kính ngoài | Lớp bảo vệ tối thiểu |
   |---|---|
   | ≤ 400 mm | 20 mm |
   | ≤ 500 mm | 25 mm |
   | Còn lại | 35 mm |

   Cọc B D600 của bảng tham khảo đúng là chỉ có 34,6 mm và nay có cảnh báo.
3. **Điểm N–M nhập tay.** Đã sửa (`b1f38a1`). Bảng kiểm tra trong thuyết minh và Excel nay có thêm Mal (dài hạn) và Mas (ngắn hạn) tại cùng N, mỗi cột có kết luận riêng. Thuyết minh ghi rõ Mu là đường phá hoại danh nghĩa (γm = 1), còn nội lực khai thác cần so với Mal, Mas. Ví dụ cọc mẫu, điểm (N = 300 kN; M = 60 kN·m): Mal = 53,6 và Mas = 60,0 kN·m, cả hai đều báo vượt.

   Khi làm mục này đã phát hiện và sửa một lỗi có từ trước: bảng nội lực trong Excel đọc nhầm khối ghi chú thay cho bảng.

## 3. Tab TCVN 5574:2018

### T2-1 — Abt trong (174) · Chấp nhận vấn đề, sửa theo cách khác

Mục 8.2.2.3.3 ghi: "Trong mọi trường hợp lấy Abt bằng diện tích tiết diện với chiều cao của diện tích này trong khoảng không nhỏ hơn 2a và không lớn hơn 0,5h". Giới hạn 0,5h vì vậy là **quy định của tiêu chuẩn**. Đề xuất lấy Abt = Ao trái với điều này.

Lỗi thật nằm ở chỗ khác: As lấy toàn bộ thép trong khi Abt bị chặn ở 0,5h, nên tỷ số Abt/As không nhất quán. Đã sửa:

- As chỉ lấy các thanh thép chịu kéo **nằm trong vùng Abt**. Khi kéo đúng tâm, cả hai cùng là nửa tiết diện, nên tỷ số đúng bằng Ao/As,tot như báo cáo mong muốn.
- a lấy từ **hợp lực** của thép chịu kéo đến mép kéo, theo định nghĩa của a. Trước đây code lấy khoảng cách tới thanh ngoài cùng.

Kiểm chứng trên ví dụ PRC D1100:

| Trường hợp | Trước khi sửa | Sau khi sửa |
|---|---|---|
| Kéo đúng tâm, N = −3800 kN | 0,144 mm | **0,245 mm** (bằng giá trị báo cáo tính) |
| Tổ hợp mẫu N = 750 kN, M = 1350 kN·m | 0,059 mm | 0,081 mm |

Trường hợp tổ hợp mẫu tăng vì với tiết diện vành khăn, 2a = 454 mm lớn hơn xt = 260 mm.

### T2-2 — Eb × 0,89 · Không chấp nhận

Chú thích 1 Bảng 10 ghi: "Đối với **bê tông hạt nhỏ nhóm A** được gia công nhiệt hoặc dưới áp suất khí quyển thì giá trị mô đun đàn hồi ban đầu của bê tông cần được nhân thêm với hệ số 0,89."

Hệ số này chỉ dành cho bê tông hạt nhỏ. Bê tông cọc ly tâm là bê tông nặng, dùng hàng đầu tiên của Bảng 10 và không có hệ số giảm.

Bổ sung (`b1f38a1`): ô **Eb theo hồ sơ** (10 000–60 000 MPa). Để trống thì dùng Bảng 10. Thuyết minh ghi rõ nguồn của Eb đang dùng.

### T2-3 — Hao tổn và truyền lực · Chấp nhận một phần

1. **9.1.11.** Tiêu chuẩn ghi: σbp ≤ 0,9Rbp "nếu ứng suất giảm xuống hoặc không thay đổi khi có tác dụng của ngoại lực", và σbp ≤ 0,7Rbp "nếu ứng suất tăng lên". Với cọc chịu nén, ứng suất nén tăng nên lấy 0,7Rbp. App đã mặc định 0,7. Đã đổi nhãn ô chọn thành "Tăng: σbp ≤ 0,7Rbp" và "Giảm hoặc không đổi: σbp ≤ 0,9Rbp", kèm ghi chú.
2. **Hệ số (270 − B)/210.** Không có trong TCVN 5574:2018. Bảng 11 cho một giá trị φb,cr chung cho cột "B60 đến B100" (1,0; 1,4; 2,0 theo độ ẩm). Đã thêm ghi chú tra Bảng 11 cạnh ô nhập.
3. **σRC và (216).** Mục 9.1 ghi: "cần kể đến ứng suất nén trong cốt thép không ứng suất trước với giá trị bằng tổng hao tổn do co ngót và từ biến của bê tông tại mức cốt thép này". Code dùng đúng σRC = Δσsp5 + Δσsp6. Không tính lại theo Es của thép thường. Hàm lượng trong mẫu số của hao tổn từ biến là của cốt thép ứng lực trước. Giữ nguyên.
4. **Kiểm tra giai đoạn truyền lực.** Đã bổ sung (`b1f38a1`) khi nhập Rbp:
   - σbp ≤ 0,7Rbp hoặc 0,9Rbp (9.1.11);
   - độ bền nén trước theo 9.2.3, công thức (224): Np = (1,1·σsp(1) − 330)·Ap, với σsp(1) sau hao tổn thứ nhất. Np được so với khả năng chịu nén tiết diện, trong đó Rb nội suy theo Bảng 7 tại cấp bằng Rbp và Rsc của thép thường ≤ 330 MPa.

   Ví dụ D1100 với Rbp = 40: Np = 2 062 kN, nhỏ hơn giới hạn 10 591 kN; σbp = 5,98 MPa, nhỏ hơn 0,7Rbp = 28 MPa.

### T2-4 — Phạm vi tính cắt · Đồng ý về giới hạn, đã bổ sung

Đã bổ sung (`b1f38a1`):

- **Phương pháp tổng quát** (8.1.3.3, công thức (89)–(92), (96)–(98)), nay là mặc định:
  - Qb = 1,5·Rbt·b·h0²/C, giới hạn trong [0,5; 2,5]·Rbt·b·h0;
  - Qsw = 0,75·qsw·C, với qsw = Rsw·Asw/sw;
  - khi qsw < 0,25·Rbt·b thì lấy Qb theo (97);
  - C được dò trong [h0; 2h0] và lấy giá trị nguy hiểm nhất;
  - kết quả còn bị chặn bởi bước đai lớn nhất (98) và dải nén (88).
- **Điều kiện đơn giản (93)–(95)** vẫn có trong ô chọn. Gần gối (a < 2,5h0), tiêu chuẩn cho tăng Qb,1 theo hệ số 2,5/(a/h0). Vì vậy dùng (93) ở đoạn gần đài là thiên về an toàn, không phải sai.
- **Bước đai cấu tạo 10.3.4.3:** sw ≤ 0,5h0 và ≤ 300 mm (250 mm với B70–B100). Nếu vượt, cốt đai không được kể vào khả năng chịu cắt và thuyết minh có ghi chú.
- **Quy đổi b = 2t, h0 = D/2 + Dp/π** là một lựa chọn, bên cạnh quy đổi theo JP.

Ví dụ D1100 tại N = 1 000 kN:

| Phương pháp | Có đai | Không đai |
|---|---|---|
| Tổng quát (89)–(92) | 725 kN | 365 kN |
| Đơn giản (93) | — | 244 kN |

Khi không có đai, phương pháp tổng quát chỉ cao hơn (93) khoảng 1,5 lần, không phải 2–3 lần như báo cáo nêu. Lý do: khi không có đai, C nguy hiểm nhất là 2h0, nên Qb = 0,75·Rbt·b·h0, so với 0,5·Rbt·b·h0 của (94). Mức 3 lần chỉ đúng tại C = h0, là trường hợp không quyết định. Mức chênh lớn hơn 1,5 lần chỉ có khi kể cốt đai, kể cả cốt đai thưa (qsw < 0,25Rbt·b) qua công thức (97).

- **Qu JIS:** đồng ý đây là cách dùng lai. Thuyết minh đã ghi "Q-JIS là kiểm tra tham khảo, không thay (88), (93) của TCVN 5574". Có ô chọn quay về thông số gốc của Nhật.

### T2-5 — Miền σsp · Chấp nhận, đã sửa

Đã mở rộng mô hình thép PC theo biểu đồ ba đoạn 6.2.4.3, công thức (19), (20) (`b1f38a1`):

- γsp·σsp được phép tới gần 1,1Rs. Biến dạng trước εsp0 tính trên nhánh 2 khi σsp > 0,9Rs.
- Thép PC được chịu nén tới −Rsc. Theo Bảng 13, Rsc = 400 MPa với tải ngắn hạn và 500 MPa với tải dài hạn (9.2.2.3).
- Ngoài miền mô hình, app vẫn báo lỗi rõ ràng, không tính sai.

### T2-6 · Chấp nhận

1. **φ3.** Đã sửa. φ3 = 1,2 chỉ khi lực dọc tổng N + P là kéo, vì P là ngoại lực theo 9.3.1.4.
2. **N nén lớn hơn miền của đường nứt.** Đã sửa. Kết quả nứt báo "Nén vượt miền" và kết luận "Xem TTGH I", kèm ghi chú rằng tiết diện không nứt nhưng khả năng chịu nén được kiểm tra ở TTGH I.
3. **σRC ở TTGH I.** Đã sửa. Thép thường của cọc PRC bắt đầu từ ứng suất nén σRC (bằng hao tổn co ngót và từ biến) ở cả TTGH I. Ảnh hưởng đến khả năng chịu lực nhỏ.
4. **SD345 ngoài Bảng 13.** Đã sửa. Thuyết minh có ghi chú: SD345 không có trong Bảng 13, app lấy Rs = Rsc = 300 MPa. Hệ số φ2 do người dùng chọn theo bề mặt thép.

## 4. Liên tab và phạm vi

- **σpe và σsp.** Chấp nhận. Đã thêm ghi chú cạnh ô σsp: theo TCVN 5574, σsp chưa trừ co ngắn đàn hồi, nên không nhập trực tiếp σpe của tab 7888 vì sẽ bị trừ hai lần.
- **Diện tích thép JIS G 3137.** Chấp nhận ghi chú, nhưng giữ hai cách tính. Đã thử chuyển tab 7888 sang diện tích danh nghĩa. Khi đó sai lệch so với file tính JP-CPRC của hãng tăng từ 0,22 % lên 1,26 %, vì JIS A 5373 và hãng dùng π·Ø²/4. Vì vậy:
  - tab 7888 giữ π·Ø²/4 để khớp JIS A 5373 và catalog;
  - tab 5574 dùng diện tích danh nghĩa JIS G 3137;
  - cả hai thuyết minh đều ghi rõ cách lấy diện tích. Chênh lệch ≤ 1 %.
- **Mục 4.2 (ngoài phạm vi).** Đồng ý. Phần lớn đã nêu trong SO-SANH.md. App chỉ kiểm tra sức kháng tiết diện, không thay cho các kiểm tra của thiết kế móng cọc.

## 5. Kiểm chứng sau khi sửa

- `npm test` đạt toàn bộ. Đã thêm test cho:
  - bền cắt PC;
  - σce ±5 %;
  - lớp bảo vệ;
  - kRa;
  - a<sub>crc</sub> kéo đúng tâm = 0,245 mm.
- Đợt 2 thêm test cho:
  - miền mô hình thép PC và ảnh hưởng của σRC;
  - cắt tổng quát (tính tay), bước đai 10.3.4.3, quy đổi 2t;
  - Np (224) và Rb nội suy theo Rbp;
  - Eb theo hồ sơ;
  - Mal, Mas của điểm N–M.
- Đã kiểm tra trên trình duyệt (Chrome):
  - cảnh báo σce và lớp bảo vệ hiển thị với cọc B D600;
  - cọc PC không còn bị chấm Qs;
  - xuất PDF và Excel của cả hai tab không lỗi;
  - bảng N–M 9 cột vừa trang và có Mal, Mas;
  - thuyết minh 5574 có đủ công thức và dòng kiểm tra mới.

## 6. Việc còn lại

Không còn mục nào của báo cáo chưa xử lý. Các mục không chấp nhận (T1-3, T2-2 về hệ số 0,89, T2-3.2 về hệ số (270 − B)/210) đã nêu căn cứ ở trên.

Các giới hạn ngoài phạm vi (mục 4.2) vẫn như cũ. App kiểm tra sức kháng tiết diện, không thay các kiểm tra của thiết kế móng cọc.
