# Sức chịu tải vật liệu cọc bê tông ly tâm

Mở `index.html` qua máy chủ HTTP. Chọn tab **TCVN 7888:2014 · JIS** để tính theo bảng R5 hoặc **TCVN 5574:2018** để kiểm tra nén và uốn. Hai tab dùng chung cấu tạo cọc và thông tin báo cáo. Ứng dụng lưu dữ liệu trên trình duyệt. Liên kết chia sẻ chứa số liệu cả hai phương pháp và thông tin dự án.

## Cách nhập lực kéo

Ví dụ cọc chịu kéo 200 kN và mô men 30 kN·m, nhập N = −200 và |M| = 30. Dùng dấu trừ trên bàn phím. Chỉ N có dấu. Để kiểm tra kéo đúng tâm, nhập |M| = 0. Giá trị sức kéo T được trình bày theo độ lớn dương.

- Tab 7888 · JIS có một điểm kiểm tra N–M riêng theo mô hình Excel R5. Theo dõi cả kết quả so với đường bao và mốc mất nén trước Ts. Không lấy giới hạn thép làm tải kéo cho phép của cọc.
- Tab 5574 nhận N âm cho cả TTGH I, TTGH II, tải ngắn hạn và dài hạn. Biểu đồ có phần phóng to miền kéo. Kiểm tra riêng các mốc kéo đúng tâm (52), (165) và xem [phạm vi áp dụng](SO-SANH.md#miền-chịu-kéo).
- Kiểm tra riêng neo thép, nối cọc, đầu cọc và sức kháng nhổ của nền. Đường bao vật liệu chưa kiểm tra các điều kiện này.

## PRC trong tab 5574

Đặt số thanh thường bằng 0 cho PHC. Với PRC, nhập một vòng thép thường có đủ neo ở tiết diện xét. Để trống đường kính vòng nếu cùng vòng PC. Chọn thanh ở đỉnh theo hướng uốn thực tế. Hình vẽ dùng màu cam cho thép thường. Không tự cộng thép gia cường đầu cọc cho cả thân. Tab R5 bỏ qua vòng thép thường.

Nút nạp PRC D1100 thay 22 trong 44 thanh PC bằng 22Ø16 CB400-V chạy suốt thân. Còn 22 PC Ø12,6 xen kẽ RC trên vòng Ø980. Thao tác đặt lại dữ liệu tab 5574 và hình học chung, đưa toàn bộ tải về 0. Cốt gia cường cục bộ đầu cọc không được tính ở giữa thân.

[PHC](phc1100.html) và [PRC](prc1100.html) là hai ví dụ tĩnh Ø1100. Tạo lại bằng `node tools/phc1100.mjs`. Cấp B60, σsp 850 MPa, ứng suất ban đầu của RC bằng 0, tổ hợp nội lực, bề rộng nứt cho phép và kích thước quy đổi kiểm tra cắt chỉ dùng để thử.

## Tab TCVN 5574:2018

1. Xem [so sánh và giới hạn](SO-SANH.md). Chọn loại và đường kính cọc, hiệu chỉnh hình học theo bản vẽ.
2. Chọn cấp bê tông và loại thép. Ô xanh tự tra theo [nguồn vật liệu](SO-SANH.md#nguồn-tra-vật-liệu). Kiểm tra hệ số áp dụng cho Rb và nhập ứng suất sau hao tổn. Thép JIS D dùng giả thiết tính Rs theo (14) ngoài Bảng 13. Kiểm tra lại Es và căn cứ áp dụng trước khi dùng. Dữ liệu cũ có Rb giảm được giữ qua tỷ số Rb cũ trên Rb bảng, giá trị cao hơn bảng cần xác nhận lại hệ số.
3. Dùng σsp hữu hiệu hoặc nhập ứng suất ban đầu cùng các mục hao tổn. Dữ liệu căng trên bệ giả định một nhóm đồng tâm, truyền lực khi không có mô men. Điền Rbp nếu cần kiểm tra ứng suất khi truyền. Với JIS cần số liệu chùng từ hồ sơ.
4. Chọn **Nhập tổ hợp tải trọng** và thêm dòng theo từng trạng thái. IS và IL là TTGH I ngắn và dài hạn, mỗi dòng có N, |M| và |Q|. Với TTGH II, nhập cặp N, |M| toàn phần và cặp N, |M| duy trì tương ứng trên cùng dòng. Phần duy trì để trống được hiểu bằng 0. N âm biểu thị kéo, N dương biểu thị nén. Xét uốn một phương. Các tải duy trì phải cùng hướng uốn với tải toàn phần. Cần xác nhận hệ số tải theo 9.3.1.3. Nhập giới hạn vết nứt theo hồ sơ. Để trống khi chưa xác định.
5. Nhập b và h₀ quy đổi đã được xác nhận cho vành khăn để dựng N–Q. Q ngắn và dài đi cùng N của TTGH I tương ứng. Kiểm tra cắt theo (93) ở xa gối. Xem giới hạn trong SO-SANH.md.
6. Ô tải để trống tính bằng 0. Dòng toàn 0 được bỏ qua. Khi chưa có tải hoặc bấm **Đặt tất cả tải về 0**, chỉ xuất biểu đồ thiết kế kèm nhận dạng tiết diện. Excel và CSV có tọa độ đường cong. Chưa đủ b và h₀ thì không vẽ N–Q. Đường W cần giới hạn nứt và nghiệm trong miền tính.
7. Khi có tải, mã từng dòng xuất hiện trên biểu đồ và trong bảng kiểm tra. PDF hiển thị biểu đồ. Excel có bảng tổ hợp, Checks và các trang tọa độ riêng. CSV xuất theo từng đường. S và L chỉ ngắn hạn và dài hạn. I chỉ sức kháng, II chỉ hình thành nứt, W chỉ giới hạn bề rộng nứt, Q chỉ cắt. Biến dạng trong Excel tính theo ‰, trong CSV là tỷ số không thứ nguyên.

Đường dẫn `index.html#method=5574` vào thẳng tab mới. Đường dẫn cũ `5574.html` tự chuyển về tab này.

## Tab TCVN 7888:2014 · JIS

Ứng dụng web tính sức chịu tải theo vật liệu của cọc bê tông ly tâm ứng lực trước (PC/PHC)
theo TCVN 7888:2014 và xuất báo cáo **PDF** hoặc **Excel** (tiếng Việt hoặc tiếng Anh).
Chạy hoàn toàn trên trình duyệt: không cần cài đặt, không có máy chủ, số liệu không gửi đi đâu.

Bản web được chuyển từ bảng tính `SCTVL coc ly tam theo TCVN7888 R5` (sheet *Bang tinh*,
*Bang tra*, *M-N Curves*, *TM*, *Report_E* và macro Goal Seek tính Mu).

## Tính được gì

| Nhóm | Đại lượng |
|---|---|
| Hình học | Di, Ao, Ap, Ac, n, Ie, Ze, I, So |
| Ứng suất trước | σpi, σpt, σcpt, tổn hao do chùng Δσr, do co ngót – từ biến Δσpψ, σpe, σce |
| Dọc trục | Ral, Ras, Pmax, Ts |
| Cắt | Qs (công thức Hiệp hội Bê tông Nhật Bản) |
| Uốn | Mcr, đường cong tương tác M-N cực hạn (16 điểm Excel và 12 điểm bổ sung phía kéo), Mu tại N = 0 |
| Cẩu lắp, vận chuyển | M1 (móc C hai đầu), M2 (xếp chồng kê L/5), M3 (cẩu 1 điểm L/3) |
| Kiểm tra với TCVN 7888 | σce, Mcr, Mu/Mcr, Qs so với bảng quy định theo cấp tải A / AB / B / C |

Mu được tính như macro của file gốc: thép quy đổi thành 40 thanh trên vòng Dp, khối ứng suất
bê tông 0.85σcu trên chiều sâu 0.9x, εcu = 0.003; với mỗi lực dọc N tìm trục trung hoà x
(file Excel dùng Goal Seek, bản web dùng phương pháp chia đôi).

## Cách dùng

1. Chọn loại cọc (A, AB, B, C) và đường kính. Chiều dày thành, Dp, số thanh và đường kính thép
   để trống thì lấy theo bảng thông số cọc điển hình TCVN 7888; nhập số để thay đổi.
2. Chọn PC, PHC hoặc NPH để lấy cường độ tối thiểu theo TCVN 7888 mục 6.2. Chọn thép JIS theo Bảng 4 JIS G 3137 hoặc nhập theo hồ sơ.
3. Chọn ngôn ngữ báo cáo, bấm **Xuất PDF** hoặc **Xuất Excel**.
4. **Sao chép liên kết** tạo đường dẫn chứa số liệu đang nhập để gửi cho người khác.

File Excel xuất ra có 3 sheet: *Tong hop* (kết quả), *Bang tinh* (giữ công thức — sửa ô đỏ là
tính lại) và *M-N*. Mu lấy từ sheet M-N nên không tự cập nhật khi đổi số liệu trong Excel.

## Đưa lên GitHub Pages

1. Giải nén `GitHub-Pages.zip` rồi đưa nội dung bên trong lên thư mục gốc của kho GitHub. Giữ nguyên cấu trúc thư mục. Gói triển khai không chứa `Ref/`.
2. Vào **Settings → Pages**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
3. Sau vài phút trang chạy tại `https://<tài-khoản>.github.io/<tên-repo>/`.

Chạy thử trên máy: mở một máy chủ tĩnh trong thư mục này rồi vào `http://localhost:8000`
(ví dụ `uv run python -m http.server 8000`). Không mở trực tiếp `index.html` bằng `file://`
vì trình duyệt chặn ES module.

## Kiểm thử

```
npm test
```

So khớp 30 đại lượng và cả 16 điểm đường cong M-N với giá trị Excel gốc
(cọc loại A, D400, t = 75), và kiểm tra mọi tổ hợp loại cọc × đường kính trong bảng tra đều giải được.

## Cấu trúc

```
index.html            giao diện
css/style.css
js/materials.js       bảng cường độ bê tông và thép
js/data.js            bảng tra TCVN 7888 (sheet Bang tra)
js/calc.js            tính toán + đường cong M-N (sheet Bang tinh, M-N Curves, macro)
js/vn.js              mô hình tiết diện theo TCVN 5574
js/view5574.js        bảng tính và báo cáo TCVN 5574
js/rows.js            danh mục dòng bảng tính, công thức Excel
js/report.js          nội dung báo cáo Việt / Anh (sheet TM, Report_E)
js/figures.js         hình mặt cắt cọc, biểu đồ M-N (SVG + PDF)
js/render-html.js     xem trước báo cáo
js/render-pdf.js      xuất PDF (jsPDF)
js/export-xlsx.js     xuất Excel (ExcelJS)
vendor/               jsPDF (MIT), ExcelJS (MIT)
fonts/                Open Sans (Apache 2.0)
tools/test_calc.mjs   kiểm thử so với Excel
tools/test5574.mjs    kiểm tra nén đều, hội tụ, hình học chung và báo cáo
```

Kết quả chỉ mang tính tham khảo; người thiết kế chịu trách nhiệm kiểm tra.
