// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'networking',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'Mạng máy tính',
  group: 'Computer Science',
  sum: 'Từ một bit trên dây tới cả hệ thống trên cloud: hiểu chuyện gì xảy ra khi mở một trang web, và tìm ra lỗi khi nó hỏng.',
  need: 'Dùng máy tính và một chút lập trình, chưa cần biết gì về mạng',
  lang: 'python',
  bad: 'Cố ý hỏng',
  story: { icon: 'home', name: 'Ở tiệm bánh' },            // viết bằng dòng "~ "
  icons: ['bulb', 'grid', 'flow', 'stack', 'doc', 'shield', 'tool'],
  howto: `
Bài viết bằng Python: bấm Sao chép, lưu thành «bai.py» rồi gõ «python3 bai.py». Cần Python 3.10 trở lên, không phải cài thêm gì.

<p>Bài viết bằng lệnh có «sudo»: làm trong máy Linux để tập (<a href="#bat-dau-3">cách tạo ở chương 0</a>), đừng làm trên máy đang dùng hằng ngày.</p>

Bài cấu hình Cisco: gõ trong Packet Tracer. Phần này không chạy thử tự động được, chỉ đối chiếu với tài liệu.`,
  // các chương đã chèn thêm bước: bước cũ thứ n nay là bước nào (mục cuối là phần câu ôn), để tiến độ không bị lệch
  moved: [{
    'do-tre': [[1], [2], [4], [5]], 'wifi': [[1], [2], [3], [6]],
    'dia-chi-ip': [[1], [2, 3], [4], [5]], 'bang-dinh-tuyen': [[1], [3], [4], [6], [8]], 'ospf': [[1], [3], [4], [5], [6], [7]],
    'cong-socket': [[1], [2], [3], [4], [6], [8]], 'ket-noi-tcp': [[1], [2], [3], [4], [6], [7]],
    'tin-cay': [[1], [2], [3], [4], [6]], 'tac-nghen': [[1], [2], [3, 4], [5], [6]],
    'dns': [[1], [2], [3], [4], [6], [7]], 'http': [[1], [2], [3], [4], [6], [7], [8]],
    'firewall': [[1], [2], [3], [5], [6]], 'load-balancer': [[1], [2], [3], [5], [6], [7]], 'container': [[1], [2], [4], [5], [6]], 'khoanh-vung': [[1], [2], [3], [5]],
  }],
  size: { chapters: 41, steps: 192, sims: 167, ex: 85, learn: 232 },
  // hình bìa tự vẽ đủ thiết bị, vì trang chủ không nạp viz.js của khoá
  cover: () => { const R = [0, 4], A = [-196, -74], B = [0, -146], D = [198, -74], E = [-150, 104], F = [152, 104];
    const pc = box(-15, -8, 0, 30, 16, 4, C.steel) + at(0, 0, 4, box(-26, -3, 0, 52, 6, 38, C.dark) + on('L', 0, 3, 0, `<rect x="-22" y="-34" width="44" height="30" rx="2" fill="${lite(C.lav, .35)}"/><path d="M-15-25h22M-15-18h30M-15-11h15" stroke="${OL}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`));
    const rack = box(-18, -18, 0, 36, 36, 54, C.peach) + [0, 1, 2].map(i => on('L', 0, 18, 0, `<rect x="-14" y="${-48 + i * 15}" width="28" height="10" rx="2" fill="#2a231f"/><circle cx="-9" cy="${-43 + i * 15}" r="2" fill="#9cdc9c"/>`)).join('');
    const ports = box(-34, -18, 0, 68, 36, 16, C.sage) + on('L', 0, 18, 0, [0, 1, 2, 3].map(i => `<rect x="${-27 + i * 14}" y="-12" width="10" height="8" rx="1.500" fill="#2a231f"/>`).join(''));
    const shop = box(-24, -18, 0, 48, 36, 28, C.cream) + box(-28, -22, 28, 56, 44, 7, C.coral) + on('L', 0, 18, 0, `<rect x="-17" y="-19" width="13" height="19" fill="#7a4632"/>`);
    return scene([[A, 2.4], [B, 3], [D, 2.7], [E, 3.3], [F, 2.2]].map(([a, t]) => rod(R, a, { run: t })).join('') + pads(
      pad(...B, 116, 96, 'DNS', [0, 1, 2].map(i => cyl(0, 0, i * 15, 18, 13, C.amber)).join('')),
      pad(...A, 128, 100, 'Tiệm bánh', shop), pad(...D, 122, 100, 'Web server', rack, { R: 1 }),
      pad(...E, 128, 104, 'Switch', ports), pad(...F, 128, 104, 'Máy khách', pc, { R: 1 })) + `<g transform="translate(${R})">${core('IP')}</g>`, '-310 -232 620 440'); }
});
