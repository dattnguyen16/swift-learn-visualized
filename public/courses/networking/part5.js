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

Câu trả lời “không có tên này” cũng được nhớ, thường từ vài phút tới một giờ. Nếu bạn mở thử tên mới **trước** khi tạo bản ghi thì resolver sẽ còn báo không có thêm một lúc, dù bản ghi đã nằm đúng chỗ. Vì vậy bạn nên tạo bản ghi xong rồi mới mở thử.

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
        ['SOA', 'Thông tin chung của tên miền, có cả thời gian được nhớ câu “không có tên này”', 'ns1.example.net …'],
        ['SRV', 'Dịch vụ nằm ở máy nào, cổng nào', '10 5 5060 sip.tiembanh.example'],
        ['CAA', 'Ai được cấp chứng chỉ', '0 issue "letsencrypt.org"'],
        ['HTTPS', 'Cách kết nối: có HTTP/3 không, khoá ECH (chương 27)', '1 . alpn="h3,h2"'],
        ['PTR', 'Ngược lại: từ IP ra tên', 'tiembanh.example']]), `
! Tên nào đã có CNAME thì không được có bản ghi khác. Tên gốc như «tiembanh.example» luôn phải có NS và SOA nên không đặt CNAME cho nó được. Nhiều nhà cung cấp có loại riêng để lách, như ALIAS hoặc CNAME flattening.`],
      v: ['sorter', { title: 'Bản ghi A hay CNAME?', ask: 'Trường hợp này dùng bản ghi nào?', yes: 'A', no: 'CNAME', items: [
        { txt: '«tiembanh.example» trỏ tới «203.0.113.10»', yes: true, why: 'Bản ghi này trỏ thẳng tới địa chỉ IPv4.' },
        { txt: '«www.tiembanh.example» trỏ tới «tiembanh.example»', yes: false, why: 'Bản ghi này trỏ tới một tên khác, nên khi đổi IP bạn chỉ phải sửa một bản ghi.' },
        { txt: '«anh.tiembanh.example» trỏ tới tên của CDN', yes: false, why: 'CDN tự đổi IP ở phía sau tên đó.' }] }] },
    { t: 'Hỏi DNS bằng lệnh dig', s: 'Dùng dig', g: 'm', d: [`
Lệnh «dig» cho bạn thấy đúng những gì DNS trả lời. Trên Windows thì dùng «Resolve-DnsName».`, bash({ title: 'Terminal', log: 1 })`
$ dig example.com A
;; ->>HEADER<<- opcode: QUERY, status: NOERROR
;; ANSWER SECTION:
example.com.     271   IN   A   203.0.113.10
;; Query time: 18 msec
;; SERVER: 192.168.1.1#53(192.168.1.1)`, `
Trong kết quả này có ba thông tin đáng xem là **status**, số **271** (còn được nhớ bao nhiêu giây) và **SERVER** (resolver nào đã trả lời).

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
        ['SERVFAIL', 'Resolver không lấy được câu trả lời đáng tin', 'DNSSEC hỏng (bước 6), máy chủ authoritative chết'],
        ['Timed out', 'Không tới được resolver', 'Firewall chặn cổng 53'] ]), `
DNS thường đi bằng UDP cổng 53. Khi câu trả lời dài quá, máy phải hỏi lại bằng **TCP**, cũng ở cổng 53. Firewall nào chỉ mở UDP sẽ gây ra một lỗi rất khó đoán, đó là hầu hết tên đều chạy, riêng vài tên có nhiều bản ghi thì treo.`],
      v: ['sorter', { title: 'Lỗi do tên hay do đường?', ask: 'Vấn đề có nằm ở chính tên miền không?', yes: 'Ở tên miền', no: 'Ở nơi khác', items: [
        { txt: '«status: NXDOMAIN» ở mọi resolver.', yes: true, why: 'Tên không tồn tại, có thể do gõ sai hoặc chưa tạo bản ghi.' },
        { txt: 'Resolver của công ty báo SERVFAIL, «1.1.1.1» trả lời tốt.', yes: false, why: 'Resolver của công ty có vấn đề.' },
        { txt: 'Hỏi thẳng máy chủ authoritative ra IP mới, «1.1.1.1» ra IP cũ.', yes: false, why: 'Bản ghi đã đúng, chỉ là cache chưa hết hạn.' },
        { txt: '«connection timed out; no servers could be reached»', yes: false, why: 'Máy chưa hỏi được ai cả, nên bạn xem mạng và firewall trước.' }] }] },
    { t: 'Máy tìm tên ở đâu trước khi hỏi DNS', s: 'Tệp hosts và .local', g: 'c', d: [`
Không phải tên nào cũng do DNS trả lời. Khi bạn gõ «localhost» hay «mayin.local» thì chẳng có máy chủ DNS nào biết, vậy mà máy vẫn tìm ra. Đó là vì hệ điều hành còn xem ở vài nơi khác trước:

- **Tệp hosts**, tức «/etc/hosts» trên Linux và macOS. Tên nào đã ghi trong đó thì máy dùng luôn, không hỏi DNS nữa. Lập trình viên hay dùng nó để trỏ tạm một tên về máy thử.
- **Cache** của hệ điều hành, và trình duyệt còn có cache riêng.
- **mDNS** cho những tên có đuôi «.local». Máy hỏi cả mạng nội bộ “ai tên là mayin?”, rồi chính máy in trả lời. Apple gọi cách này là **Bonjour**, AirPlay và máy in tìm được nhau là nhờ nó.

Lệnh «dig» ở bước trước thì hỏi thẳng resolver và **không xem** tệp hosts, nên nó có thể trả lời khác với app. Lab này cho thấy điều đó:`, bash({ title: 'Lab: một tên chỉ có trong tệp hosts', solo: 1, run: '203.0.113.99    tiembanh.example\nno servers could be reached' })`
sudo ip netns add lab
sudo mkdir -p /etc/netns/lab
# tệp hosts riêng của lab, không đụng tới máy bạn
echo "203.0.113.99 tiembanh.example" \
  | sudo tee /etc/netns/lab/hosts > /dev/null

# hỏi như một app bình thường
sudo ip netns exec lab getent hosts tiembanh.example

# hỏi bằng dig, mà trong lab không có DNS nào
sudo ip netns exec lab dig +time=1 +tries=1 \
  tiembanh.example | grep -o "no servers.*"

sudo ip netns del lab
sudo rm -r /etc/netns/lab`, `
Khi «dig» và app cho hai kết quả khác nhau, bạn hỏi lại theo cách của app. Linux có «getent hosts», còn macOS có «dscacheutil -q host -a name».

! Trên iPhone, app muốn dò thiết bị trong mạng nhà theo kiểu này phải được người dùng cho phép truy cập **Mạng cục bộ**. Quên khai báo quyền đó thì app cứ báo không tìm thấy máy nào.`],
      v: ['net', { title: 'Mỗi tên được tìm ở một nơi', nodes: { a: [-206, 40, 'pc', 'Máy bạn'], h: [14, -122, 'db', 'Tệp hosts'], p: [34, 102, 'server', 'Máy in', '#dfe9dd'], r: [206, -24, 'server', 'Resolver', '#fbe3d3'] }, links: ['a-h', 'a-p', 'a-r'], modes: [
        { name: 'Có trong hosts', frames: [{ p: [['h>a', '203.0.113.99', 'ans']], run: ['a-h'], hot: 'h', n: 'Tệp hosts đã ghi tên này, nên máy dùng luôn và không hỏi ai nữa.' }] },
        { name: 'mayin.local', frames: [{ p: [['a>p', 'ai là mayin?', 'ask']], run: ['a-p'], hot: 'p', n: 'Tên có đuôi «.local» nên máy hỏi cả mạng nội bộ. Máy in thấy tên mình thì trả lời bằng địa chỉ của nó.' }] },
        { name: 'example.com', frames: [{ p: [['a>r', 'example.com?', 'ask']], run: ['a-r'], hot: 'r', n: 'Tệp hosts và cache đều không có, nên máy mới hỏi resolver.' }] },
        { name: 'Lệnh dig', frames: [{ p: [['a>r', 'hỏi thẳng', 'ask']], run: ['a-r'], cut: ['a-h'], hot: 'r', n: 'dig bỏ qua tệp hosts và cache của máy, nên nó cho biết DNS đang trả lời gì, chứ không cho biết app sẽ đi tới đâu.' }] }] }] },
    { t: 'Mã hoá và chống giả mạo DNS', s: 'DNS an toàn', g: 'k', d: [`
DNS nguyên bản đi qua UDP cổng 53, **không mã hoá và không có chữ ký**. Người cùng mạng thấy được bạn hỏi tên nào, và còn có thể trả lời giả. Mỗi chuyện được chữa bằng một công nghệ khác nhau:

- **DoH** và **DoT** bọc câu hỏi trong HTTPS hoặc TLS nên người ngoài không đọc được. Trình duyệt có khi tự dùng DoH mà không hỏi bạn. Chrome sẽ chuyển sang DoH nếu resolver bạn đang dùng có hỗ trợ, còn Firefox bật sẵn ở một số nước.
- **DNSSEC** cho chủ tên miền **ký** bản ghi. Resolver kiểm tra chữ ký để biết câu trả lời là thật.

DoH bảo vệ đoạn đường từ bạn tới resolver, còn DNSSEC bảo vệ nội dung câu trả lời, nên hai bên không thay được cho nhau.

! Nếu bạn đã bật DNSSEC rồi đổi nhà cung cấp DNS mà quên gỡ khoá cũ ở nơi đăng ký tên miền, cả tên miền sẽ biến mất với lỗi SERVFAIL.`, from(rfcs(1034, 'DNS, khái niệm', 1035, 'DNS, chi tiết', 9499, 'thuật ngữ DNS', 9460, 'bản ghi HTTPS', 2308, 'nhớ câu “không có”', 6762, 'mDNS', 8484, 'DoH', 7858, 'DoT'))],
      v: ['tabs', { title: 'Mỗi cách che được đoạn nào?', tabs: [
        { name: 'DNS thường', s: { a: 0, b: 0 }, n: 'Cả hai đoạn đều đọc được và sửa được.' },
        { name: 'DoH, DoT', s: { a: 1, b: 0 }, n: 'Đoạn từ bạn tới resolver đã được mã hoá, nhưng resolver vẫn biết bạn hỏi gì.' },
        { name: 'DNSSEC', s: { a: 0, b: 1 }, n: 'Câu trả lời có chữ ký nên resolver phát hiện được giả mạo, nhưng ai cũng đọc được.' },
        { name: 'Cả hai', s: { a: 1, b: 1 }, n: 'Bạn có cả riêng tư lẫn chống giả mạo.' }] }] }],
  quiz: [
    { q: 'Bạn mở thử «shop.tiembanh.example» rồi mới nhớ ra là chưa tạo bản ghi. Tạo xong được mười phút, máy bạn vẫn báo NXDOMAIN, còn đồng nghiệp ở mạng khác thì vào được. Vì sao?', a: ['Bản ghi vừa tạo bị sai nên chỉ chạy ở vài nơi', 'Resolver của bạn còn nhớ câu “không có”', 'Mạng của bạn chặn tên miền vừa tạo'], c: 1, w: 'Resolver của đồng nghiệp chưa hỏi tên này lần nào, nên nhận ngay bản mới. Của bạn thì phải đợi bản cũ hết hạn.' },
    { q: 'Tuần sau bạn chuyển máy chủ. Hôm nay nên làm gì với DNS?', a: ['Nâng TTL', 'Hạ TTL', 'Xoá bản ghi A'], c: 1, w: 'Nhờ vậy các bản nhớ cũ hết hạn nhanh khi bạn đổi IP.' },
    { q: '«dig» đã trả về IP mới, vậy mà app trên máy bạn vẫn tới IP cũ dù bạn đã xoá cache. Còn phải xem ở đâu?', a: ['Tệp hosts nằm trên máy bạn', 'Cache của root server', 'Bản ghi MX của tên miền'], c: 0, w: 'App đọc tệp hosts trước khi hỏi DNS, còn «dig» thì không. Rất có thể ai đó đã ghi một dòng vào đó để thử rồi quên xoá.' },
    { q: 'DoH giúp gì?', a: ['Che câu hỏi DNS khỏi người cùng mạng', 'Chứng minh câu trả lời DNS là thật', 'Giúp máy nhớ câu trả lời được lâu hơn'], c: 0, w: 'Chứng minh câu trả lời là thật thì phải nhờ DNSSEC.' },
    { q: 'Bạn vừa sửa bản ghi A. Trên máy bạn đã ra trang mới, nhưng khách vẫn thấy trang cũ. Nên làm gì?', a: ['Xoá bản ghi rồi tạo lại thêm lần nữa', 'Chờ bản nhớ cũ ở resolver hết hạn', 'Khởi động lại web server cho mau đổi'], c: 1, w: 'Resolver của khách còn nhớ địa chỉ cũ, và không ai ép nó quên được. Trong lúc chờ, bạn hỏi thẳng máy chủ authoritative để chắc là bản ghi đã đúng. Lần sau nhớ hạ TTL từ trước.' }]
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
        ['3xx', 'Hãy tới địa chỉ khác, hoặc dùng bản cũ', '301 và 308 chuyển hẳn, 302 và 307 tạm chuyển, 304 chưa thay đổi'],
        ['4xx', 'Phía gọi sai', '400 sai cú pháp, 401 chưa đăng nhập, 403 không có quyền, 404 không có, 429 gọi quá nhiều'],
        ['5xx', 'Phía server hỏng', '500 lỗi trong code, 502 backend trả lời hỏng, 503 quá tải, 504 backend quá chậm']]), `
**502** và **504** là do máy đứng trước (load balancer hay CDN, chương 34) trả về, không phải ứng dụng của bạn. Gặp 502 nghĩa là backend đã chết hoặc trả lời không hợp lệ, còn 504 nghĩa là backend không trả lời kịp. Riêng **503** thì có thể do cả hai, vì load balancer cũng báo 503 khi không còn backend nào khoẻ.

Khi chuyển hướng một yêu cầu POST, bạn nên dùng 307 hoặc 308. Với 301 và 302, trình duyệt đổi POST thành GET nên phần thân bị rơi mất.

! Đừng trả «200» kèm chữ “lỗi” trong phần thân. Công cụ theo dõi, bộ đệm và thư viện đều chỉ nhìn vào mã.`],
      v: ['sorter', { title: 'Sửa ở phía nào?', ask: 'Lỗi này phải sửa ở phía gọi hay phía server?', yes: 'Phía gọi', no: 'Phía server', items: [
        { txt: '«401 Unauthorized»', yes: true, why: 'Bạn chưa đăng nhập, hoặc token đã hết hạn. Tên gọi hơi gây nhầm, đúng ra phải là “chưa xác thực”.' },
        { txt: '«502 Bad Gateway»', yes: false, why: 'Load balancer không nhận được câu trả lời hợp lệ từ backend.' },
        { txt: '«429 Too Many Requests»', yes: true, why: 'Bạn phải gọi chậm lại, và xem header Retry-After để biết chờ bao lâu.' },
        { txt: '«504 Gateway Timeout»', yes: false, why: 'Backend quá chậm, nguyên nhân thường là cơ sở dữ liệu.' },
        { txt: '«403 Forbidden»', yes: true, why: 'Server đã biết bạn là ai, nhưng bạn không có quyền.' }] }] },
    { t: 'Cache và cookie', s: 'Cache và cookie', g: 'c', d: [`
HTTP **không nhớ** gì giữa hai lần hỏi. Có hai loại header bù cho điểm này.

**Cache** giúp khỏi phải tải lại:

- «Cache-Control: max-age=3600» cho phép dùng lại trong một giờ mà không cần hỏi.
- «ETag» là dấu vân tay của nội dung. Khi hết hạn, trình duyệt hỏi “còn giống bản này không?”, và nếu còn thì server chỉ trả **304**, không gửi lại nội dung.
- «no-cache» nghe như cấm lưu, nhưng thật ra vẫn được lưu và chỉ bắt hỏi lại trước mỗi lần dùng. Muốn cấm lưu hẳn, chẳng hạn với trang tài khoản, thì phải ghi «no-store».

~ Bạn hỏi tiệm “thực đơn có đổi không?”. Tiệm đáp “vẫn bản số 1” thì khỏi phải in tờ mới.

**Cookie** giúp server biết bạn là ai. Server gửi «Set-Cookie», và trình duyệt gửi kèm nó trong mọi lần sau. Cookie đăng nhập nên có đủ ba thuộc tính: **Secure** (chỉ đi qua HTTPS), **HttpOnly** (JavaScript không đọc được), và **SameSite** (hạn chế trang khác mượn cookie).`],
      v: ['ladder', { title: 'Tải logo của tiệm ba lần', cols: [['Trình duyệt', 'pc'], ['Tiệm', 'server']], rows: [
        [0, 1, 'GET /logo.png', 'ask', 'Lần đầu, chưa có gì.', [['Đã tải', '0 KB']]],
        [1, 0, '200, 40 KB, ETag: v1', 'ans', 'Kèm «max-age=3600» và dấu vân tay «v1».', [['Đã tải', '40 KB']]],
        [0, 0, 'lần 2: lấy từ cache', 'safe', 'Trong vòng một giờ: không gửi gì lên mạng.', [['Đã tải', '40 KB', 1]]],
        [0, 1, 'GET, If-None-Match: v1', 'ask', 'Lần ba, đã quá một giờ: hỏi xem bản v1 còn dùng được không.', [['Đã tải', '40 KB']]],
        [1, 0, '304 Not Modified', 'safe', 'Vẫn dùng được. Câu trả lời chỉ vài trăm byte.', [['Đã tải', '40 KB', 1]]]] }] },
    { t: 'Trình duyệt chặn gọi API ở tên miền khác', s: 'Lỗi CORS', g: 'v', d: [`
Trang «https://tiembanh.example» gọi một API ở «https://api.tiembanh.example». Bạn gõ bằng «curl» thì chạy, app điện thoại cũng chạy, riêng trong trình duyệt thì báo lỗi **CORS**.

Trình duyệt có một luật mà các chương trình khác không có, gọi là **same-origin**. JavaScript của một trang chỉ được đọc câu trả lời từ đúng **origin** của trang đó, tức là cùng giao thức, cùng tên và cùng cổng. Nhờ luật này mà một trang xấu bạn lỡ mở không đọc được hộp thư hay tài khoản ngân hàng bạn đang đăng nhập.

**CORS** là cách để server nới luật cho những trang mà nó tin. Server phải trả thêm header «Access-Control-Allow-Origin» ghi tên trang được phép:`, python({ title: 'Phần thêm vào API', solo: 1, run: 'https://tiembanh.example được đọc\nhttps://trangla.example bị giấu' })`
ALLOWED = {"https://tiembanh.example"}

def cors(origin):        # gắn vào mọi câu trả lời
    if origin not in ALLOWED:
        return {}
    return {"Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Headers": "content-type",
            "Vary": "Origin"}

for page in ["https://tiembanh.example",
             "https://trangla.example"]:
    print(page, "được đọc" if cors(page) else "bị giấu")`, `
Lỗi này hay làm người ta sửa sai nơi, vì mấy điều sau:

- Server **không hề chặn**. Với GET hoặc gửi form, server vẫn nhận và xử lý xong, chỉ là trình duyệt không đưa câu trả lời cho trang. Nói cách khác, CORS không thay được việc kiểm tra quyền.
- Khi gửi JSON, trình duyệt hỏi trước bằng một lượt «OPTIONS», gọi là **preflight**. Server không đồng ý ở lượt này thì yêu cầu thật không được gửi đi.
- Thêm «mode: 'no-cors'» trong JavaScript chỉ làm mất dòng báo lỗi. Trang vẫn không đọc được gì, vì câu trả lời nhận về bị để trống.

! Ghi «*» là cho mọi trang đọc, và trình duyệt không chấp nhận «*» khi yêu cầu có kèm cookie. Với API cần đăng nhập, bạn phải ghi đúng tên từng trang.`],
      v: ['ladder', { title: 'Trang web gọi API', cols: [['Trình duyệt', 'pc'], ['API', 'server']], modes: [
        { name: 'Thiếu header', rows: [
          [0, 1, 'GET /menu, Origin: tiembanh.example', 'ask', 'Trình duyệt tự ghi thêm header **Origin**, để API biết trang nào đang gọi.'],
          [1, 0, '200 OK', 'ans', 'API xử lý xong và trả lời đầy đủ. Trong nhật ký của server, mọi thứ trông bình thường.'],
          [0, 0, 'giấu câu trả lời', 'bad', 'Không thấy header cho phép, trình duyệt **không đưa** câu trả lời cho JavaScript mà báo lỗi CORS.']] },
        { name: 'Có header', rows: [
          [0, 1, 'GET /menu, Origin: tiembanh.example', 'ask', 'Yêu cầu giống hệt lúc trước.'],
          [1, 0, '200 OK, Allow-Origin: tiembanh.example', 'safe', 'API nói rõ trang này được phép đọc.'],
          [0, 0, 'đưa cho trang', 'safe', 'Hai tên khớp nhau nên JavaScript nhận được câu trả lời.']] },
        { name: 'Gửi JSON', rows: [
          [0, 1, 'OPTIONS /don', 'ask', '**Preflight**: trình duyệt hỏi trước xem trang này có được gửi POST kèm JSON không.'],
          [1, 0, '204, Allow-Origin, Allow-Headers', 'safe', 'API đồng ý. Nếu API trả 404 ở đây thì POST không bao giờ được gửi.'],
          [0, 1, 'POST /don', 'ask', 'Giờ yêu cầu thật mới đi.'],
          [1, 0, '201 Created', 'safe', 'Câu trả lời này cũng phải có header cho phép.']] }] }] },
    { t: 'HTTP/1.1, 2 và 3 khác nhau ở đâu', s: 'Ba phiên bản', g: 'k', d: [`
Method, mã trạng thái và header **giống hệt nhau** ở mọi phiên bản. Các phiên bản chỉ khác nhau ở cách chở dữ liệu:`, grid('Phiên bản|Chạy trên|Khác biệt', [
        ['1.1', 'TCP, thêm TLS nếu là HTTPS', 'Dạng chữ. Mỗi kết nối làm từng yêu cầu một, nên trình duyệt mở khoảng 6 kết nối'],
        ['2', 'TCP và TLS', 'Dạng nhị phân, nhiều yêu cầu chung một kết nối, header được nén'],
        ['3', 'QUIC trên UDP, đã có sẵn TLS', 'Như bản 2, thêm luồng độc lập và mở kết nối nhanh hơn']]), `
Bạn gần như không phải đổi code, vì web server và trình duyệt tự thoả thuận bản cao nhất mà cả hai cùng có.`],
      v: ['timeline', { title: 'Tải sáu tệp trên một kết nối', unit: 'nhịp', keys: { run: 'Yêu cầu và trả lời', wait: 'Đợi tới lượt' }, modes: [
        { name: 'HTTP/1.1', lanes: [{ n: 'Tệp 1, 4', segs: [[0, 2, '1', 'run'], [2, 4, 'đợi', 'wait'], [6, 2, '4', 'run']] }, { n: 'Tệp 2, 5', segs: [[0, 2, 'đợi', 'wait'], [2, 2, '2', 'run'], [4, 4, 'đợi', 'wait'], [8, 2, '5', 'run']] }, { n: 'Tệp 3, 6', segs: [[0, 4, 'đợi', 'wait'], [4, 2, '3', 'run'], [6, 4, 'đợi', 'wait'], [10, 2, '6', 'run']] }], note: 'Tải xong tệp này mới hỏi tệp kia. Mở 6 kết nối thì đỡ hơn, nhưng tốn 6 lần bắt tay.' },
        { name: 'HTTP/2 và 3', lanes: [{ n: 'Tệp 1, 4', segs: [[0, 3, '1 và 4', 'run']] }, { n: 'Tệp 2, 5', segs: [[0, 3, '2 và 5', 'run']] }, { n: 'Tệp 3, 6', segs: [[0, 3, '3 và 6', 'run']] }], note: 'Trình duyệt hỏi hết một lượt, rồi dữ liệu trả về đan xen nhau.' }] }] },
    { t: 'Khi server cần chủ động gửi tin', s: 'WebSocket, SSE, gRPC', g: 't', d: [`
Với HTTP, client luôn phải hỏi trước. Nếu tiệm muốn **chủ động báo** “bánh đã ra lò” thì cần cách khác:

- **SSE** là một câu trả lời HTTP không đóng lại, server cứ gửi dần từng mẩu. Nó đơn giản, nhưng tin chỉ đi một chiều từ server về.
- **WebSocket** nâng cấp kết nối HTTP thành một kênh **hai chiều**, nên hay được dùng cho chat và game.
- **gRPC** cho bạn gọi hàm ở máy khác qua HTTP/2, với dữ liệu nhị phân có kiểu rõ ràng. Các service nội bộ hay nói chuyện với nhau bằng nó.

Khi app điện thoại đang tắt thì không giữ được kênh nào cả, nên phải dùng push notification của Apple hoặc Google.`, from(rfcs(9110, 'HTTP, ý nghĩa', 9111, 'cache', 9112, 'HTTP/1.1', 9113, 'HTTP/2', 9114, 'HTTP/3', 6455, 'WebSocket'), links('https://developer.mozilla.org/en-US/docs/Web/HTTP', 'MDN: HTTP', 'https://fetch.spec.whatwg.org/#http-cors-protocol', 'Fetch: CORS'))],
      v: ['decide', { title: 'Chọn kênh nào?', nodes: {
        start: { q: 'Server có cần chủ động gửi tin không?', y: 'two', n: 'in' },
        two: { q: 'Client cũng cần gửi liên tục qua kênh đó không?', y: 'ws', n: 'sse' },
        in: { q: 'Đây có phải là gọi giữa các service của bạn, và cần kiểu dữ liệu chặt không?', y: 'grpc', n: 'http' },
        ws: { r: 'WebSocket', d: 'Chat, bảng vẽ chung và game đều dùng cách này. Khi đứt kết nối, bạn phải tự viết phần nối lại.' },
        sse: { r: 'SSE', d: 'Đủ cho thông báo, thanh tiến độ hay chữ hiện dần. Nó chạy trên HTTP thường và trình duyệt tự nối lại khi đứt.' },
        grpc: { r: 'gRPC', d: 'Bạn khai báo hàm trong tệp .proto rồi sinh code cho nhiều ngôn ngữ.' },
        http: { r: 'HTTP và JSON', d: 'Cách này đơn giản và công cụ nào cũng đọc được, nên bạn hãy bắt đầu từ đây.' } } }] }],
  quiz: [
    { q: 'API chạy tốt với «curl» và app điện thoại, nhưng trang web của bạn báo lỗi CORS. Phải sửa ở đâu?', a: ['Ở JavaScript của trang, thêm «no-cors»', 'Ở server, trả thêm header cho phép', 'Ở trình duyệt của từng người dùng'], c: 1, w: 'Chỉ trình duyệt giữ luật này nên «curl» và app không gặp. Trang nào được đọc thì phải do server nói.' },
    { q: 'Người dùng thấy 504. Nên xem gì trước?', a: ['Trình duyệt của họ có quá cũ không', 'Backend có trả lời quá chậm không', 'Tên miền có trỏ đúng địa chỉ không'], c: 1, w: 'Máy đứng trước chờ backend quá lâu nên bỏ cuộc.' },
    { q: '401 và 403 khác nhau thế nào?', a: ['401 là lỗi ở server, 403 là lỗi ở khách', '401 là chưa đăng nhập, 403 là thiếu quyền', '401 là sai đường dẫn, 403 là dùng sai method'], c: 1, w: 'Gặp 401 thì bạn đăng nhập lại, còn gặp 403 thì phải xin quyền.' },
    { q: 'Server trả 304. Nội dung lấy ở đâu?', a: ['Trong phần thân câu trả lời', 'Từ cache của trình duyệt', 'Ở địa chỉ mới mà server dẫn tới'], c: 1, w: '304 nghĩa là bản bạn đang giữ vẫn còn đúng.' },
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

Dữ liệu **ngắn** thì vẫn có thể bị đoán ra. Kẻ xấu băm thử hàng triệu mật khẩu hay dùng rồi so từng kết quả với số lấy được. Vì vậy mật khẩu phải được lưu bằng loại hàm cố tình chạy chậm như **bcrypt** hoặc **Argon2**, kèm một chuỗi ngẫu nhiên riêng cho từng người gọi là **salt**.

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
Đoạn code này dùng đi dùng lại một khoá cho mọi tin, nên gom được vài tin là đoán ra khoá. Mã hoá thật tránh chuyện đó bằng một số dùng đúng một lần cho mỗi tin, gọi là **nonce**, để khoá giống nhau mà kết quả luôn khác nhau.

! Đừng bao giờ tự nghĩ ra cách mã hoá. Bạn nên dùng thư viện đã được kiểm chứng, và dùng ở mức cao nhất có thể, như TLS. Tự gọi AES-GCM mà để trùng nonce thì kẻ nghe lén có thể lần ra dữ liệu.`] },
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
Khoá SSH của bạn, chứng chỉ của trang web và bản cập nhật của điện thoại đều dùng đúng ý tưởng này.

