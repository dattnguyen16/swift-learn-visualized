part('Từ yêu cầu tới bản vẽ',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Khoá này giúp được gì, nên đi đường nào, và vẽ thử một đề để cuối khoá so lại.',
  steps: [
    { t: 'Học xong khoá này bạn làm được gì', s: 'Toàn cảnh', g: 'k', src: ['msd', 'hi-delivery'], new: { 'system design': 'Việc quyết định một hệ thống gồm những khối nào, khối nào gọi khối nào, và vì sao chọn như vậy.' }, d: [`
Sếp bảo “làm cho anh cái app đặt đồ ăn”, còn người phỏng vấn thì bảo “em thiết kế thử màn hình chat”. Cả hai câu đều thiếu gần hết thông tin, vậy mà bạn vẫn phải đưa ra một bản vẽ và bảo vệ được nó. Việc đó gọi là **system design**: quyết định hệ thống gồm những khối nào, khối nào gọi khối nào, và vì sao lại chọn như vậy.

Nhiều bạn làm mobile nghĩ đây là chuyện của backend. Thật ra một nửa hệ thống nằm trong túi người dùng, nơi mạng lúc có lúc mất, pin thì có hạn, và bản app cũ từ ba tháng trước vẫn còn người mở. Khoá này đi qua cả hai nửa, và lúc nào cũng nhìn từ phía app.

Học xong, bạn sẽ:

- Biến được một câu đề mơ hồ thành vài con số rồi thành bản vẽ, và nói được vì sao mỗi khối có mặt ở đó.
- Thiết kế được app vẫn dùng được khi mất mạng, và biết xử lý khi hai máy cùng sửa một dữ liệu.
- Bàn được với backend để chốt API mà không làm hỏng bản app cũ.
- Biết trước app sẽ thấy gì khi server chậm, quá tải hoặc ngừng hẳn.
- Đi hết được một buổi phỏng vấn 45 phút và tự chấm mình đang ở mức nào.

~ Khoá có hai câu chuyện đi song song. Hệ thống mà ta dựng dần là một **app giao đồ ăn** có khách, quán và shipper. Còn mỗi khi gặp một ý khó, ta ghé qua **bưu cục**, vì nghề gửi thư đã gặp gần hết những chuyện này từ cả trăm năm trước, từ thư lạc cho tới giấy báo không về.`],
      v: sys('Bấm để đi qua từng phần của khoá', 'local app net lb=Bộ_chia_việc api / push queue work cache=Kho_tạm db', 'local-app app-net net-lb lb-api api-cache api-db api-queue queue-work work-push push-app', [
        ['**Phần I** dạy cách hỏi yêu cầu, tính ra con số và vẽ. Bản vẽ đầu tiên chỉ có app, một server và một database.', '', { hot: 'app api db', run: ['app-net', 'net-lb', 'lb-api', 'api-db'], dim: 'local lb push queue work cache' }],
        ['**Phần II** lo đoạn từ app tới server: gọi API thế nào cho gọn, bấm hai lần mà chỉ tạo một đơn, và đổi API khi bản app cũ còn người dùng.', 'app>net ask đặt đơn', { hot: 'app net', dim: 'local lb push queue work cache' }],
        ['**Phần III** ở hẳn trong điện thoại: dữ liệu giữ trong máy, thao tác khi mất mạng, rồi đồng bộ lại khi có mạng.', 'local data đơn chờ gửi', { hot: 'local app', run: ['app-local'], dim: 'lb push queue work cache' }],
        ['**Phần IV** đi chiều ngược lại, từ server về app: giữ kết nối, gửi thông báo, và làm việc khi app không mở.', 'push>app amber đơn đã nấu xong', { dim: 'local lb queue cache' }],
        ['**Phần V** là lúc khách đông lên: thêm server, thêm bản sao database, thêm kho tạm cho nhanh, rồi chia dữ liệu ra nhiều máy.', 'lb>api ask; api>cache data', { hot: 'lb api cache db', dim: 'local push queue work' }],
        ['**Phần VI** lo những việc mà nhiều máy phải làm chung, như hai shipper cùng bấm nhận một đơn, hay thanh toán đi qua nhiều bước.', 'api>queue data gửi hoá đơn; queue>work data', { hot: 'queue work', dim: 'local push cache' }],
        ['**Phần VII** cho từng khối hỏng lần lượt, để thấy lỗi lan ra sao và app nên làm gì lúc đó.', 'lb>api bad', { cut: ['api-db'], hot: 'app api db', dim: 'local push queue work' }],
        ['**Phần VIII và IX** dạy cách thay đổi khi hệ thống đang chạy, rồi cho bạn tự thiết kế trọn vẹn bảy đề.', 'app>net ask; net>lb ask; lb>api ask; api>db data', { hot: 'local app net lb api push queue work cache db' }]]) },
    { t: 'Chọn đường học cho mình', s: 'Đường học', g: 'k', src: ['hi-assess', 'msd', 'oscqr-47'], d: [`
Khoá có 53 chương, học hết thì kỹ nhất, nhưng không phải ai cũng cần hết. Có hai đường:

- **Đường đầy đủ** đi lần lượt từ chương 1 tới chương 51. Mỗi ngày một chương thì khoảng hai tháng.
- **Đường ôn phỏng vấn** có 25 chương, là những chương có hình cái bia ở mục lục. Phần còn lại để dành khi cần tra.

Bạn trả lời vài câu hỏi trong hình để xem nên bắt đầu từ đâu.

Chương nào cũng mở đầu bằng vài mục tiêu và kết thúc bằng câu ôn. Trong đó có một câu bạn phải **tự trả lời thành lời** trước khi mở câu mẫu, và một câu **nhắc lại chương cũ**. Bạn đừng bỏ qua hai câu này. Đọc tới đâu thấy hiểu tới đó thì dễ, còn vài hôm sau tự kể lại được cho người khác nghe mới là đã học xong.`],
      v: ['decide', { title: 'Nên bắt đầu từ đâu?', nodes: {
        start: { q: 'Bạn có buổi phỏng vấn trong khoảng một tháng tới không?', y: 'ngan', n: 'api' },
        ngan: { r: 'Đường ôn phỏng vấn, 25 chương', d: 'Bạn theo các chương có hình cái bia ở mục lục, mỗi ngày một chương. Tới chương 44 thì bấm giờ và nói thành lời, đừng chỉ đọc.' },
        api: { q: 'Bạn đang phải bàn API với backend, hoặc đang sửa lỗi do mạng chập chờn?', y: 'xong', n: 'offline' },
        xong: { r: 'Học phần I và II, rồi phần VII', d: 'Phần I cho bạn cách nói bằng con số, phần II lo API trên mạng chập chờn, còn phần VII nói về lúc server chậm và hỏng.' },
        offline: { q: 'App của bạn cần dùng được khi mất mạng?', y: 'may', n: 'het' },
        may: { r: 'Học phần I và III, rồi phần IV', d: 'Phần III dạy giữ dữ liệu trong máy và đồng bộ lại. Phần IV nói cách server báo tin mới cho app.' },
        het: { r: 'Đi lần lượt từ chương 1', d: 'Các chương nối tiếp nhau, và app giao đồ ăn cũng lớn dần lên theo từng phần.' } } }] },
    { t: 'Xem trước đề cương của cả khoá, rồi in ra nếu cần', s: 'Đề cương', g: 't', src: ['bai', 'oscqr-4'], d: [`
Bạn mở từng phần để xem mỗi chương dạy gì, và học xong thì làm được những việc nào. Thời gian là ước lượng theo tốc độ đọc 170 chữ mỗi phút, chưa tính bài tập.

<div class="bar"><button type="button" onclick="print()">In đề cương</button></div>`,
      () => syllabus(), `
Muốn giữ một bản trong máy thì ở hộp thoại in, bạn chọn lưu thành PDF.

Khoá không có hạn nộp bài, và cũng không có ai chấm bạn. Bù lại, câu ôn nào cũng có lời giải thích, bài tập nào cũng có lời giải, còn các đề ở phần IX thì kèm phiếu để bạn tự chấm từng mục.`],
      get v() { const list = COURSE.map((p, i) => [NUMERAL[i], partTime(p)]);
        return ['cols', { title: 'Mỗi phần mất khoảng bao lâu', x: 'Phần', list, show: v => hours(v), note: (n, v, i) => `**Phần ${n}, ${COURSE[i].name}** có ${COURSE[i].chapters.length} chương. Đọc và ôn mất khoảng ${hours(v)}, trong tổng số ${hours(list.reduce((a, x) => a + x[1], 0))} của cả khoá.` }]; } },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', src: ['rfc-http', 'chay'], d: [`
Bạn chỉ cần từng làm một app có gọi API, nhận JSON về rồi hiện thành danh sách. Những từ như request, JSON hay mã 404 thì coi như bạn đã gặp.

Về backend thì chưa cần biết gì, chỉ cần nghe qua ba cái tên. **Database** là nơi giữ dữ liệu lâu dài, **cache** là bản sao đặt ở gần để lấy cho nhanh, còn **load balancer** là máy đứng trước để chia việc cho nhiều server. Tới chương nào cần, chúng sẽ được dạy lại từ đầu.

Code trong bài viết bằng **Swift**. Bạn làm Android vẫn theo được, vì các đoạn code đều ngắn, và chỗ nào hai nền tảng khác nhau thì bài có nói thêm tên bên Android.

Thử năm câu trong hình. Sai một hai câu cũng không sao, bài sau sẽ nhắc lại.`],
      new: { database: 'Nơi giữ dữ liệu lâu dài, tắt máy bật lại vẫn còn, và tìm lại được nhanh.', cache: 'Bản sao đặt ở gần để lần sau lấy cho nhanh.', 'load balancer': 'Máy đứng trước, chia đều request cho nhiều server phía sau.' },
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'Server trả về mã 404 nghĩa là server đang bị hỏng.', yes: false, why: '404 là “không có địa chỉ này”. Server hỏng thì mã bắt đầu bằng số 5, chẳng hạn 500 hay 503.' },
        { code: swift({ solo: 1, run: 'Phở tái' })`
import Foundation
struct Order: Decodable { let id: Int; let dish: String }
let data = Data(#"{"id": 88, "dish": "Phở tái"}"#.utf8)
let order = try JSONDecoder().decode(Order.self, from: data)
print(order.dish)   // in ra Phở tái`, yes: true, why: 'Tên trường trong JSON khớp với tên thuộc tính nên giải mã được.' },
        { txt: 'Muốn gửi một đơn mới lên server thì app thường dùng «POST», còn lấy danh sách về thì dùng «GET».', yes: true, why: '«GET» chỉ đọc. Chương 7 sẽ nói vì sao khác biệt này rất quan trọng khi mạng rớt.' },
        { txt: '1 MB là 1.000 KB, tức khoảng một triệu byte.', yes: true, why: 'Khoá này dùng bậc 1.000 cho dễ nhẩm. Cách đếm theo 1.024 chỉ lệch vài phần trăm.' },
        { txt: 'App nhận được JSON thì chắc chắn yêu cầu của mình đã thành công.', yes: false, why: 'Server báo lỗi cũng thường gửi kèm JSON. Phải xem mã trạng thái trước.' }] }] },
    { t: 'Chuẩn bị để chạy code trong khoá', s: 'Chuẩn bị máy', g: 'm', src: ['chay'], d: [`
Code trong khoá có ba loại, và loại nào cũng chạy được trên máy bạn. Kết quả in dưới mỗi đoạn là kết quả thật, bấm Sao chép rồi chạy là thấy giống.

- **Swift**: tạo một dự án Command Line Tool trong Xcode, rồi dán code vào «main.swift».
- **curl**: gửi request thật tới một server nhỏ của khoá, viết bằng Python và không phải cài gì thêm.
- **SQL**: chạy trên PostgreSQL 16, chủ yếu ở phần V và VI. Để tới đó hãy cài.

<p>Tải <a href="server.py" download>server.py</a> về rồi mở nó trong một cửa sổ Terminal. Cửa sổ này cứ để yên, muốn dừng thì bấm Ctrl C:</p>`, sh({ title: 'Cửa sổ 1', skip: 'mở server trên máy người học', solo: 1 })`python3 server.py`, `
Mở cửa sổ thứ hai và gửi thử một request:`, http({ title: 'Cửa sổ 2', run: '{"id": 1, "name": "Phở Góc Phố", "open": true, "fee": 15000}' })`curl localhost:8080/shops/1`, `
Khi học tới phần V thì cài PostgreSQL, trên Mac nhanh nhất là dùng Homebrew:`, sh({ title: 'Cài PostgreSQL 16', skip: 'cài phần mềm trên máy người học', solo: 1 })`
brew install postgresql@16
brew services start postgresql@16
export PATH="$(brew --prefix postgresql@16)/bin:$PATH"
createdb tap`, `
! Server này viết để học. Nó giữ mọi thứ trong bộ nhớ, và cố ý hỏng khi bạn yêu cầu, nên đừng dùng cho app thật.`],
      v: chart('web=Cửa_sổ_2 api=server.py / . db=PostgreSQL', 'web-api web-db', 'web>api ask curl; web>db data psql', { hot: 'api db' }) },
    { t: 'Trang này giữ gì của bạn, và góp ý ở đâu', s: 'Về trang này', g: 'k', src: ['ma-trang', 'oscqr-14', 'oscqr-33'], d: [`
Trang này không có tài khoản, và cũng không có server nào ghi lại việc học của bạn. Dấu đã học, bài tập đã làm và điểm tự chấm đều nằm trong trình duyệt của máy bạn đang dùng. Nhờ vậy bạn vào học luôn, không phải đăng ký. Đổi lại, sang máy khác thì tiến độ bắt đầu lại từ đầu.

~ Cũng như bạn tự ghi sổ gửi hàng ở nhà. Không ai khác xem được cuốn sổ đó, nhưng lỡ làm mất thì ra bưu cục cũng chẳng có bản thứ hai.

<p>Bài học được đặt ở Cloudflare, còn phông chữ lấy từ Google. Hai bên đó thấy địa chỉ mạng của máy bạn, giống như khi bạn mở mọi trang web khác. Họ dùng nó ra sao thì xem ở <a href="https://www.cloudflare.com/privacypolicy/">chính sách riêng tư của Cloudflare</a> và <a href="https://policies.google.com/privacy">chính sách riêng tư của Google</a>.</p>

Còn ba điều nữa nên biết trước:

- **Trình duyệt** cần Safari từ bản 15.4, Chrome và Edge từ bản 101, hoặc Firefox bản mới. Điện thoại cũng học được, chỉ lúc chạy code mới cần máy tính.
- **Bản quyền** của lời, hình và code thuộc về người làm khoá, còn nguồn ghi cuối bài thuộc về tác giả của chúng. Bạn cứ học và gửi link cho bạn bè. Khoá chưa có giấy phép cho đăng lại, nên muốn chép cả bài sang nơi khác thì hỏi trước.
- **Góp ý** có ở cuối mỗi trang, số chương và số bước đã được điền sẵn. Bạn cần tài khoản GitHub, và ai cũng đọc được những gì bạn viết ở đó.`],
      v: sys('Bấm Bước tiếp để xem dữ liệu nào đi đâu', 'local=Tiến_độ web=Máy_của_bạn cdn=Cloudflare / local2=Trống web2=Máy_khác .', 'local-web web-cdn web2-cdn local2-web2', [
        ['Bạn mở một bài. Trình duyệt xin bài học, Cloudflare gửi về lời, hình và code. Bài nào cũng giống nhau cho mọi người.', 'cdn>web data bài học', { hot: 'web cdn', run: ['cdn-web'], dim: 'local2 web2' }],
        ['Bạn bấm Tiếp. Dấu đã học được ghi ngay trong máy, và **không có gì gửi ra ngoài**.', 'web>local amber đã học', { hot: 'local web', run: ['web-local'], dim: 'local2 web2 cdn' }],
        ['Tắt trang rồi hôm sau mở lại, trình duyệt đọc dấu đó ra để đưa bạn về đúng bài đang học dở.', 'local>web data đang học chương 7', { hot: 'local web', run: ['local-web'], dim: 'local2 web2 cdn' }],
        ['Mở bằng máy khác thì bài học vẫn đủ, còn kho tiến độ ở đó trống. Hai máy không biết gì về nhau, vì ở giữa không có ai giữ hộ.', 'cdn>web2 data bài học', { hot: 'web2 local2', run: ['cdn-web2'], tag: { local2: ['chưa học gì', 'amber'] } }],
        ['Muốn hai máy khớp nhau thì phải có tài khoản, một server và một database. Trang này chọn không có, vì lợi thêm chẳng bao nhiêu mà phải giữ dữ liệu của người học. Cả khoá này là những lựa chọn kiểu như vậy.', '', { hot: 'local web' }]]) },
    { t: 'Vẽ thử một đề trước khi học', s: 'Vẽ thử một đề', g: 'q', src: ['msd', 'hi-assess'], d: [`
Trước khi học, bạn lấy giấy bút và dành 20 phút cho đề này:

**“Thiết kế phần đặt đơn và theo dõi đơn của một app giao đồ ăn.”**

Nếu chưa biết bắt đầu từ đâu, bạn trả lời lần lượt mấy câu sau bằng hình hoặc bằng chữ:

- Bạn sẽ hỏi lại người ra đề những gì?
- Màn hình đặt đơn gọi API nào, gửi gì và nhận gì?
- App giữ dữ liệu gì trong máy? Phía server có những gì?
- Khách bấm đặt đơn đúng lúc mất sóng thì sao?

Vẽ sai cũng không sao, vì bản này chỉ để so. Xong rồi bạn tự chấm bằng phiếu của bước này và **chụp ảnh giữ lại**. Phiếu này sẽ quay lại ở chương 44 và ở các đề cuối khoá, nhờ vậy bạn thấy mình tiến tới đâu.

! Người mới thường được dưới 6 điểm. Bạn cứ chấm thật, vì chấm nương tay thì cuối khoá không còn gì để so.`],
      v: ['grade', { title: 'Phiếu tự chấm, lần đầu', id: 'dau-khoa', rows: RUBRIC, say: n => n < 6 ? 'Mức này rất bình thường khi chưa học. Bạn giữ lại bản vẽ, tới chương 44 sẽ dùng.' : n < 12 ? 'Bạn đã có nền rồi. Hãy để ý mục nào đang thấp nhất, vì đó là phần nên học kỹ.' : 'Bạn làm việc này không phải lần đầu. Có thể xem thẳng những chương còn yếu rồi thử các đề ở phần IX.' }] }
  ],
  quiz: []
},
{
  id: 'mot-cu-bam', name: 'Một cú bấm đi qua những đâu', sum: 'Từ ngón tay tới database rồi quay về, và những lúc app không thể biết đơn đã được tạo hay chưa.',
  goals: ['Kể được một cú bấm “Đặt đơn” đi qua những đâu và tốn thời gian ở đoạn nào', 'Phân biệt được ba kết cục: đã xong, bị từ chối, và chưa rõ', 'Giải thích được vì sao gửi thêm xác nhận cũng không làm hai bên chắc chắn hơn'],
  mine: 'Tìm lời gọi API quan trọng nhất trong app của bạn, loại có tạo ra hay thay đổi dữ liệu. Xem nhánh báo lỗi của nó: nếu hết giờ, app đang nói gì với người dùng, và câu đó có đúng trong cả ba trường hợp ở bước 3 không?',
  steps: [
    { t: 'Đường đi của một cú bấm', s: 'Đường đi', g: 'c', src: ['bl-kho', 'hi-numbers', 'tinh'], new: { 'server': 'Chương trình chạy trên máy của công ty, luôn chờ app gọi tới để trả lời.' }, d: [`
Khách bấm “Đặt đơn”, vòng quay chạy chừng nửa giây rồi màn hình hiện “Đã đặt”. Trong lúc đó, app gửi một request qua Internet tới **server**, tức là một chương trình chạy trên máy của công ty và luôn chờ người gọi tới. Server kiểm tra đơn rồi ghi vào **database**, nơi giữ dữ liệu lâu dài, tắt máy bật lại vẫn còn. Ghi xong, nó mới gửi phản hồi về cho app.

App chỉ nhìn thấy hai lúc: lúc gửi đi và lúc nhận về. Những gì xảy ra ở giữa thì app không thấy, nên khi phải chờ lâu, app cũng không biết đang kẹt ở đoạn nào.

- **Quãng đường** tốn thời gian nhất và không máy nào làm ngắn lại được. Tín hiệu đi trong cáp quang khoảng 200.000 km mỗi giây. Hà Nội cách Singapore chừng 2.200 km, nên riêng đi và về đã mất ít nhất ${calc('2200 * 2 / 200000 * 1000', '22')} ms.
- **Từ server tới database** thì rất nhanh. Hai máy nằm trong cùng một trung tâm dữ liệu chỉ cách nhau chưa tới 1 ms.
- **Sóng di động** thì thất thường. Cùng một request, lúc mất 40 ms, lúc vào thang máy mất cả chục giây.

<p>Đoạn Internet ở giữa chạy ra sao, làm thế nào để tìm được đúng server, đã có <a href="../networking/">khoá Mạng máy tính</a> nói kỹ. Khoá này chỉ cần biết đoạn đó tốn bao lâu và có lúc bị đứt.</p>

~ Bạn thả lá thư vào thùng, vài hôm sau nhận được giấy báo đã phát. Thư đi qua bao nhiêu bưu cục, nằm ở đâu bao lâu, bạn không thấy gì cả.`],
      v: sys('Khách bấm “Đặt đơn”', 'app net api db', 'app-net net-api api-db', [
        ['Khách bấm nút. App gói thông tin đơn thành một request.', 'app ask đặt đơn', { kv: [['Đã trôi qua', '0 ms'], ['Màn hình', 'Vòng quay']] }],
        ['Request đi qua Internet. Đây là đoạn dài nhất, ở ví dụ này là 40 ms mỗi chiều.', 'app>net ask đặt đơn', { kv: [['Đã trôi qua', '20 ms', 1], ['Màn hình', 'Vòng quay']] }],
        ['Server nhận được, đọc đơn và kiểm tra quán còn mở cửa không.', 'api amber kiểm tra', { kv: [['Đã trôi qua', '42 ms', 1], ['Màn hình', 'Vòng quay']] }],
        ['Server ghi đơn vào database, rồi chờ database báo là đã ghi xong.', 'api>db data đơn 88', { kv: [['Đã trôi qua', '46 ms', 1], ['Màn hình', 'Vòng quay']] }],
        ['Ghi xong, server mới gửi phản hồi kèm số đơn. Phản hồi lại phải đi hết quãng đường cũ.', 'net>app ans đơn 88', { kv: [['Đã trôi qua', '70 ms', 1], ['Màn hình', 'Vòng quay']] }],
        ['App nhận được phản hồi, tới lúc này mới đổi sang “Đã đặt”. Trong 90 ms thì 80 ms là đi đường.', 'app ans đã đặt', { kv: [['Đã trôi qua', '90 ms', 1], ['Màn hình', 'Đã đặt']] }]]) },
    { t: 'Tự gửi một đơn rồi đọc phản hồi', s: 'Gửi thử một đơn', g: 'm', src: ['rfc-http', 'chay'], new: { header: 'Những dòng tên và giá trị nằm ở đầu request hoặc phản hồi, trước phần thân.' }, d: [`
Bật server của khoá lên rồi gửi đúng những gì app sẽ gửi. Tham số «-d» là phần thân, còn «-i» bảo «curl» in cả phần đầu của phản hồi:`, http({ title: 'Đặt một tô phở', run: `HTTP/1.1 201 Created
Content-Type: application/json
Location: /orders/88
Content-Length: 75

{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}` })`
curl -i localhost:8080/orders \
  -d '{"shop": 1, "dish": "Phở tái"}'`, `
Phản hồi có ba phần, và app dùng mỗi phần vào một việc:

- **Dòng đầu** có mã trạng thái. App đọc số này trước để biết đi theo nhánh nào. Mã bắt đầu bằng 2 là server đã làm xong, bằng 4 là server từ chối vì yêu cầu có vấn đề, còn bằng 5 là chính server gặp lỗi.
- **Các header** là những dòng ghi thêm. Ở đây «Location» cho biết địa chỉ của đơn vừa tạo, để sau này app hỏi lại đúng đơn đó.
- **Phần thân** là JSON, nằm sau một dòng trống.

Mỗi lần chạy lại lệnh trên, bạn được thêm một đơn mới mang số khác. Server không hề biết bạn gõ lại vì tò mò hay vì muốn thêm một tô nữa. Bạn nhớ điều này, vì chương 7 sẽ quay lại đúng chuyện đó.`],
      v: flowOf('Phản hồi gồm ba phần nối nhau: dòng đầu ghi 201 Created, header ghi Location là /orders/88, phần thân là JSON của đơn 88.', [['Dòng đầu', '201 Created', C.sage], ['Header', 'Location', C.amber], ['Phần thân', 'JSON đơn 88', C.lav]]) },
    { t: 'Ba kiểu hỏng mà app thấy giống hệt nhau', s: 'Ba kiểu hỏng', g: 'v', src: ['stripe-idem', 'bl-kho', 'chay'], d: [`
Lần này khách bấm đúng lúc sóng chập chờn. App chờ mãi không thấy phản hồi nên báo hết giờ. Chuyện gì đã xảy ra với đơn thì có ba khả năng:

- Request rớt trên đường đi, nên server chưa hề biết có đơn này.
- Server đang làm dở thì hỏng, có thể đã ghi đơn, cũng có thể chưa.
- Đơn đã tạo xong xuôi, chỉ có phản hồi rớt trên đường về.

Server của khoá biết giả vờ hỏng theo ý bạn. «hong=truoc» là đứt trước khi làm, còn «hong=sau» là làm xong rồi mới đứt:`, http({ title: 'Đứt trước và đứt sau', run: `curl báo lỗi 52
{"orders": []}
curl báo lỗi 52
{"orders": [{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}]}` })`
order='{"shop": 1, "dish": "Phở tái"}'

curl 'localhost:8080/orders?hong=truoc' -d "$order"
echo "curl báo lỗi $?"
curl localhost:8080/orders

curl 'localhost:8080/orders?hong=sau' -d "$order"
echo "curl báo lỗi $?"
curl localhost:8080/orders`, `
Cả hai lần «curl» đều báo **cùng một lỗi**. Chỉ khi xem danh sách đơn ta mới biết lần sau đã tạo được đơn, còn lần trước thì chưa.

! Câu “Đặt đơn thất bại, vui lòng thử lại” là nói sai trong trường hợp thứ ba. Khách tin lời app, bấm lại, rồi nhận hai tô phở và trả tiền hai lần.`],
      v: seq('Cùng một màn hình báo hết giờ', 'app=App api=Server db=Database', {
        'Rớt lúc đi': [['0x1 ask đặt đơn', 'Request mất trên đường. Server không biết gì cả.', [['Đơn trong database', 'chưa có'], ['App thấy', 'đang chờ']]], ['0 bad hết giờ', 'App chờ đủ thời gian rồi báo hết giờ.', [['Đơn trong database', 'chưa có', 1], ['App thấy', 'hết giờ']]]],
        'Hỏng giữa chừng': [['0>1 ask đặt đơn', 'Request tới nơi.', [['Đơn trong database', 'chưa có'], ['App thấy', 'đang chờ']]], ['1x2 data ghi đơn', 'Server hỏng đúng lúc đang ghi. Đơn có thể đã vào database, cũng có thể chưa.', [['Đơn trong database', 'có thể có', 1], ['App thấy', 'đang chờ']]], ['0 bad hết giờ', 'App vẫn chỉ thấy hết giờ.', [['Đơn trong database', 'có thể có', 1], ['App thấy', 'hết giờ']]]],
        'Rớt lúc về': [['0>1 ask đặt đơn', 'Request tới nơi.', [['Đơn trong database', 'chưa có'], ['App thấy', 'đang chờ']]], ['1>2 data ghi đơn 88', 'Đơn đã được ghi.', [['Đơn trong database', 'đơn 88', 1], ['App thấy', 'đang chờ']]], ['1x0 ans đơn 88', 'Phản hồi mất trên đường về.', [['Đơn trong database', 'đơn 88'], ['App thấy', 'đang chờ']]], ['0 bad hết giờ', 'App báo hết giờ, trong khi quán đã bắt đầu nấu.', [['Đơn trong database', 'đơn 88', 1], ['App thấy', 'hết giờ']]]] }) },
    { t: 'Xác nhận thêm bao nhiêu lần cũng không chắc hẳn', s: 'Không thể chắc hẳn', g: 'c', src: ['cam-ds'], new: { 'two generals': 'Bài toán chứng minh rằng hai bên nói chuyện qua một đường có thể mất tin thì không bao giờ cùng chắc chắn về nhau.' }, d: [`
Bạn có thể nghĩ tới việc bắt hai bên xác nhận qua lại cho chắc. Tiếc là cách này không bao giờ đủ, và người ta đã chứng minh được điều đó.

~ Bạn gửi thư hẹn một người bạn 8 giờ sáng ở ga. Thư có thể lạc nên bạn dặn “nhận được thì viết lại cho mình”. Người bạn viết lại, nhưng thư trả lời cũng có thể lạc, thành ra tới lượt người đó không biết bạn đã yên tâm chưa. Muốn gỡ thì bạn phải gửi thêm một lá nữa, và lá đó cũng có thể lạc.

Dù gửi qua gửi lại bao nhiêu lần, **người gửi lá cuối cùng luôn là người không chắc**. Trong ngành, chuyện này có tên là bài toán **two generals**, vì bản gốc kể về hai đạo quân hẹn giờ đánh cùng lúc.

Kết quả ấy không có nghĩa là mạng vô dụng. Gửi lại vài lần thì khả năng tới nơi tăng lên rất cao, chỉ là không bao giờ đủ 100%. Vì vậy người ta thôi tìm cách để chắc chắn, mà thiết kế sao cho **không chắc cũng không gây hại**:

- **Hỏi lại** khi có mạng, chẳng hạn “đơn này của tôi đã có chưa”.
- **Gửi lại** theo cách mà server nhận hai lần vẫn chỉ tạo một đơn. Chương 7 dạy cách làm.`],
      v: seq('Hẹn nhau qua thư', 'user=Bạn user2=Người_kia', [
        ['0>1 ask hẹn 8 giờ nhé', 'Bạn gửi lá thư hẹn. Lúc này bạn chưa biết thư có tới không.', [['Người đang không chắc', 'Bạn', 1], ['Số lá thư', '1']]],
        ['1>0 ans nhận rồi', 'Bạn đọc thư trả lời thì yên tâm. Còn người kia không biết lá trả lời có tới tay bạn không.', [['Người đang không chắc', 'Người kia', 1], ['Số lá thư', '2']]],
        ['0>1 ask đã thấy thư bạn', 'Bạn báo lại để người kia yên tâm, và thế là tới lượt bạn không chắc lá này tới chưa.', [['Người đang không chắc', 'Bạn', 1], ['Số lá thư', '3']]],
        ['1>0 ans biết rồi nhé', 'Thêm một lá nữa thì sự không chắc lại sang phía bên kia. Cứ thế mãi mà không dứt được.', [['Người đang không chắc', 'Người kia', 1], ['Số lá thư', '4']]]]) },
    { t: 'App cần ba kết cục chứ không phải hai', s: 'Ba kết cục', g: 'm', src: ['ap-urlerror', 'stripe-idem', 'chay'], d: [`
Phần lớn app chỉ viết hai nhánh, thành công và thất bại. Với một lời gọi **làm thay đổi dữ liệu** như đặt đơn thì phải có thêm nhánh thứ ba là **chưa rõ**. Hệ điều hành cho bạn đủ thông tin để tách các nhánh ra:`, swift({ title: 'Đọc lỗi mạng cho đúng', run: `-1009 notSent
-1001 unknown
-1005 unknown` })`
enum Outcome {
    case done(order: Int)   // server đã tạo đơn
    case refused(String)    // server không nhận
    case notSent            // chưa rời khỏi máy
    case unknown            // không ai trả lời
}

func outcome(of error: URLError) -> Outcome {
    switch error.code {
    case .notConnectedToInternet, .cannotFindHost,
         .cannotConnectToHost:
        .notSent    // chưa nối được thì chưa gửi được gì
    default:
        .unknown    // hết giờ, đứt giữa chừng…
    }
}

let codes: [URLError.Code] = [
    .notConnectedToInternet, .timedOut, .networkConnectionLost
]
for code in codes {
    print(code.rawValue, outcome(of: URLError(code)))
}`, `
Mỗi kết cục cần một câu nói khác nhau với khách:

${grid('Kết cục|Màn hình nên nói', [['**Đã xong**', 'Đã đặt, kèm số đơn'], ['**Bị từ chối**', 'Nói đúng lý do và cho sửa, như “quán đã đóng cửa”'], ['**Chưa gửi**', 'Chưa có mạng, đơn chưa được gửi'], ['**Chưa rõ**', 'Đang kiểm tra đơn của bạn, rồi app tự hỏi lại server']], 'Mỗi kết cục của một lần đặt đơn và câu nên hiện cho khách')}

Khi phân vân, bạn cứ xếp vào “chưa rõ”. Nhầm một đơn chưa gửi thành chưa rõ thì chỉ tốn thêm một lần hỏi lại. Nhầm chiều ngược lại thì khách trả tiền hai lần.`],
      v: ['sorter', { title: 'App biết chắc chưa?', ask: 'Lúc này app đã biết chắc số phận của đơn chưa?', yes: 'Biết chắc', no: 'Chưa rõ', items: [
        { txt: 'Điện thoại đang ở chế độ máy bay, app nhận lỗi «notConnectedToInternet».', yes: true, why: 'Không nối được thì request chưa rời máy, nên chắc chắn chưa có đơn.' },
        { txt: 'App chờ 30 giây rồi nhận lỗi «timedOut».', yes: false, why: 'Hết giờ chỉ cho biết là chưa có ai trả lời.' },
        { txt: 'Server trả về mã 409 kèm câu “Quán đang đóng cửa”.', yes: true, why: 'Server đã trả lời rõ là không nhận đơn. Đây là kết cục bị từ chối.' },
        { txt: 'Đang chờ thì xe vào hầm, app nhận lỗi «networkConnectionLost».', yes: false, why: 'Kết nối đứt giữa chừng, mà đơn thì có thể đã tới nơi trước khi đứt.' },
        { txt: 'Server trả về mã 500.', yes: false, why: 'Server có trả lời, nhưng chỉ để nói là nó gặp lỗi. Lỗi đó có thể xảy ra sau khi đơn đã được ghi.' }] }] }
  ],
  quiz: [
    { q: 'Khách bấm “Đặt đơn”, app báo hết giờ. Khách gọi điện hỏi “vậy đơn của tôi có chưa?”. Trả lời thế nào mới đúng?', a: ['Đơn bị mất rồi, vì app đã báo hết giờ', 'Đơn có rồi, vì request đã rời điện thoại', 'Phải hỏi lại server thì mới biết được'], c: 2, g: 1, at: 3, w: 'Không có phản hồi thì chỉ biết là không có phản hồi. Request có thể rớt lúc đi, mà cũng có thể là phản hồi rớt lúc về.' },
    { q: 'Công ty đặt server ở Mỹ, cách khách ở Việt Nam khoảng 13.000 km. Họ đổi sang máy mạnh gấp đôi mà app vẫn chậm gần như cũ. Lý do hợp lý nhất là gì?', a: ['Thời gian chủ yếu nằm ở quãng đường', 'Máy mạnh hơn thì gửi phản hồi nặng hơn', 'App phải giải mã phản hồi thêm một lần nữa'], c: 0, g: 0, at: 1, w: `Riêng tín hiệu đi và về trong cáp đã mất ít nhất ${calc('13000 * 2 / 200000 * 1000', '130')} ms, máy mạnh tới đâu cũng không giảm được. Muốn nhanh hơn thì phải đặt server hoặc dữ liệu lại gần khách.` },
    { q: 'Để hai bên khỏi lệch nhau, một bạn đề nghị thêm hai lượt xác nhận qua lại sau mỗi lần đặt đơn. Kết quả sẽ ra sao?', a: ['Từ đó về sau hai bên khớp nhau', 'Vẫn còn một bên phải đoán', 'Server tạo thêm một đơn cho mỗi lượt'], c: 1, g: 2, at: 4, w: 'Bên gửi tin cuối cùng không bao giờ biết tin đó tới chưa. Thêm lượt chỉ đẩy sự không chắc sang phía kia, và mỗi lượt lại tốn thêm một vòng đi về.' },
    { q: 'App ngân hàng gửi lệnh chuyển tiền rồi nhận về mã 500. App nên hiểu thế nào?', a: ['Tiền còn nguyên, cho khách bấm lại ngay', 'Tiền đã bị trừ, báo chuyển thành công', 'Đằng nào cũng có thể, phải kiểm tra lại'], c: 2, g: 1, at: 5, w: 'Mã 500 chỉ nói là server gặp lỗi, có thể là lỗi sau khi đã trừ tiền. Với tiền bạc thì đừng đoán, cứ hỏi lại lịch sử giao dịch.' },
    { q: 'Đồng nghiệp viết: hễ lời gọi đặt đơn ném lỗi thì hiện “Đặt đơn thất bại”. Bạn giải thích cho họ điểm sai và đề nghị sửa ra sao?', g: 1, at: 5, own: 'Lỗi ném ra có thể là hết giờ hoặc đứt mạng giữa chừng, mà lúc đó đơn có thể đã được tạo. Nói “thất bại” sẽ khiến khách đặt lại và nhận hai phần. Nên tách ít nhất ba nhánh: server đã nhận, server từ chối, và chưa rõ. Ở nhánh chưa rõ, app hỏi lại server xem đơn đã có chưa rồi mới báo cho khách.' }
  ]
},
{
  id: 'hoi-yeu-cau', name: 'Hỏi cho rõ yêu cầu', sum: 'Biến một câu đề mơ hồ thành vài việc app phải làm và vài mức phải đạt, trước khi vẽ nét nào.',
  goals: ['Rút một câu đề thành 3 tới 5 việc app phải làm, và nói rõ việc gì để ngoài', 'Đổi những chữ như “nhanh” hay “ổn định” thành mức đo được', 'Hỏi được những câu riêng của app chạy trên điện thoại'],
  mine: 'Chọn tính năng bạn sắp làm. Viết ra nửa trang giấy: ba việc nó phải làm, hai mức phải đạt có con số, và một việc bạn chủ động để ngoài. Gửi cho người ra yêu cầu xem trước khi viết code, bạn sẽ thấy có ít nhất một chỗ hai bên hiểu khác nhau.',
  steps: [
    { t: 'Cùng một câu đề ra ba hệ thống khác nhau', s: 'Một câu, ba nghĩa', g: 'v', src: ['srw-nalsd', 'msd', 'tinh'], d: [`
“Làm app đặt đồ ăn” nghe đã rõ, cho tới khi bạn biết nó dành cho ai. Bạn bấm qua ba nút trong hình để thấy cùng một câu mà ba bản vẽ khác hẳn nhau.

Với một quán phở của nhà, cả ngày có 60 đơn. Một server nhỏ là thừa sức, và điều đáng lo là chủ quán có nghe tiếng báo đơn mới không. Với chuỗi 50 cửa hàng, mỗi nơi 300 đơn, thì có ${calc('50 * 300', '15.000')} đơn một ngày, và chuyện khó là menu mỗi nơi một khác. Còn sàn giao đồ ăn cả nước thì có nửa triệu đơn, và lúc đó mới phải lo tới giờ cao điểm, bản đồ và hàng chục nghìn shipper.

Nhớ lại lần vẽ thử ở chương 0 xem bạn đã hỏi câu nào trước khi đặt bút chưa. Vẽ trước rồi mới hỏi thì rất dễ vẽ đúng cho một hệ thống không ai cần. Người phỏng vấn cũng cố ý nói thiếu, vì họ muốn xem bạn có nhận ra không.

! Lỗi hay gặp nhất là nghe xong đề thì vẽ ngay, vì sợ hỏi nhiều bị coi là không biết. Thực tế thì ngược lại, hỏi đúng câu là phần đầu tiên được chấm.`],
      v: ['tabs', { title: '“Làm app đặt đồ ăn” cho ai?', tabs: [
        { name: 'Quán của nhà', s: { 'đơn mỗi ngày': '60', 'phía server': '1 máy nhỏ', 'lo nhất': 'báo đơn mới' }, n: 'Khoảng 60 đơn một ngày. Một máy nhỏ chạy cả năm không mệt, nên bản vẽ chỉ có app, một server và một database.' },
        { name: 'Chuỗi 50 cửa hàng', s: { 'đơn mỗi ngày': '15.000', 'phía server': '1 máy vừa', 'lo nhất': 'menu từng nơi' }, n: `Mỗi giây chưa tới một đơn (${calc('15000 / 86400', '0,17')} đơn mỗi giây). Máy vẫn dư sức, còn phần khó nằm ở dữ liệu: mỗi cửa hàng một menu, một giờ mở cửa.` },
        { name: 'Sàn cả nước', s: { 'đơn mỗi ngày': '500.000', 'phía server': 'nhiều máy', 'lo nhất': 'giờ cao điểm' }, n: 'Nửa triệu đơn một ngày, dồn vào bữa trưa và bữa tối. Đây là bài toán mà khoá này theo tới cùng.' }] }] },
    { t: 'Việc phải làm và mức phải đạt', s: 'Hai loại yêu cầu', g: 'k', src: ['msd', 'hi-delivery', 'cs2023'], new: { 'functional requirement': 'Việc mà hệ thống phải làm được cho người dùng, ví dụ khách đặt được đơn.', 'non-functional requirement': 'Mức mà hệ thống phải đạt khi làm việc của nó, ví dụ đặt đơn xong trong 1 giây.' }, d: [`
Yêu cầu có hai loại, và chúng quyết định hai phần khác nhau của bản vẽ:

- **Việc phải làm** (functional requirement) trả lời câu “người dùng làm được gì”. Khách đặt được đơn, shipper nhận được đơn. Loại này quyết định bản vẽ có những khối nào.
- **Mức phải đạt** (non-functional requirement) trả lời câu “làm tốt tới đâu”. Đặt xong trong 1 giây, mất mạng vẫn xem được đơn. Loại này quyết định mỗi khối phải to, phải nhanh và phải bền tới mức nào.

Loại thứ hai hay bị nói bằng những chữ không đo được, nên việc của bạn là hỏi tới khi ra một con số:

${grid('Người ta nói|Bạn hỏi lại|Chốt thành', [
  ['“App phải nhanh”', 'Màn hình nào, bao nhiêu phần lượt mở, trong bao lâu?', '95% lượt mở danh sách quán dưới 1 giây'],
  ['“Phải ổn định”', 'Mỗi tháng được hỏng bao lâu?', 'Tối đa 43 phút một tháng'],
  ['“Chịu được nhiều người”', 'Giờ đông nhất có bao nhiêu người làm gì?', '28 đơn mỗi giây vào bữa trưa'],
  ['“Mạng yếu vẫn dùng được”', 'Việc nào phải làm được khi không có mạng?', 'Xem đơn đang có, còn đặt đơn mới thì không']], 'Những chữ mơ hồ hay gặp, câu nên hỏi lại, và cách chốt thành số')}

Bạn không cần đoán đúng con số ngay. Cứ nêu ra một số rồi hỏi “khoảng này được không”, người ta sửa một con số dễ hơn nhiều so với tự nghĩ ra nó.`],
      v: ['sorter', { title: 'Loại nào?', ask: 'Đây là việc phải làm hay mức phải đạt?', yes: 'Việc phải làm', no: 'Mức phải đạt', items: [
        { txt: 'Khách huỷ được đơn trước khi quán bắt đầu nấu.', yes: true, why: 'Đây là một việc người dùng làm được.' },
        { txt: 'Vị trí shipper trên bản đồ cũ không quá 10 giây.', yes: false, why: 'Xem vị trí là việc phải làm, còn “không quá 10 giây” là mức phải đạt của việc đó.' },
        { txt: 'Một lần mở app tốn không quá 3 MB dữ liệu di động.', yes: false, why: 'Đây là một mức, và là mức mà chỉ người làm mobile mới nghĩ tới.' },
        { txt: 'Quán tạm tắt được món đã hết.', yes: true, why: 'Quán có thêm một thao tác, nên bản vẽ có thêm một lời gọi API.' },
        { txt: 'Bấm hai lần cũng chỉ trừ tiền một lần.', yes: false, why: 'Đây là mức về độ đúng của việc thanh toán. Nó sẽ khiến bản vẽ có thêm một cơ chế, học ở chương 7.' }] }] },
    { t: 'Những câu chỉ người làm mobile mới hỏi', s: 'Câu hỏi riêng của app', g: 'm', src: ['msd', 'and-offline'], new: { push: 'Thông báo server gửi tới điện thoại qua Apple hoặc Google, kể cả khi app không mở.' }, d: [`
Một nửa hệ thống nằm trong điện thoại, và phần đó có những giới hạn mà người làm backend ít khi nghĩ tới. Hỏi được mấy câu này là bạn đã khác với người chỉ học thiết kế từ sách về server:

${grid('Hỏi|Câu trả lời làm bản vẽ đổi thế nào|Học ở', [
  ['Khi mất mạng phải làm được gì?', 'Thêm kho dữ liệu trong máy, và một hàng việc chờ gửi', to('mat-mang-1', 'chương 16')],
  ['Tin phải mới tới mức nào?', 'Chọn giữa hỏi định kỳ, giữ kết nối, hoặc push', to('nhan-tin-1', 'chương 19')],
  ['Một tài khoản dùng trên mấy máy?', 'Phải đồng bộ, và xử lý lúc hai máy cùng sửa', to('dong-bo-1', 'chương 17')],
  ['Khách dùng mạng nào, máy nào?', 'Ảnh nhỏ hơn, ít lời gọi hơn', to('anh-video-1', 'chương 14')],
  ['Có việc gì chạy khi app không mở?', 'Phải theo giới hạn chạy nền của iOS và Android', to('chay-nen-1', 'chương 22')],
  ['Bản app cũ còn được dùng bao lâu?', 'API phải phục vụ nhiều phiên bản cùng lúc', to('doi-api-1', 'chương 11')]], 'Câu hỏi riêng cho app di động, ảnh hưởng tới bản vẽ, và chương dạy phần đó')}

Bạn bấm qua các nút trong hình để thấy một câu trả lời thêm vào bản vẽ những gì. Vì mỗi câu “có” đều tốn công, nên câu “không” cũng quý không kém.`],
      v: sys('Một câu trả lời đổi bản vẽ', 'local app net api db / . . push . .', 'local-app app-net net-api api-db api-push push-app', {
        'Chỉ dùng khi có mạng': [['App chỉ cần hỏi server và hiện ra. Đơn giản nhất, nhưng vào thang máy là màn hình trắng.', 'app>net ask; api>db data', { dim: 'local push' }]],
        'Mất mạng vẫn xem được': [['Thêm một kho trong máy. App đọc từ đó trước, còn mạng thì lo làm mới nó.', 'app>local data đọc đơn; app>net ask làm mới', { dim: 'push' }]],
        'Phải biết ngay': [['Thêm push để server báo được cho app, kể cả khi app đang đóng.', 'api>push amber đơn đã xong; push>app amber báo', { dim: 'local' }]] }) },
    { t: 'Nói rõ việc gì để ngoài', s: 'Để ngoài phạm vi', g: 'm', src: ['msd', 'msd-loi', 'hi-delivery'], new: { 'out of scope': 'Những việc bạn chủ động không làm lần này, và nói ra để mọi người cùng biết.' }, d: [`
Một app giao đồ ăn thật có hàng trăm tính năng, còn bạn có 45 phút, hoặc có hai tuần. Nếu ôm hết, phần nào cũng mỏng. Cách làm quen thuộc là chọn 3 tới 5 việc cốt lõi, rồi nói thẳng những việc còn lại là **out of scope**, tức là để ngoài phạm vi lần này.

Bạn chọn việc giữ lại theo hai câu hỏi. Bỏ nó đi thì app còn giải quyết được vấn đề chính không? Và nó có làm bản vẽ khác đi không? Đánh giá quán bằng sao thì bỏ được, và có thêm cũng chỉ là một bảng nữa. Theo dõi shipper trên bản đồ thì khác, nó kéo theo cả một kiểu dữ liệu mới, nên đáng để bàn.

Khi nói ra, bạn dùng một câu có đủ ba phần:

- “Em tập trung vào đặt đơn, nhận đơn và theo dõi đơn.”
- “Em để ngoài phần đánh giá và khuyến mãi, vì chúng không làm bản vẽ thay đổi nhiều.”
- “Nếu anh chị muốn đi sâu vào phần nào khác thì em đổi.”

Câu cuối rất đáng nói, vì nó cho người nghe cơ hội sửa ngay từ đầu, thay vì tới phút thứ 40 mới biết bạn đang vẽ sai phần họ quan tâm.`],
      v: ['decide', { title: 'Giữ lại hay để ngoài?', nodes: {
        start: { q: 'Bỏ việc này đi thì app còn giải quyết được vấn đề chính không?', y: 'khac', n: 'giu' },
        giu: { r: 'Giữ lại', d: 'Đây là việc cốt lõi. App giao đồ ăn mà không đặt được đơn thì không còn là app giao đồ ăn.' },
        khac: { q: 'Có nó thì bản vẽ khác hẳn đi, như thêm một kiểu dữ liệu hay một cách truyền tin mới?', y: 'hoi', n: 'ngoai' },
        hoi: { r: 'Hỏi người ra đề', d: 'Ví dụ theo dõi shipper trên bản đồ. Việc này tốn nhiều thời gian nên hãy hỏi họ có muốn đi sâu không.' },
        ngoai: { r: 'Để ngoài, và nói ra', d: 'Ví dụ đánh giá quán bằng sao. Bạn nói một câu là để ngoài và vì sao, rồi đi tiếp.' } } }] },
    { t: 'Tờ yêu cầu của app giao đồ ăn', s: 'Tờ yêu cầu', g: 't', src: ['msd', 'tinh'], d: [`
Đây là kết quả sau khi hỏi, và cũng là tờ giấy mà cả khoá dựa vào. Những con số ở đây do khoá tự đặt ra cho giống một sàn cỡ vừa, bạn không cần nhớ, chỉ cần biết quay lại đây để xem.

**Việc phải làm**

- Khách tìm quán ở gần, xem menu và đặt đơn.
- Quán nhận đơn và báo khi nấu xong.
- Shipper nhận đơn, và gửi vị trí trong lúc giao.
- Khách theo dõi được đơn từ lúc đặt tới lúc nhận.

**Mức phải đạt**

${grid('Về|Mức', [
  ['Số người dùng', '2 triệu người mở app mỗi ngày'],
  ['Số đơn', '500.000 đơn mỗi ngày, 40% dồn vào hai giờ trưa'],
  ['Số shipper', '20.000 người chạy cùng lúc, cứ 4 giây gửi vị trí một lần'],
  ['Tốc độ', '95% lần đặt đơn xong dưới 1 giây'],
  ['Độ đúng', 'Bấm hai lần chỉ tạo một đơn và trừ tiền một lần'],
  ['Mất mạng', 'Vẫn mở được đơn đang có và menu vừa xem'],
  ['Độ bền', `Chạy được 99,9% thời gian, tức mỗi tháng hỏng tối đa ${calc('30 * 24 * 60 * 0.001', '43')} phút`]], 'Các mức phải đạt của app giao đồ ăn trong khoá')}

**Để ngoài:** đánh giá quán, chăm sóc khách hàng, trang quản trị. Phần khuyến mãi sẽ thành một đề riêng ở chương 48.`],
      v: chart('user shop rider / . api .', 'user-api shop-api rider-api', 'user>api ask đặt đơn; rider>api data vị trí', { hot: 'api' }, { size: [128, 100] }) }
  ],
  quiz: [
    { q: 'Người phỏng vấn nói “em thiết kế app nghe nhạc đi” rồi im lặng chờ. Việc đầu tiên nên làm là gì?', a: ['Vẽ ngay sơ đồ gồm app, server và database', 'Hỏi người dùng cần làm được những gì', 'Kể những công nghệ mình đã từng dùng qua'], c: 1, g: 0, at: 1, w: 'Nghe trực tuyến với nghe khi mất mạng đã là hai bản vẽ khác nhau. Hỏi trước hai phút đỡ phải vẽ lại hai mươi phút.' },
    { q: 'Khách hàng yêu cầu “app phải nhanh”. Nên chốt lại thành câu nào?', a: ['Chạy trên server 64 nhân, loại mạnh nhất', '95% lượt mở danh sách quán dưới 1 giây', 'Màn hình nào cũng phải mở tức thì'], c: 1, g: 1, at: 2, w: 'Câu này nói rõ màn hình nào, bao nhiêu phần lượt mở và trong bao lâu, nên đo được là đạt hay chưa. Cỡ server là một cách làm, còn khách chỉ quan tâm phải đợi bao lâu.' },
    { q: 'Bạn làm app cho nhân viên đi ghi số điện, nhiều nhà nằm sâu trong hẻm. Câu hỏi nào làm bản vẽ thay đổi nhiều nhất?', a: ['App có cần thêm chế độ nền tối không?', 'App có phải ghi được khi mất sóng không?', 'App có cần thêm phần tiếng Anh không?'], c: 1, g: 2, at: 3, w: 'Nếu có, app cần kho trong máy, hàng việc chờ gửi và cách đồng bộ lại, tức là gần hết phần III của khoá này.' },
    { q: 'Đề là “thiết kế app gọi xe”. Bạn viết ra ba việc phải làm, hai mức phải đạt có con số, và một việc để ngoài.', g: 0, at: 5, own: 'Một cách trả lời: khách đặt được xe, tài xế nhận được chuyến, và hai bên thấy nhau trên bản đồ. Mức phải đạt là 95% lượt đặt tìm được tài xế trong 10 giây, và vị trí trên bản đồ cũ không quá 5 giây. Để ngoài phần chấm sao sau chuyến. Con số của bạn khác cũng được, miễn là đo được và bạn có nói ra.' },
    { q: 'App đặt đơn báo hết giờ. Lúc này app biết chắc được điều gì?', old: 'mot-cu-bam', at: 3, a: ['Chỉ biết là mình đã đợi quá lâu', 'Biết là đơn đã bị server từ chối', 'Biết là server lúc này đã ngừng chạy'], c: 0, w: 'Request rớt lúc đi, server hỏng giữa chừng hay phản hồi rớt lúc về đều trông như nhau từ phía app.' }
  ]
},
{
  id: 'uoc-luong', name: 'Ước lượng bằng phép nhân', sum: 'Từ số người dùng ra số request mỗi giây, dung lượng và băng thông, đủ đúng để chọn bản vẽ.',
  goals: ['Tính được số request mỗi giây lúc bình thường và lúc cao điểm từ số người dùng', 'Tính được dung lượng và băng thông, rồi chỉ ra phần nào nặng nhất', 'Đổi đơn vị và làm tròn mà không lệch cả chục lần'],
  mine: 'Lấy app của bạn và tính ba số: mỗi ngày có bao nhiêu request, giờ đông nhất là bao nhiêu mỗi giây, và một lần mở màn hình chính tải bao nhiêu KB. Số cuối bạn đo được ngay bằng Network trong Instruments hoặc Network Inspector của Android Studio.',
  steps: [
    { t: 'Chỉ cần đúng cỡ, không cần đúng số', s: 'Đúng cỡ là đủ', g: 'k', src: ['srw-nalsd', 'tinh'], d: [`
Tờ yêu cầu ở chương 2 ghi hai triệu người và nửa triệu đơn mỗi ngày. Câu hỏi tiếp theo là “một máy hay một trăm máy”. Server nhận 463 hay 500 request mỗi giây thì bản vẽ vẫn vậy. Còn nếu là 500 hay 50.000 thì mọi thứ đều khác. Vì thế ước lượng chỉ cần đúng cỡ, sai vài chục phần trăm không sao.

Nhẩm nhanh thì bạn nhớ một con số: một ngày có ${calc('24 * 3600', '86.400')} giây, làm tròn thành 100.000. Từ đó, **một triệu mỗi ngày là khoảng ${calc('1e6 / 86400', '12')} mỗi giây**.

Kỹ sư của Google cũng làm vậy khi thiết kế hệ thống lớn. Họ dặn rằng lập luận hợp lý và nói rõ mình đang giả định điều gì còn quan trọng hơn con số cuối cùng.

~ Nhân viên bưu cục nhìn đống thư là biết cần một xe đạp hay một xe tải. Họ không đếm từng lá, nhưng cũng không bao giờ nhầm xe đạp với xe tải.

Bạn kéo ba thanh trong hình và để ý xem lúc nào kết quả nhảy sang một cỡ khác.`],
      v: ['sum', { title: 'Từ số người ra số request', in: [['Người dùng mỗi ngày', [1e4, 1e5, 5e5, 1e6, 2e6, 1e7, 5e7, 1e8], 4], ['Request mỗi người một ngày', [5, 10, 20, 50, 100], 2], ['Lúc cao điểm gấp', [1, 2, 3, 5, 10], 3, x => `${x} lần`]],
        out: (n, r, k) => [['Mỗi ngày', vn(n * r), C.amber], ['Trung bình', `${vn(n * r / 86400)} / giây`, C.peach], ['Cao điểm', `${vn(n * r / 86400 * k)} / giây`, C.coral]],
        say: (n, r, k) => { const p = n * r / 86400 * k; return p < 100 ? 'Dưới một trăm request mỗi giây. Một máy nhỏ là đủ, đừng vẽ gì phức tạp.' : p < 5000 ? 'Vài trăm tới vài nghìn request mỗi giây. Vài server là đủ, phần cần để ý là database.' : p < 100000 ? 'Hàng chục nghìn request mỗi giây. Tới cỡ này thì phải có nhiều server, và phải bớt việc cho database.' : 'Hơn một trăm nghìn request mỗi giây. Rất ít công ty gặp cỡ này, và dữ liệu phải chia ra nhiều máy.'; } }] },
    { t: 'Từ số người ra số request mỗi giây', s: 'Request mỗi giây', g: 'm', src: ['tinh', 'chay'], d: [`
Bạn đi ba bước, bước nào cũng chỉ là nhân với chia. Lấy app giao đồ ăn làm ví dụ:

- **Mỗi ngày**: 2 triệu người, mỗi người gây ra chừng 20 request, vậy là ${calc('2e6 * 20', '40 triệu')} request.
- **Trung bình mỗi giây**: chia cho 86.400, được ${calc('2e6 * 20 / 86400', '463')} request mỗi giây.
- **Lúc cao điểm**: người ta đói cùng một lúc. Nếu 40% cả ngày dồn vào hai giờ trưa thì mỗi giây có ${calc('2e6 * 20 * 0.4 / 7200', '2.200')} request, gần gấp 5 lần trung bình.

Số đơn cũng tính như vậy, và kết quả thường làm người ta bất ngờ:`, swift({ run: `Trung bình: 5.8 đơn mỗi giây
Giờ trưa: 27.8 đơn mỗi giây
Phút đông nhất: 83.3 đơn mỗi giây` })`
let perDay = 500_000.0

let average = perDay / 86_400
let lunch = perDay * 0.4 / (2 * 3600)   // 40% trong hai giờ
let worst = lunch * 3                   // phút đông nhất

func show(_ name: String, _ x: Double) {
    print("\(name): \((x * 10).rounded() / 10) đơn mỗi giây")
}
show("Trung bình", average)
show("Giờ trưa", lunch)
show("Phút đông nhất", worst)`, `
Nửa triệu đơn một ngày nghe rất lớn, vậy mà phút đông nhất cũng chỉ hơn 80 đơn mỗi giây. Một database bình thường làm được việc đó.

! Đừng dùng số trung bình để chọn máy. Hệ thống không hỏng lúc 3 giờ sáng, nó hỏng lúc 12 giờ trưa.`],
      v: ['timeline', { title: 'Một ngày của app giao đồ ăn', unit: 'giờ', tick: 4, keys: { run: 'Vắng', other: 'Vừa', block: 'Đông nhất' }, modes: [{ name: 'Một ngày', lanes: [{ n: 'Đặt đơn', segs: [[0, 6, 'vắng', 'run'], [6, 5, 'vừa', 'other'], [11, 2, '28/giây', 'block'], [13, 4, 'vừa', 'other'], [17, 3, 'tối', 'block'], [20, 4, 'vắng', 'run']] }, { n: 'Nếu chia đều', segs: [[0, 24, '5,8 mỗi giây suốt cả ngày', 'run']] }], note: 'Dải dưới là con số trung bình, còn dải trên là điều thật sự xảy ra. Máy phải chịu được 28 đơn mỗi giây lúc trưa.' }] }] },
    { t: 'Dung lượng, và phần nào nặng nhất', s: 'Dung lượng', g: 'm', src: ['tinh'], d: [`
Dung lượng bằng số bản ghi nhân với cỡ một bản ghi. Bạn tính cho từng loại dữ liệu rồi so với nhau, vì điều cần biết là **phần nào nặng nhất**:

${grid('Dữ liệu|Phép tính|Mỗi ngày', [
  ['Đơn hàng', '500.000 đơn × 2 KB', calc('500000 * 2000', '1 GB')],
  ['Vị trí shipper', '20.000 người, 4 giây một lần, 10 giờ, mỗi lần 100 byte', calc('20000 / 4 * 36000 * 100', '18 GB')],
  ['Ảnh món được xem', '2 triệu người × 30 ảnh × 100 KB', calc('2e6 * 30 * 100e3', '6 TB')]], 'Dung lượng mỗi ngày của ba loại dữ liệu')}

Đơn hàng là phần quan trọng nhất, mà lại nhẹ nhất. Cả năm mới được ${calc('365 * 500000 * 2000', '365 GB')}, vừa một ổ đĩa. Trong khi đó vị trí shipper sinh ra ${calc('20000 / 4', '5.000')} lần ghi mỗi giây, gấp ${calc('5000 / 28', '180')} lần số đơn lúc trưa, dù mất một lần thì cũng chẳng ai để ý.

Vậy nên ba loại này không nên ở chung một chỗ. Đơn hàng cần nơi ghi thật chắc, vị trí cần nơi ghi thật nhanh, còn ảnh cần nơi gần khách và rẻ. Bạn mới nhân vài số mà bản vẽ đã tự tách ra ba khối.`],
      v: ['tabs', { title: 'Ba loại dữ liệu, ba nỗi lo', tabs: [
        { name: 'Đơn hàng', s: { 'ghi mỗi giây': '28', 'mỗi ngày': '1 GB', 'cần nhất': 'không mất' }, n: 'Ít và nhẹ, nhưng mất một đơn là mất tiền và mất lòng khách. Cần nơi ghi chắc chắn.' },
        { name: 'Vị trí shipper', s: { 'ghi mỗi giây': '5.000', 'mỗi ngày': '18 GB', 'cần nhất': 'ghi thật nhanh' }, n: 'Rất nhiều, nhưng 4 giây sau đã có vị trí mới đè lên. Mất một lần không sao.' },
        { name: 'Ảnh món', s: { 'ghi mỗi giây': 'gần 0', 'mỗi ngày': '6 TB', 'cần nhất': 'ở gần khách' }, n: 'Hầu như chỉ có đọc, và đọc rất nhiều. Đây là phần tốn tiền đường truyền nhất.' }] }] },
    { t: 'Băng thông, và gói dữ liệu của khách', s: 'Băng thông', g: 'm', src: ['tinh', 'chay'], d: [`
**Băng thông** là lượng dữ liệu truyền được mỗi giây, và người ta đo nó bằng **bit** chứ không phải byte. Một byte có 8 bit, nên khi đổi bạn phải nhân 8.

Phía server, 6 TB ảnh một ngày là trung bình ${calc('6e12 * 8 / 86400 / 1e6', '556')} triệu bit mỗi giây, còn giờ trưa thì gấp gần 5 lần. Một máy vẫn truyền nổi, nhưng tiền đường truyền thì không nhỏ, nên chương 26 sẽ đưa ảnh ra nơi khác.

Phía khách còn đáng nghĩ hơn, vì đây là tiền túi của họ:`, swift({ run: `Ảnh đã thu nhỏ: 3 MB mỗi lần mở, 450 MB mỗi tháng
Ảnh gốc từ máy: 60 MB mỗi lần mở, 9000 MB mỗi tháng` })`
func monthly(_ name: String, photoKB: Int) {
    let once = 30 * photoKB / 1000        // 30 ảnh một màn hình
    let month = once * 5 * 30             // mở 5 lần mỗi ngày
    print("\(name): \(once) MB mỗi lần mở,",
          "\(month) MB mỗi tháng")
}
monthly("Ảnh đã thu nhỏ", photoKB: 100)
monthly("Ảnh gốc từ máy", photoKB: 2000)`, `
Để nguyên ảnh gốc thì mỗi khách tốn ${calc('60 * 5 * 30 * 1e6', '9 GB')} một tháng chỉ để nhìn ảnh món ăn, nhiều người hết sạch gói dữ liệu. Không ai báo lỗi cho bạn cả, họ chỉ gỡ app.

~ Gửi thư thì bưu cục cân từng gói. Nhét cả cuốn sách vào phong bì chỉ để khoe một trang thì người trả tiền tem là bạn.`],
      v: ['sum', { title: 'Một màn hình ảnh tốn bao nhiêu?', in: [['Số ảnh mỗi lần mở', [5, 10, 20, 30, 60], 3], ['Cỡ một ảnh', [30e3, 100e3, 300e3, 1e6, 2e6], 1, bytes], ['Tốc độ mạng', [2e6, 10e6, 50e6, 200e6], 1, x => `${x / 1e6} triệu bit mỗi giây`]],
        out: (n, s, v) => [['Mỗi lần mở', bytes(n * s), C.amber], ['Tải xong sau', `${vn(n * s * 8 / v)} giây`, C.peach], ['Mỗi tháng', bytes(n * s * 150), C.coral]],
        say: (n, s, v) => { const t = n * s * 8 / v; return t < 1 ? 'Tải xong trước khi khách kịp thấy chậm.' : t < 5 ? 'Khách nhìn thấy ảnh hiện ra dần. Chấp nhận được nếu chữ và giá đã hiện trước.' : 'Khách phải chờ lâu, và nhiều người thoát ra trước khi ảnh tải xong. Cần ảnh nhỏ hơn hoặc tải ít hơn.'; } }] },
    { t: 'Những con số nên thuộc', s: 'Số nên thuộc', g: 't', src: ['hi-numbers', 'sre-avail', 'tinh', 'do-pg'], d: [`
Bảng này trả lời câu “việc đó nhanh hay chậm, nhiều hay ít” mà không cần đo lại. Bạn chỉ cần nhớ cỡ, còn lúc làm thật thì vẫn phải đo trên hệ thống của mình.

${grid('Con số|Cỡ|Dùng khi', [
  ['Một ngày', '86.400 giây, nhẩm là 100.000', 'Đổi “mỗi ngày” ra “mỗi giây”'],
  ['Hai máy trong cùng một trung tâm dữ liệu', 'Dưới 1 ms', 'Server gọi database vài lần vẫn ổn'],
  ['Hai trung tâm dữ liệu gần nhau', '1 tới 2 ms', 'Đặt thêm bản dự phòng gần như không chậm đi'],
  ['Hai châu lục', '50 tới 150 ms', 'Lý do phải đặt dữ liệu gần khách'],
  ['Tìm một đơn khi có mục lục', 'Khoảng 0,1 ms', 'Đo trên 2 triệu đơn, chương 23'],
  ['Tìm một đơn khi phải đọc hết bảng', 'Khoảng 40 ms', 'Cùng bảng đó, thiếu mục lục'],
  ['Một máy chủ lớn thuê được ngay', '512 GB bộ nhớ, 128 nhân ảo', 'Trước khi nghĩ tới chia ra nhiều máy'],
  ['Chạy được 99,9% thời gian', 'Hỏng tối đa 43 phút mỗi tháng', 'Bàn về độ bền']], 'Các con số nên thuộc và lúc cần dùng')}

! Sách cũ hay dạy rằng 100 GB dữ liệu là phải chia ra nhiều máy. Máy bây giờ có bộ nhớ lớn gấp mấy lần số đó, nên chia quá sớm là tự chuốc thêm việc.`],
      v: pic('Bốn cột cao dần theo thời gian: hai máy cạnh nhau dưới 1 mili giây, hai trung tâm dữ liệu gần nhau 2 mili giây, đọc hết bảng 40 mili giây, hai châu lục 150 mili giây.', () => scene(pads(...[['Cạnh nhau', '1 ms', 4, C.sage], ['Gần nhau', '2 ms', 8, C.sage], ['Đọc hết bảng', '40 ms', 44, C.amber], ['Hai châu lục', '150 ms', 165, C.coral]].map(([n, v, h, c], i) => pad(-207 + i * 138, 70 + (i % 2 ? 26 : -8), 124, 84, n, box(-18, -18, 0, 36, 36, h, c) + `<g transform="translate(0 ${-h - 36})">${pill(v)}</g>`))), '-306 -190 612 380')) },
    { t: 'Ba cách lệch cả chục lần mà không hay', s: 'Lỗi hay gặp', g: 'v', src: ['tinh', 'hi-numbers'], d: [`
Lệch vài chục phần trăm thì không sao, còn lệch 8 lần hay 1.000 lần thì bản vẽ sai hẳn. Có ba lỗi hay gặp:

- **Nhầm bit với byte.** Mạng “100 mega” là 100 triệu **bit** mỗi giây, tức chỉ ${calc('100 / 8', '12,5')} MB mỗi giây.
- **Dừng ở số trung bình** mà quên giờ cao điểm. Riêng lỗi này đã lệch gần 5 lần với app giao đồ ăn.
- **Quên những gì đi kèm.** Một đơn 2 KB nhưng lưu thành ba bản để phòng hỏng thì thành 6 KB, chưa kể mục lục để tìm cho nhanh.

Cách phòng là viết đơn vị cạnh mọi con số, kể cả khi nhẩm trong đầu. Viết ra rồi thì thấy ngay KB đang bị đem chia cho bit.

Tính xong, bạn thử nhìn ngược lại xem có hợp lý không. Nếu kết quả bảo mỗi người đặt 40 đơn một ngày, hoặc mỗi đơn nặng 5 MB, thì chắc chắn có số nào đó sai.`],
      v: ['sorter', { title: 'Tính vậy có ổn không?', ask: 'Cách tính này đúng cỡ hay sai cỡ?', yes: 'Đúng cỡ', no: 'Sai cỡ', items: [
        { txt: 'Tệp 100 MB, mạng 100 triệu bit mỗi giây, nên tải xong trong khoảng 1 giây.', yes: false, why: `Phải nhân 8 trước. 100 MB là 800 triệu bit, nên mất khoảng ${calc('100 * 8 / 100', '8')} giây.` },
        { txt: '10 triệu tin nhắn một ngày là khoảng 100 tin mỗi giây.', yes: true, why: `Chia cho 86.400 được ${calc('1e7 / 86400', '116')}. Nhẩm bằng 100.000 thì ra 100, lệch chút ít không sao.` },
        { txt: 'Trung bình 200 request mỗi giây, nên chọn máy chịu được 250 là có dư.', yes: false, why: 'Giờ cao điểm có thể gấp 3 tới 5 lần trung bình. Máy này sẽ quá tải đúng lúc đông khách nhất.' },
        { txt: 'Một triệu người, mỗi người lưu 200 KB, vậy cần khoảng 200 GB.', yes: true, why: `Một triệu nhân 200 KB đúng là ${calc('1e6 * 200e3', '200 GB')}. Nếu giữ ba bản thì nhân thêm ba.` },
        { txt: 'Mỗi ngày 86 triệu request, tức là khoảng 1 triệu request mỗi giây.', yes: false, why: `Chia cho 86.400 thì chỉ được khoảng ${calc('86e6 / 86400', '1.000')}. Đây là lỗi lệch 1.000 lần, hay gặp khi nhẩm số có nhiều số 0.` }] }] }
  ],
  quiz: [
    { q: 'Một app có 5 triệu người dùng mỗi ngày, mỗi người gây ra 10 request. Trung bình server nhận khoảng bao nhiêu request mỗi giây?', a: ['Khoảng 60', 'Khoảng 600', 'Khoảng 6.000'], c: 1, g: 0, at: 2, w: `50 triệu chia cho 86.400 được ${calc('5e7 / 86400', '579')}. Nhẩm nhanh thì cứ một triệu mỗi ngày là 12 mỗi giây, nhân 50 ra 600.` },
    { q: 'Nhóm bạn tính ra trung bình 500 request mỗi giây nên thuê máy chịu được 600. Cứ tới trưa là app báo lỗi hàng loạt. Nhóm đã bỏ sót điều gì?', a: ['Giờ cao điểm cao gấp nhiều lần trung bình', 'Request gửi vào buổi trưa thường nặng hơn hẳn', 'Mỗi ngày có nhiều người dùng hơn dự tính'], c: 0, g: 0, at: 2, w: 'Bữa ăn làm mọi người mở app cùng lúc. Với app giao đồ ăn, giờ trưa gần gấp 5 lần trung bình, nên phải chọn máy theo con số đó.' },
    { q: 'Đơn hàng sinh ra 1 GB mỗi ngày, còn ảnh món được xem là 6 TB mỗi ngày. Nên dồn sức vào đâu trước?', a: ['Chia bảng đơn hàng ra nhiều database', 'Thu nhỏ ảnh và đặt ảnh ở gần khách', 'Nén mỗi đơn hàng trước khi ghi'], c: 1, g: 1, at: 3, w: 'Ảnh nặng gấp 6.000 lần đơn hàng. Giảm nửa cỡ ảnh thì tiết kiệm được 3 TB, còn nén hết đơn hàng thì được chưa tới 1 GB.' },
    { q: 'Ước lượng số tin nhắn mỗi giây lúc cao điểm của một app chat có 10 triệu người dùng mỗi ngày. Bạn viết ra từng bước và những điều mình giả định.', g: 0, at: 2, own: `Giả định mỗi người gửi 40 tin một ngày, thì cả ngày có 400 triệu tin. Chia cho 86.400 giây được khoảng ${calc('4e8 / 86400', '4.600')} tin mỗi giây. Lúc cao điểm lấy gấp 3 thì khoảng ${calc('4e8 / 86400 * 3', '14.000')}. Con số giả định của bạn khác cũng được, miễn là bạn nói nó ra, nhân chia đúng và có tính tới giờ cao điểm.` },
    { q: 'Khách hàng nói “app phải chịu được nhiều người”. Trước khi nhân chia, bạn cần hỏi gì?', old: 'hoi-yeu-cau', at: 2, a: ['Giờ đông nhất có bao nhiêu người làm việc gì', 'Công ty đang thuê máy chủ của hãng nào', 'App được viết bằng ngôn ngữ và những thư viện nào'], c: 0, w: 'Có số người và việc họ làm thì mới nhân ra số request được. Hãng máy chủ hay ngôn ngữ không làm con số đó thay đổi.' }
  ]
},
{
  id: 'do-tre', name: 'Đọc p50 và p99', sum: 'Vì sao số trung bình đẹp mà khách vẫn chê chậm, và vì sao server gần đầy thì chậm đột ngột.',
  goals: ['Đọc được p50, p95, p99 và tính chúng từ một danh sách số đo', 'Tính được khả năng một màn hình gọi nhiều API gặp ít nhất một lần chậm', 'Giải thích được vì sao độ trễ tăng vọt khi server gần đầy tải'],
  mine: 'Chọn màn hình được mở nhiều nhất trong app của bạn. Bạn có biết p95 thời gian từ lúc chạm tới lúc hiện nội dung là bao nhiêu không? Nếu chưa, hãy ghi lại số đo đó ở app trong một tuần, vì số đo ở server không thay được.',
  steps: [
    { t: 'Số trung bình giấu mất người chờ lâu nhất', s: 'Trung bình giấu gì', g: 'v', src: ['sre-slo', 'tinh'], new: { latency: 'Độ trễ, là thời gian từ lúc gửi yêu cầu tới lúc nhận xong câu trả lời.' }, d: [`
Chương 3 đếm xem có bao nhiêu request, còn chương này xem mỗi request bắt khách đợi bao lâu. Bảng theo dõi ghi “thời gian phản hồi trung bình 95 ms”, ai nhìn cũng yên tâm. Cùng lúc đó, khách nhắn vào trang của bạn rằng app quay mãi không xong. Cả hai đều đúng.

Trong hình là 100 lần gọi API, xếp từ nhanh tới chậm. Có 95 lần chỉ mất khoảng 50 ms, còn 5 lần mất cả giây. Cộng hết lại rồi chia cho 100 thì được 95 ms, một con số **không giống với bất cứ ai**. Người nhanh thì nhanh hơn số đó một nửa, người chậm thì chậm gấp mười.

Thời gian từ lúc gửi tới lúc nhận xong gọi là **độ trễ**, tiếng Anh là latency. Nó gần như lúc nào cũng có hình dạng này: phần lớn nhanh, và một cái đuôi dài phía sau. Mạng chập chờn, server bận, đơn hàng nhiều món hơn bình thường, việc nào cũng góp thêm vào đuôi.

~ Bưu cục khoe thư đi trung bình hai ngày. Người nhận được sau một ngày không nói gì. Người có lá thư nằm kẹt ba tuần thì ngày nào cũng ra hỏi.`],
      v: ['pct', { title: '100 lần gọi cùng một API', ms: [...Array.from({ length: 95 }, (_, i) => 40 + Math.round(i * i / 420)), 820, 940, 1010, 1080, 1200], say: [
        '**p50** là 46 ms. Một nửa số lần nhanh hơn mức này, nên đây là trải nghiệm của người bình thường.',
        '**p95** là 61 ms. Cứ 100 lần thì 95 lần nhanh hơn hoặc bằng mức này. Đuôi chậm nằm ngay sau nó.',
        '**p99** là 1.080 ms. Đây mới là những người đang phàn nàn, và số trung bình không cho bạn thấy họ.',
        '**Trung bình** là 95 ms. Bạn thử tìm một cột cao đúng bằng đường này, sẽ không có cột nào cả.'] }] },
    { t: 'p50, p95 và p99 nghĩa là gì', s: 'p50, p95, p99', g: 'k', src: ['sre-slo', 'chay', 'tinh'], new: { 'p50, p95, p99': 'Mức mà 50%, 95% hay 99% số lần đo nhanh hơn hoặc bằng nó.' }, d: [`
Xếp mọi lần đo từ nhanh tới chậm. **p95** là số đo đứng ở vị trí 95 trên 100, nghĩa là 95% số lần nhanh hơn hoặc bằng nó. p50 và p99 cũng đọc như vậy. Tính tay cũng được, chỉ cần sắp xếp rồi lấy đúng vị trí:`, swift({ run: `trung bình: 251 ms
p50: 44 ms
p90: 60 ms
p99: 2100 ms` })`
func percentile(_ p: Double, _ list: [Int]) -> Int {
    let sorted = list.sorted()
    let place = Int((p / 100 * Double(sorted.count)).rounded(.up))
    return sorted[max(place, 1) - 1]
}

let ms = [44, 38, 60, 45, 41, 52, 2100, 47, 40, 43]
print("trung bình:", ms.reduce(0, +) / ms.count, "ms")
for p in [50.0, 90, 99] {
    print("p\(Int(p)):", percentile(p, ms), "ms")
}`, `
Mỗi số trả lời một câu khác nhau:

- **p50** cho biết người bình thường thấy gì.
- **p95** hoặc **p99** cho biết người kém may mắn thấy gì. Mục tiêu nên đặt ở đây.

Nghe 1% thì ít, nhưng app của ta có 40 triệu request một ngày. Một phần trăm là ${calc('4e7 * 0.01', '400.000')} lần chậm, mỗi ngày.

! Không được lấy trung bình của các p99. Hai server có p99 là 100 ms và 900 ms thì p99 chung **không phải** 500 ms. Muốn biết thì phải gộp mọi số đo lại rồi tính từ đầu.`],
      v: ['sorter', { title: 'Đọc số cho đúng', ask: 'Câu này đọc đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'p95 bằng 800 ms nghĩa là cứ 100 lần gọi thì khoảng 5 lần chậm hơn 800 ms.', yes: true, why: '95 lần nhanh hơn hoặc bằng, nên 5 lần còn lại chậm hơn.' },
        { txt: 'p50 bằng 100 ms nghĩa là mọi người đều chờ khoảng 100 ms.', yes: false, why: 'Chỉ biết một nửa nhanh hơn mức đó. Nửa còn lại có thể chờ 150 ms, cũng có thể chờ 10 giây.' },
        { txt: 'p99 của hai server là 200 ms và 400 ms, nên p99 chung là 300 ms.', yes: false, why: 'Phải gộp số đo của cả hai rồi sắp xếp lại. Server nào nhận nhiều request hơn sẽ kéo kết quả về phía nó.' },
        { txt: 'p50 không đổi mà p99 tăng gấp ba thì có một nhóm khách đang gặp chuyện.', yes: true, why: 'Phần đông vẫn ổn nên p50 đứng yên. Bạn nên xem nhóm chậm có gì chung, như cùng một nhà mạng hay cùng một tỉnh.' }] }] },
    { t: 'Màn hình gọi mười API thì hay gặp lần chậm', s: 'Gọi nhiều thì dễ chậm', g: 'c', src: ['tinh'], d: [`
Mỗi API chỉ chậm 1% số lần, nghe như không đáng kể. Nhưng màn hình chính của app gọi mười API cùng lúc và đợi đủ mới hiện, nên chỉ cần **một** trong mười cái chậm là cả màn hình chậm.

Tính ngược lại thì dễ hơn. Khả năng một API không chậm là 0,99. Khả năng cả mười đều không chậm là 0,99 nhân với chính nó mười lần, được ${calc('0.99 ** 10', '0,904')}. Vậy có ${calc('1 - 0.99 ** 10', '9,6%')} số lượt mở gặp ít nhất một lần chậm. Với một trăm lời gọi thì lên tới ${calc('1 - 0.99 ** 100', '63%')}, tức là chậm mới là chuyện thường.

Từ đây có hai cách để màn hình đỡ chậm:

- **Bớt số lời gọi**, bằng cách để server gom sẵn dữ liệu cho cả màn hình. Chương 6 nói kỹ hơn.
- **Đừng đợi đủ.** Phần nào về trước thì hiện trước, phần chậm hiện sau, còn phần không quan trọng thì bỏ qua cũng được.

Kéo hai thanh trong hình để xem con số thay đổi ra sao.`],
      v: ['sum', { title: 'Bao nhiêu lượt mở bị chậm?', in: [['Số API mà màn hình đợi', [1, 2, 5, 10, 20, 50, 100], 3], ['Mỗi API chậm', [.001, .01, .05], 1, x => `${vn(x * 100)}% số lần`]],
        out: (n, p) => [['Một API', `${vn(p * 100)}%`, C.sage], ['Cả màn hình', `${vn((1 - (1 - p) ** n) * 100)}%`, C.coral]],
        say: (n, p) => { const x = (1 - (1 - p) ** n) * 100; return `Cứ 100 lượt mở thì khoảng ${vn(x)} lượt gặp ít nhất một lần chậm. ${x < 2 ? 'Mức này khó ai nhận ra.' : x < 20 ? 'Khách dùng vài lần một ngày là sẽ gặp.' : 'Khách nào cũng gặp, và họ sẽ nói app này chậm.'}`; } }] },
    { t: 'Server gần đầy thì chậm đột ngột', s: 'Gần đầy thì chậm', g: 'c', src: ['sre-cascade', 'chay', 'tinh'], new: { throughput: 'Thông lượng, là số việc làm xong trong một giây.' }, d: [`
Một server làm được 100 việc mỗi giây, mỗi việc 10 ms. Khi có 50 việc mỗi giây, nó mới bận một nửa, và mọi thứ rất êm. Lên 80 vẫn êm. Tới 95 thì khách bắt đầu kêu, dù máy vẫn chưa đầy.

Lý do là request không tới đều. Có lúc ba cái tới cùng một khắc, và hai cái phải đứng chờ. Khi server còn rảnh nhiều, nó dọn hàng chờ xong trước khi đợt sau tới. Khi gần đầy thì chưa dọn xong đợt này đã có đợt khác, nên **hàng dài ra rất nhanh**.

Bạn có thể tự kiểm chứng bằng một đoạn mô phỏng, cho 400.000 request tới ngẫu nhiên:`, swift({ run: `bận 50%: 20 ms
bận 80%: 52 ms
bận 90%: 105 ms
bận 95%: 195 ms` })`
var dice = Dice(state: 7)

for busy in [0.5, 0.8, 0.9, 0.95] {
    var now = 0.0, freeAt = 0.0, total = 0.0
    let count = 400_000
    for _ in 1...count {
        now += dice.gap(10 / busy)              // lúc request tới
        freeAt = max(now, freeAt) + dice.gap(10) // làm chừng 10 ms
        total += freeAt - now                   // gồm cả lúc chờ
    }
    print("bận \(Int(busy * 100))%:",
          Int((total / Double(count)).rounded()), "ms")
}`, `
Từ 50% lên 95%, số việc làm được chưa tới gấp đôi, mà thời gian phải chờ gấp mười. Người ta gọi số việc xong mỗi giây là **thông lượng** (throughput). Thông lượng cao và độ trễ thấp là hai chuyện khác nhau, và càng ép cái này thì càng mất cái kia.

~ Một quầy bưu cục, mỗi khách mất một phút. Có 30 khách một giờ thì gần như không ai phải xếp hàng. Có 57 khách thì hàng dài ra tận cửa, dù nhân viên vẫn làm nhanh y như cũ.

! Vì vậy đừng để server chạy sát 100% rồi khen là tận dụng tốt. Chừa ra một khoảng trống chính là mua sự êm ái.`],
      v: ['load', { title: 'Tăng dần số request', cap: 100, one: 10, say: (u, t) => u < 60 ? 'Server còn rảnh nhiều nên hầu như không ai phải chờ.' : u < 85 ? `Đã có hàng chờ, nhưng tổng thời gian mới ${vn(t)} ms, khách chưa nhận ra.` : u < 96 ? `Hàng dài ra rất nhanh. Chỉ thêm vài request mỗi giây mà thời gian đã lên ${vn(t)} ms.` : `Gần như đầy. Tổng thời gian là ${vn(t)} ms, gấp ${Math.round(t / 10)} lần lúc rảnh.` }] },
    { t: 'Đo từ app mới thấy điều khách thấy', s: 'Đo ở phía app', g: 'm', src: ['sre-slo', 'sre-monitor', 'and-net'], d: [`
Server ghi nhận xử lý mất 40 ms và báo mọi chuyện đều tốt. Cùng lúc đó khách đợi gần một giây. Server không nói sai, nó chỉ đo từ lúc nhận request tới lúc trả lời xong, còn những đoạn khác thì nó không nhìn thấy.

Bạn đổi giữa hai nút trong hình để thấy phần bị giấu: điện thoại đánh thức bộ phát sóng, tìm địa chỉ, mở kết nối, chờ tín hiệu đi về, rồi còn giải mã JSON và vẽ màn hình.

Vì vậy số đo đáng tin nhất là số đo **ở app**, tính từ lúc ngón tay chạm tới lúc nội dung hiện ra. Khi ghi lại, bạn gửi kèm vài thông tin để còn lần ra nguyên nhân:

- màn hình nào, bản app nào;
- đang dùng Wi-Fi hay mạng di động;
- là lần mở đầu tiên hay đã có sẵn dữ liệu trong máy.

Khi bàn về mục tiêu với cả nhóm, bạn nói “**p95 đo ở app** của màn hình đơn hàng dưới 1 giây”. Câu đó có đủ mức nào, đo ở đâu và màn hình nào, nên không ai hiểu khác đi được. Chương 39 sẽ dạy cách thu thập những số này.`],
      v: ['timeline', { title: 'Cùng một lần mở đơn hàng', unit: 'ms', keys: { run: 'Server đang làm', wait: 'Server không thấy', other: 'App đang làm' }, modes: [
        { name: 'App thấy', lanes: [{ n: 'Mạng', segs: [[0, 300, 'đánh thức sóng', 'wait'], [300, 260, 'mở kết nối', 'wait'], [560, 80, 'đi', 'wait'], [680, 80, 'về', 'wait']] }, { n: 'Server', segs: [[640, 40, '', 'run']] }, { n: 'App', segs: [[760, 140, 'đọc, vẽ', 'other']] }], note: 'Khách chờ **900 ms**. Server chỉ góp 40 ms trong đó. Đây là số minh hoạ, máy và mạng của bạn sẽ khác.' },
        { name: 'Server thấy', lanes: [{ n: 'Mạng', segs: [] }, { n: 'Server', segs: [[640, 40, '', 'run']] }, { n: 'App', segs: [] }], note: 'Server chỉ thấy đúng khúc của mình, **40 ms**, nên bảng theo dõi lúc nào cũng đẹp.' }] }] }
  ],
  quiz: [
    { q: 'Bảng theo dõi ghi độ trễ trung bình 120 ms, vậy mà khách vẫn phàn nàn phải chờ vài giây. Nên xem thêm số nào?', a: ['p99 trong cùng khoảng thời gian', 'p50 trong cùng khoảng thời gian', 'Độ trễ trung bình của tháng trước'], c: 0, g: 0, at: 1, w: 'Số trung bình bị phần đông nhanh kéo xuống nên che mất cái đuôi. p50 cũng chỉ kể về người đứng giữa, còn p99 cho thấy đúng nhóm khách đang phải chờ.' },
    { q: 'Màn hình chính gọi 20 API cùng lúc và đợi đủ mới hiện. Mỗi API có 1% số lần bị chậm. Khoảng bao nhiêu phần lượt mở sẽ chậm?', a: ['Khoảng 1%', 'Khoảng 18%', 'Khoảng 50%'], c: 1, g: 1, at: 3, w: `Khả năng cả 20 đều nhanh là 0,99 nhân với chính nó 20 lần, được ${calc('0.99 ** 20', '0,82')}. Vậy ${calc('1 - 0.99 ** 20', '18%')} số lượt mở gặp ít nhất một lần chậm.` },
    { q: 'Server chạy ở 90% công suất và chưa ai kêu ca. Chiều nay khách tăng thêm 8% thì app chậm hẳn đi. Vì sao tăng ít mà chậm nhiều?', a: ['Càng gần đầy thì hàng chờ dài ra càng nhanh', 'Khách mới thường gửi những request nặng hơn', 'Máy tự giảm tốc độ vì đã chạy quá nóng'], c: 0, g: 2, at: 4, w: `Từ 90% lên khoảng 97%, thời gian chờ tăng từ 10 lần lên gần ${calc('1 / (1 - 0.9 * 1.08)', '36')} lần thời gian làm một việc. Phần cuối của công suất đắt nhất.` },
    { q: 'Nhóm bạn định đặt mục tiêu “độ trễ trung bình ở server dưới 300 ms”. Bạn đề nghị viết lại thế nào, và giải thích ra sao?', g: 0, at: 5, own: 'Nên viết thành “p95 đo ở app của màn hình đơn hàng dưới 1 giây”. Số trung bình che mất những người chờ lâu nhất, nên phải dùng p95 hoặc p99. Đo ở server thì bỏ sót mạng di động, mở kết nối, giải mã và vẽ màn hình, là những đoạn khách phải chờ thật. Nêu tên màn hình thì mới biết sửa ở đâu.' },
    { q: 'Tính ra trung bình 463 request mỗi giây. Khi chọn cỡ máy thì nên dựa vào con số nào?', old: 'uoc-luong', at: 2, a: ['Số lúc cao điểm, gấp vài lần trung bình', 'Đúng 463, vì đó là số của cả ngày', 'Số người đã đăng ký, tính từ ngày ra app'], c: 0, w: 'Với app giao đồ ăn, giờ trưa lên khoảng 2.200 request mỗi giây. Cộng thêm điều vừa học ở chương này thì còn phải chừa thêm khoảng trống nữa.' }
  ]
},
{
  id: 've-so-do', name: 'Vẽ sơ đồ và nói ra đánh đổi', sum: 'Bắt đầu từ một máy, chỉ thêm khối khi con số cho thấy bản vẽ cũ không chịu nổi.',
  goals: ['Vẽ được sơ đồ bằng năm loại hình, với mũi tên ghi rõ mang theo gì', 'Bắt đầu từ một máy, và nói được con số nào buộc phải thêm từng khối', 'Nói trọn được một đánh đổi: chọn gì, phải chịu gì, và khi nào thì đổi'],
  mine: 'Vẽ hệ thống mà app của bạn đang chạy, chỉ dùng năm loại hình ở bước 1. Rồi hỏi đồng nghiệp backend xem vẽ vậy có đúng không. Gần như chắc chắn sẽ có một khối mà bạn không biết là nó tồn tại.',
  steps: [
    { t: 'Năm loại hình là đủ để vẽ', s: 'Cách vẽ', g: 'k', src: ['msd', 'hi-delivery'], d: [`
Tờ yêu cầu đã có từ chương 2, con số cũng đã tính ở chương 3 và chương 4. Giờ là lúc vẽ ra cho người khác xem. Bản vẽ trong một buổi thiết kế là để **nói chuyện**, nên người nghe phải hiểu trong vài giây. Bạn không cần bộ ký hiệu chuẩn nào, năm loại hình là đủ:

- **App**, tức phần chạy trên máy người dùng.
- **Server**, nơi có code của mình chạy.
- **Kho dữ liệu**, như database hay kho ảnh.
- **Hàng đợi**, nơi việc nằm chờ tới lượt.
- **Dịch vụ của người khác**, như cổng thanh toán hay Apple.

Mũi tên còn quan trọng hơn hình. Nó đi **từ bên gọi tới bên được gọi**, và luôn có chữ ghi việc gì đang diễn ra, chẳng hạn “đặt đơn” hay “đọc menu”. Mũi tên trống thì người xem phải đoán, mà họ thường đoán khác với ý bạn.

Tên khối nên nói **vai trò** thay vì tên sản phẩm. Ghi “kho phiên đăng nhập” thì ai cũng hiểu nó để làm gì. Ghi “Redis” thì người ta chỉ biết bạn từng nghe tới Redis.

Bạn bấm đổi giữa hai nút để so hai cách vẽ của cùng một hệ thống.`],
      v: sys('Cùng một hệ thống, hai cách vẽ', 'app api db / . pay .', 'app-api api-db api-pay', {
        'Vẽ khó đọc': [['Khối mang tên sản phẩm, dây thì không ghi gì. Người xem không biết ai gọi ai, và gọi để làm gì.', '', { name: { api: 'Spring', db: 'Postgres 16', pay: 'Stripe' } }]],
        'Vẽ dễ đọc': [['Khối nói vai trò, và mỗi mũi tên ghi một việc. Nhìn vào là kể lại được một lần đặt đơn.', 'app>api ask đặt đơn; api>db data ghi đơn; api>pay amber trừ tiền', { name: { db: 'Kho đơn hàng' } }]] }) },
    { t: 'Bắt đầu từ một máy', s: 'Bắt đầu từ một máy', g: 'm', src: ['srw-nalsd', 'distsys', 'tinh'], d: [`
Người mới hay vẽ ngay mười mấy khối, vì các bài mẫu trên mạng trông như vậy. Kỹ sư Google được dạy làm ngược lại. Họ giả sử mọi thứ chạy trên **một máy**, tính xem máy đó gãy ở đâu, rồi mới thêm đúng khối để chữa chỗ gãy.

Bạn lặp lại bốn câu hỏi này cho tới khi ổn:

- Bản vẽ này có làm được việc không, nếu chưa kể tới số người dùng?
- Với số người dùng thật thì khối nào không chịu nổi?
- Một máy bất kỳ chết thì sao?
- Có cách nào đơn giản hơn không?

Câu cuối hay bị bỏ quên. Mỗi khối thêm vào là một thứ nữa có thể hỏng, phải theo dõi và phải trả tiền, nên khối nào không có con số chống lưng thì xoá đi.

Bạn bấm từng bước trong hình để xem app giao đồ ăn lớn lên. Những khối mờ là chưa có lý do để thêm.`],
      v: sys('Thêm khối khi có con số', 'app api db / . file=Kho_ảnh cache=Kho_vị_trí / . api2 db2=Bản_dự_phòng', 'app-api api-db app-file api-cache app-api2 db-db2', [
        ['Một server và một database. Bản này đã làm được mọi việc trong tờ yêu cầu, nếu chỉ có vài người dùng.', 'app>api ask đặt đơn; api>db data ghi đơn', { dim: 'file cache api2 db2', kv: [['Con số', 'chưa có'], ['Số khối', '2']] }],
        ['Đơn hàng lúc đông nhất khoảng 80 đơn mỗi giây. Database chịu được, nên chưa thêm gì cả.', 'api>db data 80 đơn mỗi giây', { dim: 'file cache api2 db2', kv: [['Con số', '80 đơn mỗi giây', 1], ['Số khối', '2']] }],
        ['Ảnh món là 6 TB mỗi ngày. Để chúng đi qua server thì server chỉ lo chở ảnh, nên ảnh có kho riêng và app lấy thẳng ở đó.', 'app>file data ảnh món', { dim: 'cache api2 db2', kv: [['Con số', '6 TB ảnh mỗi ngày', 1], ['Số khối', '3']] }],
        ['Vị trí shipper là 5.000 lần ghi mỗi giây, mà mất một lần cũng không sao. Tách nó sang một kho ghi nhanh, để database yên cho đơn hàng.', 'api>cache data 5.000 lần ghi', { dim: 'api2 db2', kv: [['Con số', '5.000 lần ghi mỗi giây', 1], ['Số khối', '4']] }],
        ['Một máy chết là cả hệ thống dừng, trong khi mỗi tháng chỉ được hỏng 43 phút. Vì vậy cần server thứ hai và một bản dự phòng của database.', 'app>api2 ask đặt đơn; db>db2 data chép sang', { kv: [['Con số', '43 phút mỗi tháng', 1], ['Số khối', '6']] }]]) },
    { t: 'Phần trong app cũng là nửa bản vẽ', s: 'Vẽ phần trong app', g: 'm', src: ['msd', 'and-arch'], new: { UI: 'Phần giao diện mà người dùng nhìn thấy và chạm vào.' }, d: [`
Khi người phỏng vấn cần một người làm mobile, họ muốn thấy bạn mở ô “App” ra. Nếu ô đó chỉ là một hình chữ nhật thì bạn đang bỏ trống đúng phần mình giỏi nhất.

Bên trong app thường có năm phần:

- **Màn hình** (UI), chỉ lo hiện dữ liệu và nhận thao tác.
- **Kho trong máy**, giữ dữ liệu để mở app là thấy ngay.
- **Phần gọi mạng**, gửi request và đọc phản hồi.
- **Hàng việc chờ gửi**, giữ những thao tác làm lúc mất mạng.
- **Phần đồng bộ**, quyết định lúc nào lấy dữ liệu mới về kho.

Điều đáng vẽ nhất là **chiều đọc**. Màn hình đọc từ kho trong máy, không đọc thẳng từ mạng. Nhờ vậy mất mạng thì màn hình vẫn có dữ liệu, và mọi màn hình đều thấy cùng một bản. Phần III của khoá dành trọn cho năm phần này.

Trong buổi phỏng vấn, bạn vẽ cả hai nửa nhưng thật sơ, rồi hỏi “anh chị muốn em đi sâu vào phần app hay phần server”.`],
      v: sys('Mở ô “App” ra', 'ui box=Phần_đồng_bộ wire / local wait .', 'ui-local ui-wait local-box wait-box box-wire', [
        ['Khách mở màn hình đơn hàng. Màn hình đọc từ kho trong máy nên hiện ngay, chưa cần mạng.', 'local>ui data 3 đơn', { dim: 'wait' }],
        ['Cùng lúc, phần đồng bộ hỏi server xem có gì mới, qua phần gọi mạng.', 'box>wire ask có gì mới không', { dim: 'wait' }],
        ['Dữ liệu mới về được ghi vào kho trong máy. Màn hình đang theo dõi kho nên tự đổi theo.', 'box>local data đơn 88 đã nấu xong', { dim: 'wait' }],
        ['Khách bấm huỷ đơn lúc mất mạng. Việc đó nằm trong hàng chờ, có mạng thì phần đồng bộ mới gửi đi.', 'ui>wait amber huỷ đơn 88']]) },
    { t: 'Nói một đánh đổi cho trọn câu', s: 'Đánh đổi', g: 'm', src: ['msd-loi', 'srw-nalsd', 'hi-assess'], d: [`
Trong thiết kế hệ thống hiếm khi có đáp án đúng duy nhất. Có vài cách đều chạy được, mỗi cách tốt ở mặt này và dở ở mặt kia. Người nghe không chấm bạn chọn cách nào, họ chấm bạn có **biết mình đang chịu điều gì** không.

Một câu nói trọn đánh đổi có ba phần:

- **Chọn gì, vì con số hay yêu cầu nào.** “Em giữ đơn hàng trong máy, vì yêu cầu là mất mạng vẫn xem được.”
- **Phải chịu gì.** “Đổi lại, có lúc khách thấy trạng thái cũ vài giây.”
- **Khi nào thì đổi.** “Nếu sau này khách phải thấy ngay từng thay đổi thì em sẽ giữ kết nối với server.”

Câu “em dùng cách này vì nó nhanh” mới có một phần tư. Câu “các công ty lớn đều làm vậy” thì chưa có phần nào, vì công ty lớn có những con số khác bạn.

! Nói được nhược điểm của cách mình chọn không làm bạn yếu đi. Người nghe thường đã biết nhược điểm đó rồi, họ đang chờ xem bạn có biết không.`],
      v: ['sorter', { title: 'Đã trọn câu chưa?', ask: 'Câu này đã nói đủ một đánh đổi chưa?', yes: 'Đủ', no: 'Còn thiếu', items: [
        { txt: '“Em hỏi server 30 giây một lần cho đơn giản. Khách có thể thấy tin trễ nửa phút, nếu cần nhanh hơn thì em giữ kết nối.”', yes: true, why: 'Có cách chọn, điều phải chịu và lúc sẽ đổi.' },
        { txt: '“Em dùng kho dữ liệu này vì nó rất nhanh và nhiều công ty lớn đang dùng.”', yes: false, why: 'Chỉ có lời khen. Không biết nó hợp với yêu cầu nào, và phải chịu điều gì.' },
        { txt: '“Em lưu ảnh cỡ 100 KB cho nhẹ máy khách. Phóng to sẽ hơi mờ, nên khi khách bấm vào ảnh thì em mới tải bản lớn.”', yes: true, why: 'Nói rõ được gì, mất gì, và cách bù lại phần bị mất.' },
        { txt: '“Em chia database ra mười máy để sau này đông khách khỏi phải lo.”', yes: false, why: 'Không có con số nào đòi mười máy, và cũng chưa nói phải trả giá gì. Chương 27 sẽ cho thấy cái giá đó không nhỏ.' }] }] },
    { t: 'Soát bản vẽ bằng cách cho từng khối hỏng', s: 'Soát bản vẽ', g: 'm', src: ['srw-nalsd', 'msd', 'bl-kho'], d: [`
Vẽ xong, bạn còn một việc nữa trước khi nói “em xong rồi”. Bạn chỉ tay vào từng khối và hỏi: **khối này chết thì khách thấy gì?** Câu trả lời thường làm bản vẽ phải sửa một chút.

Trong hình, bạn bấm để cho từng khối hỏng. Có khối hỏng mà khách gần như không để ý, có khối hỏng thì cả app dừng. Những khối ở nhóm sau là nơi đáng thêm bản dự phòng nhất.

Với phần trong app thì câu hỏi cũng vậy. Mất mạng thì màn hình nào còn dùng được? Server trả lời chậm 20 giây thì khách làm được gì trong lúc chờ? App bị tắt giữa chừng thì việc đang làm dở có mất không?

~ Trước Tết, bưu cục trưởng hỏi từng người: nếu mai anh nghỉ ốm thì ai làm thay? Người nào mà cả phòng im lặng thì đó là chỗ phải lo trước.

Bạn chưa cần biết cách sửa hết mọi chỗ. Chỉ ra được khối nào nguy hiểm nhất và nói mình sẽ lo nó trước, thế là đã tốt rồi. Phần VII của khoá sẽ cho bạn cách sửa.`],
      v: sys('Khối nào chết thì khách thấy gì?', 'local app api db / . file=Kho_ảnh cache=Kho_vị_trí pay', 'local-app app-api api-db app-file api-cache api-pay', {
        'Mất mạng': [['Khách vẫn xem được đơn đang có nhờ kho trong máy. Không đặt được đơn mới.', 'local>app data', { cut: ['app-api', 'app-file'], tag: { app: ['vẫn xem được', 'amber'] } }]],
        'Kho ảnh chết': [['Danh sách món hiện ra không có ảnh. Hơi xấu, nhưng khách vẫn đặt được đơn.', 'app>api ask đặt đơn', { cut: ['app-file'], tag: { app: ['vẫn đặt được', 'fin'] } }]],
        'Kho vị trí chết': [['Bản đồ đứng yên. Đơn vẫn được giao, chỉ là khách không thấy shipper đang ở đâu.', 'app>api ask', { cut: ['api-cache'], tag: { app: ['mất bản đồ', 'amber'] } }]],
        'Database chết': [['Không đặt được đơn, quán không thấy đơn, mọi việc dừng lại. Đây là khối phải lo trước tiên.', 'app>api ask đặt đơn', { cut: ['api-db'], tag: { app: ['dừng hẳn', 'bad'] } }]] }) }
  ],
  quiz: [
    { q: 'Đề bài có 2.000 người dùng mỗi ngày. Bạn vẽ luôn mười hai khối, có cả hàng đợi và ba kho dữ liệu. Người nghe nhiều khả năng sẽ hỏi gì đầu tiên?', a: ['Con số nào khiến từng khối đó phải có mặt', 'Từng khối đó sẽ viết bằng ngôn ngữ nào', 'Bạn định thuê máy chủ của hãng nào'], c: 0, g: 1, at: 2, w: 'Với 2.000 người, một máy là thừa sức. Khối nào không có con số hay yêu cầu chống lưng thì chỉ thêm việc và thêm chỗ hỏng.' },
    { q: 'Trong sơ đồ của bạn có mũi tên từ app tới server nhưng không ghi gì, và người nghe hiểu nhầm thành server gọi app. Sửa thế nào?', a: ['Vẽ mũi tên to và đậm hơn cho dễ thấy', 'Ghi việc được gọi, đặt mũi tên từ bên gọi', 'Đổi tên khối server thành tên sản phẩm'], c: 1, g: 0, at: 1, w: 'Quy ước là mũi tên đi từ bên gọi tới bên được gọi và mang một động từ, như “đặt đơn”. Có chữ thì không ai phải đoán chiều nữa.' },
    { q: 'Câu nào nói trọn một đánh đổi?', a: ['“Em giữ đơn trong máy vì cách đó hiện đại và nhanh”', '“Em giữ đơn trong máy cho nhanh, chấp nhận hơi cũ”', '“Em giữ đơn trong máy vì các app lớn đều làm vậy”'], c: 1, g: 2, at: 4, w: 'Câu này có cả phần được và phần phải chịu. Muốn trọn hơn nữa thì thêm khi nào sẽ đổi sang cách khác.' },
    { q: 'Phường có 10 sân bóng, mỗi ngày khoảng 300 lượt đặt. Bạn vẽ hệ thống gồm những khối nào, và điều gì sẽ khiến bạn thêm máy thứ hai?', g: 1, at: 2, own: 'App, một server và một database là đủ, vì 300 lượt một ngày chưa tới một lượt mỗi phút. Máy thứ hai không phải vì tải, mà chỉ khi phường không chấp nhận việc máy hỏng thì cả ngày không đặt được sân. Điều đáng lo hơn là hai người cùng đặt một sân một giờ, và chuyện đó giải quyết trong database chứ không phải bằng cách thêm máy.' },
    { q: 'Bản vẽ có một server đang chạy ở 95% công suất lúc trưa. Khách sẽ thấy gì?', old: 'do-tre', at: 4, a: ['App chậm hẳn dù server còn 5% sức', 'App nhanh hơn vì server được tận dụng', 'Mọi thứ như thường cho tới khi đủ 100%'], c: 0, w: 'Hàng chờ dài ra rất nhanh khi gần đầy. Ở 95%, thời gian chờ gấp khoảng hai mươi lần thời gian làm một việc.' }
  ]
});

