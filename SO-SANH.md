# Sức chịu tải vật liệu cọc ly tâm trước khi áp dụng TCVN 5574

**Phạm vi đối chiếu.** Trong Ref, bảng SCTVL R5 có các trang Bang tinh, Bang tra và M-N Curves. Bảng MNQ-PRC-Pile-JPP có Out, Dat và các đường N–M, N–Q cho nhiều trạng thái. JP S 601-05 nói về thiết kế PRC, JP S 611-01 về sản phẩm PHC. Đây là tài liệu JP và cách triển khai trong bảng tính. Chưa xác định được một điều khoản JIS duy nhất quy định các hệ số của R5. Không gán các hệ số này cho mọi cọc Nhật.

| Nội dung | R5 và tài liệu Nhật trong hồ sơ | TCVN 5574:2018 và cách dùng |
|---|---|---|
| Mục tiêu | R5 đối chiếu cấp A, AB, B, C theo TCVN 7888:2014 và tính tải cho phép | Kiểm tra trạng thái giới hạn của cấu kiện. Vẫn phải kiểm tra sản phẩm riêng theo 7888 |
| Nén | Ô I48 dùng (fcu/α − σce/4) A₀ K48 / 1000 với α bằng 4 dưới 80 MPa và 3,5 từ 80 MPa. Rₐₛ = 2Rₐₗ | Điều 9.2.4 dùng cân bằng lực và mô men theo biến dạng. So N, M tính toán của cùng tổ hợp với đường sức kháng. Không lấy tỷ số N giới hạn/Rₐₗ làm hệ số tăng tải |
| Bê tông | R5 dùng cường độ mẫu trụ, εcu mặc định 0,003 | Xác định cấp B từ hồ sơ kiểm định, tra Rb theo 6.1.2 và áp dụng hệ số điều kiện làm việc. Mẫu trụ 80 MPa không tự xác lập B80. Biểu đồ hai đoạn theo 6.1.4.3 |
| Thép | R5 dùng fpu, fpy và hệ số vật liệu riêng. MNQ còn có thép thường | Dùng Rs tính toán và Es theo hồ sơ. Kiểm tra sự tương thích của thanh PC nhập khẩu, diện tích danh định, độ giãn và neo. Công thức (16), (19), (20) cho thép chảy quy ước |
| Ứng lực trước | R5 xét co ngót, từ biến, chùng và biến dạng đàn hồi | Theo 9.1 cần kiểm tra giới hạn căng, hao tổn từng giai đoạn, nhiệt độ, neo, phương pháp sản xuất và cường độ truyền lực. Nhập σsp sau hao tổn ứng với giai đoạn xét theo (241). Không trừ hao tổn hai lần |
| Uốn, nứt và cắt | R5 dùng Mcr = K45 (σbt + σce) Ze và có Qs. MNQ tách nứt, chảy, cực hạn | M giới hạn theo 9.2.4 không phải M nứt. Kiểm tra riêng tiết diện nghiêng, nứt và biến dạng theo 9.2 và 9.3. Không dùng Qs của R5 thay sức kháng cắt thiết kế |

## Cách đọc trang tính mới

- Chỉ xét tiết diện vành khăn bê tông nặng, tải ngắn hạn, một vòng thanh PC bám dính, uốn một phương qua thanh biên trên, N nén dương. Không áp dụng trực tiếp cho PRC có thép thường hoặc ống thép.
- Chia vành khăn thành dải, trừ bê tông tại tâm thanh. Bỏ bê tông kéo. Lấy εb1,red = 0,0015 và εb0 = 0,002. Khi cả hai biên nén, dùng (86). Giới hạn tổng biến dạng kéo thép ở 0,015 theo giả thiết thận trọng. Chỉ xét trường hợp thanh vẫn chịu kéo.
- N tại M = 0 là mốc lý tưởng. Phải xét lệch tâm ngẫu nhiên, độ mảnh, uốn dọc và hiệu ứng bậc hai trước khi nhập nội lực. Kiểm tra riêng nối cọc, đầu cọc, vận chuyển, đóng ép, địa kỹ thuật và độ bền lâu.
- Dữ liệu minh họa dùng hình học A400 từ R5. Rb được tra theo cấp B. Thép JIS D dùng giả thiết nêu dưới đây. σsp do người dùng cung cấp. Cần kỹ sư xác nhận vật liệu, tổ hợp và kiểm chứng bằng hồ sơ thử trước khi dùng trong thiết kế.

