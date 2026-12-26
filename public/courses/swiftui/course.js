// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'swiftui',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'SwiftUI',
  group: 'iOS Development',  // nhóm trên trang chủ, viết giống hệt nhau thì vào chung một nhóm
  sum: 'Từ một dòng Text tới một app nhiều màn hình: bố cục, dữ liệu, điều hướng, chuyển động, và vì sao màn hình tự đổi.',
  need: 'Swift cơ bản: struct, closure, optional, protocol',
  lang: 'swift',
  bad: 'Cố ý sai',
  alt: 'Trong app mới',
  story: { icon: 'bulb', name: 'Ở rạp phim' },               // viết bằng dòng "~ "
  icons: ['home', 'flow', 'grid', 'pen', 'tool'],            // biểu tượng của từng phần
  howto: `
<p>Bấm Sao chép, dán đè lên toàn bộ «ContentView.swift» của dự án app (<a href="#bat-dau-3">cách tạo ở chương 0</a>), rồi xem ở khung Preview hoặc bấm Run.</p>

Đoạn nào có «@main» thì thay cho tệp «…App.swift». Một số đề bài cố ý chưa biên dịch được, vì còn thiếu phần bạn phải viết.`,
  // các bước mới chen vào giữa chương: bước cũ thứ 1, 2, 3… giờ là bước nào
  // số cũ của bước và câu ôn → số mới
  moved: [{
    'chu-anh': [[1], [3], [4], [5], [6]], binding: [[1], [2], [3], [4], [6]], environment: [[1], [2], [3], [4], [6]],
    'danh-sach': [[1], [2], [3], [6], [7]], luoi: [[1], [2], [3], [4], [6]], 'dieu-huong': [[1], [2], [3], [4], [6]],
    'tab-sheet': [[1], [2], [3], [5], [6]], 'nhap-lieu': [[1], [3], [4], [6], [7]], 'tim-kiem': [[1], [3], [4], [6], [7]],
    'chuyen-dong': [[1], [2], [3], [4], [7]], 'chuyen-canh': [[1], [2], [3], [4], [6]], 'cu-chi': [[1], [2], [3], [5]], ve: [[1], [3], [5], [6], [8]],
    'phong-cach': [[1], [2], [4], [5], [6]], 'tai-du-lieu': [[1], [2], [3], [5]], 'tro-nang': [[1], [3], [5], [6], [7]], uikit: [[1], [2], [4], [5]],
    'du-an': [[1], [2], [3], [4], [6]], 'tra-cuu': [[1], [2], [3], [6]]
  }],
  size: { chapters: 32, steps: 160, sims: 88, ex: 63, learn: 191 },   // node tools/check.mjs --fix tự ghi
  cover: () => { const A = [-196, -70], B = [6, -148], D = [200, -62], E = [-120, 112], F = [130, 116], M = [2, 4];
    const lines = (c, w) => box(-30, -4, 0, 60, 8, 50, '#fffaf5', { r: 3 }) + on('L', 0, 4, 0, `<rect x="-24" y="-44" width="48" height="16" rx="3" fill="${c}"/><path d="M-24-20h${w}M-24-11h${w - 14}" stroke="${OL}" stroke-width="2.600" stroke-linecap="round"/>`);
    const poster = (c, x) => at(x, 0, 0, box(-15, -4, 0, 30, 8, 44, c, { r: 3 }) + on('L', 0, 4, 0, `<circle cy="-26" r="7" fill="#fff" opacity=".85"/><path d="M-9-9h18" stroke="${inkOn(c)}" stroke-width="2.400" stroke-linecap="round"/>`));
    return scene([[A, 3.1], [B, 2.3], [D, 2.9], [E, 3.4], [F, 2.6]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
      pad(...B, 128, 104, 'View', lines(C.coral, 40)),
      pad(...A, 146, 108, 'Stack', key('', C.amber, 90, 22) + at(0, 0, 9, key('', C.sage, 70, 22)) + at(0, 0, 18, key('', C.lav, 50, 22))),
      pad(...D, 150, 116, 'List', [C.coral, C.lav, C.sage].map((c, i) => poster(c, (i - 1) * 40)).join(''), { R: 1 }),
      pad(...E, 134, 110, '@State', at(-24, 0, 0, crate('2', C.amber)) + at(30, 0, 0, crate('3', C.sage))),
      pad(...F, 146, 108, 'Animation', at(-34, 0, 0, `<circle cy="-10" r="10" fill="${C.coral}" opacity=".3"/>`) + at(-8, 0, 0, `<circle cy="-16" r="11" fill="${C.coral}" opacity=".55"/>`) + at(24, 0, 0, `<circle cy="-14" r="13" fill="${C.coral}" stroke="${OL}" stroke-width="1.500"/>`), { R: 1 })) + `<g transform="translate(${M})">${core('SwiftUI')}</g>`, '-310 -236 620 440'); }
});