const three = (name, ...labels) => stage(name, labels.map((l, i) => val(l, [C.amber, C.peach, C.lav][i])), { rods: [[0, 1], [1, 2]] });
three('hoi-yeu-cau-1', 'đơn mỗi ngày', 'phía server', 'lo nhất');
three('uoc-luong-3', 'ghi mỗi giây', 'mỗi ngày', 'cần nhất');

Object.assign(EX, {
'mot-cu-bam': [
  ex('Đoạn nào ăn hết thời gian', [EASY, 0], `
Đây là số đo của một lần đặt đơn. Hàm đang in ra tổng, bạn sửa để in ra **đoạn tốn nhiều nhất** và nó chiếm bao nhiêu phần trăm.`,
    'Hàm «max(by:)» so sánh theo phần tử thứ hai của mỗi cặp.', `
Đánh thức bộ phát sóng chiếm hai phần ba thời gian. Dù bạn làm server nhanh gấp đôi thì khách cũng chỉ bớt được 6 ms trên 456 ms, nên không ai nhận ra. Phải biết đoạn nào dài nhất rồi mới bắt tay vào sửa.`,
    swift({ title: 'Đề bài', run: '456 ms' })`
let parts = [("đánh thức sóng", 300), ("đi và về", 80),
             ("server", 12), ("database", 4), ("vẽ", 60)]
let total = parts.map(\.1).reduce(0, +)
print(total, "ms")   // muốn: đánh thức sóng: 66%`,
    swift({ title: 'Lời giải', run: 'đánh thức sóng: 66%' })`
let parts = [("đánh thức sóng", 300), ("đi và về", 80),
             ("server", 12), ("database", 4), ("vẽ", 60)]
let total = parts.map(\.1).reduce(0, +)
if let top = parts.max(by: { $0.1 < $1.1 }) {
    let share = Double(top.1) / Double(total) * 100
    print("\(top.0): \(Int(share.rounded()))%")
}`),
  ex('Sửa câu báo lỗi nói sai', [MID, 1], `
Hàm «message» gộp mọi trường hợp không thành công vào một câu. Bạn sửa để mỗi kết cục có câu riêng: đã đặt, bị từ chối, chưa gửi, và chưa rõ.`,
    'Mã 4xx là server từ chối. Mã 5xx và hết giờ đều thuộc nhóm chưa rõ.', `
Nhánh «default» là nhánh an toàn nhất, nên để nó là “đang kiểm tra” chứ đừng để là “thất bại”. Sau này hệ điều hành có thêm mã lỗi mới thì app vẫn không nói sai.`,
    swift({ title: 'Đề bài', run: 'Đã đặt\nĐặt đơn thất bại\nĐặt đơn thất bại\nĐặt đơn thất bại\nĐặt đơn thất bại' })`
enum Reply { case http(Int), error(URLError.Code) }

func message(_ reply: Reply) -> String {
    if case .http(201) = reply { return "Đã đặt" }
    return "Đặt đơn thất bại"
}

let all: [Reply] = [
    .http(201), .http(409), .http(500),
    .error(.notConnectedToInternet), .error(.timedOut)
]
for reply in all { print(message(reply)) }`,
    swift({ title: 'Lời giải', run: 'Đã đặt\nQuán không nhận đơn này\nĐang kiểm tra đơn của bạn\nChưa có mạng, đơn chưa gửi\nĐang kiểm tra đơn của bạn' })`
enum Reply { case http(Int), error(URLError.Code) }

func message(_ reply: Reply) -> String {
    switch reply {
    case .http(200..<300): "Đã đặt"
    case .http(400..<500): "Quán không nhận đơn này"
    case .error(.notConnectedToInternet):
        "Chưa có mạng, đơn chưa gửi"
    default: "Đang kiểm tra đơn của bạn"
    }
}

let all: [Reply] = [
    .http(201), .http(409), .http(500),
    .error(.notConnectedToInternet), .error(.timedOut)
]
for reply in all { print(message(reply)) }`),
  ex('Gửi bao nhiêu lần thì chắc', [HARD, 2], `
Mỗi lần gửi, thư có 10% khả năng bị lạc. Bạn in ra khả năng **ít nhất một lá tới nơi** khi gửi 1, 2, 3 và 6 lần, rồi trả lời: gửi bao nhiêu lần thì đủ 100%?`,
    'Khả năng mọi lá đều lạc là 0,1 nhân với chính nó n lần. Lấy 1 trừ đi số đó.', `
Càng gửi nhiều thì càng gần 100%, nhưng không số lần nào cho ra đúng 100%. Đó là phần toán học của bài two generals. Trong thực tế sáu lần là quá đủ, với điều kiện gửi trùng không gây hại, và đó chính là việc của chương 7.`,
    swift({ title: 'Đề bài', run: '1 lần: 90.0%' })`
let lost = 0.1
print("1 lần: \((1 - lost) * 100)%")
// muốn thêm các dòng cho 2, 3 và 6 lần`,
    swift({ title: 'Lời giải', run: '1 lần: 90.0000%\n2 lần: 99.0000%\n3 lần: 99.9000%\n6 lần: 99.9999%' })`
let lost = 0.1
for n in [1, 2, 3, 6] {
    let arrived = (1 - pow(lost, Double(n))) * 100
    print("\(n) lần: \(String(format: "%.4f", arrived))%")
}`)],
'hoi-yeu-cau': [
  ex('Viết lại ba câu mơ hồ', [EASY, 1], `
Người ra yêu cầu nói ba câu dưới đây. Bạn viết lại mỗi câu thành một mức đo được, có ghi rõ **màn hình nào hoặc việc nào**, và **bao nhiêu**:

- “Đăng nhập phải nhanh.”
- “Ảnh đại diện phải nét.”
- “App đừng có hay văng.”`,
    'Tự hỏi: nếu tuần sau có người bảo “chưa đạt”, mình lấy số nào ra để cãi?', `
Một cách viết:

- 95% lượt đăng nhập xong dưới 2 giây trên mạng di động.
- Ảnh đại diện hiện ở cỡ 120 điểm mà không vỡ, tức tệp khoảng 360 × 360 điểm ảnh cho màn hình có mật độ gấp ba.
- 99,8% số phiên dùng app không bị văng, tính theo tuần.

Con số của bạn khác cũng được. Điều cần có là ai cầm số đo cũng nói được đạt hay chưa mà không phải tranh cãi.`),
  ex('Bốn câu hỏi cho app chấm công', [MID, 2], `
Đề là “làm app cho công nhân chấm công bằng điện thoại tại công trường”. Bạn viết ra bốn câu hỏi mà câu trả lời sẽ làm bản vẽ thay đổi, và nói nó thay đổi ở đâu.`,
    'Nghĩ tới sóng ở công trường, đồng hồ trên điện thoại, số máy mỗi người dùng, và lúc app không mở.', `
Bốn câu đáng hỏi:

- **Công trường có sóng không?** Không có thì phải giữ lượt chấm công trong máy và gửi sau.
- **Tính theo giờ nào?** Đồng hồ điện thoại chỉnh tay được, nên phải bàn cách biết giờ thật. Chương 17 nói về chuyện này.
- **Một người dùng nhiều máy, hay nhiều người dùng chung một máy?** Câu này quyết định cách đăng nhập và cách giữ dữ liệu trong máy.
- **Có cần tự ghi khi vào khu vực công trường không?** Có thì app phải chạy lúc không mở, và phải theo giới hạn của iOS và Android.

Nếu bạn chỉ hỏi về màu sắc hay số nút thì câu trả lời không làm bản vẽ đổi gì cả.`),
  ex('Nửa trang yêu cầu cho app đặt sân', [HARD, 0], `
Một phường có 10 sân bóng, muốn cho người dân đặt giờ bằng điện thoại. Bạn viết nửa trang giấy gồm ba tới năm việc phải làm, hai mức phải đạt có con số, và phần để ngoài. Mỗi dòng để ngoài phải kèm lý do.`,
    'Hình dung một người dân từ lúc mở app tới lúc ra sân, và một người quản lý sân mở app buổi sáng.', `
Một bài làm tốt có thể như sau:

- **Việc phải làm:** người dân xem giờ trống, đặt giờ, và huỷ giờ. Người quản lý xem lịch trong ngày.
- **Mức phải đạt:** hai người không bao giờ cùng giữ một sân một giờ. 95% lượt mở lịch trong ngày xong dưới 1 giây.
- **Để ngoài:** trả tiền trong app, vì phường thu tiền tại sân. Xếp hạng đội bóng, vì không ai cần nó để đặt được sân.

Mức đầu tiên nói về độ đúng chứ không phải tốc độ, và nó quyết định cách ghi dữ liệu nhiều hơn mọi con số khác. Chương 34 sẽ dạy cách làm.`)],
'uoc-luong': [
  ex('Quên giờ cao điểm', [EASY, 0], `
Hàm đang trả về số request trung bình mỗi giây, trong khi nhóm cần con số lúc đông nhất. Biết 40% số request trong ngày dồn vào hai giờ trưa, bạn sửa lại.`,
    'Lấy 40% của cả ngày rồi chia cho số giây của hai giờ.', `
Con số đúng gần gấp năm lần con số cũ. Nếu chọn máy theo số trung bình, máy sẽ quá tải suốt hai giờ đông khách nhất trong ngày.`,
    swift({ title: 'Đề bài', run: '463 request mỗi giây' })`
func peak(users: Double, each: Double) -> Int {
    let day = users * each
    return Int((day / 86_400).rounded())
}
print(peak(users: 2_000_000, each: 20), "request mỗi giây")`,
    swift({ title: 'Lời giải', run: '2222 request mỗi giây' })`
func peak(users: Double, each: Double) -> Int {
    let day = users * each
    return Int((day * 0.4 / (2 * 3600)).rounded())
}
print(peak(users: 2_000_000, each: 20), "request mỗi giây")`),
  ex('Tệp 50 MB tải trong bao lâu', [MID, 2], `
Hàm nói tệp 50 MB trên mạng 100 triệu bit mỗi giây tải xong trong nửa giây, còn khách thì phải chờ lâu hơn nhiều. Bạn tìm lỗi đơn vị và sửa.`,
    'Một vế đang tính bằng byte, vế kia tính bằng bit.', `
Một byte có 8 bit nên phải nhân 8 trước khi chia. Kết quả là 4 giây, chậm gấp tám lần con số cũ. Đặt tên biến có kèm đơn vị như «megabytes» hay «megabits» thì khó nhầm hơn nhiều.`,
    swift({ title: 'Đề bài', run: '0.5 giây' })`
func seconds(file: Double, speed: Double) -> Double {
    file / speed
}
print(seconds(file: 50, speed: 100), "giây")`,
    swift({ title: 'Lời giải', run: '4.0 giây' })`
func seconds(megabytes: Double, megabits: Double) -> Double {
    megabytes * 8 / megabits
}
print(seconds(megabytes: 50, megabits: 100), "giây")`),
  ex('Chữ hay ảnh nặng hơn', [HARD, 1], `
Một app chat có 10 triệu người, mỗi người gửi 40 tin một ngày. Một tin chữ khoảng 200 byte. Cứ 100 tin thì có 5 tin kèm ảnh, mỗi ảnh 200 KB. Hàm mới tính phần chữ, bạn tính thêm phần ảnh rồi nói nên lo phần nào trước.`,
    'Số ảnh mỗi ngày bằng 5% số tin. Đổi hết ra byte rồi mới chia để ra TB.', `
Ảnh chỉ chiếm 5% số tin mà nặng gấp 50 lần toàn bộ phần chữ. Vậy nên chữ và ảnh phải ở hai nơi khác nhau. Chữ vào database để tìm lại được, còn ảnh vào kho tệp rẻ tiền, và mỗi tin chỉ giữ địa chỉ của ảnh.`,
    swift({ title: 'Đề bài', run: 'Chữ: 29 TB mỗi năm' })`
let messages = 10_000_000.0 * 40
let terabyte = 1e12

let text = messages * 200 * 365 / terabyte
print("Chữ: \(Int(text.rounded())) TB mỗi năm")`,
    swift({ title: 'Lời giải', run: 'Chữ: 29 TB mỗi năm\nẢnh: 1460 TB mỗi năm' })`
let messages = 10_000_000.0 * 40
let terabyte = 1e12

let text = messages * 200 * 365 / terabyte
let photo = messages * 0.05 * 200_000 * 365 / terabyte
print("Chữ: \(Int(text.rounded())) TB mỗi năm")
print("Ảnh: \(Int(photo.rounded())) TB mỗi năm")`)],
'do-tre': [
  ex('p95 của hai máy gộp lại', [EASY, 0], `
Máy A nhận 980 request và gần như lúc nào cũng nhanh. Máy B chỉ nhận 20 request mà lần nào cũng chậm. Code đang lấy trung bình hai p95, bạn sửa để ra p95 thật của cả hai máy.`,
    'Nối hai mảng lại rồi mới tính.', `
Kết quả đúng là 60 ms, còn cách cũ báo tới 480 ms. Máy B chậm thật, nhưng nó chỉ phục vụ 2% số request nên không kéo nổi p95 chung. Muốn thấy máy B có vấn đề thì phải xem riêng từng máy.`,
    swift({ title: 'Đề bài', run: 'p95 chung: 480 ms' })`
func p95(_ list: [Int]) -> Int {
    let sorted = list.sorted()
    return sorted[Int((0.95 * Double(sorted.count)).rounded(.up)) - 1]
}
let a = Array(repeating: 40, count: 900)
      + Array(repeating: 60, count: 80)
let b = Array(repeating: 900, count: 20)

print("p95 chung:", (p95(a) + p95(b)) / 2, "ms")`,
    swift({ title: 'Lời giải', run: 'p95 chung: 60 ms' })`
func p95(_ list: [Int]) -> Int {
    let sorted = list.sorted()
    return sorted[Int((0.95 * Double(sorted.count)).rounded(.up)) - 1]
}
let a = Array(repeating: 40, count: 900)
      + Array(repeating: 60, count: 80)
let b = Array(repeating: 900, count: 20)

print("p95 chung:", p95(a + b), "ms")`),
  ex('Màn hình được đợi mấy API', [MID, 1], `
Mỗi API có 1% số lần bị chậm. Nhóm muốn ít nhất 95% số lượt mở màn hình không gặp lần chậm nào. Bạn viết vòng lặp tìm **số API nhiều nhất** mà màn hình được phép đợi.`,
    'Khả năng không gặp lần chậm nào là 0,99 nhân với chính nó n lần. Tăng n tới khi rơi xuống dưới 0,95.', `
Chỉ năm API là đã chạm mức. Vậy nên màn hình gọi tám hay mười API mà vẫn đòi 95% nhanh là đòi điều không thể, trừ khi gom lời gọi lại hoặc không đợi đủ.`,
    swift({ title: 'Đề bài', run: '10 API: 90%' })`
let ok = pow(0.99, 10.0)
print("10 API: \(Int((ok * 100).rounded()))%")
// muốn: Nhiều nhất 5 API`,
    swift({ title: 'Lời giải', run: 'Nhiều nhất 5 API' })`
var n = 0
while pow(0.99, Double(n + 1)) >= 0.95 { n += 1 }
print("Nhiều nhất \(n) API")`),
  ex('Cần bao nhiêu server', [HARD, 2], `
Lúc cao điểm có 2.200 request mỗi giây. Mỗi server làm được 100 việc mỗi giây, mỗi việc mất 10 ms. Code chia thẳng nên ra 22 máy, chạy sát 100%. Yêu cầu là tổng thời gian ở server dưới 40 ms, bạn tính lại số máy.`,
    'Thời gian bằng 10 chia cho (1 trừ mức bận). Tìm mức bận để kết quả là 40 rồi mới chia số máy.', `
Muốn 40 ms thì mỗi máy chỉ được bận 75%, tức nhận 75 request mỗi giây, nên cần 30 máy. Tám máy dư ra không phải là lãng phí, đó là giá của việc khách không phải chờ. Chúng cũng giúp hệ thống không sập khi một máy hỏng.`,
    swift({ title: 'Đề bài', run: '22 server' })`
let peak = 2_200.0, one = 100.0
let count = (peak / one).rounded(.up)
print(Int(count), "server")`,
    swift({ title: 'Lời giải', run: '30 server' })`
let peak = 2_200.0, one = 100.0
let work = 10.0, goal = 40.0

// goal = work / (1 - busy), suy ra busy
let busy = 1 - work / goal
let count = (peak / (one * busy)).rounded(.up)
print(Int(count), "server")`)],
've-so-do': [
  ex('Nói nốt phần còn thiếu', [EASY, 2], `
Ba câu dưới đây mới nói được phần “được gì”. Bạn thêm phần **phải chịu gì** và **khi nào thì đổi** cho từng câu:

- “App tải sẵn menu của 20 quán gần nhất.”
- “App hỏi trạng thái đơn 10 giây một lần.”
- “Ảnh món được giữ trong máy 7 ngày.”`,
    'Nghĩ tới pin, dữ liệu di động, chỗ trống trong máy, và độ cũ của thông tin.', `
Một cách nói:

- Khách bấm vào quán là thấy ngay menu, đổi lại tốn dữ liệu cho những quán không ai mở. Khi máy bật chế độ tiết kiệm dữ liệu thì thôi tải sẵn.
- Cách này viết xong trong một buổi, đổi lại tin có thể trễ 10 giây và máy tốn pin vì cứ phải gọi. Nếu khách cần thấy shipper di chuyển thì chuyển sang giữ kết nối.
- Mở lại quán cũ là có ảnh ngay, đổi lại quán đổi ảnh thì khách vẫn thấy ảnh cũ. Nếu quán hay đổi ảnh thì đặt tên mới cho mỗi ảnh mới.`),
  ex('Vẽ đường đi của ảnh đại diện', [MID, 0], `
Khách đổi ảnh đại diện, rồi bạn bè mở app thấy ảnh mới. Bạn vẽ sơ đồ cho hai việc đó, chỉ dùng năm loại hình ở bước 1. Mũi tên nào cũng phải có chữ, và phải thấy được ảnh nằm ở đâu.`,
    'Ảnh nặng còn tên và địa chỉ ảnh thì nhẹ, nên chúng có thể nằm ở hai kho khác nhau.', `
Bản vẽ gọn nhất có bốn khối: app, server, kho ảnh và database.

- App gửi ảnh lên kho ảnh, mũi tên ghi “gửi ảnh”.
- App báo cho server địa chỉ của ảnh mới, mũi tên ghi “đổi ảnh đại diện”.
- Server ghi địa chỉ đó vào database, mũi tên ghi “ghi địa chỉ ảnh”.
- Máy của bạn bè hỏi server để lấy địa chỉ, rồi tự tải ảnh ở kho ảnh.

Nếu bạn vẽ ảnh đi qua server thì cũng chạy được, chỉ là server phải chở nặng. Chương 15 sẽ nói cách để app gửi thẳng lên kho.`),
  ex('Xoá bớt khối', [HARD, 1], `
Một bạn thiết kế app thư viện cho trường có 5.000 học sinh, mỗi ngày khoảng 800 lượt mượn trả. Bản vẽ có chín khối: app, load balancer, bốn server, cache, hàng đợi, và ba bản sao database. Bạn hãy tính số lượt mỗi giây, rồi quyết định giữ khối nào.`,
    'Chia số lượt cho số giây của tám giờ mở cửa. So với một máy làm được hàng trăm việc mỗi giây.', `
Trong tám giờ có ${calc('8 * 3600', '28.800')} giây, nên 800 lượt là khoảng ${calc('800 / 28800', '0,03')} lượt mỗi giây, tức nửa phút mới có một lượt. Dù giờ ra chơi đông gấp hai mươi lần thì cũng chưa tới một lượt mỗi giây.

Chỉ cần giữ app, một server và một database, thêm việc sao lưu mỗi đêm. Load balancer, cache và hàng đợi đều không có con số nào chống lưng. Phần đáng lo nằm ở nơi khác: hai học sinh cùng mượn cuốn sách cuối cùng.`)]
});