Khi hai bên đã có sẵn khoá chung thì không cần tới chữ ký. Họ băm tin nhắn cùng với khoá đó, gọi là **HMAC**, nhanh hơn nhiều. Cổng thanh toán hay dùng cách này để bạn biết thông báo “đã trả tiền” đúng là do họ gửi. Có điều ai kiểm tra được HMAC thì cũng tạo được nó, nên nó không làm bằng chứng với người thứ ba được như chữ ký.`, from(links('https://csrc.nist.gov/pubs/fips/180-4/upd1/final', 'NIST FIPS 180-4 (SHA-2)'), rfcs(7748, 'X25519', 8032, 'chữ ký Ed25519', 5116, 'mã hoá có xác thực', 2104, 'HMAC', 9106, 'Argon2'))],
      v: ['sorter', { title: 'Dùng khoá nào?', ask: 'Việc này dùng khoá riêng hay khoá công khai?', yes: 'Khoá riêng', no: 'Khoá công khai', items: [
        { txt: 'Tiệm ký xác nhận “tôi đúng là tiệm bánh”.', yes: true, why: 'Chỉ tiệm có khoá riêng nên chỉ tiệm ký được.' },
        { txt: 'Khách kiểm tra chữ ký của tiệm.', yes: false, why: 'Ai cũng kiểm tra được, vì ai cũng có khoá công khai.' },
        { txt: 'Bạn dán một khoá vào trang GitHub khi cài SSH.', yes: false, why: 'Đó là tệp có đuôi «.pub». Tệp còn lại không bao giờ được rời máy bạn.' }] }] }],
  quiz: [
    { q: 'Mã hoá đối xứng yếu ở điểm nào?', a: ['Chạy chậm khi dữ liệu lớn', 'Khó trao khoá một cách an toàn', 'Mỗi khoá chỉ dùng được một lần'], c: 1, w: 'Cũng vì vậy mới cần tới Diffie–Hellman.' },
    { q: 'Kẻ nghe lén thấy gì trong Diffie–Hellman?', a: ['Khoá chung mà hai bên vừa tính ra', 'Hai số công khai mà hai bên gửi nhau', 'Cả hai số bí mật mà hai bên đã chọn'], c: 1, w: 'Muốn có khoá thì phải tính ngược từ hai số đó, mà việc này quá khó.' },
    { q: 'Muốn chứng minh một tệp do bạn phát hành thì dùng gì?', a: ['Hash của tệp ghi cạnh nút tải', 'Chữ ký bằng khoá riêng', 'Khoá đối xứng gửi cho mọi người'], c: 1, w: 'Hash thì ai cũng tính được, còn chữ ký thì chỉ bạn tạo được.' },
    { q: 'Forward secrecy nghĩa là gì?', a: ['Lộ khoá server về sau không lộ dữ liệu cũ', 'Không ai có thể lấy được khoá riêng của server', 'Khoá được giữ nguyên qua mọi kết nối'], c: 0, w: 'Mỗi kết nối có một khoá riêng, dùng xong thì bỏ.' },
    { q: 'Trang tải phần mềm ghi SHA-256 ngay cạnh nút tải. Kẻ xấu chiếm được trang đó thì hash còn bảo vệ bạn không?', a: ['Còn, vì không ai làm giả được hash', 'Không, họ đổi luôn cả tệp lẫn hash', 'Còn, miễn là tệp không quá lớn'], c: 1, w: 'Hash chỉ cho biết tệp khớp với con số kia. Muốn biết con số đó là **của ai** thì cần chữ ký, vì kẻ xấu không có khoá riêng.' }]
},
{
  id: 'tls', name: 'TLS và chứng chỉ', sum: 'Chữ S trong HTTPS: đúng người, không ai đọc được, không ai sửa được.',
  steps: [
    { t: 'TLS 1.3 mở kết nối an toàn thế nào', s: 'Bắt tay TLS', g: 'c', d: [`
