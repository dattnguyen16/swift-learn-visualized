part('Mạng cục bộ',
{
  id: 'ethernet', name: 'Ethernet và địa chỉ MAC', sum: 'Dây nào chạy được bao nhanh, và bên trong một frame có những gì.',
  steps: [
    { t: 'Chọn dây theo tốc độ và khoảng cách', s: 'Dây và sóng', g: 't', d: [`
Tầng dưới cùng biến bit thành tín hiệu: điện trong dây đồng, ánh sáng trong cáp quang, sóng radio trong Wi-Fi. Khi chọn dây, bạn chủ yếu cân nhắc **tốc độ** và **khoảng cách**.`, grid('Loại|Tốc độ thường gặp|Khoảng cách|Dùng ở đâu', [
        ['Cat5e', '1 Gbps', '100 m', 'Nhà, văn phòng'],
        ['Cat6', '1 Gbps, lên 10 Gbps nếu ngắn hơn khoảng 55 m', '100 m', 'Văn phòng'],
        ['Cat6a', '10 Gbps', '100 m', 'Phòng máy'],
        ['Quang đa mode', '10 tới 100 Gbps', 'Vài trăm mét', 'Trong một toà nhà'],
        ['Quang đơn mode', '10 tới 400 Gbps và hơn', 'Hàng chục km', 'Giữa các toà nhà, nhà mạng']]), `
Với dây đồng, quá 100 m thì tín hiệu yếu dần và lỗi nhiều hơn. Muốn đi xa hơn, bạn phải đặt thêm switch ở giữa hoặc chuyển sang cáp quang.

Khi bạn cắm dây, hai đầu tự thoả thuận tốc độ cao nhất mà cả hai cùng chạy được. Nếu cổng nào cũng 1 Gbps mà máy chỉ báo 100 Mbps thì thường là dây hỏng, vì 1 Gbps cần đủ bốn đôi lõi còn 100 Mbps chỉ cần hai đôi.

Dây đồng còn chở được cả điện cho thiết bị ở đầu kia, gọi là **PoE**. Nhờ vậy camera hay bộ phát Wi-Fi gắn trên trần chỉ cần kéo tới đúng một sợi dây mạng.`],
      v: ['decide', { title: 'Chọn dây cho tiệm', nodes: {
        start: { q: 'Đoạn dây có dài hơn 100 m không?', y: 'far', n: 'near' },
        far: { q: 'Đoạn dây có dài hơn khoảng nửa cây số, hoặc sang một toà nhà khác ở xa không?', y: 'sm', n: 'mm' },
        sm: { r: 'Quang đơn mode', d: 'Loại này chạy được hàng chục km. Nhà mạng kéo tới tiệm cũng bằng loại này.' },
        mm: { r: 'Quang đa mode', d: 'Loại này đi được vài trăm mét, và thiết bị hai đầu rẻ hơn đơn mode.' },
        near: { q: 'Cần tới 10 Gbps?', y: 'c6a', n: 'c5e' },
        c6a: { r: 'Cat6a', d: 'Cáp này giữ được 10 Gbps đủ 100 m. Nếu đoạn dây ngắn thì Cat6 cũng đạt.' },
        c5e: { r: 'Cat5e hoặc Cat6', d: 'Cáp này đủ cho 1 Gbps. Nếu đi dây mới trong tường thì bạn nên chọn Cat6 trở lên, vì công kéo dây đắt hơn dây.' } } }] },
    { t: 'Địa chỉ MAC dùng để làm gì', s: 'Địa chỉ MAC', g: 'k', d: [`
Mỗi card mạng có một **địa chỉ MAC** dài 48 bit, viết thành sáu cặp hex như «3c:22:fb:12:34:56». Trong một mạng cục bộ, hay gọi tắt là **LAN**, frame được giao theo địa chỉ này.

- Ba byte đầu thường cho biết **hãng sản xuất**.
- «ff:ff:ff:ff:ff:ff» là địa chỉ **broadcast**, gửi cho mọi máy trong mạng cục bộ.
- Điện thoại và laptop đời mới hay dùng **MAC ngẫu nhiên** cho từng mạng Wi-Fi, để cửa hàng không nhận ra bạn khi bạn quay lại.

~ MAC giống như tên gọi trong tiệm. Ở trong tiệm, gọi “Lan ơi!” là ai cũng biết, còn ra ngoài phố thì phải có địa chỉ nhà.

Có thể bạn thắc mắc đã có IP rồi sao còn cần MAC. IP cho biết **đích cuối cùng**, còn MAC chỉ ra thiết bị nhận ở **chặng này**, và nó có sẵn từ lúc máy chưa có IP. Nhờ tách đôi như vậy, cùng một gói IP đi được qua Wi-Fi, dây đồng rồi cáp quang, mỗi chặng giao theo cách riêng. Khi gói đã ra khỏi router đầu tiên thì không ai còn thấy địa chỉ MAC của bạn nữa.`],
      v: ['tabs', { title: 'Đọc một địa chỉ MAC', tabs: [
        { name: 'Card thật', s: { a: '3c:22:fb', b: '12:34:56', t: 'Hãng' }, n: 'Nửa đầu là mã hãng, nửa sau là số riêng của card.' },
        { name: 'Ngẫu nhiên', s: { a: 'da:a1:19', b: '7e:02:c4', t: 'Tự đặt' }, n: 'Khi chữ số thứ hai là **2, 6, a** hoặc **e**, địa chỉ này do phần mềm tự đặt chứ không phải của hãng.' },
        { name: 'Broadcast', s: { a: 'ff:ff:ff', b: 'ff:ff:ff', t: 'Mọi máy' }, n: 'Cả 48 bit đều là 1, và máy nào nhận được cũng phải đọc.' }] }] },
    { t: 'Một frame gồm những phần nào', s: 'Một frame', g: 'c', d: [`
Một frame Ethernet có năm phần, bạn bấm vào từng ô để xem.

Phần dữ liệu tối đa là **1.500 byte**, con số này gọi là **MTU**. Nó quyết định gói IP được phép lớn cỡ nào (chương 12). Trong phòng máy, người ta có khi nâng lên khoảng 9.000 byte để chép tệp lớn cho nhanh, gọi là **jumbo frame**, nhưng khi đó mọi thiết bị trên đường phải cùng đặt như nhau.

**FCS** là một con số tính ra từ mọi byte trong frame, chỉ cần một bit bị đổi là kết quả khác hẳn. Nó giúp phát hiện lỗi chứ không sửa được lỗi. Frame hỏng bị **bỏ luôn**, không ai báo lại mà cũng không ai gửi lại, phần gửi lại là việc của TCP. Ethernet làm vậy vì dây rất ít khi lỗi, để tầng trên lo thì switch đơn giản và nhanh hơn. Còn Wi-Fi lỗi nhiều hơn hẳn nên phải tự gửi lại (chương 9).`, from(links('https://standards.ieee.org/ieee-get-program/', 'IEEE 802.3, tải miễn phí qua chương trình IEEE GET'))],
      v: ['fields', { title: 'Frame Ethernet', wide: 96, h: 70, rows: [
        ['MAC đích', 48, '3c:22:fb:12:34:56', 'Ai trong mạng cục bộ nhận frame này. Đứng **đầu tiên** để switch quyết định thật sớm.', 'ask'],
        ['MAC nguồn', 48, 'a4:83:e7:9b:01:22', 'Ai gửi. Switch dùng ô này để **học** máy nào nằm ở cổng nào.', 'eth'],
        ['Type', 16, '0x0800', 'Bên trong là gì: «0x0800» là IPv4, «0x86dd» là IPv6, «0x0806» là ARP.', 'ans'],
        ['Dữ liệu', 48, 'một gói IP', 'Thường là một gói IP. Ngắn hơn 46 byte thì được độn thêm cho đủ. Ô này không vẽ đúng tỉ lệ.', 'data', '46 tới 1.500 byte'],
        ['FCS', 32, '0x1c291ca3', 'Mã kiểm lỗi tính từ toàn bộ frame. Bên nhận tính lại, lệch là bỏ.', 'plain']] }] },
    { t: 'Đọc header Ethernet bằng Python', s: 'Tự đọc frame', g: 'm', d: [`
Wireshark thật ra cũng chỉ làm đúng việc này, tức là cắt dãy byte theo vị trí đã quy ước. Mười bốn byte đầu tiên là header Ethernet.

Hàm «struct.unpack» cắt giúp bạn theo một mẫu. Trong mẫu, «6s» là 6 byte, «H» là số 2 byte, còn «!» là thứ tự byte dùng trên mạng, tức là byte lớn đi trước.`],
      v: ['trace', { title: 'Đọc header Ethernet', code: python({ solo: 1, run: 'đến  3c:22:fb:12:34:56\ntừ   a4:83:e7:9b:01:22\nkiểu IPv4' })`
import struct

frame = bytes.fromhex(
    "3c22fb123456" "a483e79b0122" "0800" "4500003c")
dst, src, kind = struct.unpack("!6s6sH", frame[:14])
names = {0x0800: "IPv4", 0x86DD: "IPv6", 0x0806: "ARP"}
print("đến ", dst.hex(":"))
print("từ  ", src.hex(":"))
print("kiểu", names[kind])`, frames: [
        { l: [3, 4], s: { cut: 0 }, n: 'Đây là phần đầu của một frame thật viết bằng hex, nhìn vào chưa biết đâu là đâu.' },
        { l: [5], s: { cut: 3 }, n: 'Ta cắt theo quy ước 6 byte, 6 byte, 2 byte, tổng cộng 14 byte.' },
        { l: [7], s: { cut: 3, on: 0 }, o: 'đến  3c:22:fb:12:34:56', n: 'Sáu byte đầu là MAC đích.' },
        { l: [8], s: { cut: 3, on: 1 }, o: 'từ   a4:83:e7:9b:01:22', n: 'Sáu byte tiếp là MAC nguồn.' },
        { l: [6, 9], s: { cut: 3, on: 2 }, o: 'kiểu IPv4', n: '«0800» nghĩa là phần còn lại là một gói IPv4. Byte tiếp theo là «45», bắt đầu bằng 4, đúng là phiên bản 4.' }] }] }],
  quiz: [
    { q: 'Frame bị hỏng dọc đường thì Ethernet làm gì?', a: ['Xin máy kia gửi lại', 'Tự sửa lại nhờ FCS', 'Bỏ đi, không báo ai'], c: 2, w: 'FCS chỉ giúp phát hiện lỗi, còn gửi lại là việc của tầng trên như TCP.' },
    { q: 'Địa chỉ «ff:ff:ff:ff:ff:ff» dùng để làm gì?', a: ['Gửi cho router để ra Internet', 'Gửi cho mọi máy trong mạng cục bộ', 'Gửi ngược lại cho chính mình'], c: 1, w: 'Đó là địa chỉ broadcast, máy nào trong mạng cục bộ cũng nhận.' },
    { q: 'Web server ở nước ngoài có biết MAC của máy bạn không?', a: ['Có, vì nó nằm trong header của mọi gói', 'Không, router đầu tiên đã thay nó', 'Có, nếu web server dùng HTTPS'], c: 1, w: 'Địa chỉ MAC chỉ được dùng trong một mạng cục bộ.' },
    { q: 'EtherType là «0x0806». Bên trong là gì?', a: ['IPv4', 'IPv6', 'ARP'], c: 2, w: 'Đây là giao thức giúp tìm MAC từ IP, bạn sẽ học ở chương 7.' },
    { q: 'Cửa hàng đếm khách quen bằng MAC của điện thoại. Mấy năm nay số “khách mới” tăng vọt. Vì sao?', a: ['Điện thoại đời mới dùng MAC ngẫu nhiên', 'Hết địa chỉ MAC nên hãng phải dùng lại', 'Router đổi MAC của khách mỗi lần vào'], c: 0, w: 'Vẫn là điện thoại đó nhưng hiện ra với địa chỉ khác. Mục đích chính là không cho ai nhận ra người dùng qua card mạng.' }]
},
{
  id: 'switch', name: 'Switch', sum: 'Switch tự học máy nào nằm ở cổng nào mà không cần ai cấu hình.',
  steps: [
    { t: 'Switch tự học máy nào ở cổng nào', s: 'Tự học', g: 'c', d: [`
Bạn cắm bốn máy vào một switch mới tinh thì chúng nói chuyện được với nhau ngay, không cần cài đặt gì. Switch tự học theo ba quy tắc:

- **Học**: frame đi vào cổng nào thì ghi lại MAC **nguồn** kèm số cổng đó.
- **Chuyển tiếp**: nếu MAC **đích** đã có trong bảng thì chỉ gửi ra đúng cổng đó.
- **Flood**: nếu chưa biết MAC đích, hoặc đó là broadcast, thì gửi ra mọi cổng trừ cổng vừa nhận.

Bạn rút dây cắm sang cổng khác thì máy vẫn chạy, vì ngay frame đầu tiên nó gửi đi đã cho switch biết cổng mới. Còn máy nào im lặng quá lâu, thường là **300 giây**, thì bị xoá khỏi bảng.

Bạn thử gửi từ A tới B, rồi từ B tới A, và xem lần thứ hai khác gì lần đầu.`],
      v: ['learn', { title: 'Cho switch học' }] },
    { t: 'Viết một switch bằng Python', s: 'Viết bằng Python', g: 'm', d: [`
Cả ba quy tắc trên chỉ cần vài dòng code. Bảng MAC đơn giản là một «dict» từ địa chỉ sang số cổng.`],
      v: ['trace', { title: 'Switch tí hon', code: python({ solo: 1, run: '[2, 3, 4]\n[1]\n[2]' })`
class Switch:
    def __init__(self, ports):
        self.ports = ports
        self.table = {}

    def receive(self, port, src, dst):
        self.table[src] = port          # học
        if dst in self.table:           # chuyển tiếp
            return [self.table[dst]]
        return [p for p in self.ports if p != port]

sw = Switch([1, 2, 3, 4])
print(sw.receive(1, "A", "B"))
print(sw.receive(2, "B", "A"))
print(sw.receive(1, "A", "B"))`, frames: [
        { l: [12], s: { t: [], out: [] }, n: 'Switch bốn cổng, bảng trống.' },
        { l: [13, 7], s: { t: ['A:1'], out: [] }, n: 'A gửi cho B từ cổng 1. Việc đầu tiên là ghi lại A ở cổng 1.' },
        { l: [10], s: { t: ['A:1'], out: [2, 3, 4] }, o: '[2, 3, 4]', n: 'Switch chưa biết B ở đâu nên flood.' },
        { l: [14, 7, 8, 9], s: { t: ['A:1', 'B:2'], out: [1] }, o: '[1]', n: 'B trả lời. Switch học thêm được B ở cổng 2, và vì đã biết A nên chỉ gửi ra cổng 1.' },
        { l: [15, 8, 9], s: { t: ['A:1', 'B:2'], out: [2] }, o: '[2]', n: 'Lần này switch biết cả hai nên không làm phiền ai.' }] }] },
    { t: 'Hub, switch và miền broadcast', s: 'Miền broadcast', g: 'k', d: [`
Thiết bị đời cũ tên là **hub** luôn gửi ra mọi cổng, và khi hai máy nói cùng lúc thì tín hiệu đụng nhau. Switch cho mỗi cổng một đường riêng nên hết va chạm, và người ta nói mỗi cổng là một **miền va chạm**.

Nhưng broadcast thì vẫn đi tới mọi máy. Nhóm máy cùng nhận một broadcast gọi là **miền broadcast**. Càng đông máy thì càng nhiều broadcast, mà máy nào cũng phải dừng lại đọc. Muốn chia nhỏ miền này, bạn cần **router** hoặc **VLAN** (chương 8).

~ Gọi “Lan ơi!” trong tiệm ba người thì ổn. Trong hội trường nghìn người, ai cũng phải quay lại nhìn.

Vì switch chỉ gửi ra đúng cổng, nên khi mở Wireshark ở máy C, bạn **không thấy** A và B nói chuyện với nhau. Bạn chỉ thấy gói của chính mình và broadcast.`],
      v: ['net', { title: 'Broadcast đi tới đâu', size: [98, 78], nodes: { a: [-212, -82, 'pc', 'Máy A'], b: [-212, 86, 'pc', 'Máy B'], s: [-92, 2, 'switch', 'Switch 1'], r: [30, 2, 'router', 'Router'], t: [132, -78, 'switch', 'Switch 2'], c: [214, 40, 'pc', 'Máy C'] }, links: ['a-s', 'b-s', 's-r', 'r-t', 't-c'], modes: [
        { name: 'Broadcast từ A', frames: [{ p: [['b', 'broadcast', 'ask'], ['r', 'broadcast', 'ask']], hot: 'a b r s', run: ['a-s', 'b-s', 's-r'], n: 'Máy B và router đều nhận được. **Router chặn lại**, nên máy C không nghe thấy gì.', kv: [['Miền broadcast', 'A, B, cổng trái của router']] }] },
        { name: 'A gửi cho B', frames: [{ p: [['b', 'frame', 'eth']], hot: 'a b s', run: ['a-s', 'b-s'], n: 'Switch đã học được B ở đâu nên chỉ B nhận.', kv: [['Nhận được', 'chỉ máy B']] }] },
        { name: 'A gửi cho C', frames: [{ p: [['c', 'packet', 'ip']], hot: 'a s r t c', run: ['a-s', 's-r', 'r-t', 't-c'], n: 'C nằm ở miền broadcast khác nên phải đi qua router bằng địa chỉ IP.', kv: [['Nhận được', 'máy C, qua router']] }] }] }] }],
  quiz: [
    { q: 'Switch học từ ô nào của frame?', a: ['MAC đích', 'MAC nguồn', 'IP nguồn'], c: 1, w: 'Frame đi vào từ cổng 3 có MAC nguồn X thì chắc chắn X nằm phía cổng 3.' },
    { q: 'Switch chưa biết MAC đích thì làm gì?', a: ['Bỏ frame vì không biết gửi đâu', 'Hỏi router xem máy đó ở cổng nào', 'Gửi ra mọi cổng, trừ cổng vừa nhận'], c: 2, w: 'Khi máy đích trả lời, switch cũng học được nó nằm ở cổng nào.' },
    { q: 'Thiết bị nào chặn broadcast?', a: ['Hub', 'Switch thường', 'Router'], c: 2, w: 'Broadcast không đi qua được router, nên mỗi cổng router là một miền broadcast riêng.' },
    { q: 'Bạn mở Wireshark trên laptop cắm chung switch để xem máy tính tiền gửi gì, nhưng chỉ thấy broadcast. Vì sao?', a: ['Máy tính tiền đã mã hoá mọi gói nó gửi', 'Switch không gửi gói đó sang cổng laptop', 'Wireshark chỉ đọc được broadcast trên dây'], c: 1, w: 'Switch đã học máy tính tiền nằm ở cổng nào nên chỉ gửi ra đúng cổng đó. Muốn xem, bạn bắt gói ngay trên máy đó, hoặc nhờ switch chép lưu lượng sang một cổng khác (port mirroring).' }]
},
{
  id: 'arp', name: 'ARP và gateway', sum: 'Đã biết IP rồi thì làm sao tìm ra MAC để gửi frame.',
  steps: [
    { t: 'Tìm địa chỉ MAC của một máy bằng ARP', s: 'Hỏi MAC', g: 'c', d: [`
Chương trình chỉ biết **IP** của máy kia, nhưng muốn gửi frame thì phải có **MAC**. **ARP** là giao thức giúp tìm MAC từ IP:

- Máy hỏi gửi **broadcast**: “Ai giữ 192.168.1.20? Báo cho 192.168.1.10.”
- Máy giữ IP đó trả lời **riêng** cho người hỏi, kèm MAC của mình.
- Người hỏi ghi vào **bảng ARP** để lần sau khỏi hỏi lại.

~ Có thùng bánh gửi “chị Lan”, người giao đứng giữa tiệm hỏi to “Ai là Lan?”, và chỉ Lan giơ tay.`],
      v: ['net', { title: 'A muốn gửi cho B', nodes: { a: [-200, -70, 'pc', '192.168.1.10'], b: [200, -70, 'pc', '192.168.1.20'], c: [0, 104, 'pc', '192.168.1.30'], s: [0, -26, 'switch', 'Switch'] }, links: ['a-s', 's-b', 's-c'], frames: [
        { hot: 'a', n: 'A có gói cho 192.168.1.20 nhưng bảng ARP trống.', kv: [['Bảng ARP của A', 'trống']] },
        { p: [['s>b', 'Ai là .20?', 'ask'], ['s>c', 'Ai là .20?', 'ask']], hot: 'a s', run: ['a-s', 's-b', 's-c'], n: 'A gửi **broadcast**, và switch chuyển ra mọi cổng.', kv: [['MAC đích', 'ff:ff:ff:ff:ff:ff', 1], ['Bảng ARP của A', 'trống']] },
        { p: [['s>a', 'Là tôi: 3c:22…', 'ans']], hot: 'b', run: ['a-s', 's-b'], n: 'B nhận ra IP của mình và trả lời riêng cho A. C bỏ qua.', kv: [['MAC đích', 'của máy A', 1], ['Bảng ARP của A', 'trống']] },
        { p: [['b', 'frame', 'eth']], hot: 'a b', run: ['a-s', 's-b'], n: 'A ghi vào bảng rồi gửi frame thật. Lần sau không cần hỏi nữa, cho tới khi mục này hết hạn.', kv: [['Bảng ARP của A', '192.168.1.20 → 3c:22:fb:12:34:56', 1]] }] }] },
    { t: 'Gửi sang mạng khác phải qua gateway', s: 'Qua gateway', g: 'c', d: [`
Đây là phần nhiều người hiểu nhầm nhất. ARP dùng broadcast, mà broadcast không qua được router, nên máy bạn không bao giờ hỏi được MAC của một server ngoài Internet.

Vì vậy trước khi gửi, máy bạn xem IP đích có **cùng mạng** với mình không:

- Nếu **cùng mạng**, nó dùng ARP hỏi MAC của chính máy đó.
- Nếu **khác mạng**, nó dùng ARP hỏi MAC của **default gateway** (router) rồi gửi gói cho router. IP đích ghi trên gói vẫn là của server.

Trong Python, «ipaddress» kiểm tra giúp bạn hai địa chỉ có cùng mạng hay không. Cách tự tính nằm ở chương 11.`],
      v: ['trace', { title: 'ARP hỏi ai?', code: python({ solo: 1, run: '192.168.1.20 : hỏi MAC của 192.168.1.20\n203.0.113.10 : hỏi MAC của 192.168.1.1' })`
import ipaddress

me = ipaddress.ip_interface("192.168.1.10/24")
gateway = "192.168.1.1"

def ask_who(target):
    if ipaddress.ip_address(target) in me.network:
        return target
    return gateway

for ip in ["192.168.1.20", "203.0.113.10"]:
    print(ip, ": hỏi MAC của", ask_who(ip))`, frames: [
        { l: [3, 4], s: { ip: '', to: '' }, n: 'Máy này là 192.168.1.10 trong mạng 192.168.1.0/24, gateway là 192.168.1.1.' },
        { l: [7, 8], s: { ip: '.1.20', to: 'B', who: '192.168.1.20' }, o: '192.168.1.20 : hỏi MAC của 192.168.1.20', n: 'Đích ở cùng mạng nên máy hỏi thẳng MAC của máy đó.' },
        { l: [7, 9], s: { ip: '203.0.113.10', to: 'R', who: '192.168.1.1' }, o: '203.0.113.10 : hỏi MAC của 192.168.1.1', n: 'Đích ở khác mạng nên máy hỏi MAC của gateway.' }] }] },
    { t: 'Lab: xem ARP làm việc', s: 'Lab: xem ARP', g: 'm', d: [`
Lab này dựng hai “máy” ngay trong một máy Linux. Lệnh «ip netns» tạo ra một **network namespace**, tức là một bộ mạng riêng có card, IP và bảng ARP của nó. Chương 35 sẽ giải thích kỹ, còn bây giờ bạn cứ coi mỗi namespace là một máy.

Bạn dán đoạn này vào máy ảo để tập:`, bash({ title: 'Lab ARP', solo: 1, run: '1. Bảng ARP lúc đầu:\n2. Sau khi ping:\n10.20.0.2 02:00:00:00:00:02' })`
sudo ip netns add may-b
sudo ip link add a0 type veth peer name b0
sudo ip link set b0 netns may-b
sudo ip netns exec may-b ip link set b0 \
  address 02:00:00:00:00:02
sudo ip addr add 10.20.0.1/24 dev a0
sudo ip netns exec may-b ip addr add 10.20.0.2/24 dev b0
sudo ip link set a0 up
sudo ip netns exec may-b ip link set b0 up

echo "1. Bảng ARP lúc đầu:"
ip neigh show 10.20.0.2
ping -c 1 10.20.0.2 > /dev/null
echo "2. Sau khi ping:"
ip neigh show 10.20.0.2 | awk '{print $1, $5}'

sudo ip netns del may-b`, `
Trên máy thật, bạn xem bảng ARP bằng «arp -a» (macOS, Windows) hoặc «ip neigh» (Linux). Ở dòng có IP của router nhà bạn, địa chỉ MAC bên cạnh chính là nơi mọi gói ra Internet phải đi qua.

! ARP tin bất kỳ ai trả lời mà không kiểm tra gì, nên kẻ xấu trong cùng mạng có thể nhận bừa mình là router. Chương 30 sẽ nói về kiểu tấn công này.`, from(rfcs(826, 'ARP'))] }],
  quiz: [
    { q: 'Máy A gửi gói tới server ở mạng khác. MAC đích của frame là của ai?', a: ['Server cần tới', 'Default gateway', 'Switch đang cắm'], c: 1, w: 'IP đích vẫn là của server, còn MAC đích là của router đứng ở cửa ra.' },
    { q: 'Vì sao câu hỏi ARP phải gửi broadcast?', a: ['Để câu hỏi tới nơi nhanh hơn', 'Vì chưa biết MAC của máy cần hỏi', 'Vì switch chỉ nhận broadcast'], c: 1, w: 'Chưa biết phải gửi riêng cho ai nên đành hỏi cả mạng.' },
    { q: 'Bảng ARP ghi lại điều gì?', a: ['Tên miền và IP', 'MAC và số cổng switch', 'IP và MAC'], c: 2, w: 'MAC với số cổng nằm trong bảng của switch, còn tên miền với IP là việc của DNS.' },
    { q: 'Tiệm thay router mới và vẫn đặt IP 192.168.1.1. Vài máy mất Internet một lúc rồi tự hết. Vì sao?', a: ['Router mới cần vài phút để khởi động xong', 'Bảng ARP còn ghi MAC của router cũ', 'Hai router bị trùng địa chỉ IP với nhau'], c: 1, w: 'IP giống nhau nhưng card khác nên MAC khác. Khi mục cũ hết hạn, máy hỏi lại và nhận được MAC đúng. Nếu do router khởi động chậm thì mọi máy phải cùng mất mạng.' }]
},
{
  id: 'vlan', name: 'VLAN và vòng lặp', sum: 'Chia một switch thành nhiều mạng, và tránh để frame chạy vòng mãi.',
  steps: [
    { t: 'Chia một switch thành nhiều mạng', s: 'Chia switch', g: 'k', d: [`
Tiệm muốn cho khách dùng Wi-Fi mà không để họ nhìn thấy máy tính tiền. Mua hai switch thì tốn, nên bạn dùng **VLAN** để chia một switch thành nhiều mạng logic tách hẳn nhau.

~ Vẫn là một gian nhà, nhưng bạn xây vách ngăn khu bếp với khu khách, và muốn qua lại thì phải đi cửa có người trông.

Máy ở VLAN 10 không gửi trực tiếp được gì cho máy ở VLAN 20, kể cả broadcast, dù cả hai cắm chung một switch. Muốn sang nhau thì phải đi qua **router**, và đó là nơi bạn đặt luật cho phép hay chặn.

Wi-Fi cũng chia được theo cách này. Một bộ phát có thể phát ra hai tên mạng, tên cho nhân viên gắn với VLAN 10, còn tên cho khách gắn với VLAN 20. Tính năng “mạng khách” trong router ở nhà cũng dựa trên ý đó.`],
      v: ['net', { title: 'Tách máy của tiệm và máy của khách', size: [104, 80], nodes: { a: [-204, -64, 'pc', 'Máy tính tiền', '#d5e4cf'], b: [-104, 92, 'pc', 'Máy in', '#d5e4cf'], s: [0, -40, 'switch', 'Switch'], c: [104, 92, 'phone', 'Khách 1', '#f6e2bd'], d: [204, -64, 'phone', 'Khách 2', '#f6e2bd'] }, links: ['a-s', 'b-s', 's-c', 's-d'], modes: [
        { name: 'Chưa có VLAN', frames: [{ p: [['b', 'broadcast', 'ask'], ['c', 'broadcast', 'ask'], ['d', 'broadcast', 'ask']], hot: 'a', run: ['a-s', 'b-s', 's-c', 's-d'], n: 'Máy tính tiền gửi broadcast, **khách cũng nhận được**. Khách cũng gửi được tới máy tính tiền.' }] },
        { name: 'Chia VLAN 10 và 20', frames: [{ p: [['b', 'broadcast', 'eth']], hot: 'a b', run: ['a-s', 'b-s'], tag: { s: 'VLAN 10 | 20' }, n: 'Broadcast chỉ đi trong VLAN 10, nên với khách thì máy tính tiền coi như không tồn tại.' }] }] }] },
    { t: 'Cổng access và cổng trunk', s: 'Access và trunk', g: 'c', d: [`
Khi dùng VLAN, cổng của switch chia thành hai loại:

- **Cổng access** thuộc đúng một VLAN, để cắm máy tính, máy in. Máy cắm vào không hề biết là có VLAN.
- **Cổng trunk** chở nhiều VLAN trên một dây, để nối switch với switch, với router, hoặc với bộ phát Wi-Fi có nhiều tên mạng. Mỗi frame được gắn thêm **thẻ 802.1Q** dài 4 byte, trong đó ghi số VLAN.

Thẻ này cần thiết vì cả hai VLAN đi chung một sợi dây. Nếu frame không ghi gì thì switch bên kia không biết nó thuộc mạng nào.

Số VLAN dài 12 bit, và bạn dùng được từ **1 tới 4094**.

! Trên mỗi trunk có một VLAN được đi mà không cần thẻ, gọi là **native VLAN**, mặc định là VLAN 1. Nếu hai đầu dây khai báo native VLAN khác nhau thì frame của mạng này rơi nhầm sang mạng kia.`],
      v: ['net', { title: 'Thẻ chỉ có trên trunk', size: [106, 82], nodes: { a: [-210, 56, 'pc', 'VLAN 10', '#d5e4cf'], s: [-76, -50, 'switch', 'Switch 1'], t: [76, 50, 'switch', 'Switch 2'], b: [210, -56, 'pc', 'VLAN 10', '#d5e4cf'] }, links: ['a-s', ['s-t', 'trunk'], 't-b'], frames: [
        { p: [['a>s', 'frame', 'eth']], hot: 'a', run: ['a-s'], n: 'Máy gửi frame bình thường, không có thẻ.', kv: [['Thẻ VLAN', 'không có']] },
        { p: [['s>t', 'frame + 10', 'ask']], hot: 's', run: ['s-t'], n: 'Frame vào từ cổng access của VLAN 10 nên switch gắn thẻ **10** trước khi đưa lên trunk.', kv: [['Thẻ VLAN', '10', 1]] },
        { p: [['b', 'frame', 'eth']], hot: 'b t', run: ['t-b'], n: 'Switch 2 đọc thẻ, chỉ gửi ra các cổng thuộc VLAN 10, và gỡ thẻ trước khi giao cho máy.', kv: [['Thẻ VLAN', 'đã gỡ']] }] }] },
    { t: 'Lab: hai VLAN trong Packet Tracer', s: 'Lab: Cisco', g: 'm', d: [`
Bạn đặt một switch 2960, một router 2911 và bốn máy. Máy ở cổng «fa0/1», «fa0/2» thuộc VLAN 10 (nhân viên), còn máy ở «fa0/3», «fa0/4» thuộc VLAN 20 (khách). Cổng «gi0/1» của switch nối vào «gi0/0» của router.

Trên switch, bạn gõ «enable», «configure terminal» rồi:`, cisco({ title: 'Switch' })`
vlan 10
 name NHANVIEN
vlan 20
 name KHACH
interface range fa0/1 - 2
 switchport mode access
 switchport access vlan 10
interface range fa0/3 - 4
 switchport mode access
 switchport access vlan 20
interface gi0/1
 switchport mode trunk`, `
Trên router, một cổng vật lý được chia thành hai cổng con, mỗi cổng con làm gateway cho một VLAN. Kiểu nối này gọi là **router-on-a-stick**:`, cisco({ title: 'Router' })`
interface gi0/0
 no shutdown
interface gi0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface gi0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0`, `
Sau đó bạn đặt IP cho hai máy VLAN 10 là 192.168.10.11 và .12, gateway 192.168.10.1. VLAN 20 làm tương tự với 192.168.20.x.

**Đạt khi**: lúc tắt router, hai máy cùng VLAN vẫn ping được nhau còn khác VLAN thì không, và khi bật router lại thì tất cả ping được nhau. Lệnh «show vlan brief» cho bạn xem cổng nào thuộc VLAN nào.

Đây là cú pháp Cisco IOS nên không chạy thử tự động được, khoá học chỉ đối chiếu với tài liệu của Cisco.`, from(links('https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html', 'Cisco: Configure InterVLAN Routing with the Use of an External Router'))] },
    { t: 'Nối hai dây mà không bị vòng lặp', s: 'Vòng lặp, STP', g: 'v', d: [`
Bạn nối hai switch bằng **hai dây** cho chắc ăn, thế mà cả mạng lại sập. Lý do là switch flood broadcast ra dây thứ hai, switch kia lại flood ngược trở về, và cứ thế mãi. Frame Ethernet **không có bộ đếm** để tự mất đi như gói IP. Hiện tượng này gọi là **broadcast storm**. Ba switch nối thành vòng như trong hình cũng bị y như vậy.

Có hai cách để dùng hai dây mà không bị vòng:

- **STP** (bản nhanh là **RSTP**) cho các switch bầu ra một switch gốc rồi **khoá bớt cổng** để không còn vòng. Khi dây chính đứt thì cổng dự phòng được mở ra.
- **LACP** gộp vài dây thành một đường logic, nên bạn dùng được cả hai dây cùng lúc.

Loại switch quản lý được thường bật sẵn STP. Còn switch rẻ tiền ở nhà hay không có, nên chỉ cần cắm nhầm hai đầu một sợi dây vào cùng một switch là mạng đứng.`, from(links('https://standards.ieee.org/ieee-get-program/', 'IEEE 802.1Q'))],
      v: ['net', { title: 'Ba switch nối thành vòng', nodes: { a: [-206, 74, 'pc', 'Máy A'], s: [-90, -56, 'switch', 'Switch 1'], t: [90, -56, 'switch', 'Switch 2'], u: [0, 92, 'switch', 'Switch 3'] }, links: ['a-s', 's-t', 's-u', 'u-t'], modes: [
        { name: 'Không có STP', frames: [
          { p: [['a>s', '1 broadcast', 'ask']], hot: 'a', run: ['a-s'], n: 'Máy A gửi **một** frame broadcast.' },
          { p: [['s>t', 'bản sao', 'ask'], ['s>u', 'bản sao', 'ask']], hot: 's', run: ['s-t', 's-u'], n: 'Switch 1 flood ra hai đường.' },
          { p: [['s>t', 'bản sao', 'bad'], ['t>u', 'bản sao', 'bad'], ['u>s', 'bản sao', 'bad']], hot: 's t u', run: ['s-t', 's-u', 'u-t'], n: 'Các bản sao chạy vòng theo cả hai chiều và **không bao giờ dừng**. Mỗi broadcast mới lại thêm vào, nên vài giây sau mạng nghẽn cứng.' }] },
        { name: 'Có STP', frames: [
          { cut: ['u-t'], hot: 's', tag: { s: 'switch gốc' }, n: 'Các switch bầu Switch 1 làm gốc rồi khoá đường giữa 3 và 2. Dây vẫn cắm, chỉ là không chuyển dữ liệu.' },
          { p: [['t', 'bản sao', 'eth'], ['u', 'bản sao', 'eth']], cut: ['u-t'], hot: 't u', run: ['a-s', 's-t', 's-u'], n: 'Broadcast tới mỗi switch đúng một lần rồi dừng.' },
          { p: [['u>t', 'frame', 'eth']], cut: ['s-t'], run: ['s-u', 'u-t'], hot: 'u', n: 'Dây 1–2 đứt, STP mở đường dự phòng 3–2 và mạng chạy tiếp.' }] }] }] }],
  quiz: [
    { q: 'Hai máy khác VLAN cắm chung switch. Muốn nói chuyện thì cần gì?', a: ['Không cần gì, vì chung một switch', 'Router hoặc switch tầng 3', 'Đặt cho hai máy cùng một địa chỉ MAC'], c: 1, w: 'Khác VLAN tức là khác mạng, nên phải có thiết bị định tuyến.' },
    { q: 'Thẻ 802.1Q xuất hiện ở đâu?', a: ['Trên dây nối máy tính với switch', 'Trên cổng trunk', 'Trong header IP'], c: 1, w: 'Cổng access gỡ thẻ ra trước khi giao frame cho máy.' },
    { q: 'Vì sao vòng lặp ở tầng 2 nguy hiểm hơn ở tầng 3?', a: ['Vì tầng 2 chạy nhanh hơn tầng 3', 'Vì frame không có bộ đếm để tự mất', 'Vì switch không ghi nhớ được MAC nào'], c: 1, w: 'Gói IP mang theo một bộ đếm tên là TTL (chương 12), đi vòng mãi thì nó về 0 và gói bị bỏ. Frame không có bộ đếm nào như vậy.' },
    { q: 'Bạn muốn dùng cả hai dây cùng lúc giữa hai switch thì làm thế nào?', a: ['Tắt STP trên cả hai switch', 'Gộp hai dây bằng LACP', 'Không được, STP luôn tắt một dây'], c: 1, w: 'LACP làm hai dây trông như một nên không tạo ra vòng.' },
    { q: 'Máy in mới cắm vào switch, đèn sáng, IP đặt đúng dải của nhân viên, mà không máy nào của nhân viên in được. Bạn kiểm tra gì trước?', a: ['Dây mạng của máy in có hỏng không', 'Cổng của máy in thuộc VLAN nào', 'DNS có trỏ đúng tên máy in không'], c: 1, w: 'Cắm chung switch không có nghĩa là chung mạng. Khi cổng nằm sai VLAN, ngay cả câu hỏi ARP cũng không tới được máy in.' }]
},
{
  id: 'wifi', name: 'Wi-Fi', sum: 'Mọi máy dùng chung một khoảng không nên phải nhường nhau.',
  steps: [
    { t: 'Các máy chia nhau sóng Wi-Fi thế nào', s: 'Tránh va chạm', g: 'c', d: [`
Với dây thì mỗi máy có một sợi riêng, còn với Wi-Fi thì mọi máy **dùng chung sóng**. Hai máy cùng phát là hỏng cả hai, mà máy đang phát lại không nghe được rằng mình bị đụng.

Vì vậy Wi-Fi phải tránh va chạm từ trước, bằng cách gọi là **CSMA/CA**:

- Nghe xem kênh có rảnh không.
- Kênh rảnh rồi vẫn chờ thêm một khoảng **ngẫu nhiên**, để hai máy cùng chờ không phát ra cùng lúc.
- Phát xong thì đợi bên nhận báo **ACK**. Không thấy ACK thì thử lại.

~ Giống như họp qua điện thoại, bạn đợi im lặng rồi mới nói, và phải nghe người kia “ừ” mới chắc là họ đã nghe thấy.

Cũng vì phải nhường nhau như vậy, Wi-Fi chậm hẳn khi đông người, dù máy vẫn báo sóng đầy vạch.`],
      v: ['timeline', { title: 'Hai máy cùng muốn gửi', unit: 'nhịp', keys: { run: 'Đang phát', wait: 'Nghe và chờ', other: 'ACK', block: 'Đụng nhau' }, modes: [
        { name: 'Có chờ ngẫu nhiên', lanes: [{ n: 'An', segs: [[0, 1, 'chờ', 'wait'], [1, 3, 'phát', 'run'], [4, 1, 'ACK', 'other']] }, { n: 'Bình', segs: [[0, 5, 'chờ', 'wait'], [5, 3, 'phát', 'run'], [8, 1, 'ACK', 'other']] }], note: 'An rút trúng thời gian chờ ngắn hơn nên phát trước, còn Bình nghe thấy kênh bận thì đợi.' },
        { name: 'Không chờ', lanes: [{ n: 'An', segs: [[0, 3, 'hỏng', 'block'], [3, 3, 'hỏng', 'block']] }, { n: 'Bình', segs: [[0, 3, 'hỏng', 'block'], [3, 3, 'hỏng', 'block']] }], note: 'Cả hai cứ thấy kênh rảnh là phát ngay, đụng nhau, rồi lại phát ngay. Không ai gửi xong được.' }] }] },
    { t: 'Chọn băng tần và kênh', s: 'Băng tần, kênh', g: 'k', d: [`
Wi-Fi dùng ba băng tần, mỗi băng có điểm mạnh riêng:

- **2,4 GHz** đi xa và xuyên tường tốt, nhưng chậm và đông, vì lò vi sóng với Bluetooth cũng dùng băng này.
- **5 GHz** nhanh hơn và nhiều kênh hơn, nhưng tầm ngắn hơn.
- **6 GHz** rộng và ít nhiễu nhất, nhưng tầm ngắn nhất. Chỉ máy đời mới dùng được, và không phải nước nào cũng mở băng này.

Mỗi băng lại chia thành các **kênh**. Ở 2,4 GHz, các kênh **chồng lên nhau**, chỉ có bộ **1, 6, 11** là tách rời. Hai tiệm cạnh nhau cùng dùng kênh 6 thì phải chia nhau tốc độ. Nhưng một tiệm dùng kênh 3, một tiệm dùng kênh 5 thì còn tệ hơn, vì hai bên không nghe rõ nhau để nhường mà vẫn làm nhiễu nhau.

Kênh còn có **độ rộng**. Mặc định là 20 MHz, và bộ phát có thể gộp nhiều kênh lại thành 40, 80 hay 160 MHz để chạy nhanh hơn. Kênh càng rộng thì càng dễ đụng hàng xóm, nên ở 2,4 GHz bạn cứ để 20 MHz, còn các kênh rộng thì dành cho 5 và 6 GHz.`],
      v: ['tabs', { title: 'Ba tiệm cạnh nhau ở 2,4 GHz', tabs: [
        { name: 'Kênh 1, 6, 11', s: { ch: [1, 6, 11] }, n: 'Ba kênh tách rời nhau nên không ai làm phiền ai.' },
        { name: 'Cùng kênh 6', s: { ch: [6, 6, 6] }, n: 'Ba tiệm dùng trùng kênh nên nghe thấy nhau và **nhường nhau**, mỗi tiệm được khoảng một phần ba.' },
        { name: 'Kênh 3, 5, 8', s: { ch: [3, 5, 8] }, n: 'Các kênh chồng nhau một phần. Máy này coi tiếng của máy kia là **nhiễu**, gửi hỏng rồi lại phải gửi lại.' }] }] },
    { t: 'Các đời Wi-Fi khác nhau ở đâu', s: 'Các đời Wi-Fi', g: 't', d: [`
Tên bằng số cho dễ nhớ là do Wi-Fi Alliance đặt, còn tên 802.11 là của IEEE. Khi kết nối, hai bên dùng đời mới nhất mà **cả hai** cùng hỗ trợ.`, grid('Tên|Chuẩn|Băng tần', [
        ['Wi-Fi 4', '802.11n', '2,4 và 5 GHz'],
        ['Wi-Fi 5', '802.11ac', '5 GHz'],
        ['Wi-Fi 6, 6E', '802.11ax', '2,4 và 5 GHz, bản 6E thêm 6 GHz'],
        ['Wi-Fi 7', '802.11be', '2,4, 5 và 6 GHz']]), `
Về bảo mật, bạn nên chọn **WPA3**, máy cũ không dùng được thì chọn **WPA2** với mật khẩu dài. Đừng dùng WEP hay WPA đời đầu, vì cả hai đã bị phá.

! Tốc độ ghi trên hộp là tổng lý thuyết của mọi băng cộng lại. Một chiếc điện thoại đứng cách một bức tường thường chỉ đạt được một phần nhỏ của con số đó.`, from(links('https://www.wi-fi.org/discover-wi-fi', 'Wi-Fi Alliance'))],
      v: ['decide', { title: 'Wi-Fi ở tiệm chậm', nodes: {
        start: { q: 'Cắm dây vào router thì có còn chậm không?', y: 'isp', n: 'near' },
        isp: { r: 'Không phải tại Wi-Fi', d: 'Vậy lỗi ở đường truyền hoặc nhà mạng, bạn xem tiếp ở chương 38.' },
        near: { q: 'Đứng ngay cạnh router thì có nhanh không?', y: 'far', n: 'busy' },
        far: { r: 'Sóng yếu ở xa', d: 'Đặt router ở giữa nhà, hoặc thêm bộ phát thứ hai như ở bước 5.' },
        busy: { q: 'Máy có đang bắt sóng 2,4 GHz không?', y: 'band', n: 'crowd' },
        band: { r: 'Chuyển sang 5 GHz', d: 'Dùng 6 GHz cũng được nếu máy và router đều hỗ trợ. Nếu buộc phải ở 2,4 GHz thì bạn chọn kênh vắng nhất trong 1, 6 và 11.' },
        crowd: { r: 'Quá đông máy', d: 'Mọi máy đang chia nhau một kênh. Bạn cắm dây cho những máy đứng yên như tivi, máy tính tiền, và thêm bộ phát ở kênh khác.' } } }] },
    { t: 'Chiếc hộp Wi-Fi ở nhà gồm những thiết bị gì', s: 'Hộp Wi-Fi ở nhà', g: 'k', d: [`
Nhà mạng tới lắp Internet rồi để lại đúng một chiếc hộp, nên nhiều người gọi luôn nó là “cục Wi-Fi” hay “cục modem”. Thật ra bên trong là bốn thiết bị gộp làm một:

- **Modem quang**, nhà mạng gọi là ONT, đổi ánh sáng trong cáp thành tín hiệu Ethernet.
- **Router** nối mạng nhà bạn với Internet, và cấp địa chỉ IP cho từng máy trong nhà.
- **Switch** là mấy cổng cắm dây ở mặt sau.
- **Access point**, tức bộ phát Wi-Fi, cho máy không dây vào chung mạng với các máy cắm dây.

Biết vậy thì bạn chỉ cần bổ sung đúng phần đang thiếu. Hết cổng cắm thì mua thêm một switch, sóng yếu thì thêm một bộ phát, không phải thay cả chiếc hộp.

! Lỗi rất hay gặp là mua một router Wi-Fi nữa, cắm vào sau hộp của nhà mạng rồi dùng luôn. Router mới dựng một mạng riêng của nó, nên điện thoại vào Wi-Fi mới sẽ không thấy máy in nằm ở mạng cũ. Nếu chỉ cần nó phát sóng, bạn vào phần cài đặt và chuyển nó sang **chế độ access point**.`],
      v: ['net', { title: 'Bên trong chiếc hộp', size: [90, 70], walls: [[0, -30, 262, 262, '', C.amber]], nodes: { w: [-226, -134, 'cloud', 'Internet'], m: [-114, -30, 'lb', 'Modem'], r: [0, -96, 'router', 'Router'], s: [114, -30, 'switch', 'Switch'], a: [0, 40, 'ap', 'Bộ phát'], p: [-156, 126, 'phone', 'Điện thoại'], l: [200, 112, 'pc', 'Laptop'] }, links: ['w-m', 'm-r', 'r-s', 'r-a', 'a-p', 's-l'], frames: [
        { hot: 'm', run: ['w-m'], n: '**Modem** đổi tín hiệu của đường dây ngoài phố thành Ethernet mà các thiết bị trong nhà hiểu được.' },
        { hot: 'r', run: ['m-r'], n: '**Router** đứng giữa mạng nhà bạn và Internet, mọi gói ra vào đều qua nó.' },
        { hot: 's', run: ['s-l'], n: '**Switch** nối các máy cắm dây. Laptop gửi tệp cho máy in cắm cùng hộp thì chỉ đi tới đây.' },
        { hot: 'a', run: ['a-p'], n: '**Bộ phát Wi-Fi** đưa điện thoại vào cùng mạng đó, giống như có thêm một sợi dây vô hình.' },
        { p: [['w>m', 'mở trang web', 'ip']], hot: 'p a r m w', run: ['a-p', 'r-a', 'm-r', 'w-m'], n: 'Điện thoại mở một trang web thì gói đi qua bộ phát, router rồi modem. Bạn chỉ nhìn thấy một chiếc hộp, nhưng gói đã qua ba thiết bị.' }] }] },
    { t: 'Phủ sóng cả nhà bằng nhiều bộ phát', s: 'Nhiều bộ phát', g: 'm', d: [`
Tiệm có hai tầng mà bộ phát đặt ở tầng một, nên lên tầng hai thì sóng chỉ còn một vạch. Tăng công suất cũng không ăn thua, vì điện thoại phát yếu nên bộ phát vẫn không nghe rõ nó. Cách đúng là đặt thêm một bộ phát ở tầng hai, dùng **cùng tên và cùng mật khẩu**.

Tên Wi-Fi bạn nhìn thấy gọi là **SSID**. Mỗi bộ phát còn có một địa chỉ MAC riêng, gọi là **BSSID**, để điện thoại phân biệt được hai bộ phát trùng tên. Khi bạn đi lên tầng, điện thoại tự chuyển sang bộ phát nghe rõ hơn, và việc chuyển này gọi là **roaming**.

Cả hai bộ phát nằm trong cùng một mạng nên điện thoại giữ nguyên địa chỉ IP, và cuộc gọi đang chạy vẫn tiếp tục. Chuyển từ Wi-Fi sang 5G thì khác hẳn, vì lúc đó địa chỉ IP thay đổi (chương 36).

! Chính điện thoại quyết định lúc nào thì chuyển, bộ phát chỉ gợi ý được thôi. Nhiều máy cứ bám bộ phát cũ cho tới khi sóng rất yếu, nên bạn đừng đặt hai bộ phát quá gần nhau hay để công suất quá lớn.

Bộ phát thứ hai nên nối về router bằng **dây**. Loại **mesh** nối với nhau bằng sóng thì lắp dễ hơn, đổi lại mỗi gói phải bay trên không hai lần nên chậm hơn.`],
      v: ['tabs', { title: 'Đứng ở tầng hai', tabs: [
        { name: 'Một bộ phát', s: { k: 0 }, n: 'Sóng phải xuyên qua sàn nên điện thoại chỉ còn **20 Mbps** và hay bị ngắt.' },
        { name: 'Thêm bộ phát, có dây', s: { k: 1 }, n: 'Điện thoại nối với bộ phát ngay trên đầu, phần còn lại đi bằng dây nên được **400 Mbps**.' },
        { name: 'Mesh', s: { k: 2 }, n: 'Gói bay từ điện thoại lên bộ phát tầng hai, rồi lại bay xuống bộ phát tầng một. Dùng chung một băng cho cả hai chặng thì tốc độ còn khoảng **một nửa**.' }] }] }],
  quiz: [
    { q: 'Vì sao Wi-Fi chậm khi đông người dù sóng vẫn mạnh?', a: ['Bộ phát nóng lên nên tự giảm tốc độ', 'Mỗi lúc chỉ có một máy được phát sóng', 'Nhiều máy dùng chung một mật khẩu'], c: 1, w: 'Mọi máy chung một kênh nên phải chờ nhau. Sóng mạnh không có nghĩa là kênh đang rảnh.' },
    { q: 'Ở 2,4 GHz nên chọn kênh nào?', a: ['Kênh nào cũng được', '1, 6 hoặc 11', '3, 5 hoặc 8'], c: 1, w: 'Chỉ có bộ ba này là không chồng lên nhau.' },
    { q: 'Băng nào xuyên tường tốt nhất?', a: ['2,4 GHz', '5 GHz', '6 GHz'], c: 0, w: 'Tần số càng thấp thì sóng càng đi xa, nhưng băng hẹp hơn và chậm hơn.' },
    { q: 'Quán đông, Wi-Fi chậm. Chủ quán đặt thêm một bộ phát cùng kênh ngay cạnh bộ cũ. Kết quả?', a: ['Nhanh gấp đôi, vì có hai bộ phát', 'Gần như không khá hơn', 'Mỗi khách được hai kết nối'], c: 1, w: 'Cái thiếu là thời gian phát trên kênh chứ không phải số bộ phát. Phải đặt bộ mới ở kênh khác thì mới có thêm chỗ.' },
    { q: 'Bạn mua thêm một router Wi-Fi, cắm vào sau hộp của nhà mạng. Điện thoại vào Wi-Fi mới thì lướt web được nhưng không in được nữa. Vì sao?', a: ['Máy in nằm ở mạng khác với điện thoại', 'Hai Wi-Fi trùng kênh nên cản trở nhau', 'Máy in không hỗ trợ đời Wi-Fi mới'], c: 0, w: 'Router mới dựng một mạng riêng, còn máy in vẫn ở mạng cũ. Chuyển router mới sang chế độ access point thì nó chỉ phát sóng cho mạng cũ, và điện thoại lại thấy máy in.' }]
});
