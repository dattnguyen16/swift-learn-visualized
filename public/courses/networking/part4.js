part('Tầng giao vận',
{
  id: 'cong-socket', name: 'Cổng và socket', sum: 'Gói đã tới đúng máy, giờ phải tới đúng chương trình.',
  steps: [
    { t: 'Cổng đưa gói tới đúng chương trình', s: 'Cổng', g: 'k', d: [`
Địa chỉ IP đưa gói tới đúng **máy**. Nhưng trên một máy có nhiều chương trình cùng dùng mạng, nên cần thêm **cổng** (port), một số từ 0 tới 65535, để gói tới đúng **chương trình**.

~ Địa chỉ IP là địa chỉ toà nhà, còn cổng là số phòng.

Server **nghe** ở một cổng cố định, chẳng hạn web ở 443. Còn client thì được hệ điều hành cấp **một cổng tạm** bất kỳ đang rảnh. Client không cần cổng cố định vì không ai phải tìm tới nó: nó gõ cửa trước và ghi sẵn cổng của mình trong gói, server cứ theo đó mà trả lời.

Những dịch vụ quen thuộc có cổng quy ước: web **80** và **443**, SSH **22**, DNS **53**, PostgreSQL **5432**. Trên Linux, chương trình phải có quyền quản trị mới nghe được ở cổng dưới 1024.`],
      v: ['net', { title: 'Ba gói tới cùng một máy', walls: [[121, 0, 320, 100, '203.0.113.10', C.lav]], size: [84, 68], nodes: { a: [-218, 6, 'pc', 'Máy bạn'], w: [24, -60, 'server', 'Web'], d: [121, -4, 'db', 'PostgreSQL'], n: [218, 52, 'none', 'Cổng 9999'] }, links: ['a-w', 'a-d', 'a-n'], name: {}, frames: [
        { p: [['a>w', 'tới cổng 443', 'eth']], hot: 'w', run: ['a-w'], tag: { w: ':443', d: [':5432', 'idle'] }, n: 'Hệ điều hành thấy cổng 443 nên giao cho chương trình web.' },
        { p: [['a>d', 'tới cổng 5432', 'ans']], hot: 'd', run: ['a-d'], tag: { w: [':443', 'idle'], d: ':5432' }, n: 'Vẫn địa chỉ IP đó nhưng khác cổng, nên gói được giao cho PostgreSQL.' },
        { p: [['a>n', 'tới cổng 9999', 'bad']], cut: ['a-n'], tag: { w: [':443', 'idle'], d: [':5432', 'idle'], n: ['không ai nghe', 'bad'] }, n: 'Không có chương trình nào nghe ở 9999, nên máy trả lời ngay là **từ chối**.' }] }] },
    { t: 'Năm giá trị để phân biệt các kết nối', s: 'Bộ năm giá trị', g: 'k', d: [`
Một web server chỉ nghe **một** cổng 443 mà phục vụ hàng nghìn người không bị lẫn. Đó là vì một kết nối được nhận ra bằng **cả năm giá trị**: giao thức, IP nguồn, cổng nguồn, IP đích, cổng đích. Chỉ cần khác một giá trị là đã thành kết nối khác.

Trong code, đầu mỗi kết nối là một **socket**. Bạn đọc và ghi vào socket gần giống như với một tệp.

! Cổng tạm của client có hạn, trên Linux mặc định khoảng 28.000 cổng. Một máy mở quá nhiều kết nối tới **cùng một đích** thì sẽ cạn cổng. Đó là lý do bạn nên dùng lại kết nối thay vì mỗi lần lại mở mới.`],
      v: ['sorter', { title: 'Một hay hai kết nối?', ask: 'Hai dòng này có phải cùng một kết nối TCP không?', yes: 'Cùng một', no: 'Hai kết nối', items: [
        { txt: 'Lan từ «203.0.113.5:40001» tới «198.51.100.7:443». Minh từ «203.0.113.5:40002» tới «198.51.100.7:443».', yes: false, why: 'Hai dòng khác nhau ở cổng nguồn. Đây là hai người ngồi sau cùng một NAT.' },
        { txt: 'Từ «10.0.0.5:51000» tới «10.0.0.9:443». Từ «10.0.0.5:51000» tới «10.0.0.9:80».', yes: false, why: 'Khác cổng đích.' },
        { txt: 'Gói đi từ «10.0.0.5:51000» tới «10.0.0.9:443». Gói về từ «10.0.0.9:443» tới «10.0.0.5:51000».', yes: true, why: 'Đó là hai chiều của cùng một kết nối, nguồn và đích đổi chỗ cho nhau.' }] }] },
    { t: 'Khi nào dùng TCP, khi nào dùng UDP', s: 'TCP hay UDP', g: 'k', d: [`
Đây là hai giao thức phổ biến nhất ở tầng này, và tính cách của chúng gần như trái ngược:`, grid('|TCP|UDP', [
        ['Mở kết nối', 'Có, tốn một lượt đi về', 'Không, gửi luôn'],
        ['Gói bị mất', 'Tự gửi lại', 'Ứng dụng tự lo'],
        ['Thứ tự', 'Luôn đúng', 'Không hứa'],
        ['Dữ liệu', 'Một dòng byte liền mạch', 'Từng gói riêng'],
        ['Header', '20 tới 60 byte', '8 byte'],
        ['Hợp với', 'Web, tệp, cơ sở dữ liệu', 'DNS, gọi video, game, QUIC']]), `
~ TCP như gọi điện, phải nhấc máy mới nói được và nghe không rõ thì nhắc lại. UDP như gửi bưu thiếp, thả vào thùng là xong.

Gọi video dùng UDP vì một khung hình tới muộn thì **vô dụng**, có gửi lại cũng chỉ làm trễ thêm.`],
      v: ['decide', { title: 'Nên dùng gì?', nodes: {
        start: { q: 'Mất một phần dữ liệu có chấp nhận được không?', y: 'rt', n: 'web' },
        rt: { q: 'Dữ liệu tới muộn vài trăm ms có thành vô dụng không?', y: 'udp', n: 'web' },
        web: { q: 'Bạn có đang làm web hay API thông thường không?', y: 'http', n: 'tcp' },
        udp: { r: 'UDP', d: 'Trường hợp này là gọi video, game, cảm biến. Bạn hãy tìm thư viện có sẵn như WebRTC trước khi tự viết.' },
        http: { r: 'HTTP', d: 'Bạn cứ để thư viện lo. Bên dưới là TCP hoặc QUIC, bạn không phải chọn.' },
        tcp: { r: 'TCP', d: 'Truyền tệp, cơ sở dữ liệu hay giao thức tự nghĩ ra đều cần dữ liệu đủ và đúng thứ tự.' } } }] },
    { t: 'Viết server và client đầu tiên', s: 'Viết server', g: 'm', d: [`
Tiệm bánh nhận đơn qua TCP. Bạn lưu đoạn này thành «server.py» rồi chạy. Nó sẽ đứng chờ khách, muốn dừng thì bấm Ctrl+C.`, python({ title: 'server.py', solo: 1, hang: 1 })`
import socket

with socket.create_server(("127.0.0.1", 9000)) as server:
    while True:
        conn, addr = server.accept()
        with conn:
            order = conn.recv(1024).decode()
            conn.sendall(f"Đã nhận: {order}".encode())`, `
Sau đó bạn mở Terminal thứ hai và chạy «client.py»:`, python({ title: 'client.py', solo: 1, skip: 'cần server.py đang mở ở Terminal khác' })`
import socket

shop = ("127.0.0.1", 9000)
with socket.create_connection(shop) as s:
    s.sendall("2 bánh su".encode())
    print(s.recv(1024).decode())`, `
Nếu server đang chạy, bạn thấy in ra «Đã nhận: 2 bánh su». Nếu quên mở server, bạn nhận **ConnectionRefusedError**, nghĩa là máy có đó nhưng không có ai nghe ở cổng 9000.

Server này chỉ phục vụ từng khách một, và bài tập cuối chương sẽ sửa điều đó.`],
      v: ['ladder', { title: 'Hai chương trình nói gì', cols: [['client.py', 'pc'], ['server.py', 'server']], rows: [
        [1, 1, 'accept(): chờ khách', 'plain', '«create_server» giữ cổng 9000, rồi «accept» đứng chờ.'],
        [0, 1, 'create_connection', 'ask', 'Client mở kết nối. TCP bắt tay ngay lúc này, hai bên chưa phải viết gì.'],
        [1, 1, 'accept trả về conn', 'safe', '«conn» là socket riêng cho khách này. Socket «server» vẫn để đón người khác.'],
        [0, 1, 'sendall: 2 bánh su', 'data', 'Client gửi đơn dưới dạng byte.'],
        [1, 0, 'Đã nhận: 2 bánh su', 'ans', 'Server đọc bằng «recv», trả lời bằng «sendall».'],
        [1, 1, 'accept(): chờ khách sau', 'plain', 'Ra khỏi khối «with» là kết nối đóng. Vòng lặp quay lại đón khách kế tiếp.']] }] },
    { t: 'TCP gửi dòng byte, không gửi từng tin', s: 'Dòng byte', g: 'v', d: [`
Đây là lỗi hay gặp nhất khi mới viết socket. Bạn gọi «sendall» hai lần **không** có nghĩa là bên kia «recv» được hai lần. TCP chỉ bảo đảm đủ byte và đúng thứ tự, chứ không nhớ bạn đã gửi mấy lần.`, python({ title: 'Hai đơn dính vào nhau', solo: 1, run: "TCP: b'banh subanh mi'\nUDP: b'banh su'\nUDP: b'banh mi'" })`
import socket, time

server = socket.create_server(("127.0.0.1", 0))
a = socket.create_connection(server.getsockname())
b, _ = server.accept()
a.sendall(b"banh su")
a.sendall(b"banh mi")
time.sleep(0.1)
print("TCP:", b.recv(1024))

b = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
b.bind(("127.0.0.1", 0))
a = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
a.sendto(b"banh su", b.getsockname())
a.sendto(b"banh mi", b.getsockname())
print("UDP:", b.recv(1024))
print("UDP:", b.recv(1024))`, `
Ngược lại cũng có thể xảy ra, một tin dài tới nơi thành nhiều mẩu. Vì vậy giao thức nào chạy trên TCP cũng phải tự đánh dấu chỗ hết một tin, bằng một trong hai cách:

- Dùng **ký tự kết thúc**, như dấu xuống dòng.
- **Ghi độ dài** ở đầu, như «Content-Length» của HTTP.`, from(rfcs(768, 'UDP', 9293, 'TCP', 6335, 'số cổng'), links('https://docs.python.org/3/howto/sockets.html', 'Python: Socket HOWTO'))],
      v: ['tabs', { title: 'Gửi hai lần, nhận thế nào?', tabs: [
        { name: 'TCP', s: { k: 0 }, n: 'Hai lần gửi nhập thành một dòng byte. Bên kia nhận một lần ra cả hai và không biết phải cắt ở đâu.' },
        { name: 'UDP', s: { k: 1 }, n: 'Mỗi lần gửi là một gói riêng nên nhận đúng từng gói, nhưng gói có thể mất hoặc lộn thứ tự.' },
        { name: 'TCP, thêm dấu ngắt', s: { k: 2 }, n: 'Bạn tự thêm dấu xuống dòng sau mỗi đơn. Bên nhận đọc tới dấu đó thì biết đã hết một đơn.' }] }] }],
  quiz: [
    { q: 'Vì sao một server phục vụ được nghìn khách trên cùng cổng 443?', a: ['Mỗi khách được chuyển sang cổng khác', 'Kết nối được nhận ra bằng cả năm giá trị', 'Mỗi khách phải xếp hàng'], c: 1, w: 'IP nguồn hoặc cổng nguồn của mỗi khách đều khác nhau.' },
    { q: 'Gọi video hợp với giao thức nào hơn?', a: ['TCP', 'UDP'], c: 1, w: 'Khung hình nào tới muộn thì bỏ, không cần gửi lại.' },
    { q: 'Bạn gọi «sendall» hai lần trên TCP. Bên kia gọi «recv» một lần thì nhận được gì?', a: ['Đúng tin thứ nhất', 'Có thể cả hai dính liền, hoặc chỉ một phần', 'Lỗi'], c: 1, w: 'TCP là một dòng byte, không giữ ranh giới giữa các lần gửi.' },
    { q: '«ConnectionRefusedError» cho biết gì?', a: ['Máy kia không tồn tại', 'Máy kia có trả lời, nhưng không ai nghe ở cổng đó', 'Sai mật khẩu'], c: 1, w: 'Phải có máy trả lời thì mới có lời từ chối.' },
    { q: 'Server nhận đơn bằng «recv(1024)». Chạy thử trên máy bạn thì đúng, nhưng lên mạng thật thỉnh thoảng đơn bị cụt. Vì sao?', a: ['1024 quá lớn', 'Một đơn có thể tới thành nhiều mẩu, «recv» trả về mẩu đầu tiên', 'TCP làm mất dữ liệu'], c: 1, w: 'Trên cùng một máy, dữ liệu gần như luôn tới một cục nên lỗi bị giấu đi. Bạn phải đọc tiếp cho tới dấu hết đơn hoặc tới khi đủ độ dài.' }]
},
{
  id: 'ket-noi-tcp', name: 'Vòng đời kết nối TCP', sum: 'Mở, dùng, đóng một kết nối, và những trạng thái bạn sẽ gặp khi gỡ lỗi.',
  steps: [
    { t: 'Header TCP gồm những gì', s: 'Header TCP', g: 't', d: [`
UDP chỉ cần header 8 byte, còn TCP cần ít nhất 20 byte. Lý do là TCP phải **nhớ nhiều chuyện**: đã gửi tới đâu, bên kia nhận tới đâu, còn chỗ chứa bao nhiêu. Tất cả nằm trong các ô bên cạnh.

Hai số dài nhất, **sequence** và **acknowledgment**, là trái tim của TCP. Nhờ chúng mà dữ liệu tới đủ và đúng thứ tự (chương 21).

Các **cờ** cho biết gói này dùng để làm gì:

- **SYN** xin mở kết nối.
- **ACK** xác nhận đã nhận.
- **FIN** báo rằng mình đã gửi xong.
- **RST** cắt kết nối ngay lập tức.`],
      v: ['fields', { title: 'Header TCP', rows: [
        ['Cổng nguồn', 16, '51000', 'Cổng tạm mà hệ điều hành cấp cho client.', 'ask'],
        ['Cổng đích', 16, '443', 'Chương trình nào ở máy kia.', 'ask'],
        ['Sequence number', 32, '1000', 'Byte đầu tiên trong gói này là byte thứ mấy của dòng dữ liệu.', 'ip'],
        ['Acknowledgment number', 32, '5001', 'Byte **kế tiếp** mà tôi đang chờ. Nghĩa là đã nhận đủ mọi byte trước nó.', 'data'],
        ['Dài', 4, '5', 'Độ dài header, tính theo nhóm 4 byte.', 'plain', '', 'Data offset'],
        ['', 4, '0', 'Để dành.', 'plain', '', 'Reserved'],
        ['Cờ', 8, 'SYN, ACK', 'Tám cờ bật tắt. Hay gặp nhất: SYN, ACK, FIN, RST, PSH.', 'eth'],
        ['Window', 16, '64240', 'Tôi còn chỗ cho ngần này byte. Bên kia đừng gửi quá.', 'ans'],
        ['Checksum', 16, '0x91b2', 'Kiểm lỗi cả header lẫn dữ liệu.', 'plain'],
        ['Urgent pointer', 16, '0', 'Gần như không ai dùng nữa.', 'plain']] }] },
    { t: 'Mở kết nối bằng bắt tay ba bước', s: 'Bắt tay', g: 'c', d: [`
Trước khi gửi dữ liệu, hai bên trao đổi **số thứ tự ban đầu** của mình. Việc này cần ba gói, và client phải chờ đúng **một lượt đi về** (1 RTT) mới gửi được dữ liệu.

Hai gói thì không đủ, vì **mỗi bên** đều phải chắc rằng bên kia đã nghe được số của mình, mà server chỉ chắc khi nhận được gói thứ ba.

Số ban đầu được chọn sao cho khó đoán, để người ngoài không chen được gói giả vào giữa.`],
      v: ['ladder', { title: 'Mở kết nối', cols: [['Khách', 'phone'], ['Tiệm', 'server']], rtt: [[1, 2, '1 RTT']], rows: [
        [1, 1, 'LISTEN', 'plain', 'Server đang nghe.', [['Khách', 'CLOSED'], ['Tiệm', 'LISTEN', 1]]],
        [0, 1, 'SYN, seq=1000', 'ask', 'Khách: “Xin mở kết nối. Tôi bắt đầu đếm từ 1000.”', [['Khách', 'SYN-SENT', 1], ['Tiệm', 'LISTEN']]],
        [1, 0, 'SYN-ACK, seq=5000, ack=1001', 'ans', 'Tiệm: “Đã nghe, tôi chờ byte 1001. Còn tôi đếm từ 5000.”', [['Khách', 'ESTABLISHED', 1], ['Tiệm', 'SYN-RECEIVED']]],
        [0, 1, 'ACK, ack=5001', 'safe', 'Khách: “Đã nghe, tôi chờ byte 5001.” Từ gói này trở đi đã gửi dữ liệu được.', [['Khách', 'ESTABLISHED'], ['Tiệm', 'ESTABLISHED', 1]]],
        [0, 1, 'dữ liệu', 'data', 'Yêu cầu đầu tiên đi ngay sau đó, không phải chờ thêm.', [['Khách', 'ESTABLISHED'], ['Tiệm', 'ESTABLISHED']]]] }] },
    { t: 'Đóng kết nối bằng FIN hoặc RST', s: 'Đóng kết nối', g: 'c', d: [`
Kết nối có **hai chiều**, và mỗi chiều đóng riêng bằng một gói **FIN**. Bên kia có thể gửi nốt phần của mình rồi mới FIN lại.

~ Giống như hai người sắp cúp máy. Một người nói “tôi hết chuyện rồi”, nhưng vẫn nghe người kia nói nốt rồi mới gác.

Bên đóng **trước** còn ở lại trạng thái **TIME-WAIT** một lúc (trên Linux là 60 giây). Nhờ vậy gói đến muộn của kết nối cũ không lẫn vào một kết nối mới dùng trúng cùng cổng, và nếu ACK cuối bị mất thì vẫn gửi lại được.

Còn **RST** thì cắt ngay, không chào hỏi gì. Bạn gặp nó khi không có ai nghe ở cổng đó, khi chương trình bị tắt đột ngột, hoặc khi firewall chủ động từ chối. Trong code, nó hiện ra thành «ConnectionResetError».`],
      v: ['ladder', { title: 'Kết thúc', cols: [['Khách', 'phone'], ['Tiệm', 'server']], modes: [
        { name: 'FIN: tử tế', rows: [
          [0, 1, 'FIN', 'ask', 'Khách nói xong trước.', [['Khách', 'FIN-WAIT', 1], ['Tiệm', 'CLOSE-WAIT', 1]]],
          [1, 0, 'ACK', 'ans', 'Tiệm: “Biết rồi.” Nhưng tiệm còn đang gửi nốt.', [['Khách', 'FIN-WAIT'], ['Tiệm', 'CLOSE-WAIT']]],
          [1, 0, 'dữ liệu còn lại', 'data', 'Chiều này vẫn mở, tiệm gửi hết phần của mình.', [['Khách', 'FIN-WAIT'], ['Tiệm', 'CLOSE-WAIT']]],
          [1, 0, 'FIN', 'ask', 'Giờ tiệm cũng xong.', [['Khách', 'TIME-WAIT', 1], ['Tiệm', 'LAST-ACK', 1]]],
          [0, 1, 'ACK', 'safe', 'Tiệm đóng hẳn. Khách đợi thêm trong TIME-WAIT rồi mới xoá.', [['Khách', 'TIME-WAIT'], ['Tiệm', 'CLOSED', 1]]]] },
        { name: 'RST: cắt ngang', rows: [
          [0, 1, 'dữ liệu', 'data', 'Khách đang gửi đơn.', [['Khách', 'ESTABLISHED'], ['Tiệm', 'chương trình vừa sập', 1]]],
          [1, 0, 'RST', 'bad', 'Máy của tiệm: “Không còn ai ở đây.” Dữ liệu chưa đọc bị bỏ hết.', [['Khách', 'CLOSED', 1], ['Tiệm', 'CLOSED']]]] }] }] },
    { t: 'Bị từ chối khác với không ai trả lời', s: 'Từ chối hay im lặng', g: 'v', d: [`
Kết nối có thể hỏng theo hai kiểu, và mỗi kiểu chỉ về một nguyên nhân khác nhau:

- **Connection refused** nghĩa là bạn nhận được RST **ngay**. Đường đi vẫn tốt, máy có đó, chỉ là không có ai nghe ở cổng này.
- **Timed out** nghĩa là đã gửi SYN mà **không có gì về**. Có thể firewall âm thầm bỏ gói, có thể sai địa chỉ, hoặc máy kia đang tắt.

Client gửi lại SYN sau 1, 3, 7 giây… rồi mới bỏ cuộc, trên Linux có khi hơn **hai phút**. Vì vậy trong code thật, bạn luôn phải tự đặt thời hạn.`, python({ title: 'Luôn đặt timeout', solo: 1, run: 'từ chối ngay, không phải chờ' })`
import socket

try:
    socket.create_connection(("127.0.0.1", 9), timeout=3)
except ConnectionRefusedError:
    print("từ chối ngay, không phải chờ")
except TimeoutError:
    print("3 giây không ai trả lời")`],
      v: ['ladder', { title: 'Hai kiểu hỏng', cols: [['Khách', 'phone'], ['Tiệm', 'server']], modes: [
        { name: 'Refused', rows: [
          [0, 1, 'SYN tới cổng 9000', 'ask', 'Khách gõ cửa.', [['Đã chờ', '0 ms']]],
          [1, 0, 'RST', 'bad', 'Máy trả lời ngay: không ai nghe. **Hãy kiểm tra chương trình và số cổng.**', [['Đã chờ', '14 ms', 1]]]] },
        { name: 'Timed out', rows: [
          [0, -2, 'SYN', 'ask', 'Khách gõ cửa, gói biến mất trên đường.', [['Đã chờ', '0 giây']]],
          [0, -2, 'SYN lần 2', 'ask', 'Chờ 1 giây rồi gõ lại.', [['Đã chờ', '1 giây']]],
          [0, -2, 'SYN lần 3', 'ask', 'Chờ gấp đôi mỗi lần.', [['Đã chờ', '3 giây']]],
          [0, 0, 'bỏ cuộc', 'bad', 'Không có một lời nào về. **Hãy kiểm tra firewall, địa chỉ và đường đi.**', [['Đã chờ', 'tới khi hết thời hạn', 1]]]] }] }] },
    { t: 'Xem trạng thái kết nối bằng ss và tcpdump', s: 'ss và tcpdump', g: 'm', d: [`
Lệnh «ss -tan» liệt kê mọi kết nối TCP trên máy. Chỉ cần nhìn cột trạng thái là bạn đoán được khá nhiều chuyện:`, grid('Trạng thái|Thấy nhiều nghĩa là', [
        ['LISTEN', 'Chương trình đang chờ khách ở cổng đó'],
        ['SYN-SENT', 'Đang gõ cửa mà không ai trả lời'],
        ['ESTABLISHED', 'Kết nối đang dùng'],
        ['TIME-WAIT', 'Vừa đóng xong. Bình thường, trừ khi có hàng chục nghìn'],
        ['CLOSE-WAIT', 'Bên kia đã đóng mà <b>code của bạn quên đóng</b>. Số này tăng mãi là rò rỉ socket']]), `
Lab này bắt trọn một kết nối ngắn. Mỗi dòng là cờ của một gói, và trong tcpdump thì dấu chấm nghĩa là ACK:`, bash({ title: 'Xem đủ bảy gói', solo: 1, run: 'Flags [S]\nFlags [S.]\nFlags [.]\nFlags [F.]\nFlags [.]\nFlags [F.]\nFlags [.]' })`
sudo ip netns add lab
sudo ip -n lab link set lo up
sudo ip netns exec lab tcpdump -nli lo tcp port 9000 \
  2> /dev/null | grep -o 'Flags \[[^]]*\]' &
sleep 1
sudo ip netns exec lab python3 -c '
import socket, time
server = socket.create_server(("127.0.0.1", 9000))
client = socket.create_connection(("127.0.0.1", 9000))
conn, _ = server.accept()
time.sleep(0.2)
client.close()
time.sleep(0.2)
conn.close()'
sleep 1
sudo pkill -f 'tcpdump -nli lo tcp port 9000'
wait
sudo ip netns del lab`, from(rfcs(9293, 'TCP'), links('https://man7.org/linux/man-pages/man8/ss.8.html', 'ss(8)'))] }],
  quiz: [
    { q: 'Bắt tay TCP làm client chờ bao lâu trước khi gửi được dữ liệu?', a: ['0,5 RTT', '1 RTT', '3 RTT'], c: 1, w: 'SYN đi, SYN-ACK về, rồi dữ liệu đi cùng lúc với ACK.' },
    { q: '«Connection timed out» khác «refused» thế nào?', a: ['Không khác', 'Timed out là không nhận được gì cả', 'Timed out là sai mật khẩu'], c: 1, w: 'Với refused, bạn nhận được RST trả lời. Với timed out thì chỉ có im lặng.' },
    { q: 'Server của bạn có số kết nối CLOSE-WAIT tăng mãi. Lỗi ở đâu?', a: ['Mạng chậm', 'Code quên đóng socket', 'DNS'], c: 1, w: 'Khách đã đóng rồi, kết nối chỉ còn chờ chương trình của bạn gọi close.' },
    { q: 'Bên nào ở lại TIME-WAIT?', a: ['Bên đóng trước', 'Luôn là server', 'Cả hai'], c: 0, w: 'Bên chủ động đóng phải giữ chỗ thêm một lúc.' },
    { q: 'App gọi API báo «Connection refused» ngay lập tức. Đồng nghiệp bảo “chắc firewall chặn”. Đúng không?', a: ['Đúng, firewall luôn trả lời như vậy', 'Ít khả năng. Có trả lời ngay tức là tới được máy, hãy xem chương trình có đang nghe đúng cổng không', 'Đúng, vì mạng chậm'], c: 1, w: 'Firewall thường âm thầm bỏ gói, nên triệu chứng là chờ mãi rồi hết giờ. Cũng có firewall chủ động từ chối, nhưng bạn nên xem chương trình trước.' }]
},
{
  id: 'tin-cay', name: 'TCP chống mất gói thế nào', sum: 'Đánh số từng byte, xác nhận đã nhận, và gửi lại đúng lúc.',
  steps: [
    { t: 'Đánh số và xác nhận dữ liệu đã nhận', s: 'Seq và ACK', g: 'c', d: [`
Mạng bên dưới có thể làm mất gói, làm lộn thứ tự, hoặc gửi trùng. TCP che hết những chuyện đó bằng một ý đơn giản là **đánh số từng byte**.

Bên gửi ghi số của byte đầu tiên trong gói. Bên nhận trả lời ACK bằng **số của byte kế tiếp mà nó đang chờ**. Chẳng hạn ACK 3001 nghĩa là “tôi đã có đủ mọi byte trước 3001”.

Bên nhận không báo “mất gói 2” mà chỉ nhắc lại **mình đang chờ byte nào**. Nhờ vậy ACK có mất cũng không sao, vì ACK sau đã bao gồm cả phần trước.

- Gói tới sai thứ tự thì được xếp lại theo số.
- Gói tới hai lần thì bên nhận thấy số cũ và bỏ đi.
- Gói bị mất thì ACK đứng yên, nên bên gửi biết để gửi lại.`],
      v: ['ladder', { title: 'Gửi ba gói, mỗi gói 1.000 byte', cols: [['Tiệm', 'server'], ['Khách', 'phone']], rows: [
        [0, 1, 'seq 1, 1000 byte', 'data', 'Byte 1 tới 1000.', [['Khách đã có', '1–1000']]],
        [1, 0, 'ACK 1001', 'ans', '“Đủ tới 1000, tôi chờ 1001.”', [['Khách đã có', '1–1000']]],
        [0, 1, 'seq 1001, 1000 byte', 'data', 'Gói thứ hai.', [['Khách đã có', '1–2000']]],
        [0, 1, 'seq 2001, 1000 byte', 'data', 'Gửi luôn gói thứ ba, **không cần đợi** ACK của gói trước.', [['Khách đã có', '1–3000']]],
        [1, 0, 'ACK 3001', 'ans', 'Một ACK xác nhận cho cả hai gói.', [['Khách đã có', '1–3000', 1]]]] }] },
    { t: 'Khi nào TCP gửi lại', s: 'Gửi lại', g: 'c', d: [`
Bên gửi nhận ra gói bị mất theo hai cách:

- **Ba ACK trùng**: bên nhận cứ nhắc lại “tôi vẫn chờ 1001”. Lặp tới lần thứ ba là bên gửi phát lại **ngay**, gọi là **fast retransmit**.
- **Hết giờ chờ** (RTO): không có ACK nào về. Cách này phải đợi ít nhất vài trăm ms, và mỗi lần hỏng lại đợi **gấp đôi**.

Vì thế mất gói **cuối cùng** thường tệ hơn mất gói ở giữa, bởi phía sau không còn gói nào để tạo ra ACK trùng.

TCP đo RTT liên tục để đặt thời gian chờ cho vừa. Đặt ngắn quá thì gửi thừa, còn dài quá thì chậm.`],
      v: ['ladder', { title: 'Mất một gói', cols: [['Tiệm', 'server'], ['Khách', 'phone']], modes: [
        { name: 'Mất ở giữa', rows: [
          [0, -2, 'gói 2 bị mất', 'data', 'Gói 1 đã tới (không vẽ). Gói 2 rơi dọc đường.', [['Đã chờ thêm', '0 ms']]],
          [0, 1, 'gói 3', 'data', 'Gói 3 tới, nhưng thiếu gói 2 nên chưa giao cho ứng dụng.', [['Đã chờ thêm', '0 ms']]],
          [1, 0, 'vẫn chờ gói 2', 'ans', 'ACK trùng thứ nhất.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [0, 1, 'gói 4, gói 5', 'data', 'Các gói sau vẫn tới bình thường.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [1, 0, 'vẫn chờ gói 2, hai lần nữa', 'ans', 'Đủ **ba** ACK trùng.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [0, 1, 'gửi lại gói 2', 'safe', 'Gửi lại ngay, không đợi hết giờ.', [['Đã chờ thêm', 'khoảng 1 RTT', 1]]],
          [1, 0, 'đã đủ tới gói 5', 'ans', 'Gói 2 lấp chỗ trống, ACK nhảy một phát tới cuối.', [['Đã chờ thêm', 'khoảng 1 RTT']]]] },
        { name: 'Mất gói cuối', rows: [
          [0, -2, 'gói 5, gói cuối', 'data', 'Gói cuối cùng bị mất. Không còn gói nào phía sau.', [['Đã chờ thêm', '0 ms']]],
          [0, 0, 'chờ hết giờ', 'bad', 'Không có ACK trùng, đành đợi đồng hồ.', [['Đã chờ thêm', 'vài trăm ms', 1]]],
          [0, 1, 'gửi lại gói 5', 'safe', 'Chậm hơn hẳn, dù cũng chỉ mất một gói. TCP đời mới có mẹo gửi thử sớm (TLP) để bớt cảnh này.', [['Đã chờ thêm', 'vài trăm ms']]]] }] }] },
    { t: 'Viết cơ chế gửi lại bằng Python', s: 'Tự viết lại', g: 'm', d: [`
Kiểu đơn giản nhất là gửi một gói rồi đợi xác nhận, không thấy thì gửi lại. Đoạn code này giả lập một đường truyền làm mất gói thứ hai.

Kiểu này đúng nhưng **chậm**, vì mỗi gói tốn cả một lượt đi về. TCP thật cho phép nhiều gói cùng bay, gọi là **cửa sổ trượt**.`],
      v: ['trace', { title: 'Gửi cho tới khi được xác nhận', code: python({ solo: 1, run: "gửi 0\ngửi 1 mất, gửi lại\ngửi 2\n['su', 'mì', 'kem']" })`
lost = {2}            # lần gửi thứ hai bị mất
sent, received = 0, []

def send(seq, cake):  # trả về True nếu có ACK
    global sent
    sent += 1
    if sent in lost:
        return False
    if seq == len(received):
        received.append(cake)
    return True

for seq, cake in enumerate(["su", "mì", "kem"]):
    note = ""
    while not send(seq, cake):
        note = " mất, gửi lại"
    print(f"gửi {seq}{note}")
print(received)`, frames: [
        { l: [1, 2], s: { fly: [], got: [] }, n: 'Đường truyền sẽ làm mất **lần gửi thứ hai**.' },
        { l: [13, 15, 17], s: { fly: ['0: su'], got: ['su'] }, o: 'gửi 0', n: 'Gói 0 tới nơi và có xác nhận, nên chuyển sang gói kế tiếp.' },
        { l: [15, 7, 8], s: { fly: ['1: mì'], bad: 1, got: ['su'] }, n: 'Gói 1 bị mất. Không thấy ACK nên vòng «while» gửi lại.' },
        { l: [15, 16, 17], s: { fly: ['1: mì'], got: ['su', 'mì'] }, o: 'gửi 1 mất, gửi lại', n: 'Lần này tới.' },
        { l: [9, 10], s: { fly: ['2: kem'], got: ['su', 'mì', 'kem'] }, o: 'gửi 2', n: 'Nhờ dòng «seq == len(received)», một gói dù được gửi **hai lần** cũng chỉ ghi một lần.' },
        { l: [18], s: { fly: [], got: ['su', 'mì', 'kem'] }, o: "['su', 'mì', 'kem']", n: 'Dữ liệu tới đủ và đúng thứ tự, dù mạng không đáng tin.' }] }] },
    { t: 'Không gửi nhanh hơn bên nhận đọc được', s: 'Điều khiển luồng', g: 'c', d: [`
Bên nhận có một **bộ đệm** chứa dữ liệu chưa kịp đọc. Trong mỗi ACK, nó báo bộ đệm còn trống bao nhiêu. Con số đó nằm ở ô **Window** trong header và gọi là **rwnd**.

~ Người rửa bát báo “kệ còn chỗ cho 3 chồng nữa”, và người bưng bê nhìn đó mà mang vào.

Bên gửi không bao giờ để số byte chưa xác nhận vượt quá con số này. Khi nó về 0 thì bên gửi dừng lại, thỉnh thoảng mới hỏi thăm. Việc này gọi là **điều khiển luồng**.

Ô Window chỉ có 16 bit, tối đa 64 KB, quá ít cho mạng nhanh. Vì vậy có thêm tuỳ chọn **window scale**, thoả thuận lúc bắt tay, để nhân nó lên tới khoảng 1 GB.`, from(rfcs(9293, 'TCP', 5681, 'gửi lại nhanh', 6298, 'tính thời gian chờ', 7323, 'window scale', 8985, 'phát hiện mất gói RACK-TLP'))],
      v: ['tabs', { title: 'Bộ đệm của bên nhận', tabs: [
        { name: 'Đọc kịp', s: { full: 1 }, n: 'Bộ đệm còn trống 3 ô nên báo window = 3, và bên gửi cứ gửi.' },
        { name: 'Đọc chậm', s: { full: 3 }, n: 'Chỉ còn 1 ô nên báo window = 1, và bên gửi chậm lại.' },
        { name: 'Ngừng đọc', s: { full: 4 }, n: 'Bên nhận báo window = 0 nên bên gửi **dừng hẳn** và chờ. Khi app của bạn treo và không đọc socket, bên kia sẽ thấy đúng cảnh này.' }] }] }],
  quiz: [
    { q: 'ACK 3001 nghĩa là gì?', a: ['Đã nhận byte 3001', 'Đã nhận đủ mọi byte trước 3001', 'Cần gửi 3001 byte'], c: 1, w: 'Số trong ACK là số của byte kế tiếp mà bên nhận đang chờ.' },
    { q: 'Gói tới lộn thứ tự thì ứng dụng thấy gì?', a: ['Dữ liệu lộn', 'Vẫn đúng thứ tự, có thể trễ một chút', 'Báo lỗi'], c: 1, w: 'TCP giữ dữ liệu lại cho tới khi lấp đủ chỗ trống rồi mới giao cho ứng dụng.' },
    { q: 'Vì sao mất gói cuối thường chậm hơn mất gói ở giữa?', a: ['Gói cuối to hơn', 'Không có gói sau để tạo ACK trùng', 'Vì TIME-WAIT'], c: 1, w: 'Không có ACK trùng nên bên gửi phải đợi tới khi hết giờ chờ.' },
    { q: 'Window bằng 0 nghĩa là gì?', a: ['Mạng nghẽn', 'Bên nhận hết chỗ chứa', 'Kết nối đã đóng'], c: 1, w: 'Nguyên nhân là chương trình ở bên nhận không đọc kịp.' },
    { q: 'Server đang gửi báo cáo cho app, nhưng app treo ở một việc khác và không đọc socket. Phía server thấy gì?', a: ['Dữ liệu bị mất dần', 'Gửi được một lúc rồi đứng, vì window của app về 0', 'Kết nối bị RST ngay'], c: 1, w: 'Điều khiển luồng đang làm đúng việc của nó. Server đứng lại không phải do mạng mà do bên kia không đọc.' }]
},
{
  id: 'tac-nghen', name: 'Điều khiển tắc nghẽn', sum: 'Không ai cho TCP biết mạng nhanh bao nhiêu, nên nó phải tự dò.',
  steps: [
    { t: 'TCP tự dò tốc độ gửi', s: 'Dò tốc độ', g: 'c', d: [`
Bạn có thể biết đường cao tốc rộng mấy làn, nhưng không biết **lúc này** có bao nhiêu xe. TCP cũng vậy, không ai báo cho nó là còn chỗ hay không, mà nếu ai cũng gửi hết sức thì cả mạng cùng kẹt.

**Điều khiển luồng** ở chương trước giữ cho máy nhận khỏi quá tải, còn **điều khiển tắc nghẽn** giữ cho mạng ở giữa khỏi quá tải. Bên gửi tự giữ một con số gọi là **cwnd**, tức là số gói được phép bay cùng lúc, và điều chỉnh nó dần dần:

- **Slow start**: bắt đầu khoảng 10 gói, mỗi RTT lại **gấp đôi**.
- **Congestion avoidance**: qua một ngưỡng thì tăng chậm lại.
- **Mất gói**: coi như đang nghẽn, nên giảm cwnd rồi tăng dần lại.

~ Giống như vặn vòi nước vào một cái phễu không nhìn thấy đáy. Bạn mở to dần, thấy tràn thì vặn nhỏ lại, rồi lại mở dần.

Bấm “Làm mất một gói” để xem đồ thị răng cưa nổi tiếng này.`],
      v: ['cwnd', { title: 'Cửa sổ tắc nghẽn' }] },
    { t: 'Cần gửi bao nhiêu để dùng hết đường truyền', s: 'BDP', g: 'k', d: [`
Muốn dùng hết đường truyền, lúc nào cũng phải có đủ dữ liệu đang bay để lấp đầy đường ống. Lượng đó gọi là **BDP**:

**BDP = băng thông × RTT**

Khi cửa sổ nhỏ hơn BDP, bên gửi cứ gửi một mẻ rồi lại ngồi chờ ACK, nên băng thông thì trống mà tốc độ vẫn thấp.`, python({ title: 'Vì sao đường 100 Mbps chỉ chạy 10', solo: 1, run: 'cần bay 625 KB\ncửa sổ 64 KB: 10.5 Mbps\nRTT 5 ms: 104.9 Mbps' })`
def bdp(mbps, rtt_ms):
    return mbps * 1e6 / 8 * rtt_ms / 1000

def speed(window, rtt_ms):
    return window * 8 / (rtt_ms / 1000) / 1e6

print(f"cần bay {bdp(100, 50) / 1000:.0f} KB")
print(f"cửa sổ 64 KB: {speed(65536, 50):.1f} Mbps")
print(f"RTT 5 ms: {speed(65536, 5):.1f} Mbps")`, `
Với cùng một cửa sổ, RTT giảm 10 lần thì tốc độ tăng 10 lần. Đây là thêm một lý do để đặt server gần người dùng.`],
      v: ['tabs', { title: 'Ống dài, đường 100 Mbps, RTT 50 ms', tabs: [
        { name: 'Cửa sổ 64 KB', s: { n: 1 }, n: 'Ống gần như rỗng. Bên gửi đẩy đi một mẻ rồi chờ, nên chỉ được khoảng **10 Mbps**.' },
        { name: '312 KB', s: { n: 5 }, n: 'Ống đầy một nửa nên được khoảng **50 Mbps**.' },
        { name: '625 KB', s: { n: 10 }, n: 'Dữ liệu đầy ống, đúng bằng BDP, nên dùng hết **100 Mbps**.' }] }] },
    { t: 'CUBIC, BBR và hàng đợi quá dài', s: 'CUBIC và BBR', g: 'k', d: [`
Có nhiều thuật toán để dò tốc độ, và chỉ bên gửi cần cài. Hai thuật toán hay gặp nhất là:

- **CUBIC** là mặc định trên Linux, Windows và máy Apple. Nó dựa vào **mất gói**, tăng tới khi mất thì lùi 30%.
- **BBR** của Google tự **đo** băng thông và RTT rồi gửi vừa đúng chừng đó, không đợi tới lúc mất gói. Nó có lợi thế rõ trên những đường hay rơi gói lẻ tẻ.

Dựa vào mất gói có một mặt trái. Khi router có hàng đợi rất dài thì gói không mất, chỉ **xếp hàng**, nên ping tăng từ 20 lên 500 ms mỗi khi có người tải tệp lớn. Hiện tượng này gọi là **bufferbloat**. Router đời mới chữa bằng cách xếp hàng thông minh hơn, như **fq_codel** hoặc **CAKE**.

! Bộ đệm lớn hơn không phải lúc nào cũng tốt. Nó giữ cho gói khỏi mất, nhưng cũng giấu luôn tín hiệu “đang nghẽn” mà CUBIC cần để lùi lại.`],
      v: ['timeline', { title: 'Gọi video khi nhà đang tải tệp', unit: 'nhịp', keys: { run: 'Tệp lớn', wait: 'Xếp hàng', other: 'Gói cuộc gọi' }, modes: [
        { name: 'Một hàng dài', lanes: [{ n: 'Tệp lớn', segs: [[0, 8, 'đã xếp hàng trước', 'run']] }, { n: 'Cuộc gọi', segs: [[0, 8, 'chờ phía sau', 'wait'], [8, 1, '', 'other']] }], note: 'Gói của cuộc gọi đứng sau cả núi gói của tệp, nên hình đứng và tiếng ngắt.' },
        { name: 'Hàng riêng cho mỗi luồng', lanes: [{ n: 'Tệp lớn', segs: [[0, 2, '', 'run'], [3, 6, '', 'run']] }, { n: 'Cuộc gọi', segs: [[0, 2, 'chờ', 'wait'], [2, 1, '', 'other']] }], note: 'fq_codel cho mỗi luồng một hàng và phục vụ xen kẽ. Tệp chỉ chậm đi một chút.' }] }] },
    { t: 'Lab: tải tệp khi mạng chậm và mất gói', s: 'Lab: mạng xấu', g: 'm', d: [`
Linux có sẵn **netem** để giả lập độ trễ và mất gói. Lab này tải 2 MB hai lần, trong đó lần sau thêm 50 ms độ trễ và 2% mất gói ở phía gửi.`, bash({ title: 'Lab netem', solo: 1, real: 'cần netem trong nhân Linux', run: 'mạng sạch: dưới 1 giây\nmạng xấu: hơn 1 giây' })`
sudo ip netns add tiem
sudo ip link add v0 type veth peer name v1 netns tiem
sudo ip addr add 10.30.0.1/24 dev v0
sudo ip link set v0 up
sudo ip -n tiem addr add 10.30.0.2/24 dev v1
sudo ip -n tiem link set v1 up
sudo ip netns exec tiem python3 -c '
import socket
server = socket.create_server(("", 9000))
for _ in range(2):
    server.accept()[0].sendall(bytes(2_000_000))' &
sleep 1
load() { python3 -c '
import socket, sys, time
start = time.time()
s = socket.create_connection(("10.30.0.2", 9000))
while s.recv(65536): pass
fast = time.time() - start < 1
print(sys.argv[1], "dưới" if fast else "hơn", "1 giây")' "$1"; }

load "mạng sạch:"
sudo ip -n tiem link set v1 gso_max_segs 1
sudo ip netns exec tiem \
  tc qdisc add dev v1 root netem delay 50ms loss 2%
load "mạng xấu:"
wait
sudo ip netns del tiem`, `
Dòng «gso_max_segs 1» bảo Linux gửi từng gói nhỏ. Mặc định, nó gộp tới 64 KB thành một khối cho nhanh, và khi đó 2% mất gói gần như không xảy ra.

Muốn thử với app của mình trên máy ảo, bạn thay «v1» bằng tên card thật và bỏ phần «ip netns exec tiem». Xong việc thì nhớ trả lại bình thường bằng «sudo tc qdisc del dev <card> root».`, from(rfcs(5681, 'điều khiển tắc nghẽn', 6928, 'bắt đầu với 10 gói', 9438, 'CUBIC', 8290, 'fq_codel'), links('https://datatracker.ietf.org/doc/draft-ietf-ccwg-bbr/', 'BBR, bản nháp IETF'))] }],
  quiz: [
    { q: 'Điều khiển luồng và điều khiển tắc nghẽn khác nhau thế nào?', a: ['Một cái bảo vệ máy nhận, một cái bảo vệ mạng', 'Giống nhau', 'Một cái cho UDP'], c: 0, w: 'rwnd là do bên nhận báo, còn cwnd là do bên gửi tự ước lượng.' },
    { q: 'Đường 1 Gbps, RTT 20 ms. Cần bao nhiêu dữ liệu đang bay?', a: ['250 KB', '2,5 MB', '20 MB'], c: 1, w: '1.000.000.000 / 8 × 0,02 = 2.500.000 byte.' },
    { q: 'Trong slow start, cwnd thay đổi thế nào?', a: ['Cộng 1 mỗi giây', 'Gấp đôi mỗi RTT', 'Giữ nguyên'], c: 1, w: 'Tên là “slow” nhưng thật ra nó tăng rất nhanh.' },
    { q: 'Ping tăng vọt mỗi khi có người tải tệp. Bạn nghi điều gì?', a: ['Hàng đợi ở router quá dài', 'DNS', 'Địa chỉ IP trùng'], c: 0, w: 'Hiện tượng này gọi là bufferbloat.' },
    { q: 'Tải một tệp 20 KB từ server ở xa. Vì sao đo ra tốc độ thấp hơn nhiều so với tải tệp 2 GB?', a: ['Server ưu tiên tệp lớn', 'Tệp nhỏ tải xong khi slow start còn chưa kịp tăng tốc', 'Tệp nhỏ bị nén'], c: 1, w: 'Kết nối mới nào cũng bắt đầu với khoảng 10 gói. Vì vậy dùng lại một kết nối đã tăng tốc sẵn có lợi hơn mở kết nối mới.' }]
},
{
  id: 'quic', name: 'QUIC', sum: 'Giao thức vận chuyển đời mới, chạy trên UDP và là nền của HTTP/3.',
  steps: [
    { t: 'QUIC ra đời để sửa điều gì ở TCP', s: 'Vì sao có QUIC', g: 'v', d: [`
Web dùng TCP rồi thêm TLS để mã hoá, và vì hai lớp này tách rời nên phải **bắt tay hai lần**. Muốn sửa TCP lại rất khó, vì nó nằm trong hệ điều hành, và vô số thiết bị giữa đường chỉ chấp nhận TCP đúng kiểu cũ.

**QUIC** chọn lối khác. Nó chạy trên **UDP**, tự làm lấy mọi việc mà TCP làm, và gộp luôn mã hoá vào trong. Vì nằm trong ứng dụng nên chỉ cần trình duyệt cập nhật là có bản mới. UDP ở đây chỉ là lớp vỏ, còn QUIC vẫn gửi lại gói mất, vẫn điều khiển tắc nghẽn, dữ liệu vẫn tới đủ và đúng thứ tự.

Người ta không tạo hẳn một giao thức mới ngang hàng với UDP, vì nhiều router và firewall chỉ cho TCP và UDP đi qua. Khoác áo UDP là cách duy nhất để đi được khắp nơi ngay hôm nay.`],
      v: ['ladder', { title: 'Mất bao lâu mới gửi được yêu cầu đầu tiên', cols: [['Khách', 'phone'], ['Tiệm', 'server']], modes: [
        { name: 'TCP + TLS 1.3', rtt: [[0, 1, '1 RTT'], [2, 3, '1 RTT']], rows: [
          [0, 1, 'SYN', 'ask', 'Lượt thứ nhất dành cho TCP.', [['Đã tốn', '0 RTT']]],
          [1, 0, 'SYN-ACK', 'ans', 'TCP xong.', [['Đã tốn', '1 RTT']]],
          [0, 1, 'Client Hello', 'ask', 'Lượt thứ hai dành cho TLS.', [['Đã tốn', '1 RTT']]],
          [1, 0, 'Server Hello, chứng chỉ', 'ans', 'TLS xong.', [['Đã tốn', '2 RTT']]],
          [0, 1, 'GET /', 'safe', 'Giờ mới gửi được yêu cầu.', [['Đã tốn', '2 RTT', 1]]]] },
        { name: 'QUIC', rtt: [[0, 1, '1 RTT']], rows: [
          [0, 1, 'mở kết nối + Client Hello', 'ask', 'Hai việc trong một lượt.', [['Đã tốn', '0 RTT']]],
          [1, 0, 'đồng ý + Server Hello', 'ans', 'Xong cả hai.', [['Đã tốn', '1 RTT']]],
          [0, 1, 'GET /', 'safe', 'Nhanh hơn một lượt đi về.', [['Đã tốn', '1 RTT', 1]]]] },
        { name: 'QUIC, đã từng ghé', rows: [
          [0, 1, 'Client Hello + GET /', 'safe', 'Dùng lại khoá lần trước, gửi yêu cầu ngay: **0-RTT**. Kẻ xấu có thể phát lại gói này, nên chỉ dùng cho việc lặp lại cũng vô hại, như GET.', [['Đã tốn', '0 RTT', 1]]],
          [1, 0, 'trả lời', 'ans', 'Trả lời về sau đúng một lượt.', [['Đã tốn', '0 RTT']]]] }] }] },
    { t: 'Mất một gói không làm nghẽn cả trang', s: 'Luồng độc lập', g: 'c', d: [`
Một trang web tải nhiều tệp cùng lúc. Với HTTP/2, tất cả đi chung **một** dòng byte TCP. Khi mất một gói của tệp A, TCP giữ lại hết, kể cả gói của B và C đã tới đủ. Hiện tượng này gọi là **head-of-line blocking**.

QUIC có nhiều **luồng** (stream) bên trong một kết nối, và mỗi luồng có thứ tự riêng. Mất gói của A thì chỉ A phải chờ.

~ Giống như cả tiệm xếp chung một hàng ở quầy thu ngân, một khách tìm ví là cả hàng đứng. QUIC mở cho mỗi khách một quầy riêng.`],
      v: ['timeline', { title: 'Một gói của A bị mất', unit: 'nhịp', keys: { run: 'Đang tải', wait: 'Đã tới, bị giữ', block: 'Chờ gửi lại', other: 'Giao cho trang' }, modes: [
        { name: 'HTTP/2 trên TCP', lanes: [{ n: 'Tệp A', segs: [[0, 2, 'tải', 'run'], [2, 4, 'mất gói', 'block'], [6, 1, '', 'other']] }, { n: 'Tệp B', segs: [[0, 3, 'tải', 'run'], [3, 3, 'bị giữ', 'wait'], [6, 1, '', 'other']] }, { n: 'Tệp C', segs: [[0, 3, 'tải', 'run'], [3, 3, 'bị giữ', 'wait'], [6, 1, '', 'other']] }], note: 'B và C đã tới đủ, nhưng TCP không giao vì đứng sau chỗ trống của A.' },
        { name: 'HTTP/3 trên QUIC', lanes: [{ n: 'Tệp A', segs: [[0, 2, 'tải', 'run'], [2, 4, 'mất gói', 'block'], [6, 1, '', 'other']] }, { n: 'Tệp B', segs: [[0, 3, 'tải', 'run'], [3, 1, '', 'other']] }, { n: 'Tệp C', segs: [[0, 3, 'tải', 'run'], [3, 1, '', 'other']] }], note: 'Chỉ A phải đợi. B và C hiện lên ngay.' }] }] },
    { t: 'Đổi mạng mà không mất kết nối', s: 'Đổi mạng', g: 'c', d: [`
TCP nhận ra kết nối bằng năm giá trị, trong đó có địa chỉ IP. Khi bạn ra khỏi tiệm, điện thoại chuyển từ Wi-Fi sang 5G nên IP đổi, và **mọi kết nối TCP đều chết**.

QUIC thì nhận ra kết nối bằng **Connection ID**, một mã riêng nằm trong gói. IP đổi mà mã vẫn vậy nên việc tải cứ thế tiếp tục.

~ TCP nhận khách theo bàn đang ngồi, đổi bàn là phải gọi món lại. QUIC thì phát cho mỗi khách một thẻ số.`],
      v: ['net', { title: 'Khách bước ra khỏi tiệm', nodes: { a: [-196, 6, 'phone', 'Khách'], w: [-10, -96, 'ap', 'Wi-Fi'], g: [-10, 104, 'cloud', 'Sóng 5G'], s: [196, 6, 'server', 'Server'] }, links: ['a-w', 'w-s', 'a-g', 'g-s'], modes: [
        { name: 'TCP', frames: [
          { hot: 'w', run: ['a-w', 'w-s'], n: 'Đang tải qua Wi-Fi.', kv: [['IP nguồn', '203.0.113.5:40001', 1]] },
          { hot: 'g', cut: ['a-w'], p: [['g>s', 'IP lạ', 'bad']], n: 'IP đổi nên server không nhận ra và trả lời RST. Mọi thứ phải mở lại từ đầu.', kv: [['IP nguồn', '198.51.100.9:52011', 1]] }] },
        { name: 'QUIC', frames: [
          { hot: 'w', run: ['a-w', 'w-s'], n: 'Đang tải qua Wi-Fi.', kv: [['IP nguồn', '203.0.113.5:40001'], ['Connection ID', '7f3a', 1]] },
          { hot: 'g', cut: ['a-w'], run: ['a-g', 'g-s'], p: [['g>s', 'ID 7f3a', 'eth']], n: 'IP đổi nhưng ID vẫn được nhận ra. Server xác minh đường mới rồi cho **tải tiếp**.', kv: [['IP nguồn', '198.51.100.9:52011'], ['Connection ID', '7f3a', 1]] }] }] }] },
    { t: 'Những điều cần biết khi dùng QUIC', s: 'Khi dùng QUIC', g: 't', d: [`
Khi làm việc với QUIC, bạn sẽ gặp mấy điều sau:

- HTTP/3 dùng **UDP cổng 443**. Nếu firewall chỉ mở TCP 443 thì trình duyệt lặng lẽ quay về HTTP/2, trang vẫn chạy nhưng chậm hơn.
- Lần đầu ghé, trình duyệt thường chưa biết server có HTTP/3. Server báo cho nó bằng header «Alt-Svc», hoặc trong bản ghi DNS loại **HTTPS**.
- Khi bắt gói, bạn gần như chỉ thấy dữ liệu đã mã hoá, kể cả số thứ tự. Muốn gỡ lỗi thì phải dùng nhật ký của ứng dụng (định dạng **qlog**).
- Server tốn CPU hơn so với TCP, vì TCP đã được hệ điều hành và card mạng tối ưu mấy chục năm.

Để biết một trang dùng bản nào, bạn bật cột **Protocol** trong tab Network của trình duyệt: «h2» là HTTP/2, «h3» là HTTP/3.`, from(rfcs(9000, 'QUIC', 9001, 'TLS trong QUIC', 9002, 'mất gói và tắc nghẽn', 9114, 'HTTP/3'))],
      v: ['sorter', { title: 'Đúng về QUIC?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'QUIC chạy trên UDP nên có thể mất dữ liệu.', yes: false, why: 'QUIC tự gửi lại gói mất. UDP chỉ là lớp vỏ.' },
        { txt: 'Chặn UDP 443 thì trang web vẫn mở được.', yes: true, why: 'Trình duyệt quay về HTTP/2 trên TCP.' },
        { txt: 'Có thể tắt mã hoá của QUIC để gỡ lỗi.', yes: false, why: 'TLS 1.3 là phần bắt buộc, QUIC không có bản không mã hoá.' },
        { txt: 'Đổi từ Wi-Fi sang 5G, kết nối QUIC có thể giữ nguyên.', yes: true, why: 'Nhờ Connection ID.' }] }] }],
  quiz: [
    { q: 'QUIC tiết kiệm được gì so với TCP cộng TLS 1.3?', a: ['Băng thông', 'Một lượt đi về khi mở kết nối', 'Địa chỉ IP'], c: 1, w: 'QUIC mở kết nối và bắt tay mã hoá trong cùng một lượt.' },
    { q: 'Mất một gói của ảnh A trên HTTP/3. Ảnh B thế nào?', a: ['Cũng phải chờ', 'Vẫn hiện bình thường', 'Phải tải lại'], c: 1, w: 'Mỗi luồng có thứ tự riêng nên không phải chờ nhau.' },
    { q: 'Vì sao 0-RTT chỉ nên dùng cho GET?', a: ['Vì POST quá dài', 'Vì gói có thể bị kẻ xấu phát lại', 'Vì GET không mã hoá'], c: 1, w: 'Một lệnh đặt hàng mà bị phát lại thì thành hai đơn.' },
    { q: 'Mạng công ty chỉ mở TCP 443. Người dùng vào trang có hỗ trợ HTTP/3 thì sao?', a: ['Không vào được', 'Vào được bằng HTTP/2, không thấy khác gì ngoài chậm hơn chút', 'Trình duyệt báo lỗi chứng chỉ'], c: 1, w: 'HTTP/3 luôn chỉ là phần thêm và có đường lui về TCP, nên bạn bật nó mà không sợ mất khách.' }]
});