Khách gửi số thẻ cho tiệm qua hàng chục thiết bị lạ. Họ cần chắc ba điều: mình đang nói chuyện với **đúng tiệm**, **không ai đọc được**, và **không ai sửa được**. Thiếu một điều là hai điều kia vô nghĩa.

**TLS** ghép bốn công cụ của chương trước lại. Diffie–Hellman cho khoá chung, chữ ký xác nhận đúng người, mã hoá đối xứng vừa giấu dữ liệu vừa phát hiện chỗ bị sửa, còn hash thì tóm tắt cả màn bắt tay để chắc rằng không ai chen vào đổi. Cả màn bắt tay chỉ tốn **1 RTT**, vì client đoán trước và gửi luôn phần khoá của mình ngay trong lời chào.

Bản hiện hành là **RFC 9846** (tháng 7/2026), thay cho RFC 8446. Tên vẫn là TLS 1.3, nội dung chủ yếu được sửa cho rõ và chặt hơn, và nhiều sách còn ghi số cũ. TLS 1.0 và 1.1 thì đã bị loại bỏ.`],
      v: ['ladder', { title: 'Mở kết nối an toàn', cols: [['Khách', 'pc'], ['Tiệm', 'server']], rtt: [[0, 3, '1 RTT']], rows: [
        [0, 1, 'Client Hello + phần khoá', 'ask', 'Tôi biết các thuật toán này, muốn gặp «tiembanh.example», và đây là nửa Diffie–Hellman của tôi.', [['Người ngoài thấy', 'gần hết', 1]]],
        [1, 0, 'Server Hello + phần khoá', 'ans', 'Chọn thuật toán, gửi nửa còn lại. Từ đây hai bên có **khoá chung**.', [['Người ngoài thấy', 'hai nửa khoá']]],
        [1, 0, 'chứng chỉ + chữ ký', 'safe', 'Đã mã hoá. Tiệm đưa chứng chỉ, và ký lên toàn bộ cuộc trò chuyện để chứng minh mình giữ khoá riêng.', [['Người ngoài thấy', 'dữ liệu đã mã hoá', 1]]],
        [0, 0, 'kiểm tra chứng chỉ', 'safe', 'Khách xem có đúng tên không, còn hạn không, và do ai cấp. Sai một điều là dừng ngay.', [['Người ngoài thấy', 'dữ liệu đã mã hoá']]],
        [0, 1, 'Finished + GET /', 'data', 'Yêu cầu đầu tiên đi ngay cùng lời kết thúc bắt tay.', [['Người ngoài thấy', 'dữ liệu đã mã hoá']]]] }] },
    { t: 'Vì sao trình duyệt tin một chứng chỉ', s: 'Chuỗi tin cậy', g: 'c', d: [`
