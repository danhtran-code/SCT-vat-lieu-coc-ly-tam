# Sức chịu tải vật liệu cọc bê tông ly tâm

**Mở ứng dụng:**

- Cloudflare: https://sct-vat-lieu-coc-ly-tam.danhtran-code.workers.dev
- GitHub Pages: https://danhtran-code.github.io/SCT-vat-lieu-coc-ly-tam/
- Mã nguồn: https://github.com/danhtran-code/SCT-vat-lieu-coc-ly-tam

Hai trang chạy cùng một bản, tự cập nhật mỗi khi đẩy lên nhánh main.

Mở `index.html` qua máy chủ HTTP. Chọn tab **TCVN 7888:2014 · JIS** để tính theo TCVN 7888 và JIS A 5373 (JP S-601-05 cho PRC) hoặc **TCVN 5574:2018** để kiểm tra nén và uốn. Hai tab dùng chung cấu tạo cọc và thông tin báo cáo. Ứng dụng lưu dữ liệu trên trình duyệt. Liên kết chia sẻ chứa số liệu cả hai phương pháp và thông tin dự án.

## Cách nhập lực kéo

Ví dụ cọc chịu kéo 200 kN và mô men 30 kN·m, nhập N = −200 và |M| = 30. Dùng dấu trừ trên bàn phím. Chỉ N có dấu. Để kiểm tra kéo đúng tâm, nhập |M| = 0. Giá trị sức kéo T được trình bày theo độ lớn dương.

