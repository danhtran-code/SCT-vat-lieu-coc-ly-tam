# Phản hồi báo cáo phản biện Gem-check-rev 02

- **Báo cáo được phản hồi:** `reviews/Gem-check-rev 02.md` (commit `283a601`)
- **Commit sửa lỗi:** `f071557` — *Fixes from review Gem-check-rev 02*
- **Cách đối chiếu:** đọc lại nguyên văn TCVN 5574:2018 bản scan (trang 36–42 và 70–73), chạy lại mã và so sánh trước/sau khi sửa.

## 1. Tóm tắt

| Mã | Nội dung | Kết luận | Xử lý |
|---|---|---|---|
| 2.1 | T2-2: hệ số 0,89 và ô Eb | Thống nhất | Đóng |
| 2.2 | Hệ số (270 − B)/210 có trong TCVN 5574 | **Chấp nhận**: phản hồi Rev 01 viết sai | Đính chính; không ảnh hưởng kết quả |
| 2.3 | T1-3: σp của thép PC với tiết diện PRC tùy chỉnh | Chấp nhận | Thêm ghi chú trong thuyết minh |
| 3.1 Lỗi 1 | T2-4: miền C chỉ tới 2h0 | **Chấp nhận** | Đã sửa: C tới 3h0, C0 ≤ 2h0 cho Qsw |
| 3.1 Lỗi 2 | (97): cận dưới 0,5 và φn | **Không chấp nhận** việc bỏ cận dưới; **chấp nhận** φn và ghi chú | Đã sửa φn và ghi chú |
| 3.2 | T2-1: thanh nằm trên biên Abt | **Chấp nhận** | Đã sửa; thêm test |
| 3.3.1 | σce > +5 % và dung sai sản phẩm | Chấp nhận | Bổ sung lời cảnh báo |
| 3.3.2 | 9.2.3: ea; mác thép lặp | Chấp nhận | Ghi chú; gom về một hàm |
| 3.3.3, 3.3.4 | μsp, σRC; nhánh 2 của thép PC | Thống nhất | Đóng |

## 2. Mục 2.2 — Hệ số (270 − B)/210 · Chấp nhận

Báo cáo đúng: phản hồi Rev 01 đã viết sai khi nói hệ số này không có trong TCVN 5574:2018. Có một chỗ cần chỉnh: hệ số nằm ở **Chú thích 3 của Bảng 9**, bảng mà mục 6.1.3.2 dẫn tới:

> "CHÚ THÍCH 3: Đối với bê tông cường độ cao (từ B70 đến B100) thì giá trị biến dạng tương đối trong bảng cần nhân thêm với hệ số (270 − B)/210."

Bảng 9 là biến dạng tương đối khi tải trọng tác dụng **dài hạn**. Hệ số này không liên quan đến φb,cr ở Bảng 11.

Hệ số này không làm thay đổi kết quả của app. Theo 6.1.4.5, khi tính độ bền theo mô hình biến dạng phi tuyến, bê tông chịu nén dùng đặc trưng ứng với tải ngắn hạn. App dùng εb2 = 0,0035 cho cấp ≤ B60 và nội suy 0,0033–0,0028 cho B70–B100 theo 6.1.4.2. App không dùng Bảng 9, vì không tính độ võng hay độ cong dài hạn.

## 3. Mục 3.1 — Tính cắt theo tiết diện nghiêng

### Lỗi 1: miền C · Chấp nhận

Nguyên văn 8.1.3.3.1 (trang 72): "chiều dài hình chiếu C **trong công thức (91)** lấy không nhỏ hơn h0 và không lớn hơn 2h0". Giới hạn này chỉ áp cho C dùng trong Qsw. Trong (90), Qb tiếp tục giảm khi C tăng, tới cận dưới 0,5·φn·Rbt·b·h0 tại C = 3h0. App kiểm tra với Q không đổi dọc cọc, nên trường hợp nguy hiểm nhất phải xét tới C = 3h0.

Đã sửa:

- C được dò trong [h0; 3h0], kèm điểm tối ưu giải tích. C lớn hơn 3h0 không cho giá trị nhỏ hơn.
- Qsw = 0,75·qsw·C0, với C0 = min(C; 2h0).
- Khi không có đai, kết quả nay trùng với (94). Test đã đổi để kiểm tra điều này.

Ví dụ D1100 tại N = 1000 kN (đai 100 mm², Rsw = 240 MPa, sw = 80 mm):

| Trường hợp | Trước khi sửa | Sau khi sửa | (93) |
|---|---:|---:|---:|
| Không có đai | 365 kN | **243,6 kN** (C = 3h0) | 243,6 kN |
| Có đai, đạt (96) | 725 kN | **603,6 kN** (C = 3h0) | 483,6 kN |

Phản hồi Rev 01 viết rằng phương pháp tổng quát cao hơn (93) khoảng 1,5 lần khi không có đai. Nhận định đó sai theo cùng lỗi này và nay được rút lại: khi không có đai, hai cách cho cùng một giá trị.

### Lỗi 2: công thức (97) · Chấp nhận một phần

**Cận dưới 0,5·φn·Rbt·b·h0 — giữ nguyên.** Nguyên văn sau công thức (97) (trang 72): "và lấy giá trị này **có kể đến các điều kiện giới hạn như đối với công thức (90)**". Các giới hạn của (90) gồm cả cận dưới 0,5Rbt·b·h0. Vì vậy, việc kẹp cận dưới là theo đúng tiêu chuẩn, không phải lỗi.

