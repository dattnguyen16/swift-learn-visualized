// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'system-design',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'System design cho dev mobile',
  group: 'Computer Science',
  sum: 'Biến một yêu cầu mơ hồ thành con số rồi thành bản vẽ: app dùng được khi mất mạng, server lớn dần theo số người dùng, và app biết phải làm gì khi server hỏng.',
  need: 'Đã làm một app có gọi API và hiện danh sách, chưa cần biết gì về backend',
  lang: 'swift',
  bad: 'Cố ý sai',
  alt: 'Trong app mới',
  story: { icon: 'doc', name: 'Ở bưu cục' },            // viết bằng dòng "~ "
  icons: ['pen', 'flow', 'phone', 'target', 'stack', 'tree', 'warn', 'tool', 'grid'],
  // chế độ kiểm chặt: bước nào cũng có nguồn, thuật ngữ được dạy trước khi dùng, hình nào cũng có lời tả (tools/strict.mjs)
  strict: 1,
  deep: [1, 2, 3, 4, 5, 6, 7],                          // những phần mà chương nào cũng phải nói đủ: vấn đề, bên dưới, khi nào không cần, app thấy gì
  // những từ tiếng Anh coi như người học đã biết, vì đã làm một app có gọi API
  known: `app api server request json url http https get post put patch delete html web website wifi wi fi internet online offline code script backend dev
    ios ipados android iphone ipad mac macos linux apple google swift swiftui uikit kotlin python xcode terminal sql postgresql sqlite curl github
    email sms gps pin video clip file byte bit mili mysql kb mb gb tb ms id app store play click like chat facebook messenger slack discord stripe amazon aws cloud cloudflare
    dropbox uber twitter whatsapp youtube instagram tiktok netflix microsoft azure firebase redis kafka spotify shopify android studio x docker homebrew
    view viewmodel button menu tab enter copy log bug crash test mobile shipper command line tool ctrl v c km singapore mega cent robot
    swiftdata core data meta voucher main thread
    jpeg png webp logo exoplayer mbps 3x firestore docs game icloud form coroutine cpu router marketing marathon ph pdf safari chrome firefox edge ii iii iv vi vii viii ix module package widget camera c++ link urlsession taxi yoga hello interview gym covid tv kingfisher glide hz bytebytego weeebox concurrency martin kleppmann chris riccomini
    haladyna merrill wcag oscqr new york`,
  feedback: 'https://github.com/dattnguyen16/swift-learn-visualized/issues/new',   // dòng góp ý ở cuối mỗi trang
  path: { name: 'đường ôn phỏng vấn', ids: ['mot-cu-bam', 'hoi-yeu-cau', 'uoc-luong', 'do-tre', 've-so-do', 'dat-mot-don', 'phan-trang', 'bao-loi', 'nguon-du-lieu', 'cache-trong-app', 'mat-mang', 'dong-bo', 'nhan-tin', 'push', 'mot-may', 'cache-server', 'chia-du-lieu', 'hang-doi', 'tranh-nhau', 'thu-lai', 'qua-tai', 'phong-van', 'bang-tin', 'chat', 'thu-vien-anh'] },
  howto: `
<p><b>Bài viết bằng Swift.</b> Bấm Sao chép, dán vào «main.swift» của một dự án Command Line Tool trong Xcode rồi chạy. Không dùng Xcode thì lưu thành «bai.swift», mở Terminal ở thư mục đó và gõ:</p>

- «swiftc -swift-version 6 bai.swift -o bai && ./bai»

<p><b>Bài gửi bằng curl.</b> Mở server nhỏ của khoá ở một cửa sổ Terminal, rồi gõ lệnh ở cửa sổ thứ hai (<a href="#bat-dau-5">cách tải ở chương 0</a>). Tắt đi mở lại thì dữ liệu về như cũ.</p>

<p><b>Bài viết bằng SQL.</b> Lưu thành «bai.sql» rồi gõ lệnh dưới đây. Đoạn có dòng «-- máy A» và «-- máy B» thì mở hai cửa sổ «psql», mỗi máy gõ ở một cửa sổ theo đúng thứ tự trong bài.</p>

- «psql -qtA -F ' | ' -d tap -f bai.sql»`,
  size: { chapters: 52, steps: 320, sims: 316, ex: 182, learn: 371 },
  // hình bìa tự vẽ đủ thiết bị, vì trang chủ không nạp lib/net.js
  cover: () => { const M = [0, 6], A = [-204, 10], B = [-96, -118], D = [104, -118], E = [208, 10], F = [104, 124], G = [-96, 124];
    const rack = c => box(-17, -17, 0, 34, 34, 52, c) + [0, 1, 2].map(i => on('L', 0, 17, 0, `<rect x="-13" y="${-46 + i * 14}" width="26" height="9" rx="2" fill="#2a231f"/><circle cx="-8" cy="${-41.5 + i * 14}" r="1.900" fill="#9cdc9c"/>`)).join('');
    const disks = [0, 1, 2].map(i => cyl(0, 0, i * 15, 18, 13, C.amber)).join(''), fast = box(-20, -20, 0, 40, 40, 30, C.lav) + on('L', 0, 20, 0, `<path d="M3-27l-11 14h7l-3 10 12-14h-7z" fill="#fffaf5" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/>`);
    return scene([[A, 2.2], [B, 3], [D, 2.7], [E, 3.3], [F, 2.5], [G, 3.1]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
      pad(...B, 112, 92, 'Server', rack(C.peach)), pad(...D, 112, 92, 'Cache', fast, { R: 1 }),
      pad(...A, 112, 104, 'App', at(-14, 0, 0, phone('', .74)) + at(24, 8, 0, zoom(.8, pawn(C.coral)))), pad(...E, 112, 104, 'Database', disks, { R: 1 }),
      pad(...G, 112, 92, 'Thông báo', bell()), pad(...F, 124, 96, 'Hàng đợi', zoom(.86, belt(96)) + [-30, 0, 30].map(x => at(x, 0, 24, zoom(.46, crate(undefined, C.peach)))).join(''), { R: 1 })) + `<g transform="translate(${M})">${core('API')}</g>`, '-310 -224 620 440'); }
});
