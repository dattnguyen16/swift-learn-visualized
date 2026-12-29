# Học lập trình bằng hình

Web tĩnh chứa nhiều khoá tự học lập trình bằng tiếng Việt. Người dùng nêu một chủ đề, bạn làm trọn khoá học. Không có bước build: `public/` là toàn bộ những gì được đưa lên mạng.

```
public/index.html          trang chủ, mỗi khoá một thẻ <script src="courses/<mã>/course.js">
public/lib/                khung dùng chung cho mọi khoá
public/courses/<mã>/       một khoá học
public/404.html            hiện ra khi địa chỉ sai (khai báo trong wrangler.jsonc)
public/sw.js               lưu bài vào máy người học, xem mục "Học lúc mất mạng"
public/_headers            header mà Cloudflare gửi kèm, hiện chỉ để trình duyệt giữ phông lâu dài
templates/course/          khoá mẫu, chạy được, có đủ các loại bước
tools/                     tạo khoá, kiểm tra, vẽ ảnh chia sẻ link
```

## Quy trình làm một khoá mới

1. **Gửi dàn ý và chờ duyệt.** Dàn ý gồm: học xong làm được gì, cần biết gì trước, các phần và chương (mỗi chương một câu), ví dụ đời thường đi suốt khoá, ngôn ngữ và phiên bản dùng để chạy code. Chưa được duyệt thì chưa viết bài.
2. **Tra nguồn gốc** (tài liệu chính thức, đặc tả, mã nguồn), nhất là những gì đổi theo phiên bản. Ghi các nguồn chính vào chương `tra-cuu`.
3. `node tools/new-course.mjs <mã> "<Tên khoá>" "<Nhóm>"`, rồi thay hết nội dung mẫu.
4. Viết từng phần. Xong phần nào chạy kiểm tra phần đó, đừng dồn tới cuối.
5. Chạy ba bộ kiểm tra đầu tiên bên dưới, rồi tự xem ảnh chụp của từng bước (`--shot`), cả bản điện thoại và nền tối. Vẽ ảnh chia sẻ link bằng `node tools/covers.mjs <mã>` (vẽ lại khi đổi tên, `sum` hoặc hình bìa).
6. Thêm khoá vào bảng trong `README.md`, commit và đẩy lên nhánh đang làm. Nhánh `main` là bản đang chạy công khai, chỉ đưa lên khi người dùng đồng ý.

## Cách viết

- Chính xác trước, rồi dễ hiểu, rồi ngắn. Nói thẳng ý chính, thuật ngữ giữ tiếng Anh và giải thích ở lần đầu gặp.
- Viết như một người quen giỏi nghề đang giảng cho một người nghe, đọc to lên phải thấy xuôi tai. Tránh những kiểu câu làm lời văn máy móc:
  - Chuỗi câu cụt, thiếu chủ ngữ. Hãy nối các ý bằng "nên", "mà", "còn", "vì", "chẳng hạn", và để câu dài ngắn xen nhau (trung bình khoảng 16 chữ).
  - Kiểu "X: Y" lặp đi lặp lại, kể cả trong danh sách. Hãy viết thành câu trọn vẹn.
  - Tự hỏi "Vì sao X?" rồi tự trả lời, hoặc mở câu bằng "Nói gọn:", "Để ý:", "Quy tắc:".
  - Từ mơ hồ như "thứ", "món", "chỗ" khi có thể gọi đúng tên, và cách nói dịch từ tiếng Anh như "lời hứa", "miễn phí".
