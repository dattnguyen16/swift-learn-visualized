# Học lập trình bằng hình

Các khoá tự học lập trình bằng tiếng Việt. Mỗi bài nói một ý ngắn, có hình để bấm thử và code đã chạy thật. Chương nào cũng có câu ôn và bài tập kèm lời giải.

Học tại: https://swift-learn-visualized.dattnguyen16.workers.dev

### iOS Development

| Khoá | Nội dung | Cần biết trước |
| --- | --- | --- |
| [Swift](public/courses/swift) | Toàn bộ phần hướng dẫn trong sách Swift của Apple, thêm cách làm package và viết test, Swift 6.4, 34 chương | Đã biết một ngôn ngữ khác |
| [Swift Concurrency](public/courses/swift-concurrency) | Chạy nhiều việc cùng lúc mà app không đơ, tránh data race, đọc câu lỗi và chuyển dự án cũ sang Swift 6, Swift 6.4, 23 chương | Đã viết Swift cơ bản |
| [SwiftUI](public/courses/swiftui) | Từ một dòng `Text` tới app nhiều màn hình, có ảnh chụp từ iPhone giả lập, iOS 27, 32 chương | Swift cơ bản |
| [SwiftData](public/courses/swiftdata) | Lưu, tìm, chạy nền, đồng bộ iCloud và đổi cấu trúc mà không mất dữ liệu cũ, iOS 27, 29 chương | Swift cơ bản và từng dựng một màn hình SwiftUI |
| [Design pattern trong Swift](public/courses/design-pattern) | Nhận ra code sắp khó sửa, đủ 23 pattern của Gang of Four, rồi MVVM, Coordinator, Repository, TCA và Clean Architecture, cuối khoá làm một app có test, Swift 6.4, 33 chương | Protocol, closure, enum và vài màn hình SwiftUI |

### Computer Science

| Khoá | Nội dung | Cần biết trước |
| --- | --- | --- |
| [Mạng máy tính](public/courses/networking) | Từ sợi cáp tới HTTPS, VPC và gỡ lỗi mạng, có lab Linux và Python, 41 chương | Một chút lập trình, chưa cần biết gì về mạng |
| [System design cho dev mobile](public/courses/system-design) | Biến yêu cầu thành con số rồi thành bản vẽ, app dùng được khi mất mạng, server lớn dần, bảy đề thiết kế trọn vẹn, bước nào cũng ghi nguồn, 52 chương | Đã làm một app có gọi API, chưa cần biết gì về backend |

## Thêm khoá mới

Mở một phiên Claude Code trên repo này và nói chủ đề, ví dụ: *"Làm cho tôi một khoá về Git"*. Claude sẽ:

1. Gửi dàn ý: các chương, cần biết gì trước, học xong làm được gì.
2. Chờ bạn sửa và duyệt.
3. Viết cả khoá, chạy thử mọi đoạn code, kiểm tra giao diện trên máy tính và điện thoại, rồi đẩy lên GitHub.

Quy trình và định dạng bài học nằm trong [CLAUDE.md](CLAUDE.md).

## Xem trên máy

Mở thẳng `public/index.html`, hoặc:

```bash
python3 -m http.server 8000 --directory public
```

- Phím mũi tên trái, phải để chuyển bước. `Ctrl K` hoặc `⌘ K` để tìm bài.
- Tiến độ lưu trong trình duyệt, không gửi đi đâu. Đổi máy, đổi trình duyệt hoặc đổi địa chỉ web thì tiến độ bắt đầu lại.

## Cài thành app

Web này cài được thành app trên máy tính và điện thoại. App mở trong cửa sổ riêng, tự lấy bài mới khi có mạng, và học được cả lúc mất mạng.

- Trên Chrome hoặc Edge, bấm biểu tượng cài đặt ở cuối thanh địa chỉ.
- Trên Safari của máy Mac, mở menu **File** rồi chọn **Add to Dock** (cần macOS Sonoma trở lên).
- Trên iPhone và iPad, bấm nút chia sẻ rồi chọn **Add to Home Screen**.

App cài từ Safari có tiến độ riêng, không mang tiến độ đang có trong trình duyệt sang được.

## Đưa lên Cloudflare

Chỉ cần nối repo một lần, sau đó mỗi lần nhánh `main` có thay đổi thì web tự cập nhật.

1. Đăng nhập [dash.cloudflare.com](https://dash.cloudflare.com), vào **Workers & Pages** → **Create application**.
2. Chọn **GitHub**, cho Cloudflare quyền đọc repo `swift-learn-visualized`, rồi chọn repo đó.
3. Kiểm tra các ô:
   - Tên dự án: `swift-learn-visualized`, phải trùng với `name` trong `wrangler.jsonc`, nếu không bản dựng sẽ lỗi.
   - Build command: để trống.
   - Deploy command: `npx wrangler deploy`.
   - Nhánh chính: `main`.
4. Bấm **Save and Deploy**.

Trang này chỉ có tệp tĩnh nên không tốn phí: Cloudflare [không tính tiền và không giới hạn lượt tải tệp tĩnh](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Gói miễn phí cho tối đa 20.000 tệp, mỗi tệp tối đa 25 MiB.

## Kiểm tra

Cần Node 22 trở lên. Kiểm tra giao diện cần thêm Playwright, chạy thử code thì cần trình biên dịch của ngôn ngữ đó.

```bash
node tools/check.mjs
```

```bash
node tools/check-code.mjs
```

```bash
node tools/check-ui.mjs
```

```bash
AXE=<đường dẫn>/axe.min.js node tools/check-a11y.mjs
```

```bash
node tools/check-offline.mjs
```

Lệnh đầu kiểm tra cấu trúc, liên kết và câu ôn. Lệnh thứ hai biên dịch và chạy mọi đoạn code đúng như nút Sao chép đưa ra. Lệnh thứ ba mở từng trang ở năm cỡ màn hình. Lệnh thứ tư soát xem người dùng bàn phím và trình đọc màn hình có dùng được không, theo chuẩn WCAG 2.2. Lệnh cuối thử cài thành app và học lúc mất mạng.
