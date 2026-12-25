// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
Object.assign(EX, {
'mau': [
  ex('Pha ba cốc', EASY, `
Sửa đoạn code để in ra tổng của ba cốc.`,
    'Danh sách đang có mấy phần tử?', `
Thêm phần tử thứ ba vào danh sách, vòng lặp tự chạy thêm một lần.`,
    python({ title: 'Đề bài', run: '3' })`
total = 0
for cup in [1, 2]:
    total += cup
print(total)`,
    python({ title: 'Lời giải', run: '6' })`
total = 0
for cup in [1, 2, 3]:
    total += cup
print(total)`)
]
});
