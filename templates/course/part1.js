// Mỗi bước: { t: tên bước, s: tên ngắn ở thanh dưới, g: loại bước, d: [chữ hoặc đoạn code], v: [tên mô phỏng, cấu hình] }
// Loại bước: k Khái niệm, c Cách hoạt động, v Vấn đề, m Cách làm, t Tra cứu, q Thử sức
part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học và những gì cần biết trước.',
  steps: [
    { t: 'Khoá này gồm những phần nào', s: 'Toàn cảnh', g: 'k', d: [`
Khoá này đi qua ba ý chính:

- **Ý một** giúp người học làm được việc gì, viết thành một câu trọn vẹn.
- **Ý hai** nối tiếp ý một ra sao.
- **Ý ba** dùng để làm gì khi đi làm thật.

~ Một chỗ quen thuộc ngoài đời đi theo người học tới hết khoá.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Thử hai câu bên cạnh. Sai câu nào thì đọc lại mục đó rồi quay lại đây.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: python({ solo: 1, run: '3' })`
cups = [1, 2, 3]
print(len(cups))   # in ra 3`, yes: true, why: '«len» đếm số phần tử.' },
        { code: python({ solo: 1, run: '2' })`
a = [1]
b = a
b.append(2)
print(len(a))      # in ra 1`, yes: false, why: 'In ra 2. «a» và «b» cùng trỏ tới **một** danh sách.' }] }] }
  ],
  quiz: []
},
{
  id: 'mau', name: 'Chương mẫu', sum: 'Đủ các loại bước để chép ra dùng.',
  steps: [
    { t: 'Đi từng dòng code', s: 'Từng dòng', g: 'c', d: [`
Đoạn code của mô phỏng tự hiện ở đây, dòng đang chạy được tô sáng.`],
      v: ['trace', { title: 'Cộng dồn', code: python({ run: '3' })`
total = 0
for cup in [1, 2]:
    total += cup
print(total)`, frames: [
        { l: [1], s: { total: 0 }, n: 'Bắt đầu từ 0.' },
        { l: [2, 3], s: { total: 1, cup: 1 }, n: 'Cộng cốc thứ nhất.' },
        { l: [2, 3], s: { total: 3, cup: 2 }, n: 'Cộng cốc thứ hai.' },
        { l: [4], s: { total: 3 }, o: '3', n: 'Hết danh sách thì in ra.' }] }] },
    { t: 'So sánh theo thời gian', s: 'Dòng thời gian', g: 'k', d: [`
Đổi giữa hai cách làm rồi kéo thanh trượt.`],
      v: ['timeline', { title: 'Pha hai cốc', modes: [
        { name: 'Lần lượt', lanes: [{ n: 'Cốc 1', segs: [[0, 2, 'pha', 'run']] }, { n: 'Cốc 2', segs: [[0, 2, 'chờ', 'wait'], [2, 2, 'pha', 'run']] }], note: 'Mất 4 giây.' },
        { name: 'Cùng lúc', lanes: [{ n: 'Cốc 1', segs: [[0, 2, 'pha', 'run']] }, { n: 'Cốc 2', segs: [[0, 2, 'pha', 'run']] }], note: 'Mất 2 giây.' }] }] },
    { t: 'Một lỗi hay gặp', s: 'Lỗi hay gặp', g: 'v', d: [`
Đoạn cố ý sai có nhãn đỏ, và bộ kiểm tra bắt nó phải báo đúng lỗi này.`,
      python({ title: 'Cộng chữ với số', bad: 'TypeError' })`
print("5" + 1)`, python({ title: 'Đổi sang số trước', run: 'Cốc 6 đã pha' })`
print(brew(f"Cốc {int('5') + 1}"))`, `
! Dòng bắt đầu bằng dấu chấm than là lời cảnh báo.`] }
  ],
  quiz: [
    { q: '«total» bằng mấy sau cốc thứ nhất?', a: ['0', '1', '3'], c: 1, w: 'Lúc đó mới cộng một cốc.' },
    { q: 'Pha cùng lúc hai cốc, mỗi cốc 2 giây, mất bao lâu?', a: ['1 giây', '2 giây', '4 giây'], c: 1, w: 'Hai cốc chồng lên nhau.' }
  ]
});

part('Thực chiến',
{
  id: 'tra-cuu', name: 'Tra cứu nhanh', sum: 'Bảng thuật ngữ và nguồn tham khảo.',
  steps: [
    { t: 'Thuật ngữ', s: 'Thuật ngữ', g: 't', d: [`
<div class="wrap"><table class="stack half"><thead><tr><th>Từ</th><th>Nghĩa</th></tr></thead><tbody><tr><td>total</td><td>Tổng đang cộng dồn, ở <a href="#mau-1">chương 1</a></td></tr></tbody></table></div>`] }
  ],
  quiz: []
});
