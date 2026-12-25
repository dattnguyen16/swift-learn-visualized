// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: '__ID__',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: '__TITLE__',
  group: '__GROUP__',  // nhóm trên trang chủ, viết giống hệt nhau thì vào chung một nhóm
  sum: 'MẪU: một câu nói học xong thì làm được gì.',
  need: 'MẪU: cần biết gì trước',
  lang: 'python',                                       // ngôn ngữ code chính, xem lib/langs.js
  story: { icon: 'bulb', name: 'Ví dụ' },               // ví dụ đời thường đi suốt khoá, viết bằng dòng "~ "
  icons: ['home', 'tool'],                              // biểu tượng của từng phần, xem ICON trong lib/core.js
  howto: `
Mỗi bài là một chương trình hoàn chỉnh. Bấm Sao chép, lưu thành «bai.py» rồi gõ:

- «python3 bai.py»`,
  size: { chapters: 0, steps: 0, sims: 0, ex: 0, learn: 0 },   // node tools/check.mjs --fix tự ghi
  cover: () => scene(rod([0, 0], [-150, 50]) + rod([0, 0], [150, 50]) + pads(
    pad(0, -70, 150, 120, 'Một', at(0, 0, 0, crate('1'))),
    pad(-160, 60, 140, 110, 'Hai', at(0, 0, 0, card('2'))),
    pad(160, 60, 140, 110, 'Ba', at(0, 0, 0, pawn(C.coral, '3')), { R: 1 })), '-300 -200 600 400')
});