**Chứng chỉ** là một tờ giấy ghi “khoá công khai này thuộc về «tiembanh.example»”, có chữ ký của một tổ chức gọi là **CA**.

~ Bạn tin một cuốn hộ chiếu vì tin cơ quan cấp nó, không phải vì quen người cầm.

Máy bạn cài sẵn hơn một trăm **root CA**. Root không ký trực tiếp cho trang web mà ký cho **intermediate**, rồi intermediate mới ký cho trang. Trình duyệt lần ngược chuỗi đó cho tới khi gặp một root mà nó biết.

Trước khi cấp, CA bắt bạn chứng minh mình điều khiển tên miền, chẳng hạn bằng cách đặt một tệp hoặc một bản ghi DNS. **Let's Encrypt** cấp chứng chỉ tự động mà không lấy tiền. Muốn được trình duyệt tin, chứng chỉ còn phải được ghi vào một sổ công khai gọi là **Certificate Transparency**. Nhờ sổ này mà chủ tên miền phát hiện được khi có ai xin chứng chỉ trùng tên mình.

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
Tên miền nằm ở **subjectAltName** (SAN). Trình duyệt không còn nhìn ô CN nữa, nên quên SAN là lỗi ngay.

! Khi gặp lỗi chứng chỉ, bạn đừng tắt kiểm tra («verify=False», «curl -k»). Làm vậy là mở cửa cho đúng kẻ mà TLS sinh ra để chặn.`],
      v: ['ladder', { title: 'Hai lần nối thử', cols: [['Client', 'pc'], ['Server', 'server']], modes: [
        { name: 'Có tin CA', rows: [[0, 1, 'Client Hello', 'ask', 'Xin gặp tiembanh.example.'], [1, 0, 'chứng chỉ, ký bởi CA tiệm', 'ans', 'Client có «ca.pem» nên kiểm được chữ ký.'], [0, 0, 'TLSv1.3', 'safe', 'Đúng tên, đúng CA, còn hạn.']] },
        { name: 'Không tin', rows: [[0, 1, 'Client Hello', 'ask', 'Xin gặp tiembanh.example.'], [1, 0, 'chứng chỉ, ký bởi CA tiệm', 'ans', 'Client chỉ có các root của hệ điều hành.'], [0, 1, 'unknown CA', 'bad', 'Không lần ra root nào quen. Client **tự ngắt** và ném lỗi.']] }] }] },
    { t: 'TLS đang thay đổi những gì', s: 'Đang thay đổi', g: 't', d: [`
Vài năm nay TLS đổi khá nhanh. Dưới đây là bốn điều bạn nên biết, cập nhật tới cuối 2026:

