// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'swift-concurrency',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'Swift Concurrency',
  group: 'iOS Development',        // nhóm trên trang chủ, viết giống hệt nhau thì vào chung một nhóm
  sum: 'Cho app làm nhiều việc cùng lúc mà không đơ, từ async/await, actor tới Swift 6. Học xong, bạn đọc được câu lỗi dài của trình biên dịch và biết nên sửa ở đâu.',
  need: 'Đã viết Swift cơ bản',
  lang: 'swift',
  bad: 'Lỗi ở Swift 6',                                 // nhãn trên đoạn code cố ý sai
  alt: 'Trong app mới',                                 // nhãn của tuỳ chọn alt: dự án app mới của Xcode 26
  story: { icon: 'bowl', name: 'Ở quán phở' },          // ví dụ đời thường đi suốt khoá, viết bằng dòng "~ "
  icons: ['home', 'tree', 'shield', 'flow', 'tool'],    // biểu tượng của từng phần
  keys: { run: 'Đang chạy trên thread', wait: 'Tạm dừng, không giữ thread', block: 'Chặn thread' },   // chú giải của dòng thời gian
  howto: `
<p>Mỗi bài là một chương trình hoàn chỉnh. Bấm Sao chép, dán vào «main.swift» của dự án tập (<a href="#bat-dau-4">cách tạo ở chương 0</a>) rồi chạy. Không dùng Xcode thì lưu thành «bai.swift», mở Terminal ở thư mục đó và gõ:</p>

- «swiftc -swift-version 6 bai.swift -o bai && ./bai»

Có dòng **Khung chạy thử** thì phần bên dưới nó chỉ để gọi hàm của bạn và đo kết quả, không cần đọc hay sửa. Bài có «import Synchronization» cần macOS 15 trở lên.`,
  moved: [{ 'async-await': [[1], [2], [3, 4], [5]], 'async-let': [[1], [2], [4]], 'task-group': [[1], [2], [3], [4, 5], [6]], task: [[1], [2], [3, 4, 5], [6]],
    actor: [[1], [2], [3, 4, 5], [6]], 'main-actor': [[1], [2, 3], [4]], sendable: [[1], [2], [3, 4], [5]], 'ke-thua': [[1], [2], [3, 4], [5], [6], [7]],
    continuation: [[2], [4]], 'async-stream': [[1], [2], [4]], swiftui: [[1], [2], [5]],
    migration: [[1], [2], [3], [4], [6]], 'du-an': [[1], [2, 3], [4]], executor: [[1], [2], [3], [4, 5], [6]], 'tra-cuu': [[1], [3], [4]] }],
  size: { chapters: 23, steps: 93, sims: 68, ex: 54, learn: 116 },
  cover: () => { const A = [-200, -66], B = [0, -152], D = [198, -66], E = [-152, 112], F = [152, 112], M = [0, 6];
  return scene([[A, 3.1], [B, 2.3], [D, 2.9], [E, 3.4], [F, 2.6]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
    pad(...B, 116, 100, 'Thread pool', at(-27, 0, 0, zoom(.8, chip('1'))) + at(27, 0, 0, zoom(.8, chip('2')))),
    pad(...A, 138, 100, 'Task', at(-42, -4, 0, card('1', C.coral)) + at(0, -4, 0, card('2')) + at(42, -4, 0, card('3', C.cream))),
    pad(...D, 128, 118, 'Actor', yard(116, 106, at(-6, -6, 0, zoom(.7, tower('kho', 10))), .92), { lawn, R: 1 }),
    pad(...E, 124, 112, 'MainActor', at(-18, -14, 0, phone('', .8)) + at(26, 14, 0, clerk())),
    pad(...F, 150, 104, 'AsyncStream', at(0, 0, 0, zoom(.74, belt(176))) + [-44, 0, 44].map((x, i) => at(x, 0, 21, bowl(i + 1, .62))).join(''), { R: 1 })) + `<g transform="translate(${M})">${core('Swift')}</g>`, '-310 -236 620 440'); }
});
