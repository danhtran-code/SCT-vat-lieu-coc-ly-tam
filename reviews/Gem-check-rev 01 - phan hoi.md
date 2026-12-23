# Phản hồi báo cáo rà soát Gem-check-rev 01

- **Báo cáo được phản hồi:** `reviews/Gem-check-rev 01.md` (rà soát tại commit `fe360f7`)
- **Commit sửa lỗi:** `f91880b` — *Fixes from review Gem-check-rev 01*
- **Cách đối chiếu:** từng mục được kiểm tra lại trên văn bản gốc TCVN 7888:2014, TCVN 5574:2018 (bản scan) và JP S-601-05 (bản có lớp chữ), sau đó chạy lại mã để xác nhận con số.

## 1. Tóm tắt

| Mã | Nội dung | Kết luận | Xử lý |
|---|---|---|---|
| T1-1 | σce chỉ xét cận dưới −5 % | **Chấp nhận** | Đã sửa (cảnh báo khi > +5 %) |
| T1-2 | Ie dùng n/2 thay vì (n − 1)/2 | **Chấp nhận** | Đã sửa |
| T1-3 | M–N cho phép PRC thiếu σpa của thép PC | **Không chấp nhận** | Giữ nguyên |
| T1-4 | kRa và α lệch giữa web và Excel | **Chấp nhận** | Đã sửa |
| T1-5 | Chấm bền cắt Bảng 1 cho cọc PC | **Chấp nhận** | Đã sửa |
| T1-6 | Chiều dày t, lớp bảo vệ 6.3.3, điểm N–M | **Chấp nhận** (1, 2); **đề xuất** (3) | Đã sửa 1, 2 |
| T2-1 | Abt khi toàn tiết diện chịu kéo | **Chấp nhận vấn đề, sửa theo cách khác** | Đã sửa |
| T2-2 | Giảm Eb × 0,89 khi dưỡng hộ nhiệt | **Không chấp nhận** | Giữ nguyên |
| T2-3 | 9.1.11, từ biến B70–B100, σRC | **Chấp nhận một phần** | Bổ sung ghi chú |
| T2-4 | Phạm vi công thức cắt, quy đổi vành khăn, Qu JIS | **Đồng ý về giới hạn** | Để giai đoạn sau |
| T2-5 | Miền σsp bị chặn hẹp | **Chấp nhận** | Để giai đoạn sau |
| T2-6 | φ3, N lớn, σRC ở TTGH I, SD345 | **Chấp nhận** (1); **ghi nhận** (2–4) | Đã sửa 1 |
| 4.1 | σpe (7888) và σsp (5574); diện tích thép JIS | **Chấp nhận** | Bổ sung ghi chú |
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

### T1-6 · Chấp nhận (1), (2); đề xuất (3)

1. **Chiều dày t.** Ghi chú trên giao diện nay nói rõ bảng tự điền là bảng cấu tạo tham khảo theo thực tế sản xuất. Một số cỡ có t lớn hơn Bảng 1, điều mà chú thích Bảng 1 cho phép ("có thể tăng chiều dày thành cọc").
2. **Lớp bảo vệ 6.3.3.** Đã thêm cảnh báo khi min((Do − Dp)/2; (Dp − Di)/2) − Ø/2 nhỏ hơn mức tối thiểu:

   | Đường kính ngoài | Lớp bảo vệ tối thiểu |
   |---|---|
   | ≤ 400 mm | 20 mm |
   | ≤ 500 mm | 25 mm |
   | Còn lại | 35 mm |

   Cọc B D600 của bảng tham khảo đúng là chỉ có 34,6 mm và nay có cảnh báo.
3. **Điểm N–M nhập tay.** Hiện điểm này được so với đường phá hoại. Đề xuất cho giai đoạn sau: so thêm với đường cho phép dài hạn và ngắn hạn, đồng thời ghi rõ đường cực hạn có γm = 1.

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

Ghi nhận: với bê tông chưng áp, nếu nhà máy có Eb thí nghiệm thì có thể bổ sung ô nhập Eb theo hồ sơ (đề xuất cho giai đoạn sau).

### T2-3 — Hao tổn và truyền lực · Chấp nhận một phần

1. **9.1.11.** Tiêu chuẩn ghi: σbp ≤ 0,9Rbp "nếu ứng suất giảm xuống hoặc không thay đổi khi có tác dụng của ngoại lực", và σbp ≤ 0,7Rbp "nếu ứng suất tăng lên". Với cọc chịu nén, ứng suất nén tăng nên lấy 0,7Rbp. App đã mặc định 0,7. Đã đổi nhãn ô chọn thành "Tăng: σbp ≤ 0,7Rbp" và "Giảm hoặc không đổi: σbp ≤ 0,9Rbp", kèm ghi chú.
2. **Hệ số (270 − B)/210.** Không có trong TCVN 5574:2018. Bảng 11 cho một giá trị φb,cr chung cho cột "B60 đến B100" (1,0; 1,4; 2,0 theo độ ẩm). Đã thêm ghi chú tra Bảng 11 cạnh ô nhập.
3. **σRC và (216).** Mục 9.1 ghi: "cần kể đến ứng suất nén trong cốt thép không ứng suất trước với giá trị bằng tổng hao tổn do co ngót và từ biến của bê tông tại mức cốt thép này". Code dùng đúng σRC = Δσsp5 + Δσsp6. Không tính lại theo Es của thép thường. Hàm lượng trong mẫu số của hao tổn từ biến là của cốt thép ứng lực trước. Giữ nguyên.
4. **Kiểm tra giai đoạn truyền lực** (9.2.1.4, 9.3.1.2). Đồng ý là chưa có. Đề xuất cho giai đoạn sau.

