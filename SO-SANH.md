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

- Chỉ xét tiết diện vành khăn bê tông nặng, tải ngắn và dài hạn, một vòng thanh PC bám dính, uốn một phương, N nén dương. PRC có thêm một vòng thép dọc thường đối xứng qua mặt phẳng uốn. Không xét ống thép.
- Chia vành khăn thành dải, trừ bê tông tại tâm thanh. Bỏ bê tông kéo. Lấy εb1,red = 0,0015 và εb0 = 0,002. Khi cả hai biên nén, dùng (86). Giới hạn tổng biến dạng kéo thép ở 0,015 theo giả thiết thận trọng. Chỉ xét trường hợp thanh vẫn chịu kéo.
- N tại M = 0 là mốc lý tưởng. Phải xét lệch tâm ngẫu nhiên, độ mảnh, uốn dọc và hiệu ứng bậc hai trước khi nhập nội lực. Kiểm tra riêng nối cọc, đầu cọc, vận chuyển, đóng ép, địa kỹ thuật và độ bền lâu.
- Dữ liệu minh họa dùng hình học A400 từ R5. Rb được tra theo cấp B. Thép JIS D dùng giả thiết nêu dưới đây. σsp do người dùng cung cấp. Cần kỹ sư xác nhận vật liệu, tổ hợp và kiểm chứng bằng hồ sơ thử trước khi dùng trong thiết kế.