- Tên khoá, tên chương và tên bước nói thẳng người đọc sẽ biết thêm được gì, như “Đổi tên thuộc tính mà không mất dữ liệu” hay “Hai context cùng sửa một dòng”. Tránh tên kiểu khẩu hiệu hoặc ẩn dụ, như “SwiftData từ gốc”, “SwiftData trong một hình”, “Mặt quầy và nhà kho”.
- Chương 0 nói rõ cần biết gì trước và cho người học tự thử. Không dùng khái niệm nào trước khi dạy nó.
- Mỗi bước một ý, kèm một hình. Bước nào phải giải thích nhiều hơn một ý thì tách đôi.
- Ví dụ lấy từ một chỗ quen thuộc ngoài đời và giữ nguyên suốt khoá.
- Mỗi khái niệm mở đầu bằng **vấn đề** nó giải quyết, rồi mới tới cú pháp. Khoá `swift-concurrency` là mẫu để so.
- Nói **bên dưới xảy ra chuyện gì**, gọi tên hiểu nhầm hay gặp và nói thẳng vì sao sai (`! `). Có hai thứ gần giống nhau thì so sánh và cho một quy tắc chọn.
- Khoảng một phần ba số bước có ví dụ đời thường (`~ `). Bước nào chỉ có bảng hay danh sách thì thêm một câu nói bảng đó giúp trả lời câu hỏi gì.
- Câu ôn thiên về tình huống (“app bị thế này, vì sao?”) hơn là hỏi định nghĩa. Đáp án sai phải là điều người mới dễ tin, `w` giải thích thêm một ý mới.
- Ba đáp án của một câu ôn dài gần bằng nhau và viết cùng một kiểu, không thì người học cứ chọn câu dài nhất là đúng. Đáp án đúng nói vừa đủ ý, phần giải thích để dành cho `w`. Đáp án bị xáo mỗi lần mở nên đừng viết “cả hai câu trên” hay “cách đầu tiên”, mà gọi thẳng tên đáp án đó. Ba đáp án đều là con số thì viết từ nhỏ tới lớn, trang sẽ giữ nguyên thứ tự ấy. Code trong câu hỏi, đáp án và `w` cũng đặt trong `«»`.
- Code phải chạy được trong dự án mặc định của người học, nói rõ cách tạo dự án đó ở chương 0 hoặc trong `howto`. Nếu có hai kiểu dự án phổ biến thì kiểm tra cả hai và ghi khác biệt vào `alt`.
- Nút Sao chép đưa ra code dán vào tệp trống là chạy. Kiểu và hàm phụ đặt trong `prelude.js`, khung tự ghép đúng những gì cần.
- Chương nào cũng có câu ôn và bài tập (từ Khởi động tới Khó), trừ chương 0 và chương tra cứu. Bài tập có gợi ý, lời giải và lý do.
- Dòng code nên dưới 60 ký tự để ít phải xuống dòng trên điện thoại. SQL thì từ khoá viết hoa, còn tên kiểu và tên hàm viết thường.
- Đừng chỉ vào hình bằng vị trí hay bằng màu (“hình bên”, “ô màu đỏ”), vì trên điện thoại hình nằm chỗ khác và có người không phân biệt được màu. Hãy viết “trong hình” và gọi tên khối.

## Kiểm tra

```bash
node tools/check.mjs <mã> --fix
```

```bash
node tools/check-code.mjs <mã>
```

```bash
node tools/check-ui.mjs <mã> --shot <thư mục nháp>
```

```bash
AXE=<đường dẫn>/axe.min.js node tools/check-a11y.mjs <mã>
```

```bash
node tools/check-offline.mjs
```

- `check.mjs`: cấu trúc, liên kết, số chương được nhắc, hình lỗi, độ dài đáp án câu ôn. Thêm `--fix` thì ghi lại `size` trong `course.js`, phần `<head>` của `index.html` (tên, lời tả, ảnh chia sẻ, lấy từ `course.js`), `app.webmanifest` và `files.json`. Chạy vài giây. Sửa bất cứ tệp nào trong `public/` thì chạy lại với `--fix` trước khi commit, vì `files.json` giữ mã băm của từng tệp.
- `check-code.mjs`: chạy đúng những gì nút Sao chép đưa ra, so với `run`, `bad`, `crash`, `hang`. `--only 9` là chỉ chương 9, `--alt` là môi trường thứ hai của ngôn ngữ. Đoạn nào bị bỏ qua phải nói lại cho người dùng.
- `check-ui.mjs`: mở mọi trang ở năm cỡ màn hình, bấm thử mô phỏng, trả lời câu ôn, mở lời giải, bắt lỗi JS, tràn ngang và trang máy tính cao hơn cửa sổ, rồi thử lúc mạng yếu làm thiếu một tệp. `--only <mã chương>` là một chương. Mặc định chạy bằng Chromium, thêm `--browser webkit` là bộ máy của Safari. Máy đám mây chỉ cài sẵn Chromium, muốn có WebKit thì lấy trong image `mcr.microsoft.com/playwright`: thẻ `v1.20.0-focal` có Safari 15.4 và Chrome 101, `v1.31.0-jammy` có Safari 16.4 và Chrome 111, `v1.38.1-jammy` có Safari 17 và Chrome 117.
- `check-a11y.mjs`: soát mọi trang bằng axe-core (WCAG 2.2 mức A và AA) ở nền sáng và tối, đi hết trang bằng phím Tab, trả lời câu ôn chỉ bằng bàn phím, giãn chữ và thu còn 320px. Với khoá `strict` thì thêm lời tả hình (phải đổi khi bấm sang bước khác), độ tương phản của chữ trong hình và nhãn đè lên nhau. Bộ `axe.min.js` lấy trong gói npm `axe-core`, tải về thư mục nháp.
- `check-offline.mjs`: cài thành app và học lúc mất mạng. Nó giả làm mạng đứt, mạng treo, máy chủ lỗi và bản web mới vừa đưa lên, rồi xem bài có mở được và có đúng bản mới không. Cũng nhận `--browser webkit` và `firefox`. Chạy lại khi sửa `sw.js`, `shell.js`, `home.js`, `load.mjs`, hoặc khi khoá có thêm loại tệp mới.
- Sửa gì trong `public/lib/` thì kiểm tra lại **mọi** khoá (bỏ mã khoá đi).

