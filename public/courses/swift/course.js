// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'swift',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'Swift',
  group: 'iOS Development',        // nhóm trên trang chủ, viết giống hệt nhau thì vào chung một nhóm
  sum: 'Từ biến, hàm và struct tới protocol, generics, ARC và cách viết test. Học xong, bạn đọc được code Swift của người khác và tự viết được phần lõi của một app.',
  need: 'Biến, điều kiện, vòng lặp và hàm ở một ngôn ngữ bất kỳ',
  lang: 'swift',
  bad: 'Cố ý sai',
  alt: 'Trong app mới',                                          // khác biệt ở dự án app mới của Xcode: mặc định MainActor
  story: { icon: 'bulb', name: 'Ở tiệm trà sữa' },               // viết bằng dòng "~ "
  icons: ['home', 'flow', 'grid', 'shield', 'stack', 'tool'],    // biểu tượng của từng phần
  howto: `
<p>Mỗi bài là một chương trình hoàn chỉnh. Bấm Sao chép, dán vào «main.swift» của dự án tập (<a href="#bat-dau-4">cách tạo ở chương 0</a>) rồi chạy. Không dùng Xcode thì lưu thành «bai.swift», mở Terminal ở thư mục đó và gõ:</p>

- «swiftc -swift-version 6 bai.swift -o bai && ./bai»

<p>Bài nào có «import Testing» là tệp test. Bạn dán nó vào thư mục «Tests» của một package (<a href="#package-1">cách tạo ở chương 32</a>) rồi gõ «swift test».</p>

Một số đề bài cố ý chưa biên dịch được, vì còn thiếu phần bạn phải viết.`,
  // mỗi lần thêm hay tách bước là một mục: số cũ của bước, câu ôn, bài tập → các số mới
  moved: [{ 'protocol-them': [[1], [2], [3], [5], [6]] }, {
    so: [[1], [2], [4], [5], [6]], chuoi: [[1, 2], [3], [4], [7], [8]], optional: [[1], [2], [3], [5], [6], [7]], 'bo-suu-tap': [[1], [4], [5], [6], [7], [8]],
    ham: [[1], [2], [4], [5, 6], [7], [8]], closure: [[1], [2], [3], [7], [8]], capture: [[1], [2, 3], [4], [5], [6], [7]],
    property: [[1], [2], [3], [4], [7], [8]], 'khoi-tao': [[1], [2], [3], [5], [6]], 'ke-thua': [[1], [2], [3], [5], [6]],
    loi: [[1], [2], [4], [7], [8]], arc: [[1], [2], [3, 4], [5], [6], [7]], 'protocol-them': [[1], [2], [3], [4], [7], [8]], generics: [[1], [2], [3], [4], [7], [8]],
    'toan-tu': [[1], [3], [4], [5], [6]], 'du-an': [[1], [2], [3], [4], [6], [7]]
  }],
  size: { chapters: 34, steps: 150, sims: 122, ex: 80, learn: 183 },
  cover: () => { const A = [-200, -66], B = [0, -152], D = [198, -66], E = [-152, 112], F = [152, 112], M = [0, 6];
    const cup = (c, k) => `<g transform="scale(${k})"><path d="M5-44L13-68" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M5-44L13-68" stroke="${C.sage}" stroke-width="4" stroke-linecap="round"/><path d="M-16-44H16L11 1Q0 7-11 1Z" fill="${c}" stroke="${OL}" stroke-width="1.500"/><g fill="${OL}"><circle cx="-6" cy="-3" r="3"/><circle cx="1" cy="-1" r="3"/><circle cx="7" cy="-4" r="3"/></g><ellipse cy="-44" rx="17.500" ry="6" fill="#fff8f2" stroke="${OL}" stroke-width="1.500"/></g>`;
    return scene([[A, 3.1], [B, 2.3], [D, 2.9], [E, 3.4], [F, 2.6]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
      pad(...B, 116, 100, 'Hàm', at(-22, 0, 0, key('{ }', C.amber, 44, 44)) + at(28, 0, 0, key('$0', C.peach, 44, 44))),
      pad(...A, 138, 100, 'struct', at(-38, 0, 0, cup(C.broth, .8)) + at(4, 0, 0, cup(C.sage, .8)) + at(46, 0, 0, cup(C.lav, .8))),
      pad(...D, 128, 112, 'class', at(0, -6, 0, zoom(.8, tower('ref', 2))), { R: 1 }),
      pad(...E, 130, 108, 'Optional', at(-26, 0, 0, crate('5', C.amber)) + at(30, 0, 0, ghost(crate('nil'), .6))),
      pad(...F, 140, 104, 'protocol', at(-34, 0, 0, pawn(C.coral)) + at(4, 0, 0, pawn(C.sage)) + at(42, 0, 0, pawn(C.lav)), { R: 1 })) + `<g transform="translate(${M})">${core('Swift')}</g>`, '-310 -236 620 440'); }
});
