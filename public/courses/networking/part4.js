part('Tầng giao vận',
{
  id: 'cong-socket', name: 'Cổng và socket', sum: 'Gói đã tới đúng máy, giờ phải tới đúng chương trình.',
  steps: [
    { t: 'Cổng đưa gói tới đúng chương trình', s: 'Cổng', g: 'k', d: [`
Địa chỉ IP đưa gói tới đúng **máy**. Nhưng trên một máy có nhiều chương trình cùng dùng mạng, nên cần thêm **cổng** (port), một số từ 0 tới 65535, để gói tới đúng **chương trình**.

~ Địa chỉ IP là địa chỉ toà nhà, còn cổng là số phòng.

Server **nghe** ở một cổng cố định, chẳng hạn web ở 443. Còn client thì được hệ điều hành cấp **một cổng tạm** bất kỳ đang rảnh. Client không cần cổng cố định vì không ai phải tìm tới nó: nó gõ cửa trước và ghi sẵn cổng của mình trong gói, server cứ theo đó mà trả lời.

Những dịch vụ quen thuộc có cổng quy ước: web **80** và **443**, SSH **22**, DNS **53**, PostgreSQL **5432**. Trên Linux, chương trình phải có quyền quản trị mới nghe được ở cổng dưới 1024.`],
      v: ['net', { title: 'Ba gói tới cùng một máy', walls: [[110, 8, 310, 134, '203.0.113.10', C.lav, 20]], size: [84, 68], nodes: { a: [-218, 6, 'pc', 'Máy bạn'], w: [24, -60, 'server', 'Web'], d: [121, -4, 'db', 'PostgreSQL'], n: [218, 52, 'none', 'Cổng 9999'] }, links: ['a-w', 'a-d', 'a-n'], name: {}, frames: [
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
Đây là hai giao thức phổ biến nhất ở tầng này, và tính cách của chúng gần như trái ngược:`, grid('Điểm so sánh|TCP|UDP', [
        ['Mở kết nối', 'Có, tốn một lượt đi về', 'Không, gửi luôn'],
        ['Gói bị mất', 'Tự gửi lại', 'Ứng dụng tự lo'],
        ['Thứ tự', 'Luôn đúng', 'Không đảm bảo'],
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
    { t: 'Nghe ở 127.0.0.1 thì máy khác không gọi được', s: 'Nghe ở địa chỉ nào', g: 'v', d: [`
Server ở bước trước chạy tốt trên máy bạn. Nhưng khi lấy điện thoại trong cùng Wi-Fi gọi vào thì nó báo từ chối, dù máy bạn không bật firewall nào cả.

Một máy có vài địa chỉ cùng lúc. «127.0.0.1» chỉ dùng **trong nội bộ máy**, còn «192.168.1.10» là địa chỉ của card mạng. Khi server nghe ở «127.0.0.1», hệ điều hành chỉ giao cho nó những gói gửi tới đúng địa chỉ đó, mà gói từ máy khác thì không bao giờ mang địa chỉ này.

Muốn nhận khách từ bên ngoài, bạn cho server nghe ở «0.0.0.0», nghĩa là mọi địa chỉ mà máy đang có. Lệnh «ss -tln» cho biết server nào đang nghe ở đâu:`, bash({ title: 'Lab: hai server, hai cách nghe', solo: 1, run: '0.0.0.0:8001\n127.0.0.1:8000' })`
sudo ip netns add lab
sudo ip -n lab link set lo up
sudo ip netns exec lab python3 -c '
import socket, time
a = socket.create_server(("127.0.0.1", 8000))
b = socket.create_server(("0.0.0.0", 8001))
time.sleep(2)' &
sleep 1
sudo ip netns exec lab ss -tlnH | awk '{print $4}' | sort
wait
sudo ip netns del lab`, `
Chương trình chạy trong container cũng hay vướng lỗi này. Ở đó «127.0.0.1» là của riêng container, nên server phải nghe ở «0.0.0.0» thì máy chủ mới chuyển gói vào được (chương 35).

! Đừng vì vậy mà lúc nào cũng dùng «0.0.0.0». Database hay trang quản trị chỉ phục vụ chính máy đó thì cứ để «127.0.0.1». Khi ấy người ngoài không có cách nào gọi tới, kể cả lúc bạn quên bật firewall.`],
      v: ['net', { title: 'Điện thoại gọi vào cổng 9000', walls: [[61, -11, 290, 240, 'Máy bạn', C.lav, -104]], size: [104, 80], nodes: { p: [-222, 102, 'phone', 'Điện thoại'], e: [-22, 72, 'switch', '192.168.1.10'], l: [-10, -86, 'none', '127.0.0.1'], v: [156, -12, 'server', 'server.py', '', 1] }, links: ['p-e', 'e-v', 'l-v'], modes: [
        { name: 'Nghe ở 127.0.0.1', frames: [{ p: [['p>e', 'tới cổng 9000', 'bad', 'trên']], cut: ['e-v'], run: ['l-v'], hot: 'l v', tag: { e: ['không ai nghe', 'bad'] }, n: 'Gói của điện thoại tới đúng máy. Nhưng ở địa chỉ 192.168.1.10 không có ai nghe cổng 9000, nên máy trả lời **từ chối**.' }] },
        { name: 'Nghe ở 0.0.0.0', frames: [{ p: [['e>v', 'tới cổng 9000', 'eth']], run: ['p-e', 'e-v', 'l-v'], hot: 'e l v', tag: { v: ['nhận được', 'fin'] }, n: 'Server nhận gói tới bất kỳ địa chỉ nào của máy, nên cả điện thoại lẫn chính máy này đều gọi được.' }] }] }] },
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
        { name: 'TCP, thêm dấu ngắt', s: { k: 2 }, n: 'Bạn tự thêm dấu xuống dòng sau mỗi đơn. Bên nhận đọc tới dấu đó thì biết đã hết một đơn.' }] }] },
    { t: 'Gửi và nhận bằng UDP', s: 'Viết với UDP', g: 'm', d: [`
Cảm biến trong lò nướng báo nhiệt độ về máy chủ mỗi giây một lần. Lỡ một số cũng không sao vì giây sau đã có số mới, nên dùng UDP là hợp. UDP không có kết nối nên cũng không có «accept», bạn chỉ gửi bằng «sendto» và nhận bằng «recvfrom».`, python({ title: 'Nhiệt độ lò nướng', solo: 1, run: 'lần 0: 180 độ, lỡ 0 số\nlần 2: 185 độ, lỡ 1 số\n0,2 giây không có tin mới' })`
import socket

oven = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
hub = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
hub.bind(("127.0.0.1", 0))
hub.settimeout(0.2)

for n, temp in enumerate([180, 182, 185]):
    if n != 1:              # giả vờ số thứ hai bị mất
        oven.sendto(f"{n} {temp}".encode(), hub.getsockname())

last = -1
try:
    while True:
        data, sender = hub.recvfrom(1024)
        n, temp = map(int, data.split())
        print(f"lần {n}: {temp} độ, lỡ {n - last - 1} số")
        last = n
except TimeoutError:
    print("0,2 giây không có tin mới")`, `
Những việc TCP vẫn làm giúp thì giờ bạn phải tự lo:

- **Đánh số** từng gói, để biết gói nào bị lỡ và gói nào tới muộn.
- **Đặt thời hạn chờ**, vì khi bên kia tắt máy thì không ai báo cho bạn.
- Giữ mỗi gói dưới khoảng **1.200 byte**, để đi qua đường nào cũng không bị chia nhỏ.
- Cho bộ đệm đủ lớn. Gọi «recvfrom(4)» với một gói 10 byte thì bạn chỉ nhận được 4 byte đầu, phần còn lại **mất luôn**.

! «sendto» gần như lúc nào cũng báo thành công. Nó chỉ cho biết gói đã rời khỏi chương trình, còn có ai nhận được hay không thì bạn không biết.`],
      v: ['ladder', { title: 'Mất một số thì sao?', cols: [['Lò nướng', 'phone'], ['Máy chủ', 'server']], rows: [
        [0, 1, '0: 180 độ', 'data', 'Gói đầu tiên đi luôn, không cần bắt tay.', [['Số mới nhất', '180']]],
        [0, -2, '1: 182 độ', 'data', 'Gói này rơi dọc đường. Không ai báo lại, nên lò nướng cũng không hay biết.', [['Số mới nhất', '180']]],
        [0, 1, '2: 185 độ', 'data', 'Máy chủ thấy số thứ tự nhảy từ 0 lên 2 nên biết mình lỡ một số. Nó dùng luôn số mới, không cần đòi lại số cũ.', [['Số mới nhất', '185', 1]]]] }] }],
  quiz: [
    { q: 'Vì sao một server phục vụ được nghìn khách trên cùng cổng 443?', a: ['Mỗi khách được chuyển sang một cổng khác', 'Kết nối được nhận ra bằng cả năm giá trị', 'Khách xếp hàng, xong người này tới người kia'], c: 1, w: 'IP nguồn hoặc cổng nguồn của mỗi khách đều khác nhau.' },
    { q: 'Bạn chạy server trên laptop. Trình duyệt trên chính laptop đó mở được, còn điện thoại trong cùng Wi-Fi thì báo từ chối. Bạn nghi gì trước?', a: ['Router Wi-Fi chặn điện thoại', 'Server đang nghe ở 127.0.0.1', 'Điện thoại chưa có địa chỉ IP'], c: 1, w: 'Nếu «ss -tln» hiện 127.0.0.1 thì chỉ chính máy đó gọi được. Cho server nghe ở 0.0.0.0 thì máy khác trong mạng mới vào được.' },
    { q: 'Bạn gọi «sendall» hai lần trên TCP. Bên kia gọi «recv» một lần thì nhận được gì?', a: ['Đúng tin thứ nhất, không hơn không kém', 'Có khi cả hai tin, có khi chỉ một phần', 'Lỗi, vì phải gọi «recv» đủ hai lần'], c: 1, w: 'TCP là một dòng byte, không giữ ranh giới giữa các lần gửi.' },
    { q: '«ConnectionRefusedError» cho biết gì?', a: ['Máy kia không tồn tại hoặc đã tắt', 'Không ai nghe ở cổng đó của máy kia', 'Tên đăng nhập hoặc mật khẩu bị sai'], c: 1, w: 'Phải có máy trả lời thì mới có lời từ chối.' },
    { q: 'Server nhận đơn bằng «recv(1024)». Chạy thử trên máy bạn thì đúng, nhưng lên mạng thật thỉnh thoảng đơn bị cụt. Vì sao?', a: ['Bộ đệm 1024 byte quá lớn nên bị cắt bớt', '«recv» chỉ trả về mẩu vừa tới của đơn', 'TCP làm mất dữ liệu khi đường truyền xấu'], c: 1, w: 'Một đơn có thể tới thành nhiều mẩu. Trên cùng một máy, dữ liệu gần như luôn tới một cục nên lỗi bị giấu đi. Bạn phải đọc tiếp cho tới dấu hết đơn hoặc tới khi đủ độ dài.' }]
},
{
  id: 'ket-noi-tcp', name: 'Vòng đời kết nối TCP', sum: 'Mở, dùng, đóng một kết nối, và những trạng thái bạn sẽ gặp khi gỡ lỗi.',
  steps: [
    { t: 'Header TCP gồm những gì', s: 'Header TCP', g: 't', d: [`
UDP chỉ cần header 8 byte, còn TCP cần ít nhất 20 byte. Lý do là TCP phải **nhớ nhiều chuyện**: đã gửi tới đâu, bên kia nhận tới đâu, còn chỗ chứa bao nhiêu. Tất cả đều được ghi trong các ô ở hình.

Hai ô dài nhất là **sequence** và **acknowledgment**. Nhờ chúng mà dữ liệu tới đủ và đúng thứ tự, cách làm thì chương 21 sẽ nói.

Các **cờ** cho biết gói này dùng để làm gì:

- **SYN** xin mở kết nối.
- **ACK** xác nhận đã nhận.
- **FIN** báo rằng mình đã gửi xong.
- **RST** cắt kết nối ngay lập tức.
- **PSH** nhắc bên nhận đưa dữ liệu cho chương trình luôn, đừng gom thêm.`],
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
Trước khi gửi dữ liệu, hai bên trao đổi **số thứ tự ban đầu** của mình. Việc này cần ba gói nên có tên tiếng Anh là **three-way handshake**, và client phải chờ đúng **một lượt đi về** (1 RTT) mới gửi được dữ liệu.

Hai gói thì không đủ, vì **mỗi bên** đều phải chắc rằng bên kia đã nghe được số của mình, mà server chỉ chắc khi nhận được gói thứ ba.

Số ban đầu được chọn sao cho khó đoán, để người ngoài không chen được gói giả vào giữa.

Trong hai gói SYN, mỗi bên còn báo **MSS**, tức là mỗi gói gửi cho mình nên chở tối đa bao nhiêu byte dữ liệu. Trên Ethernet con số này là 1.460, vì 1.500 byte của MTU phải trừ 20 byte header IP và 20 byte header TCP. Router có VPN hay PPPoE thường sửa nó nhỏ lại ngay trong gói SYN (gọi là **MSS clamping**), nên trang lớn không bị treo dù ICMP có bị chặn (chương 12).`],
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

Khi không ai trả lời, client cứ gửi lại SYN. Mấy lần đầu cách nhau một giây, về sau thì mỗi lần chờ lâu gấp đôi. Trên Linux, phải hơn **hai phút** nó mới bỏ cuộc, nên trong code thật bạn luôn phải tự đặt thời hạn.`, python({ title: 'Luôn đặt timeout', solo: 1, run: 'từ chối ngay, không phải chờ' })`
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
          [0, -2, 'SYN lần 3', 'ask', 'Lại chờ thêm một giây rồi gõ tiếp. Càng về sau, khoảng cách giữa hai lần càng dài.', [['Đã chờ', '2 giây']]],
          [0, 0, 'bỏ cuộc', 'bad', 'Không có một lời nào về. **Hãy kiểm tra firewall, địa chỉ và đường đi.**', [['Đã chờ', 'tới khi hết thời hạn', 1]]]] }] }] },
    { t: 'Kết nối để lâu không dùng thì chết lúc nào không hay', s: 'Kết nối để lâu', g: 'v', d: [`
App giữ sẵn một kết nối tới database cho đỡ phải mở lại. Buổi trưa không có khách, tới chiều thì câu truy vấn đầu tiên treo rất lâu rồi báo lỗi, còn chạy lại thì bình thường.

Khi hai bên không có gì để nói, TCP cũng **không gửi gì cả**. Trong lúc đó, những thiết bị ở giữa như NAT, firewall hay load balancer đều giữ một bảng ghi các kết nối, và dòng nào im quá lâu thì bị xoá. Chẳng hạn NAT gateway của AWS bỏ kết nối đã im 350 giây. Vậy là kết nối đứt ở giữa đường mà hai đầu vẫn tưởng còn dùng được.

Cách chữa là đều đặn gửi một gói nhỏ để giữ chỗ:

- **TCP keepalive** do hệ điều hành gửi. Nó bị tắt sẵn, và nếu chỉ bật lên thì Linux chờ tới **hai giờ** mới gửi gói đầu tiên, nên bạn phải đặt lại thời gian.
- **Ping của ứng dụng**, như ping của WebSocket (chương 25) hay câu «SELECT 1» trong thư viện database. Cách này chắc hơn, vì có trả lời tức là chương trình ở đầu kia vẫn chạy, chứ không chỉ hệ điều hành còn sống.`, python({ title: 'Đặt lại thời gian keepalive', solo: 1, run: 'im 60 giây là bắt đầu hỏi thăm' })`
import socket

s = socket.socket()
# macOS gọi tuỳ chọn này là TCP_KEEPALIVE
IDLE = getattr(socket, "TCP_KEEPIDLE", None) \
    or socket.TCP_KEEPALIVE

s.setsockopt(socket.SOL_SOCKET, socket.SO_KEEPALIVE, 1)
s.setsockopt(socket.IPPROTO_TCP, IDLE, 60)
idle = s.getsockopt(socket.IPPROTO_TCP, IDLE)
print(f"im {idle} giây là bắt đầu hỏi thăm")`],
      v: ['net', { title: 'NAT quên một kết nối', nodes: { a: [-206, 40, 'server', 'App'], n: [0, 0, 'router', 'NAT'], d: [206, -40, 'db', 'Database'] }, links: ['a-n', 'n-d'], modes: [
        { name: 'Để im', frames: [
          { p: [['a>n', 'SELECT', 'data']], run: ['a-n', 'n-d'], n: 'Buổi sáng, app gửi truy vấn đều đều. NAT có một dòng cho kết nối này.', kv: [['Bảng của NAT', 'app ↔ database', 1]] },
          { dim: 'n', n: 'Giờ nghỉ trưa không ai gửi gì. Im quá lâu nên NAT xoá dòng đó đi, và cũng chẳng báo cho ai.', kv: [['Bảng của NAT', 'trống']] },
          { p: [['a>n', 'SELECT', 'bad']], hot: 'n', tag: { n: ['không biết kết nối này', 'bad'] }, n: 'Buổi chiều, app gửi tiếp. NAT không còn dòng nào khớp nên bỏ gói, và app cứ gửi lại tới khi hết giờ chờ.', kv: [['Bảng của NAT', 'trống']] }] },
        { name: 'Có keepalive', frames: [
          { p: [['a>n', 'còn đó không?', 'ask']], run: ['a-n', 'n-d'], n: 'Suốt giờ nghỉ trưa, mỗi phút vẫn có một gói nhỏ đi qua, nên NAT thấy kết nối còn dùng và giữ lại dòng đó.', kv: [['Bảng của NAT', 'app ↔ database', 1]] },
          { p: [['n>d', 'SELECT', 'data']], run: ['a-n', 'n-d'], hot: 'd', n: 'Buổi chiều, câu truy vấn đầu tiên đi thẳng tới database như buổi sáng.', kv: [['Bảng của NAT', 'app ↔ database', 1]] }] }] }] },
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
    { q: '«Connection timed out» khác «refused» thế nào?', a: ['Hai lỗi là một, chỉ khác cách ghi', 'Timed out là không nhận được gì cả', 'Timed out là sai tên hoặc mật khẩu'], c: 1, w: 'Với refused, bạn nhận được RST trả lời. Với timed out thì chỉ có im lặng.' },
    { q: 'Server của bạn có số kết nối CLOSE-WAIT tăng mãi. Lỗi ở đâu?', a: ['Mạng chậm nên gói cuối tới trễ', 'Code trên server quên đóng socket', 'Khách không chịu đóng kết nối'], c: 1, w: 'Khách đã đóng rồi, kết nối chỉ còn chờ chương trình của bạn gọi close.' },
    { q: 'App giữ sẵn kết nối tới database. Cứ sau giờ nghỉ trưa, câu truy vấn đầu tiên treo rất lâu rồi báo lỗi, chạy lại thì được. Nên làm gì?', a: ['Tăng RAM cho máy chạy database', 'Đều đặn gửi một gói nhỏ để giữ chỗ', 'Đổi sang UDP để khỏi phải mở kết nối'], c: 1, w: 'Thiết bị ở giữa đã xoá kết nối vì nó im quá lâu. Thư viện quản lý kết nối nào cũng có tuỳ chọn để ping, hoặc để kiểm tra kết nối trước khi dùng.' },
    { q: 'App gọi API báo «Connection refused» ngay lập tức. Đồng nghiệp bảo “chắc firewall chặn”. Đúng không?', a: ['Đúng, firewall luôn trả lời như vậy', 'Ít khả năng, vì đã có máy trả lời ngay', 'Đúng, vì mạng nội bộ nào cũng có firewall'], c: 1, w: 'Firewall thường âm thầm bỏ gói, nên triệu chứng là chờ mãi rồi hết giờ. Cũng có firewall chủ động từ chối, nhưng trước hết bạn nên xem chương trình có đang nghe đúng cổng không.' }]
},
{
  id: 'tin-cay', name: 'TCP chống mất gói thế nào', sum: 'Đánh số từng byte, xác nhận đã nhận, và gửi lại đúng lúc.',
  steps: [
    { t: 'Đánh số và xác nhận dữ liệu đã nhận', s: 'Seq và ACK', g: 'c', d: [`
Mạng bên dưới có thể làm mất gói, làm lộn thứ tự, hoặc gửi trùng. TCP che hết những chuyện đó bằng một ý đơn giản là **đánh số từng byte**.

Bên gửi ghi số của byte đầu tiên trong gói. Bên nhận trả lời ACK bằng **số của byte kế tiếp mà nó đang chờ**. Chẳng hạn ACK 3001 nghĩa là “tôi đã có đủ mọi byte trước 3001”.

Con số này **cộng dồn**, nên ACK có mất cũng không sao, vì ACK sau đã bao gồm cả phần trước. Nhờ đánh số mà mọi rắc rối đều có cách xử lý:

- Gói tới sai thứ tự thì được xếp lại theo số.
- Gói tới hai lần thì bên nhận thấy số cũ và bỏ đi.
- Gói bị mất thì ACK đứng yên ở số cũ. Bên nhận còn ghi kèm những khoảng phía sau mà mình đã có, gọi là **SACK**, để bên kia chỉ phải gửi lại đúng phần thiếu.`],
      v: ['ladder', { title: 'Gửi ba gói, mỗi gói 1.000 byte', cols: [['Tiệm', 'server'], ['Khách', 'phone']], rows: [
        [0, 1, 'seq 1, 1000 byte', 'data', 'Byte 1 tới 1000.', [['Khách đã có', '1–1000']]],
        [1, 0, 'ACK 1001', 'ans', '“Đủ tới 1000, tôi chờ 1001.”', [['Khách đã có', '1–1000']]],
        [0, 1, 'seq 1001, 1000 byte', 'data', 'Gói thứ hai.', [['Khách đã có', '1–2000']]],
        [0, 1, 'seq 2001, 1000 byte', 'data', 'Gửi luôn gói thứ ba, **không cần đợi** ACK của gói trước.', [['Khách đã có', '1–3000']]],
        [1, 0, 'ACK 3001', 'ans', 'Một ACK xác nhận cho cả hai gói.', [['Khách đã có', '1–3000', 1]]]] }] },
    { t: 'Khi nào TCP gửi lại', s: 'Gửi lại', g: 'c', d: [`
Bên gửi nhận ra gói bị mất theo hai cách:

- **ACK đứng yên** trong khi những gói sau đã tới. Bên nhận cứ nhắc “tôi vẫn chờ 1001”, và theo cách cổ điển thì tới lần nhắc thứ ba, bên gửi phát lại **ngay**, gọi là **fast retransmit**. Linux bây giờ còn nhìn cả thời gian, thấy gói gửi sau đã tới một lúc mà gói này chưa tới thì coi là mất, cách này tên là **RACK**.
- **Hết giờ chờ** (RTO) mà không có ACK nào về. Linux đợi ít nhất 200 ms, và mỗi lần hỏng lại đợi **gấp đôi**.

Vì thế mất gói **cuối cùng** thường tệ hơn mất gói ở giữa, bởi phía sau không còn gói nào để bên nhận lên tiếng. TCP đời mới đỡ bớt bằng cách gửi thử lại gói cuối sau khoảng hai RTT, gọi là **TLP**, khỏi phải đợi hết giờ.

TCP đo RTT liên tục để đặt thời gian chờ cho vừa. Đặt ngắn quá thì gửi thừa, còn dài quá thì chậm.`],
      v: ['ladder', { title: 'Mất một gói', cols: [['Tiệm', 'server'], ['Khách', 'phone']], modes: [
        { name: 'Mất ở giữa', rows: [
          [0, -2, 'gói 2 bị mất', 'data', 'Gói 1 đã tới (không vẽ). Gói 2 rơi dọc đường.', [['Đã chờ thêm', '0 ms']]],
          [0, 1, 'gói 3', 'data', 'Gói 3 tới, nhưng thiếu gói 2 nên chưa giao cho ứng dụng.', [['Đã chờ thêm', '0 ms']]],
          [1, 0, 'vẫn chờ gói 2, đã có gói 3', 'ans', 'ACK trùng thứ nhất. Phần “đã có gói 3” chính là SACK.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [0, 1, 'gói 4, gói 5', 'data', 'Các gói sau vẫn tới bình thường.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [1, 0, 'vẫn chờ gói 2, hai lần nữa', 'ans', 'Đủ **ba** ACK trùng.', [['Đã chờ thêm', 'khoảng 1 RTT']]],
          [0, 1, 'gửi lại gói 2', 'safe', 'Gửi lại ngay, không đợi hết giờ.', [['Đã chờ thêm', 'khoảng 1 RTT', 1]]],
          [1, 0, 'đã đủ tới gói 5', 'ans', 'Gói 2 lấp chỗ trống, ACK nhảy một phát tới cuối.', [['Đã chờ thêm', 'khoảng 1 RTT']]]] },
        { name: 'Mất gói cuối', rows: [
          [0, -2, 'gói 5, gói cuối', 'data', 'Gói cuối cùng bị mất. Không còn gói nào phía sau.', [['Đã chờ thêm', '0 ms']]],
          [0, 0, 'chờ hết giờ', 'bad', 'Không có ACK trùng, đành đợi đồng hồ.', [['Đã chờ thêm', 'vài trăm ms', 1]]],
          [0, 1, 'gửi lại gói 5', 'safe', 'Chậm hơn hẳn, dù cũng chỉ mất một gói. Nếu máy có TLP thì gói này đã được gửi thử lại sớm hơn nhiều.', [['Đã chờ thêm', 'vài trăm ms']]]] }] }] },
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

Ô Window chỉ có 16 bit, tối đa 64 KB, quá ít cho mạng nhanh. Vì vậy có thêm tuỳ chọn **window scale**, thoả thuận lúc bắt tay, để nhân nó lên tới khoảng 1 GB.`],
      v: ['tabs', { title: 'Bộ đệm của bên nhận', tabs: [
        { name: 'Đọc kịp', s: { full: 1 }, n: 'Bộ đệm còn trống 3 ô nên báo window = 3, và bên gửi cứ gửi.' },
        { name: 'Đọc chậm', s: { full: 3 }, n: 'Chỉ còn 1 ô nên báo window = 1, và bên gửi chậm lại.' },
        { name: 'Ngừng đọc', s: { full: 4 }, n: 'Bên nhận báo window = 0 nên bên gửi **dừng hẳn** và chờ. Khi app của bạn treo và không đọc socket, bên kia sẽ thấy đúng cảnh này.' }] }] },
    { t: 'Gói nhỏ bị giữ lại 40 ms', s: 'Gói nhỏ bị giữ', g: 'v', d: [`
Bạn viết một giao thức riêng trên TCP. Hai chương trình nằm trên cùng một máy, server gần như không phải làm gì, vậy mà mỗi lượt hỏi đáp mất hơn 40 ms. Đó là do hai tính năng tiết kiệm gói đang chờ nhau:

- **Nagle** ở bên gửi. Khi còn gói chưa được xác nhận, nó giữ lại phần dữ liệu nhỏ kế tiếp, đợi gom đủ một gói đầy hoặc đợi ACK về.
- **Delayed ACK** ở bên nhận. Nó không xác nhận ngay mà nán lại chừng 40 ms, mong có câu trả lời để gửi kèm ACK trong một gói.

Khi bạn gửi một yêu cầu bằng **hai** lệnh «sendall», phần đầu đi ngay còn phần sau bị giữ để chờ ACK. Bên kia thì giữ ACK để chờ cho đủ yêu cầu. Hai bên cứ thế chờ nhau.`, python({ title: 'Đo trên Linux', run: 'gửi hai lần: hơn 40 ms\ngom một lần: dưới 1 ms\ntắt Nagle: dưới 1 ms' })`
import socket, time

def shop(conn):          # nhận đủ một dòng thì trả lời
    while data := conn.recv(100):
        if data.endswith(b"\n"):
            conn.sendall(b"ok")

def ask(parts, nodelay=0):
    s = socket.create_connection(open_shop(shop))
    s.setsockopt(socket.IPPROTO_TCP,
                 socket.TCP_NODELAY, nodelay)
    times = []
    for _ in range(30):
        start = time.time()
        for part in parts:
            s.sendall(part)
        s.recv(100)
        times.append(time.time() - start)
    ms = sorted(times)[15] * 1000   # lấy lượt ở giữa
    if ms > 40:
        return "hơn 40 ms"
    return "dưới 1 ms" if ms < 1 else f"{ms:.0f} ms"

print("gửi hai lần:", ask([b"2 banh ", b"su\n"]))
print("gom một lần:", ask([b"2 banh su\n"]))
print("tắt Nagle:", ask([b"2 banh ", b"su\n"], 1))`, `
Cách tốt nhất là **gom cả yêu cầu vào một lần gửi**, vì vừa hết chờ vừa bớt được gói. Nếu không gom được thì bạn bật «TCP_NODELAY» để tắt Nagle. Phần lớn thư viện HTTP và gRPC đã bật sẵn, nên bạn thường chỉ gặp chuyện này khi tự viết socket.`, from(rfcs(9293, 'TCP', 5681, 'gửi lại nhanh', 6298, 'tính thời gian chờ', 7323, 'window scale', 2018, 'SACK', 8985, 'RACK-TLP', 896, 'Nagle'))],
      v: ['ladder', { title: 'Một lượt hỏi đáp', cols: [['Khách', 'phone'], ['Tiệm', 'server']], modes: [
        { name: 'Gửi hai lần', rows: [
          [0, 1, '“2 bánh”', 'data', 'Lệnh «sendall» đầu tiên. Chưa có gói nào đang chờ xác nhận nên phần này đi ngay.', [['Đã mất', '0 ms']]],
          [0, 0, 'giữ “su”, chờ ACK', 'plain', 'Lệnh thứ hai. **Nagle** thấy gói trước chưa được xác nhận, nên giữ phần này lại.', [['Đã mất', '0 ms']]],
          [1, 1, 'giữ ACK 40 ms', 'plain', 'Tiệm chưa đủ yêu cầu nên chưa trả lời. **Delayed ACK** nán lại chờ để gửi kèm.', [['Đã mất', '40 ms', 1]]],
          [1, 0, 'ACK', 'ans', 'Hết kiên nhẫn, tiệm gửi ACK một mình.', [['Đã mất', '40 ms']]],
          [0, 1, '“su”', 'data', 'Có ACK rồi thì phần sau mới được đi.', [['Đã mất', '40 ms']]],
          [1, 0, 'ok', 'safe', 'Giờ tiệm mới đủ yêu cầu để trả lời.', [['Đã mất', '40 ms', 1]]]] },
        { name: 'Gom một lần', rows: [
          [0, 1, '“2 bánh su”', 'data', 'Cả yêu cầu nằm trong một gói.', [['Đã mất', '0 ms']]],
          [1, 0, 'ok, kèm ACK', 'safe', 'Tiệm trả lời luôn, ACK đi kèm trong gói đó. Đây đúng là điều mà delayed ACK mong đợi.', [['Đã mất', 'dưới 1 ms', 1]]]] }] }] }],
  quiz: [
    { q: 'ACK 3001 nghĩa là gì?', a: ['Đã nhận xong gói thứ 3001', 'Đã có đủ mọi byte trước 3001', 'Xin gửi tiếp 3001 byte nữa'], c: 1, w: 'Số trong ACK là số của byte kế tiếp mà bên nhận đang chờ.' },
    { q: 'Gói tới lộn thứ tự thì ứng dụng thấy gì?', a: ['Dữ liệu lộn xộn, phải tự xếp lại', 'Vẫn đúng thứ tự, có thể trễ chút', 'Báo lỗi, phải mở lại kết nối'], c: 1, w: 'TCP giữ dữ liệu lại cho tới khi lấp đủ chỗ trống rồi mới giao cho ứng dụng.' },
    { q: 'Vì sao mất gói cuối thường chậm hơn mất gói ở giữa?', a: ['Vì gói cuối thường to hơn các gói khác', 'Vì phía sau không còn gói nào để báo', 'Vì kết nối phải chờ hết TIME-WAIT'], c: 1, w: 'Không có gói sau thì không có ACK trùng, nên bên gửi phải đợi tới khi hết giờ chờ.' },
    { q: 'Giao thức tự viết của bạn chạy trên TCP. Hai máy nằm cạnh nhau mà lượt hỏi đáp nào cũng mất khoảng 40 ms. Bạn nghi gì trước?', a: ['Dây mạng giữa hai máy dài quá', 'Nagle và delayed ACK đang chờ nhau', 'Cửa sổ nhận quá bé nên phải gửi dần'], c: 1, w: 'Con số 40 ms rất đặc trưng, thường do mỗi yêu cầu bị gửi làm hai phần nhỏ. Bạn gom cả yêu cầu vào một lần gửi, hoặc bật TCP_NODELAY.' },
    { q: 'Server đang gửi báo cáo cho app, nhưng app treo ở một việc khác và không đọc socket. Phía server thấy gì?', a: ['Dữ liệu gửi sau cứ bị mất dần đi', 'Gửi được một lúc rồi đứng hẳn lại', 'Kết nối bị RST ngay lập tức'], c: 1, w: 'Window của app về 0 nên điều khiển luồng bắt server dừng. Server đứng lại không phải do mạng mà do bên kia không đọc.' }]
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
    { t: 'CUBIC và BBR dò tốc độ khác nhau thế nào', s: 'CUBIC và BBR', g: 'k', d: [`
Có nhiều thuật toán để dò tốc độ. Chỉ bên gửi cần cài, còn bên nhận dùng loại nào cũng được, nên đổi thuật toán trên server là mọi khách đều hưởng. Hai thuật toán hay gặp nhất là:

- **CUBIC** là mặc định trên Linux, Windows và máy Apple. Nó dựa vào **mất gói**, cứ tăng tới khi mất thì lùi 30%.
- **BBR** của Google tự **đo** băng thông và RTT rồi gửi vừa đúng chừng đó, không đợi tới lúc mất gói.

Hai cách này khác nhau rõ nhất trên đường không dây. Ở đó gói hay rơi lẻ tẻ vì sóng yếu chứ không phải vì đông, nhưng CUBIC không phân biệt được nên vẫn lùi. BBR thì ít bị ảnh hưởng hơn hẳn.

Trên Linux, bạn xem thuật toán đang dùng bằng «sysctl net.ipv4.tcp_congestion_control».`],
      v: ['tabs', { title: 'Tốc độ gửi theo thời gian', tabs: [
        { name: 'CUBIC, đường sạch', s: { k: 0 }, n: 'Nó tăng tới khi đầy đường và mất một gói, lùi 30%, rồi lại dò lên. Tính trung bình vẫn dùng được gần hết đường.' },
        { name: 'CUBIC, hay rơi gói', s: { k: 1 }, n: 'Đường vẫn rộng, gói chỉ rơi vì sóng yếu. CUBIC tưởng là nghẽn nên lùi hết lần này tới lần khác, và tốc độ tụt xuống rất thấp.' },
        { name: 'BBR, hay rơi gói', s: { k: 2 }, n: 'BBR đã đo được đường này chở bao nhiêu nên vẫn gửi chừng đó. Thỉnh thoảng nó thử nhanh hơn một chút để xem còn chỗ không.' }] }] },
    { t: 'Có người tải tệp là ping tăng vọt', s: 'Hàng đợi quá dài', g: 'v', d: [`
Cả nhà đang gọi video thì có người tải một tệp lớn, và cuộc gọi bắt đầu giật. Gói tin không hề bị mất, nhưng ping tăng từ 20 lên 500 ms.

Lý do là router có một **hàng đợi rất dài**. CUBIC chỉ lùi khi thấy mất gói, mà hàng còn chỗ thì gói không mất, chỉ đứng chờ. Vậy là tệp lớn lấp đầy cả hàng, còn gói của cuộc gọi phải đứng cuối. Hiện tượng này gọi là **bufferbloat**.

Có mấy cách để chữa:

- **Xếp hàng công bằng**, như **fq_codel** hoặc **CAKE** trong router đời mới. Mỗi luồng có một hàng riêng và được phục vụ xen kẽ.
- **Báo sớm thay vì bỏ gói**. Với **ECN**, router sắp đầy chỉ đánh dấu lên gói, bên nhận báo lại và bên gửi giảm tốc mà không mất gói nào. **L4S** đi tiếp theo hướng này để giữ độ trễ thật thấp.
- **Ưu tiên gói gấp**. Trong mạng công ty, gói thoại được đánh dấu ở ô **DSCP** của header IP để router cho đi trước. Ra tới Internet thì dấu này thường bị bỏ qua.

! Bộ đệm lớn hơn không phải lúc nào cũng tốt. Nó giữ cho gói khỏi mất, nhưng cũng giấu luôn tín hiệu “đang nghẽn” mà bên gửi cần để lùi lại.`],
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
    { q: 'Điều khiển luồng và điều khiển tắc nghẽn khác nhau thế nào?', a: ['Một bên lo cho máy nhận, một bên lo cho mạng', 'Một bên dùng cho TCP, một bên dùng cho UDP', 'Chỉ khác tên, cả hai đều làm chậm bên gửi'], c: 0, w: 'rwnd là do bên nhận báo, còn cwnd là do bên gửi tự ước lượng.' },
    { q: 'Đường 1 Gbps, RTT 20 ms. Cần bao nhiêu dữ liệu đang bay?', a: ['250 KB', '2,5 MB', '20 MB'], c: 1, w: '1.000.000.000 / 8 × 0,02 = 2.500.000 byte.' },
    { q: 'Trong slow start, cwnd thay đổi thế nào?', a: ['Cộng 1 mỗi giây', 'Gấp đôi mỗi RTT', 'Giữ nguyên'], c: 1, w: 'Tên là “slow” nhưng thật ra nó tăng rất nhanh.' },
    { q: 'Ping tăng vọt mỗi khi có người tải tệp. Bạn nghi điều gì?', a: ['Hàng đợi ở router nhà quá dài', 'DNS server trả lời chậm đi', 'Hai máy trùng địa chỉ IP'], c: 0, w: 'Hiện tượng này gọi là bufferbloat.' },
    { q: 'Tải một tệp 20 KB từ server ở xa. Vì sao đo ra tốc độ thấp hơn nhiều so với tải tệp 2 GB?', a: ['Server ưu tiên băng thông cho tệp lớn', 'Tệp tải xong khi chưa kịp tăng tốc', 'Tệp nhỏ phải nén rồi mới gửi đi được'], c: 1, w: 'Kết nối mới nào cũng bắt đầu với khoảng 10 gói rồi mới tăng dần. Vì vậy dùng lại một kết nối đã tăng tốc sẵn có lợi hơn mở kết nối mới.' }]
},
{
  id: 'quic', name: 'QUIC', sum: 'Giao thức vận chuyển đời mới, chạy trên UDP và là nền của HTTP/3.',
  steps: [
    { t: 'QUIC ra đời để sửa điều gì ở TCP', s: 'Vì sao có QUIC', g: 'v', d: [`
Web dùng TCP rồi thêm TLS để mã hoá (chương 27), và vì hai lớp này tách rời nên phải **bắt tay hai lần**. Muốn sửa TCP lại rất khó, vì nó nằm trong hệ điều hành, và vô số thiết bị giữa đường chỉ chấp nhận TCP đúng kiểu cũ.

**QUIC** chọn lối khác. Nó chạy trên **UDP**, tự làm lấy mọi việc mà TCP làm, và gộp luôn mã hoá vào trong. Vì nằm trong ứng dụng nên chỉ cần trình duyệt cập nhật là có bản mới. UDP ở đây chỉ là lớp vỏ, còn QUIC vẫn gửi lại gói mất, vẫn điều khiển tắc nghẽn, dữ liệu vẫn tới đủ và đúng thứ tự.

Người ta không tạo hẳn một giao thức mới ngang hàng với UDP, vì nhiều router và firewall chỉ cho TCP và UDP đi qua. Đi nhờ trong UDP gần như là cách duy nhất để chạy được ở khắp nơi ngay hôm nay.`],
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
          [0, 1, 'Client Hello + GET /', 'safe', 'Dùng lại khoá lần trước, gửi yêu cầu ngay: **0-RTT**. Kẻ xấu có thể phát lại gói này, nên chỉ dùng cho việc lặp lại cũng vô hại, như xin xem một trang.', [['Đã tốn', '0 RTT', 1]]],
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

TCP cũng có phần mở rộng **MPTCP**, cho một kết nối chạy trên cả Wi-Fi lẫn 5G cùng lúc. Có điều cả hai đầu đều phải hỗ trợ, nên bạn ít gặp nó hơn QUIC.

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

Để biết một trang dùng bản nào, bạn bật cột **Protocol** trong tab Network của trình duyệt: «h2» là HTTP/2, «h3» là HTTP/3.`, from(rfcs(9000, 'QUIC', 9001, 'TLS trong QUIC', 9002, 'mất gói và tắc nghẽn', 9114, 'HTTP/3', 8684, 'MPTCP'))],
      v: ['sorter', { title: 'Đúng về QUIC?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'QUIC chạy trên UDP nên có thể mất dữ liệu.', yes: false, why: 'QUIC tự gửi lại gói mất. UDP chỉ là lớp vỏ.' },
        { txt: 'Chặn UDP 443 thì trang web vẫn mở được.', yes: true, why: 'Trình duyệt quay về HTTP/2 trên TCP.' },
        { txt: 'Có thể tắt mã hoá của QUIC để gỡ lỗi.', yes: false, why: 'TLS 1.3 là phần bắt buộc, QUIC không có bản không mã hoá.' },
        { txt: 'Đổi từ Wi-Fi sang 5G, kết nối QUIC có thể giữ nguyên.', yes: true, why: 'Nhờ Connection ID.' }] }] }],
  quiz: [
    { q: 'QUIC tiết kiệm được gì so với TCP cộng TLS 1.3?', a: ['Một nửa băng thông khi tải tệp', 'Một lượt đi về mỗi khi mở kết nối', 'Một địa chỉ IP cho mỗi máy'], c: 1, w: 'QUIC mở kết nối và bắt tay mã hoá trong cùng một lượt.' },
    { q: 'Mất một gói của ảnh A trên HTTP/3. Ảnh B thế nào?', a: ['Phải chờ tới khi A xong', 'Vẫn hiện bình thường', 'Phải tải lại từ đầu'], c: 1, w: 'Mỗi luồng có thứ tự riêng nên không phải chờ nhau.' },
    { q: 'App đặt bánh muốn nhanh nên gửi luôn đơn hàng bằng 0-RTT. Có gì không ổn?', a: ['Đơn hàng dài quá, 0-RTT không chở nổi', 'Kẻ xấu phát lại được, tiệm nhận hai đơn', 'Đơn hàng đi trên mạng mà không được mã hoá'], c: 1, w: 'Dữ liệu 0-RTT vẫn được mã hoá nên không ai đọc được, nhưng ai chép lại nguyên gói thì gửi lại được. Vì vậy chỉ nên dùng nó để xem trang, còn đặt hàng thì chờ thêm một lượt.' },
    { q: 'Mạng công ty chỉ mở TCP 443. Người dùng vào trang có hỗ trợ HTTP/3 thì sao?', a: ['Không vào được, vì HTTP/3 cần UDP', 'Vẫn vào được, trình duyệt dùng HTTP/2', 'Vào được, nhưng bị báo lỗi chứng chỉ'], c: 1, w: 'HTTP/3 luôn chỉ là phần thêm và có đường lui về TCP, nên bạn bật nó mà không sợ mất khách.' }]
});