- **Chứng chỉ ngày càng ngắn hạn.** Thời hạn tối đa là 200 ngày từ 15/3/2026, 100 ngày từ 15/3/2027, và 47 ngày từ 15/3/2029. Người ta rút ngắn vì khi khoá bị lộ, việc thu hồi chứng chỉ thường không tới kịp mọi máy, nên cách chắc nhất là để nó mau hết hạn. Gia hạn bằng tay sẽ không kịp nữa nên phải **tự động** (giao thức ACME, công cụ certbot, Caddy).
- **Chống máy tính lượng tử.** Cách trao đổi khoá kiểu mới ghép X25519 với **ML-KEM**. Phải đổi sớm vì kẻ xấu có thể ghi lại dữ liệu hôm nay rồi chờ ngày giải mã được. Các trình duyệt lớn và OpenSSL từ bản 3.5 đã bật sẵn.
- **SNI lộ tên trang.** Trong Client Hello, tên miền vẫn đi trần nên nhà mạng đọc được. **ECH** mã hoá phần này và đã thành chuẩn từ tháng 3/2026.
- **mTLS** là khi cả client cũng đưa chứng chỉ. Kiểu này hay dùng giữa các service trong công ty (chương 32).`, from(rfcs(9846, 'TLS 1.3', 9849, 'ECH', 8555, 'ACME', 5280, 'chứng chỉ X.509'), links('https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/', 'CA/Browser Forum: lịch rút ngắn thời hạn'))],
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
        ['not yet valid', 'Đồng hồ máy bạn chạy sai', 'Bật đồng bộ giờ (NTP, chương 29)']])],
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
    { q: 'Trình duyệt mở được trang, nhưng curl báo lỗi chứng chỉ. Bạn nghi điều gì?', a: ['Server quên gửi intermediate', 'Bản curl này không hỗ trợ HTTPS', 'DNS trả về sai địa chỉ'], c: 0, w: 'Trình duyệt biết tự tìm intermediate, còn curl thì không.' },
    { q: 'Với HTTPS, nhà mạng vẫn thường thấy gì?', a: ['Mật khẩu bạn gõ vào trang', 'Tên miền và IP bạn ghé', 'Nội dung trang bạn đang xem'], c: 1, w: 'Tên miền nằm trong phần SNI của Client Hello, trừ khi trang đã dùng ECH.' },
    { q: 'Vì sao phải tự động gia hạn chứng chỉ?', a: ['Vì chứng chỉ gia hạn bằng tay rất đắt', 'Vì thời hạn của nó ngày càng ngắn', 'Vì pháp luật bắt buộc phải tự động'], c: 1, w: 'Tới năm 2029, thời hạn tối đa chỉ còn 47 ngày. Làm bằng tay thì chắc chắn có ngày quên.' },
    { q: 'Khách nhận tin nhắn dẫn tới «tiembanh-khuyenmai.example», có HTTPS đàng hoàng. Vậy đã an toàn chưa?', a: ['An toàn, vì trang đã có chứng chỉ', 'Chưa chắc, ai cũng mua được tên đó', 'Không, vì HTTPS đã bị phá từ lâu rồi'], c: 1, w: 'Chứng chỉ chỉ xác nhận đúng tên miền, không xác nhận đó là tiệm bánh. Bạn phải nhìn kỹ **tên miền** chứ không phải ổ khoá.' }]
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
        { p: [['r>d', 'tên này ở đâu?', 'ask']], hot: 'd', run: ['a-r', 'r-d'], n: '**DNS**: máy hỏi ra 203.0.113.10. Nếu đã nhớ sẵn thì bước này gần như bằng 0.', kv: [['Tới lúc này', '20 ms', 1]] },
        { p: [['a', 'router ở đâu?', 'plain']], hot: 'a r', n: '**Định tuyến và ARP**: đích ở mạng khác nên máy gửi cho gateway. MAC của gateway thường đã có sẵn.', kv: [['Tới lúc này', '20 ms']] },
        { p: [['r', 'đổi nguồn', 'ip']], hot: 'r', run: ['a-r', 'r-i'], n: '**NAT**: router thay địa chỉ riêng bằng địa chỉ công cộng.', kv: [['Tới lúc này', '20 ms']] },
        { p: [['i>w', 'SYN', 'ask']], hot: 'w', run: ['a-r', 'r-i', 'i-w'], n: '**TCP**: máy mở kết nối tới cổng 443, thêm 1 RTT.', kv: [['Tới lúc này', '60 ms', 1]] },
        { p: [['w>i', 'chứng chỉ', 'safe']], hot: 'w', run: ['a-r', 'r-i', 'i-w'], n: '**TLS**: máy bạn kiểm tra chứng chỉ của server, hai bên có khoá chung, thêm 1 RTT.', kv: [['Tới lúc này', '100 ms', 1]] },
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
      v: ['timeline', { title: 'Ba trang chậm ở ba bước (1 nhịp là 100 ms)', unit: 'nhịp', keys: { run: 'DNS', other: 'TCP và TLS', block: 'Server xử lý', wait: 'Tải về' }, modes: [
        { name: 'Server chậm', lanes: [{ n: 'Trang A', segs: [[0, .4, '', 'run'], [.4, .8, '', 'other'], [1.2, 5, 'server xử lý', 'block'], [6.2, .5, '', 'wait']] }], note: 'Bạn nên xem code và cơ sở dữ liệu ở server.' },
        { name: 'Server ở xa', lanes: [{ n: 'Trang B', segs: [[0, .4, '', 'run'], [.4, 4.4, 'TCP và TLS', 'other'], [4.8, 2.2, '', 'block'], [7, .4, '', 'wait']] }], note: 'Mỗi lượt đi về tốn 220 ms, nên bạn đặt CDN gần người dùng.' },
        { name: 'Trang nặng', lanes: [{ n: 'Trang C', segs: [[0, .4, '', 'run'], [.4, .8, '', 'other'], [1.2, .8, '', 'block'], [2, 6, 'tải về', 'wait']] }], note: 'Bạn nên nén ảnh và bớt JavaScript.' }] }] },
    { t: 'Làm cho trang tải nhanh hơn', s: 'Làm nhanh hơn', g: 'm', d: [`
Phải biết chậm ở đâu thì mới biết nên sửa gì, vì mỗi cách bên dưới chỉ giúp được **một** bước:`, grid('Chậm ở|Cách làm', [
        ['DNS', 'TTL hợp lý, nhà cung cấp DNS có mặt nhiều nơi'],
        ['TCP, TLS', 'Dùng lại kết nối, HTTP/3, đưa server lại gần bằng CDN'],
        ['Server xử lý', 'Cache kết quả, sửa câu truy vấn chậm'],
        ['Tải về', 'Nén ảnh, bật nén Brotli, bớt JavaScript'],
        ['Tải thừa', 'Cache-Control và ETag để lần sau khỏi tải']]), `
Trong code, lỗi phổ biến nhất là **mở kết nối mới cho mỗi yêu cầu**, nên lần nào cũng tốn lại ba lượt đi về. Bạn nên tạo một client dùng chung và giữ nó suốt đời chương trình.`, from(links('https://curl.se/docs/manpage.html#-w', 'curl: --write-out', 'https://web.dev/articles/ttfb', 'web.dev: TTFB'))],
      v: ['sorter', { title: 'Có đáng làm không?', ask: 'Trang chậm vì server xử lý mất 800 ms. Cách này có giúp được không?', yes: 'Có', no: 'Không đáng kể', items: [
        { txt: 'Thêm chỉ mục cho câu truy vấn chậm.', yes: true, why: 'Truy vấn nhanh lên thì server trả lời sớm hơn, đúng bước đang chậm.' },
        { txt: 'Nâng gói Internet từ 100 lên 500 Mbps.', yes: false, why: 'Bước tải về vốn chỉ mất vài chục ms.' },
        { txt: 'Cache trang trong 60 giây.', yes: true, why: 'Phần lớn lượt vào không còn phải đợi server xử lý nữa.' },
        { txt: 'Hạ TTL của DNS.', yes: false, why: 'Cách này còn làm chậm hơn, vì người dùng phải hỏi DNS thường xuyên hơn.' }] }] }],
  quiz: [
    { q: 'curl báo tcp 0,060 và tls 0,110. Bắt tay TLS mất bao lâu?', a: ['110 ms', '50 ms', '170 ms'], c: 1, w: 'Các số này cộng dồn nên bạn phải lấy số sau trừ số trước.' },
    { q: 'Lần đầu mở trang HTTPS qua TCP, ít nhất mấy lượt đi về trước khi có HTML (không tính DNS)?', a: ['1', '3', '6'], c: 1, w: 'Bắt tay TCP mất một lượt, TLS một lượt, còn yêu cầu và trả lời thêm một lượt.' },
    { q: 'Người dùng ở xa thấy chậm, người ở gần thấy nhanh. Nên làm gì?', a: ['Tối ưu câu truy vấn', 'Dùng CDN', 'Tăng RAM server'], c: 1, w: 'Nguyên nhân là RTT, nên phải rút ngắn khoảng cách.' },
    { q: 'Trang đầu tiên mở mất 900 ms, còn bấm sang trang thứ hai cùng web chỉ mất 250 ms. Phần lớn thời gian tiết kiệm được nhờ đâu?', a: ['Server đã nhớ ra bạn nên trả lời sớm', 'Khỏi phải hỏi DNS và bắt tay lại', 'Trang thứ hai lúc nào cũng nhẹ hơn'], c: 1, w: 'Kết nối vẫn còn mở nên chỉ tốn một lượt đi về cho HTTP, còn tệp CSS thì đã có trong cache. Vì vậy lần đầu và lần sau là hai con số khác nhau, bạn cần xem cả hai.' },
    { q: 'Sau khi trừ ra từng đoạn, bạn có dns 5 ms, tcp 220 ms, tls 225 ms và server 260 ms. Nên cải thiện phần nào trước?', a: ['Sửa câu truy vấn cho nhanh hơn', 'Đưa nội dung lại gần người dùng', 'Nén ảnh để trang tải về nhẹ hơn'], c: 1, w: '«tcp» bằng một RTT, tức 220 ms. Phần «server» đã gồm một RTT, nên server chỉ xử lý khoảng 40 ms. Vấn đề nằm ở khoảng cách.' }]
},
{
  id: 'giao-thuc-khac', name: 'Email, SSH và gọi video', sum: 'Gửi thư, vào máy ở xa, gọi video và xem phim.',
  steps: [
    { t: 'Một email đi qua những server nào', s: 'Đường đi của email', g: 'c', d: [`