- Tab 7888 · JIS có một điểm kiểm tra N–M riêng theo đường M–N JIS. Theo dõi cả kết quả so với đường bao và mốc mất nén trước Ts. Không lấy giới hạn thép làm tải kéo cho phép của cọc.
- Tab 5574 nhận N âm cho cả TTGH I, TTGH II, tải ngắn hạn và dài hạn. Biểu đồ có phần phóng to miền kéo. Kiểm tra riêng các mốc kéo đúng tâm (52), (165) và xem [phạm vi áp dụng](SO-SANH.md#miền-chịu-kéo).
- Kiểm tra riêng neo thép, nối cọc, đầu cọc và sức kháng nhổ của nền. Đường bao vật liệu chưa kiểm tra các điều kiện này.

## Cọc PRC

Chọn chủng loại **PRC** thì mới hiện nhóm thép thường; PC và PHC không tính thép thường. Với PRC, nhập một vòng thép thường có đủ neo ở tiết diện xét. Để trống đường kính vòng nếu cùng vòng PC. Chọn thanh ở đỉnh theo hướng uốn thực tế. Hình vẽ dùng màu cam cho thép thường. Không tự cộng thép gia cường đầu cọc cho cả thân. Ô thép thường dùng chung cho hai tab. Tab TCVN 7888 · JIS tính PRC theo JP S-601-05 (Japan Pile): ứng suất trước dùng tiết diện quy đổi A_c,r = A_c + n_r·A_r, I_e và A_e cộng (n_r − 1)·A_r, M–N cực hạn có thép thường đàn – dẻo lý tưởng σry (300, 345 hoặc 400 MPa theo mác CB300-V, SD345, CB400-V), quy đổi thành ống mỏng nên không phụ thuộc hướng uốn. Đối chiếu ví dụ PRC D400 của file MNQ-PRC-Pile-JPP: lệch M–N ≤ 0,22 % khi dùng cùng σ thép thường (file Nhật lấy σru = 570 MPa cho CB400-V; app theo Hình 3 JP S-601-05 dùng giới hạn chảy). TCVN 7888 không quy định PRC nên app không so sánh với Bảng 1; R_al theo Phụ lục B không kể thép thường.

Nút nạp PRC D1100 thay 22 trong 44 thanh PC bằng 22Ø16 CB400-V chạy suốt thân. Còn 22 PC Ø12,6 xen kẽ RC trên vòng Ø980. Thao tác đặt lại dữ liệu tab 5574 và hình học chung, đưa toàn bộ tải về 0. Cốt gia cường cục bộ đầu cọc không được tính ở giữa thân.

[PHC](phc1100.html) và [PRC](prc1100.html) là hai ví dụ tĩnh Ø1100. Tạo lại bằng `node tools/phc1100.mjs`. Cấp B60, σsp 850 MPa, ứng suất ban đầu của RC bằng 0, tổ hợp nội lực, bề rộng nứt cho phép và kích thước quy đổi kiểm tra cắt chỉ dùng để thử.

## M–N cho phép dài hạn và ngắn hạn

Biểu đồ M–N của tab TCVN 7888 · JIS có thêm hai đường cho phép theo JP S-601-05 (cũng là cách tính Mal, Mas, Nal của catalog Japan Pile):

- PC, PHC: tiết diện quy đổi đàn hồi không nứt, Ma = min(Ze(σca − σce − N/Ae), Ze(σce + N/Ae + σta));
- PRC: mô hình thớ như M–N cực hạn nhưng vật liệu đàn hồi, bỏ qua bê tông chịu kéo; đạt khi bê tông nén tới σca hoặc thép thường kéo tới σra;
- σca = σcu/α (α như Ral của TCVN 7888 Phụ lục B) dài hạn, 2σca ngắn hạn; σta = σce/4 và σce/2; σra = 215 MPa dài hạn (195 với CB300-V và SD345 từ D29), σry ngắn hạn.

So với catalog: JP-CPRC Mal, Mas lệch 0–3 %; JP-PHC lệch tới 7 % ở D300 do catalog làm tròn số nguyên và tới 5 % ở vài cọc thành dày. Nal của JP-PHC lệch dưới 2 %. Tọa độ hai đường có trong sheet M-N của file Excel và file CSV.

## Danh mục cọc tham khảo JPP

Ô **Cọc chuẩn** (tab TCVN 7888 · JIS) liệt kê các cọc của catalog Japan Pile cùng đường kính đang chọn: JP-PHC/ST (JIS A 5373; Fc 85/105/123; loại A, B, C, AH, BH, CH; thành chuẩn, dày, siêu dày; D300–1200) và phần PRC của JP-CPRC (Fc 85/105; loại I–VI; D300–1000). Tổng cộng 301 cọc. Chọn một cọc để điền hình học, thép PC và thép thường, Fc, σce theo catalog. Muốn sửa tiếp thì nhập đè vào các ô. Các hệ số đã chọn để tính lại khớp catalog:

- σbt = 7,5 MPa (JP-PHC) và 6,5 MPa (JP-CPRC), suy ra từ Mc = (σbt + σce)·Ze;
- kt = 5,5/Fc: Qu của JP-PHC ứng với σt' = 5,5 MPa (Qal, Qas ứng với 2,4 và 3,6 MPa);
- εcu = 0,003 (JP-PHC) và 0,0035 (JP-CPRC, JP S-601-05 Bảng 1);
- σce lấy theo catalog qua ô **σce theo hồ sơ**. Để trống ô này thì σce tính theo hao tổn. Khi nhập, σpe = σce·Ac,r/Ap;
- catalog JP-CPRC không ghi PCD: lấy PCD của JP-PHC cùng D, đường kính vòng thép thường Dr suy ngược từ Ie;
- thép thường JP-CPRC dùng SD345 (σry = 345 MPa; tab 5574 quy đổi Rs = 300 MPa).

Khi chọn cọc JPP, trên web so sánh Mcr, Mu và Qs (chỉ JP-PHC) so với giá trị catalog: đạt khi tỷ số ≥ 0,95 (sai số 5 %). σce vẫn không được thấp hơn quá 5 %. Ral của app theo TCVN 7888 Phụ lục B, khác Nal của catalog (Nal = (σca − σce)·Ae), nên chỉ để đối chiếu. Kết quả với toàn bộ 301 cọc: Mcr/Mc = 0,978–1,014, Mu/Mu catalog = 0,964–1,018, Qs/Qu = 0,982–1,005.

Dữ liệu ở `js/jpp-data.js`, trích từ hai file PDF catalog (không đưa lên repo) bằng:

```bash
uv run --no-project --with pymupdf python -I tools/extract_jpp.py Ref/JP-PHC_ST.pdf Ref/cprc.pdf
```

## Đọc bản vẽ cọc

Ô **Đọc bản vẽ** ở đầu biểu mẫu nhận tệp PDF (bản số xuất từ AutoCAD hoặc bản scan) hay ảnh, rồi lấy thông số cọc để nhập vào tab TCVN 7888 · JIS.

- Chữ được nhận dạng ngay trong trình duyệt (pdf.js và Tesseract.js, tiếng Việt và tiếng Anh). Tệp không gửi đi đâu. Lần đầu dùng sẽ tải khoảng 14 MB bộ nhận dạng.
- PDF có sẵn lớp chữ dùng được thì đọc lớp chữ, không chạy nhận dạng. Chữ được ghép dòng theo hướng hiển thị của trang (kể cả trang lưu xoay 90°/270°), ghi chú dồn một dòng được tách theo mục. PDF AutoCAD chữ SHX và bản scan thì nhận dạng từ ảnh trang vẽ ở 250 dpi. Ảnh được làm sạch trước khi đọc: lấy ngưỡng đen trắng, xóa đường kẻ bảng. Nếu đọc cả trang chưa ra hàng số liệu của bảng thông số, trang dưới tiêu đề "KÍCH THƯỚC / DIMENSION" được cắt dải để đọc lại. Dòng ghi chú thép chủ bị sót số lượng thì được phóng to để đọc lại.
- Mỗi trang mất khoảng 6–9 s (A3, A4), riêng bản A1 khoảng 20 s. Với hồ sơ nhiều trang, nên ghi các trang cần đọc, ví dụ `6` hoặc `3-5, 8`.
- Thông số được lấy theo thứ tự: bảng thông số cọc (Do, Dp, Di, t, loại, ØPC, số thanh), ký hiệu cọc (PHC-A400, PC-B500, PHC D600/400 loại A…), rồi ghi chú chữ (18 thanh Ø7,1, cường độ bê tông, σpu, σpy). OCR hay mất dấu thập phân (7.1 đọc thành 71), nên đường kính thép được khớp về cỡ thép PC chuẩn.
- Thông số bản vẽ không thể hiện thì lấy mặc định theo chuẩn và tô vàng trong bảng kết quả, rê chuột để xem nguồn:
  - t, Dp: cấu tạo dùng nhiều nhất của đường kính đó trong danh mục cọc của dự án bản vẽ cọc (`js/pile-std.js`, sinh bằng `tools/prep_pile_std.mjs`);
  - số thanh và ØPC: bảng cấu tạo TCVN 7888 theo loại cọc;
  - σcu: 80 MPa cho PHC, 60 MPa cho PC;
  - thép PC: JIS G 3137 loại D (σpu 1420, σpy 1275 MPa);
  - chủng loại và cấp tải không đọc được thì giả định PHC loại A.
- Bản vẽ có nhiều loại cọc thì bảng liệt kê từng loại. Người dùng sửa ô, bỏ chọn hay thêm cọc, rồi bấm **Nhập** để đưa một cọc vào biểu mẫu, hoặc **Xuất thuyết minh các cọc đã chọn** để ra một PDF gồm: bảng thống kê các loại cọc, bảng kết quả chính, danh sách thông số lấy mặc định, và phụ lục thuyết minh đầy đủ cho từng cọc.
- Thép thường của cọc PRC chưa đọc từ bản vẽ: nhập tay sau khi bấm Nhập. Bản vẽ trình bày khác mẫu thông thường có thể phải sửa tay. Nên đối chiếu với phần "Xem chữ nhận dạng".

## Thuyết minh PDF

Thuyết minh trình bày theo thứ tự: **1. Cơ sở lý thuyết** (chỉ công thức), **2. Thông số đầu vào** (hình tiết diện, bảng hình học – vật liệu, bảng hệ số, bảng giá trị tham chiếu TCVN 7888 hoặc catalog JPP), **3. Kết quả** (bảng đặc trưng tiết diện, ứng suất trước, bảng sức chịu tải có cột yêu cầu – tỷ số – đánh giá, biểu đồ và bảng M–N, cẩu lắp, so sánh với catalog JPP), **4. Kết luận**. Thuyết minh chỉ trình bày kết quả tính. Đánh giá chỉ có ở mục cẩu lắp, vận chuyển và ở điểm nội lực N–M khi người dùng nhập. Các so sánh với TCVN 7888 Bảng 1 hay catalog JPP (Mcr, Mu, Qs, σce) chỉ hiện trên web để xem, cùng bảng diễn giải từng ô công thức.

Thuyết minh tab TCVN 5574 theo cùng bố cục. Phần cơ sở lý thuyết ghi điều khoản và số hiệu công thức TCVN 5574:2018: vật liệu (6.1, 6.2), ứng suất trước (9.1, 9.2.1.6), TTGH I (9.2.4, (52)), hình thành nứt (9.3.2.2, (165) với Ncrc = Rbt,ser·Ared + P), bề rộng nứt ((156), (157), (166), (174), (175), σs ≤ Rs,ser − σsp theo 9.3.2.3), cắt ((88), (93)–(98), φn 8.1.3.3.2) và Qu tham khảo theo công thức Nhật. Mục kết quả gồm bảng giới hạn tiết diện, các biểu đồ N–M (I-S, I-L và một đường nứt II, vì theo 6.1.4.6 ngưỡng nứt không phụ thuộc thời hạn tải), bề rộng nứt W và N–Q (Q-S, Q-L, Q-JIS). Mỗi biểu đồ kèm bảng giá trị tại các điểm đặc biệt: đầu kéo, tại N = 0, giá trị lớn nhất và N tương ứng, đầu nén. Đánh giá Đạt/Vượt chỉ có khi nhập tổ hợp nội lực. Tọa độ các đường và biểu đồ từng đường riêng có trong file Excel và trên web.

## Tab TCVN 5574:2018

1. Xem [so sánh và giới hạn](SO-SANH.md). Chọn loại và đường kính cọc, hiệu chỉnh hình học theo bản vẽ.
2. Chọn cấp bê tông và loại thép. Ô xanh tự tra theo [nguồn vật liệu](SO-SANH.md#nguồn-tra-vật-liệu). Kiểm tra hệ số áp dụng cho Rb và nhập ứng suất sau hao tổn. Thép JIS D dùng giả thiết tính Rs theo (14) ngoài Bảng 13. Kiểm tra lại Es và căn cứ áp dụng trước khi dùng. Dữ liệu cũ có Rb giảm được giữ qua tỷ số Rb cũ trên Rb bảng, giá trị cao hơn bảng cần xác nhận lại hệ số.
3. Dùng σsp hữu hiệu hoặc nhập ứng suất ban đầu cùng các mục hao tổn. Dữ liệu căng trên bệ giả định một nhóm đồng tâm, truyền lực khi không có mô men. Điền Rbp để kiểm tra giai đoạn truyền lực: σbp ≤ 0,7Rbp hoặc 0,9Rbp (9.1.11) và độ bền nén trước Np = (1,1σsp(1) − 330)·Ap ≤ Rb(Rbp)·Ac + min(Rsc; 330)·As (9.2.3, (224)). Với JIS cần số liệu chùng từ hồ sơ. Ô **Eb theo hồ sơ** thay Eb Bảng 10 khi có số liệu thí nghiệm (ví dụ bê tông chưng áp). σsp của TCVN 5574 chưa trừ co ngắn đàn hồi, khác σpe của tab 7888. Thép PC theo biểu đồ ba đoạn, cho phép γsp·σsp tới 1,1Rs và chịu nén đến Rsc (400 MPa ngắn hạn, 500 MPa dài hạn, Bảng 13); thép thường PRC có nén ban đầu σRC ở cả TTGH I.
4. Chọn **Nhập tổ hợp tải trọng** và thêm dòng theo từng trạng thái. IS và IL là TTGH I ngắn và dài hạn, mỗi dòng có N, |M| và |Q|. Với TTGH II, nhập cặp N, |M| toàn phần và cặp N, |M| duy trì tương ứng trên cùng dòng. Phần duy trì để trống được hiểu bằng 0. N âm biểu thị kéo, N dương biểu thị nén. Xét uốn một phương. Các tải duy trì phải cùng hướng uốn với tải toàn phần. Cần xác nhận hệ số tải theo 9.3.1.3. Nhập giới hạn vết nứt theo hồ sơ. Để trống khi chưa xác định.
5. b và h₀ để trống thì lấy quy đổi vành khăn theo JP S-601-05 (b = 0,8·be, h₀ = 7/8·(D − t/2)). Có thể chọn quy đổi b = 2t, h₀ = D/2 + Dp/π. Q ngắn và dài đi cùng N của TTGH I tương ứng. Mặc định tính cắt theo tiết diện nghiêng (89)–(92), (96)–(98) với C nguy hiểm nhất trong [h₀; 3h₀]. C₀ trong Qsw (91) giới hạn [h₀; 2h₀]. Qb theo (97) nhân φn và giới hạn như (90). Khi không có đai, kết quả trùng điều kiện đơn giản (93), vốn cũng chọn được và thiên về an toàn gần gối. Đai chỉ được kể khi bước đai ≤ min(0,5h₀; 300 mm), 250 mm với B70–B100 (10.3.4.3). Biểu đồ N–Q có thêm đường nét đứt **Q-JIS**: Qu tham khảo theo dạng công thức JP S-601-05 (4.5). Mặc định dùng thông số TCVN 5574 ở TTGH I: Fc = Rb, wσy = Rsw, σe = 0,9·P/Ared, thiếu đai thì bỏ số hạng đai như (93). Chọn "Theo file Nhật" để so với file JP (Fc = σcu ≤ 85 MPa, thiếu đai lấy pw·wσy nhỏ nhất (4.2)). M/Qd mặc định 1. Tổ hợp ngắn hạn có dòng so với Qu JIS. Q-JIS chỉ để tham khảo, không thay (88), (93). Xem giới hạn trong SO-SANH.md.
6. Ô tải để trống tính bằng 0. Dòng toàn 0 được bỏ qua. Khi chưa có tải hoặc bấm **Đặt tất cả tải về 0**, chỉ xuất biểu đồ thiết kế kèm nhận dạng tiết diện. Excel và CSV có tọa độ đường cong. Đường W cần giới hạn nứt và nghiệm trong miền tính.
7. Khi có tải, mã từng dòng xuất hiện trên biểu đồ và trong bảng kiểm tra. PDF hiển thị biểu đồ. Excel có bảng tổ hợp, Checks và các trang tọa độ riêng. CSV xuất theo từng đường. S và L chỉ ngắn hạn và dài hạn. I chỉ sức kháng, II chỉ hình thành nứt, W chỉ giới hạn bề rộng nứt, Q chỉ cắt. Biến dạng trong Excel tính theo ‰, trong CSV là tỷ số không thứ nguyên.

Đường dẫn `index.html#method=5574` vào thẳng tab mới. Đường dẫn cũ `5574.html` tự chuyển về tab này.

## Tab TCVN 7888:2014 · JIS

Ứng dụng web tính sức chịu tải theo vật liệu của cọc bê tông ly tâm ứng lực trước (PC/PHC)
theo TCVN 7888:2014 và xuất báo cáo **PDF** hoặc **Excel** (tiếng Việt hoặc tiếng Anh).
Chạy hoàn toàn trên trình duyệt: không cần cài đặt, không có máy chủ, số liệu không gửi đi đâu.

Bản web được chuyển từ bảng tính `SCTVL coc ly tam theo TCVN7888 R5` (sheet *Bang tinh*,
*Bang tra*, *TM*, *Report_E*). Riêng đường cong M-N và Mu tính lại theo JIS A 5373 / COPITA
(xem dưới), không theo sheet *M-N Curves* của file gốc.

## Tính được gì

| Nhóm | Đại lượng |
|---|---|
| Hình học | Di, Ao, Ap, Ac, n, Ie, Ze, I, So |
| Ứng suất trước | σpi, σpt, σcpt, tổn hao do chùng Δσr, do co ngót – từ biến Δσpψ, σpe, σce |
| Dọc trục | Ral, Ras, Pmax, Ts |
| Cắt | Qs (công thức Hiệp hội Bê tông Nhật Bản) |
| Uốn | Mcr, đường nứt Mcr(N) = Mcr + N·Ze/Ae (JIS A 5373 E.1), đường cong tương tác M-N cực hạn (từ kéo đều tới nén đều), Mu tại N = 0 |
| Cẩu lắp, vận chuyển | M1 (móc C hai đầu), M2 (xếp chồng kê L/5), M3 (cẩu 1 điểm L/3) |
| Kiểm tra với TCVN 7888 | σce (mục 6.5: dưới −5 % là không đạt, trên +5 % có cảnh báo), Mcr, Mu ≥ k·Mcr (Bảng 1, mục 6.6), Qs so với Bảng 1 chỉ cho PHC (chú thích Bảng 1), cảnh báo lớp bảo vệ thép PC theo mục 6.3.3 |

Mu và đường cong M-N tính theo cách dùng cho cọc bê tông đúc sẵn của JIS A 5373 (Phụ lục E,
cũng là nguồn của TCVN 7888 Bảng 5) và sổ tay COPITA 2009:

- tiết diện phẳng, bê tông không chịu kéo;
- bê tông song tuyến: tăng theo Ec tới σcu (không có hệ số 0,85), giữ σcu tới εcu.
  εcu để trống thì lấy 0,0025 (PHC Fc85, PC) hoặc 0,00265 (σcu ≥ 105);
- thép PC ba đoạn: Ep tới σpy, tuyến tính tới σpu tại ε = 0,015, giữ σpu tới εpu = 0,05;
- ứng suất trước xét bằng dời gốc: thép kéo sẵn σpe/Ep, bê tông nén sẵn σce/Ec;
- cực hạn khi thớ bê tông nén ngoài cùng đạt εcu hoặc thép PC đạt εpu;
- không dùng hệ số vật liệu (γm = 1). Thép quy đổi thành 40 thanh trên vòng Dp.

Với các tiết diện tra bảng, mô men dưới lực nén N1, N2, N3 bằng 1,00–1,12 lần giá trị
JIS A 5373 / TCVN 7888 Bảng 5 (trung bình 1,05).

Ie = π/64·(Do⁴ − Di⁴) + (n − 1)/2·Ap·rp² (JP S-601-05 (1-3)); file Excel R5 gốc dùng n/2 nên Ie, Mcr của app thấp hơn R5 khoảng 0,5–1,3 %. Hệ số kRa nhân vào Ral trên web, thuyết minh và Excel; Excel chọn α theo chủng loại (PC 4, PHC 3,5). Bảng cấu tạo tự điền là bảng tham khảo theo thực tế sản xuất, một số cỡ có t lớn hơn Bảng 1.

Điểm nội lực N–M nhập ở tab 7888 được so với đường cực hạn (γm = 1, phá hoại danh nghĩa) và với đường cho phép dài hạn Mal, ngắn hạn Mas tại cùng N.

Kiểm tra Mu theo TCVN 7888 mục 6.6: Mu ≥ k·Mcr, với Mcr lấy ở Bảng 1 (k = 1,5 / 1,65 / 1,8 / 2,0).
File Excel gốc so với Mcr tính toán đã nhân 0,8, có thể cho kết quả đạt sai.

## Cách dùng

1. Chọn chủng loại (PC, PHC, PRC), đường kính và loại cọc. App tự điền cấu tạo theo cọc chuẩn:
   PC, PHC theo bảng thông số cọc điển hình TCVN 7888 (loại A, AB, B, C) hoặc một cọc JP-PHC/ST;
   PRC theo catalog JP-CPRC (D300–1000; ngoài khoảng này lấy thép PC theo TCVN 7888 và nhập thép thường).
   Sửa từng ô nếu cần.
2. Cường độ bê tông mặc định là giá trị tối thiểu theo TCVN 7888 mục 6.2 (PC 60, PHC/PRC 80 MPa); chọn "Nhập theo hồ sơ" để nhập khác. Chọn thép JIS theo Bảng 4 JIS G 3137 hoặc nhập theo hồ sơ.
3. Chọn ngôn ngữ báo cáo, bấm **Xuất PDF** hoặc **Xuất Excel**.
4. **Sao chép liên kết** tạo đường dẫn chứa số liệu đang nhập để gửi cho người khác.

File Excel xuất ra có 3 sheet: *Tong hop* (kết quả), *Bang tinh* (giữ công thức — sửa ô đỏ là
tính lại) và *M-N*. Mu lấy từ sheet M-N nên không tự cập nhật khi đổi số liệu trong Excel.

## Đưa lên GitHub Pages

1. Giải nén `GitHub-Pages.zip` rồi đưa nội dung bên trong lên thư mục gốc của kho GitHub. Giữ nguyên cấu trúc thư mục. Gói triển khai không chứa `Ref/`.
2. Vào **Settings → Pages**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
3. Sau vài phút trang chạy tại `https://<tài-khoản>.github.io/<tên-repo>/`.

**Mỗi lần sửa JS/CSS, chạy `npm run stamp` trước khi commit** (`npm test` báo lỗi nếu quên).
Lệnh này gắn hash nội dung vào đường dẫn từng tệp (import map trong `index.html`) và ghi
`version.json`. GitHub Pages cho trình duyệt giữ tệp 10 phút; nhờ dấu phiên bản, trình duyệt
không dùng lẫn module cũ, và trang tự tải lại một lần khi thấy `version.json` mới hơn.

Chạy thử trên máy: mở một máy chủ tĩnh trong thư mục này rồi vào `http://localhost:8000`
(ví dụ `uv run python -m http.server 8000`). Không mở trực tiếp `index.html` bằng `file://`
vì trình duyệt chặn ES module.

## Kiểm thử

```
npm test
```

So khớp các đại lượng của sheet *Bang tinh* với giá trị Excel gốc (cọc loại A, D400, t = 75),
so mô men dưới lực nén N1–N3 với bảng JIS A 5373 E.1, kiểm tra cân bằng trên đường cong M-N,
và kiểm tra mọi tổ hợp loại cọc × đường kính trong bảng tra đều giải được.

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
js/drawing.js         đọc thông số cọc từ chữ nhận dạng, mặc định theo chuẩn
js/ocr.js             vẽ trang PDF, làm sạch ảnh, nhận dạng chữ trong trình duyệt
js/drawing-ui.js      hộp thoại đọc bản vẽ
js/multi-report.js    thuyết minh nhiều loại cọc
js/pile-std.js        cấu tạo phổ biến theo đường kính (từ danh mục cọc)
vendor/               jsPDF (MIT), ExcelJS (MIT), pdf.js 4.10 (Apache 2.0), Tesseract.js 5.1 (Apache 2.0, dữ liệu tessdata_best_int)
fonts/                Open Sans (Apache 2.0)
tools/test_calc.mjs   kiểm thử so với Excel
tools/test5574.mjs    kiểm tra nén đều, hội tụ, hình học chung và báo cáo
tools/test-drawing.mjs kiểm tra đọc thông số từ chữ nhận dạng mẫu và thuyết minh nhiều cọc
```

Kết quả chỉ mang tính tham khảo; người thiết kế chịu trách nhiệm kiểm tra.