Swift thường không có sẵn trên máy đám mây: tải bộ công cụ Linux từ download.swift.org vào thư mục nháp rồi đặt `SWIFTC=<đường dẫn>/usr/bin/swiftc`. Ngôn ngữ khác xem `tools/langs/index.mjs`. Kotlin mới có phần tô màu, chưa có cách chạy thử.

Đoạn Swift có dòng `import Testing` được chạy như một tệp test. `run` của nó là các dòng `✔` và `✘` theo thứ tự trong code, đã bỏ thời gian và số dòng, kể cả khi test cố ý hỏng. Đoạn dạng này chỉ chạy thử trên Linux.

Hai ngôn ngữ chạy với máy chủ thật nằm trong `tools/langs/`:

- `http`: các lệnh `curl` gửi tới `server.py` của khoá. Mỗi đoạn có một server mới tinh ở cổng riêng, trong bài thì viết `localhost:8080`.
- `pg`: SQL chạy trên một PostgreSQL tạm, mỗi đoạn một database trống. Dòng `-- máy A`, `-- máy B` (và `-- máy C`) mở nhiều kết nối cùng lúc, câu nào phải đợi khoá thì in `đang đợi`. Cần có sẵn PostgreSQL 16 (`PGBIN` nếu nằm ở thư mục khác).

Khoá `networking` có những đoạn ghi `real`, cần Internet hoặc nhân Linux đủ tính năng nên máy đám mây bỏ qua. Mỗi lần khoá này hoặc khoá `system-design` được đẩy lên, workflow **Chạy thử code trên Linux** chạy lại cả hai khoá trên máy thật, kèm những đoạn đó. Đợi lần chạy ấy xong và đọc kết quả rồi mới báo là đạt.

SwiftData, SwiftUI và WidgetKit chỉ có trên máy Apple, nên trên Linux những đoạn đó bị bỏ qua. Chạy chúng trên macOS bằng GitHub Actions: tab **Actions → Chạy thử code trên macOS → Run workflow**, hoặc gọi `POST /repos/{owner}/{repo}/actions/workflows/mac.yml/dispatches` với `inputs.args` là tham số của `check-code.mjs` (ví dụ `swiftdata --alt`). Đoạn có `lib: 1` được biên dịch với SDK iPhone. `inputs.files` nhận tệp chưa commit (tar.gz mã hoá base64, dưới 64 KB). Hàng đợi máy macOS có khi mất hơn 10 phút, nên gom việc vào ít lần chạy.

### Ảnh chụp màn hình thật cho SwiftUI

Đoạn code có `shot: 1` (hoặc viết bằng `ui` như khoá `swiftui`) phải có View chính tên `ContentView`. `tools/shots.mjs` chạy từng đoạn trên iPhone giả lập và chụp lại, ảnh nằm ở `courses/<mã>/shots/<mã chương>-<bước>.webp`.