Khi mở trang web, máy bạn và server phải cùng đang chạy. Email thì khác, vì người nhận có thể đang tắt máy, hoặc vài ngày sau mới mở ra xem. Vậy nên thư không đi thẳng từ máy này sang máy kia mà được **chuyển tay** qua các server, và server nào cũng giữ thư cho tới khi chuyển xong.

~ Giống như gửi bưu điện. Bạn chỉ cần đưa thư tới bưu cục gần nhà, còn đoạn đường sau đó đã có người khác lo.

Việc gửi và việc đọc dùng hai giao thức khác nhau:`, grid('Giao thức|Dùng để|Cổng', [
        ['SMTP', 'Đưa thư cho server của bạn, phải đăng nhập', '587 hoặc 465'],
        ['SMTP', 'Chuyển thư từ server này sang server kia', '25'],
        ['IMAP', 'Đọc thư. Thư vẫn nằm trên server nên điện thoại và laptop thấy như nhau', '993'],
        ['POP3', 'Tải thư về máy, giờ ít người dùng', '995']]), `
Server gửi biết phải chuyển thư cho máy nào nhờ bản ghi **MX** của tên miền người nhận. Nếu máy đó đang tắt, thư nằm trong hàng đợi và được gửi lại nhiều lần, có khi mấy ngày sau mới báo là không gửi được.

! Nhiều nhà cung cấp cloud chặn cổng 25 ở chiều đi để chống thư rác. Vì vậy app của bạn thường không tự gửi tới server của người nhận, mà nhờ một dịch vụ gửi email qua cổng 587 hoặc qua API của họ.`],
      v: ['net', { title: 'Lan gửi thư cho tiệm', nodes: { a: [-222, 66, 'phone', 'Lan'], s: [-84, -16, 'server', 'Server của Lan'], d: [54, -126, 'db', 'DNS'], m: [72, 64, 'server', 'Server của tiệm', '#dfe9dd'], t: [216, -18, 'pc', 'Tiệm'] }, links: ['a-s', 's-d', 's-m', 'm-t'], frames: [
        { p: [['a>s', 'thư', 'data']], run: ['a-s'], hot: 's', n: 'App của Lan đăng nhập rồi đưa thư cho server của nhà cung cấp bằng **SMTP**. Xong việc này là Lan tắt máy được.' },
        { p: [['s>d', 'MX ở đâu?', 'ask']], run: ['s-d'], hot: 'd', n: 'Server của Lan hỏi DNS xem máy nào nhận thư cho «tiembanh.example».', kv: [['MX', 'mail.tiembanh.example', 1]] },
        { p: [['s>m', 'thư, cổng 25', 'data']], run: ['s-m'], hot: 'm', n: 'Hai server nói chuyện thẳng với nhau, cũng bằng **SMTP**. Nếu máy của tiệm đang tắt thì server của Lan giữ thư lại và thử lần khác.', kv: [['MX', 'mail.tiembanh.example']] },
        { p: [['t>m', 'có thư mới không?', 'ask']], run: ['m-t'], hot: 't', n: 'Sáng hôm sau tiệm mở app thư, và app đọc hộp thư bằng **IMAP**. Thư vẫn nằm trên server, nên mở bằng điện thoại cũng thấy.' }] }] },
    { t: 'Nhận ra email giả mạo bằng SPF, DKIM và DMARC', s: 'SPF, DKIM, DMARC', g: 'c', d: [`
SMTP ra đời từ hồi mọi người trên mạng còn tin nhau, nên nó không kiểm tra người gửi. Dòng «From» trong thư là chữ do người gửi **tự gõ**. Server tí hon dưới đây nhận mọi lá thư, và in ra hai dòng ghi người gửi:`, python({ title: 'Mạo danh dễ tới mức nào', run: 'mail from:<ke-xau@example.net>\nFrom: chu-tiem@tiembanh.example' })`
import smtplib

def mail_server(conn):
    f = conn.makefile("rw", newline="\r\n")
    def say(text):
        print(text, file=f, flush=True)
    say("220 tiembanh.example")
    letter = False       # có đang nhận nội dung thư không
    for line in map(str.strip, f):
        if line.lower().startswith(("mail", "from")):
            print(line)
        if line == "data":
            letter = True
            say("354 viet di")
        elif not letter or line == ".":
            letter = False
            say("250 ok")

s = smtplib.SMTP(*open_shop(mail_server))
s.sendmail("ke-xau@example.net", "lan@tiembanh.example",
           "From: chu-tiem@tiembanh.example\n"
           "\nChuyen tien gap nhe.")`, `
Mỗi lá thư ghi người gửi ở **hai nơi**. Dòng đầu nằm trên phong bì, chỉ các server thấy với nhau. Dòng thứ hai mới hiện trong app thư, và kẻ xấu chỉ cần nói dối ở dòng này.

Chủ tên miền chống lại bằng ba bản ghi TXT trong DNS:`, grid('Bản ghi|Nói điều gì|Ví dụ', [
        ['SPF', 'Những máy nào được gửi thư cho tên miền này', 'v=spf1 ip4:203.0.113.25 -all'],
        ['DKIM', 'Khoá công khai để kiểm tra chữ ký mà server gửi đính vào thư', 'v=DKIM1; p=MCow…'],
        ['DMARC', 'Tên ở dòng From có phải khớp với tên đã qua SPF hoặc DKIM không, và làm gì với thư không khớp', 'v=DMARC1; p=reject']]), `
App của bạn gửi email xác nhận mà khách toàn thấy trong thư rác thì hãy xem ba bản ghi này trước. Gmail đòi mọi người gửi phải có SPF hoặc DKIM, còn ai gửi từ khoảng 5.000 thư một ngày thì phải có đủ cả ba.

! DMARC chỉ chặn được người mạo danh **đúng** tên miền của bạn. Kẻ xấu vẫn có thể mua một tên na ná như «tiembanh-vn.example», rồi tạo đủ ba bản ghi cho nó.`],
      v: ['tabs', { title: 'Ba lần kiểm tra', tabs: [
        { name: 'Thư thật', s: { r: ['qua', 'qua', 'nhận'] }, n: 'Thư đi từ đúng máy đã khai, có chữ ký của tên miền tiệm, và cả hai đều khớp với dòng From.' },
        { name: 'Kẻ xấu mạo danh', s: { r: ['qua', '', 'chặn'] }, n: 'SPF vẫn qua, vì trên phong bì kẻ xấu ghi tên miền **của chính hắn**. Nhưng tên đó không khớp với dòng From, nên DMARC chặn lại.' },
        { name: 'Thư được chuyển tiếp', s: { r: ['hỏng', 'qua', 'nhận'] }, n: 'Máy chuyển tiếp không có trong danh sách của tiệm nên SPF hỏng. Chữ ký DKIM thì còn nguyên, nên thư vẫn được nhận. Đó là lý do nên có cả hai.' }] }] },
    { t: 'Đăng nhập máy ở xa bằng khoá SSH', s: 'Đăng nhập SSH', g: 'm', d: [`
Server của tiệm nằm trong trung tâm dữ liệu, không có màn hình hay bàn phím. **SSH** mở cho bạn một cửa sổ dòng lệnh trên máy đó, qua một kết nối đã mã hoá ở cổng 22.

Thay vì dùng mật khẩu, bạn nên dùng một **cặp khoá** như ở chương 26. Khoá riêng ở lại máy bạn, còn khoá công khai được chép sang server, vào tệp «~/.ssh/authorized_keys». Trong các lệnh dưới đây, «an» là tên đăng nhập trên server và «203.0.113.10» là địa chỉ của nó, bạn thay bằng của mình:`, bash({ title: 'Terminal', skip: 'cần một server có SSH' })`
# tạo cặp khoá, chỉ làm một lần
ssh-keygen -t ed25519

# chép khoá công khai sang server
ssh-copy-id an@203.0.113.10

# từ giờ vào không cần mật khẩu nữa
ssh an@203.0.113.10`, `
Ở lần đầu tiên, SSH hiện dấu vân tay của server và hỏi bạn có tin không. SSH không có CA đứng ra xác nhận như HTTPS, nên nó ghi khoá của server vào tệp «known_hosts» để những lần sau so lại. Một ngày nào đó bạn có thể gặp thông báo này:`, bash({ title: 'Khoá của server đã khác', log: 1 })`
WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Host key verification failed.`, `
Thường thì chỉ là máy đó vừa được cài lại, nhưng cũng có thể có người đang đứng giữa. Bạn nên hỏi người quản lý máy trước, đừng vội xoá dòng cũ để vào cho bằng được.