Đề xuất bỏ cận dưới trái với câu này. Kết quả "đai thưa có kể (97) không nhỏ hơn trường hợp không có đai" là đúng về bản chất: thêm đai không làm giảm khả năng chịu cắt.

Với ví dụ D1100, đai thưa 10 mm², Rsw = 200 MPa (qsw = 25 N/mm < 0,25Rbt·b) cho 273,6 kN. Kết quả gồm Qb = 243,6 kN ở cận dưới và Qsw = 30 kN tại C = 2,67h0. Nếu bỏ cận dưới như đề xuất thì được 243,6 kN.

Do đó, dòng "Đai thưa" trong bảng D600 của báo cáo (đúng = 129,3 kN) không khớp với cách app tính, và chúng tôi giữ cách tính của app.

**φn trong (97) — chấp nhận.** 8.1.3.3.2 ghi φn nhân vào vế phải của (88), (90) và (94). Công thức (97) thay Qb của (90) và dùng giới hạn của (90). Vì vậy, (97) nay cũng nhân φn: Qb = φn·6·h0²·qsw/C.

**Ghi chú — chấp nhận.** Ghi chú cho đường Q-S và Q-L nay phân biệt ba trường hợp:

- không có đai: "Không tính đóng góp của đai";
- phương pháp tổng quát, không đạt (96): "Qb theo (97) kèm Qsw";
- điều kiện đơn giản, không đạt (96): "không tính đóng góp của đai".

Thuyết minh mục 1.6 có thêm C0, miền C ≤ 3h0, φn trong (97) và giải thích vì sao khi không có đai kết quả trùng (94).

## 4. Mục 3.2 — Thanh nằm trên biên Abt · Chấp nhận

Đã sửa: thanh nằm đúng trên biên Abt (|y − (h − r)| ≤ 10⁻⁶ mm) chỉ được kể **một nửa** diện tích vào As. Ví dụ PRC D600 (12Ø10,7 + 12Ø20) chịu kéo đúng tâm N = −2600 kN:

| Hướng vòng thép | Trước khi sửa | Sau khi sửa |
|---|---:|---:|
| phase = 0 | 0,325 mm | 0,337 mm |
| phase = 1 | 0,298 mm | 0,337 mm |

Con số của app khác báo cáo một chút (0,3458 / 0,3175 mm), có thể do khác số liệu vật liệu. Mức chênh 8,9 % theo hướng vòng thép thì đúng như báo cáo nêu.

Đã thêm test trong `tools/test-tension.mjs`: kéo đúng tâm cho cùng a_crc ở cả hai hướng.

φ3 nay dùng lực dọc N thực của tổ hợp, truyền thẳng vào hàm tính, thay cho `cr.N`. Kết quả không đổi, vì hai giá trị luôn bằng nhau.

## 5. Các mục nhỏ

1. **σce > +5 % (3.3.1).** Chấp nhận. Lời cảnh báo nay nói rõ hai ý:
   - về khả năng chịu lực, kết quả thiên về an toàn;
   - về dung sai sản phẩm theo TCVN 7888 mục 6.5, cọc không đạt cấp tải danh nghĩa, nên cần xem lại cấp tải hoặc cấu tạo thép và kiểm tra ứng suất nén bê tông khi truyền lực.
2. **9.2.3 (3.3.2).**
   - Ghi chú giai đoạn nén trước nay nói rõ đây là kiểm tra nén đúng tâm lý thuyết, chưa kể độ lệch tâm ngẫu nhiên ea và mô men do trọng lượng bản thân khi tháo khuôn.
   - Cường độ thép thường theo mác được gom về một hàm dùng chung (`passiveFy` trong `js/materials.js`).
3. **T1-3 (2.3).** Thuyết minh tab 7888, phần M–N cho phép của cọc PRC, nay ghi:
   - JP S-601-05 không quy định ứng suất cho phép của thép PC ở trạng thái này;
   - với tiết diện PRC khác cấu tạo của Japan Pile, người thiết kế cần kiểm tra thêm σp = σpe + Ep·Δεp không vượt giới hạn đàn hồi.
4. **μsp, σRC và nhánh 2 của thép PC (3.3.3, 3.3.4).** Thống nhất với nhận xét, không sửa.

## 6. Kiểm chứng

- `npm test` đạt toàn bộ. Test mới hoặc sửa:
  - phương pháp cắt tổng quát so với cực tiểu vét cạn trên [h0; 3h0] với C0 ≤ 2h0;
  - khi không có đai, kết quả trùng (94) tại C = 3h0;
  - nhánh (97) có φn và giới hạn của (90);
  - a_crc kéo đúng tâm không phụ thuộc hướng vòng thép.
- Đã kiểm tra trên trình duyệt (Chrome): xuất PDF và Excel của hai tab không lỗi; thuyết minh 5574 hiện công thức mới của mục 1.6.

## 7. Trạng thái sau Rev 02

| Mục | Trạng thái |
|---|---|
| T2-4 (cắt) | Đã sửa Lỗi 1 và φn. Giữ cận dưới của (97) theo nguyên văn tiêu chuẩn. |
| T2-1 (nứt) | Đã sửa |
| T2-3.2 | Đã đính chính trích dẫn |
| Các mục còn lại | Đóng |
