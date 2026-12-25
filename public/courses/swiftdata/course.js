// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'swiftdata',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'SwiftData từ gốc',
  group: 'iOS Development',        // nhóm trên trang chủ, viết giống hệt nhau thì vào chung một nhóm
  sum: 'Từ @Model tới chuyển đổi dữ liệu và chạy nền: lưu, tìm và đổi cấu trúc mà không mất gì của người dùng.',
  need: 'Swift cơ bản và từng dựng một màn hình SwiftUI',
  lang: 'swift',
  bad: 'Cố ý sai',
  alt: 'Trong app mới',                                          // khác biệt ở dự án app mới của Xcode: mặc định MainActor
  story: { icon: 'book', name: 'Ở tiệm thuê truyện' },           // viết bằng dòng "~ "
  icons: ['home', 'search', 'flow', 'tree', 'shield', 'tool'],   // biểu tượng của từng phần
  howto: `
<p>Bấm Sao chép, dán vào «main.swift» của dự án tập (<a href="#bat-dau-3">cách tạo ở chương 0</a>) rồi chạy. Đoạn nào có «View» hoặc «App» thì đặt vào một dự án app.</p>

Không dùng Xcode thì lưu thành «bai.swift», mở Terminal ở thư mục đó và gõ:

- «swiftc -swift-version 6 bai.swift -o bai && ./bai»

SwiftData chỉ có trên hệ điều hành của Apple, nên cần một máy Mac. Một số đề bài cố ý chưa biên dịch được, vì còn thiếu phần bạn phải viết.`,
  size: { chapters: 27, steps: 101, sims: 50, ex: 37, learn: 127 },   // node tools/check.mjs --fix tự ghi
  cover: () => { const A = [-196, -70], B = [6, -148], D = [200, -62], E = [-120, 112], F = [130, 116], M = [2, 4];
    const vol = (c, h = 40) => box(-7, -13, 0, 14, 26, h, c, { r: 2 }) + word('L', 0, 13, h - 12, '', 9);
    const books = (cs, k = 1) => zoom(k, cs.map((c, i) => at((i - (cs.length - 1) / 2) * 16, 0, 0, vol(c, 34 + i % 3 * 5))).join(''));
    return scene([[A, 3.1], [B, 2.3], [D, 2.9], [E, 3.4], [F, 2.6]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
      pad(...B, 128, 104, '@Model', at(0, 0, 0, books([C.coral, C.amber, C.sage]))),
      pad(...A, 146, 108, 'ModelContext', at(-34, 0, 0, clerk()) + at(30, 0, 0, card('+1'))),
      pad(...D, 150, 116, 'ModelContainer', at(0, -26, 0, books([C.lav, C.amber, C.coral, C.sage, C.lav, C.peach])) + at(0, 26, 0, books([C.sage, C.coral, C.lav, C.amber, C.peach, C.sage])), { R: 1 }),
      pad(...E, 134, 110, '@Query', at(0, 0, 0, phone('', .9))),
      pad(...F, 146, 108, '@Relationship', rod(I(-38, 0), I(40, 0)) + at(-40, 0, 0, pawn(C.coral)) + at(42, 0, 0, books([C.amber, C.sage])), { R: 1 })) + `<g transform="translate(${M})">${core('Data')}</g>`, '-310 -236 620 440'); }
});
