# Sức chịu tải vật liệu cọc bê tông ly tâm

Mở `index.html` qua máy chủ HTTP. Chọn tab **TCVN 7888:2014 · JIS** để tính theo bảng R5 hoặc **TCVN 5574:2018** để kiểm tra nén và uốn. Hai tab dùng chung cấu tạo cọc và thông tin báo cáo. Ứng dụng lưu dữ liệu trên trình duyệt. Liên kết chia sẻ chứa số liệu cả hai phương pháp và thông tin dự án.

## Tab TCVN 5574:2018

1. Xem [so sánh và giới hạn](SO-SANH.md). Chọn loại và đường kính cọc, hiệu chỉnh hình học theo bản vẽ.
2. Chọn cấp bê tông và loại thép. Ô xanh tự tra theo [nguồn vật liệu](SO-SANH.md#nguồn-tra-vật-liệu). Kiểm tra hệ số áp dụng cho Rb và nhập ứng suất sau hao tổn. Thép JIS D dùng giả thiết tính Rs theo (14) ngoài Bảng 13. Kiểm tra lại Es và căn cứ áp dụng trước khi dùng. Dữ liệu cũ có Rb giảm được giữ qua tỷ số Rb cũ trên Rb bảng, giá trị cao hơn bảng cần xác nhận lại hệ số.
3. Nhập lực nén N và |M| của cùng tổ hợp. Đọc điểm đỏ trên biểu đồ và kết quả kiểm tra theo Điều 9.2.4. Chỉ xét sức kháng tiết diện ngắn hạn, một vòng thép PC bám dính, uốn một phương. Cần kiểm tra riêng ổn định, cắt, nứt và địa kỹ thuật.
4. Xem trước và xuất báo cáo PDF hoặc Excel theo tab đang mở. Excel của tab 5574 chứa bảng kết quả tĩnh và 101 điểm N–M. Tính lại trong ứng dụng khi thay số liệu. Biến dạng trong Excel tính theo ‰, trong CSV là tỷ số không thứ nguyên.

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
| Uốn | Mcr, đường cong tương tác M-N cực hạn (16 điểm), Mu tại N = 0 |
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