Đối chiếu [danh mục VSQI](https://tieuchuan.vsqi.gov.vn/tieuchuan/view?sohieu=TCVN+5574%3A2018) và [nội dung điều khoản](https://qlcl.gxd.vn/tieu-chuan/tcvn-5574-2018). Khi phê duyệt dùng bản tiêu chuẩn chính thức.

## Nguồn tra vật liệu

- TCVN 5574:2018, trang in 34–35. Bảng 6 cho Rb,n và Rbt,n. Bảng 7 cho Rb và Rbt của bê tông nặng. Rb dùng tính bằng giá trị Bảng 7 nhân hệ số áp dụng theo 6.1.2.3. Chú thích 5 đã xét hệ số giảm cho B70–B100. Rbt chỉ hiển thị để tham khảo.
- Trang in 46–48. Tra loại và đường kính danh nghĩa trong Bảng 12, lấy Rs đã làm tròn ở Bảng 13 và Es theo 6.2.3.3. Phạm vi ứng dụng gồm dây TCVN 6284-2 và thanh TCVN 6284-5 có giới hạn chảy quy ước. Không tự thay thanh bằng cáp. Mô hình chỉ xét thép còn chịu kéo, nên một số cấp thép có thể nằm ngoài phạm vi tính.
- JP S 611-01, 6.5.1 yêu cầu thép loại D hoặc tương đương. [JIS G 3137:2020](https://kikakurui.com/g3/G3137-2020-01.html) quy định đường kính trong Bảng 2 và cơ tính trong Bảng 4. Dòng D có giới hạn chảy tối thiểu 1275 MPa và giới hạn bền tối thiểu 1420 MPa. Khi chọn JIS D trong tab 5574, ứng dụng giả thiết dùng 1275 MPa làm Rs,n và chia 1,15 theo công thức (14). Bảng 13 không có dòng JIS D. Cần xác nhận riêng tính phù hợp của thép và Es. Tab 5574 dùng diện tích danh định Bảng 5 của JIS G 3137 cho thép JIS D. Tab R5 giữ diện tích hình tròn.
- [TCVN 7888:2014, mục 6.2](https://www.phanvu.vn/Data/Sites/1/media/tieu-chuan/tcvn-7888-2014-coc-be-tong-ly-tam-ust.pdf) quy định cường độ tối thiểu mẫu trụ 150 × 300 mm. Tab R5 dùng 60 MPa cho PC, 80 MPa cho PHC và NPH. Các tỷ lệ chịu kéo trong R5 vẫn là hệ số của bảng tính.

## Miền chịu kéo

N dương khi nén và âm khi kéo. Mô men và lực cắt nhập theo trị tuyệt đối. Không dùng các đường này cho mỏi hay tải đổi dấu lặp lại.

- **7888 · JIS (R5)**. Phụ lục B của [TCVN 7888:2014](https://www.phanvu.vn/Data/Sites/1/media/tieu-chuan/tcvn-7888-2014-coc-be-tong-ly-tam-ust.pdf) quy định sức kháng nén. Kéo là phần mô hình R5. Giữ mốc Ts = σce Ac / 1000. Từ −Ts đến giới hạn kéo đều, giải lại cân bằng với khối nén và luật thép R5. Khi x tiến đến 0, không còn bê tông nén và mỗi thanh quy đổi đạt σpu/γm. Điểm cuối là Nmin = −Ap σpu / (1000 γm), M = 0. Đây là giới hạn lý thuyết theo luật ứng suất có chặn của R5, chưa kiểm tra biến dạng đứt, neo và mối nối. Không dùng Nmin để thay Ts hoặc duyệt tải kéo.
- **5574 · TTGH I**. Theo [TCVN 5574:2018](https://qlcl.gxd.vn/tieu-chuan/tcvn-5574-2018), mục 9.2.4, quét mặt phẳng biến dạng từ kéo đều đến nén đều. Khi không còn vùng nén, chỉ các thanh thép tham gia cân bằng. Tại mỗi N lấy M nhỏ hơn của hai trường hợp γsp. Kéo đúng tâm kiểm tra thêm theo (52), dùng tổng Rs As của từng nhóm thép. Mốc này có thể thấp hơn trị tuyệt đối Nmin của đường phi tuyến do mô hình thép PC cho phép ứng suất đến 1,1Rs. Không kết luận đạt chỉ theo vị trí điểm trên hình.
- **5574 · TTGH II**. Dùng (87) khi cả hai biên bê tông cùng kéo và 9.3.2.2.5 để dựng đường hình thành nứt. Kiểm tra riêng kéo đúng tâm theo 9.3.2.2.4 và (165) với Ncrc = Rbt,ser·Ared + P (P là ngoại lực theo 9.3.1.4). Nếu đã vượt (165) nhưng đường phi tuyến chưa cho nứt, không gán bề rộng bằng 0. Với tiết diện đã nứt và không còn vùng nén, giải cân bằng lực và mô men trên thép. Khi kéo dùng φ3 = 1,2 theo 8.2.2.3.1. Khi nứt do kéo đúng tâm vượt đường phi tuyến dùng ψs = 1. Khi vượt miền ứng suất thép thì không báo đạt bề rộng nứt.
- **5574 · N–Q**. Ứng suất trung bình có kể đến lực nén trước. Nếu ứng suất tổng là kéo, dùng φn = 1 − σt/(2 Rbt) trong phạm vi 0 < σt ≤ Rbt theo 8.1.3.3.2. Không ngoại suy ngoài miền, không dựng đường nếu thiếu b hoặc h₀ quy đổi. Các đường W cũng dừng khi không tìm được nghiệm hợp lệ.

## Ví dụ kiểm tra sau đối chiếu

PRC D1100, t140, vòng 980 mm, 22 PC Ø12,6 và 22 RC Ø16 CB400-V. Với dữ liệu minh họa trong js/example5574.js, Ap = 2750 mm². Tại N bằng 0, mô men giới hạn ngắn hạn xấp xỉ 2091,15 kN·m, dài hạn 2046,34 kN·m và mô men hình thành nứt 986,65 kN·m.

- Chương trình chặn N ở mốc nén đều, không khai thác phần đường cong cao hơn mốc này. Đường N–M cực hạn nối 141 điểm, kiểm tra tại N nhập giải riêng bằng chia đôi.
- Thử 600 và 2400 dải tại 100 mức N cho mỗi B60, B80, B100, giữ nguyên Rb để tách ảnh hưởng của biến dạng. Chênh lệch M lớn nhất dưới 0,001 kN·m trong thử nghiệm này. Đây là kiểm tra hội tụ, chưa phải thẩm tra độc lập.

## PRC và phạm vi kiểm tra

- Trong tab 5574, tính biến dạng ở từng thanh theo mặt phẳng biến dạng. Thép thường không căng nhưng có nén ban đầu σRC bằng hao tổn co ngót và từ biến (9.1), kể vào cả TTGH I. Trừ phần bê tông bị chiếm chỗ và cộng nội lực thép, kể cả phía nén. Dùng biểu đồ hai đoạn theo 6.2.4, Eₛ 200 000 MPa và Bảng 13 cho CB300-V, CB400-V. Theo 9.2.1.6, tại cùng N lấy mô men nhỏ hơn ứng với γsp 0,9 và 1,1. Thép PC theo biểu đồ ba đoạn (19), (20); biến dạng ban đầu lấy theo nghịch đảo biểu đồ nên γsp·σsp được vượt 0,9Rs, miễn nhỏ hơn 1,1Rs. Khi biến dạng nén của bê tông lớn hơn biến dạng căng, thép PC chuyển sang chịu nén đàn hồi, giới hạn Rsc = 400 MPa cho đường ngắn hạn và 500 MPa cho đường dài hạn (Bảng 13, chú thích 1).
- TCVN 5574:2018 viện dẫn TCVN 1651-2:2008. Bản trong Ref là 2018. Cần kiểm tra chứng chỉ, sự phù hợp giữa phiên bản và khả năng neo trước khi áp dụng. TCVN 6284-3:1997 quy định dây tôi và ram, cần xác nhận sự tương thích của thanh PC thực tế.
- [JIS G 3532:2011](https://kikakurui.com/g3/G3532-2011-01.html) mục 7.6 cho cơ tính SWM-C. Chưa gán Rsw theo TCVN từ cường độ kéo đứt. [JIS A 5373:2016](https://kikakurui.com/a5/A5373-2016-01.html) dùng đối chiếu sản phẩm.

## Phạm vi tính bổ sung

- Căng cơ học trên bệ theo 9.1. Một nhóm PC đồng tâm. Chùng theo hồ sơ hoặc (207), (209) cho đúng nhóm TCVN. Khuôn nhập theo hồ sơ. Tính nhiệt độ, neo, co ngót, từ biến và tổng theo (211), (213), (215)–(220). Dùng cùng ứng suất bê tông ở cao độ PC và RC khi truyền lực đúng tâm. P trong kiểm tra sử dụng và cắt đã trừ phần nén RC. Chưa xét đầu cọc trong chiều dài truyền lực.
- TTGH I dùng đặc trưng biến dạng ngắn hạn theo 6.1.4.5 và γb1 riêng theo 6.1.2.3. Không nhân lặp 0,9 vào hệ số chung.
- TTGH II theo 6.1.4.6 và 9.3.2.2.5. Tích phân với bê tông kéo, nén ba đoạn. Hai đường hình thành nứt trùng nhau khi cùng σsp. Bề rộng nứt thẳng góc theo (156), (157), (166), (174), (175), (245). Giải cân bằng tiết diện nứt với Eb,red theo (169). Abt lấy theo chiều cao vùng kéo xt, trong khoảng [2a; 0,5h] (8.2.2.3.3), với a là khoảng cách từ hợp lực thép chịu kéo đến mép kéo. As là thép chịu kéo nằm trong vùng Abt, để tỷ số Abt/As nhất quán khi giới hạn 0,5h có hiệu lực (kéo đúng tâm, kéo lệch tâm). Xét từng đường kính riêng, lấy bề rộng lớn nhất. φ3 = 1,2 khi lực dọc tổng N + P là kéo (8.2.2.3.2). Cách phối hợp thép hỗn hợp và quy đổi lực dọc đồng tâm là giả thiết kỹ thuật cần thẩm tra. W-S giữ cố định phần tải duy trì. W dừng khi không tìm được giới hạn trong miền tính. Không ngoại suy. Chưa xét nứt xiên, tải đổi dấu hoặc mỏi.
- Cắt theo (88), (93)–(96), (98) và 8.1.3.3.2. Chỉ dùng khi cách gối ít nhất 2,5h₀. Tính ứng suất trung bình trên tiết diện quy đổi kể cả nén trước. Dùng trường hợp bất lợi của hai hệ số ứng suất trước. Nếu không đủ dữ liệu đai, bỏ Qsw. Ví dụ b = 2t, h₀ = 800 mm là giả định kiểm thử, không phải quy định quy đổi của tiêu chuẩn. Cần kỹ sư xác nhận kích thước và nhánh đai hữu hiệu. Không bao gồm kiểm tra mô men trên tiết diện nghiêng, neo, ổn định hay địa kỹ thuật.
