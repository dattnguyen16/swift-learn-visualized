// Phiếu soát của khoá, hiện ở bước 8 của chương Tra cứu. Nằm riêng một tệp vì chỉ bước đó dùng.
// Phần nào tính được từ chính khoá thì tính lúc mở trang nên không lệch với bài. Phần còn lại là kết quả soát tay tháng 12/2026.
const AUDIT = (() => {
  // con số chính của mỗi chương phần II tới VIII: [bước, lời]
  const NUM = {
    6: [['6.1', 'Ba lượt đi về nối nhau mất 300 ms']],
    7: [['7.1', '1.000 lần đặt mới có một lần mất câu trả lời thì vẫn là 500 khách mỗi ngày']],
    8: [['8.2', 'Bỏ qua một triệu dòng mất 838 ms, đi tiếp từ dòng cuối mất 0,2 ms']],
    9: [['9.2', 'Thử lại nhầm nhóm lỗi là thêm 132 lời gọi vô ích mỗi giây']],
    10: [['10.4', 'Khoảng nương tay khi đổi token nên là 30 giây nếu app chờ 10 giây']],
    11: [['11.5', 'Bản cũ còn 0,3% là 6.000 người, còn 12% là 240.000 người']],
    12: [['12.5', 'Đọc cả 3.000 đơn trong một tệp, hay chỉ 20 đơn màn hình cần'], ['12.2', 'Meta giảm code lõi từ 1,7 triệu xuống 360 nghìn dòng']],
    13: [['13.1', 'Mỗi ngày server gửi 500 GB menu, gần hết là gửi lại bản cũ']],
    14: [['14.1', 'Ảnh gốc mở ra chiếm 48,8 MB, đúng cỡ khung chỉ 518 KB']],
    15: [['15.1', 'Tệp 100 MB cần 160 giây liền mạch'], ['15.3', 'Chia khúc 256 KB thì gửi 391 lượt, khúc 5 MB thì 20 lượt']],
    16: [['16.1', 'Mỗi ngày 25.000 lần bấm “Đã giao” ở nơi mất sóng']],
    17: [['17.1', 'Tải lại cả danh sách tốn 20 TB mỗi ngày, trong khi mỗi lần chỉ cần 4 KB']],
    18: [['18.1', '1.000 đơn có một đơn bị sửa chồng thì vẫn là 500 lần mỗi ngày']],
    19: [['19.1', '50.400 đơn đang chạy, cứ 5 giây hỏi một lần là 10.080 lời gọi mỗi giây']],
    20: [['20.1', '100.000 app nối lại cùng lúc là 300.000 lời gọi trong một giây'], ['20.2', 'Mỗi kết nối giữ sẵn tốn 10 KB']],
    21: [['21.5', 'Gửi 2 triệu tin mất ít nhất 3,3 phút, và 5% người bấm vào là 6.667 lời gọi mỗi giây']],
    22: [['22.2', 'Ba lời gọi rải rác giữ sóng thức 54 giây, gộp lại còn 20 giây']],
    23: [['23.1', 'Không index được 43 câu mỗi giây, có index được 44.000']],
    24: [['24.2', 'Chọn máy đang rảnh thì p99 giảm từ 858 xuống 168 ms']],
    25: [['25.5', 'Máy chính chết đúng phút đông nhất thì mất 42 đơn. Bắt mỗi lần ghi đợi bản sao thì từ 0,16 lên 0,25 ms']],
    26: [['26.1', 'Câu hỏi xuống database giảm từ 220 còn 22 mỗi giây'], ['26.3', 'Gộp những lần hỏi dồn, đỉnh 17.000 câu còn 1.300']],
    27: [['27.3', 'Thêm một máy thì phải dời 79% dữ liệu, cách tốt hơn chỉ 18%']],
    28: [['28.3', 'Dời kho tin nhắn, 177 máy còn 72 máy']],
    29: [['29.2', 'Tìm quán gần từ 23 ms xuống 2,3 ms nhờ chia ô'], ['29.3', 'Index không gian đưa xuống 0,1 ms']],
    30: [['30.3', 'Quét cả bảng mất 14 ms, có mục lục đảo còn 0,25 ms']],
    31: [['31.1', 'Bắt khách đợi hoá đơn và thông báo là 775 ms']],
    32: [['32.1', 'Cả bản phải dừng 40% số tuần vì lỗi của một nhóm'], ['32.3', 'Gọi hàm mất 11 phần tỷ giây, gọi qua mạng mất 0,08 ms']],
    33: [['33.4', 'Ba máy chọn theo số đông thì 0 trên 9 cách đọc ra bản cũ']],
    34: [['34.1', 'Hai shipper cùng nhận một đơn ở 10% số đơn, khoảng ba đơn mỗi giây']],
    35: [['35.1', 'Mỗi ngày 200 khách không biết tiền mình đang ở đâu']],
    36: [['36.2', 'Chờ tối đa 250 ms thì chỉ cắt nhầm 11 trên 10.000 lời gọi'], ['36.3', 'Ba tầng cùng thử lại là 27 lần']],
    37: [['37.1', 'Đông hơn sức một phần năm mà chỉ còn 35 người được phục vụ kịp'], ['37.3', 'Đếm bằng Redis mất chừng 0,3 ms mỗi lần']],
    38: [['38.2', '1.100 khách mỗi giây thì 19 giây là hồi lại, 2.200 khách thì 5 phút sau vẫn hỏng']],
    39: [['39.1', 'Server báo 99,8% trong khi app chỉ thấy 92,8%']],
    40: [['40.1', 'Bảy khối nối nhau còn 99,3%, tức là 5 giờ hỏng mỗi tháng']],
    41: [['41.4', 'Voucher khách mới bị 8.000 tài khoản nhận sạch trong một giờ'], ['41.6', 'Giữ vị trí 30 ngày là 540 GB, giữ cả năm là 6,6 TB']],
    42: [['42.2', 'Đưa cho ít người thì chỉ 9,5% khả năng gặp lỗi, đưa cho 20.000 khách thì có chừng 20 báo cáo']],
    43: [['43.2', 'Thêm cột mất 11 ms, điền mỗi dòng một giá trị thì 4,7 giây'], ['43.4', 'Chép dữ liệu cũ thành 36.500 lô, mất khoảng 72 phút']]
  };
  // số, tiêu chuẩn, kết quả, căn cứ. Bỏ những tiêu chuẩn chỉ hợp với lớp có thầy cô
  const OSCQR = [
    [1, 'Có lời chào và phần bắt đầu', 'Đạt', 'Chương 0, bảy bước'],
    [2, 'Có giới thiệu cả khoá và từng chương', 'Đạt', 'Bước 0.1 và 0.3. Chương nào cũng mở bằng mục tiêu và thời gian học'],
    [3, 'Thông tin khoá và đề cương nằm ở nơi dễ thấy', 'Đạt', 'Bước 0.3, mục lục bên trái và chương Tra cứu trên thanh đầu trang'],
    [4, 'Đề cương in ra được', 'Đạt', 'Nút In đề cương ở bước 0.3, đã in ra PDF và xem từng trang'],
    [8, 'Nói rõ cần máy và trình duyệt nào', 'Đạt', 'Bước 0.5 và 0.6, đã chạy thử trên các bản cũ nhất được ghi ở đó'],
    [9, 'Mục tiêu đo được và khớp với bài kiểm tra', 'Đạt', 'Máy soát, mục tiêu nào cũng có câu ôn hoặc bài tập đi kèm'],
    [11, 'Nói rõ cần biết dùng công cụ gì', 'Đạt', 'Bước 0.4 và 0.5, trang bài tập nhắc lại cách chạy code'],
    [12, 'Kỹ năng dùng công cụ được tập dần', 'Đạt', 'Lệnh gửi thử có từ chương 1, SQL có từ chương 7, Swift có từ chương 1'],
    [13, 'Công cụ hay dùng thì dễ tìm, thứ không dùng thì bỏ', 'Đạt', 'Thanh đầu trang chỉ có bài học, bài tập, tra cứu, ô tìm và nút đổi nền'],
    [14, 'Có liên kết tới chính sách riêng tư', 'Đạt', 'Bước 0.6'],
    [15, 'Công cụ dùng được cho người khuyết tật', 'Đạt', 'Khoá không bắt cài công cụ nào ngoài trang này, còn trang này thì xem phiếu WCAG'],
    [16, 'Trình bày nhất quán, dễ đi lại', 'Đạt', 'Mọi khoá trên trang dùng chung một khung'],
    [17, 'Nội dung chia thành phần nhỏ', 'Đạt', 'Mỗi bước một ý, kèm một hình'],
    [18, 'Chữ và nền đủ tương phản', 'Đạt', 'Máy đo cả chữ trong bài lẫn chữ trong hình, nền sáng và nền tối'],
    [19, 'Có lời hướng dẫn rõ ràng', 'Đạt', 'Bài tập có đề, gợi ý, lời giải và lý do'],
    [20, 'Không lỗi chính tả và ngữ pháp', 'Đạt', 'Máy dò từng âm tiết, rồi tự đọc lại cả khoá. Nếu còn sót thì mong bạn báo giúp'],
    [21, 'Có tiêu đề để dễ theo dõi', 'Đạt', 'Bước nào cũng có tiêu đề nói thẳng ý chính'],
    [22, 'Không có chữ nhấp nháy', 'Đạt', 'Chuyển động trong hình tự dừng trước 5 giây'],
    [23, 'Phông không chân, cỡ từ 12 pt', 'Đạt', 'Chữ bài đọc 16 px, tức là 12 pt. Chữ trong bảng, code và hình thì nhỏ hơn'],
    [24, 'Ưu tiên viết thành dòng hơn là kẻ bảng', 'Đạt', 'Bảng chỉ dùng để so sánh, tối đa ba cột, trên điện thoại thì xếp thành dòng'],
    [25, 'Bảng có tên và lời tóm tắt', 'Đạt', 'Máy soát, bảng nào thiếu tên thì báo lỗi'],
    [26, 'Bảng có tiêu đề hàng và cột', 'Đạt', 'Máy soát'],
    [29, 'Nhiều loại học liệu', 'Đạt', 'Bài đọc, hình chạy từng bước, thanh kéo, code chạy được, đề bấm giờ. Phần gặp thầy cô thì khoá tự học không có'],
    [30, 'Có việc đòi phân tích và giải quyết vấn đề', 'Đạt', 'Bài tập, câu tự trả lời và bảy đề cuối khoá'],
    [31, 'Bài tập giống việc thật', 'Đạt', 'Chương nào cũng có một việc làm ngay trên app của người học'],
    [32, 'Dùng tài liệu mở và miễn phí', 'Đạt', 'Nguồn nào cũng mở xem được trên mạng, không phải trả tiền'],
    [33, 'Nói rõ bản quyền và cách chia sẻ', 'Đạt', 'Bước 0.6'],
    [34, 'Chữ đọc được bằng công cụ hỗ trợ', 'Đạt', 'Mọi nội dung là HTML, chữ trong hình cũng là chữ thật'],
    [35, 'Hình nào cũng có lời tả', 'Đạt', 'Máy soát, lời tả đổi theo từng bước của hình'],
    [36, 'Hiểu được khi không thấy màu', 'Đạt', 'Đã đổi mọi hình sang xám rồi xem lại từng cái'],
    [37, 'Chữ trên liên kết nói rõ nơi tới', 'Đạt', 'Đã đọc hết chữ trên mọi liên kết, máy soát thêm phần chữ khác tên'],
    [45, 'Kiểm tra thường xuyên, sát với việc thật', 'Đạt', 'Mỗi chương năm câu ôn và ít nhất ba bài tập'],
    [46, 'Tiêu chí chấm rõ ràng', 'Đạt', 'Phiếu chấm bốn mức ở chương 0, chương 44 và bảy đề cuối'],
    [47, 'Người học tự xem lại được mình', 'Đạt', 'Vẽ thử ở bước 0.7 rồi chấm lại ở bước 44.7, câu ôn nào cũng có giải thích'],
    [50, 'Người học góp ý được', 'Đạt', 'Dòng góp ý ở cuối mỗi trang']
  ];
  const WCAG = [
    ['1.1.1', 'A', 'Lời tả cho hình', 'Đạt', 'Máy soát mọi hình, ở từng bước bấm'],
    ['1.2.1', 'A', 'Tiếng hoặc hình ghi sẵn', 'Không có', 'Khoá không có tiếng và không có video'],
    ['1.2.2', 'A', 'Phụ đề', 'Không có', 'Như trên'],
    ['1.2.3', 'A', 'Lời tả cho video', 'Không có', 'Như trên'],
    ['1.2.4', 'AA', 'Phụ đề khi phát trực tiếp', 'Không có', 'Như trên'],
    ['1.2.5', 'AA', 'Đọc lời tả trong video', 'Không có', 'Như trên'],
    ['1.3.1', 'A', 'Cấu trúc đọc được bằng máy', 'Đạt', 'axe-core, và bảng nào cũng có tên, tiêu đề hàng, tiêu đề cột'],
    ['1.3.2', 'A', 'Thứ tự đọc có nghĩa', 'Đạt', 'So thứ tự trong mã với thứ tự trên màn hình'],
    ['1.3.3', 'A', 'Lời chỉ dẫn không dựa vào vị trí hay màu', 'Đạt', 'Đọc lại cả khoá'],
    ['1.3.4', 'AA', 'Xoay ngang hay dọc đều dùng được', 'Đạt', 'Thử ở màn hình điện thoại xoay ngang'],
    ['1.3.5', 'AA', 'Ô nhập thông tin cá nhân có ghi loại', 'Không có', 'Khoá không hỏi thông tin cá nhân'],
    ['1.4.1', 'A', 'Không chỉ dùng màu để phân biệt', 'Đạt', 'Đổi hình sang xám rồi xem lại'],
    ['1.4.2', 'A', 'Tắt được tiếng tự phát', 'Không có', 'Khoá không có tiếng'],
    ['1.4.3', 'AA', 'Tương phản của chữ', 'Đạt', 'axe-core, thêm phép đo riêng cho chữ trong hình'],
    ['1.4.4', 'AA', 'Phóng chữ tới 200%', 'Đạt', 'Thử ở khung rộng 320 px, tức là phóng 400% trên màn hình 1280 px'],
    ['1.4.5', 'AA', 'Không dùng ảnh chụp chữ', 'Đạt', 'Chữ trong hình là chữ thật'],
    ['1.4.10', 'AA', 'Thu về 320 px không phải cuộn ngang', 'Đạt', 'Máy đo từng trang'],
    ['1.4.11', 'AA', 'Tương phản của nút và viền', 'Đạt', 'Tính từ màu của từng loại nút, thấp nhất 3,07 trên 1'],
    ['1.4.12', 'AA', 'Giãn chữ, giãn dòng', 'Đạt', 'Máy giãn chữ rồi đo tràn'],
    ['1.4.13', 'AA', 'Phần hiện ra khi trỏ chuột', 'Đạt', 'Chỉ dùng lời nhắc có sẵn của trình duyệt'],
    ['2.1.1', 'A', 'Dùng được chỉ bằng bàn phím', 'Đạt', 'Máy đi bằng phím Tab và trả lời hết câu ôn'],
    ['2.1.2', 'A', 'Không bị kẹt khi đi bằng phím', 'Đạt', 'Như trên'],
    ['2.1.4', 'A', 'Phím tắt một chữ cái', 'Đạt', 'Khoá chỉ dùng phím mũi tên, Esc và Ctrl K'],
    ['2.2.1', 'A', 'Giới hạn thời gian', 'Đạt', 'Đồng hồ 45 phút chỉ để nhắc, hết giờ vẫn làm tiếp được'],
    ['2.2.2', 'A', 'Dừng được phần chuyển động', 'Đạt', 'Chuyển động tự dừng trước 5 giây'],
    ['2.3.1', 'A', 'Không nhấp nháy nhanh', 'Đạt', 'Không có phần nào nhấp nháy'],
    ['2.4.1', 'A', 'Bỏ qua được phần lặp lại', 'Đạt', 'Liên kết “Tới nội dung” ở đầu trang'],
    ['2.4.2', 'A', 'Trang nào cũng có tên', 'Đạt', 'Tên trang ghi bước, chương và khoá'],
    ['2.4.3', 'A', 'Thứ tự dừng của phím Tab', 'Đạt', 'Máy đi hết một lượt'],
    ['2.4.4', 'A', 'Liên kết nói rõ nơi tới', 'Đạt', 'Đọc hết chữ trên mọi liên kết'],
    ['2.4.5', 'AA', 'Có hơn một cách tìm trang', 'Đạt', 'Mục lục, ô tìm, nút trước và nút sau'],
    ['2.4.6', 'AA', 'Tiêu đề và nhãn rõ nghĩa', 'Đạt', 'Đọc lại cả khoá'],
    ['2.4.7', 'AA', 'Nhìn thấy phím đang đứng ở đâu', 'Đạt', 'Máy soát từng nút'],
    ['2.4.11', 'AA', 'Nút đang đứng không bị che', 'Đạt', 'Máy soát từng nút'],
    ['2.5.1', 'A', 'Không bắt vuốt hai ngón', 'Đạt', 'Mọi việc đều làm được bằng một lần bấm'],
    ['2.5.2', 'A', 'Bấm nhầm thì huỷ được', 'Đạt', 'Nút chỉ chạy khi nhả tay ra'],
    ['2.5.3', 'A', 'Tên nút trùng với chữ trên nút', 'Đạt', 'axe-core'],
    ['2.5.4', 'A', 'Điều khiển bằng cách lắc máy', 'Không có', 'Khoá không dùng'],
    ['2.5.7', 'AA', 'Kéo được thì bấm cũng được', 'Đạt', 'Thanh kéo là loại có sẵn của trình duyệt, bấm hoặc dùng phím đều chạy'],
    ['2.5.8', 'AA', 'Nút đủ to để bấm', 'Đạt', 'axe-core, tối thiểu 24 px'],
    ['3.1.1', 'A', 'Ghi rõ ngôn ngữ của trang', 'Đạt', 'Tiếng Việt'],
    ['3.1.2', 'AA', 'Ghi rõ đoạn viết bằng tiếng khác', 'Đạt', 'Tên nguồn tiếng Anh có ghi ngôn ngữ, thuật ngữ thì được miễn'],
    ['3.2.1', 'A', 'Đi tới nút thì trang không tự đổi', 'Đạt', 'Máy đi bằng phím Tab'],
    ['3.2.2', 'A', 'Nhập liệu thì trang không tự đổi', 'Đạt', 'Kéo thanh trượt chỉ đổi hình của bước đang xem'],
    ['3.2.3', 'AA', 'Cách đi lại giống nhau ở mọi trang', 'Đạt', 'Mọi trang dùng chung một khung'],
    ['3.2.4', 'AA', 'Nút giống nhau thì tên giống nhau', 'Đạt', 'Như trên'],
    ['3.2.6', 'A', 'Nơi trợ giúp nằm cố định', 'Đạt', 'Dòng góp ý luôn ở cuối trang'],
    ['3.3.1', 'A', 'Báo lỗi khi nhập sai', 'Không có', 'Khoá không có biểu mẫu nào phải nộp'],
    ['3.3.2', 'A', 'Ô nhập có nhãn', 'Đạt', 'axe-core'],
    ['3.3.3', 'AA', 'Gợi ý cách sửa lỗi nhập', 'Không có', 'Khoá không có biểu mẫu nào phải nộp'],
    ['3.3.4', 'AA', 'Xem lại trước khi nộp việc tiền bạc, pháp lý', 'Không có', 'Như trên'],
    ['3.3.7', 'A', 'Không bắt nhập lại điều đã nhập', 'Không có', 'Như trên'],
    ['3.3.8', 'AA', 'Đăng nhập không cần giải đố', 'Không có', 'Khoá không có đăng nhập'],
    ['4.1.2', 'A', 'Nút có tên, vai trò và trạng thái', 'Đạt', 'axe-core'],
    ['4.1.3', 'AA', 'Lời báo được đọc lên', 'Đạt', 'Báo khi chép code, trả lời câu ôn và đổi bước của hình']
  ];
  const QUIZ = [
    [1, 'Mỗi câu hỏi đúng một ý, một mức', 'Câu nào cũng ghi mục tiêu và bước cần xem lại'],
    [2, 'Hỏi điều quan trọng', 'Câu nào cũng bám một mục tiêu của chương'],
    [3, 'Dùng tình huống mới, đừng lặp lại nguyên văn bài', 'Cả 204 câu trắc nghiệm đều kể một tình huống'],
    [4, 'Các câu không phụ thuộc nhau', 'Đọc lại'],
    [5, 'Đừng quá chung, cũng đừng quá vụn', 'Đọc lại'],
    [6, 'Không hỏi ý kiến riêng', 'Đọc lại'],
    [7, 'Không đánh đố', 'Đọc lại'],
    [8, 'Từ ngữ đơn giản', 'Máy soát, chỉ được dùng từ đã dạy'],
    [9, 'Dùng dạng câu hỏi thẳng, không ghép nhiều lựa chọn', 'Máy soát'],
    [10, 'Đáp án xếp theo chiều dọc', 'Khung chung của trang'],
    [11, 'Sửa câu cho gọn', 'Đọc lại'],
    [12, 'Đúng ngữ pháp và chính tả', 'Máy dò từng âm tiết, rồi đọc lại'],
    [13, 'Bớt phần phải đọc', 'Đọc lại'],
    [14, 'Lời dẫn rõ ràng', 'Đọc lại'],
    [15, 'Ý chính nằm ở đề, đừng để trong đáp án', 'Đọc lại'],
    [16, 'Không thêm chi tiết thừa', 'Đọc lại'],
    [17, 'Hỏi theo chiều khẳng định', 'Máy soát, đề không có chữ “không phải” hay “ngoại trừ”'],
    [18, 'Ba đáp án là đủ', 'Máy soát'],
    [19, 'Chỉ có một đáp án đúng', 'Đọc lại từng câu'],
    [20, 'Vị trí đáp án đúng thay đổi', 'Trang xáo đáp án mỗi lần mở'],
    [21, 'Đáp án là số thì xếp từ nhỏ tới lớn', 'Máy soát'],
    [22, 'Các đáp án không chồng lên nhau', 'Đọc lại'],
    [23, 'Các đáp án cùng một loại', 'Đọc lại'],
    [24, 'Các đáp án dài ngang nhau', 'Máy soát. Đáp án đúng dài bằng 1,02 lần đáp án sai, tính trung bình'],
    [25, 'Tránh “không câu nào đúng”', 'Máy soát'],
    [26, 'Tránh “tất cả đều đúng”', 'Máy soát'],
    [27, 'Đáp án viết ở dạng khẳng định', 'Máy soát, không còn câu nào'],
    [28, 'Không để lộ đáp án', 'Máy soát những chữ như “luôn luôn” và những từ lặp lại từ đề, rồi đọc lại'],
    [29, 'Đáp án sai phải dễ tin', 'Đọc lại, đã thay những đáp án vô lý'],
    [30, 'Đáp án sai lấy từ lỗi hay gặp', 'Đọc lại'],
    [31, 'Đùa thì phải hợp với lớp', 'Khoá không dùng câu đùa trong phần ôn']
  ];
  // 255 chủ đề gom từ 27 danh sách: chủ đề|mức|bước|lý do. K dạy kỹ, V dạy vừa đủ, D nhắc rồi dẫn sang nơi khác, X không dạy
  const TOPICS = [
    ['System Design Primer', `Performance vs scalability|K|4.3 4.4 4.5
Latency vs throughput|K|4.4
CAP theorem|K|33.3
Weak/eventual/strong consistency|K|33.2
Fail-over|K|25.5
Replication|K|25.1 25.2
Availability in numbers|K|40.1 40.6 40.ôn
DNS|D|40.4 40.5|khoá Mạng máy tính, chương 24
CDN push/pull|K|26.4 26.6 26.ôn
Load balancer L4/L7, active-passive|V|24.2
Horizontal scaling|K|24.3
Reverse proxy|V|32.4
Microservices|K|32.3 32.bài3
Service discovery|V|32.4
RDBMS, ACID|K|23.3
Master-slave, master-master|K|25.5
Federation (tách DB theo chức năng)|V|32.3
Sharding|K|27.1
Denormalization|K|28.2
SQL tuning, index|K|23.2 23.bài1 23.5
Key-value, document, wide column|K|28.2 28.4 28.ôn
Graph database|V|28.4
SQL or NoSQL|K|28.1
Client caching|K|13.2 13.ôn 13.bài1
CDN/web server/database/application caching|K|26.4 26.6 26.ôn
Cache-aside, write-through, write-behind, refresh-ahead|K|26.2
Message queues, task queues|K|31.2 31.4 31.6
Back pressure|K|37.6
TCP, UDP|D|1.1|khoá Mạng máy tính, chương 19 tới 23
RPC, REST|K|6.4 6.5 6.ôn
Security|K|41.1 41.2 41.7
Powers of two, latency numbers|K|3.1 3.3 3.4
Object-oriented design questions|X||là đề thiết kế lớp, không phải thiết kế hệ thống`],
    ['weeeBox', `Functional / non-functional / out of scope|K|2.2
Clarifying questions|K|2.3 2.bài2 2.1
High-level diagram|K|5.1 5.3 5.5
Client-side components|K|12.6 12.2 12.4
Client library design|K|51.bài3 51.bài4 51.bài5
Real-time notifications (push, polling, SSE, WebSocket)|K|19.2 19.3 19.4
REST, GraphQL, WebSocket, gRPC, MQTT|K|6.4 19.4 6.5
Pagination types|K|8.3 8.2 8.4
Data storage options, location, type|K|12.5 12.2 12.ôn
Major concerns: phát hành không thu hồi được, SDK bên thứ ba|K|42.1
Privacy & security, cloud vs on-device|K|41.7 41.3 41.4
Offline & opportunistic state, de-duplication|K|7.2 16.3 7.1
Syncing local and remote|K|17.bài3 17.2 17.4
Caching|K|13.5 13.bài3 13.4
Quality of service|K|22.bài2 22.2 22.3
Resumable uploads|K|15.2 15.ôn
Prefetching|K|14.5 14.bài3 14.3
Level expectations|K|44.5
Common mistakes|K|44.1
Đề: file downloader library|V|44.bài4
Đề: caching library|K|51.bài5
Đề: image library|K|51.1 51.2 51.7
Đề: chat app|K|46.bài4 46.1 46.2
Đề: feed, stories|K|45.1 45.2 45.3
Đề: flight booking, seat lock|K|48.bài4 48.bài5
Đề: analytics, A/B library|V|39.bài4 42.bài4 42.4
Đề: photo app upload/sync|K|49.bài4
Đề: push notification system|K|21.1 21.2 46.bài5
Đề: location sharing|K|47.bài4
Đề: JSON parsing library, clock app, live wallpaper|X||thuộc kỹ thuật ngôn ngữ và giao diện`],
    ['ByteByteGo', `5 bước khung phỏng vấn|K|44.2 44.6 44.bài3
News feed|K|45.1 45.2 45.3
Chat|K|46.bài4 46.1 46.2
Stock trading (dữ liệu đổi liên tục, buffered UI)|V|19.5 47.bài3
Pagination library|V|51.bài3 8.4 8.5
Hotel reservation (hold, time sync, payment)|K|48.bài3 34.6
Google Drive (block sync, resumable, version)|K|49.5
YouTube|K|50.bài4
Modularization, DI, testing|V|32.6 32.2 32.7
Model mapping, layers|K|12.4
Optimistic writes|K|16.4
Database eviction policy|K|13.4
Mã hoá dữ liệu trong máy|K|41.3 41.5 41.ôn
Single server, vertical vs horizontal|K|23.5
Stateless web tier|K|24.3
Data centers|K|40.4 40.2 40.3
Logging, metrics, automation|K|39.bài3 39.5 39.1`],
    ['Hello Interview', `Networking essentials|D|1.1 1.4 1.5|khoá Mạng máy tính
API design|K|6.2 6.5 6.bài2
Data modeling|K|28.2 28.4 23.1
Database indexing|K|23.2 23.bài1 23.5
Caching|K|26.2 26.5 26.6
Consistent hashing|K|27.3
Numbers to know|K|3.5
Pushing realtime updates|K|19.3 19.4 19.6
Managing long-running tasks|K|31.2 31.4 31.5
Dealing with contention|K|34.3 34.5 34.1
Scaling reads|K|25.2 25.5 25.6
Scaling writes|K|27.2 27.6 27.bài3
Handling large blobs|K|15.4 15.3 15.5
Multi-step processes|K|35.4
Proximity-based services|K|29.2 29.3 29.1
Blob storage|K|15.4 28.4
Search-optimized database|K|30.3 30.5
API gateway|K|32.4
Queue, streams/event sourcing|K|31.6
Distributed lock|K|34.5
Distributed cache|K|26.2 26.5 26.6
Dropbox|K|49.bài5 49.5 49.6
FB News Feed|K|45.1 45.2 45.3
Notification system|K|46.bài5 21.2 21.bài1
Online auction|V|34.bài2
Payment system|K|35.3 35.1 35.2
Rate limiter|K|37.2 37.4 37.6
Strava (ghi khi mất mạng, vị trí)|V|22.bài3
Ticketmaster|K|48.bài5 48.bài4
Uber|K|47.bài5
WhatsApp|K|46.bài4 46.1 46.2
Yelp|K|29.bài3 29.ôn
YouTube|K|50.bài4
YouTube Top K (đếm trên luồng)|V|50.bài5
ChatGPT (trả lời theo luồng)|V|46.bài4 19.3`],
    ['Sách SRE của Google', `Embracing risk, error budget|K|39.2
SLI, SLO, SLA|K|39.2
Monitoring, golden signals|K|39.4
Practical alerting|V|39.3 39.1 39.6
LB ở frontend và trong datacenter|V|24.2 24.1 24.3
Handling overload|K|37.6
Cascading failures|K|38.1
Managing critical state (consensus)|V|33.5
Distributed cron|V|38.1 38.bài4 38.2
Data integrity, backup|K|25.6 40.4 40.6
Reliable product launches|K|42.2 38.3 38.6
Toil, on-call, tổ chức đội SRE|X||là quản lý vận hành, không phải thiết kế`],
    ['Sách bài tập SRE', `NALSD|K|5.1 5.3 5.5
Canarying releases|K|42.2 42.6 42.ôn
Alerting on SLOs|V|39.3 39.1 39.6
Managing load|K|37.4`],
    ['Sách DDIA', `Trade-offs in data systems architecture|K|5.4 28.4 28.bài3
Nonfunctional requirements (latency, percentile)|K|4.2 4.1 4.ôn
Data models & query languages|K|28.2 28.4 28.1
Storage and retrieval (B-tree, LSM)|V|28.3 23.2 28.ôn
Encoding and evolution|K|11.1 11.4 43.1
Replication|K|25.2 25.5 25.6
Sharding|K|27.1 27.2 27.ôn
Transactions, isolation|K|23.3 34.4
Trouble with distributed systems (clocks, pauses)|K|17.bài1 17.2 33.5
Consistency and consensus|V|33.5
Batch processing|X||xử lý dữ liệu lớn theo lô, app hiếm khi chạm tới
Stream processing, CDC|V|31.4 31.6
Doing the right thing (đạo đức, riêng tư)|V|41.6 41.7`],
    ['Đại học Cambridge', `Two generals|K|1.4 1.bài3
Byzantine generals|X||không gặp trong backend của app thường
Physical clocks, NTP, monotonic|K|17.2 17.bài1
Happens-before, logical/vector clocks|V|18.5 18.4 17.2
Broadcast order (FIFO, causal, total)|V|46.bài2 46.2 46.3
Idempotence, tombstones|K|7.2 17.4 7.3
Quorums|V|33.4
Raft|V|33.5
Two-phase commit|V|35.4
Linearizability|K|33.2
CRDT, operational transform|V|18.5 18.6 18.ôn
Spanner, TrueTime|D|33.5|bài báo gốc của Google`],
    ['MIT 6.5840', `MapReduce, GFS, Ray|X||hạ tầng xử lý dữ liệu lớn
RPC and threads|V|6.4 6.5 6.ôn
Fault tolerance: Raft|V|33.5
ZooKeeper, coordination|V|33.5 33.ôn 33.bài3
Distributed transactions|V|35.4
Chain replication, FaRM, IronFleet, SUNDR|X||nghiên cứu sâu, không cần cho dev mobile
Memcached at Facebook|K|26.3 26.ôn
AWS Lambda|V|24.6
Bitcoin, BFT|X||không liên quan tới app thường`],
    ['Lớp của Jepsen', `Causality, session guarantees (read your writes, monotonic)|K|25.3 25.4 33.2
Harvest and yield (trả kết quả thiếu)|V|37.6
Don't distribute|K|5.2 23.5 23.1
Reconciliation loops|V|35.5 17.5 35.6
ID structure|K|27.5
Immutable values|V|35.5 35.ôn
Shadow traffic, dark launch|V|42.2
Chaos engineering|V|40.6
Versioning, rollouts, feature flags|K|42.3`],
    ['Amazon', `Timeouts, retries, backoff, jitter|K|20.4 38.6
Idempotent APIs|K|7.2 7.3 7.ôn
Load shedding|K|37.4
Caching challenges|K|26.5
Queue backlogs|K|31.7 31.4 31.ôn
Avoiding fallback|V|38.3
Static stability|K|40.3
Shuffle sharding|V|38.4 38.6
Health checks|K|24.4
Fairness, throttling|K|37.2
Rollback safety|K|43.3 43.1 43.4
Leader election|V|33.5 33.6
Constant work|V|38.3
Instrumenting|K|39.1 39.2 39.4
Challenges with distributed systems|K|1.3`],
    ['Microsoft Azure', `Circuit breaker, retry storm|K|37.5
Saga, outbox|K|31.4 35.4
CQRS|V|28.5
Backends for frontends, chatty I/O|K|6.3 6.5
Bulkhead|V|38.4
Valet key|K|15.4
Strangler fig|V|32.5
Busy database|V|23.4 23.1 23.3`],
    ['OWASP', `API1 BOLA, API3, API5 phân quyền|K|41.1 41.7 41.ôn
API2 Broken authentication|K|10.3 10.6 10.bài3
API4 không giới hạn tài nguyên|K|37.2 37.3 37.6
API6 luồng nhạy cảm bị bot|K|48.5 41.bài3 48.bài2
API7 SSRF|V|41.2
API8, API9 cấu hình sai, API cũ bị quên|V|41.2 11.ôn
API10 tin dữ liệu của API bên thứ ba|V|35.3 35.5 35.ôn`],
    ['Android', `Offline-first|K|16.2 16.6 16.ôn
App architecture (SSOT, UDF)|K|12.2 12.5
Network access, radio, pin|K|22.2 22.bài1 22.6
WorkManager|K|22.3 22.4 22.ôn
Android vitals|V|39.6
In-app updates|K|42.6 42.bài1 42.1`],
    ['Firebase', `FCM TTL, priority, collapse, token, tăng dần|K|21.3 21.1 21.2
Firestore offline, distributed counter|V|27.bài1 17.2 17.6`],
    ['Apple', `APNs, background push|K|21.bài2 21.1 21.2
Live Activity cập nhật từ server|V|21.6 47.6 47.ôn
Background URLSession, BGTask|K|15.5 22.4 15.bài4
CKSyncEngine|V|17.6
App Attest, Keychain|K|10.6 41.4 41.5
MetricKit|V|39.6
Phased release|K|42.2 42.6 42.ôn
URLCache, Low Data Mode|K|13.2 13.5
HLS|V|14.6`],
    ['RFC', `RFC 9110 idempotent methods|K|7.2 7.3
RFC 9111, 5861 cache, stale-while-revalidate|K|13.3 13.2
RFC 9457 problem details|K|9.3 9.bài2
RFC 6585 429, Retry-After|K|9.4 37.6 37.ôn
9745, RFC 8594 Deprecation, Sunset|V|11.5
9700, 8252, RFC 9449 OAuth cho app|K|10.2
RFC 9562 UUIDv7|K|27.5
RFC 6455 WebSocket|V|19.4 19.6 19.ôn`],
    ['Bản nháp của IETF', `Idempotency-Key|K|7.3 7.ôn
Resumable upload|K|15.2
RateLimit headers|V|37.3`],
    ['Khung CS2023', `SF-Design: tiêu chí thiết kế, bản thiết kế tổng quan|K|2.5 5.4 2.bài3
SF-Reliability: bug, fault, failure; redundancy|K|40.2 40.3 40.1
SPD-Mobile: thiết kế API cho app, ràng buộc của máy, pin|K|22.6 22.1 22.2
SPD-Mobile: native hay cross-platform|V|32.7
SPD-Mobile: cảm biến, AR, telephony|X||là lập trình thiết bị, không phải thiết kế hệ thống
DM-NoSQL|K|28.1
DM-Distributed|K|25.1 25.2 27.1`],
    ['Gergely Orosz', `State, navigation, DI, build time, app size|V|32.1 32.2 32.6
Forced upgrading, feature flag hell, experimentation|K|42.3 42.6 42.bài4
Client-side data migration|K|43.6 43.bài3
Localization, accessibility|D|21.3 52.6|khoá SwiftUI`],
    ['Báo cáo sự cố', `AWS 10/2025, Facebook 2021, Cloudflare 11/2025, Slack 1/2021, Kinesis 2020, S3 2017|K|40.5 40.bài4 38.2`],
    ['Bài báo khoa học', `Metastable failures|K|38.2
TAO, DynamoDB|V|28.4`],
    ['Blog kỹ thuật', `Messenger Iris/MQTT, LightSpeed, ảnh xem trước 200 byte|K|14.4 17.5 46.5
Slack realtime, phân trang, job queue|K|8.2 20.3 20.6
Discord tin nhắn, gateway, fan-out|K|27.4 46.7
Dropbox sync, test ngẫu nhiên|K|49.bài5 49.5 49.6
Dropbox viết chung C++|V|32.7
Stripe idempotency, versioning, migration, ledger, webhook|K|7.5 11.4 35.2
X algorithm (nguồn ứng viên, xếp hạng)|V|45.5 45.2 45.6
Uber H3|K|29.3
local-first, CRDT (Yjs, Automerge)|V|18.5 18.6`]
  ];

  const list = () => COURSE.flatMap(p => p.chapters), part = c => COURSE.findIndex(p => p.chapters.includes(c));
  // 'n.k' thành liên kết tới bước, 'n.bàik' tới trang bài tập, 'n.ôn' tới câu ôn
  const link = n => { const [c, k] = n.split('.'), x = list()[c], go = k === 'ôn' ? x.steps.length + 1 : k.startsWith('bài') ? x.steps.length + 2 : k, say = k === 'ôn' ? `ôn ${c}` : k.startsWith('bài') ? `${c} bài ${k.slice(3)}` : n;
    return `<a class="nb" href="#${x.id}-${go}" aria-label="${k === 'ôn' ? `câu ôn ${c}` : k.startsWith('bài') ? `chương ${say}` : `bước ${n}`}">${say}</a>`; };
  // dấu phẩy đi liền với liên kết đứng trước nó khi xuống dòng
  const links = a => a.map((n, i) => i < a.length - 1 ? `<span class="nb">${link(n)},</span>` : link(n)).join(' ');
  const starts = (s, mark) => s.d.some(x => typeof x === 'string' && x.split(/\n\s*\n/).some(b => b.trim().startsWith(mark)));
  const where = (c, no, f) => c.steps.flatMap((s, i) => f(s) ? [`${no}.${i + 1}`] : []);
  const older = (c, no) => { const t = c.steps.flatMap(s => s.d.filter(x => typeof x === 'string')).concat(c.quiz.map(q => `${q.q} ${q.w || ''}`)).join(' ').replace(/&nbsp;/g, ' ');
    return [...new Set([...t.matchAll(/[Cc]hương (\d+)(?:(?:, | và | tới )(\d+))*/g)].flatMap(m => m[0].match(/\d+/g).map(Number)))].filter(n => n < no).sort((a, b) => a - b); };
  const head = (c, no) => `**${no}. ${c.name}**`;
  // bề rộng hai cột đầu, cho bảng dài khỏi co giãn theo từ dài nhất
  const fixed = (a, b, table) => `<div class="fixed" style="--a:${a}%;--b:${b}%">${table}</div>`;

  const deep = () => list().map((c, no) => [c, no]).filter(([c]) => INFO.deep.includes(part(c)));
  const depth = () => fixed(28, 36, grid('Chương|Con số chính|Nằm ở bước', deep().map(([c, no]) => [head(c, no), NUM[no].map(([at, say]) => `${say} (${link(at)})`).join('. '),
    [['vấn đề', s => s.g === 'v'], ['cách chạy', s => s.g === 'c'], ['khi nào không cần', s => starts(s, '# ')], ['app thấy gì', s => starts(s, '@ ')]].map(([n, f]) => `${n} ${links(where(c, no, f))}`).join('<br>')]), 'Năm phần phải có của mỗi chương từ phần II tới phần VIII'));
  const full = () => deep().filter(([c, no]) => NUM[no] && [s => s.g === 'v', s => s.g === 'c', s => starts(s, '# '), s => starts(s, '@ ')].every(f => where(c, no, f).length)).length;
  // chương 2, 3, 5 và 44 làm mẫu bằng hình hoặc bằng phép tính, không bằng code
  const SHOWN = { 2: ['2.5'], 3: ['3.2', '3.3', '3.4'], 5: ['5.2', '5.4'], 44: ['44.3', '44.5'] };
  // chương về kỹ thuật thì bài toán là bước nêu vấn đề, các chương còn lại thì ghi tay
  const asks = (c, no) => INFO.deep.includes(part(c)) ? where(c, no, s => s.g === 'v') : [{ 1: '1.3', 5: '5.2' }[no] || `${no}.1`];
  const taught = () => list().map((c, no) => [c, no]).filter(([c]) => c.goals);
  const demo = (c, no) => SHOWN[no] || where(c, no, s => s.d.some(x => x?.code !== undefined));
  const past = c => c.quiz.filter(q => q.old).map(q => list().findIndex(x => x.id === q.old));
  const whole = () => taught().filter(([c, no]) => (no === 1 || past(c).length) && demo(c, no).length && exOf(c.id).length && c.quiz.some(q => q.own) && c.mine).length;
  const teach = () => fixed(30, 35, grid('Chương|Bài toán và bài cũ|Làm mẫu rồi tự làm', taught().map(([c, no]) => { const old = older(c, no), test = past(c);
    return [head(c, no), `Bài toán ở ${links(asks(c, no))}. ` + (no === 1 ? 'Gợi lại kinh nghiệm gọi API mà người học đã có' : `${old.length ? `Bài nhắc chương ${old.join(', ')}. ` : ''}Câu ôn nhắc chương ${test.join(', ')}`),
      `${exOf(c.id).length} bài tập, ${c.quiz.length} câu ôn, một việc trên app của bạn. Mẫu ở ${links(demo(c, no))}`]; }), 'Mỗi chương mở bằng bài toán nào, gợi lại bài nào, làm mẫu ở đâu và có bao nhiêu bài tự làm'));
  const topics = () => TOPICS.map(([from, t]) => [from, t.split('\n').map(x => x.split('|'))]);
  const cover = () => fixed(40, 24, grid('Chủ đề|Lấy từ|Dạy ở', topics().flatMap(([from, t]) => t.map(([name, lv, at, why]) => [esc(name).replace(/\//g, '/<wbr>'), from, lv === 'X' ? `Không dạy, vì ${why}` : `${at ? links(at.split(' ')) : ''}${lv === 'D' ? `. Học kỹ ở ${why}` : ''}`])), 'Các chủ đề đã đối chiếu, nơi lấy ra và bước dạy nó'));
  const topicCount = () => { const all = topics().flatMap(x => x[1]); return [all.filter(x => x[1] !== 'X').length, all.length]; };
  const goals = () => { const all = taught().flatMap(([c]) => c.goals.map((_, i) => c.quiz.some(q => q.g === i) || exOf(c.id).some(e => e.g === i))); return [all.filter(Boolean).length, all.length]; };
  const wcag = () => fixed(42, 18, grid('Tiêu chí|Kết quả|Căn cứ', WCAG.map(([n, lv, name, r, how]) => [`${n} ${name} (${lv})`, r === 'Đạt' ? r : 'Không áp dụng', how]), 'Các tiêu chí mức A và AA của WCAG 2.2 và kết quả soát'));
  const oscqr = () => fixed(42, 14, grid('Tiêu chuẩn|Kết quả|Căn cứ', OSCQR.map(([n, name, r, how]) => [`${n}. ${name}`, r, how]), 'Các tiêu chuẩn OSCQR hợp với khoá tự học và kết quả soát'));
  const quiz = () => grid('Quy tắc|Cách soát', QUIZ.map(([n, name, how]) => [`${n}. ${name}`, how]), 'Các quy tắc viết câu trắc nghiệm và cách soát');
  return { full, whole, taught, fixed, topicCount, goals, deep, wcagPass: () => WCAG.filter(x => x[3] === 'Đạt').length, wcagAll: () => WCAG.length, oscqrAll: () => OSCQR.length, quizAll: () => QUIZ.length,
    folds: () => [[`Chiều sâu của ${deep().length} chương`, depth], [`Cách dạy của ${taught().length} chương`, teach], [`${topicCount()[1]} chủ đề đã đối chiếu`, cover], [`${OSCQR.length} tiêu chuẩn của khoá học trực tuyến`, oscqr], [`${WCAG.length} tiêu chí truy cập`, wcag], [`${QUIZ.length} quy tắc viết câu ôn`, quiz]].map(([n, f]) => fold(n, f())).join('') };
})();