! Cổng 22 mở ra Internet sẽ bị dò mật khẩu suốt ngày. Khi đã có khoá thì bạn nên tắt hẳn cách đăng nhập bằng mật khẩu, và chỉ cho vào từ những địa chỉ quen.`],
      v: ['ladder', { title: 'Một lần đăng nhập', cols: [['Máy bạn', 'pc'], ['Server', 'server']], rows: [
        [0, 1, 'kết nối cổng 22', 'ask', 'Hai bên chào nhau rồi tạo khoá chung bằng Diffie–Hellman, giống như TLS.'],
        [1, 0, 'khoá của server, kèm chữ ký', 'ans', 'Server chứng minh nó giữ khoá riêng của máy này.'],
        [0, 0, 'so với known_hosts', 'safe', 'Máy bạn so với khoá đã ghi từ lần trước. Nếu khác thì nó dừng và báo động.'],
        [0, 1, 'tôi là an, kèm chữ ký', 'data', 'Đến lượt bạn chứng minh. Máy bạn ký bằng khoá riêng, còn khoá riêng thì **không rời** khỏi máy.'],
        [1, 1, 'so với authorized_keys', 'safe', 'Server kiểm tra chữ ký bằng khoá công khai mà bạn đã chép sang.'],
        [1, 0, 'mời vào', 'safe', 'Từ đây, mọi phím bạn gõ và mọi dòng hiện ra đều đi trong kết nối đã mã hoá này.']] }] },
    { t: 'Vào database nội bộ qua đường hầm SSH', s: 'Đường hầm SSH', g: 'm', d: [`
Database của tiệm chỉ nhận kết nối từ mạng nội bộ, và để như vậy là đúng. Nhưng hôm nay bạn cần xem dữ liệu ngay từ laptop ở nhà. Mở luôn cổng database ra Internet thì nhanh, mà cũng là cách mất dữ liệu nhanh nhất.

SSH có thể **chở hộ** một kết nối khác bên trong nó. Bạn chỉ cần vào được một máy nằm trong mạng đó:`, bash({ title: 'Terminal', skip: 'cần một server có SSH' })`
ssh -N -L 5433:10.0.2.5:5432 an@203.0.113.10

# mở cửa sổ khác, coi như database ở ngay máy mình
psql -h localhost -p 5433`, `
Bạn đọc phần «-L» từ trái sang phải. Cổng **5433** là cổng mở ra trên laptop, còn **10.0.2.5:5432** là nơi mà máy ở xa sẽ gọi tới giúp bạn. Laptop không cần biết đường tới 10.0.2.5, vì nó không phải là máy gọi.

Cách này tiện khi một người cần một cổng trong chốc lát. Khi cả nhóm cần vào cả mạng thì nên dùng VPN ở chương 32.

! Chữ «localhost» nằm trong «-L» là nói về **máy ở xa**. «-L 5433:localhost:5432» có nghĩa là database chạy ngay trên server mà bạn SSH vào, chứ không phải trên laptop.`],
      v: ['net', { title: 'Laptop đọc database', size: [104, 80], walls: [[118, 46, 292, 176, 'Mạng nội bộ', C.sage]], nodes: { a: [-226, -104, 'pc', 'Laptop'], w: [-92, -46, 'wall', 'Firewall'], b: [52, 8, 'server', '203.0.113.10'], d: [190, 68, 'db', '10.0.2.5'] }, links: ['a-w', 'w-b', 'b-d'], modes: [
        { name: 'Gọi thẳng', frames: [{ p: [['a>w', '', 'bad']], cut: ['w-b'], hot: 'w', tag: { w: ['chặn cổng 5432', 'bad'] }, n: 'Địa chỉ 10.0.2.5 chỉ có nghĩa trong mạng nội bộ, và firewall cũng không mở cổng 5432 ra ngoài.' }] },
        { name: 'Qua đường hầm', frames: [
          { p: [['w>b', 'SSH, cổng 22', 'safe']], run: ['a-w', 'w-b'], hot: 'b', n: 'Laptop gửi câu truy vấn vào cổng 5433 của chính nó. SSH bọc lại và chở tới server bằng kết nối ở cổng 22.' },
          { p: [['b>d', 'cổng 5432', 'data']], run: ['a-w', 'w-b', 'b-d'], hot: 'd', n: 'Server mở gói ra rồi gọi database hộ bạn. Đối với database thì đây là một máy trong mạng nội bộ đang hỏi.' }] }] }] },
    { t: 'Giữ cho mọi máy cùng một giờ bằng NTP', s: 'Đồng bộ giờ NTP', g: 'c', d: [`
Đồng hồ trong mỗi máy chạy nhanh chậm khác nhau, để lâu thì lệch cả phút. Lúc đó chứng chỉ còn hạn vẫn bị báo lỗi, mã đăng nhập hết hạn sớm, còn nhật ký của hai server ghép lại thì câu trả lời có trước câu hỏi.

**NTP** hỏi giờ một máy chủ qua UDP cổng 123. Cái khó là câu trả lời mất một lúc mới về tới nơi, nên khi về thì giờ trong đó đã cũ. NTP giải quyết bằng cách ghi **bốn mốc giờ**, hai mốc ở máy bạn và hai mốc ở máy chủ:`, python({ title: 'Tách độ lệch khỏi độ trễ', solo: 1, run: 'mạng mất 40 ms\nđồng hồ chậm 5.0 giây' })`
t1 = 100.000      # máy bạn gửi câu hỏi
t2 = 105.020      # máy chủ nhận được
t3 = 105.021      # máy chủ trả lời
t4 = 100.041      # máy bạn nhận câu trả lời

rtt = (t4 - t1) - (t3 - t2)
slow = ((t2 - t1) + (t3 - t4)) / 2
print(f"mạng mất {rtt * 1000:.0f} ms")
print(f"đồng hồ chậm {slow:.1f} giây")`, `
Phép tính này coi như lượt đi và lượt về lâu bằng nhau. Thực tế hai lượt có lệch chút ít, nên qua Internet thì giờ thường đúng tới vài mili giây.

Điện thoại, laptop và máy ảo trên cloud đều tự làm việc này, bạn chỉ cần đừng tắt nó đi. Khi lệch ít, máy cho đồng hồ chạy nhanh hoặc chậm hơn một chút cho tới lúc khớp, chứ không nhảy ngay sang giờ mới.

! Giờ của máy có thể bị chỉnh bất cứ lúc nào, nên đừng dùng nó để đo một việc mất bao lâu. Bạn hãy dùng loại đồng hồ chỉ chạy tới, như «time.monotonic()» trong Python hoặc «ContinuousClock» trong Swift.`],
      v: ['ladder', { title: 'Hỏi giờ một lần', cols: [['Máy bạn', 'pc'], ['Máy chủ giờ', 'server']], rows: [
        [0, 1, 'mấy giờ rồi?', 'ask', 'Máy bạn ghi giờ gửi theo đồng hồ của mình, dù đồng hồ này đang sai.', [['t1', '100,000', 1]]],
        [1, 0, '105,020 và 105,021', 'ans', 'Máy chủ ghi giờ lúc nhận và lúc trả lời, rồi gửi cả hai về.', [['t1', '100,000'], ['t2', '105,020', 1], ['t3', '105,021', 1]]],
        [0, 0, 'tính độ lệch', 'safe', 'Máy bạn ghi giờ lúc nhận. Đủ bốn mốc thì tách được phần do mạng và phần do đồng hồ chạy sai.', [['t4', '100,041'], ['Mạng', '40 ms'], ['Đồng hồ', 'chậm 5 giây', 1]]]] }] },
    { t: 'Gọi video khi cả hai đều ở sau NAT', s: 'Gọi video qua NAT', g: 'v', d: [`
Lan gọi video cho Minh. Hình nên đi thẳng giữa hai máy cho đỡ trễ, nhưng cả hai đều đang dùng địa chỉ riêng ở sau NAT. Khi có gói từ ngoài tới mà trong bảng chưa có dòng nào khớp thì NAT bỏ gói đó, nên không ai gọi vào nhà ai trước được.

App gọi video vượt qua chuyện này bằng ba việc:

- **Hỏi địa chỉ của mình.** Mỗi máy gửi một gói tới một server ngoài Internet, và server trả lời “tôi thấy bạn ở 203.0.113.5, cổng 4000”. Cách hỏi này có tên là **STUN**.
- **Trao địa chỉ cho nhau** qua server của app, nơi cả hai đang kết nối sẵn.
- **Cùng gửi cho nhau.** Gói đầu tiên của Lan có thể bị NAT của Minh bỏ, nhưng nó đã kịp tạo một dòng trong NAT **của Lan**. Nhờ dòng đó mà gói của Minh vào được. Người ta gọi mẹo này là **đục lỗ NAT**.

Gặp loại NAT khó hơn, cứ mỗi đích lại đổi sang một cổng khác, thì địa chỉ vừa hỏi được không dùng cho người kia được. Khi đó hình phải đi vòng qua một server chuyển tiếp gọi là **TURN**. Cách này gần như lúc nào cũng chạy, nhưng trễ hơn và tốn băng thông của bạn.

**WebRTC** gộp sẵn mọi việc trên. Nó thử hết các đường, chọn đường tốt nhất, rồi mã hoá luôn cả hình lẫn tiếng. Khi gọi nhóm đông người thì mỗi máy gửi lên một server để server chia lại cho cả nhóm, vì gửi riêng cho từng người thì đường lên của điện thoại không kham nổi.

