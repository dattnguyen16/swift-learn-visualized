part('Tầng ứng dụng',
{
  id: 'dns', name: 'DNS', sum: 'Từ tên miền ra địa chỉ IP, và vì sao sửa xong mà vài giờ sau mới thấy.',
  steps: [
    { t: 'Tìm địa chỉ IP của một tên miền', s: 'Hỏi ba cấp', g: 'c', d: [`
Người thì nhớ tên, còn máy thì cần số. **DNS** là cuốn danh bạ chung của Internet, chia thành hình cây để không ai phải giữ hết:

- **Root** biết ai quản lý «.com», «.vn»…
- **TLD** («.com») biết ai quản lý từng tên miền.
- **Authoritative** là nơi giữ câu trả lời thật cho một tên miền.

~ Giống như đi tìm nhà một người. Tổng đài quốc gia chỉ bạn tới tỉnh, tỉnh chỉ tới xã, và xã mới biết số nhà.

Root và TLD chỉ biết **phải hỏi ai tiếp theo**, không biết câu trả lời. Nhờ vậy root không phải nhớ hàng trăm triệu tên, còn bạn sửa bản ghi của mình mà không phải xin phép ai.

Máy bạn không tự đi hỏi mà nhờ một **resolver**, của nhà mạng hoặc loại công cộng như «1.1.1.1» và «8.8.8.8». Resolver đi hỏi từng cấp rồi trả kết quả cho bạn.`],
      v: ['net', { title: 'tiembanh.example ở đâu?', nodes: { a: [-218, 40, 'pc', 'Máy bạn'], r: [-66, -40, 'server', 'Resolver', '#fbe3d3'], o: [84, -126, 'db', 'Root'], t: [190, -30, 'db', 'TLD'], n: [100, 82, 'db', 'Authoritative'] }, links: ['a-r', 'r-o', 'r-t', 'r-n'], frames: [
        { p: [['a>r', 'IP của tiệm?', 'ask']], hot: 'a', run: ['a-r'], n: 'Bạn chỉ hỏi một câu, chờ một câu trả lời.', kv: [['Resolver nhớ', 'chưa có gì']] },
        { p: [['r>o', 'tiembanh.example?', 'ask']], hot: 'o', run: ['r-o'], n: 'Root không biết câu trả lời nhưng chỉ đường: “hãy hỏi máy chủ của .example”.', kv: [['Resolver nhớ', '.example ở đâu', 1]] },
        { p: [['r>t', 'tiembanh.example?', 'ask']], hot: 't', run: ['r-t'], n: 'TLD cũng chỉ đường: “tên này do máy chủ kia giữ”.', kv: [['Resolver nhớ', '.example ở đâu'], ['và', 'ai giữ tiembanh.example', 1]] },
        { p: [['r>n', '203.0.113.10', 'ans']], hot: 'n', run: ['r-n'], n: 'Máy chủ authoritative đưa ra câu trả lời thật, kèm thời hạn được nhớ.', kv: [['A', '203.0.113.10', 1], ['TTL', '3600 giây']] },
        { p: [['r>a', '203.0.113.10', 'ans']], hot: 'a', run: ['a-r'], n: 'Resolver trả cho bạn và **nhớ lại**, nên người hỏi sau được trả lời ngay.', kv: [['A', '203.0.113.10'], ['TTL', '3600 giây', 1]] }] }] },
    { t: 'Vì sao sửa DNS mà chưa thấy đổi', s: 'TTL và cache', g: 'c', d: [`
Mỗi câu trả lời kèm một **TTL**, tức là số giây được phép nhớ. (Nó trùng tên với TTL của gói IP nhưng là chuyện khác.) Trình duyệt, hệ điều hành và resolver đều nhớ câu trả lời trong khoảng thời gian này.

Vì vậy khi bạn đổi IP của trang web, nhiều người **vẫn tới máy cũ** cho tới khi bản nhớ của họ hết hạn. DNS thật ra không “lan truyền”, chỉ là các bản cũ hết hạn dần.

Muốn chuyển máy chủ cho êm, bạn làm như sau:

- Hạ TTL xuống 300 giây, **trước** ngày chuyển ít nhất một chu kỳ TTL cũ.
- Đổi IP và để máy cũ chạy song song thêm một lúc.
- Khi mọi thứ đã ổn thì nâng TTL trở lại.`],
      v: ['timeline', { title: 'Đổi IP lúc giờ thứ 2', unit: 'giờ', keys: { run: 'Tới máy mới', wait: 'Vẫn tới máy cũ', other: 'Đổi bản ghi' }, modes: [
        { name: 'TTL 4 giờ', lanes: [{ n: 'DNS', segs: [[2, .4, '', 'other']] }, { n: 'Lan', segs: [[0, 5, 'máy cũ', 'wait'], [5, 2, 'mới', 'run']] }, { n: 'Minh', segs: [[1.5, 4, 'máy cũ', 'wait'], [5.5, 1.5, 'mới', 'run']] }], note: 'Minh hỏi ngay trước lúc đổi, nên nhớ địa chỉ cũ thêm gần đủ 4 giờ.' },
        { name: 'Hạ TTL trước', lanes: [{ n: 'DNS', segs: [[2, .4, '', 'other']] }, { n: 'Lan', segs: [[0, 2.1, 'máy cũ', 'wait'], [2.1, 4.9, 'mới', 'run']] }, { n: 'Minh', segs: [[1.5, .6, '', 'wait'], [2.1, 4.9, 'mới', 'run']] }], note: 'Với TTL 5 phút, chỉ vài phút sau khi đổi là ai cũng sang máy mới.' }] }] },
    { t: 'Các loại bản ghi DNS', s: 'Loại bản ghi', g: 't', d: [`
Một tên miền có nhiều **bản ghi**, mỗi loại dùng cho một việc:`, grid('Loại|Dùng để|Ví dụ', [
        ['A, AAAA', 'Tên ra IPv4, IPv6', '203.0.113.10'],
        ['CNAME', 'Bí danh, trỏ sang tên khác', 'www → tiembanh.example'],
        ['MX', 'Nơi nhận email', '10 mail.tiembanh.example'],
        ['TXT', 'Chữ tự do: xác minh tên miền, chống email giả', 'v=spf1 …'],
        ['NS', 'Máy chủ nào giữ tên miền này', 'ns1.example.net'],
        ['CAA', 'Ai được cấp chứng chỉ', '0 issue "letsencrypt.org"'],
        ['HTTPS', 'Cách kết nối: có HTTP/3 không, khoá ECH', '1 . alpn="h3,h2"'],
        ['PTR', 'Ngược lại: từ IP ra tên', 'tiembanh.example']]), `
! Tên nào đã có CNAME thì không được có bản ghi khác. Tên gốc như «tiembanh.example» luôn phải có NS và SOA nên không đặt CNAME cho nó được. Nhiều nhà cung cấp có loại riêng để lách, như ALIAS hoặc CNAME flattening.`],
      v: ['sorter', { title: 'Bản ghi A hay CNAME?', ask: 'Trường hợp này dùng bản ghi nào?', yes: 'A', no: 'CNAME', items: [
        { txt: '«tiembanh.example» trỏ tới «203.0.113.10»', yes: true, why: 'Bản ghi này trỏ thẳng tới địa chỉ IPv4.' },
        { txt: '«www.tiembanh.example» trỏ tới «tiembanh.example»', yes: false, why: 'Bản ghi này trỏ tới một tên khác, nên khi đổi IP bạn chỉ phải sửa một chỗ.' },
        { txt: '«anh.tiembanh.example» trỏ tới tên của CDN', yes: false, why: 'CDN tự đổi IP ở phía sau tên đó.' }] }] },
    { t: 'Hỏi DNS bằng lệnh dig', s: 'Dùng dig', g: 'm', d: [`
Lệnh «dig» cho bạn thấy đúng những gì DNS trả lời. Trên Windows thì dùng «Resolve-DnsName».`, bash({ title: 'Terminal', log: 1 })`
$ dig example.com A
;; ->>HEADER<<- opcode: QUERY, status: NOERROR
;; ANSWER SECTION:
example.com.     271   IN   A   203.0.113.10
;; Query time: 18 msec
;; SERVER: 192.168.1.1#53(192.168.1.1)`, `
Khi đọc kết quả, bạn nhìn ba chỗ: **status**, **271** (số giây còn được nhớ), và **SERVER** (resolver nào đã trả lời).

Khi gỡ lỗi, bạn sẽ hay dùng ba lệnh này:`, bash({ title: 'So sánh các nơi', real: 'cần DNS ra Internet' })`
# hỏi thẳng một resolver khác, bỏ qua resolver của nhà mạng
dig @1.1.1.1 example.com +short

# tự đi từ root xuống, thấy đủ ba cấp
dig +trace example.com

# ai giữ tên miền này
dig example.com NS +short`, `
Sau đó bạn đối chiếu trạng thái nhận được với bảng dưới đây:`, grid('Trạng thái|Nghĩa là|Kiểm tra', [
        ['NOERROR, có trả lời', 'Tốt', 'Chuyển sang tầng khác'],
        ['NOERROR, trống', 'Tên có, nhưng không có loại bản ghi này', 'Quên AAAA, hay hỏi nhầm loại?'],
        ['NXDOMAIN', 'Tên này không tồn tại', 'Gõ sai, tên miền hết hạn'],
        ['SERVFAIL', 'Resolver không lấy được câu trả lời đáng tin', 'DNSSEC hỏng, máy chủ gốc chết'],
        ['Timed out', 'Không tới được resolver', 'Firewall chặn cổng 53'] ])],
      v: ['sorter', { title: 'Lỗi do tên hay do đường?', ask: 'Vấn đề có nằm ở chính tên miền không?', yes: 'Ở tên miền', no: 'Chỗ khác', items: [
        { txt: '«status: NXDOMAIN» ở mọi resolver.', yes: true, why: 'Tên không tồn tại, có thể do gõ sai hoặc chưa tạo bản ghi.' },
        { txt: 'Resolver của công ty báo SERVFAIL, «1.1.1.1» trả lời tốt.', yes: false, why: 'Resolver của công ty có vấn đề.' },
        { txt: 'Hỏi thẳng máy chủ authoritative ra IP mới, «1.1.1.1» ra IP cũ.', yes: false, why: 'Bản ghi đã đúng, chỉ là cache chưa hết hạn.' },
        { txt: '«connection timed out; no servers could be reached»', yes: false, why: 'Máy chưa hỏi được ai cả, nên bạn xem mạng và firewall trước.' }] }] },
    { t: 'Mã hoá và chống giả mạo DNS', s: 'DNS an toàn', g: 'k', d: [`
DNS nguyên bản đi qua UDP cổng 53, **không mã hoá và không có chữ ký**. Người cùng mạng thấy được bạn hỏi tên nào, và còn có thể trả lời giả. Mỗi chuyện được chữa bằng một công nghệ khác nhau:

- **DoH** và **DoT** bọc câu hỏi trong HTTPS hoặc TLS nên người ngoài không đọc được. Trình duyệt đời mới thường bật sẵn DoH.
- **DNSSEC** cho chủ tên miền **ký** bản ghi. Resolver kiểm tra chữ ký để biết câu trả lời là thật.

DoH bảo vệ đoạn đường từ bạn tới resolver, còn DNSSEC bảo vệ nội dung câu trả lời, nên hai bên không thay được cho nhau.

! Nếu bạn đã bật DNSSEC rồi đổi nhà cung cấp DNS mà quên gỡ khoá cũ ở nơi đăng ký tên miền, cả tên miền sẽ biến mất với lỗi SERVFAIL.`, from(rfcs(1034, 'DNS, khái niệm', 1035, 'DNS, chi tiết', 9499, 'thuật ngữ DNS', 9460, 'bản ghi HTTPS', 8484, 'DoH', 7858, 'DoT'))],
      v: ['tabs', { title: 'Mỗi cách che được đoạn nào?', tabs: [
        { name: 'DNS thường', s: { a: 0, b: 0 }, n: 'Cả hai đoạn đều đọc được và sửa được.' },
        { name: 'DoH, DoT', s: { a: 1, b: 0 }, n: 'Đoạn từ bạn tới resolver đã được mã hoá, nhưng resolver vẫn biết bạn hỏi gì.' },
        { name: 'DNSSEC', s: { a: 0, b: 1 }, n: 'Câu trả lời có chữ ký nên resolver phát hiện được giả mạo, nhưng ai cũng đọc được.' },
        { name: 'Cả hai', s: { a: 1, b: 1 }, n: 'Bạn có cả riêng tư lẫn chống giả mạo.' }] }] }],
  quiz: [
    { q: 'Ai giữ câu trả lời thật cho một tên miền?', a: ['Root server', 'Resolver', 'Máy chủ authoritative'], c: 2, w: 'Root và TLD chỉ dẫn đường, còn resolver chỉ nhớ tạm.' },
    { q: 'Tuần sau bạn chuyển máy chủ. Hôm nay nên làm gì với DNS?', a: ['Nâng TTL', 'Hạ TTL', 'Xoá bản ghi A'], c: 1, w: 'Nhờ vậy các bản nhớ cũ hết hạn nhanh khi bạn đổi IP.' },
    { q: 'dig báo NXDOMAIN. Nghĩa là gì?', a: ['Server web sập', 'Tên này không tồn tại', 'Mạng bị đứt'], c: 1, w: 'DNS vẫn trả lời được, và câu trả lời là không có tên này.' },
    { q: 'DoH giúp gì?', a: ['Che câu hỏi DNS khỏi người cùng mạng', 'Chứng minh câu trả lời là thật', 'Tăng TTL'], c: 0, w: 'Chứng minh câu trả lời là thật thì phải nhờ DNSSEC.' },
    { q: 'Bạn vừa sửa bản ghi A. Trên máy bạn đã ra trang mới, nhưng khách vẫn thấy trang cũ. Nên làm gì?', a: ['Sửa lại bản ghi lần nữa', 'Hỏi thẳng máy chủ authoritative để chắc bản ghi đã đúng, rồi đợi hết TTL cũ', 'Khởi động lại web server'], c: 1, w: 'Resolver của khách còn nhớ địa chỉ cũ, và không ai ép nó quên được. Đó là lý do phải hạ TTL từ trước.' }]
},
{
  id: 'http', name: 'HTTP', sum: 'Hỏi và đáp bằng chữ, với method, mã trạng thái, header, và ba phiên bản.',
  steps: [
    { t: 'Một lần hỏi và đáp HTTP gồm những gì', s: 'Hỏi và đáp', g: 'k', d: [`
**HTTP** gồm một câu hỏi và một câu trả lời. Câu hỏi có dòng đầu («method», đường dẫn, phiên bản), rồi các **header**, một dòng trống, và có thể có thêm phần thân. Câu trả lời cũng vậy, chỉ khác là dòng đầu ghi mã trạng thái.

Mỗi câu hỏi phải **tự đủ nghĩa**, vì server không nhớ câu trước. Nghe thì phiền, nhưng nhờ vậy mười server giống nhau có thể thay phiên trả lời cùng một khách.

Đoạn code này gõ HTTP bằng tay qua một socket TCP mà không dùng thư viện nào. Mỗi dòng phải kết thúc bằng «\\r\\n».`],
      v: ['trace', { title: 'Gõ HTTP bằng tay', code: python({ run: 'HTTP/1.1 200 OK\nContent-Type: text/plain\nContent-Length: 4\n\nMenu' })`
def handle(conn):
    with conn:
        conn.recv(1024)
        conn.sendall(b"HTTP/1.1 200 OK\r\n"
                     b"Content-Type: text/plain\r\n"
                     b"Content-Length: 4\r\n"
                     b"\r\n"
                     b"Menu")

with socket.create_connection(open_shop(handle)) as s:
    s.sendall(b"GET /menu HTTP/1.1\r\n"
              b"Host: tiembanh.example\r\n"
              b"\r\n")
    print(s.recv(1024).decode().replace("\r", ""))`, frames: [
        { l: [10], s: {}, n: 'Ta mở kết nối TCP như ở chương 19.' },
        { l: [11, 12, 13], s: { ask: 1 }, n: 'Câu hỏi này lấy «/menu». Dòng **Host** là bắt buộc, vì một máy chủ có thể chứa nhiều trang web. Dòng trống báo đã hết header.' },
        { l: [4], s: { ask: 1, code: '200 OK' }, n: 'Server trả lời, và mã trạng thái đứng ngay dòng đầu.' },
        { l: [5, 6, 7], s: { ask: 1, code: '200 OK', head: ['type', 'length'] }, n: 'Đây là header của câu trả lời. **Content-Length** cho biết phần thân dài mấy byte, để bên nhận biết lúc nào thì hết.' },
        { l: [8, 14], s: { ask: 1, code: '200 OK', head: ['type', 'length'], body: 'Menu' }, o: 'HTTP/1.1 200 OK\nContent-Type: text/plain\nContent-Length: 4\n\nMenu', n: 'Sau dòng trống là phần thân.' }] }] },
    { t: 'Chọn method cho từng việc', s: 'Method', g: 't', d: [`
Method cho server biết bạn muốn làm gì với tài nguyên. Tính chất quan trọng nhất của mỗi method là **gọi lặp lại có sao không**. Nếu gọi nhiều lần mà kết quả vẫn như một lần, người ta gọi nó là **idempotent**.`, grid('Method|Dùng để|Gọi lặp lại', [
        ['GET', 'Lấy dữ liệu, không thay đổi gì', 'Không sao'],
        ['POST', 'Tạo mới, xử lý', 'Có thể tạo trùng'],
        ['PUT', 'Thay toàn bộ', 'Không sao'],
        ['PATCH', 'Sửa một phần', 'Tuỳ cách viết'],
        ['DELETE', 'Xoá', 'Không sao']]), `
Tính chất này quan trọng khi mạng trục trặc. Khách bấm “Đặt bánh”, mạng đứt trước khi có trả lời, và không ai biết đơn đã tới chưa. Với PUT thì cứ gửi lại, còn với POST thì có thể thành **hai đơn**.

Cách chữa phổ biến là khách gửi kèm một mã riêng cho lần bấm đó (**idempotency key**). Server thấy mã cũ thì trả lại kết quả cũ. Bài tập cuối chương sẽ làm đúng việc này.`],
      v: ['ladder', { title: 'Mất câu trả lời', cols: [['Khách', 'phone'], ['Tiệm', 'server']], modes: [
        { name: 'POST trần', rows: [
          [0, 1, 'POST /don: 2 bánh su', 'ask', 'Khách đặt bánh.', [['Đơn đã ghi', '1']]],
          [1, -1, '201 Created', 'ans', 'Câu trả lời bị mất. Khách không biết đơn đã được ghi.', [['Đơn đã ghi', '1']]],
          [0, 1, 'POST /don: 2 bánh su', 'ask', 'App tự gửi lại.', [['Đơn đã ghi', '2', 1]]],
          [1, 0, '201 Created', 'bad', 'Tiệm làm **bốn** cái bánh.', [['Đơn đã ghi', '2', 1]]]] },
        { name: 'Có mã riêng', rows: [
          [0, 1, 'POST /don, key: a7', 'ask', 'Khách gửi kèm mã «a7».', [['Đơn đã ghi', '1'], ['Mã đã thấy', 'a7']]],
          [1, -1, '201 Created', 'ans', 'Câu trả lời bị mất.', [['Đơn đã ghi', '1'], ['Mã đã thấy', 'a7']]],
          [0, 1, 'POST /don, key: a7', 'ask', 'Gửi lại, **cùng mã**.', [['Đơn đã ghi', '1'], ['Mã đã thấy', 'a7', 1]]],
          [1, 0, '201 Created', 'safe', 'Server thấy mã cũ, trả lại kết quả cũ. Vẫn một đơn.', [['Đơn đã ghi', '1', 1], ['Mã đã thấy', 'a7']]]] }] }] },
    { t: 'Đọc mã trạng thái để biết lỗi ở đâu', s: 'Mã trạng thái', g: 't', d: [`
Chỉ cần nhìn chữ số đầu, bạn đã biết **nên sửa ở đâu**:`, grid('Nhóm|Nghĩa là|Hay gặp', [
        ['2xx', 'Thành công', '200 OK, 201 đã tạo, 204 không có nội dung'],
        ['3xx', 'Đi chỗ khác, hoặc dùng bản cũ', '301 chuyển hẳn, 302 tạm chuyển, 304 chưa thay đổi'],
        ['4xx', 'Phía gọi sai', '400 sai cú pháp, 401 chưa đăng nhập, 403 không có quyền, 404 không có, 429 gọi quá nhiều'],
        ['5xx', 'Phía server hỏng', '500 lỗi trong code, 502 backend trả lời hỏng, 503 quá tải, 504 backend quá chậm']]), `
**502** và **504** là do máy đứng trước (load balancer, CDN) trả về, không phải ứng dụng của bạn. Gặp 502 nghĩa là backend đã chết hoặc trả lời không hợp lệ, còn 504 nghĩa là backend không trả lời kịp.

! Đừng trả «200» kèm chữ “lỗi” trong phần thân. Công cụ theo dõi, bộ đệm và thư viện đều chỉ nhìn vào mã.`],
      v: ['sorter', { title: 'Sửa ở phía nào?', ask: 'Lỗi này phải sửa ở phía gọi hay phía server?', yes: 'Phía gọi', no: 'Phía server', items: [
        { txt: '«401 Unauthorized»', yes: true, why: 'Bạn chưa đăng nhập, hoặc token đã hết hạn. Tên gọi hơi gây nhầm, đúng ra phải là “chưa xác thực”.' },
        { txt: '«502 Bad Gateway»', yes: false, why: 'Load balancer không nhận được câu trả lời hợp lệ từ backend.' },
        { txt: '«429 Too Many Requests»', yes: true, why: 'Bạn phải gọi chậm lại, và xem header Retry-After để biết chờ bao lâu.' },
        { txt: '«504 Gateway Timeout»', yes: false, why: 'Backend quá chậm, nguyên nhân thường là cơ sở dữ liệu.' },
        { txt: '«403 Forbidden»', yes: true, why: 'Server đã biết bạn là ai, nhưng bạn không có quyền.' }] }] },
    { t: 'Cache và cookie', s: 'Cache và cookie', g: 'c', d: [`
HTTP **không nhớ** gì giữa hai lần hỏi. Có hai loại header bù vào chỗ thiếu đó.

**Cache** giúp khỏi phải tải lại:

- «Cache-Control: max-age=3600» cho phép dùng lại trong một giờ mà không cần hỏi.
- «ETag» là dấu vân tay của nội dung. Khi hết hạn, trình duyệt hỏi “còn giống bản này không?”, và nếu còn thì server chỉ trả **304**, không gửi lại nội dung.

~ Bạn hỏi tiệm “thực đơn có đổi không?”. Tiệm đáp “vẫn bản số 1” thì khỏi phải in tờ mới.

**Cookie** giúp server biết bạn là ai. Server gửi «Set-Cookie», và trình duyệt gửi kèm nó trong mọi lần sau. Cookie đăng nhập nên có đủ ba thuộc tính: **Secure** (chỉ đi qua HTTPS), **HttpOnly** (JavaScript không đọc được), và **SameSite** (hạn chế trang khác mượn cookie).`],
      v: ['ladder', { title: 'Tải logo của tiệm ba lần', cols: [['Trình duyệt', 'pc'], ['Tiệm', 'server']], rows: [
        [0, 1, 'GET /logo.png', 'ask', 'Lần đầu, chưa có gì.', [['Đã tải', '0 KB']]],
        [1, 0, '200, 40 KB, ETag: v1', 'ans', 'Kèm «max-age=3600» và dấu vân tay «v1».', [['Đã tải', '40 KB']]],
        [0, 0, 'lần 2: lấy từ cache', 'safe', 'Trong vòng một giờ: không gửi gì lên mạng.', [['Đã tải', '40 KB', 1]]],
        [0, 1, 'GET, If-None-Match: v1', 'ask', 'Lần ba, đã quá một giờ: hỏi xem bản v1 còn dùng được không.', [['Đã tải', '40 KB']]],
        [1, 0, '304 Not Modified', 'safe', 'Vẫn dùng được. Câu trả lời chỉ vài trăm byte.', [['Đã tải', '40 KB', 1]]]] }] },
    { t: 'HTTP/1.1, 2 và 3 khác nhau ở đâu', s: 'Ba phiên bản', g: 'k', d: [`
Method, mã trạng thái và header **giống hệt nhau** ở mọi phiên bản. Các phiên bản chỉ khác nhau ở cách chở dữ liệu:`, grid('Phiên bản|Chạy trên|Khác biệt', [
        ['1.1', 'TCP', 'Dạng chữ. Mỗi kết nối làm từng yêu cầu một, nên trình duyệt mở khoảng 6 kết nối'],
        ['2', 'TCP + TLS', 'Dạng nhị phân, nhiều yêu cầu chung một kết nối, header được nén'],
        ['3', 'QUIC (UDP)', 'Như bản 2, thêm luồng độc lập và mở kết nối nhanh hơn']]), `
Bạn gần như không phải đổi code, vì web server và trình duyệt tự thoả thuận bản cao nhất mà cả hai cùng có.`],
      v: ['timeline', { title: 'Tải sáu tệp trên một kết nối', unit: 'nhịp', keys: { run: 'Yêu cầu và trả lời', wait: 'Đợi tới lượt' }, modes: [
        { name: 'HTTP/1.1', lanes: [{ n: 'Tệp 1, 4', segs: [[0, 2, '1', 'run'], [2, 4, 'đợi', 'wait'], [6, 2, '4', 'run']] }, { n: 'Tệp 2, 5', segs: [[0, 2, 'đợi', 'wait'], [2, 2, '2', 'run'], [4, 4, 'đợi', 'wait'], [8, 2, '5', 'run']] }, { n: 'Tệp 3, 6', segs: [[0, 4, 'đợi', 'wait'], [4, 2, '3', 'run'], [6, 4, 'đợi', 'wait'], [10, 2, '6', 'run']] }], note: 'Tải xong tệp này mới hỏi tệp kia. Mở 6 kết nối thì đỡ hơn, nhưng tốn 6 lần bắt tay.' },
        { name: 'HTTP/2 và 3', lanes: [{ n: 'Tệp 1, 4', segs: [[0, 3, '1 và 4', 'run']] }, { n: 'Tệp 2, 5', segs: [[0, 3, '2 và 5', 'run']] }, { n: 'Tệp 3, 6', segs: [[0, 3, '3 và 6', 'run']] }], note: 'Trình duyệt hỏi hết một lượt, rồi dữ liệu trả về đan xen nhau.' }] }] },
    { t: 'Khi server cần chủ động gửi tin', s: 'WebSocket, SSE, gRPC', g: 't', d: [`
Với HTTP, client luôn phải hỏi trước. Nếu tiệm muốn **chủ động báo** “bánh đã ra lò” thì cần cách khác:

- **SSE**: server giữ câu trả lời mở và gửi dần. Cách này đơn giản nhưng chỉ một chiều.
- **WebSocket**: nâng cấp kết nối HTTP thành kênh **hai chiều**, hợp với chat và chơi game.
- **gRPC**: gọi hàm ở máy khác qua HTTP/2, với dữ liệu nhị phân có kiểu rõ ràng. Cách này hợp với các service nội bộ.

Khi app điện thoại đang tắt thì không giữ được kênh nào cả, nên phải dùng push notification của Apple hoặc Google.`, from(rfcs(9110, 'HTTP, ý nghĩa', 9111, 'cache', 9112, 'HTTP/1.1', 9113, 'HTTP/2', 9114, 'HTTP/3', 6455, 'WebSocket'), links('https://developer.mozilla.org/en-US/docs/Web/HTTP', 'MDN: HTTP'))],
      v: ['decide', { title: 'Chọn kênh nào?', nodes: {
        start: { q: 'Server có cần chủ động gửi tin không?', y: 'two', n: 'in' },
        two: { q: 'Client cũng cần gửi liên tục qua kênh đó không?', y: 'ws', n: 'sse' },
        in: { q: 'Đây có phải là gọi giữa các service của bạn, và cần kiểu dữ liệu chặt không?', y: 'grpc', n: 'http' },
        ws: { r: 'WebSocket', d: 'Kênh này hợp với chat, bảng vẽ chung, game. Bạn nhớ tự nối lại khi đứt.' },
        sse: { r: 'SSE', d: 'Kênh này hợp với thông báo, tiến độ, chữ hiện dần. Nó chạy trên HTTP thường và trình duyệt tự nối lại.' },
        grpc: { r: 'gRPC', d: 'Bạn khai báo hàm trong tệp .proto rồi sinh code cho nhiều ngôn ngữ.' },
        http: { r: 'HTTP và JSON', d: 'Cách này đơn giản và công cụ nào cũng đọc được, nên bạn hãy bắt đầu từ đây.' } } }] }],
  quiz: [
    { q: 'Gọi lặp lại method nào có thể tạo dữ liệu trùng?', a: ['GET', 'PUT', 'POST'], c: 2, w: 'POST không được bảo đảm là idempotent.' },
    { q: 'Người dùng thấy 504. Nên xem gì trước?', a: ['Trình duyệt của họ', 'Backend có trả lời quá chậm không', 'Tên miền'], c: 1, w: 'Máy đứng trước chờ backend quá lâu nên bỏ cuộc.' },
    { q: '401 và 403 khác nhau thế nào?', a: ['Giống nhau', '401 là chưa biết bạn là ai, 403 là biết nhưng không cho', '401 là lỗi server'], c: 1, w: 'Gặp 401 thì bạn đăng nhập lại, còn gặp 403 thì phải xin quyền.' },
    { q: 'Server trả 304. Nội dung lấy ở đâu?', a: ['Trong câu trả lời', 'Từ cache của trình duyệt', 'Không có nội dung'], c: 1, w: '304 nghĩa là bản bạn đang giữ vẫn còn đúng.' },
    { q: 'Chuyển từ HTTP/1.1 lên HTTP/2, code API của bạn phải đổi gì?', a: ['Gần như không gì cả', 'Đổi mọi mã trạng thái', 'Bỏ hết header'], c: 0, w: 'Ý nghĩa của các câu hỏi và trả lời vẫn giữ nguyên, chỉ cách chở là khác đi.' }]
},
{
  id: 'mat-ma', name: 'Mật mã cơ bản', sum: 'Bốn công cụ đứng sau HTTPS, VPN và SSH.',
  steps: [
    { t: 'Phát hiện dữ liệu bị sửa bằng hash', s: 'Hash', g: 'k', d: [`
**Hàm băm** (hash) biến dữ liệu dài bất kỳ thành một dãy ngắn có độ dài cố định. Nó có ba tính chất:

- Cùng một dữ liệu thì luôn ra cùng kết quả.
- Đổi một chữ là kết quả **khác hẳn**.
- Có kết quả cũng không suy ngược ra được dữ liệu.

Người ta dùng hash để phát hiện sửa đổi. Bạn tải tệp về, tính lại hash rồi so với số ghi trên trang. Hàm phổ biến nhất là **SHA-256**, còn MD5 và SHA-1 đã bị phá nên đừng dùng cho bảo mật.

! Hash không phải là mã hoá. Dữ liệu mã hoá thì có khoá là mở lại được, còn hash thì không ai mở lại được, kể cả bạn.`],
      v: ['trace', { title: 'Đổi một chữ', code: python({ solo: 1, run: '6a3e237c Mua 2 bánh su\n68e65bcc Mua 3 bánh su' })`
from hashlib import sha256

for text in ["Mua 2 bánh su", "Mua 3 bánh su"]:
    print(sha256(text.encode()).hexdigest()[:8], text)`, frames: [
        { l: [3], s: { in: 'Mua 2' }, n: 'Đưa vào câu đầu tiên.' },
        { l: [4], s: { in: 'Mua 2', out: '6a3e237c' }, o: '6a3e237c Mua 2 bánh su', n: 'Kết quả dài 256 bit, ở đây chỉ in 8 chữ số hex đầu.' },
        { l: [4], s: { in: 'Mua 3', out: '68e65bcc' }, o: '68e65bcc Mua 3 bánh su', n: 'Chỉ đổi 2 thành 3 mà kết quả không còn giống chút nào.' }] }] },
    { t: 'Mã hoá bằng một khoá dùng chung', s: 'Khoá đối xứng', g: 'k', d: [`
Với **mã hoá đối xứng**, hai bên dùng **cùng một khoá** để khoá và mở. Cách này rất nhanh vì CPU có sẵn lệnh riêng, nên mọi dữ liệu lớn đều được mã hoá như vậy. Hai tên hay gặp là **AES-GCM** và **ChaCha20-Poly1305**. Cả hai còn kèm một **thẻ xác thực**, nên ai sửa dù chỉ một bit dọc đường thì lúc mở ra sẽ báo lỗi ngay.

~ Một ổ khoá có hai chìa giống hệt nhau. Khoá thì rất tốt, nhưng trước đó phải đưa được chìa thứ hai cho bên kia đã.

Cái khó là làm sao đưa khoá cho nhau, khi mọi thứ bạn gửi đều có thể bị nghe lén. Hai bước sau sẽ giải quyết việc đó.`, python({ title: 'Ý tưởng (đừng dùng thật)', solo: 1, run: 'khoá: 4a 0d 18 49\nmở: banh' })`
key = bytes([0x28, 0x6c, 0x76, 0x21])

def flip(data):          # khoá và mở là cùng một phép
    return bytes(a ^ b for a, b in zip(data, key))

secret = flip(b"banh")
print("khoá:", secret.hex(" "))
print("mở:", flip(secret).decode())`, `
! Đừng bao giờ tự nghĩ ra cách mã hoá. Bạn nên dùng thư viện đã được kiểm chứng, và dùng ở mức cao nhất có thể, như TLS.`] },
    { t: 'Tạo khoá chung khi có người nghe lén', s: 'Diffie–Hellman', g: 'c', d: [`
Hai người chưa từng gặp, nói chuyện trước mặt mọi người, mà cuối cùng lại có **chung một bí mật** không ai khác biết. Nghe vô lý nhưng làm được.

Mỗi bên giữ một số bí mật và gửi ra một số **tính từ nó**. Tính xuôi thì dễ, còn tính ngược thì cực khó khi số đủ lớn.

Ví dụ ở đây dùng số nhỏ cho dễ thấy. Ngoài đời người ta dùng đường cong elliptic, tên hay gặp là **X25519**. Mỗi kết nối sinh ra số bí mật mới rồi bỏ đi, nên sau này dù có lộ khoá của server, kẻ xấu cũng **không giải mã được** các cuộc nói chuyện cũ. Tính chất này gọi là **forward secrecy**.`],
      v: ['trace', { title: 'Trộn hai bí mật', code: python({ solo: 1, run: 'gửi công khai: 8 19\nkhoá chung: 2 2' })`
p, g = 23, 5            # ai cũng biết

khach, tiem = 6, 15     # mỗi người giữ riêng

A = pow(g, khach, p)    # khách gửi ra
B = pow(g, tiem, p)     # tiệm gửi ra
print("gửi công khai:", A, B)

print("khoá chung:", pow(B, khach, p), pow(A, tiem, p))`, frames: [
        { l: [1], s: {}, n: 'Hai số chung, công khai.' },
        { l: [3], s: { a: 6, b: 15 }, n: 'Mỗi bên tự chọn một số bí mật và không gửi cho ai.' },
        { l: [5, 6, 7], s: { a: 6, b: 15, A: 8, B: 19 }, o: 'gửi công khai: 8 19', n: 'Hai bên gửi ra 8 và 19. Kẻ nghe lén thấy cả hai số này.' },
        { l: [9], s: { a: 6, b: 15, A: 8, B: 19, k: 2 }, o: 'khoá chung: 2 2', n: 'Mỗi bên lấy số của người kia trộn với bí mật của mình thì **ra cùng một số**. Kẻ nghe lén chỉ có 8 và 19 nên không tính ra được (khi số đủ lớn).' }] }] },
    { t: 'Chứng minh danh tính bằng chữ ký số', s: 'Chữ ký số', g: 'c', d: [`
Diffie–Hellman có một lỗ hổng: bạn đã hẹn được khoá với ai đó, nhưng không biết **có đúng là tiệm không**. Vì vậy cần thêm chữ ký.

Mỗi bên có một **cặp khoá**, trong đó khoá **riêng** giữ kín còn khoá **công khai** đưa cho cả thế giới. Khi bạn ký bằng khoá riêng, ai có khoá công khai cũng kiểm tra được, nhưng không ai giả được.

~ Giống như con dấu của tiệm. Chỉ tiệm có con dấu, còn mẫu dấu thì dán ngoài cửa cho ai cũng so được.

Bạn thử với «openssl»:`, bash({ title: 'Ký và kiểm tra', solo: 1, run: 'Signature Verified Successfully\nSignature Verification Failure' })`
cd "$(mktemp -d)"
openssl genpkey -algorithm ed25519 -out rieng.pem
openssl pkey -in rieng.pem -pubout -out congkhai.pem

echo "2 bánh su" > don.txt
openssl pkeyutl -sign -rawin -inkey rieng.pem \
  -in don.txt -out don.sig

check() { openssl pkeyutl -verify -rawin -pubin \
  -inkey congkhai.pem -in don.txt -sigfile don.sig; }
check
echo "20 bánh su" > don.txt     # ai đó sửa đơn
check || true`, `
Khoá SSH của bạn, chứng chỉ của trang web và bản cập nhật của điện thoại đều dùng đúng ý tưởng này.`, from(links('https://csrc.nist.gov/pubs/fips/180-4/upd1/final', 'NIST FIPS 180-4 (SHA-2)'), rfcs(7748, 'X25519', 8032, 'chữ ký Ed25519', 5116, 'mã hoá có xác thực'))],
      v: ['sorter', { title: 'Dùng khoá nào?', ask: 'Việc này dùng khoá riêng hay khoá công khai?', yes: 'Khoá riêng', no: 'Khoá công khai', items: [
        { txt: 'Tiệm ký xác nhận “tôi đúng là tiệm bánh”.', yes: true, why: 'Chỉ tiệm có khoá riêng nên chỉ tiệm ký được.' },
        { txt: 'Khách kiểm tra chữ ký của tiệm.', yes: false, why: 'Ai cũng kiểm tra được, vì ai cũng có khoá công khai.' },
        { txt: 'Bạn dán một khoá vào trang GitHub khi cài SSH.', yes: false, why: 'Đó là tệp có đuôi «.pub». Tệp còn lại không bao giờ được rời máy bạn.' }] }] }],
  quiz: [
    { q: 'Mã hoá đối xứng yếu ở điểm nào?', a: ['Chậm', 'Khó đưa khoá cho nhau an toàn', 'Chỉ dùng được một lần'], c: 1, w: 'Cũng vì vậy mới cần tới Diffie–Hellman.' },
    { q: 'Kẻ nghe lén thấy gì trong Diffie–Hellman?', a: ['Khoá chung', 'Hai số công khai, không đủ để tính ra khoá', 'Số bí mật của khách'], c: 1, w: 'Muốn có khoá thì phải tính ngược, mà việc đó quá khó.' },
    { q: 'Muốn chứng minh một tệp do bạn phát hành thì dùng gì?', a: ['Hash', 'Chữ ký bằng khoá riêng', 'Khoá đối xứng'], c: 1, w: 'Hash thì ai cũng tính được, còn chữ ký thì chỉ bạn tạo được.' },
    { q: 'Forward secrecy nghĩa là gì?', a: ['Lộ khoá server về sau không làm lộ dữ liệu cũ', 'Không ai lấy được khoá server', 'Khoá không bao giờ đổi'], c: 0, w: 'Mỗi kết nối có một khoá riêng, dùng xong thì bỏ.' },
    { q: 'Trang tải phần mềm ghi SHA-256 ngay cạnh nút tải. Kẻ xấu chiếm được trang đó thì hash còn bảo vệ bạn không?', a: ['Còn, vì không ai làm giả được hash', 'Không, họ đổi luôn cả tệp lẫn số hash', 'Còn, nếu tệp nhỏ'], c: 1, w: 'Hash chỉ cho biết tệp khớp với con số kia. Muốn biết con số đó là **của ai** thì cần chữ ký, vì kẻ xấu không có khoá riêng.' }]
},
{
  id: 'tls', name: 'TLS và chứng chỉ', sum: 'Chữ S trong HTTPS: đúng người, không ai đọc được, không ai sửa được.',
  steps: [
    { t: 'TLS 1.3 mở kết nối an toàn thế nào', s: 'Bắt tay TLS', g: 'c', d: [`
Khách gửi số thẻ cho tiệm qua hàng chục thiết bị lạ. Họ cần chắc ba điều: mình đang nói chuyện với **đúng tiệm**, **không ai đọc được**, và **không ai sửa được**. Thiếu một điều là hai điều kia vô nghĩa.

**TLS** ghép bốn công cụ của chương trước lại. Diffie–Hellman cho khoá chung, chữ ký xác nhận đúng người, mã hoá đối xứng chở dữ liệu, còn hash để phát hiện sửa đổi. Cả màn bắt tay chỉ tốn **1 RTT**, vì client đoán trước và gửi luôn phần khoá của mình ngay trong lời chào.

Bản hiện hành là **RFC 9846** (tháng 7/2026), thay cho RFC 8446. Tên vẫn là TLS 1.3, nội dung chủ yếu được sửa cho rõ và chặt hơn, và nhiều sách còn ghi số cũ. TLS 1.0 và 1.1 thì đã bị loại bỏ.`],
      v: ['ladder', { title: 'Mở kết nối an toàn', cols: [['Khách', 'pc'], ['Tiệm', 'server']], rtt: [[0, 3, '1 RTT']], rows: [
        [0, 1, 'Client Hello + phần khoá', 'ask', 'Tôi biết các thuật toán này, muốn gặp «tiembanh.example», và đây là nửa Diffie–Hellman của tôi.', [['Người ngoài thấy', 'gần hết', 1]]],
        [1, 0, 'Server Hello + phần khoá', 'ans', 'Chọn thuật toán, gửi nửa còn lại. Từ đây hai bên có **khoá chung**.', [['Người ngoài thấy', 'hai nửa khoá']]],
        [1, 0, 'chứng chỉ + chữ ký', 'safe', 'Đã mã hoá. Tiệm đưa chứng chỉ, và ký lên toàn bộ cuộc trò chuyện để chứng minh mình giữ khoá riêng.', [['Người ngoài thấy', 'dữ liệu đã mã hoá', 1]]],
        [0, 0, 'kiểm tra chứng chỉ', 'safe', 'Đúng tên? Còn hạn? Do ai đáng tin cấp? Sai một thứ là dừng.', [['Người ngoài thấy', 'dữ liệu đã mã hoá']]],
        [0, 1, 'Finished + GET /', 'data', 'Yêu cầu đầu tiên đi ngay cùng lời kết thúc bắt tay.', [['Người ngoài thấy', 'dữ liệu đã mã hoá']]]] }] },
    { t: 'Vì sao trình duyệt tin một chứng chỉ', s: 'Chuỗi tin cậy', g: 'c', d: [`
**Chứng chỉ** là một tờ giấy ghi “khoá công khai này thuộc về «tiembanh.example»”, có chữ ký của một tổ chức gọi là **CA**.

~ Bạn tin một cuốn hộ chiếu vì tin cơ quan cấp nó, không phải vì quen người cầm.

Máy bạn cài sẵn khoảng trăm **root CA**. Root không ký trực tiếp cho trang web mà ký cho **intermediate**, rồi intermediate mới ký cho trang. Trình duyệt lần ngược chuỗi đó cho tới khi gặp một root mà nó biết.

Trước khi cấp, CA bắt bạn chứng minh mình điều khiển tên miền, chẳng hạn bằng cách đặt một tệp hoặc một bản ghi DNS. **Let's Encrypt** cấp chứng chỉ miễn phí và tự động.

! Ổ khoá trên thanh địa chỉ chỉ cho biết bạn đang nói chuyện riêng với đúng tên miền đó. Nó **không** cho biết chủ của tên miền là người tốt, vì trang lừa đảo cũng xin được chứng chỉ.`],
      v: ['tabs', { title: 'Lần theo chữ ký', tabs: [
        { name: 'Đủ chuỗi', s: { ok: [1, 1, 1] }, n: 'Trang do intermediate ký, intermediate do một root có sẵn trong máy ký, nên tin được.' },
        { name: 'Thiếu intermediate', s: { ok: [1, 0, 1] }, n: 'Server quên gửi intermediate. Trình duyệt có khi tự tìm được nên **vẫn chạy**, nhưng curl và app di động thì báo lỗi. Chuyện này rất hay gặp.' },
        { name: 'Tự ký', s: { ok: [1, 0, 0] }, n: 'Chuỗi này không dẫn tới root nào nên bị báo lỗi, trừ khi bạn tự cài CA của mình vào máy.' }] }] },
    { t: 'Lab: tự làm CA và cấp chứng chỉ', s: 'Lab: CA của bạn', g: 'm', d: [`
Lab này tạo một CA, cấp chứng chỉ cho «tiembanh.example», mở server TLS bằng Python rồi nối thử hai lần, một lần có tin CA đó và một lần không.`, bash({ title: 'CA, chứng chỉ, server, client', solo: 1, run: 'tin CA: TLSv1.3\nkhông tin: CERTIFICATE_VERIFY_FAILED' })`
cd "$(mktemp -d)"
name=tiembanh.example
openssl req -x509 -newkey ed25519 -noenc -days 30 \
  -subj "/CN=CA tiem banh" -keyout ca.key -out ca.pem \
  -addext keyUsage=critical,keyCertSign 2> /dev/null
openssl req -newkey ed25519 -noenc -subj "/CN=$name" \
  -keyout web.key -out web.csr 2> /dev/null
printf "subjectAltName=DNS:$name\nauthorityKeyIdentifier=keyid" \
  > ext.txt
openssl x509 -req -in web.csr -CA ca.pem -CAkey ca.key \
  -days 30 -extfile ext.txt -out web.pem 2> /dev/null

cat > thu.py << 'HET'
import socket, ssl, threading
server = socket.create_server(("127.0.0.1", 0))
ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain("web.pem", "web.key")
def loop():
    while True:
        try: ctx.wrap_socket(server.accept()[0], True)
        except OSError: pass
threading.Thread(target=loop, daemon=True).start()

def visit(ca):
    trust = ssl.create_default_context(cafile=ca)
    s = socket.create_connection(server.getsockname())
    name = "tiembanh.example"
    try:
        return trust.wrap_socket(
            s, server_hostname=name).version()
    except ssl.SSLCertVerificationError as e:
        return e.reason
print("tin CA:", visit("ca.pem"))
print("không tin:", visit(None))
HET
python3 thu.py`, `
Tên miền nằm ở **subjectAltName**. Trình duyệt không còn nhìn ô CN nữa, nên quên SAN là lỗi ngay.

! Khi gặp lỗi chứng chỉ, bạn đừng tắt kiểm tra («verify=False», «curl -k»). Làm vậy là mở cửa cho đúng kẻ mà TLS sinh ra để chặn.`],
      v: ['ladder', { title: 'Hai lần nối thử', cols: [['Client', 'pc'], ['Server', 'server']], modes: [
        { name: 'Có tin CA', rows: [[0, 1, 'Client Hello', 'ask', 'Xin gặp tiembanh.example.'], [1, 0, 'chứng chỉ, ký bởi CA tiệm', 'ans', 'Client có «ca.pem» nên kiểm được chữ ký.'], [0, 0, 'TLSv1.3', 'safe', 'Đúng tên, đúng CA, còn hạn.']] },
        { name: 'Không tin', rows: [[0, 1, 'Client Hello', 'ask', 'Xin gặp tiembanh.example.'], [1, 0, 'chứng chỉ, ký bởi CA tiệm', 'ans', 'Client chỉ có các root của hệ điều hành.'], [0, 1, 'unknown CA', 'bad', 'Không lần ra root nào quen. Client **tự ngắt** và ném lỗi.']] }] }] },
    { t: 'TLS đang thay đổi những gì', s: 'Đang thay đổi', g: 't', d: [`
Vài năm nay TLS đổi khá nhanh. Dưới đây là bốn điều bạn nên biết, cập nhật tới cuối 2026:

- **Chứng chỉ ngày càng ngắn hạn.** Thời hạn tối đa là 200 ngày từ 15/3/2026, 100 ngày từ 15/3/2027, và 47 ngày từ 15/3/2029. Gia hạn bằng tay sẽ không kịp nên phải **tự động** (giao thức ACME, công cụ certbot, Caddy).
- **Chống máy tính lượng tử.** Cách trao đổi khoá kiểu mới ghép X25519 với **ML-KEM**. Phải đổi sớm vì kẻ xấu có thể ghi lại dữ liệu hôm nay rồi chờ ngày giải mã được. Các trình duyệt lớn và OpenSSL từ bản 3.5 đã bật sẵn.
- **SNI lộ tên trang.** Trong Client Hello, tên miền vẫn đi trần nên nhà mạng đọc được. **ECH** mã hoá phần này và đã thành chuẩn từ tháng 3/2026.
- **mTLS** là khi cả client cũng đưa chứng chỉ. Kiểu này hay dùng giữa các service trong công ty (chương 31).`, from(rfcs(9846, 'TLS 1.3', 9849, 'ECH', 8555, 'ACME', 5280, 'chứng chỉ X.509'), links('https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/', 'CA/Browser Forum: lịch rút ngắn thời hạn'))],
      v: ['tabs', { title: 'Thời hạn tối đa của chứng chỉ', tabs: [
        { name: 'Trước 3/2026', s: { d: 398 }, n: 'Với 398 ngày, mỗi năm gia hạn một lần, và nhiều nơi làm bằng tay.' },
        { name: 'Từ 3/2026', s: { d: 200 }, n: 'Với 200 ngày, bạn phải gia hạn ít nhất hai lần mỗi năm.' },
        { name: 'Từ 3/2027', s: { d: 100 }, n: 'Với 100 ngày, bạn phải gia hạn khoảng bốn lần mỗi năm.' },
        { name: 'Từ 3/2029', s: { d: 47 }, n: 'Với 47 ngày, gần như tháng nào cũng phải gia hạn, nên không ai làm bằng tay nổi.' }] }] },
    { t: 'Đọc lỗi chứng chỉ', s: 'Đọc lỗi', g: 'm', d: [`
Lỗi chứng chỉ gần như luôn thuộc một trong bốn nhóm. Trước hết, bạn xem chứng chỉ mà server thật sự đưa ra:`, bash({ title: 'Terminal', real: 'cần Internet' })`
openssl s_client -connect example.com:443 \
  -servername example.com < /dev/null 2> /dev/null \
  | openssl x509 -noout -subject -issuer -dates \
      -ext subjectAltName`, `
Rồi so lỗi gặp phải với bảng này:`, grid('Lỗi|Nguyên nhân|Sửa', [
        ['expired', 'Hết hạn, tự động gia hạn đã hỏng', 'Sửa bộ gia hạn, đặt cảnh báo trước 14 ngày'],
        ['name mismatch', 'Tên bạn gõ không có trong SAN', 'Cấp lại với đủ tên, kể cả www'],
        ['unable to get local issuer', 'Thiếu intermediate', 'Cấu hình server gửi cả chuỗi (fullchain)'],
        ['self-signed', 'Không dẫn tới root nào', 'Dùng CA thật, hoặc cài CA nội bộ'],
        ['not yet valid', 'Đồng hồ máy bạn chạy sai', 'Bật đồng bộ giờ (NTP)']])],
      v: ['decide', { title: 'Trình duyệt báo lỗi chứng chỉ', nodes: {
        start: { q: 'Có phải chỉ một máy bị, còn các máy khác vẫn vào được không?', y: 'one', n: 'all' },
        one: { q: 'Đồng hồ máy đó có đúng không?', y: 'mitm', n: 'clock' },
        all: { q: 'Có phải trình duyệt vào được, chỉ curl hoặc app bị lỗi không?', y: 'chain', n: 'date' },
        date: { q: 'Chứng chỉ còn hạn?', y: 'name', n: 'exp' },
        clock: { r: 'Chỉnh giờ', d: 'Đồng hồ sai giờ làm mọi chứng chỉ trông như hết hạn hoặc chưa tới hạn.' },
        mitm: { r: 'Có ai đứng giữa', d: 'Có thể phần mềm diệt virus, proxy công ty, hoặc trang đăng nhập Wi-Fi đang chen vào giữa. Bạn xem ai đã cấp chứng chỉ.' },
        chain: { r: 'Thiếu intermediate', d: 'Bạn cấu hình cho server gửi đủ chuỗi.' },
        exp: { r: 'Gia hạn đã hỏng', d: 'Bạn xem nhật ký của certbot hoặc Caddy.' },
        name: { r: 'Sai tên', d: 'Tên bạn gõ không nằm trong SAN, hoặc server đưa nhầm chứng chỉ của trang khác.' } } }] }],
  quiz: [
    { q: 'TLS 1.3 thêm bao nhiêu lượt đi về trước khi gửi yêu cầu?', a: ['1', '2', '3'], c: 0, w: 'Client gửi sẵn phần khoá của mình ngay trong lời chào.' },
    { q: 'Trình duyệt mở được trang, nhưng curl báo lỗi chứng chỉ. Bạn nghi điều gì?', a: ['Server thiếu intermediate', 'curl quá cũ', 'DNS sai'], c: 0, w: 'Trình duyệt biết tự tìm intermediate, còn curl thì không.' },
    { q: 'Với HTTPS, nhà mạng vẫn thường thấy gì?', a: ['Mật khẩu', 'IP và tên miền bạn ghé (nếu chưa có ECH)', 'Nội dung trang'], c: 1, w: 'Tên miền nằm trong phần SNI của Client Hello.' },
    { q: 'Vì sao phải tự động gia hạn chứng chỉ?', a: ['Vì đắt', 'Vì thời hạn tối đa đang rút dần xuống 47 ngày', 'Vì luật bắt'], c: 1, w: 'Làm bằng tay thì chắc chắn có ngày quên.' },
    { q: 'Khách nhận tin nhắn dẫn tới «tiembanh-khuyenmai.example», có HTTPS đàng hoàng. Vậy đã an toàn chưa?', a: ['An toàn, vì có chứng chỉ', 'Chưa chắc. Chứng chỉ chỉ xác nhận tên miền đó, không xác nhận đó là tiệm bánh', 'Không, vì HTTPS bị phá rồi'], c: 1, w: 'Ai mua tên miền cũng xin được chứng chỉ cho nó. Bạn phải nhìn kỹ **tên miền** chứ không phải ổ khoá.' }]
},
{
  id: 'mo-trang-web', name: 'Mở một trang web', sum: 'Ghép mọi chương trước lại, rồi đo xem trang chậm ở đâu.',
  steps: [
    { t: 'Từ lúc nhấn Enter tới lúc trang hiện ra', s: 'Sau khi nhấn Enter', g: 'c', d: [`
Bạn gõ «https://tiembanh.example» rồi nhấn Enter. Tới đây bạn đã đủ kiến thức để giải thích **từng bước** xảy ra sau đó.

Đây cũng là câu hỏi phỏng vấn kinh điển. Người trả lời tốt nói được mỗi bước **để làm gì**, và nếu bước đó hỏng thì thấy triệu chứng gì.

Khi xem hình, bạn sẽ thấy phần lớn thời gian không phải để tải dữ liệu, mà là **chờ một lượt đi về**, hết lần này tới lần khác.

<p>Muốn ôn lại: ${chap(24, 'dns-1')} DNS, ${chap(16, 'bang-dinh-tuyen-1')} định tuyến, ${chap(7, 'arp-1')} ARP, ${chap(14, 'nat-1')} NAT, ${chap(20, 'ket-noi-tcp-2')} TCP, ${chap(27, 'tls-1')} TLS, ${chap(25, 'http-1')} HTTP.</p>`],
      v: ['net', { title: 'Đi từ đầu tới cuối, RTT 40 ms', size: [96, 76], nodes: { a: [-220, 56, 'pc', 'Máy bạn'], r: [-92, -20, 'router', 'Router'], d: [36, -110, 'db', 'Resolver'], i: [58, 60, 'cloud', 'Internet'], w: [206, -26, 'server', 'Web server'] }, links: ['a-r', 'r-d', 'r-i', 'i-w'], frames: [
        { p: [['r>d', 'tên này ở đâu?', 'ask']], hot: 'd', run: ['a-r', 'r-d'], n: '**DNS**: máy hỏi ra 203.0.113.10. Nếu có sẵn trong cache thì bước này gần như bằng 0.', kv: [['Tới lúc này', '20 ms', 1]] },
        { p: [['a', 'router ở đâu?', 'plain']], hot: 'a r', n: '**Định tuyến và ARP**: đích ở mạng khác nên máy gửi cho gateway. MAC của gateway thường đã có sẵn.', kv: [['Tới lúc này', '20 ms']] },
        { p: [['r', 'đổi nguồn', 'ip']], hot: 'r', run: ['a-r', 'r-i'], n: '**NAT**: router thay địa chỉ riêng bằng địa chỉ công cộng.', kv: [['Tới lúc này', '20 ms']] },
        { p: [['i>w', 'SYN', 'ask']], hot: 'w', run: ['a-r', 'r-i', 'i-w'], n: '**TCP**: máy mở kết nối tới cổng 443, thêm 1 RTT.', kv: [['Tới lúc này', '60 ms', 1]] },
        { p: [['w>i', 'chứng chỉ', 'safe']], hot: 'w', run: ['a-r', 'r-i', 'i-w'], n: '**TLS**: hai bên kiểm tra chứng chỉ và có khoá chung, thêm 1 RTT.', kv: [['Tới lúc này', '100 ms', 1]] },
        { p: [['i>w', 'GET /', 'data']], hot: 'w', run: ['a-r', 'r-i', 'i-w'], n: '**HTTP**: máy gửi yêu cầu, server xử lý 50 ms rồi trả HTML, thêm 1 RTT.', kv: [['Tới lúc này', '190 ms', 1]] },
        { hot: 'a', tag: { a: ['trang hiện ra', 'fin'] }, n: '**Trình duyệt** đọc HTML, thấy cần CSS, ảnh, JavaScript thì tải tiếp, thường là trên cùng kết nối.', kv: [['Tới lúc này', '190 ms, rồi tới ảnh và CSS']] }] }] },
    { t: 'Đo từng bước bằng curl', s: 'Đo bằng curl', g: 'm', d: [`
Lệnh «curl» in ra được mốc thời gian của từng bước:`, bash({ title: 'Terminal', real: 'cần Internet' })`
curl -so /dev/null https://example.com -w '
dns   %{time_namelookup}
tcp   %{time_connect}
tls   %{time_appconnect}
ttfb  %{time_starttransfer}
total %{time_total}
'`, `
! Các số này **cộng dồn** từ lúc bắt đầu. Muốn biết riêng từng bước, bạn phải lấy số sau trừ số trước.`, python({ title: 'Trừ ra từng bước', solo: 1, run: 'dns      20 ms\ntcp      40 ms\ntls      42 ms\nserver  388 ms\ntải      30 ms' })`
marks = {"dns": 0.020, "tcp": 0.060, "tls": 0.102,
         "server": 0.490, "tải": 0.520}
before = 0
for name, at in marks.items():
    print(f"{name:7}{(at - before) * 1000:4.0f} ms")
    before = at`, `
Ở đây «tcp» cho biết RTT là 40 ms. Bước «server» tốn 388 ms, trừ một RTT còn khoảng 350 ms, tức là server xử lý quá lâu. Trong trường hợp này, mua mạng nhanh hơn cũng không giúp được gì.`],
      v: ['timeline', { title: 'Ba trang, ba chỗ chậm (1 nhịp là 100 ms)', unit: 'nhịp', keys: { run: 'DNS', other: 'TCP và TLS', block: 'Server nghĩ', wait: 'Tải về' }, modes: [
        { name: 'Server chậm', lanes: [{ n: 'Trang A', segs: [[0, .4, '', 'run'], [.4, .8, '', 'other'], [1.2, 5, 'server nghĩ', 'block'], [6.2, .5, '', 'wait']] }], note: 'Bạn nên xem code và cơ sở dữ liệu ở server.' },
        { name: 'Server ở xa', lanes: [{ n: 'Trang B', segs: [[0, .4, '', 'run'], [.4, 4.4, 'TCP và TLS', 'other'], [4.8, 2.2, '', 'block'], [7, .4, '', 'wait']] }], note: 'Mỗi lượt đi về tốn 220 ms, nên bạn đặt CDN gần người dùng.' },
        { name: 'Trang nặng', lanes: [{ n: 'Trang C', segs: [[0, .4, '', 'run'], [.4, .8, '', 'other'], [1.2, .8, '', 'block'], [2, 6, 'tải về', 'wait']] }], note: 'Nén ảnh, bớt JavaScript.' }] }] },
    { t: 'Làm cho trang tải nhanh hơn', s: 'Làm nhanh hơn', g: 'm', d: [`
Phải biết chậm ở đâu thì mới biết nên sửa gì, vì mỗi cách bên dưới chỉ giúp được **một** bước:`, grid('Chậm ở|Cách làm', [
        ['DNS', 'TTL hợp lý, nhà cung cấp DNS có mặt nhiều nơi'],
        ['TCP, TLS', 'Dùng lại kết nối, HTTP/3, đưa server lại gần bằng CDN'],
        ['Server nghĩ', 'Cache kết quả, sửa câu truy vấn chậm'],
        ['Tải về', 'Nén ảnh, bật nén Brotli, bớt JavaScript'],
        ['Tải thừa', 'Cache-Control và ETag để lần sau khỏi tải']]), `
Trong code, lỗi phổ biến nhất là **mở kết nối mới cho mỗi yêu cầu**, nên lần nào cũng tốn lại ba lượt đi về. Bạn nên tạo một client dùng chung và giữ nó suốt đời chương trình.`, from(links('https://curl.se/docs/manpage.html#-w', 'curl: --write-out', 'https://web.dev/articles/ttfb', 'web.dev: TTFB'))],
      v: ['sorter', { title: 'Có đáng làm không?', ask: 'Trang chậm vì server xử lý mất 800 ms. Cách này có giúp được không?', yes: 'Có', no: 'Không đáng kể', items: [
        { txt: 'Thêm chỉ mục cho câu truy vấn chậm.', yes: true, why: 'Sửa đúng chỗ.' },
        { txt: 'Nâng gói Internet từ 100 lên 500 Mbps.', yes: false, why: 'Bước tải về vốn chỉ mất vài chục ms.' },
        { txt: 'Cache trang trong 60 giây.', yes: true, why: 'Phần lớn lượt vào không còn phải đợi server xử lý nữa.' },
        { txt: 'Hạ TTL của DNS.', yes: false, why: 'Cách này còn làm chậm hơn, vì người dùng phải hỏi DNS thường xuyên hơn.' }] }] }],
  quiz: [
    { q: 'curl báo tcp 0,060 và tls 0,110. Bắt tay TLS mất bao lâu?', a: ['110 ms', '50 ms', '170 ms'], c: 1, w: 'Các số này cộng dồn nên bạn phải lấy số sau trừ số trước.' },
    { q: 'Lần đầu mở trang HTTPS qua TCP, ít nhất mấy lượt đi về trước khi có HTML (không tính DNS)?', a: ['1', '3', '6'], c: 1, w: 'Bắt tay TCP mất một lượt, TLS một lượt, còn yêu cầu và trả lời thêm một lượt.' },
    { q: 'Người dùng ở xa thấy chậm, người ở gần thấy nhanh. Nên làm gì?', a: ['Tối ưu câu truy vấn', 'Dùng CDN', 'Tăng RAM server'], c: 1, w: 'Nguyên nhân là RTT, nên phải rút ngắn khoảng cách.' },
    { q: 'Trang đầu tiên mở mất 900 ms, còn bấm sang trang thứ hai cùng web chỉ mất 250 ms. Phần lớn thời gian tiết kiệm được nhờ đâu?', a: ['Server nhớ ra bạn', 'Không phải hỏi DNS, bắt tay TCP và TLS lại, thêm tệp CSS đã có trong cache', 'Trang thứ hai luôn nhẹ hơn'], c: 1, w: 'Kết nối vẫn còn mở nên chỉ tốn một lượt đi về cho HTTP. Vì vậy lần đầu và lần sau là hai con số khác nhau, bạn cần xem cả hai.' },
    { q: 'curl cho thấy dns 5 ms, tcp 220 ms, tls 225 ms, server 260 ms. Nên cải thiện phần nào trước?', a: ['Tối ưu câu truy vấn', 'Đưa nội dung lại gần người dùng', 'Nén ảnh'], c: 1, w: '«tcp» bằng một RTT, tức 220 ms. Phần «server» đã gồm một RTT, nên server chỉ xử lý khoảng 40 ms. Vấn đề nằm ở khoảng cách.' }]
});
