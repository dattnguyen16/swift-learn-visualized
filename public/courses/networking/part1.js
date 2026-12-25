part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, những gì cần biết trước, và gói tin đầu tiên bạn tự bắt.',
  steps: [
    { t: 'Mạng máy tính trong một hình', s: 'Toàn cảnh', g: 'k', d: [`
Bạn gõ một địa chỉ web, nửa giây sau trang hiện ra. Trong nửa giây đó có khoảng chục giao thức thay nhau làm việc. Khoá học đi qua từng cái, từ dưới lên:

- **Phần II**: đưa dữ liệu qua một đoạn dây hoặc một mạng Wi-Fi.
- **Phần III**: nối các mạng lại, tìm đường đi khắp thế giới.
- **Phần IV**: chia dữ liệu cho đúng chương trình, mất thì gửi lại.
- **Phần V**: tên miền, web, mã hoá.
- **Phần VI và VII**: bảo mật, cloud, và cách tìm lỗi khi mạng hỏng.

~ Tiệm bánh Mây có trang web nhận đơn. Cả khoá theo một đơn hàng đi từ điện thoại của khách tới tiệm, rồi theo tiệm lớn lên thành hai chi nhánh.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Chỉ cần dùng được máy tính, từng gõ vài lệnh trong terminal, và đọc hiểu một đoạn code ngắn có biến, vòng lặp, hàm. Ngôn ngữ nào cũng được, code trong khoá viết bằng **Python**.

Chưa cần biết gì về mạng. Thử bốn câu bên cạnh. Câu nào chưa chắc cũng không sao, vì chương 1 ôn lại phần nhị phân.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: python({ solo: 1, run: '3' })`
total = 0
for box in [1, 2]:
    total += box
print(total)   # in ra 3`, yes: true, why: 'Vòng lặp cộng lần lượt 1 rồi 2.' },
        { txt: 'Trong terminal, «cd bai-tap» là tạo thư mục tên «bai-tap».', yes: false, why: '«cd» là đi vào thư mục. Tạo thư mục là «mkdir bai-tap».' },
        { code: python({ solo: 1, run: '9' })`
def price(count):
    return count * 3
print(price(3))   # in ra 33`, yes: false, why: 'Nhân hai số nguyên thì ra 9.' },
        { txt: 'Một byte có 8 bit.', yes: true, why: 'Mỗi bit là 0 hoặc 1. Chương 1 sẽ dùng tới điều này.' }] }] },
    { t: 'Chuẩn bị đồ nghề', s: 'Đồ nghề', g: 'm', d: [`
Cần ba thứ, tất cả đều miễn phí:

- **Python 3.10 trở lên**, để chạy code trong bài.
- **Wireshark**, để nhìn từng gói tin.
- **Một máy Linux để tập**, vì các lab có đụng tới cấu hình mạng.

Cách nhanh nhất để có máy Linux là máy ảo tạo bằng **Multipass**, chạy trên cả macOS, Windows và Linux:`,
      bash({ title: 'Tạo và vào máy ảo', skip: 'tạo máy ảo trên máy người học', solo: 1 })`
multipass launch 24.04 --name lab
multipass shell lab`, `
Vào được máy ảo rồi thì cài thêm công cụ:`,
      bash({ title: 'Trong máy ảo', real: 'cần cài gói từ Internet', solo: 1 })`
sudo apt update
sudo apt install -y tcpdump nftables traceroute \
  dnsutils wireguard-tools`, `
! Máy ảo hỏng thì xoá đi tạo lại. Đừng thử lệnh có «sudo» trên máy bạn dùng hằng ngày hoặc máy chủ đang chạy thật.

<p>Tải công cụ: ${links('https://www.wireshark.org/download.html', 'Wireshark', 'https://canonical.com/multipass', 'Multipass', 'https://www.python.org/downloads/', 'Python').join(', ')}. Hai chương 8 và 17 dùng thêm ${links('https://www.netacad.com/cisco-packet-tracer', 'Cisco Packet Tracer')[0]}, cần tạo tài khoản.</p>`] },
    { t: 'Những lệnh sẽ gặp lại nhiều lần', s: 'Lệnh quen tay', g: 't', d: [`
Mỗi hệ điều hành gọi một kiểu. Bảng này để tra, chưa cần nhớ. Bạn sẽ gặp lại từng lệnh ở chương dạy nó.`,
      grid('Muốn xem|Linux|macOS|Windows', [
        ['Địa chỉ IP của máy', '«ip addr»', '«ifconfig»', '«ipconfig /all»'],
        ['Bảng định tuyến', '«ip route»', '«netstat -rn»', '«route print»'],
        ['Bảng ARP', '«ip neigh»', '«arp -a»', '«arp -a»'],
        ['Có tới được không', '«ping -c 4 1.1.1.1»', '«ping -c 4 1.1.1.1»', '«ping 1.1.1.1»'],
        ['Đi qua những đâu', '«traceroute»', '«traceroute»', '«tracert»'],
        ['Tên miền ra IP nào', '«dig»', '«dig»', '«nslookup»'],
        ['Cổng nào đang mở', '«ss -tulpn»', '«lsof -nP -iTCP -sTCP:LISTEN»', '«netstat -ano»']])] },
    { t: 'Gói tin đầu tiên', s: 'Gói tin đầu tiên', g: 'm', d: [`
Làm ngay trên máy bạn:

- Mở Wireshark, chọn card mạng đang dùng (Wi-Fi trên Mac thường là «en0»).
- Gõ «icmp» vào ô lọc phía trên, nhấn Enter.
- Mở terminal, chạy lệnh dưới đây rồi quay lại xem.`,
      bash({ title: 'Terminal', skip: 'cần Internet cho ping đi qua', solo: 1 })`ping -c 4 1.1.1.1`, `
Mỗi lần ping sinh ra hai gói: **request** đi và **reply** về. Bấm vào một gói, bạn thấy nó có nhiều lớp: Ethernet, IP, ICMP. Bấm qua các bước bên cạnh để xem mỗi lớp trả lời câu hỏi gì. Chương 3 nói kỹ về các lớp này.

! Chỉ bắt gói tin và quét mạng trên máy của bạn, hoặc nơi bạn được phép.`],
      v: ['fields', { title: 'Mở một gói ping', wide: 100, h: 74, rows: [
        ['Ethernet', 28, 'MAC router nhà bạn', 'Lớp ngoài cùng: gói này đang đi tới **thiết bị nào ngay bên cạnh**?', 'eth', ''],
        ['IP', 36, 'đến 1.1.1.1', 'Lớp giữa: đích cuối cùng ở **máy nào** trên Internet?', 'ip', ''],
        ['ICMP', 36, 'Echo request, số 1', 'Lớp trong: **nội dung**. Ở đây là câu “bạn còn đó không?” có đánh số.', 'data', '']] }] }],
  quiz: []
},
{
  id: 'bit-byte', name: 'Bit, byte và hex', sum: 'Đổi số qua lại giữa thập phân, nhị phân và hex, và không nhầm Mbps với MB/s.',
  steps: [
    { t: 'Tám công tắc của một byte', s: 'Tám công tắc', g: 'c', d: [`
Địa chỉ IP, địa chỉ MAC, kích thước gói: tất cả đều là dãy bit được viết lại cho người dễ đọc. Đọc được dạng gốc thì chia subnet ở chương 11 chỉ còn là phép trừ.

Máy tính lưu mọi thứ bằng **bit**, mỗi bit là 0 hoặc 1. Tám bit gộp lại thành một **byte**. Mỗi vị trí trong byte có một giá trị cố định, vị trí sau bằng nửa vị trí trước:

**128, 64, 32, 16, 8, 4, 2, 1**

Muốn biết byte bằng bao nhiêu, cộng giá trị của những bit đang bật. Ví dụ «11000000» là 128 + 64 = **192**. Một byte chạy từ 0 tới 255, nên trong địa chỉ mạng bạn không bao giờ gặp số 256.

~ Tám cái đèn trong tiệm, mỗi đèn dán sẵn một con số. Nhìn đèn nào sáng rồi cộng lại là ra.`],
      v: ['bits', { title: 'Bật tắt từng bit', start: 192 }] },
    { t: 'Đổi từ thập phân sang nhị phân', s: 'Đổi ngược lại', g: 'm', d: [`
Đi từ trái sang phải. Ở mỗi vị trí hỏi: **số còn lại có đủ để trừ không?** Đủ thì ghi 1 và trừ đi, không đủ thì ghi 0.

Trong Python, «f"{n:08b}"» làm sẵn việc này. Nhưng tự làm vài lần sẽ giúp bạn chia subnet nhanh ở chương 11.`],
      v: ['trace', { title: 'Đổi 77', code: python({ run: '01001101', solo: 1 })`
n = 77
bits = ""
for value in [128, 64, 32, 16, 8, 4, 2, 1]:
    if n >= value:
        bits += "1"
        n -= value
    else:
        bits += "0"
print(bits)`, frames: [
        { l: [1, 2], s: { n: 77, bits: '' }, n: 'Bắt đầu với 77, chưa ghi bit nào.' },
        { l: [3, 7, 8], s: { n: 77, v: 128, bits: '0' }, n: '77 không đủ trừ 128: ghi 0.' },
        { l: [4, 5, 6], s: { n: 13, v: 64, bits: '01' }, n: '77 đủ trừ 64: ghi 1, còn 13.' },
        { l: [3, 7, 8], s: { n: 13, v: '32, 16', bits: '0100' }, n: '13 không đủ trừ 32, cũng không đủ trừ 16: ghi hai số 0.' },
        { l: [4, 5, 6], s: { n: 1, v: '8, 4', bits: '010011' }, n: 'Trừ được 8 còn 5, rồi trừ được 4 còn 1.' },
        { l: [4, 5, 6, 8], s: { n: 0, v: '2, 1', bits: '01001101' }, n: 'Không đủ trừ 2, nhưng đủ trừ 1. Hết.' },
        { l: [9], s: { n: 0, bits: '01001101' }, o: '01001101', n: 'Thử lại: 64 + 8 + 4 + 1 = 77.' }] }] },
    { t: 'Hex: viết gọn bốn bit một', s: 'Hex', g: 'k', d: [`
Dãy bit dài rất khó đọc. **Hex** (thập lục phân) dùng 16 ký hiệu: 0 tới 9 rồi **a tới f**, thay cho 10 tới 15. Một chữ số hex vừa khít bốn bit, nên một byte luôn viết được bằng đúng hai chữ số.

«11000000» tách thành «1100» và «0000», tức 12 và 0, viết là «c0».

Hex không phải một loại dữ liệu khác. «c0», «192» và «11000000» là **cùng một byte**, chỉ viết ba kiểu.

Bạn sẽ gặp hex ở **địa chỉ MAC** (chương 5) và **IPv6** (chương 15). Số hex hay có «0x» ở trước để khỏi nhầm.`,
      python({ title: 'Đổi qua lại', solo: 1, run: 'c0 11000000\n192\n3c:22:fb' })`
n = 192
print(f"{n:02x} {n:08b}")
print(int("c0", 16))
print(bytes([60, 34, 251]).hex(":"))`],
      v: ['tabs', { title: 'Tách một byte làm đôi', tabs: [
        { name: '192', s: { a: '1100', b: '0000', x: 'c', y: '0' }, n: '«1100» là 12, viết là **c**. «0000» là 0. Ghép lại: «c0».' },
        { name: '255', s: { a: '1111', b: '1111', x: 'f', y: 'f' }, n: '«1111» là 15, viết là **f**. Byte lớn nhất là «ff».' },
        { name: '60', s: { a: '0011', b: '1100', x: '3', y: 'c' }, n: '«0011» là 3, «1100» là 12: «3c».' }] }] },
    { t: 'Mbps không phải MB/s', s: 'Mbps và MB/s', g: 'v', d: [`
Nhà mạng quảng cáo 100 Mbps, nhưng tải tệp chỉ thấy khoảng 12 MB/s. Không ai gian lận cả, chỉ là hai đơn vị khác nhau:

- **b** thường là **bit**, dùng cho tốc độ đường truyền.
- **B** hoa là **byte**, dùng cho dung lượng tệp. 1 B = 8 b.

Nên 100 Mbps chia 8 bằng **12,5 MB/s**, và đó là mức tối đa. Tốc độ mạng tính theo hệ 1000: 1 Gbps là đúng 1.000.000.000 bit mỗi giây.`,
      python({ title: 'Tải một tệp mất bao lâu', run: '40.0 giây', solo: 1 })`
def seconds(gigabytes, mbps):
    bits = gigabytes * 1000**3 * 8
    return bits / (mbps * 1000**2)

print(seconds(1, 200), "giây")`, `
Thực tế lâu hơn một chút, vì mỗi gói còn mang theo phần đầu và TCP cần thời gian để tăng tốc (chương 22).`] }],
  quiz: [
    { q: 'Byte «10000001» bằng bao nhiêu?', a: ['129', '65', '3', '256'], c: 0, w: 'Hai bit đang bật là 128 và 1.' },
    { q: 'Vì sao một số trong địa chỉ IPv4 không bao giờ vượt quá 255?', a: ['Do nhà mạng quy định', 'Vì mỗi số là một byte, tám bit bật hết là 255', 'Vì 256 đã dành cho router'], c: 1, w: '128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.' },
    { q: '«ff» trong hex bằng bao nhiêu?', a: ['15', '30', '255', '1515'], c: 2, w: 'Hai lần bốn bit bật hết, tức cả tám bit đều là 1.' },
    { q: 'Gói cước 200 Mbps tải tối đa bao nhiêu mỗi giây?', a: ['200 MB', '25 MB', '20 MB'], c: 1, w: '200 chia 8 bằng 25.' },
    { q: 'Sao lưu 1 GB lên cloud qua đường tải lên 20 Mbps. Mất cỡ bao lâu?', a: ['Khoảng 50 giây', 'Khoảng 7 phút', 'Khoảng 1 giờ'], c: 1, w: '1 GB là 8.000 megabit, chia 20 được 400 giây. Ra 50 giây là quên nhân 8.' }]
},
{
  id: 'internet', name: 'Internet là gì', sum: 'Nhiều mạng độc lập nối với nhau, chở dữ liệu bằng những gói nhỏ.',
  steps: [
    { t: 'Mạng của các mạng', s: 'Mạng của các mạng', g: 'k', d: [`
Internet không thuộc về ai. Nó là hàng chục nghìn **mạng độc lập** đồng ý nói chung một ngôn ngữ, giao thức **IP**.

- **Host** (thiết bị đầu cuối): điện thoại, laptop, máy chủ. Nơi dữ liệu bắt đầu và kết thúc.
- **Mạng truy cập**: Wi-Fi ở nhà, cáp quang, 4G, 5G. Đoạn nối bạn với phần còn lại.
- **ISP** (nhà mạng): những **router** lớn nối với nhau. Router là thiết bị nhận gói ở đầu này rồi chuyển sang đầu kia.
- **IXP**: điểm trao đổi lưu lượng, nơi các nhà mạng gặp nhau để đổi dữ liệu trực tiếp.

~ Tiệm bánh chỉ biết bưu cục gần nhà. Bưu cục đó biết bưu cục tỉnh, tỉnh biết liên tỉnh. Không ai cần biết hết cả nước mà thư vẫn tới.`],
      v: ['net', { title: 'Đơn hàng đi qua những đâu', size: [100, 80], nodes: { a: [-214, 66, 'phone', 'Khách'], b: [-112, -34, 'ap', 'Wi-Fi'], c: [6, -106, 'router', 'Nhà mạng A'], d: [28, 52, 'cloud', 'IXP'], e: [142, -18, 'router', 'Nhà mạng B'], f: [216, 94, 'shop', 'Tiệm bánh'] }, links: ['a-b', 'b-c', 'c-d', 'd-e', 'e-f'], frames: [
        { p: [['a', 'đơn hàng']], hot: 'a', n: 'Khách bấm “Đặt bánh”. Điện thoại là **host**.' },
        { p: [['a>b', 'đơn hàng']], hot: 'b', run: ['a-b'], n: 'Dữ liệu bay qua sóng tới bộ phát Wi-Fi: đây là **mạng truy cập**.' },
        { p: [['b>c', 'đơn hàng']], hot: 'c', run: ['b-c'], n: 'Rồi qua cáp quang tới router của nhà mạng.' },
        { p: [['c>d', 'đơn hàng']], hot: 'd', run: ['c-d'], n: 'Nhà mạng A và B khác công ty. Hai bên gặp nhau ở **IXP**.' },
        { p: [['d>e', 'đơn hàng']], hot: 'e', run: ['d-e'], n: 'Nhà mạng B biết đường tới tiệm.' },
        { p: [['f', 'đơn hàng']], hot: 'f', run: ['e-f'], n: 'Tới nơi. Mỗi chặng chỉ cần biết **chặng kế tiếp**.' }] }] },
    { t: 'Chuyển mạch gói', s: 'Cắt thành gói', g: 'c', d: [`
Internet cắt dữ liệu thành **gói** nhỏ, thường tối đa 1.500 byte, và gửi từng gói riêng. Gói của nhiều người đi chung một đường dây, ai có gì gửi thì gửi. Đó là **chuyển mạch gói**.

Vì sao phải cắt? Một tệp 2 GB gửi liền một mạch thì mọi người khác phải đợi nó xong. Và hỏng một chỗ là gửi lại cả 2 GB, thay vì một gói nhỏ.

Điện thoại đời cũ làm khác: giữ riêng một đường cho hai người suốt cuộc gọi, kể cả lúc im lặng. Đó là **chuyển mạch kênh**.

- **Được**: tận dụng gần hết đường dây, nhiều người dùng chung.
- **Mất**: lúc đông thì gói phải xếp hàng, hàng đầy thì gói bị bỏ. Không ai hứa chắc gói sẽ tới.

~ Gửi bưu kiện chung một xe tải với cả phố, thay vì thuê riêng một xe chạy nửa rỗng.`],
      v: ['timeline', { title: 'Ba người dùng chung một đường dây', unit: 'nhịp', keys: { run: 'Đang gửi', block: 'Giữ chỗ mà không gửi', wait: 'Xếp hàng' }, modes: [
        { name: 'Chuyển mạch gói', lanes: [{ n: 'An', segs: [[0, 1, 'gói', 'run'], [3, 1, 'gói', 'run']] }, { n: 'Bình', segs: [[0, 1, '', 'wait'], [1, 1, 'gói', 'run'], [4, 1, 'gói', 'run']] }, { n: 'Chi', segs: [[1, 1, '', 'wait'], [2, 1, 'gói', 'run'], [5, 1, 'gói', 'run']] }], note: 'Ai có gói thì gửi ngay, trùng lúc thì chờ một nhịp. Cả ba xong sau **6 nhịp**.' },
        { name: 'Chuyển mạch kênh', lanes: [{ n: 'An', segs: [[0, 1, 'gói', 'run'], [1, 2, 'im lặng', 'block'], [3, 1, 'gói', 'run']] }, { n: 'Bình', segs: [[0, 4, 'chờ An xong', 'wait'], [4, 1, 'gói', 'run'], [5, 2, 'im lặng', 'block'], [7, 1, 'gói', 'run']] }, { n: 'Chi', segs: [[0, 8, 'chờ', 'wait'], [8, 1, 'gói', 'run'], [9, 2, 'im lặng', 'block'], [11, 1, 'gói', 'run']] }], note: 'Mỗi người giữ đường cho tới khi xong, kể cả lúc im lặng. Cần **12 nhịp** cho cùng lượng dữ liệu.' }] }] },
    { t: 'Giao thức là gì', s: 'Giao thức', g: 'k', d: [`
**Giao thức** là quy ước giữa hai bên về ba việc: thông điệp trông thế nào, ai nói trước ai nói sau, và nhận được rồi thì làm gì.

Quy ước của Internet nằm trong các tài liệu **RFC**, ai cũng đọc được miễn phí. Nhờ vậy một chiếc điện thoại mới ra hôm nay nói chuyện được với một máy chủ cài từ mười năm trước.

Giao thức chỉ quy định thứ **đi trên dây**. Bên trong mỗi máy viết bằng ngôn ngữ gì, chạy hệ điều hành gì thì không ai quan tâm.

~ Đặt bánh qua điện thoại cũng có giao thức: chào, đọc tên bánh, tiệm nhắc lại đơn, chốt giờ lấy. Bỏ bước nhắc lại thì dễ giao nhầm.`, from(rfcs(1122, 'Yêu cầu cho máy nối Internet'))],
      v: ['ladder', { title: 'Một giao thức tự nghĩ ra', cols: [['Khách', 'phone'], ['Tiệm bánh', 'shop']], rows: [
        [0, 1, 'CHÀO', 'ask', 'Bên gọi luôn nói trước. Đó là **thứ tự**.'],
        [1, 0, 'CHÀO, MỜI ĐẶT', 'ans', 'Tiệm chỉ trả lời sau khi được chào.'],
        [0, 1, 'ĐẶT bánh=su số=2', 'data', 'Thông điệp có **định dạng** cố định: từ khoá, rồi tên bánh, rồi số lượng.'],
        [1, 0, 'NHẮC LẠI su x2', 'ans', 'Nhận được đơn thì phải đọc lại. Đó là **hành động** khi nhận.'],
        [0, 1, 'ĐÚNG', 'ask', 'Hai bên cùng biết đơn đã chốt.']] }] }],
  quiz: [
    { q: 'Ai sở hữu Internet?', a: ['Một tổ chức ở Mỹ', 'Không ai, nó là nhiều mạng độc lập nối với nhau', 'Các nhà mạng lớn nhất'], c: 1, w: 'Mỗi mạng tự quản phần của mình và đồng ý dùng chung giao thức IP.' },
    { q: 'Điểm yếu của chuyển mạch gói là gì?', a: ['Phí đường dây lúc im lặng', 'Lúc đông gói có thể trễ hoặc bị bỏ', 'Chỉ hai người dùng được cùng lúc'], c: 1, w: 'Đường dây dùng chung nên không ai được hứa trước điều gì. TCP ở phần IV sẽ lo chuyện gửi lại.' },
    { q: 'Giao thức quy định những gì?', a: ['Định dạng, thứ tự và hành động', 'Chỉ định dạng thông điệp', 'Loại dây cáp phải dùng'], c: 0, w: 'Cả ba đều phải khớp thì hai máy lạ mới nói chuyện được.' },
    { q: 'Đang gọi video mượt thì em bạn tải game, hình bắt đầu giật. Vì sao?', a: ['Cuộc gọi bị cắt để nhường đường', 'Gói của hai người xếp chung một hàng, không ai được giữ chỗ riêng', 'Địa chỉ IP bị trùng'], c: 1, w: 'Đó là cái giá của chuyển mạch gói. Đường vẫn đủ cho cuộc gọi, chỉ là gói của bạn phải chờ sau hàng trăm gói tải game.' }]
},
{
  id: 'cac-tang', name: 'Các tầng và đóng gói', sum: 'Mỗi tầng lo một việc và bọc thêm một lớp quanh dữ liệu.',
  steps: [
    { t: 'Vì sao chia thành tầng', s: 'Chia việc', g: 'k', d: [`
Gửi một đơn hàng qua mạng là việc quá lớn cho một chương trình. Nên người ta chia thành **bốn tầng**, mỗi tầng trả lời một câu hỏi và chỉ nhờ tầng ngay dưới nó.`,
      grid('Tầng|Câu hỏi|Địa chỉ dùng|Ví dụ', [
        ['Ứng dụng', 'Dữ liệu này có nghĩa gì?', 'Tên miền, URL', 'HTTP, DNS'],
        ['Giao vận', 'Dành cho chương trình nào?', 'Cổng (port)', 'TCP, UDP'],
        ['Mạng', 'Tới máy nào trên thế giới?', 'Địa chỉ IP', 'IP, ICMP'],
        ['Liên kết', 'Tới thiết bị nào ngay bên cạnh?', 'Địa chỉ MAC', 'Ethernet, Wi-Fi']]), `
Nhờ chia tầng, trình duyệt không cần biết bạn dùng Wi-Fi hay cắm dây. Đổi Wi-Fi sang 5G cũng không phải viết lại trang web.

~ Người làm bánh, người viết phiếu giao, người lái xe. Mỗi người chỉ giao việc cho người kế tiếp.`] },
    { t: 'Đóng gói: mỗi tầng bọc một lớp', s: 'Đóng gói', g: 'c', d: [`
Trên đường đi xuống, mỗi tầng thêm một **header** (phần đầu) vào trước dữ liệu của tầng trên. Header ghi những gì tầng đó cần. Đó là **đóng gói**.

Bên nhận làm ngược lại: mỗi tầng gỡ đúng lớp của mình rồi đưa phần còn lại lên trên.

Dữ liệu ở mỗi tầng có tên riêng: **message**, **segment**, **packet**, **frame**. Tầng liên kết còn gắn thêm **FCS** ở cuối, một mã để biết frame có bị hỏng dọc đường không.

~ Bánh cho vào hộp, hộp cho vào túi ghi tên khách, túi cho vào thùng ghi địa chỉ, thùng dán nhãn của xe tải.`],
      v: ['tabs', { title: 'Bọc dần từ trên xuống', tabs: [
        { name: 'Ứng dụng', s: { k: 1 }, n: 'Trình duyệt viết yêu cầu HTTP. Tên gọi ở tầng này: **message**.' },
        { name: 'Giao vận', s: { k: 2 }, n: 'Thêm header TCP có số cổng. Giờ gọi là **segment**.' },
        { name: 'Mạng', s: { k: 3 }, n: 'Thêm header IP có địa chỉ máy nguồn và máy đích. Giờ gọi là **packet**.' },
        { name: 'Liên kết', s: { k: 4 }, n: 'Thêm header Ethernet ở đầu và FCS ở cuối. Giờ gọi là **frame**, sẵn sàng lên dây.' }] }] },
    { t: 'Ai mở tới lớp nào', s: 'Ai mở lớp nào', g: 'c', d: [`
Thiết bị trên đường không mở hết gói hàng, mỗi loại chỉ đọc tới lớp nó cần:

- **Switch** đọc lớp Ethernet, để biết gửi ra cổng nào.
- **Router** gỡ lớp Ethernet, đọc lớp IP, rồi bọc **một lớp Ethernet mới** cho chặng sau.
- **Máy đích** gỡ hết để lấy dữ liệu.

Điều cần nhớ: **địa chỉ MAC đổi ở mỗi chặng, địa chỉ IP giữ nguyên suốt đường đi**. Ngoại lệ duy nhất là NAT ở chương 14.`],
      v: ['net', { title: 'Theo một gói từ khách tới tiệm', nodes: { a: [-206, 60, 'pc', 'Khách'], s: [-92, -70, 'switch', 'Switch'], r: [52, 24, 'router', 'Router'], b: [206, -46, 'server', 'Web server'] }, links: ['a-s', 's-r', 'r-b'], frames: [
        { p: [['a', 'frame']], hot: 'a', n: 'Máy khách bọc đủ bốn lớp. MAC đích là của **router**, vì server không nằm trong mạng này.', kv: [['MAC đích', 'router', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['s', 'frame']], hot: 's', run: ['a-s'], n: 'Switch chỉ đọc lớp Ethernet: MAC này nằm ở cổng nào? Không đổi gì trong gói.', kv: [['MAC đích', 'router', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['r', 'packet', 'ip']], hot: 'r', run: ['s-r'], n: 'Router gỡ lớp Ethernet và đọc IP đích để chọn đường.', kv: [['MAC đích', 'đã gỡ', 1], ['IP đích', 'web server', 1], ['Cổng đích', '443']] },
        { p: [['r>b', 'frame']], hot: 'r', run: ['r-b'], n: 'Router bọc lớp Ethernet **mới**, MAC đích giờ là của server. IP đích vẫn như cũ.', kv: [['MAC đích', 'web server', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['b', 'đơn hàng', 'eth']], hot: 'b', n: 'Server gỡ hết các lớp, dùng số cổng để đưa đơn hàng cho đúng chương trình.', kv: [['Còn lại', 'dữ liệu HTTP', 1]] }] }] },
    { t: 'Còn mô hình OSI bảy tầng?', s: 'OSI bảy tầng', g: 't', d: [`
**OSI** là mô hình cũ hơn, chia bảy tầng. Internet không chạy theo nó, nhưng dân trong nghề vẫn dùng **số tầng** của nó để nói chuyện: “lỗi tầng 2”, “load balancer tầng 7”.`,
      grid('Tầng OSI|Ứng với|Ví dụ', [
        ['7 Application', 'Ứng dụng', 'HTTP, DNS, SSH'],
        ['6 Presentation', 'Ứng dụng', 'JSON, UTF-8'],
        ['5 Session', 'Ứng dụng', 'Phiên làm việc'],
        ['4 Transport', 'Giao vận', 'TCP, UDP'],
        ['3 Network', 'Mạng', 'IP, ICMP'],
        ['2 Data Link', 'Liên kết', 'Ethernet, Wi-Fi'],
        ['1 Physical', 'Liên kết', 'Dây đồng, cáp quang, sóng']]), `
Vài giao thức không khớp gọn vào đâu: TLS nằm giữa ứng dụng và giao vận, ARP nằm giữa tầng 2 và 3. Nhớ **việc nó làm**, đừng cãi nhau về số tầng.

Từ đây trở đi khoá học nói “tầng 2, 3, 4, 7” theo cách gọi này.`, from(rfcs(1122, 'bốn tầng của Internet'))],
      v: ['sorter', { title: 'Tầng 2 hay tầng 3?', ask: 'Việc này thuộc tầng nào?', yes: 'Tầng 2', no: 'Tầng 3', items: [
        { txt: 'Chuyển frame tới máy cắm chung một switch.', yes: true, why: 'Trong cùng một mạng cục bộ là việc của tầng liên kết.' },
        { txt: 'Chọn đường từ Hà Nội tới Singapore.', yes: false, why: 'Đi qua nhiều mạng cần địa chỉ IP, tức tầng mạng.' },
        { txt: 'Đọc địa chỉ «3c:22:fb:12:34:56».', yes: true, why: 'Đó là địa chỉ MAC, viết bằng hex.' },
        { txt: 'Đọc địa chỉ «203.0.113.10».', yes: false, why: 'Đó là địa chỉ IP.' }] }] }],
  quiz: [
    { q: 'Header được thêm vào theo thứ tự nào khi gửi?', a: ['IP, TCP, Ethernet', 'TCP, IP, Ethernet', 'Ethernet, IP, TCP'], c: 1, w: 'Đi từ tầng ứng dụng xuống: giao vận trước, rồi mạng, cuối cùng là liên kết.' },
    { q: 'Gói đi qua ba router. Cái gì đổi ở mỗi chặng?', a: ['Địa chỉ IP đích', 'Số cổng', 'Địa chỉ MAC nguồn và đích'], c: 2, w: 'Mỗi router bọc lại một lớp Ethernet mới cho chặng của nó.' },
    { q: '“Load balancer tầng 7” nghĩa là nó hiểu gì?', a: ['Địa chỉ MAC', 'Nội dung ứng dụng, như đường dẫn URL', 'Loại dây cáp'], c: 1, w: 'Tầng 7 trong OSI là tầng ứng dụng. Chương 33 nói kỹ hơn.' },
    { q: 'Switch thường đọc tới lớp nào?', a: ['Ethernet', 'IP', 'TCP'], c: 0, w: 'Nó chỉ cần biết MAC đích nằm ở cổng nào.' },
    { q: 'Tiệm đổi từ Wi-Fi sang cắm dây. Phải sửa gì trong trang web nhận đơn?', a: ['Phần HTTP', 'Phần TCP', 'Không gì cả'], c: 2, w: 'Chỉ tầng liên kết đổi. Các tầng trên không biết bên dưới là sóng hay dây, và đó là lý do người ta chia tầng.' }]
},
{
  id: 'do-tre', name: 'Độ trễ và băng thông', sum: 'Bốn loại trễ trên mỗi chặng, và vì sao mua gói cước cao hơn không làm ping thấp đi.',
  steps: [
    { t: 'Bốn loại trễ', s: 'Bốn loại trễ', g: 'c', d: [`
Ở mỗi chặng, một gói mất thời gian cho bốn việc:

- **Xử lý**: router đọc header, chọn đường. Rất nhỏ.
- **Hàng đợi**: chờ các gói tới trước. Đổi nhiều nhất, tăng vọt khi đường gần đầy.
- **Truyền dẫn**: đẩy hết các bit của gói lên dây. Bằng kích thước gói chia tốc độ đường truyền.
- **Lan truyền**: tín hiệu chạy hết chiều dài dây, khoảng **200.000 km mỗi giây** trong cáp quang.

Kéo các thanh bên cạnh và để ý cột nào cao nhất.

~ Truyền dẫn là thời gian xếp thùng bánh lên xe. Lan truyền là thời gian xe chạy. Xe to hơn thì xếp nhanh hơn, nhưng đường không ngắn lại.`],
      v: ['delay', { title: 'Một gói, một chặng' }] },
    { t: 'Băng thông không mua được ping thấp', s: 'Ping và băng thông', g: 'v', d: [`
**Ping** đo **RTT** (round-trip time): thời gian một gói nhỏ đi tới nơi rồi quay về. Gói ping chỉ vài chục byte, nên gần như toàn bộ thời gian là lan truyền.

Việt Nam tới bờ tây nước Mỹ khoảng 13.000 km theo đường chim bay, cáp thật còn dài hơn. Chỉ riêng lan truyền đã mất hơn 130 ms khứ hồi. Mua gói cước gấp mười cũng không đổi được con số này.

! “Mạng nhanh” có hai nghĩa khác hẳn nhau. Chơi game và gọi video cần **trễ thấp**. Tải phim cần **băng thông lớn**. Hỏi rõ đang thiếu cái nào rồi hãy tốn tiền.

Muốn nhanh hơn chỉ có cách **đưa dữ liệu lại gần**, đó là việc của CDN ở chương 33.`,
      python({ title: 'Mức thấp nhất vật lý cho phép', solo: 1, run: 'Hà Nội – TP.HCM: 12 ms\nViệt Nam – Singapore: 22 ms\nViệt Nam – California: 130 ms' })`
FIBER = 200_000   # km mỗi giây

for name, km in [
    ("Hà Nội – TP.HCM", 1200),
    ("Việt Nam – Singapore", 2200),
    ("Việt Nam – California", 13000),
]:
    rtt = 2 * km / FIBER * 1000
    print(f"{name}: {rtt:.0f} ms")`] },
    { t: 'Băng thông và thông lượng', s: 'Thông lượng', g: 'k', d: [`
**Băng thông** là sức chứa tối đa của một đoạn đường. **Thông lượng** là tốc độ bạn thật sự nhận được.

Thông lượng bị chặn bởi **chặng chậm nhất** trên đường đi. Cáp quang 1 Gbps mà Wi-Fi ở góc phòng chỉ đạt 40 Mbps thì bạn được 40 Mbps.

Vì vậy khi mạng chậm, việc đầu tiên là tìm xem **chặng nào** đang chậm, chứ không phải nâng gói cước.

~ Tiệm nướng được 500 bánh mỗi giờ nhưng chỉ có một người gói, gói được 60. Khách nhận được 60.`],
      v: ['tabs', { title: 'Tìm chỗ hẹp nhất', tabs: [
        { name: 'Wi-Fi yếu', s: { a: 40, b: 1000, c: 300 }, n: 'Wi-Fi là chỗ hẹp nhất. Bạn nhận được **40 Mbps** dù cáp quang nhanh gấp 25 lần.' },
        { name: 'Lại gần Wi-Fi', s: { a: 600, b: 1000, c: 300 }, n: 'Wi-Fi lên 600 Mbps. Giờ tới lượt server là chỗ hẹp: **300 Mbps**.' },
        { name: 'Nâng gói cước', s: { a: 40, b: 2000, c: 300 }, n: 'Nâng cáp lên 2 Gbps mà không sửa Wi-Fi: vẫn **40 Mbps**, tốn tiền vô ích.' }] }] }],
  quiz: [
    { q: 'Ping tới server ở Mỹ là 180 ms. Nâng gói cước từ 100 Mbps lên 1 Gbps thì sao?', a: ['Còn khoảng 18 ms', 'Gần như không đổi', 'Còn một nửa'], c: 1, w: 'Gần hết thời gian đó là tín hiệu chạy đường dài, không phụ thuộc băng thông.' },
    { q: 'Loại trễ nào tăng vọt khi đường truyền gần đầy?', a: ['Lan truyền', 'Xử lý', 'Hàng đợi'], c: 2, w: 'Gói phải chờ các gói trước. Hàng đợi tràn thì gói bị bỏ.' },
    { q: 'Gói 1.500 byte lên đường 100 Mbps mất bao lâu để đẩy hết lên dây?', a: ['0,12 ms', '1,2 ms', '15 ms'], c: 0, w: '1.500 × 8 = 12.000 bit, chia cho 100.000.000 bit mỗi giây.' },
    { q: 'Máy tính 1 Gbps, Wi-Fi 200 Mbps, server 500 Mbps. Tải nhanh nhất được bao nhiêu?', a: ['1 Gbps', '500 Mbps', '200 Mbps'], c: 2, w: 'Chặng chậm nhất quyết định.' },
    { q: 'Màn hình gọi 20 API nối tiếp nhau tới server ở Mỹ, ping 180 ms. Cách nào giảm thời gian chờ nhiều nhất?', a: ['Nén dữ liệu trả về', 'Gộp thành một lần gọi', 'Dùng gói cước nhanh hơn'], c: 1, w: 'Mỗi lần gọi nối tiếp mất ít nhất một vòng đi về: 20 × 180 ms là 3,6 giây chỉ để chờ. Gộp lại còn một vòng.' }]
});