### T2-4 — Phạm vi tính cắt · Đồng ý về giới hạn, để giai đoạn sau

- App đã ghi rõ (93)–(98) chỉ áp dụng cách gối ≥ 2,5h0 và quy đổi b, h0 là giả thiết cần người thiết kế xác nhận.
- Đề xuất cho giai đoạn sau:
  - phương pháp tổng quát (89)–(92) cho đoạn gần đài;
  - kiểm tra bước đai cấu tạo 10.3.4;
  - tùy chọn quy đổi b = 2t.
- **Qu JIS:** đồng ý đây là cách dùng lai. Thuyết minh đã ghi "Q-JIS là kiểm tra tham khảo, không thay (88), (93) của TCVN 5574". Có ô chọn quay về thông số gốc của Nhật.

### T2-5 — Miền σsp · Chấp nhận, để giai đoạn sau

Giới hạn có thật. Mô hình chỉ cho thép PC chịu kéo, nên γsp·σsp ≥ Es·εb2 và γsp·σsp < 0,9Rs. Sẽ mở rộng theo hai hướng:

- cho thép PC vào miền nén đàn hồi;
- cho σsp nằm trên nhánh 2 của biểu đồ ba đoạn.

Hiện app báo lỗi rõ miền cho phép, không tính sai.

### T2-6 · Chấp nhận (1); ghi nhận (2)–(4)

1. **φ3.** Đã sửa. φ3 = 1,2 chỉ khi lực dọc tổng N + P là kéo, vì P là ngoại lực theo 9.3.1.4.
2. **N nén lớn hơn miền của đường nứt.** Ghi nhận. Đề xuất báo "không nứt" khi M = 0 và kiểm tra ứng suất nén.
3. **σRC ở TTGH I.** Ghi nhận, ảnh hưởng nhỏ. Sẽ bổ sung khi mở rộng mô hình ở T2-5.
4. **SD345 ngoài Bảng 13.** Ghi nhận. Sẽ hiện cảnh báo như với thép JIS D. Hệ số φ2 do người dùng chọn theo bề mặt thép.

## 4. Liên tab và phạm vi

- **σpe và σsp.** Chấp nhận. Đã thêm ghi chú cạnh ô σsp: theo TCVN 5574, σsp chưa trừ co ngắn đàn hồi, nên không nhập trực tiếp σpe của tab 7888 vì sẽ bị trừ hai lần.
- **Diện tích thép JIS G 3137.** Chấp nhận. Chênh lệch ≤ 1 %. Sẽ thống nhất dùng diện tích danh nghĩa Bảng 5 JIS cho cả hai tab và ghi rõ trong thuyết minh.
- **Mục 4.2 (ngoài phạm vi).** Đồng ý. Phần lớn đã nêu trong SO-SANH.md. App chỉ kiểm tra sức kháng tiết diện, không thay cho các kiểm tra của thiết kế móng cọc.

## 5. Kiểm chứng sau khi sửa

- `npm test` đạt toàn bộ. Đã thêm test cho:
  - bền cắt PC;
  - σce ±5 %;
  - lớp bảo vệ;
  - kRa;
  - a<sub>crc</sub> kéo đúng tâm = 0,245 mm.
- Đã kiểm tra trên trình duyệt (Chrome):
  - cảnh báo σce và lớp bảo vệ hiển thị với cọc B D600;
  - cọc PC không còn bị chấm Qs;
  - xuất PDF và Excel không lỗi.

## 6. Việc còn lại (đề xuất)

| Ưu tiên | Mục | Nội dung |
|---|---|---|
| 1 | T2-5, T2-6.3 | Mở rộng mô hình thép PC (nén, σsp > 0,9Rs) và kể σRC ở TTGH I |
| 2 | T2-4 | Cắt tổng quát (89)–(92), bước đai 10.3.4, tùy chọn b = 2t |
| 3 | T1-6.3 | So điểm N–M nhập tay với đường cho phép |
| 4 | T2-3.4, T2-2 | Kiểm tra giai đoạn truyền lực; ô nhập Eb theo hồ sơ |
| 5 | 4.1, T2-6.4 | Thống nhất diện tích thép JIS; cảnh báo SD345 |