! App gọi video mà quên dựng TURN thì thử ở văn phòng vẫn chạy tốt, nhưng ngoài thực tế sẽ có một số người không bao giờ gọi được.`],
      v: ['net', { title: 'Tìm đường cho cuộc gọi', nodes: { a: [-226, 102, 'phone', 'Lan'], n: [-98, 30, 'router', 'NAT của Lan'], s: [0, -124, 'server', 'STUN, TURN', '#fbe3d3', 1], m: [98, 30, 'router', 'NAT của Minh'], b: [226, 102, 'phone', 'Minh'] }, links: ['a-n', 'n-m', 'm-b', 'n-s', 'm-s'], modes: [
        { name: 'Đục lỗ NAT', frames: [
          { p: [['n>s', 'tôi ở đâu?', 'ask']], run: ['a-n', 'n-s'], hot: 's', n: 'Lan hỏi STUN và biết người ngoài thấy mình ở đâu. Minh cũng làm vậy, rồi hai bên báo cho nhau.', kv: [['Lan', '203.0.113.5:4000', 1], ['Minh', '198.51.100.9:4000', 1]] },
          { p: [['n>m', 'chào Minh', 'data']], run: ['a-n'], hot: 'm', tag: { m: ['chưa quen, bỏ', 'bad'] }, n: 'Gói đầu tiên của Lan bị NAT của Minh bỏ. Nhưng khi đi ra, nó đã tạo một dòng cho Minh trong NAT của Lan.', kv: [['Lan', '203.0.113.5:4000'], ['Minh', '198.51.100.9:4000']] },
          { p: [['m>n', 'chào Lan', 'data']], run: ['m-b', 'n-m', 'a-n'], hot: 'n', tag: { n: ['có dòng khớp', 'fin'] }, n: 'Gói của Minh tới NAT của Lan thì khớp đúng dòng đó nên được cho vào.', kv: [['Lan', '203.0.113.5:4000'], ['Minh', '198.51.100.9:4000']] },
          { p: [['n>m', 'hình và tiếng', 'safe']], run: ['a-n', 'n-m', 'm-b'], hot: 'a b', n: 'Giờ hai NAT đều có dòng cho nhau, nên hình đi thẳng, không qua server nào.', kv: [['Lan', '203.0.113.5:4000'], ['Minh', '198.51.100.9:4000']] }] },
        { name: 'Gặp NAT khó', frames: [
          { p: [['m>n', 'tới cổng 4000', 'bad']], run: ['m-b'], hot: 'n', tag: { n: ['không khớp, bỏ', 'bad'] }, n: 'NAT của Lan chỉ dùng cổng 4000 với STUN, còn với Minh thì đổi sang 56290. Minh gửi vào cổng 4000 nên bị bỏ.', kv: [['Với STUN', 'cổng 4000'], ['Với Minh', 'cổng 56290', 1]] },
          { p: [['n>s', 'hình và tiếng', 'safe']], run: ['a-n', 'n-s', 'm-s', 'm-b'], hot: 's', tag: { s: ['chuyển tiếp', 'amber'] }, n: 'Cả hai đành gửi qua **TURN**. Đường dài hơn, nhưng chắc chắn gọi được.', kv: [['Với STUN', 'cổng 4000'], ['Với Minh', 'cổng 56290']] }] }] }] },
    { t: 'Xem phim không đứng hình khi mạng chậm đi', s: 'Xem phim bằng HLS', g: 'c', d: [`
Một bộ phim hai tiếng nặng tới vài GB. Tải xong mới xem thì phải chờ quá lâu, còn vừa tải vừa xem thì mạng chậm đi một lúc là hình đứng lại.

**HLS** của Apple và **DASH** cắt phim thành những đoạn khoảng 6 giây, mỗi đoạn có sẵn vài bản nặng nhẹ khác nhau. Trình phát tải trước vài đoạn để dành, vừa tải vừa đo tốc độ, rồi chọn bản vừa sức cho đoạn kế tiếp:`, python({ title: 'Chọn bản cho từng đoạn', solo: 1, run: '8 Mbps: 1080p, tải 3.8 giây\n4 Mbps: 720p, tải 4.2 giây\n1.5 Mbps: 360p, tải 3.2 giây\n6 Mbps: 720p, tải 2.8 giây' })`
need = {"1080p": 5.0, "720p": 2.8, "360p": 0.8}  # Mbps

for speed in [8, 4, 1.5, 6]:
    # bản đẹp nhất mà vẫn chừa lại 20% cho chắc
    name = next(n for n in need if need[n] < speed * 0.8)
    took = 6 * need[name] / speed
    print(f"{speed} Mbps: {name}, tải {took:.1f} giây")`, `
Đoạn nào cũng tải xong trong chưa tới 6 giây, nên phim không bao giờ phải dừng. Nếu lúc mạng còn 1,5 Mbps mà vẫn tải bản 1080p thì một đoạn mất tới 20 giây.

Tất cả chỉ là những tệp nhỏ tải qua HTTP, nên CDN nào cũng giữ bản sao được. Trong app iOS, bạn chỉ cần đưa đường dẫn của tệp danh sách «.m3u8» cho «AVPlayer».

Phim và cuộc gọi khác nhau ở một điểm là có **chờ được** hay không. Phim trễ mười giây cũng chẳng ai biết, nên cứ dùng TCP hoặc QUIC để nhận đủ từng byte. Gọi video mà trễ nửa giây đã khó nói chuyện, nên phải dùng UDP và chịu mất vài khung hình.`, from(rfcs(5321, 'SMTP', 9051, 'IMAP', 7208, 'SPF', 6376, 'DKIM', 9989, 'DMARC', 4251, 'SSH', 5905, 'NTP', 8489, 'STUN', 8656, 'TURN', 8445, 'ICE', 8216, 'HLS'), links('https://support.google.com/mail/answer/81126', 'Gmail: quy định cho người gửi', 'https://developer.apple.com/documentation/http-live-streaming', 'Apple: HLS'))],
      v: ['timeline', { title: 'Bốn đoạn phim, mạng chậm ở đoạn 3 (1 nhịp là 5 giây)', unit: 'nhịp', keys: { other: 'Tải bản 1080p', run: 'Tải bản nhẹ hơn', wait: 'Đang chiếu', block: 'Đứng hình' }, modes: [
        { name: 'Chỉ có 1080p', lanes: [{ n: 'Tải về', segs: [[0, .75, '1', 'other'], [.75, 1.5, '2', 'other'], [2.25, 4, '3', 'other'], [6.25, 1, '4', 'other']] }, { n: 'Màn hình', segs: [[.75, 1.2, '1', 'wait'], [1.95, .3, '', 'block'], [2.25, 1.2, '2', 'wait'], [3.45, 2.8, 'đứng', 'block'], [6.25, 1.2, '3', 'wait'], [7.45, 1.2, '4', 'wait']] }], note: 'Đoạn 3 rơi đúng lúc mạng còn 1,5 Mbps nên tải mất 20 giây, và màn hình đứng 14 giây.' },
        { name: 'Tự đổi chất lượng', lanes: [{ n: 'Tải về', segs: [[0, .75, '1', 'other'], [.75, .84, '2', 'run'], [1.59, .64, '3', 'run'], [2.23, .56, '4', 'run']] }, { n: 'Màn hình', segs: [[.75, 1.2, '1', 'wait'], [1.95, 1.2, '2', 'wait'], [3.15, 1.2, '3', 'wait'], [4.35, 1.2, '4', 'wait']] }], note: 'Đoạn 3 được thay bằng bản 360p nên vẫn về kịp. Hình mờ đi vài giây nhưng không dừng lại.' }] }] }],
  quiz: [
    { q: 'App của bạn tự gửi email xác nhận, và khách dùng Gmail toàn thấy nó trong thư rác. Xem gì trước?', a: ['Ba bản ghi SPF, DKIM và DMARC', 'Bản ghi A và AAAA của trang web', 'Tốc độ và cấu hình của server'], c: 0, w: 'Không có các bản ghi này thì Gmail không biết thư có đúng do bạn gửi hay không. Bạn xem kết quả từng mục trong phần “Hiện thư gốc” của Gmail.' },
    { q: 'Hôm nay bạn SSH vào server quen thuộc thì bị báo khoá của máy đã đổi. Nên làm gì?', a: ['Xoá dòng cũ trong «known_hosts» rồi vào tiếp', 'Hỏi xem máy có vừa được cài lại không', 'Đổi sang đăng nhập bằng mật khẩu cho chắc'], c: 1, w: 'Chưa rõ thì chưa vào. Nếu có người đứng giữa thì vào bằng mật khẩu còn tệ hơn, vì bạn trao luôn mật khẩu cho họ. Khoá riêng thì ít ra không bị lộ.' },
    { q: 'Database nằm trong mạng nội bộ, và bạn cần xem dữ liệu từ laptop trong nửa tiếng. Cách nào hợp hơn?', a: ['Mở cổng 5432 ra Internet rồi đóng lại sau', 'Dùng «ssh -L» qua một máy trong mạng đó', 'Cho database nghe ở 0.0.0.0'], c: 1, w: 'Các chương trình quét cổng chạy suốt ngày đêm, nên một cổng database vừa mở ra là có thể bị tìm thấy ngay.' },
    { q: 'Ghép nhật ký của hai server lại thì thấy câu trả lời có trước câu hỏi hai giây. Bạn nghi gì trước?', a: ['Mạng gửi gói đi ngược thời gian', 'Đồng hồ hai máy lệch nhau', 'Một server bị quá tải'], c: 1, w: 'Kiểm tra xem máy nào đã tắt đồng bộ NTP. Trên Linux có lệnh «timedatectl» cho biết điều này.' },
    { q: 'App gọi video chạy tốt khi thử ở nhà, nhưng một số khách trong mạng công ty không bao giờ thấy hình. Rất có thể còn thiếu gì?', a: ['Một camera có độ phân giải cao hơn', 'Server TURN để chuyển tiếp cuộc gọi', 'Bản ghi MX cho tên miền của app'], c: 1, w: 'Mạng công ty hay chặn UDP hoặc dùng NAT khó. TURN nhận được cả kết nối TCP ở cổng 443 nên hầu như lúc nào cũng qua được.' }]
});
