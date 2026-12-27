part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, bạn cần biết gì trước, và gói tin đầu tiên bạn tự bắt.',
  steps: [
    { t: 'Mạng máy tính gồm những phần nào', s: 'Toàn cảnh', g: 'k', d: [`
Bạn gõ một địa chỉ web, và nửa giây sau trang hiện ra. Trong nửa giây đó có khoảng chục **giao thức**, tức là những quy ước để hai máy hiểu nhau, thay phiên làm việc. Khoá học sẽ đi qua từng giao thức một, từ dưới lên trên:

- **Phần I** lo phần nền, từ bit và byte tới cách mạng chia thành tầng.
- **Phần II** đưa dữ liệu qua một đoạn dây hoặc một mạng Wi-Fi.
- **Phần III** nối các mạng lại với nhau và tìm đường đi khắp thế giới.
- **Phần IV** đưa dữ liệu tới đúng chương trình, mất thì gửi lại.
- **Phần V** nói về tên miền, web, mã hoá, rồi tới email và gọi video.
- **Phần VI** nói về bảo mật, cloud và mạng di động.
- **Phần VII** dạy cách tìm lỗi khi mạng hỏng, rồi cho bạn làm vài dự án.

Học xong, bạn kể lại được từng việc xảy ra khi mở một trang web, tự chia mạng và đặt firewall cho một hệ thống nhỏ, và khi mạng hỏng thì biết phải kiểm tra từ đâu.

~ Ví dụ xuyên suốt khoá là tiệm bánh Mây, một tiệm có trang web nhận đơn. Ta sẽ theo một đơn hàng đi từ điện thoại của khách tới tiệm, rồi theo tiệm lớn lên thành hai chi nhánh.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Bạn chỉ cần dùng được máy tính, từng gõ vài lệnh trong terminal, và đọc hiểu một đoạn code ngắn có biến, vòng lặp, hàm. Biết ngôn ngữ nào cũng được, còn code trong khoá thì viết bằng **Python**.

Về mạng thì chưa cần biết gì. Bạn thử bốn câu trong hình, câu nào chưa chắc cũng không sao, vì chương 1 sẽ ôn lại phần nhị phân.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: python({ solo: 1, run: '3' })`
total = 0
for box in [1, 2]:
    total += box
print(total)   # in ra 3`, yes: true, why: 'Vòng lặp cộng lần lượt 1 rồi 2.' },
        { txt: 'Trong terminal, «cd bai-tap» là tạo thư mục tên «bai-tap».', yes: false, why: '«cd» là đi vào một thư mục. Muốn tạo thư mục thì dùng «mkdir bai-tap».' },
        { code: python({ solo: 1, run: '9' })`
def price(count):
    return count * 3
print(price(3))   # in ra 33`, yes: false, why: 'Hai số nguyên nhân với nhau thì ra 9.' },
        { txt: 'Một byte có 8 bit.', yes: true, why: 'Mỗi bit là 0 hoặc 1. Chương 1 sẽ dùng tới điều này.' }] }] },
    { t: 'Cài công cụ để làm thử', s: 'Công cụ cần cài', g: 'm', d: [`
Bạn cần ba công cụ, tất cả đều miễn phí:

- **Python 3.10 trở lên** để chạy code trong bài.
- **Wireshark** để nhìn từng gói tin.
- **Một máy Linux để tập**, vì các lab có đụng tới cấu hình mạng.

Cách nhanh nhất để có máy Linux là tạo một máy ảo bằng **Multipass**, chạy được trên cả macOS, Windows và Linux:`, bash({ title: 'Tạo và vào máy ảo', skip: 'tạo máy ảo trên máy người học', solo: 1 })`
multipass launch 24.04 --name lab
multipass shell lab`, `
Khi đã vào được máy ảo, bạn cài thêm vài công cụ:`, bash({ title: 'Trong máy ảo', real: 'cần cài gói từ Internet', solo: 1 })`
sudo apt update
sudo apt install -y tcpdump nftables traceroute \
  dnsutils wireguard-tools mtr-tiny iperf3`, `
! Máy ảo hỏng thì bạn xoá đi tạo lại được. Đừng thử những lệnh có «sudo» trên máy bạn dùng hằng ngày, hay trên máy chủ đang chạy thật.

<p>Tải công cụ: ${links('https://www.wireshark.org/download.html', 'Wireshark', 'https://canonical.com/multipass', 'Multipass', 'https://www.python.org/downloads/', 'Python').join(', ')}. Hai chương 8 và 17 dùng thêm ${links('https://www.netacad.com/cisco-packet-tracer', 'Cisco Packet Tracer')[0]}, cần tạo tài khoản.</p>`] },
    { t: 'Những lệnh dùng suốt khoá', s: 'Lệnh dùng suốt khoá', g: 't', d: [`
Cùng một việc nhưng mỗi hệ điều hành lại gọi bằng một lệnh khác nhau. Bảng này để bạn tra khi cần, chưa phải nhớ, vì mỗi lệnh sẽ được nhắc lại ở chương dạy nó.`, grid('Muốn xem|Linux|macOS|Windows', [
        ['Địa chỉ IP của máy', '«ip addr»', '«ifconfig»', '«ipconfig /all»'],
        ['Bảng định tuyến', '«ip route»', '«netstat -rn»', '«route print»'],
        ['Bảng ARP', '«ip neigh»', '«arp -a»', '«arp -a»'],
        ['Có tới được không', '«ping -c 4 1.1.1.1»', '«ping -c 4 1.1.1.1»', '«ping 1.1.1.1»'],
        ['Đi qua những đâu', '«traceroute»', '«traceroute»', '«tracert»'],
        ['Tên miền ra IP nào', '«dig»', '«dig»', '«nslookup»'],
        ['Cổng nào đang mở', '«ss -tulpn»', '«lsof -nP -iTCP -sTCP:LISTEN»', '«netstat -ano»']])] },
    { t: 'Bắt gói tin đầu tiên', s: 'Gói tin đầu tiên', g: 'm', d: [`
Bạn làm thử ngay trên máy mình:

- Mở Wireshark và chọn card mạng đang dùng (Wi-Fi trên Mac thường là «en0»).
- Gõ «icmp» vào ô lọc phía trên rồi nhấn Enter.
- Mở terminal, chạy lệnh dưới đây rồi quay lại Wireshark xem.`, bash({ title: 'Terminal', skip: 'cần Internet cho ping đi qua', solo: 1 })`ping -c 4 1.1.1.1`, `
Mỗi lần ping sinh ra hai gói, **request** đi và **reply** về. Khi bấm vào một gói, bạn thấy nó có nhiều lớp: Ethernet, IP, ICMP. Hình cho biết mỗi lớp trả lời câu hỏi nào, và chương 3 sẽ nói kỹ hơn.

! Bạn chỉ nên bắt gói tin và quét mạng trên máy của mình, hoặc ở nơi bạn được phép.`],
      v: ['fields', { title: 'Mở một gói ping', wide: 100, h: 74, rows: [
        ['Ethernet', 28, 'MAC router nhà bạn', 'Lớp ngoài cùng: gói này đang đi tới **thiết bị nào ngay bên cạnh**?', 'eth', ''],
        ['IP', 36, 'đến 1.1.1.1', 'Lớp giữa: đích cuối cùng ở **máy nào** trên Internet?', 'ip', ''],
        ['ICMP', 36, 'Echo request, số 1', 'Lớp trong: **nội dung**. Ở đây là câu “bạn còn đó không?” có đánh số.', 'data', '']] }] }],
  quiz: []
},
{
  id: 'bit-byte', name: 'Bit, byte và hex', sum: 'Đổi số qua lại giữa thập phân, nhị phân và hex, và phân biệt Mbps với MB/s.',
  steps: [
    { t: 'Tính giá trị của một byte từ tám bit', s: 'Đọc một byte', g: 'c', d: [`
Địa chỉ IP, địa chỉ MAC, kích thước gói đều là những dãy bit được viết lại cho người dễ đọc. Khi đọc được dạng gốc, bạn sẽ thấy việc cắt một mạng thành nhiều mạng nhỏ (chia subnet, chương 11) chỉ còn là phép trừ.

Máy tính lưu mọi thứ bằng **bit**, mỗi bit là 0 hoặc 1, và tám bit gộp lại thành một **byte**. Mỗi vị trí trong byte có một giá trị cố định, vị trí sau bằng nửa vị trí trước:

**128, 64, 32, 16, 8, 4, 2, 1**

Muốn biết byte bằng bao nhiêu, bạn cộng giá trị của những bit đang bật. Ví dụ «11000000» là 128 + 64 = **192**. Một byte chạy từ 0 tới 255, vì vậy trong địa chỉ mạng bạn không bao giờ gặp số 256.

~ Bạn hình dung trong tiệm có tám cái đèn, mỗi đèn dán sẵn một con số. Đèn nào sáng thì cộng số của nó vào.`],
      v: ['bits', { title: 'Bật tắt từng bit', start: 192 }] },
    { t: 'Đổi từ thập phân sang nhị phân', s: 'Sang nhị phân', g: 'm', d: [`
Bạn đi từ trái sang phải, và ở mỗi vị trí thì xem **số còn lại có đủ để trừ không**. Đủ thì ghi 1 và trừ đi, không đủ thì ghi 0.

Trong Python, «f"{n:08b}"» làm sẵn việc này. Dù vậy, bạn nên tự làm vài lần, vì quen tay rồi thì chia subnet ở chương 11 sẽ nhanh hơn nhiều.`],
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
        { l: [3, 7, 8], s: { n: 77, v: 128, bits: '0' }, n: '77 không đủ để trừ 128 nên ghi 0.' },
        { l: [4, 5, 6], s: { n: 13, v: 64, bits: '01' }, n: '77 đủ để trừ 64 nên ghi 1, còn lại 13.' },
        { l: [3, 7, 8], s: { n: 13, v: '32, 16', bits: '0100' }, n: '13 không đủ để trừ 32, cũng không đủ trừ 16, nên ghi hai số 0.' },
        { l: [4, 5, 6], s: { n: 1, v: '8, 4', bits: '010011' }, n: 'Trừ được 8 thì còn 5, rồi trừ được 4 thì còn 1.' },
        { l: [4, 5, 6, 8], s: { n: 0, v: '2, 1', bits: '01001101' }, n: '1 không đủ trừ 2 nhưng đủ trừ 1. Tới đây là hết.' },
        { l: [9], s: { n: 0, bits: '01001101' }, o: '01001101', n: 'Bạn thử cộng lại: 64 + 8 + 4 + 1 = 77.' }] }] },
    { t: 'Viết gọn dãy bit bằng hex', s: 'Hex', g: 'k', d: [`
Dãy bit dài rất khó đọc, nên người ta viết gọn lại bằng **hex** (thập lục phân). Hex dùng 16 ký hiệu, từ 0 tới 9 rồi **a tới f** thay cho 10 tới 15. Một chữ số hex vừa khít bốn bit, nên một byte luôn viết được bằng đúng hai chữ số. Chẳng hạn «11000000» tách thành «1100» và «0000», tức 12 và 0, viết là «c0».`, python({ title: 'Đổi qua lại', solo: 1, run: 'c0 11000000\n192\n3c:22:fb' })`
n = 192
print(f"{n:02x} {n:08b}")
print(int("c0", 16))
print(bytes([60, 34, 251]).hex(":"))`, `
Hex không phải một loại dữ liệu khác. «c0», «192» và «11000000» là **cùng một byte**, chỉ được viết theo ba kiểu.

Bạn sẽ gặp hex ở **địa chỉ MAC** (chương 5) và **IPv6** (chương 15). Người ta hay thêm «0x» ở trước số hex để khỏi nhầm.`],
      v: ['tabs', { title: 'Tách một byte làm đôi', tabs: [
        { name: '192', s: { a: '1100', b: '0000', x: 'c', y: '0' }, n: '«1100» là 12, viết là **c**, còn «0000» là 0. Ghép lại được «c0».' },
        { name: '255', s: { a: '1111', b: '1111', x: 'f', y: 'f' }, n: '«1111» là 15, viết là **f**. Byte lớn nhất là «ff».' },
        { name: '60', s: { a: '0011', b: '1100', x: '3', y: 'c' }, n: '«0011» là 3 và «1100» là 12, nên viết là «3c».' }] }] },
    { t: 'Mbps không phải MB/s', s: 'Mbps và MB/s', g: 'v', d: [`
Nhà mạng quảng cáo 100 Mbps, nhưng khi tải tệp bạn chỉ thấy khoảng 12 MB/s. Không ai gian lận cả, chỉ là hai con số này dùng hai đơn vị khác nhau:

- Chữ **b** nhỏ là **bit**. Mbps là một triệu bit mỗi giây, dùng để nói tốc độ đường truyền.
- Chữ **B** lớn là **byte**, bằng 8 bit. MB/s là một triệu byte mỗi giây, hay thấy khi tải tệp.

Vì vậy 100 Mbps chia cho 8 được **12,5 MB/s**, và đó là mức tối đa.

Tốc độ mạng tính theo hệ 1000, nên 1 Gbps là đúng 1.000.000.000 bit mỗi giây. Riêng Windows lại tính dung lượng tệp theo hệ 1024, nên con số hai bên có khi lệch nhau vài phần trăm.`, python({ title: 'Tải một tệp mất bao lâu', run: '40.0 giây', solo: 1 })`
def seconds(gigabytes, mbps):
    bits = gigabytes * 1000**3 * 8
    return bits / (mbps * 1000**2)

print(seconds(1, 200), "giây")`, `
Thực tế sẽ lâu hơn một chút, vì gói nào cũng phải mang thêm phần đầu, và TCP cần thời gian để tăng tốc (chương 22).`] }],
  quiz: [
    { q: 'Byte «10000001» bằng bao nhiêu?', a: ['65', '129', '256'], c: 1, w: 'Trong byte này chỉ có hai bit đang bật, một bit giá trị 128 và một bit giá trị 1.' },
    { q: 'Vì sao một số trong địa chỉ IPv4 không bao giờ vượt quá 255?', a: ['Vì nhà mạng quy định giới hạn đó', 'Vì mỗi số là một byte', 'Vì 256 đã dành cho router'], c: 1, w: 'Bật hết tám bit thì được 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.' },
    { q: '«ff» trong hex bằng bao nhiêu?', a: ['15', '30', '255'], c: 2, w: 'Mỗi chữ «f» là bốn bit bật hết, nên «ff» là cả tám bit đều bằng 1.' },
    { q: 'Gói cước 200 Mbps tải tối đa bao nhiêu mỗi giây?', a: ['200 MB', '25 MB', '20 MB'], c: 1, w: 'Bạn chia 200 cho 8 thì được 25.' },
    { q: 'Bạn sao lưu 1 GB lên cloud qua đường tải lên 20 Mbps. Mất chừng bao lâu?', a: ['Khoảng 50 giây', 'Khoảng 7 phút', 'Khoảng 1 giờ'], c: 1, w: '1 GB là 8.000 megabit, chia cho 20 được 400 giây. Nếu bạn ra 50 giây thì là quên nhân 8.' }]
},
{
  id: 'internet', name: 'Internet là gì', sum: 'Nhiều mạng độc lập nối với nhau và chở dữ liệu bằng những gói nhỏ.',
  steps: [
    { t: 'Internet là nhiều mạng nối với nhau', s: 'Nhiều mạng nối nhau', g: 'k', d: [`
Internet không thuộc về ai cả. Nó là hàng chục nghìn **mạng độc lập** cùng đồng ý nói chung một ngôn ngữ là giao thức **IP**.

- **Host** (thiết bị đầu cuối) là điện thoại, laptop, máy chủ, nơi dữ liệu bắt đầu và kết thúc.
- **Mạng truy cập** là đoạn nối bạn với phần còn lại, như Wi-Fi ở nhà, cáp quang, 4G, 5G.
- **ISP** (nhà mạng) có những **router** lớn nối với nhau. Router là thiết bị nhận gói ở đầu này rồi chuyển sang đầu kia.
- **IXP** là điểm trao đổi lưu lượng, nơi các nhà mạng gặp nhau để đổi dữ liệu trực tiếp.

~ Tiệm bánh chỉ biết bưu cục gần nhà. Bưu cục đó biết bưu cục tỉnh, còn bưu cục tỉnh biết bưu cục các tỉnh khác. Không ai biết hết cả nước mà thư vẫn tới nơi.`],
      v: ['net', { title: 'Đơn hàng đi qua những đâu', size: [100, 80], nodes: { a: [-214, 66, 'phone', 'Khách'], b: [-112, -34, 'ap', 'Wi-Fi'], c: [6, -106, 'router', 'Nhà mạng A'], d: [28, 52, 'cloud', 'IXP'], e: [142, -18, 'router', 'Nhà mạng B'], f: [216, 94, 'shop', 'Tiệm bánh'] }, links: ['a-b', 'b-c', 'c-d', 'd-e', 'e-f'], frames: [
        { p: [['a', 'đơn hàng']], hot: 'a', n: 'Khách bấm “Đặt bánh”. Điện thoại là **host**.' },
        { p: [['a>b', 'đơn hàng']], hot: 'b', run: ['a-b'], n: 'Dữ liệu bay qua sóng tới bộ phát Wi-Fi. Đây là **mạng truy cập**.' },
        { p: [['b>c', 'đơn hàng']], hot: 'c', run: ['b-c'], n: 'Sau đó nó qua cáp quang tới router của nhà mạng.' },
        { p: [['c>d', 'đơn hàng']], hot: 'd', run: ['c-d'], n: 'Nhà mạng A và B là hai công ty khác nhau, và họ gặp nhau ở **IXP**.' },
        { p: [['d>e', 'đơn hàng']], hot: 'e', run: ['d-e'], n: 'Nhà mạng B biết đường tới tiệm.' },
        { p: [['f', 'đơn hàng']], hot: 'f', run: ['e-f'], n: 'Đơn hàng đã tới nơi, dù mỗi chặng chỉ biết **chặng kế tiếp**.' }] }] },
    { t: 'Dữ liệu được cắt thành gói nhỏ', s: 'Cắt thành gói', g: 'c', d: [`
Internet cắt dữ liệu thành những **gói** nhỏ, thường tối đa 1.500 byte, rồi gửi từng gói một. Gói của nhiều người đi chung một đường dây, ai có gì gửi thì cứ gửi. Cách làm này gọi là **chuyển mạch gói**.

~ Bạn gửi bưu kiện chung một xe tải với cả phố, thay vì thuê riêng một xe chạy nửa rỗng.

Nếu không cắt nhỏ, một tệp 2 GB sẽ chiếm đường dây một mạch và mọi người khác phải đợi. Hơn nữa, hỏng một chỗ là phải gửi lại cả 2 GB thay vì chỉ một gói.

Điện thoại đời cũ thì làm khác. Nó giữ riêng một đường cho hai người suốt cuộc gọi, kể cả lúc im lặng, gọi là **chuyển mạch kênh**. So với cách đó, chuyển mạch gói tận dụng được gần hết đường dây và cho nhiều người dùng chung. Nhưng lúc đông thì gói phải xếp hàng, hàng đầy thì gói bị bỏ, và không có gì bảo đảm gói sẽ tới nơi.`],
      v: ['timeline', { title: 'Ba người dùng chung một đường dây', unit: 'nhịp', keys: { run: 'Đang gửi', block: 'Giữ chỗ mà không gửi', wait: 'Xếp hàng' }, modes: [
        { name: 'Chuyển mạch gói', lanes: [{ n: 'An', segs: [[0, 1, 'gói', 'run'], [3, 1, 'gói', 'run']] }, { n: 'Bình', segs: [[0, 1, '', 'wait'], [1, 1, 'gói', 'run'], [4, 1, 'gói', 'run']] }, { n: 'Chi', segs: [[1, 1, '', 'wait'], [2, 1, 'gói', 'run'], [5, 1, 'gói', 'run']] }], note: 'Ai có gói thì gửi ngay, trùng lúc thì chờ một nhịp. Cả ba người xong sau **6 nhịp**.' },
        { name: 'Chuyển mạch kênh', lanes: [{ n: 'An', segs: [[0, 1, 'gói', 'run'], [1, 2, 'im lặng', 'block'], [3, 1, 'gói', 'run']] }, { n: 'Bình', segs: [[0, 4, 'chờ An xong', 'wait'], [4, 1, 'gói', 'run'], [5, 2, 'im lặng', 'block'], [7, 1, 'gói', 'run']] }, { n: 'Chi', segs: [[0, 8, 'chờ', 'wait'], [8, 1, 'gói', 'run'], [9, 2, 'im lặng', 'block'], [11, 1, 'gói', 'run']] }], note: 'Mỗi người giữ đường cho tới khi xong, kể cả lúc im lặng. Cùng lượng dữ liệu đó phải mất **12 nhịp**.' }] }] },
    { t: 'Giao thức là gì', s: 'Giao thức', g: 'k', d: [`
**Giao thức** là quy ước giữa hai bên về việc thông điệp trông thế nào, ai nói trước ai nói sau, và nhận được rồi thì phải làm gì.

~ Đặt bánh qua điện thoại cũng có giao thức: chào, đọc tên bánh, tiệm nhắc lại đơn, chốt giờ lấy. Bỏ bước nhắc lại thì dễ giao nhầm.

Quy ước của Internet nằm trong các tài liệu **RFC** mà ai cũng đọc được miễn phí. Nhờ vậy một chiếc điện thoại vừa ra hôm nay vẫn nói chuyện được với một máy chủ cài từ mười năm trước.

Giao thức chỉ quy định những gì **đi trên dây**. Còn bên trong mỗi máy viết bằng ngôn ngữ gì, chạy hệ điều hành nào thì không quan trọng.`, from(rfcs(1122, 'Yêu cầu cho máy nối Internet'))],
      v: ['ladder', { title: 'Một giao thức tự nghĩ ra', cols: [['Khách', 'phone'], ['Tiệm bánh', 'shop']], rows: [
        [0, 1, 'CHÀO', 'ask', 'Bên gọi luôn nói trước. Đó là **thứ tự**.'],
        [1, 0, 'CHÀO, MỜI ĐẶT', 'ans', 'Tiệm chỉ trả lời sau khi được chào.'],
        [0, 1, 'ĐẶT bánh=su số=2', 'data', 'Thông điệp có **định dạng** cố định: từ khoá, rồi tên bánh, rồi số lượng.'],
        [1, 0, 'NHẮC LẠI su x2', 'ans', 'Nhận được đơn thì phải đọc lại. Đó là **hành động** khi nhận.'],
        [0, 1, 'ĐÚNG', 'ask', 'Hai bên cùng biết đơn đã chốt.']] }] }],
  quiz: [
    { q: 'Ai sở hữu Internet?', a: ['Một tổ chức quốc tế đặt ở Mỹ', 'Không ai, vì nó là nhiều mạng độc lập', 'Các nhà mạng lớn nhất cùng góp vốn lập ra'], c: 1, w: 'Mỗi mạng tự quản phần của mình và đồng ý dùng chung giao thức IP.' },
    { q: 'Điểm yếu của chuyển mạch gói là gì?', a: ['Đường dây bị bỏ phí lúc im lặng', 'Lúc đông, gói có thể trễ hoặc mất', 'Mỗi lúc chỉ hai người dùng được'], c: 1, w: 'Đường dây dùng chung nên không ai được bảo đảm trước điều gì. TCP ở phần IV sẽ lo chuyện gửi lại.' },
    { q: 'Giao thức quy định những gì?', a: ['Định dạng, thứ tự và hành động', 'Chỉ định dạng của thông điệp', 'Loại dây cáp và đầu cắm phải dùng'], c: 0, w: 'Cả ba đều phải khớp thì hai máy lạ mới nói chuyện được với nhau.' },
    { q: 'Bạn đang gọi video mượt thì em bạn tải game, và hình bắt đầu giật. Vì sao?', a: ['Cuộc gọi bị cắt bớt để nhường đường cho game', 'Gói của hai người xếp chung một hàng', 'Hai máy bị trùng địa chỉ IP nên phải thay phiên'], c: 1, w: 'Đó là cái giá của chuyển mạch gói. Đường vẫn đủ cho cuộc gọi, chỉ là gói của bạn phải chờ sau hàng trăm gói tải game.' }]
},
{
  id: 'cac-tang', name: 'Các tầng và đóng gói', sum: 'Mỗi tầng lo một việc và bọc thêm một lớp quanh dữ liệu.',
  steps: [
    { t: 'Vì sao mạng chia thành tầng', s: 'Chia thành tầng', g: 'k', d: [`
Gửi một đơn hàng qua mạng là việc quá lớn cho một chương trình. Vì vậy người ta chia nó thành **bốn tầng**, mỗi tầng lo một việc và chỉ nhờ tới tầng ngay bên dưới.`, grid('Tầng|Câu hỏi|Địa chỉ dùng|Ví dụ', [
        ['Ứng dụng', 'Dữ liệu này có nghĩa gì?', 'Tên miền, URL', 'HTTP, DNS'],
        ['Giao vận', 'Dành cho chương trình nào?', 'Cổng (port)', 'TCP, UDP'],
        ['Mạng', 'Tới máy nào trên thế giới?', 'Địa chỉ IP', 'IP, ICMP'],
        ['Liên kết', 'Tới thiết bị nào ngay bên cạnh?', 'Địa chỉ MAC', 'Ethernet, Wi-Fi']]), `
Nhờ chia tầng, trình duyệt không cần biết bạn dùng Wi-Fi hay cắm dây, và khi bạn chuyển từ Wi-Fi sang 5G cũng không ai phải viết lại trang web.

~ Trong tiệm cũng vậy, có người làm bánh, người viết phiếu giao và người lái xe. Mỗi người chỉ giao việc cho người kế tiếp.`] },
    { t: 'Mỗi tầng bọc thêm một lớp header', s: 'Đóng gói', g: 'c', d: [`
Trên đường đi xuống, mỗi tầng thêm một **header** (phần đầu) vào trước dữ liệu của tầng trên, trong đó ghi những gì tầng đó cần. Việc này gọi là **đóng gói**. Bên nhận làm ngược lại, mỗi tầng gỡ đúng lớp của mình rồi đưa phần còn lại lên trên.

~ Bánh cho vào hộp, hộp cho vào túi ghi tên khách, túi cho vào thùng ghi địa chỉ, rồi thùng được dán nhãn của xe tải.

Dữ liệu ở mỗi tầng có một tên riêng, lần lượt là **message**, **segment**, **packet** và **frame**. Tầng liên kết còn gắn thêm **FCS** ở cuối, một mã giúp phát hiện frame bị hỏng dọc đường.`],
      v: ['tabs', { title: 'Bọc dần từ trên xuống', tabs: [
        { name: 'Ứng dụng', s: { k: 1 }, n: 'Trình duyệt viết yêu cầu HTTP. Ở tầng này, nó được gọi là **message**.' },
        { name: 'Giao vận', s: { k: 2 }, n: 'Tầng giao vận thêm header TCP có số cổng. Giờ nó được gọi là **segment**.' },
        { name: 'Mạng', s: { k: 3 }, n: 'Tầng mạng thêm header IP có địa chỉ máy nguồn và máy đích. Giờ nó được gọi là **packet**.' },
        { name: 'Liên kết', s: { k: 4 }, n: 'Tầng liên kết thêm header Ethernet ở đầu và FCS ở cuối. Giờ nó là **frame**, sẵn sàng lên dây.' }] }] },
    { t: 'Thiết bị nào đọc tới tầng nào', s: 'Ai đọc tầng nào', g: 'c', d: [`
Các thiết bị trên đường không mở hết gói hàng. Mỗi loại chỉ đọc tới lớp mà nó cần:

- **Switch** đọc lớp Ethernet để biết gửi ra cổng nào.
- **Router** gỡ lớp Ethernet, đọc lớp IP, rồi bọc **một lớp Ethernet mới** cho chặng sau.
- **Máy đích** gỡ hết các lớp để lấy dữ liệu.

Vì vậy **địa chỉ MAC đổi ở mỗi chặng, còn địa chỉ IP giữ nguyên suốt đường đi**. Bạn thấy ngay điều này khi bắt gói ở nhà: dù đang mở trang web nào trên thế giới, MAC đích lúc nào cũng là của router nhà bạn.

! Địa chỉ IP cũng có lúc bị đổi giữa đường. Hay gặp nhất là NAT (chương 14), khi router ở nhà thay địa chỉ nguồn của mọi gói đi ra.`],
      v: ['net', { title: 'Theo một gói từ khách tới tiệm', nodes: { a: [-206, 60, 'pc', 'Khách'], s: [-92, -70, 'switch', 'Switch'], r: [52, 24, 'router', 'Router'], b: [206, -46, 'server', 'Web server'] }, links: ['a-s', 's-r', 'r-b'], frames: [
        { p: [['a', 'frame']], hot: 'a', n: 'Máy khách bọc đủ bốn lớp. MAC đích là của **router**, vì server không nằm trong mạng này.', kv: [['MAC đích', 'router', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['s', 'frame']], hot: 's', run: ['a-s'], n: 'Switch chỉ đọc lớp Ethernet để biết MAC này nằm ở cổng nào, và không đổi gì trong gói.', kv: [['MAC đích', 'router', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['r', 'packet', 'ip']], hot: 'r', run: ['s-r'], n: 'Router gỡ lớp Ethernet và đọc IP đích để chọn đường.', kv: [['MAC đích', 'đã gỡ', 1], ['IP đích', 'web server', 1], ['Cổng đích', '443']] },
        { p: [['r>b', 'frame']], hot: 'r', run: ['r-b'], n: 'Router bọc một lớp Ethernet **mới**, trong đó MAC đích giờ là của server. IP đích vẫn như cũ.', kv: [['MAC đích', 'web server', 1], ['IP đích', 'web server'], ['Cổng đích', '443']] },
        { p: [['b', 'đơn hàng', 'eth']], hot: 'b', n: 'Server gỡ hết các lớp rồi dùng số cổng để đưa đơn hàng cho đúng chương trình.', kv: [['Còn lại', 'dữ liệu HTTP', 1]] }] }] },
    { t: 'So sánh với mô hình OSI bảy tầng', s: 'OSI bảy tầng', g: 't', d: [`
**OSI** là mô hình do tổ chức tiêu chuẩn ISO đưa ra, chia thành bảy tầng. Internet không chạy theo nó, nhưng người trong nghề vẫn dùng **số tầng** của nó khi nói chuyện, như “lỗi tầng 2” hay “load balancer tầng 7”.`, grid('Tầng OSI|Ứng với|Ví dụ', [
        ['7 Application', 'Ứng dụng', 'HTTP, DNS, SSH'],
        ['6 Presentation', 'Ứng dụng', 'JSON, UTF-8'],
        ['5 Session', 'Ứng dụng', 'Mở, giữ và đóng một phiên'],
        ['4 Transport', 'Giao vận', 'TCP, UDP'],
        ['3 Network', 'Mạng', 'IP, ICMP'],
        ['2 Data Link', 'Liên kết', 'Ethernet, Wi-Fi'],
        ['1 Physical', 'Liên kết', 'Dây đồng, cáp quang, sóng']]), `
Có vài giao thức không khớp gọn vào tầng nào. TLS nằm giữa ứng dụng và giao vận, còn ARP nằm giữa tầng 2 và tầng 3. Bạn chỉ cần nhớ **nó làm việc gì**, không cần tranh cãi về số tầng.

Từ đây trở đi, khoá học nói “tầng 2, 3, 4, 7” theo cách gọi này.`, from(rfcs(1122, 'bốn tầng của Internet'))],
      v: ['sorter', { title: 'Tầng 2 hay tầng 3?', ask: 'Việc này thuộc tầng nào?', yes: 'Tầng 2', no: 'Tầng 3', items: [
        { txt: 'Chuyển frame tới máy cắm chung một switch.', yes: true, why: 'Chuyển frame trong cùng một mạng cục bộ là việc của tầng liên kết.' },
        { txt: 'Chọn đường từ Hà Nội tới Singapore.', yes: false, why: 'Muốn đi qua nhiều mạng thì cần địa chỉ IP, tức là tầng mạng.' },
        { txt: 'Đọc địa chỉ «3c:22:fb:12:34:56».', yes: true, why: 'Đó là địa chỉ MAC, viết bằng hex.' },
        { txt: 'Đọc địa chỉ «203.0.113.10».', yes: false, why: 'Đó là địa chỉ IP.' }] }] }],
  quiz: [
    { q: 'Header được thêm vào theo thứ tự nào khi gửi?', a: ['IP, TCP, Ethernet', 'TCP, IP, Ethernet', 'Ethernet, IP, TCP'], c: 1, w: 'Dữ liệu đi từ tầng ứng dụng xuống, qua giao vận trước, rồi tới mạng, cuối cùng là liên kết.' },
    { q: 'Gói đi qua ba router. Cái gì đổi ở mỗi chặng?', a: ['Địa chỉ IP nguồn và đích', 'Số cổng nguồn và đích', 'Địa chỉ MAC nguồn và đích'], c: 2, w: 'Mỗi router bọc lại một lớp Ethernet mới cho chặng của nó.' },
    { q: '“Load balancer tầng 7” nghĩa là nó hiểu gì?', a: ['Chỉ số cổng và địa chỉ IP của gói tin', 'Nội dung ứng dụng, như đường dẫn URL', 'Địa chỉ MAC của máy gửi và máy nhận'], c: 1, w: 'Tầng 7 trong OSI là tầng ứng dụng. Chương 34 sẽ nói kỹ hơn.' },
    { q: 'Switch thường đọc tới lớp nào?', a: ['Ethernet', 'IP', 'TCP'], c: 0, w: 'Switch chỉ cần biết MAC đích nằm ở cổng nào.' },
    { q: 'Tiệm đổi từ Wi-Fi sang cắm dây. Trang web nhận đơn phải sửa phần nào?', a: ['Phần HTTP', 'Phần TCP', 'Không gì cả'], c: 2, w: 'Chỉ tầng liên kết thay đổi. Các tầng trên không biết bên dưới là sóng hay dây, và đó chính là lý do người ta chia tầng.' }]
},
{
  id: 'do-tre', name: 'Độ trễ và băng thông', sum: 'Bốn loại trễ trên mỗi chặng, và vì sao mua gói cước cao hơn mà ping vẫn không giảm.',
  steps: [
    { t: 'Bốn loại trễ trên mỗi chặng', s: 'Bốn loại trễ', g: 'c', d: [`
Ở mỗi chặng, một gói mất thời gian cho bốn việc, và cộng lại thì ra **độ trễ** (latency):

- **Xử lý** là lúc router đọc header và chọn đường, thường rất nhỏ.
- **Hàng đợi** là lúc chờ các gói tới trước. Loại này thay đổi nhiều nhất và tăng vọt khi đường gần đầy.
- **Truyền dẫn** là thời gian đẩy hết các bit của gói lên dây, bằng kích thước gói chia cho tốc độ đường truyền. Gói 1.500 byte lên đường 1 Gbps mất 0,012 ms.
- **Lan truyền** là thời gian tín hiệu chạy hết chiều dài dây, khoảng **200.000 km mỗi giây** trong cáp quang. Từ Hà Nội vào TP.HCM mất 6 ms.

~ Truyền dẫn giống như thời gian xếp thùng bánh lên xe, còn lan truyền là thời gian xe chạy. Xe to hơn thì xếp nhanh hơn, nhưng đường không ngắn lại.

Bạn kéo các thanh trong hình để xem khi nào thì cột nào cao nhất.`],
      v: ['delay', { title: 'Một gói, một chặng' }] },
    { t: 'Tăng gói cước không làm ping giảm', s: 'Ping và băng thông', g: 'v', d: [`
**Ping** đo **RTT** (round-trip time), tức là thời gian một gói nhỏ đi tới nơi rồi quay về. Gói ping chỉ vài chục byte nên đẩy lên dây gần như không mất thời gian. Với server ở xa, hầu hết con số bạn thấy là lan truyền, còn với server gần thì Wi-Fi và hàng đợi mới là phần lớn.

Từ Việt Nam tới bờ tây nước Mỹ khoảng 13.000 km theo đường chim bay, và cáp thật còn dài hơn. Chỉ riêng lan truyền đã mất hơn 130 ms cho cả đi lẫn về, và bạn có mua gói cước gấp mười thì con số này cũng không đổi.`, python({ title: 'Mức thấp nhất vật lý cho phép', solo: 1, run: 'Hà Nội – TP.HCM: 12 ms\nViệt Nam – Singapore: 22 ms\nViệt Nam – California: 130 ms' })`
FIBER = 200_000   # km mỗi giây

for name, km in [
    ("Hà Nội – TP.HCM", 1200),
    ("Việt Nam – Singapore", 2200),
    ("Việt Nam – California", 13000),
]:
    rtt = 2 * km / FIBER * 1000
    print(f"{name}: {rtt:.0f} ms")`, `
! “Mạng nhanh” có hai nghĩa khác hẳn nhau. Chơi game và gọi video cần **trễ thấp**, còn tải phim cần **băng thông lớn**. Bạn nên biết rõ mình đang thiếu cái nào rồi hãy tốn tiền.

Muốn trễ thấp hơn thì chỉ có cách **đưa dữ liệu lại gần**, và đó là việc của CDN ở chương 34.`] },
    { t: 'Đọc kết quả ping: jitter và mất gói', s: 'Jitter và mất gói', g: 'm', d: [`
Con số trung bình của ping dễ làm bạn yên tâm nhầm. Một đường có trung bình 46 ms vẫn có thể làm cuộc gọi rè và đứng hình, trong khi đường 181 ms lại chạy rất đều. Vì vậy bạn cần đọc cả hai dòng tổng kết mà ping in ra ở cuối:`, bash({ title: 'Dòng tổng kết của ping', skip: 'cần Internet cho ping đi qua', solo: 1 })`
ping -c 10 1.1.1.1
# 10 packets transmitted, 8 received, 20% packet loss
# rtt min/avg/max/mdev = 8.0/46.1/130.0/42.0 ms`, `
- **packet loss** là phần trăm gói đi mà không có trả lời. Với gọi thoại và gọi video, mức thường được khuyên là dưới 1%.
- **avg** là RTT trung bình, còn **min** cho biết đường này nhanh nhất có thể tới đâu.
- **mdev** (macOS ghi là stddev) cho biết các lần đo dao động nhiều hay ít. Độ dao động này gọi là **jitter**.

~ Xe buýt nào cũng tới trễ đúng 10 phút thì bạn vẫn tính được giờ. Xe lúc sớm 2 phút, lúc trễ 40 phút mới làm lỡ việc, dù trung bình có khi còn đẹp hơn.

Jitter lớn thường do hàng đợi lúc đầy lúc vơi, hoặc Wi-Fi phải phát lại nhiều lần. App gọi video chống lại bằng cách giữ sẵn một đoạn ngắn rồi mới phát, nên jitter càng lớn thì tiếng càng trễ.

! Gói ping bị mất không phải lúc nào cũng là mạng hỏng. Nhiều router và server cố ý trả lời ping rất ít, nên bạn chỉ tin khi chính máy đích bị mất gói và ứng dụng cũng thấy chậm.`],
      v: ['tabs', { title: 'Mười lần ping, ba kiểu đường', tabs: [
        { name: 'Cắm dây, server gần', s: { v: [5, 5, 6, 5, 5, 6, 5, 5, 5, 6] }, o: '0% packet loss\nmin/avg/max/mdev = 5/5.3/6/0.5 ms', n: 'Thấp và đều. Việc gì cũng chạy tốt.' },
        { name: 'Server ở Mỹ', s: { v: [181, 180, 182, 181, 180, 181, 183, 181, 180, 181] }, o: '0% packet loss\nmin/avg/max/mdev = 180/181.0/183/0.9 ms', n: 'Cao nhưng **rất đều** và không mất gói. Tải tệp vẫn nhanh, chỉ có gọi thoại là hai người hay nói chồng lên nhau.' },
        { name: 'Wi-Fi yếu', s: { v: [8, 45, 12, 0, 130, 9, 60, 0, 15, 90] }, o: '20% packet loss\nmin/avg/max/mdev = 8/46.1/130/42.0 ms', n: 'Trung bình thấp hơn server ở Mỹ nhiều, nhưng lúc 8 ms lúc 130 ms và **mất hai gói**. Cuộc gọi qua đường này là tệ nhất.' }] }] },
    { t: 'Băng thông khác thông lượng thế nào', s: 'Thông lượng', g: 'k', d: [`
**Băng thông** (bandwidth) là sức chứa tối đa của một đoạn đường, còn **thông lượng** (throughput) là tốc độ bạn thật sự nhận được.

~ Tiệm nướng được 500 bánh mỗi giờ nhưng chỉ có một người gói, mà người đó gói được 60. Khách cũng chỉ nhận được 60.

Thông lượng bị giới hạn bởi **chặng chậm nhất** trên đường đi. Nhà bạn có cáp quang 1 Gbps, nhưng Wi-Fi ở góc phòng chỉ đạt 40 Mbps thì bạn được 40 Mbps. Vì vậy khi mạng chậm, việc đầu tiên là tìm xem **chặng nào** đang chậm, chứ không phải nâng gói cước. Cách tìm nằm ở chương 38.`],
      v: ['tabs', { title: 'Đoạn nào hẹp nhất?', tabs: [
        { name: 'Wi-Fi yếu', s: { a: 40, b: 1000, c: 300 }, n: 'Wi-Fi là đoạn hẹp nhất nên bạn chỉ nhận được **40 Mbps**, dù cáp quang nhanh gấp 25 lần.' },
        { name: 'Lại gần Wi-Fi', s: { a: 600, b: 1000, c: 300 }, n: 'Khi Wi-Fi lên 600 Mbps thì tới lượt server là đoạn hẹp nhất, còn **300 Mbps**.' },
        { name: 'Nâng gói cước', s: { a: 40, b: 2000, c: 300 }, n: 'Bạn nâng cáp lên 2 Gbps mà không sửa Wi-Fi thì vẫn được **40 Mbps**, tốn tiền vô ích.' }] }] }],
  quiz: [
    { q: 'Ping tới server ở Mỹ là 180 ms. Nâng gói cước từ 100 Mbps lên 1 Gbps thì sao?', a: ['Còn khoảng 18 ms', 'Gần như không đổi', 'Giảm chừng một nửa'], c: 1, w: 'Gần hết thời gian đó là tín hiệu chạy đường dài, không phụ thuộc vào băng thông.' },
    { q: 'Hai đường cùng có ping trung bình 40 ms. Đường A dao động 1 ms, đường B dao động 35 ms. Gọi video nên chọn đường nào?', a: ['A', 'B', 'Như nhau, vì trung bình bằng nhau'], c: 0, w: 'Đường B lúc nhanh lúc chậm vì hàng đợi trên đó lúc vơi lúc đầy. App phải giữ sẵn nhiều tiếng hơn để bù, nên cuộc gọi vừa trễ vừa dễ rè.' },
    { q: 'Gói 1.500 byte lên đường 100 Mbps mất bao lâu để đẩy hết lên dây?', a: ['0,12 ms', '1,2 ms', '15 ms'], c: 0, w: '1.500 × 8 = 12.000 bit, chia cho 100.000.000 bit mỗi giây.' },
    { q: 'Đường Internet của tiệm là 1 Gbps, laptop bắt Wi-Fi được 200 Mbps, còn server chỉ gửi được 500 Mbps. Laptop tải nhanh nhất được bao nhiêu?', a: ['1 Gbps', '500 Mbps', '200 Mbps'], c: 2, w: 'Chặng chậm nhất trên đường quyết định tốc độ.' },
    { q: 'Màn hình gọi 20 API nối tiếp nhau tới server ở Mỹ, với ping 180 ms. Cách nào giảm thời gian chờ nhiều nhất?', a: ['Nén dữ liệu trả về', 'Gộp thành một lần gọi', 'Dùng gói cước nhanh hơn'], c: 1, w: 'Mỗi lần gọi nối tiếp mất ít nhất một lượt đi về, nên 20 × 180 ms là 3,6 giây chỉ để chờ. Gộp lại thì chỉ còn một lượt.' }]
});