Đối chiếu [danh mục VSQI](https://tieuchuan.vsqi.gov.vn/tieuchuan/view?sohieu=TCVN+5574%3A2018) và [nội dung điều khoản](https://qlcl.gxd.vn/tieu-chuan/tcvn-5574-2018). Khi phê duyệt dùng bản tiêu chuẩn chính thức.

## Nguồn tra vật liệu

- TCVN 5574:2018, trang in 34–35. Bảng 6 cho Rb,n và Rbt,n. Bảng 7 cho Rb và Rbt của bê tông nặng. Rb dùng tính bằng giá trị Bảng 7 nhân hệ số áp dụng theo 6.1.2.3. Chú thích 5 đã xét hệ số giảm cho B70–B100. Rbt chỉ hiển thị để tham khảo.
- Trang in 46–48. Tra loại và đường kính danh nghĩa trong Bảng 12, lấy Rs đã làm tròn ở Bảng 13 và Es theo 6.2.3.3. Phạm vi ứng dụng gồm dây TCVN 6284-2 và thanh TCVN 6284-5 có giới hạn chảy quy ước. Không tự thay thanh bằng cáp. Mô hình chỉ xét thép còn chịu kéo, nên một số cấp thép có thể nằm ngoài phạm vi tính.
- JP S 611-01, 6.5.1 yêu cầu thép loại D hoặc tương đương. [JIS G 3137:2020](https://storethinghiem.vn/uploads/files/JIS%20G3137-20.pdf) quy định đường kính trong Bảng 2 và cơ tính trong Bảng 4. Dòng D có giới hạn chảy tối thiểu 1275 MPa và giới hạn bền tối thiểu 1420 MPa. Khi chọn JIS D trong tab 5574, ứng dụng giả thiết dùng 1275 MPa làm Rs,n và chia 1,15 theo công thức (14). Bảng 13 không có dòng JIS D. Cần xác nhận riêng tính phù hợp của thép và Es. Hình học tiếp tục lấy diện tích quy đổi theo đường kính như bảng R5.
- [TCVN 7888:2014, mục 6.2](https://www.phanvu.vn/Data/Sites/1/media/tieu-chuan/tcvn-7888-2014-coc-be-tong-ly-tam-ust.pdf) quy định cường độ tối thiểu mẫu trụ 150 × 300 mm. Tab R5 dùng 60 MPa cho PC, 80 MPa cho PHC và NPH. Các tỷ lệ chịu kéo trong R5 vẫn là hệ số của bảng tính.

## Ví dụ kiểm tra sau đối chiếu

D400, t65, vòng 320 mm, 10 thanh Ø7,1. Giả sử B60, Rb = 33 MPa, Rs = 1275/1,15 ≈ 1108,70 MPa, Es = 200000 MPa, σsp = 850 MPa.

- Ac = 68012,26 mm² và Ap = 395,92 mm². Nén đều cho ứng suất kéo còn lại 850 − 200000 × 0,002 = 450 MPa. N = (33 Ac − 450 Ap)/1000 = 2066,24 kN.
- M giới hạn xấp xỉ 75,71 kN·m khi N = 0 và 128,53 kN·m khi N = 1000 kN.
- Chương trình chặn N ở mốc nén đều, không khai thác phần đường cong cao hơn mốc này. Đường vẽ nối 101 điểm, kiểm tra tại N nhập giải riêng bằng chia đôi.
- Thử 600 và 2400 dải tại 100 mức N cho mỗi B60, B80, B100, giữ nguyên Rb để tách ảnh hưởng của biến dạng. Chênh lệch M lớn nhất dưới 0,001 kN·m trong thử nghiệm này. Đây là kiểm tra hội tụ, chưa phải thẩm tra độc lập.