1. Chạy workflow ở trên với `tools/shots.mjs <mã>`. Thêm `--part 1/3` để chia cho nhiều máy, `--only '^bo-cuc'` để chụp lại vài ảnh. Code phải được đẩy lên nhánh trước.
2. Lưu nhật ký của lần chạy rồi `node tools/shots.mjs <mã> --save <nhật ký>`.
3. Xem từng ảnh xem có đúng với lời trong bài không. Sửa code thì chụp lại.

Bước không có `v` thì tự lấy ảnh làm hình. Muốn so vài biến thể thì dùng `v: turns('Tên', 'mid', x => ui`…${x}…`, [['nút', 'chỗ thay vào code', 'giải thích'], …])`. Phần màn hình được cắt: `mid`, `top`, `low`, `full` (`crop` của bước hoặc của đoạn code). Cuối tệp của phần cuối cùng phải gọi `shotScenes()`, xem `courses/swiftui/part5.js`.

## Các tệp của một khoá

| Tệp | Nội dung |
| --- | --- |
| `course.js` | Tên, mô tả, ngôn ngữ, hình bìa. Trang chủ cũng nạp tệp này nên không đặt bài học ở đây |
| `prelude.js` | Tạo thẻ code cho từng ngôn ngữ, và các khối code phụ |
| `part1.js`, `part2.js`… | Nội dung từng phần, mỗi tệp một `part(tên, ...chương)` |
| `exercises.js` | Bài tập theo mã chương |
| `scenes.js` | Hình isometric của từng bước |
| `viz.js` | Mô phỏng riêng của khoá, nếu cần |
| `sources.js`, `audit.js` | Sổ nguồn và phiếu soát của khoá kiểm chặt |
| `server.py`, `do/` | Server nhỏ để gửi thử bằng `curl`, và các kịch bản đo ra những con số ghi trong bài |
| `index.html` | Danh sách `<script>`. Thêm tệp mới thì thêm vào đây, giữ nguyên thứ tự |

`course({...})`:

- Bắt buộc: `id` (trùng tên thư mục, không đổi về sau vì là tiền tố lưu tiến độ), `title`, `group` (nhóm trên trang chủ, ví dụ `iOS Development`; dùng lại tên nhóm có sẵn nếu hợp), `sum`, `need`, `lang`, `icons` (mỗi phần một biểu tượng, tên lấy từ `ICON` trong `lib/core.js`), `size`, `cover`.
- Tuỳ chọn: `story: { icon, name }`, `howto` (cách chạy code, hiện ở trang bài tập), `alt` (tên môi trường thứ hai), `bad` (chữ trên nhãn đỏ), `keys` (chú giải của dòng thời gian), `feedback` (địa chỉ nhận góp ý, hiện ở cuối mỗi trang).

Chương: `{ id, name, sum, steps, quiz: [{ q, a: [...], c: vị trí đáp án đúng, w: giải thích }] }`. Tối đa 5 câu ôn. Mã chương là chữ thường không dấu, không kết thúc bằng số. Chương đầu tiên trong khoá là chương 0. Chương tên `tra-cuu` được đưa lên thanh trên cùng, không có câu ôn thì ghi `quiz: []`, và nên có tối đa 8 bước để các nút bước trên điện thoại còn đủ rộng.

Bước: `{ t, s, g, d, v }`

- `t` tên bước, `s` tên ngắn ở thanh dưới (tối đa 22 chữ).
- `g` loại bước: `k` khái niệm, `c` cách hoạt động, `v` vấn đề, `m` cách làm, `t` tra cứu, `q` thử sức.
- `d` mảng gồm chữ và đoạn code. Trong chữ: `«code»`, `**đậm**`, dòng `- ` là danh sách, `~ ` là ví dụ đời thường, `! ` là cảnh báo, khối bắt đầu bằng `<` là HTML. Các khối cách nhau một dòng trống. Phần nào phải tính từ cả khoá (bảng thuật ngữ, danh sách nguồn, phiếu soát) thì đưa vào `d` một hàm trả về chữ, trang chỉ gọi khi mở bước đó. Hình phải tính từ cả khoá thì viết `get v() { return […] }`.
- `v` là `[tên mô phỏng, cấu hình]`. Không có `v` thì phải có `SCENES['<mã chương>-<bước>']`.
- Liên kết trong bài: `<a href="#<mã chương>-<bước>">chương N</a>`, chỉ dùng trong khối HTML. Trong bảng có cột "Chương" thì dùng `${chap(N, '<mã>-<bước>')}`.

