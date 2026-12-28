// Khai báo của khoá học. Trang chủ cũng nạp tệp này để vẽ thẻ khoá học, nên không đặt nội dung bài ở đây.
course({
  id: 'design-pattern',        // trùng tên thư mục, cũng là tiền tố khi lưu tiến độ nên đừng đổi
  title: 'Design pattern trong Swift',
  group: 'iOS Development',
  sum: 'Nhận ra code sắp khó sửa, chọn đúng pattern hoặc quyết định không cần, rồi tổ chức cả app theo MVVM, Coordinator hay Clean Architecture mà vẫn test được.',
  need: 'Protocol, closure, enum và vài màn hình SwiftUI, biết sơ async/await. Chưa cần UIKit',
  lang: 'swift',
  bad: 'Cố ý sai',
  alt: 'Trong app mới',                                          // khác biệt ở dự án app mới của Xcode: mặc định MainActor
  story: { icon: 'home', name: 'Ở khách sạn' },                  // viết bằng dòng "~ "
  icons: ['bulb', 'tool', 'stack', 'flow', 'tree', 'target'],
  // chế độ kiểm chặt: bước nào cũng có nguồn, thuật ngữ được dạy trước khi dùng, hình nào cũng có lời tả (tools/strict.mjs)
  strict: 1,
  deep: [1, 2, 3, 4],
  feedback: 'https://github.com/dattnguyen16/swift-learn-visualized/issues/new',   // dòng góp ý ở cuối mỗi trang
  // những từ tiếng Anh coi như người học đã biết sau khoá Swift và SwiftUI, cùng tên của 23 pattern để kể ra được trước khi dạy
  known: `app api server json url http https get post id ui code swift swiftui uikit xcode apple google ios ipados android iphone ipad mac macos linux github foundation internet web website wifi safari chrome
    struct class enum protocol extension closure optional dictionary self init let var switch case default if else for async await task actor main thread sendable compiler package module framework library sdk
    object view button text list sheet tab menu app store test preview bug crash log demo click like video file email sms camera pin gb mb kb ms byte
    dev team sprint review senior junior freelance kotlin java python javascript c++ objective c smalltalk lisp dylan combine rxswift swiftdata core data keychain facebook stripe momo wwdc
    design pattern patterns singleton factory method abstract builder prototype adapter facade decorator proxy composite bridge flyweight strategy template state delegate observer command memento chain of responsibility iterator visitor mediator interpreter
    mvc mvp mvvm viper redux tca clean architecture coordinator repository suite spa combo minibar hotel online offline a b x y property taxi database static func shared booking viewbuilder urlcomponents bool weak observable link qr buffet mainactor concurrency cache session massive build widget designer marketing token form line tool testing iv solid gof dependency injection christopher alexander erich gamma richard helm ralph johnson john vlissides peter norvig martin fowler kent beck robert sandi metz michael feathers john gossman microsoft soroush khanlou bluetooth zalo bertrand meyer barbara gerard meszaros mark seemann use entities drivers mutual mobile new libraries and embedded content commit storyboard hacking with viblo notification pdf excel lru least recently used ice cubes kickstarter isowords guru system swinject needle simple settings language version`,
  path: { name: 'đường ôn phỏng vấn', ids: ['giup-gi', 'solid-soi', 'solid-ld', 'dependency-injection', 'singleton', 'factory', 'adapter', 'facade', 'decorator', 'strategy', 'state', 'delegate', 'observer', 'mvc', 'mvvm', 'coordinator', 'clean-viper', 'phong-van'] },
  howto: `
<p>Mỗi bài là một chương trình hoàn chỉnh. Bấm Sao chép, dán vào «main.swift» của một dự án Command Line Tool đã đổi sang Swift 6 rồi chạy (<a href="#bat-dau-4">cách tạo ở chương 0</a>). Không dùng Xcode thì lưu thành «bai.swift», mở Terminal ở thư mục đó và gõ:</p>

- «swiftc -swift-version 6 bai.swift -o bai && ./bai»

<p>Bài nào có «import Testing» là tệp test. Bạn dán đè lên tệp có sẵn trong thư mục «Tests» của một package rồi gõ «swift test».</p>

Đoạn có «View» hoặc «App» thì dán vào một dự án app iOS. Một số đề bài cố ý chưa đạt, vì còn thiếu phần bạn phải viết.`,
  size: { chapters: 33, steps: 203, sims: 202, ex: 97, learn: 235 },
  cover: () => { const M = [0, 6], A = [-206, -52], B = [0, -148], D = [206, -52], E = [-162, 116], F = [162, 116];
    const plate = box(-23, -5, 0, 46, 10, 48, C.cream, { r: 5 }) + on('L', 0, 5, 0, `<rect x="-16" y="-40" width="32" height="32" rx="11" fill="#fff" stroke="${OL}" stroke-width="1.600"/><circle cx="-6.500" cy="-24" r="3.600" fill="${OL}"/><circle cx="6.500" cy="-24" r="3.600" fill="${OL}"/>`);
    const plug = box(-16, -13, 0, 32, 26, 20, C.sage) + `<path d="M-7-20v-18M7-18v-18" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M-7-20v-18M7-18v-18" stroke="#e9e0d8" stroke-width="3.800" stroke-linecap="round"/>`;
    const bed = c => box(-25, -15, 0, 50, 30, 9, '#b9825f') + box(-23, -13, 9, 46, 26, 7, '#fffaf5') + box(-21, -10, 16, 11, 20, 5, '#ffffff') + box(-6, -13, 16, 29, 26, 3, c);
    const gift = c => box(-18, -18, 0, 36, 36, 25, c) + on('L', 0, 18, 0, '<path d="M0-25v25" stroke="#fffaf5" stroke-width="5.500"/>') + on('R', 18, 0, 0, '<path d="M0-25v25" stroke="#fffaf5" stroke-width="5.500"/>') + on('T', 0, 0, 25, '<path d="M0-18v36M-18 0h36" stroke="#fffaf5" stroke-width="5.500"/>');
    return scene([[A, 2.4], [B, 3], [D, 2.7], [E, 3.3], [F, 2.5]].map(([a, t]) => rod(M, a, { run: t })).join('') + pads(
      pad(...B, 132, 100, 'Adapter', at(-28, 0, 0, plug) + at(30, 0, 0, plate)),
      pad(...A, 132, 104, 'Factory', zoom(.86, belt(100)) + [-32, 0, 32].map((x, i) => at(x, 0, 24, zoom(.44, bed([C.coral, C.sage, C.lav][i])))).join('')),
      pad(...D, 128, 104, 'Observer', at(-22, 4, 0, bell()) + at(34, -8, 0, zoom(.5, phone('')))  , { R: 1 }),
      pad(...E, 132, 108, 'Strategy', [[-36, '-10%', C.sage], [0, '-20%', C.amber], [36, '+15%', C.coral]].map(([x, s, c]) => at(x, 0, 0, zoom(.86, card(s, c)))).join('')),
      pad(...F, 132, 108, 'Decorator', at(-30, 0, 0, gift(C.lav)) + at(26, 0, 0, gift(C.peach)), { R: 1 })) + `<g transform="translate(${M})">${core('MVVM')}</g>`, '-310 -236 620 448'); }
});