Đoạn code: `` python`...` `` hoặc `` python({ title, run, ... })`...` ``. Các tuỳ chọn ghi ở đầu hàm `code` trong `lib/core.js`. Đoạn nào cũng nên có `run` (kết quả in ra) hoặc `bad` (lỗi phải có) để được kiểm tra thật. Đoạn chỉ sống trong app (có `View`, `App`) thì ghi `lib: 1`: chỉ kiểm tra là biên dịch được. Nội dung là chuỗi thô, nhưng dấu `` ` `` và `${` vẫn phải viết `${'`'}` và `${'$'}{`.

Bài tập: `ex(tên, EASY | MID | HARD, đề, gợi ý, giải thích, code đề, code giải)`. Khung tự xếp từ dễ tới khó khi hiện ra. Dấu “đã làm xong” lưu theo vị trí trong tệp, nên bài mới thì thêm vào cuối chương. Bài không in ra gì (như màn hình SwiftUI) thì tả bằng chữ: `now` ở code đề, `want` ở code giải.

Mô phỏng dùng chung trong `lib/viz.js`:

| Tên | Dùng khi | Cấu hình |
| --- | --- | --- |
| `trace` | Đi từng dòng code | `title, code, frames: [{ l: [dòng], s: trạng thái, o: in ra, n: lời }]`, cần `SCENES[key] = (s, h) => [nền, vật]` và `SCENES[key].vb` |
| `timeline` | So sánh theo thời gian | `title, unit, tick: khoảng cách giữa hai số trên trục (nếu muốn tự chọn), modes: [{ name, note, lanes: [{ n, segs: [[bắt đầu, dài, nhãn, run/wait/block/other]] }] }]` |
| `sorter` | Đoán đúng hay sai | `title, ask, yes, no, items: [{ code hoặc txt, yes, why }]` |
| `decide` | Chọn cách làm | `title, nodes: { start: { q, y, n }, ...: { r, d } }` |

Mô phỏng `tabs` (vài nút, mỗi nút một trạng thái của cùng một hình) nằm trong `lib/stage.js`: `title, tabs: [{ name, s: trạng thái, o: in ra, n: lời }]`, cần `SCENES[key] = (s, h, i)` và `.vb`. Các hàm dựng cảnh nhanh `still`, `stage`, `vals` và bảng `table` cũng ở đó. Khoá nào dùng thì nạp `lib/stage.js` ngay sau `lib/viz.js`.

Sơ đồ hệ thống và mạng nằm trong `lib/net.js`, nạp sau `lib/stage.js`. Khai báo ngay trong `v` của bước, lời tả hình được sinh ra từ chính khai báo:

| Hàm | Vẽ gì | Ví dụ |
| --- | --- | --- |
| `sys` | Các khối trên một lưới, gói tin chạy trên dây. Đưa mảng thì đi từng bước, đưa đối tượng thì mỗi tên là một nút | `sys('Tên', 'app lb api1 db / . . api2 .', 'app-lb lb-api1 lb-api2 api1-db', [['lời', 'app>lb ask đặt đơn; db data 120 đơn', { kv, cut, tag, dim }], …])` |
| `seq` | Hai tới bốn máy trao đổi theo thời gian | `seq('Tên', 'app api=Server_A', [['0>1 ask đặt đơn', 'lời'], ['0x1 ask bị mất', 'lời'], ['1 amber tạo đơn', 'lời']])` |
| `chart` | Một khung đứng yên của `sys` | `chart('app db', 'app-db', 'app>db ask đọc')` |
| `pic` | Hình đứng yên tự vẽ, kèm lời tả | `pic('lời tả', () => scene(…))` |

Tên khối lấy trong `KIT` (`app`, `api`, `db`, `cache`, `queue`, `work`, `push`…), đổi nhãn bằng `api1=Server_A`, khoá thêm khối bằng `Object.assign(KIT, …)`. Màu gói tin: `ask` hỏi, `ans` trả lời, `data` dữ liệu, `amber` việc đang làm, `bad` hỏng.

Chủ đề cần thứ khác (cây, bộ nhớ, gói tin, hàng đợi…) thì viết mô phỏng riêng trong `viz.js` của khoá: `VIZ.ten = (el, c) => {...}` với `lay`, `live`, `walk`, `every`. Khi khoá thứ hai cũng cần thì chuyển vào `lib/`. Xem `courses/swift-concurrency/viz.js` làm mẫu.

Hình vẽ trong `lib/iso.js`: bệ `pad` và `pads`, nối bằng `rod` hoặc `arc`, vật đặt trên bệ (`pawn`, `card`, `crate`, `tower`, `chip`, `key`, `phone`, `mon`, `board`, `lock`, `flag`, `mark`, `cyl`, `box`…), màu trong `C`. Hình vẽ ở khung khoảng 600 × 400, tâm ở 0, 0.

### Khoá kiểm chặt

Khai báo `strict: 1` trong `course.js` thì `check.mjs` soát thêm theo `tools/strict.mjs`. Khoá `system-design` và `design-pattern` dùng chế độ này, và khoá mới cũng nên dùng. Người viết phải ghi thêm:

- **Nguồn.** `sources.js` gọi `sources({ mã: ['https://…', 'Tên nguồn'] })`, mỗi bước ghi `src: ['mã', …]` và nguồn hiện ở cuối bài. Có sẵn `tinh` (phép tính trong bài) và `chay` (kết quả chạy code trong bài). Lời giải bài tập ghi nguồn bằng `${srcLine(['mã'])}`. Chỉ liệt kê nguồn đã đọc bản gốc, và mỗi link một mã.
- **Phép tính.** Số nào nhân chia ra được thì viết `${calc('2e6 * 20 / 86400', '463')}`, máy sẽ tính lại và so.
- **Thuật ngữ.** Bước nào dạy từ mới thì ghi `new: { 'từ': 'nghĩa' }`. Từ tiếng Anh dùng trước khi dạy là lỗi, trừ những từ trong `known` của `course.js`. Các nghĩa này gom lại thành bảng thuật ngữ ở chương cuối.
- **Mục tiêu.** Chương có `goals: [...]` (ít nhất hai) và `mine` (việc làm ngay với app của người học). Mỗi mục tiêu phải có câu ôn ghi `g: số thứ tự` hoặc bài tập ghi mức là `[MID, số thứ tự]`, đếm từ 0.
- **Câu ôn.** Ghi thêm `at` là bước cần xem lại. Chương nào cũng cần một câu tự trả lời (`own: 'câu mẫu'`, không có `a`) và một câu nhắc chương cũ (`old: 'mã chương'`). Câu chỉ hỏi định nghĩa thì ghi `fact: 1`, tối đa 30%. Máy còn soát vài quy tắc viết câu trắc nghiệm: đáp án viết khẳng định (không có “không, chưa, đừng”), không dùng từ tuyệt đối như “chắc chắn, hoàn toàn”, và mỗi chương tối đa hai câu có đáp án đúng dài nhất.
- **Hai khối chữ.** `@ ` là “Nhìn từ app”, nói app thấy gì khi phần này hỏng. `# ` là “Khi nào không cần”. Những phần có số thứ tự (đếm từ 0) trong `deep` thì chương nào cũng phải có đủ hai khối, một bước nêu vấn đề và một bước nói cách hoạt động.
- **Câu văn.** Không câu nào quá 40 chữ, trung bình mỗi chương tối đa 18. Thêm `--dai` để in ra những câu trên 30 chữ.
- **Bảng và hình.** Bảng nào cũng có tên và cột nào cũng có tiêu đề. Hình không được chỉ dựa vào màu để phân biệt, nên thêm dấu, nét gạch hoặc chữ. Một khung hình không đặt hai gói tin có nhãn trên cùng một dây.
- **Phiếu soát.** `audit.js` giữ kết quả chấm theo từng tiêu chí và hiện ở bước cuối của `tra-cuu`. Vị trí từng bước thì tính từ chính khoá, phần chấm tay thì phải soát lại mỗi khi sửa bài.

`path: { name, ids }` trong `course.js` đánh dấu một đường học ngắn bằng hình cái bia ở mục lục. Chữ bài học của khoá `strict` to 16px, các khoá khác nhỏ hơn một chút.

## Trang chủ và tiến độ

- Khoá học dở gần nhất đứng trên cùng, bên dưới là các nhóm. Thứ tự nhóm và thứ tự khoá trong nhóm theo thứ tự thẻ `<script>` trong `public/index.html`, nên xếp khoá cần học trước lên trước.
- Tiến độ nằm trong `localStorage` của người học. Không có tài khoản hay máy chủ, nên đổi máy thì bắt đầu lại.

## Học lúc mất mạng

Web cài được thành app từ Chrome, Edge, Safari và iPhone. Tên, biểu tượng và trang mở đầu của app nằm trong `app.webmanifest`, sinh ra từ `tools/load.mjs`.

- `sw.js` lúc nào cũng hỏi mạng trước, nên bài vừa đưa lên là người học thấy ngay. Bản lưu trong máy chỉ dùng khi mạng hỏng, máy chủ lỗi, hoặc mạng treo quá 3 giây. Đừng đổi sang lấy bản trong máy trước: khi đó quên ghi lại `files.json` một lần là người học đọc mãi bài cũ.
- Mở khoá nào thì khoá đó được lưu. App đã cài thì lưu hết các khoá, và cuối trang chủ báo đã lưu được mấy khoá.
- `files.json` liệt kê tệp của từng khoá kèm mã băm, để máy người học chỉ tải lại những tệp đã đổi. Loại tệp mới (ví dụ `.avif`) phải thêm vào `files()` trong `tools/load.mjs` thì mới được lưu.
- Phông chữ nằm trong `lib/font/`, trang không gọi sang máy chủ nào khác. Giữ như vậy, vì tệp lấy từ nơi khác sẽ không có lúc mất mạng. Trình duyệt được giữ phông mãi (khai báo trong `_headers`), nên đổi phông thì phải đặt tên tệp mới.
- **Đừng xoá hay đổi tên `sw.js`.** Máy đã lưu bài vẫn giữ bản cũ. Muốn bỏ hẳn phần này thì xoá đoạn đăng ký ở cuối `lib/shell.js`, thay cả `sw.js` bằng đoạn dưới, để vài tháng rồi mới xoá tệp:

```js
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.map(k => caches.delete(k)))).then(() => registration.unregister())));
```

## Hay vấp

- Các tệp là `<script>` thường, chung một không gian tên: tên hằng trong khoá không được trùng tên trong `lib/`. Hai khoá thì không đụng nhau vì mỗi khoá một trang.
- `course.js` chạy trước `shell.js` và chỉ được dùng `core.js`, `iso.js`.
- Đừng khai báo `function` trong một khối `{ }` trần: Safari cũ (đã gặp ở 15.4 và 16.4) không cho hàm đó đọc biến `let` của khối, cả trang sẽ trắng dù Chromium vẫn chạy. Viết `const tên = () => …`, hoặc bọc cả tệp trong `(() => { … })()` như `lib/app.js`. `check.mjs` bắt được lỗi này.
- Safari 15.4 cắt chuỗi có dấu tiếng Việt bị sai: vừa `split` một chuỗi vừa dùng chính chuỗi đó làm tên khoá của một đối tượng thì phần cắt ra thành ký tự rỗng. Hãy dùng xong các phần cắt ra rồi mới lấy chuỗi gốc làm khoá. `check-ui.mjs --browser webkit` bắt được lỗi này.
- Bản WebKit trong image `v1.33.0-jammy` tự nhận là Safari 16.4 nhưng là bản làm dở của tháng 4/2023 và có lỗi riêng: trang nào có service worker, dù rỗng, cũng thỉnh thoảng sập (`page crashed`). Các bản từ đầu năm 2023, tháng 7/2023, tháng 9/2023 và bản mới nhất đều không bị. Vì vậy đừng dùng nó cho `check-offline.mjs`.
- Hình nào tự chuyển động cũng phải dừng trong 5 giây (`run` của `rod` và `arc` đã tự dừng), và viền của ô nhập, nút bấm dùng màu `--edge` cho đủ rõ.
- Kiểu riêng của trang chủ đều bắt đầu bằng `.home` ở cuối `style.css`.
- Repo và web đều công khai: không để thông tin cá nhân, khoá bí mật hay code của công ty trong bài.
- Đổi `id` khoá, mã chương hoặc số thứ tự bước là làm lệch tiến độ người đang học. Nếu buộc phải đổi, khai báo `moved` (xem `moveSteps` trong `lib/core.js`).
