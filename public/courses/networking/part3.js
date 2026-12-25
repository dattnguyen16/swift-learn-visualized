part('IP và định tuyến',
{
  id: 'dia-chi-ip', name: 'Địa chỉ IPv4', sum: 'Một dãy 32 bit cắt làm hai: phần chỉ mạng và phần chỉ máy.',
  steps: [
    { t: 'Phần mạng và phần máy', s: 'Mạng và máy', g: 'k', d: [`
Địa chỉ IPv4 dài **32 bit**, viết thành bốn số từ 0 tới 255. Điều quan trọng là nó được cắt làm hai phần:

- **Phần mạng** ở bên trái, giống nhau với mọi máy trong cùng một mạng.
- **Phần máy** ở bên phải, mỗi máy một số khác nhau.

Con số sau dấu gạch chéo gọi là **prefix**, cho biết cắt ở đâu. «192.168.10.77/26» nghĩa là 26 bit đầu là phần mạng, 6 bit còn lại là phần máy.

Kéo thanh prefix bên cạnh và xem ranh giới dịch chuyển.

~ Giống số nhà và tên phố. Người giao hàng tìm phố trước, tới phố rồi mới tìm số nhà. Router cũng chỉ quan tâm tới “phố”.`],
      v: ['subnet', { title: 'Cắt 32 bit ở đâu?', ip: '192.168.10.77', p: 26 }] },
    { t: 'Subnet mask và số máy', s: 'Subnet mask', g: 't', d: [`
Câu hỏi thật sự khi nhìn «192.168.10.77/26» là: máy .130 có **cùng mạng** với mình không? Cùng thì gửi thẳng, khác thì phải nhờ router. Mask cho câu trả lời.

**Subnet mask** nói cùng một chuyện với prefix, theo kiểu cũ: phần mạng toàn bit 1, phần máy toàn bit 0. «/26» viết thành «255.255.255.192».

Mỗi mạng mất hai địa chỉ: địa chỉ **đầu** là tên của mạng, địa chỉ **cuối** là broadcast. Nên số máy dùng được là 2 mũ (32 − prefix), rồi trừ 2.`,
      grid('Prefix|Mask|Số máy|Bước nhảy', [
        ['/24', '255.255.255.0', '254', '256'],
        ['/25', '255.255.255.128', '126', '128'],
        ['/26', '255.255.255.192', '62', '64'],
        ['/27', '255.255.255.224', '30', '32'],
        ['/28', '255.255.255.240', '14', '16'],
        ['/29', '255.255.255.248', '6', '8'],
        ['/30', '255.255.255.252', '2', '4']]), `
Để ý: bước nhảy cộng với số cuối của mask luôn bằng **256**. Chương sau dùng mẹo này.

Riêng «/31» dành cho đường nối thẳng hai router: không cần địa chỉ mạng và broadcast, nên dùng được cả hai.`] },
    { t: 'Địa chỉ riêng và địa chỉ đặc biệt', s: 'Địa chỉ đặc biệt', g: 't', d: [`
Có khoảng 4,3 tỉ địa chỉ IPv4, không đủ cho mọi thiết bị. Vì vậy vài dải được dành làm **địa chỉ riêng**: nhà nào cũng dùng lại được, nhưng không đi được trên Internet. Máy bạn gần như chắc chắn đang dùng một địa chỉ riêng.`,
      grid('Dải|Ý nghĩa', [
        ['10.0.0.0/8', 'Riêng, hay gặp ở công ty và cloud'],
        ['172.16.0.0/12', 'Riêng, từ 172.16 tới 172.31'],
        ['192.168.0.0/16', 'Riêng, hay gặp ở nhà'],
        ['127.0.0.0/8', 'Chính máy đang dùng (loopback)'],
        ['169.254.0.0/16', 'Máy tự đặt khi không xin được địa chỉ (chương 13)'],
        ['100.64.0.0/10', 'Nhà mạng dùng khi thiếu địa chỉ công cộng (chương 14)'],
        ['224.0.0.0/4', 'Multicast, gửi cho một nhóm máy'],
        ['192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24', 'Dành cho ví dụ trong tài liệu, khoá này dùng chúng']]),
      from(rfcs(791, 'IPv4', 1918, 'địa chỉ riêng', 5737, 'địa chỉ cho ví dụ'), links('https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml', 'IANA: danh sách dải đặc biệt'))],
      v: ['sorter', { title: 'Đi được trên Internet không?', ask: 'Địa chỉ này là riêng hay công cộng?', yes: 'Riêng', no: 'Công cộng', items: [
        { txt: '«192.168.1.10»', yes: true, why: 'Dải hay gặp nhất trong nhà.' },
        { txt: '«8.8.8.8»', yes: false, why: 'Một DNS resolver công cộng, ai cũng gọi được.' },
        { txt: '«172.20.5.1»', yes: true, why: '172.16.0.0/12 chạy từ 172.16 tới 172.31, có cả 172.20.' },
        { txt: '«172.32.5.1»', yes: false, why: 'Vừa ra khỏi dải riêng. Nhìn giống nhưng không phải.' },
        { txt: '«10.255.0.3»', yes: true, why: 'Cả dải bắt đầu bằng 10 là riêng.' }] }] }],
  quiz: [
    { q: 'Trong «10.1.2.3/16», phần mạng là gì?', a: ['10', '10.1', '10.1.2'], c: 1, w: '16 bit là hai byte đầu.' },
    { q: 'Mạng /28 có bao nhiêu máy dùng được?', a: ['16', '14', '28'], c: 1, w: 'Còn 4 bit cho máy: 16 địa chỉ, trừ địa chỉ mạng và broadcast.' },
    { q: 'Địa chỉ nào không đi được trên Internet?', a: ['172.20.0.1', '1.1.1.1', '203.0.114.9'], c: 0, w: 'Nó nằm trong 172.16.0.0/12, dải riêng.' },
    { q: 'Prefix càng lớn thì mạng càng thế nào?', a: ['Lớn', 'Nhỏ', 'Nhanh'], c: 1, w: 'Phần mạng chiếm nhiều bit hơn, phần máy còn ít bit hơn.' },
    { q: 'Máy 10.0.0.20/24 và máy 10.0.1.20/24 cắm chung một switch, không có router. Ping nhau được không?', a: ['Được, vì chung switch', 'Không, mỗi máy cho rằng máy kia ở mạng khác nên tìm gateway', 'Được, nhưng chậm'], c: 1, w: 'Máy gửi quyết định dựa vào prefix của chính nó, chứ không dựa vào dây cắm ở đâu.' }]
},
{
  id: 'chia-subnet', name: 'Chia subnet', sum: 'Tìm mạng, broadcast và dải máy bằng tay trong vài giây.',
  steps: [
    { t: 'Bốn bước', s: 'Bốn bước', g: 'm', d: [`
Đừng đổi cả địa chỉ ra nhị phân. Chỉ có **một byte** đáng quan tâm: byte bị prefix cắt ngang. Các byte bên trái giữ nguyên, các byte bên phải là 0 hoặc 255.

Cho «192.168.10.77/26». Bốn bước ra mọi thứ:

- **Bước nhảy**: mask kết thúc bằng 192, nên bước nhảy là 256 − 192 = **64**.
- **Địa chỉ mạng**: đếm 0, 64, 128, 192. Số 77 nằm giữa 64 và 128, nên mạng là **.64**.
- **Broadcast**: ngay trước mốc kế tiếp, tức **.127**.
- **Dải máy**: ở giữa, từ **.65** tới **.126**.

Đoạn code bên dưới làm đúng bốn bước này.`],
      v: ['trace', { title: 'Tính bằng code', code: python({ solo: 1, run: 'bước nhảy 64\nmạng .64, broadcast .127\nmáy .65 tới .126' })`
host, prefix = 77, 26

step = 2 ** (32 - prefix)
net = host // step * step
broadcast = net + step - 1

print(f"bước nhảy {step}")
print(f"mạng .{net}, broadcast .{broadcast}")
print(f"máy .{net + 1} tới .{broadcast - 1}")`, frames: [
        { l: [1], s: {}, n: 'Chỉ cần nhìn số cuối, vì /26 cắt ở trong byte thứ tư.' },
        { l: [3, 7], s: { step: 64 }, o: 'bước nhảy 64', n: 'Còn 6 bit cho máy, 2 mũ 6 là 64. Các mạng bắt đầu ở 0, 64, 128, 192.' },
        { l: [4], s: { step: 64, net: 64 }, n: '«77 // 64» là 1, nhân lại 64 được **64**. Đó là mốc ngay trước 77.' },
        { l: [5, 8], s: { step: 64, net: 64, last: 127 }, o: 'mạng .64, broadcast .127', n: 'Mốc kế tiếp là 128, trừ 1 ra broadcast.' },
        { l: [9], s: { step: 64, net: 64, last: 127, all: 1 }, o: 'máy .65 tới .126', n: 'Bỏ hai đầu, còn 62 máy.' }] }] },
    { t: 'Máy ra đề', s: 'Máy ra đề', g: 'q', d: [`
Kỹ năng này chỉ có được bằng cách làm nhiều. Bốn câu đầu nằm trong byte cuối, sau đó sẽ có câu rơi vào byte thứ ba.

Khi prefix nhỏ hơn 24, làm y như cũ nhưng ở **byte thứ ba**. Ví dụ «172.16.45.200/20»: mask là 255.255.**240**.0, bước nhảy 16. Số 45 nằm giữa 32 và 48, nên mạng là **172.16.32.0**, broadcast là **172.16.47.255**.

Làm đúng mười câu liền mà không tra bảng là đủ.`],
      v: ['drill', { title: 'Luyện chia subnet' }] },
    { t: 'Chia theo nhu cầu: VLSM', s: 'VLSM', g: 'm', d: [`
Tiệm có một dải «192.168.1.0/24» và cần bốn mạng cỡ khác nhau. Chia đều thì chỗ thừa chỗ thiếu. **VLSM** là cho mỗi mạng một prefix riêng.

Quy tắc: **cấp mạng lớn nhất trước**. Mỗi mạng chọn prefix nhỏ nhất vừa đủ máy, rồi nối tiếp nhau.

Cấp từ lớn xuống nhỏ thì mốc nào cũng tự rơi đúng chỗ. Cấp mạng nhỏ trước dễ để lại khoảng trống không dùng được.`,
      python({ title: 'Cấp địa chỉ tự động', solo: 1, run: 'nhân viên    192.168.1.0/25     126 máy\nkhách        192.168.1.128/26   62 máy\ncamera       192.168.1.192/27   30 máy\nnối router   192.168.1.224/30   2 máy' })`
import ipaddress

needs = {"nối router": 2, "khách": 50,
         "nhân viên": 100, "camera": 20}
at = int(ipaddress.ip_address("192.168.1.0"))

for name, count in sorted(needs.items(), key=lambda x: -x[1]):
    prefix = 32
    while 2 ** (32 - prefix) - 2 < count:
        prefix -= 1
    net = ipaddress.ip_network((at, prefix))
    print(f"{name:12} {net!s:18} {net.num_addresses - 2} máy")
    at += net.num_addresses`],
      v: ['tabs', { title: 'Lấp đầy một /24', tabs: [
        { name: '1. Nhân viên', s: { k: 1 }, n: 'Cần 100 máy: /25 cho 126. Chiếm nửa đầu.' },
        { name: '2. Khách', s: { k: 2 }, n: 'Cần 50 máy: /26 cho 62. Bắt đầu ngay ở .128.' },
        { name: '3. Camera', s: { k: 3 }, n: 'Cần 20 máy: /27 cho 30. Bắt đầu ở .192.' },
        { name: '4. Nối router', s: { k: 4 }, n: 'Cần 2 địa chỉ: /30 là vừa. Còn dư từ .228 tới .255 cho sau này.' }] }] },
    { t: 'Kiểm tra đáp án bằng Python', s: 'Kiểm bằng Python', g: 'm', d: [`
Thư viện «ipaddress» có sẵn trong Python. Dùng nó để kiểm tra bài tự làm, và dùng trong code thật thay vì tự cắt chuỗi.`,
      python({ title: 'Kiểm tra ba bài khó', solo: 1, run: '172.16.32.0/20 → 172.16.47.255\n10.10.14.128/27 → 10.10.14.159\n192.168.5.32/28 → 192.168.5.47\nTrue' })`
import ipaddress as ipa

for text in ["172.16.45.200/20",
             "10.10.14.130/27", "192.168.5.33/28"]:
    net = ipa.ip_interface(text).network
    print(net, "→", net.broadcast_address)

shop = ipa.ip_network("192.168.1.0/25")
print(ipa.ip_address("192.168.1.77") in shop)`, `
«ip_interface» là một máy kèm prefix, «ip_network» là cả mạng. Đưa «192.168.10.77/26» cho «ip_network» sẽ báo lỗi, vì 77 không phải địa chỉ đầu của mạng.`, from(rfcs(4632, 'CIDR'), links('https://docs.python.org/3/library/ipaddress.html', 'Python: ipaddress'))] }],
  quiz: [
    { q: 'Địa chỉ mạng của «192.168.5.200/27»?', a: ['192.168.5.192', '192.168.5.200', '192.168.5.128'], c: 0, w: 'Bước nhảy 32: …, 160, 192, 224. Số 200 nằm sau 192.' },
    { q: 'Broadcast của «10.0.0.5/29»?', a: ['10.0.0.6', '10.0.0.7', '10.0.0.255'], c: 1, w: 'Bước nhảy 8: mạng bắt đầu từ 0, kết thúc ở 7.' },
    { q: 'Cần 60 máy thì chọn prefix nào?', a: ['/27', '/26', '/25'], c: 1, w: '/27 chỉ có 30, /26 có 62 là vừa đủ.' },
    { q: 'VLSM nên cấp mạng nào trước?', a: ['Nhỏ nhất', 'Lớn nhất', 'Quan trọng nhất'], c: 1, w: 'Mạng lớn phải bắt đầu ở mốc lớn, cấp trước thì mốc còn trống.' },
    { q: 'Mạng «192.168.1.64/26» hết chỗ, muốn mở thành /25. Cần để ý gì?', a: ['Không gì cả, chỉ đổi số', 'Mạng /25 chứa nó bắt đầu từ .0, nên dải .0 tới .63 cũng phải đang trống', 'Phải đổi sang dải 10.0.0.0'], c: 1, w: 'Mốc của /25 chỉ có thể là .0 hoặc .128. Vì vậy khi chia lần đầu nên chừa chỗ cho mạng sẽ lớn lên.' }]
},
{
  id: 'goi-ip', name: 'Gói IP trên đường', sum: 'TTL, MTU và những thông báo lỗi ICMP dọc đường.',
  steps: [
    { t: 'Header của gói IP', s: 'Header IP', g: 'c', d: [`
Header IPv4 dài ít nhất 20 byte. Bấm vào từng ô để xem. Ba ô đáng nhớ nhất là **TTL**, **Protocol** và **địa chỉ đích**.

IP làm việc kiểu **cố hết sức**: nó thử chuyển, nhưng không hứa gói sẽ tới, không hứa đúng thứ tự, cũng không báo cho bạn biết khi mất.

Nghe thì tệ, nhưng đó là chủ ý. Router không phải nhớ gì về từng cuộc trò chuyện nên chuyển được rất nhiều gói. Ai cần chắc chắn thì **hai đầu tự lo**, như TCP ở chương 21.`],
      v: ['fields', { title: 'Header IPv4', h: 54, rows: [
        ['Bản', 4, '4', 'Phiên bản IP. IPv6 ghi 6 ở đúng chỗ này.', 'plain', '', 'Version'],
        ['IHL', 4, '5', 'Độ dài header tính theo nhóm 4 byte. 5 nghĩa là 20 byte.', 'plain'],
        ['DSCP, ECN', 8, '0', 'Mức ưu tiên, và cờ báo mạng sắp nghẽn.', 'plain'],
        ['Tổng độ dài', 16, '1500', 'Cả header lẫn dữ liệu, tính bằng byte.', 'plain'],
        ['Số nhận dạng', 16, '0x1c46', 'Các mảnh của cùng một gói mang chung số này.', 'ans'],
        ['Cờ', 3, 'DF', 'Cờ **DF** nghĩa là cấm chia nhỏ. Hầu hết gói TCP hiện nay bật cờ này.', 'ans'],
        ['Vị trí mảnh', 13, '0', 'Mảnh này nằm ở đâu trong gói gốc.', 'ans'],
        ['TTL', 8, '64', 'Giảm 1 ở mỗi router. Về 0 thì gói bị bỏ.', 'ask'],
        ['Protocol', 8, '6', 'Bên trong là gì: **1** là ICMP, **6** là TCP, **17** là UDP.', 'ask'],
        ['Mã kiểm header', 16, '0xb1e6', 'Chỉ kiểm phần header. Router phải tính lại vì TTL vừa đổi.', 'plain'],
        ['Địa chỉ nguồn', 32, '192.168.1.10', 'Máy gửi. Không ai kiểm tra nó là thật, nên có thể bị giả mạo (chương 29).', 'data'],
        ['Địa chỉ đích', 32, '203.0.113.10', 'Máy nhận. Router chỉ cần ô này để chọn đường.', 'ip']] }] },
    { t: 'TTL và traceroute', s: 'TTL, traceroute', g: 'c', d: [`
**TTL** chặn gói đi vòng mãi. Mỗi router trừ 1, về 0 thì bỏ gói và gửi lại cho nguồn một thông báo **ICMP Time Exceeded**, trong đó có địa chỉ của chính router đó.

«traceroute» lợi dụng đúng điều này: gửi gói với TTL là 1, rồi 2, rồi 3. Lần lượt từng router trên đường tự khai tên.

Một dòng «* * *» thường chỉ là router đó không muốn trả lời, không hẳn là hỏng. Các dòng sau vẫn hiện thì đường vẫn thông.`],
      v: ['net', { title: 'traceroute hỏi đường', nodes: { a: [-208, 70, 'pc', 'Bạn'], r: [-76, -34, 'router', 'Router 1'], t: [66, 44, 'router', 'Router 2'], b: [208, -60, 'server', 'Server'] }, links: ['a-r', 'r-t', 't-b'], frames: [
        { p: [['a>r', 'TTL 1', 'ip']], hot: 'a', run: ['a-r'], n: 'Gói đầu tiên có TTL là 1.', o: '' },
        { p: [['r>a', 'hết hạn', 'bad']], hot: 'r', run: ['a-r'], n: 'Router 1 trừ còn 0, bỏ gói, báo lại. Bạn biết chặng thứ nhất là ai.', o: '1  192.168.1.1   2 ms' },
        { p: [['r>t', 'TTL 2 → 1', 'ip']], hot: 'r', run: ['a-r', 'r-t'], n: 'Gói thứ hai có TTL là 2, qua được router 1.', o: '1  192.168.1.1   2 ms' },
        { p: [['t>r', 'hết hạn', 'bad']], hot: 't', run: ['a-r', 'r-t'], n: 'Tới router 2 thì hết. Router 2 tự khai.', o: '1  192.168.1.1   2 ms\n2  198.51.100.1  9 ms' },
        { p: [['b', 'TTL 3', 'eth']], hot: 'b', run: ['a-r', 'r-t', 't-b'], n: 'Gói thứ ba tới nơi, server trả lời. Xong.', o: '1  192.168.1.1   2 ms\n2  198.51.100.1  9 ms\n3  203.0.113.10  14 ms' }] }] },
    { t: 'MTU: gói quá to thì sao', s: 'MTU', g: 'v', d: [`
**MTU** là gói lớn nhất một đoạn đường chở được. Ethernet là **1.500** byte. Đường có VPN hoặc cáp quang kiểu **PPPoE** thì nhỏ hơn, vì mất chỗ cho lớp bọc thêm.

Gói lớn hơn MTU của chặng kế tiếp thì:

- **Không có cờ DF**: router chia thành nhiều mảnh, máy đích ghép lại. Chậm và dễ hỏng.
- **Có cờ DF**: router bỏ gói và báo **ICMP “cần chia nhỏ”** kèm MTU của nó. Máy gửi tự giảm cỡ gói. Việc này gọi là **dò MTU**.

! Nhiều nơi chặn sạch ICMP cho “an toàn”. Thông báo kia không về được nữa, máy gửi cứ gửi gói to rồi mất. Triệu chứng rất lạ: **ping được, trang nhỏ mở được, trang lớn thì treo**.`],
      v: ['net', { title: 'Đường có một chặng hẹp', nodes: { a: [-208, 66, 'pc', 'Bạn'], r: [-70, -30, 'router', 'Router'], v: [72, 40, 'lb', 'VPN 1420'], b: [208, -56, 'server', 'Server'] }, links: [['a-r', '1500'], ['r-v', '1420'], ['v-b', '1500']], modes: [
        { name: 'ICMP về được', frames: [
          { p: [['a', '1500 byte', 'ip']], hot: 'a', n: 'Bạn gửi gói 1.500 byte, có cờ DF.' },
          { p: [['r>a', 'tối đa 1420', 'ask']], hot: 'r', run: ['a-r'], n: 'Router không chuyển nổi. Nó bỏ gói và báo lại con số 1.420.' },
          { p: [['b', '1420 byte', 'eth']], hot: 'b', run: ['a-r', 'r-v', 'v-b'], n: 'Máy bạn gửi lại với gói nhỏ hơn. Người dùng không nhận ra gì.' }] },
        { name: 'ICMP bị chặn', frames: [
          { p: [['a', '1500 byte', 'ip']], hot: 'a', n: 'Vẫn gói 1.500 byte, cờ DF.' },
          { p: [['r', 'bỏ gói', 'bad']], hot: 'r', n: 'Router bỏ gói. Thông báo ICMP bị firewall chặn mất.' },
          { p: [['a', 'gửi lại 1500', 'bad']], hot: 'a', n: 'Máy bạn tưởng gói bị thất lạc nên gửi lại y như cũ. Trang **treo mãi**.' }] }] }] },
    { t: 'ICMP: những lời nhắn về đường đi', s: 'ICMP', g: 't', d: [`
**ICMP** là kênh để máy và router báo cho nhau về tình trạng của mạng. Bốn loại bạn sẽ gặp:`,
      grid('Thông báo|Nghĩa là', [
        ['Echo request, reply', 'Ping hỏi và trả lời'],
        ['Destination unreachable', 'Không có đường, hoặc không ai nghe ở cổng đó'],
        ['Time exceeded', 'TTL về 0, «traceroute» sống nhờ loại này'],
        ['Fragmentation needed', 'Gói quá to, kèm MTU cho phép']]), `
Lab này nối ba “máy” thành một hàng, máy ở giữa làm router, rồi chạy «traceroute» qua nó:`,
      bash({ title: 'Lab: traceroute qua router của bạn', solo: 1, run: '1 10.1.0.1\n2 10.2.0.2' })`
for n in khach rt web; do sudo ip netns add $n; done
sudo ip link add k0 netns khach type veth peer name r1 netns rt
sudo ip link add w0 netns web type veth peer name r2 netns rt
sudo ip -n khach addr add 10.1.0.2/24 dev k0
sudo ip -n rt addr add 10.1.0.1/24 dev r1
sudo ip -n rt addr add 10.2.0.1/24 dev r2
sudo ip -n web addr add 10.2.0.2/24 dev w0
sudo ip -n khach link set k0 up; sudo ip -n web link set w0 up
sudo ip -n rt link set r1 up;    sudo ip -n rt link set r2 up
sudo ip -n khach route add default via 10.1.0.1
sudo ip -n web route add default via 10.2.0.1
sudo ip netns exec rt sysctl -qw net.ipv4.ip_forward=1

sudo ip netns exec khach traceroute -n -q 1 10.2.0.2 \
  | tail -n +2 | awk '{print $1, $2}'

for n in khach rt web; do sudo ip netns del $n; done`, `
Dòng «ip_forward=1» là thứ biến một máy Linux bình thường thành router: cho phép chuyển gói không phải của mình.`, from(rfcs(791, 'IPv4', 792, 'ICMP', 1191, 'dò MTU'))] }],
  quiz: [
    { q: '«traceroute» biết tên từng router nhờ đâu?', a: ['Danh sách của nhà mạng', 'Router báo lại khi TTL về 0', 'DNS'], c: 1, w: 'Tăng dần TTL thì lần lượt từng router trên đường phải lên tiếng.' },
    { q: 'Ping được nhưng trang lớn cứ treo, nhất là khi bật VPN. Nghi gì trước?', a: ['DNS', 'MTU', 'Mật khẩu Wi-Fi'], c: 1, w: 'Gói nhỏ lọt, gói to thì không.' },
    { q: 'Vì sao không nên chặn toàn bộ ICMP?', a: ['Vì nó mang dữ liệu của người dùng', 'Vì hỏng việc dò MTU', 'Vì trái luật'], c: 1, w: 'Máy gửi không biết phải giảm cỡ gói.' },
    { q: 'Protocol trong header IP bằng 17. Bên trong là gì?', a: ['TCP', 'UDP', 'ICMP'], c: 1, w: '1 là ICMP, 6 là TCP, 17 là UDP.' },
    { q: '«traceroute» hiện dòng 3 và 4 là «* * *», dòng 5 là server với 30 ms. Mạng hỏng ở đâu?', a: ['Ở router thứ 3', 'Ở giữa router 3 và 4', 'Không hỏng, hai router đó chỉ không trả lời'], c: 2, w: 'Gói đã tới được dòng 5 thì chắc chắn đã đi qua dòng 3 và 4. Chỉ lo khi từ một dòng trở đi **toàn bộ** là dấu sao.' }]
},
{
  id: 'dhcp', name: 'DHCP', sum: 'Vì sao vào Wi-Fi là có ngay địa chỉ IP mà không phải gõ gì.',
  steps: [
    { t: 'Xin địa chỉ qua bốn bước', s: 'Bốn bước DORA', g: 'c', d: [`
Máy mới vào mạng chưa có IP, chưa biết router ở đâu. Nó hỏi cả mạng, và **DHCP server** (thường nằm luôn trong router) trả lời. Bốn bước, gọi tắt là **DORA**: Discover, Offer, Request, Ack.

Sao đã được mời rồi còn phải xin? Vì có thể **nhiều server** cùng mời. Bước Request nói cho tất cả biết máy đã chọn ai.

~ Khách vào tiệm hỏi to “còn bàn trống không?”. Hai nhân viên cùng mời. Khách nói “tôi ngồi bàn 5”, người kia biết là khỏi giữ bàn của mình.`],
      v: ['ladder', { title: 'Điện thoại vào Wi-Fi của tiệm', cols: [['Điện thoại', 'phone'], ['Router', 'router']], rows: [
        [0, 1, 'Discover', 'ask', 'Gửi **broadcast** từ địa chỉ «0.0.0.0» tới «255.255.255.255»: có ai cấp địa chỉ không?', [['IP của điện thoại', '0.0.0.0']]],
        [1, 0, 'Offer: 192.168.1.57', 'ans', 'Router chọn một địa chỉ đang rảnh và mời.', [['IP của điện thoại', '0.0.0.0'], ['Được mời', '192.168.1.57', 1]]],
        [0, 1, 'Request: 192.168.1.57', 'ask', 'Vẫn broadcast, để mọi DHCP server đều biết máy đã chọn ai.', [['IP của điện thoại', '0.0.0.0'], ['Xin', '192.168.1.57', 1]]],
        [1, 0, 'Ack', 'safe', 'Xác nhận. Kèm theo mọi thứ cần để dùng mạng.', [['IP', '192.168.1.57', 1], ['Mask', '255.255.255.0'], ['Gateway', '192.168.1.1'], ['DNS', '192.168.1.1'], ['Hạn thuê', '24 giờ']]]] }] },
    { t: 'Địa chỉ là đồ thuê', s: 'Thuê có hạn', g: 'k', d: [`
Địa chỉ chỉ được **cho thuê** trong một thời hạn, để khách về rồi thì địa chỉ được dùng lại. Hết **nửa thời hạn**, máy tự xin gia hạn thẳng với server cũ, thường được giữ nguyên địa chỉ.

Vì vậy khi bật lại Wi-Fi, bạn hay chỉ thấy hai gói **Request** và **Ack**: máy còn nhớ địa chỉ cũ nên xin lại luôn, bỏ qua hai bước đầu.

Tự xem: lọc «dhcp» trong Wireshark, tắt Wi-Fi rồi bật lại.

Máy cần địa chỉ cố định như máy in thì đặt **giữ chỗ** trong router: MAC này luôn nhận IP này.`, from(rfcs(2131, 'DHCP'))],
      v: ['timeline', { title: 'Thuê địa chỉ 24 giờ', unit: 'giờ', keys: { run: 'Đang dùng', other: 'Gia hạn', block: 'Mất địa chỉ', wait: 'Thử lại' }, modes: [
        { name: 'Bình thường', lanes: [{ n: 'Điện thoại', segs: [[0, 12, 'đang dùng', 'run'], [12, 1.2, '', 'other'], [13.2, 12, 'dùng tiếp', 'run'], [25.2, 1.2, '', 'other']] }, { n: 'DHCP server', segs: [[12, 1.2, '', 'other'], [25.2, 1.2, '', 'other']] }], note: 'Nửa hạn thì gia hạn một lần. Người dùng không thấy gì, địa chỉ không đổi.' },
        { name: 'Server hỏng', lanes: [{ n: 'Điện thoại', segs: [[0, 12, 'đang dùng', 'run'], [12, 12, 'xin mãi không ai trả lời', 'wait'], [24, 6, 'mất IP', 'block']] }, { n: 'DHCP server', segs: [[0, 10, '', 'run']] }], note: 'Vẫn dùng được địa chỉ cũ cho tới hết hạn. Vì vậy DHCP hỏng lúc sáng mà **chiều mọi người mới kêu**.' }] }] },
    { t: 'Khi không xin được', s: 'Không xin được', g: 'v', d: [`
Không ai trả lời thì máy tự đặt một địa chỉ trong dải **169.254.0.0/16**. Thấy địa chỉ này nghĩa là: **đã nối dây hoặc Wi-Fi, nhưng không có DHCP server nào trả lời**.

Đi tìm theo thứ tự: DHCP server còn chạy không, cổng switch có nằm sai VLAN không, dải địa chỉ có bị cấp hết không.

! Ai đó cắm nhầm một chiếc router Wi-Fi mua ngoài tiệm vào mạng công ty là có ngay **hai** DHCP server. Máy nào hỏi trúng cái sai thì nhận gateway sai và mất mạng. Switch công ty có tính năng **DHCP snooping** để chặn.`],
      v: ['sorter', { title: 'Nhìn IP đoán chuyện', ask: 'Máy đã xin được địa chỉ từ DHCP chưa?', yes: 'Đã được', no: 'Chưa được', items: [
        { txt: 'IP «192.168.1.57», gateway «192.168.1.1»', yes: true, why: 'Có đủ địa chỉ và gateway.' },
        { txt: 'IP «169.254.88.3», không có gateway', yes: false, why: 'Máy tự đặt vì không ai trả lời.' },
        { txt: 'IP «0.0.0.0»', yes: false, why: 'Còn đang hỏi, chưa có gì.' },
        { txt: 'IP «10.0.3.12», gateway «10.0.3.1»', yes: true, why: 'Dải 10 hay gặp ở công ty và quán cà phê.' }] }] }],
  quiz: [
    { q: 'Bốn bước của DHCP theo đúng thứ tự?', a: ['Discover, Offer, Request, Ack', 'Request, Offer, Discover, Ack', 'Offer, Discover, Ack, Request'], c: 0, w: 'DORA: tìm, mời, xin, chốt.' },
    { q: 'Máy có IP «169.254.10.5». Chuyện gì đã xảy ra?', a: ['Bị chặn bởi firewall', 'Không xin được DHCP nên tự đặt', 'Đang dùng VPN'], c: 1, w: 'Kiểm tra DHCP server và VLAN của cổng.' },
    { q: 'DHCP server cho biết thêm gì ngoài IP?', a: ['Chỉ IP', 'Mask, gateway, DNS và hạn thuê', 'Mật khẩu Wi-Fi'], c: 1, w: 'Đủ để máy vừa vào là dùng được Internet.' },
    { q: 'Quán có 100 địa chỉ, hạn thuê 24 giờ, mỗi ngày 300 khách ghé chừng một tiếng. Buổi chiều khách không vào được mạng. Sửa gì?', a: ['Mua đường truyền nhanh hơn', 'Rút hạn thuê xuống một hai giờ', 'Đổi mật khẩu Wi-Fi'], c: 1, w: 'Khách về rồi mà địa chỉ vẫn bị giữ tới hôm sau. Hạn ngắn thì địa chỉ quay vòng kịp. Mở rộng dải địa chỉ cũng là một cách.' }]
},
{
  id: 'nat', name: 'NAT', sum: 'Cả nhà dùng chung một địa chỉ công cộng, phân biệt nhau bằng số cổng.',
  steps: [
    { t: 'Đổi địa chỉ ở cửa ra', s: 'Đổi địa chỉ', g: 'c', d: [`
Địa chỉ riêng không đi được trên Internet. Router nhà bạn giải quyết bằng **NAT**: gói đi ra thì thay địa chỉ nguồn bằng địa chỉ công cộng của router.

Nhiều máy cùng ra thì sao biết gói trả lời của ai? Router đổi luôn **số cổng nguồn**, và ghi vào một bảng. Gói trả lời về cổng nào thì tra bảng ra đúng máy đó. Kiểu này có tên đầy đủ là **PAT**, nhưng mọi người vẫn quen gọi là NAT.

Đây là ngoại lệ của quy tắc “IP giữ nguyên suốt đường đi”.

Bảng có hạn, nên dòng nào im lặng một lúc thì router xoá. Kết nối đứt mà hai đầu không biết. Vì vậy app chat hay gửi một gói nhỏ đều đặn để giữ chỗ.

~ Cả công ty dùng một địa chỉ nhận thư. Lễ tân ghi sổ: thư trả lời số 40001 là của Lan, 40002 là của Minh.`],
      v: ['net', { title: 'Hai máy cùng mở một trang web', nodes: { a: [-206, -76, 'pc', '192.168.1.10'], b: [-206, 86, 'phone', '192.168.1.11'], r: [-16, 6, 'router', 'Router'], w: [196, -40, 'server', '198.51.100.7'] }, links: ['a-r', 'b-r', 'r-w'], frames: [
        { p: [['a>r', 'từ .10:51000', 'ip']], hot: 'a', run: ['a-r'], n: 'Máy .10 mở trang web, cổng nguồn là 51000.', kv: [['Bảng NAT', 'trống']] },
        { p: [['r>w', 'từ 203.0.113.5:40001', 'eth']], hot: 'r', run: ['r-w'], tag: { r: '203.0.113.5' }, n: 'Router thay nguồn thành địa chỉ công cộng của mình, cổng 40001, và ghi lại.', kv: [['203.0.113.5:40001', '192.168.1.10:51000', 1]] },
        { p: [['b>r', 'từ .11:51000', 'ip']], hot: 'b', run: ['b-r'], n: 'Máy .11 cũng mở trang đó, tình cờ **cùng cổng 51000**. Không sao cả.', kv: [['203.0.113.5:40001', '192.168.1.10:51000']] },
        { p: [['r>w', 'từ 203.0.113.5:40002', 'eth']], hot: 'r', run: ['r-w'], n: 'Router cho nó cổng khác: 40002. Web server chỉ thấy **một** địa chỉ.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] },
        { p: [['w>r', 'tới cổng 40002', 'ans']], hot: 'w', run: ['r-w'], n: 'Server trả lời về cổng 40002.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] },
        { p: [['b', 'tới .11:51000', 'ans']], hot: 'b', run: ['b-r'], n: 'Router tra bảng, đổi ngược lại, giao cho máy .11.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] }] }] },
    { t: 'Từ ngoài vào thì không được', s: 'Từ ngoài vào', g: 'v', d: [`
Gói từ Internet tới cổng 40009 mà bảng không có dòng nào thì router **không biết giao cho ai**, nên bỏ. Máy trong nhà vì vậy không tự nhận kết nối từ ngoài được.

Muốn chạy server ở nhà thì mở **port forwarding**: ghi sẵn một dòng vào bảng, ví dụ “cổng 443 luôn giao cho 192.168.1.10”.

Nhiều nhà mạng còn đặt thêm **một lớp NAT nữa** ở phía họ, gọi là **CGNAT**, vì cũng hết địa chỉ. Khi đó mở cổng ở router nhà cũng vô ích. Nhận ra bằng cách so: địa chỉ WAN trong trang quản trị router khác với địa chỉ mà các trang “IP của tôi” hiện ra.

! NAT chặn được người lạ chỉ là tác dụng phụ. Nó **không phải firewall**: không lọc gì ở chiều ra và không biết nội dung.`],
      v: ['net', { title: 'Người ngoài gõ cửa', nodes: { a: [-204, 50, 'server', '192.168.1.10'], r: [-10, -20, 'router', '203.0.113.5'], w: [198, 30, 'pc', 'Người ngoài'] }, links: ['a-r', 'r-w'], modes: [
        { name: 'Chưa mở cổng', frames: [{ p: [['r', 'tới cổng 443', 'bad']], hot: 'r', run: ['r-w'], n: 'Bảng không có dòng nào cho cổng 443. Router bỏ gói.', kv: [['Bảng NAT', 'không có cổng 443']] }] },
        { name: 'Có port forwarding', frames: [{ p: [['a', 'tới .10:443', 'eth']], hot: 'a', run: ['r-w', 'a-r'], n: 'Dòng ghi sẵn chỉ cho router biết giao vào đâu.', kv: [['203.0.113.5:443', '192.168.1.10:443', 1]] }] },
        { name: 'Sau CGNAT', frames: [{ p: [['w>r', 'tới cổng 443', 'bad']], hot: 'w', name: { r: '100.64.3.9' }, n: 'Router nhà chỉ có địa chỉ 100.64.x.x của nhà mạng. Gói dừng ở NAT của nhà mạng, chưa bao giờ tới được router nhà.', kv: [['Địa chỉ WAN', '100.64.3.9', 1]] }] }] }] },
    { t: 'Lab: tự làm NAT', s: 'Lab: tự làm NAT', g: 'm', d: [`
Vẫn ba “máy” như chương 12, lần này router bật thêm **một luật NAT** bằng «nftables», công cụ lọc gói của Linux. Web server in ra địa chỉ khách mà nó nhìn thấy.`,
      bash({ title: 'Lab NAT', solo: 1, run: 'web thấy khách là 203.0.113.1' })`
for n in khach rt web; do sudo ip netns add $n; done
sudo ip link add k0 netns khach type veth peer name r1 netns rt
sudo ip link add w0 netns web type veth peer name r2 netns rt
sudo ip -n khach addr add 192.168.1.10/24 dev k0
sudo ip -n rt addr add 192.168.1.1/24 dev r1
sudo ip -n rt addr add 203.0.113.1/24 dev r2
sudo ip -n web addr add 203.0.113.10/24 dev w0
sudo ip -n khach link set k0 up; sudo ip -n web link set w0 up
sudo ip -n rt link set r1 up;    sudo ip -n rt link set r2 up
sudo ip -n khach route add default via 192.168.1.1
sudo ip netns exec rt sysctl -qw net.ipv4.ip_forward=1

# luật NAT: gói ra cổng r2 thì mượn địa chỉ của r2
sudo ip netns exec rt nft add table ip nat
sudo ip netns exec rt nft add chain ip nat out \
  '{ type nat hook postrouting priority 100; }'
sudo ip netns exec rt nft add rule ip nat out \
  oifname r2 masquerade

sudo ip netns exec web python3 -c '
import socket
s = socket.create_server(("", 80))
print("web thấy khách là", s.accept()[1][0])' &
sleep 1
sudo ip netns exec khach nc -z 203.0.113.10 80
wait
for n in khach rt web; do sudo ip netns del $n; done`, `
Để ý máy «web» **không có đường về** 192.168.1.0/24. Không có NAT thì nó nhận được gói nhưng không biết trả lời đi đâu. Thử xoá hai dòng luật NAT để thấy lab treo.`, from(rfcs(3022, 'NAT', 6598, 'dải 100.64.0.0/10'), links('https://wiki.nftables.org/', 'nftables wiki'))] }],
  quiz: [
    { q: 'Router phân biệt hai máy cùng mở một trang web nhờ gì?', a: ['Địa chỉ MAC', 'Số cổng công cộng khác nhau', 'Tên máy'], c: 1, w: 'Mỗi kết nối được cấp một cổng riêng và ghi trong bảng.' },
    { q: 'Web server nhìn thấy địa chỉ nào?', a: ['Địa chỉ riêng của máy bạn', 'Địa chỉ công cộng của router', 'Cả hai'], c: 1, w: 'Địa chỉ riêng đã bị thay ở router.' },
    { q: 'Đã mở cổng ở router nhà mà bên ngoài vẫn không vào được. Lý do dễ gặp?', a: ['Nhà mạng dùng CGNAT', 'Sai mật khẩu Wi-Fi', 'Cáp mạng quá ngắn'], c: 0, w: 'Router nhà không có địa chỉ công cộng thật.' },
    { q: 'API của bạn chặn theo IP, tối đa 100 lượt mỗi phút. Một văn phòng 40 người kêu bị chặn dù ai cũng dùng ít. Vì sao?', a: ['Có người tấn công từ văn phòng đó', 'Cả văn phòng ra Internet bằng một địa chỉ nên bị tính chung', 'Đồng hồ server chạy sai'], c: 1, w: 'Một IP không phải là một người. Nên đếm theo tài khoản hoặc khoá API, chỉ dùng IP làm lưới chắn thô.' }]
},
{
  id: 'ipv6', name: 'IPv6', sum: 'Địa chỉ dài 128 bit, đủ cho mọi thiết bị, và cách đọc nó.',
  steps: [
    { t: 'Vì sao cần, và cách viết gọn', s: 'Viết gọn', g: 'k', d: [`
IPv4 chỉ có khoảng 4,3 tỉ địa chỉ và đã cấp hết. **IPv6** dài **128 bit**, nhiều tới mức mỗi thiết bị có một địa chỉ công cộng riêng, không cần NAT.

! Có địa chỉ công cộng không có nghĩa là ai cũng vào được. Router nhà vẫn có **firewall** chặn kết nối từ ngoài vào, chỉ là không còn đổi địa chỉ nữa.

~ IPv4 với NAT như số tổng đài: gọi vào phải qua lễ tân. IPv6 thì mỗi bàn một số riêng, nhưng cửa toà nhà vẫn có bảo vệ.

Viết thành tám nhóm hex, cách nhau bằng dấu hai chấm. Hai quy tắc viết gọn:

- Bỏ số 0 **đứng đầu** mỗi nhóm: «0042» thành «42».
- Một dãy nhóm toàn 0 thay bằng «::», nhưng **chỉ một lần**.`,
      python({ title: 'Python làm giúp', solo: 1, run: '2001:db8::ff00:42:8329\n2001:0db8:0000:0000:0000:ff00:0042:8329' })`
import ipaddress

full = "2001:0db8:0000:0000:0000:ff00:0042:8329"
short = ipaddress.ip_address(full)
print(short)
print(short.exploded)`],
      v: ['tabs', { title: 'Viết gọn từng bước', tabs: [
        { name: 'Đầy đủ', s: { g: ['2001', '0db8', '0000', '0000', '0000', 'ff00', '0042', '8329'] }, n: 'Tám nhóm, mỗi nhóm 16 bit.' },
        { name: 'Bỏ 0 đứng đầu', s: { g: ['2001', 'db8', '0', '0', '0', 'ff00', '42', '8329'] }, n: 'Chỉ bỏ số 0 ở **đầu** nhóm. «ff00» giữ nguyên.' },
        { name: 'Gộp nhóm 0', s: { g: ['2001', 'db8', '::', 'ff00', '42', '8329'] }, n: 'Ba nhóm 0 liền nhau thành «::». Dùng hai lần thì không biết mỗi chỗ thay mấy nhóm, nên chỉ được một lần.' }] }] },
    { t: 'Các loại địa chỉ', s: 'Các loại địa chỉ', g: 't', d: [`
Nhìn vài ký tự đầu là biết loại:`,
      grid('Bắt đầu bằng|Loại|Giống bên IPv4', [
        ['2 hoặc 3 (2000::/3)', 'Global unicast', 'Địa chỉ công cộng'],
        ['fc, fd (fc00::/7)', 'Unique local', 'Địa chỉ riêng'],
        ['fe80 (fe80::/10)', 'Link-local', '169.254.0.0/16, nhưng card nào cũng luôn có'],
        ['ff (ff00::/8)', 'Multicast', 'Multicast, và thay luôn broadcast'],
        ['::1', 'Loopback', '127.0.0.1']]), `
Mạng LAN gần như luôn dùng **/64**: 64 bit cho mạng, 64 bit cho máy. Không phải tính số máy nữa, chỗ thừa mênh mông.

Một card có **nhiều địa chỉ cùng lúc** là chuyện bình thường: một link-local, một hai địa chỉ công cộng.`],
      v: ['sorter', { title: 'Ra được Internet không?', ask: 'Địa chỉ này đi được trên Internet?', yes: 'Được', no: 'Không', items: [
        { txt: '«2a00:1450:4001:82a::200e»', yes: true, why: 'Bắt đầu bằng 2, là global unicast.' },
        { txt: '«fe80::1c2b:3aff:fe4d:5e6f»', yes: false, why: 'Link-local, chỉ dùng trong một đoạn mạng.' },
        { txt: '«fd12:3456:789a::1»', yes: false, why: 'Unique local, giống địa chỉ riêng.' },
        { txt: '«::1»', yes: false, why: 'Chính máy đang dùng.' }] }] },
    { t: 'Tự đặt địa chỉ, không cần hỏi', s: 'SLAAC', g: 'c', d: [`
Với IPv6, router chỉ thông báo **phần mạng** (/64), máy **tự nghĩ ra** 64 bit còn lại. Cách này gọi là **SLAAC**, không cần DHCP server ghi sổ.

Máy đời mới chọn 64 bit **ngẫu nhiên** và đổi định kỳ, để các trang web không nhận ra bạn qua địa chỉ.

**ARP** cũng không còn. Thay vào đó là **NDP**, chạy bằng ICMPv6 và gửi multicast thay vì broadcast. Vì vậy chặn sạch ICMPv6 là mất mạng hẳn.`],
      v: ['ladder', { title: 'Máy mới vào mạng IPv6', cols: [['Laptop', 'pc'], ['Router', 'router']], rows: [
        [0, 0, 'tự đặt fe80::…', 'safe', 'Vừa cắm vào là tự có địa chỉ **link-local**, chưa cần ai.', [['Link-local', 'fe80::8c1f:2eff:fe07:9a31']]],
        [0, 1, 'Router Solicitation', 'ask', 'Hỏi: có router nào ở đây không?', [['Link-local', 'fe80::8c1f:2eff:fe07:9a31']]],
        [1, 0, 'mạng 2001:db8:5:1::/64', 'ans', 'Router Advertisement: đây là phần mạng, và tôi là gateway.', [['Phần mạng', '2001:db8:5:1::/64', 1]]],
        [0, 0, 'tự thêm 64 bit', 'safe', 'Máy ghép phần mạng với 64 bit ngẫu nhiên thành địa chỉ công cộng.', [['Địa chỉ', '2001:db8:5:1:71c3:9e02:44d8:b6a5', 1]]],
        [0, 1, 'có ai trùng không?', 'ask', 'Hỏi thử một câu trước khi dùng. Im lặng nghĩa là không ai trùng.', [['Địa chỉ', '2001:db8:5:1:71c3:9e02:44d8:b6a5', 1]]]] }] },
    { t: 'Sống chung với IPv4', s: 'Chạy song song', g: 'k', d: [`
Hai phiên bản **không nói chuyện thẳng** với nhau được. Cách phổ biến là **dual stack**: máy có cả hai địa chỉ, trang web có cả hai bản ghi DNS, và trình duyệt chọn cái nào kết nối nhanh hơn.

Ngày 28/3/2026, lần đầu tiên **một nửa** lượng truy cập vào Google đi bằng IPv6 (50,10%). Đó là mức đỉnh của một ngày, tính trung bình thì vẫn thấp hơn một chút. Nên giờ phải biết cả hai.

Viết code thì nhớ ba điều: đừng lưu IP vào ô chỉ dài 15 ký tự, địa chỉ IPv6 trong URL phải đặt trong ngoặc vuông «http://[::1]:8000/», và firewall phải có luật cho **cả hai** phiên bản.`,
      python({ title: 'Một server nghe cả hai', solo: 1, real: 'cần máy có IPv6', run: 'IPv6: ::1\nIPv4: ::ffff:127.0.0.1' })`
import socket

server = socket.create_server(("", 0),
    family=socket.AF_INET6, dualstack_ipv6=True)
port = server.getsockname()[1]

for name, host in [("IPv6", "::1"), ("IPv4", "127.0.0.1")]:
    client = socket.create_connection((host, port))
    print(f"{name}: {server.accept()[1][0]}")
    client.close()`, from(rfcs(8200, 'IPv6', 4862, 'SLAAC', 4861, 'NDP', 8305, 'chọn giữa IPv4 và IPv6'), links('https://pulse.internetsociety.org/en/blog/18-years-later-ipv6-reaches-majority/', 'Internet Society: IPv6 vượt 50%'))] }],
  quiz: [
    { q: 'Cách viết gọn đúng của «2001:0db8:0:0:0:0:0:0001»?', a: ['2001:db8::1', '2001:db8:::1', '21:db8::1'], c: 0, w: 'Bỏ số 0 đứng đầu, gộp dãy nhóm 0 thành một «::».' },
    { q: 'Trong IPv6, cái gì thay cho ARP?', a: ['DHCP', 'NDP', 'NAT'], c: 1, w: 'NDP dùng ICMPv6 và multicast.' },
    { q: 'Địa chỉ bắt đầu bằng «fe80» dùng ở đâu?', a: ['Khắp Internet', 'Chỉ trong một đoạn mạng', 'Chỉ trong chính máy'], c: 1, w: 'Router không chuyển link-local sang mạng khác.' },
    { q: 'Vì sao IPv6 thường không cần NAT?', a: ['Vì nó mã hoá sẵn', 'Vì mỗi thiết bị có địa chỉ công cộng riêng', 'Vì router không hỗ trợ'], c: 1, w: 'Vẫn cần firewall để chặn người lạ, NAT chưa bao giờ là firewall.' },
    { q: 'Firewall đã chặn cổng 5432 của database bằng luật IPv4. Tuần sau server được bật thêm IPv6. Rủi ro gì?', a: ['Không có, luật áp dụng cho mọi địa chỉ', 'Cổng 5432 có thể mở toang qua IPv6', 'Database không chạy được trên IPv6'], c: 1, w: 'Hai phiên bản có hai bộ luật riêng ở nhiều hệ thống. Quên một bên là để ngỏ một cửa.' }]
},
{
  id: 'bang-dinh-tuyen', name: 'Bảng định tuyến', sum: 'Router chọn dòng nào khi nhiều dòng cùng khớp, và các dòng đó từ đâu ra.',
  steps: [
    { t: 'Khớp dài nhất thắng', s: 'Khớp dài nhất', g: 'c', d: [`
Router không nhớ từng máy trên thế giới. Nó giữ một **bảng định tuyến**: mạng này thì đi hướng kia. Nhận một gói, nó so IP đích với mọi dòng.

Nhiều dòng cùng khớp thì dòng có **prefix dài nhất** thắng, vì đó là chỉ dẫn cụ thể nhất.

Dòng «0.0.0.0/0» khớp với mọi địa chỉ nhưng dài 0 bit nên luôn xếp cuối. Nó là **default route**: không biết thì đi lối này.

~ Sổ giao hàng ghi “miền Nam: xe A”, “quận 1: xe B”, “đường Lê Lợi quận 1: xe C”. Đơn ở Lê Lợi thì đi xe C, dù cả ba dòng đều đúng.`],
      v: ['lpm', { title: 'Gói này đi lối nào?', rows: [['10.1.2.0/24', '10.0.0.3', 'Bếp chính'], ['10.1.0.0/16', '10.0.0.2', 'Chi nhánh 1'], ['10.0.0.0/8', '10.0.0.1', 'Cả công ty'], ['0.0.0.0/0', '203.0.113.1', 'Internet']], tests: ['10.1.2.9', '10.1.9.9', '10.7.0.1', '8.8.8.8'] }] },
    { t: 'Viết lại luật bằng Python', s: 'Viết bằng Python', g: 'm', d: [`
Hai dòng là đủ: lọc những mạng chứa địa chỉ, rồi lấy cái có prefix lớn nhất.

Router thật có hơn một triệu dòng và phải chọn hàng trăm triệu lần mỗi giây, nên dùng phần cứng riêng. Nhưng kết quả y hệt.`],
      v: ['trace', { title: 'Tìm đường', code: python({ solo: 1, run: '10.1.2.9 → 10.0.0.3\n8.8.8.8 → 203.0.113.1' })`
import ipaddress as ipa

table = {"0.0.0.0/0": "203.0.113.1",
         "10.1.0.0/16": "10.0.0.2",
         "10.1.2.0/24": "10.0.0.3"}
routes = {ipa.ip_network(k): v for k, v in table.items()}

def next_hop(ip):
    hits = [n for n in routes if ipa.ip_address(ip) in n]
    best = max(hits, key=lambda n: n.prefixlen)
    return routes[best]

for ip in ["10.1.2.9", "8.8.8.8"]:
    print(ip, "→", next_hop(ip))`, frames: [
        { l: [3, 4, 5, 6], s: { ip: '', hits: [] }, n: 'Bảng có ba dòng, thứ tự ghi không quan trọng.' },
        { l: [9], s: { ip: '10.1.2.9', hits: ['/0', '/16', '/24'] }, n: 'Cả ba dòng đều chứa 10.1.2.9.' },
        { l: [10, 11], s: { ip: '10.1.2.9', hits: ['/0', '/16', '/24'], best: '10.0.0.3' }, o: '10.1.2.9 → 10.0.0.3', n: '/24 dài nhất.' },
        { l: [9], s: { ip: '8.8.8.8', hits: ['/0'] }, n: 'Địa chỉ này chỉ khớp default route.' },
        { l: [10, 11], s: { ip: '8.8.8.8', hits: ['/0'], best: '203.0.113.1' }, o: '8.8.8.8 → 203.0.113.1', n: 'Không còn lựa chọn nào khác, đi ra Internet.' }] }] },
    { t: 'Các dòng này từ đâu ra', s: 'Route từ đâu ra', g: 't', d: [`
- **Connected**: tự có khi một cổng được đặt IP và đang bật.
- **Static**: người quản trị gõ tay. Hợp với mạng nhỏ.
- **Động**: các router nói chuyện với nhau rồi tự điền, bằng OSPF (chương 17) hoặc BGP (chương 18).

Khi hai nguồn cùng chỉ đường tới **đúng một prefix**, router tin nguồn đáng tin hơn. Cisco gọi là **administrative distance**, số nhỏ thắng:`,
      grid('Nguồn|Số|Ghi chú', [
        ['Connected', '0', 'Nối trực tiếp thì không cãi được'],
        ['Static', '1', 'Người gõ tay được tin gần như tuyệt đối'],
        ['eBGP', '20', 'Học từ tổ chức khác'],
        ['OSPF', '110', 'Trong nội bộ'],
        ['RIP', '120', 'Giao thức cũ'],
        ['iBGP', '200', 'BGP trong cùng tổ chức']]), `
! Con số này chỉ dùng khi **cùng prefix**. Khác prefix thì luật khớp dài nhất quyết định trước, bất kể nguồn nào.`],
      v: ['sorter', { title: 'Dòng nào thắng?', ask: 'Gói tới 10.1.5.5 đi theo dòng A hay dòng B?', yes: 'Dòng A', no: 'Dòng B', items: [
        { txt: 'A: «10.1.0.0/16» từ RIP. B: «10.0.0.0/8» từ OSPF.', yes: true, why: 'Khác prefix: /16 dài hơn nên thắng, dù RIP kém tin cậy hơn.' },
        { txt: 'A: «10.1.0.0/16» từ RIP. B: «10.1.0.0/16» từ OSPF.', yes: false, why: 'Cùng prefix: OSPF 110 nhỏ hơn RIP 120.' },
        { txt: 'A: «10.1.0.0/16» static. B: «10.1.0.0/16» từ OSPF.', yes: true, why: 'Cùng prefix: static là 1.' },
        { txt: 'A: «0.0.0.0/0» static. B: «10.1.0.0/16» từ RIP.', yes: false, why: 'Default route ngắn nhất nên luôn thua khi có dòng khác khớp.' }] }] },
    { t: 'Lab: chỉ đường bằng tay', s: 'Lab: static route', g: 'm', d: [`
Hai router nối nhau, mỗi bên có một máy. Ban đầu mỗi router chỉ biết mạng nối trực tiếp. Thêm một dòng static ở **mỗi bên** thì hai máy mới nói chuyện được.`,
      bash({ title: 'Lab static route', solo: 1, run: 'trước: không tới\nsau: tới được\n10.0.12.0/30 dev x0 proto kernel scope link src 10.0.12.1\n10.10.1.0/24 dev r1 proto kernel scope link src 10.10.1.1\n10.10.2.0/24 via 10.0.12.2 dev x0' })`
for n in a r1 r2 b; do sudo ip netns add $n; done
sudo ip link add e0 netns a type veth peer name r1 netns r1
sudo ip link add e0 netns b type veth peer name r2 netns r2
sudo ip link add x0 netns r1 type veth peer name x0 netns r2
sudo ip -n a addr add 10.10.1.2/24 dev e0
sudo ip -n r1 addr add 10.10.1.1/24 dev r1
sudo ip -n r1 addr add 10.0.12.1/30 dev x0
sudo ip -n r2 addr add 10.0.12.2/30 dev x0
sudo ip -n r2 addr add 10.10.2.1/24 dev r2
sudo ip -n b addr add 10.10.2.2/24 dev e0
for x in a:e0 r1:r1 r1:x0 r2:x0 r2:r2 b:e0; do
  sudo ip -n ${'$'}{x%:*} link set ${'$'}{x#*:} up
done
sudo ip -n a route add default via 10.10.1.1
sudo ip -n b route add default via 10.10.2.1
for n in r1 r2; do
  sudo ip netns exec $n sysctl -qw net.ipv4.ip_forward=1
done
check() { sudo ip netns exec a ping -c 1 -W 1 10.10.2.2 \
  > /dev/null && echo "$1: tới được" || echo "$1: không tới"; }

check trước
sudo ip -n r1 route add 10.10.2.0/24 via 10.0.12.2
sudo ip -n r2 route add 10.10.1.0/24 via 10.0.12.1
check sau
sudo ip -n r1 route | sed 's/ *$//'
for n in a r1 r2 b; do sudo ip netns del $n; done`, `
Lỗi hay gặp nhất: chỉ thêm đường **đi**, quên đường **về**. Gói tới nơi nhưng câu trả lời không quay lại được, nhìn y như không tới.`] }],
  quiz: [
    { q: 'Gói tới 10.1.2.9 khớp cả /8, /16 và /24. Đi theo dòng nào?', a: ['/8', '/16', '/24'], c: 2, w: 'Prefix dài nhất là chỉ dẫn cụ thể nhất.' },
    { q: 'Gói không khớp dòng nào, kể cả default route. Router làm gì?', a: ['Gửi ra mọi cổng', 'Bỏ gói và báo ICMP unreachable', 'Giữ lại chờ'], c: 1, w: 'Router không flood như switch.' },
    { q: 'Ping một chiều đã có đường đi mà vẫn hỏng. Quên gì?', a: ['Đường về ở router bên kia', 'Đổi MAC', 'Tăng TTL'], c: 0, w: 'Câu trả lời cũng là một gói, cũng cần có đường.' },
    { q: 'Bảng có «10.1.0.0/16» đi chi nhánh và «0.0.0.0/0» đi Internet. Đường tới chi nhánh đứt, dòng /16 biến mất. Gói tới 10.1.2.9 đi đâu?', a: ['Chờ ở router tới khi có đường', 'Ra Internet theo default route, rồi bị bỏ ở đó', 'Quay lại máy gửi'], c: 1, w: 'Luật vẫn là khớp dài nhất, mà giờ chỉ còn default route khớp. Địa chỉ riêng ra tới nhà mạng thì không ai nhận.' }]
},
{
  id: 'ospf', name: 'OSPF', sum: 'Mọi router trong công ty cùng giữ một bản đồ và tự tìm đường ngắn nhất.',
  steps: [
    { t: 'Vì sao không gõ tay mãi được', s: 'Định tuyến động', g: 'v', d: [`
Mạng ba router thì gõ static route được. Ba mươi router thì không: mỗi lần thêm mạng phải sửa mọi nơi, và đứt dây thì chẳng ai tự đổi hướng.

**Giao thức định tuyến động** để các router tự nói chuyện với nhau. Có ba họ:`,
      grid('Họ|Cách nghĩ|Đại diện', [
        ['Distance vector', 'Hỏi hàng xóm “anh cách đích bao xa?”', 'RIP'],
        ['Link state', 'Ai cũng có cùng bản đồ, tự tính đường', 'OSPF, IS-IS'],
        ['Path vector', 'Trao đổi cả danh sách nơi đã đi qua', 'BGP']]), `
Trong một công ty, **OSPF** là lựa chọn phổ biến nhất vì là chuẩn mở, thiết bị hãng nào cũng có.

~ Hỏi đường từng ngã tư là distance vector. Mỗi người cầm sẵn bản đồ là link state.`] },
    { t: 'Từ hàng xóm tới bản đồ', s: 'Dựng bản đồ', g: 'c', d: [`
OSPF làm ba việc nối tiếp:

- Gửi gói **Hello** để tìm hàng xóm, rồi gửi đều đặn để biết hàng xóm còn sống.
- Mỗi router mô tả các đường nối của mình trong một **LSA** và gửi cho cả mạng. Cuối cùng ai cũng có **cùng một bản đồ**.
- Mỗi router tự chạy thuật toán **Dijkstra** trên bản đồ đó.

Vì sao phải **cùng** một bản đồ? Nếu R1 tính ra “đi qua R2” còn R2 lại tính ra “đi qua R1”, gói chạy qua chạy lại cho tới khi hết TTL. Cùng bản đồ, cùng thuật toán thì các câu trả lời luôn khớp nhau.

Hai router không nhận nhau làm hàng xóm thường vì bốn thứ bị lệch: **area**, **subnet mask**, **thời gian Hello**, hoặc **MTU**.`],
      v: ['net', { title: 'Ba router mới bật lên', nodes: { a: [-180, 60, 'router', 'R1'], b: [0, -92, 'router', 'R2'], c: [180, 60, 'router', 'R3'] }, links: ['a-b', 'b-c', 'a-c'], frames: [
        { p: [['a>b', 'Hello', 'ask'], ['b>c', 'Hello', 'ask'], ['c>a', 'Hello', 'ask']], run: ['a-b', 'b-c', 'a-c'], n: 'Ai cũng chào ra mọi cổng. Nghe thấy tên mình trong lời chào của bên kia thì thành hàng xóm.', kv: [['R1 biết', 'có R2 và R3 ở cạnh']] },
        { p: [['a>b', 'LSA của R1', 'data'], ['a>c', 'LSA của R1', 'data']], hot: 'a', run: ['a-b', 'a-c'], n: 'R1 kể: “tôi nối R2 với chi phí 10, nối R3 với chi phí 30”. Các router chuyển tiếp nguyên văn.', kv: [['R1 biết', 'phần của mình']] },
        { p: [['b>a', 'LSA của R2', 'data'], ['c>a', 'LSA của R3', 'data']], hot: 'b c', run: ['a-b', 'a-c', 'b-c'], n: 'R2 và R3 cũng kể phần của mình.', kv: [['R1 biết', 'phần của cả ba']] },
        { hot: 'a b c', tag: { a: ['bản đồ', 'fin'], b: ['bản đồ', 'fin'], c: ['bản đồ', 'fin'] }, n: 'Ba router có **cùng một bản đồ**. Từ đây ai tự tính phần nấy.', kv: [['R1–R2', '10'], ['R2–R3', '10'], ['R1–R3', '30']] }] }] },
    { t: 'Đường ngắn nhất, và khi dây đứt', s: 'Đường ngắn nhất', g: 'c', d: [`
Mỗi đường nối có một **chi phí** (cost), đường càng nhanh chi phí càng thấp. Dijkstra bắt đầu từ chính mình, mỗi lượt chốt router **gần nhất chưa chốt**, rồi xem đi qua nó có gần hơn tới các router khác không.

Thử cắt một đường bên cạnh. Router ở hai đầu phát hiện, gửi LSA mới, và cả mạng tính lại trong vài giây hoặc nhanh hơn.

! Cisco mặc định tính chi phí theo mốc 100 Mbps, nên đường 100 Mbps, 1 Gbps và 10 Gbps **cùng có chi phí 1**. Mạng ngày nay phải chỉnh lại mốc bằng «auto-cost reference-bandwidth».`],
      v: ['paths', { title: 'Từ R1 tới R6', from: 'R1', to: 'R6', nodes: { R1: [-216, 0], R2: [-86, -104], R3: [-86, 104], R4: [86, -104], R5: [86, 104], R6: [216, 0] }, links: [['R1', 'R2', 10], ['R1', 'R3', 5], ['R2', 'R4', 10], ['R3', 'R5', 20], ['R2', 'R3', 3], ['R4', 'R5', 2], ['R4', 'R6', 10], ['R5', 'R6', 5]] }] },
    { t: 'Dijkstra trong vài dòng', s: 'Dijkstra', g: 'm', d: [`
Thuật toán dùng một **hàng đợi ưu tiên** («heapq»): lúc nào cũng lấy ra router gần nhất. Đi qua từng bước để thấy khoảng cách được cập nhật.`],
      v: ['trace', { title: 'Dijkstra', code: python({ solo: 1, run: "{'R1': 0, 'R2': 10, 'R3': 20}" })`
import heapq

links = {"R1": {"R2": 10, "R3": 30},
         "R2": {"R1": 10, "R3": 10},
         "R3": {"R1": 30, "R2": 10}}

def shortest(start):
    done, queue = {}, [(0, start)]
    while queue:
        cost, node = heapq.heappop(queue)
        if node in done:
            continue
        done[node] = cost
        for near, c in links[node].items():
            heapq.heappush(queue, (cost + c, near))
    return done

print(shortest("R1"))`, frames: [
        { l: [8], s: { done: [], q: ['R1: 0'] }, n: 'Bắt đầu: từ R1 tới chính nó là 0.' },
        { l: [10, 13, 14, 15], s: { done: ['R1: 0'], q: ['R2: 10', 'R3: 30'] }, n: 'Chốt R1. Từ R1 tới R2 là 10, tới R3 đi thẳng là 30.' },
        { l: [10, 13, 14, 15], s: { done: ['R1: 0', 'R2: 10'], q: ['R3: 20', 'R3: 30'] }, n: 'Gần nhất là R2, chốt ở 10. Đi qua R2 tới R3 chỉ 20, **rẻ hơn đi thẳng**. (Đường quay lại R1 bị bỏ qua.)' },
        { l: [10, 13], s: { done: ['R1: 0', 'R2: 10', 'R3: 20'], q: ['R3: 30'] }, n: 'Lấy ra R3 với 20, chốt.' },
        { l: [11, 12, 16, 18], s: { done: ['R1: 0', 'R2: 10', 'R3: 20'], q: [] }, o: "{'R1': 0, 'R2': 10, 'R3': 20}", n: 'Đường 30 lấy ra sau, R3 đã chốt rồi nên bỏ.' }] }] },
    { t: 'Lab: OSPF trong Packet Tracer', s: 'Lab: Cisco', g: 'm', d: [`
Nối ba router thành tam giác bằng ba mạng /30, mỗi router có một mạng LAN ở «gi0/0»:

- R1–R2: 10.0.12.0/30, R1–R3: 10.0.13.0/30, R2–R3: 10.0.23.0/30.
- LAN: 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24.

Đặt IP cho các cổng trước, rồi cấu hình OSPF trên R1:`,
      cisco({ title: 'R1' })`
router ospf 1
 router-id 1.1.1.1
 network 10.0.12.0 0.0.0.3 area 0
 network 10.0.13.0 0.0.0.3 area 0
 network 192.168.1.0 0.0.0.255 area 0
 passive-interface gi0/0`, `
«0.0.0.3» là **wildcard mask**, ngược với subnet mask: 255.255.255.255 trừ đi mask. «passive-interface» giữ mạng LAN trong bản đồ nhưng không gửi Hello ra đó, vì ở LAN chỉ có máy tính. R2, R3 làm tương tự với mạng của chúng.

**Đạt khi**: ping liên tục từ LAN 1 sang LAN 2, rút dây R1–R2, ping mất vài gói rồi tự chạy lại qua R3. Xem bằng «show ip ospf neighbor» và «show ip route».

Mạng lớn thì chia thành nhiều **area** để bản đồ nhỏ lại, mọi area phải nối về **area 0**. Đoạn cấu hình này đối chiếu với tài liệu, không chạy thử tự động được.`, from(rfcs(2328, 'OSPF phiên bản 2'))] }],
  quiz: [
    { q: 'Trong OSPF, mỗi router biết những gì?', a: ['Chỉ hàng xóm', 'Bản đồ của cả area', 'Cả Internet'], c: 1, w: 'Các router trong area có cùng một bản đồ.' },
    { q: 'Đường thẳng có chi phí 30, đường vòng qua R2 là 10 + 10. OSPF chọn gì?', a: ['Đường thẳng vì ít chặng', 'Đường vòng vì tổng nhỏ hơn', 'Chia đôi'], c: 1, w: 'OSPF so tổng chi phí, không so số chặng.' },
    { q: 'Hai router cắm chung dây mà không thành hàng xóm. Kiểm tra gì?', a: ['Area, mask, thời gian Hello, MTU', 'Tên router', 'Số VLAN của máy in'], c: 0, w: 'Lệch một trong bốn thứ là đủ hỏng.' },
    { q: 'Một dây vừa đứt. Trong khoảng một giây, vài gói chạy vòng giữa hai router rồi mất. Vì sao?', a: ['TTL đặt sai', 'Tin mới chưa tới mọi router, nên có lúc hai bản đồ khác nhau', 'Dijkstra tính sai'], c: 1, w: 'Khoảng thời gian tới khi mọi router lại đồng ý với nhau gọi là **thời gian hội tụ**. TTL là thứ dọn các gói bị kẹt trong lúc đó.' }]
},
{
  id: 'bgp', name: 'BGP', sum: 'Cách hàng chục nghìn mạng độc lập báo cho nhau biết ai ở đâu.',
  steps: [
    { t: 'Mỗi tổ chức một AS', s: 'Hệ tự trị', g: 'k', d: [`
Internet chia thành các **AS** (hệ tự trị). Mỗi AS là mạng của một tổ chức: nhà mạng, công ty lớn, trường đại học. Mỗi AS có một số riêng.

- **Bên trong** một AS: dùng OSPF hoặc tương tự, tìm đường ngắn nhất.
- **Giữa** các AS: dùng **BGP**, mỗi bên báo “tôi tới được prefix này”.

Sao không dùng OSPF cho cả thế giới? Vì OSPF bắt mọi router giữ cùng một bản đồ chi tiết: quá lớn, và không công ty nào muốn khoe sơ đồ mạng của mình.

~ Trong bưu cục, nhân viên tự biết lối đi. Giữa các công ty vận chuyển thì chỉ cần thoả thuận: “hàng đi miền Trung cứ đưa tôi”.`],
      v: ['net', { title: 'Bên trong và giữa các AS', size: [76, 60], walls: [[-152, -24, 176, 176, '', C.sage], [152, -24, 176, 176, '', C.lav]], nodes: { a: [-218, 0, 'router', 'R1'], b: [-152, -46, 'router', 'R2'], c: [-86, 0, 'router', 'R3'], d: [86, 0, 'router', 'R4'], e: [152, -46, 'router', 'R5'], f: [218, 0, 'router', 'R6'] }, links: ['a-b', 'a-c', 'b-c', 'd-e', 'd-f', 'e-f', 'c-d'], modes: [
        { name: 'OSPF bên trong', frames: [{ tag: { b: ['AS 65001: tiệm bánh', 'fin'], e: ['AS 65010: nhà mạng', 'amber'] }, run: ['a-b', 'a-c', 'b-c', 'd-e', 'd-f', 'e-f'], n: 'Mỗi AS chạy OSPF **riêng**. R1 không biết gì về R5.' }] },
        { name: 'BGP ở biên', frames: [{ tag: { b: ['AS 65001: tiệm bánh', 'fin'], e: ['AS 65010: nhà mạng', 'amber'] }, run: ['c-d'], hot: 'c d', p: [['c>d', 'tôi có 203.0.113.0/24', 'ask']], n: 'Chỉ R3 và R4 nói chuyện BGP với nhau (**eBGP**). Chúng báo prefix, không kể đường đi bên trong.' }] }] }] },
    { t: 'Danh sách AS đã đi qua', s: 'AS_PATH', g: 'c', d: [`
Lời báo của BGP kèm theo **AS_PATH**: danh sách các AS phải đi qua để tới prefix đó. Mỗi AS chuyển lời báo thì thêm số của mình vào đầu.

- **Chống vòng lặp**: thấy số của chính mình trong danh sách thì bỏ.
- **So đường**: các điều kiện khác như nhau thì danh sách ngắn hơn được chọn.

BGP chạy trên **TCP cổng 179**. Kết nối giữ suốt, và chỉ báo khi có thay đổi.`],
      v: ['net', { title: 'Lời báo lan ra', nodes: { a: [-206, 40, 'shop', 'AS 65001'], b: [-60, -76, 'router', 'AS 65010'], c: [-10, 98, 'router', 'AS 65020'], d: [186, 0, 'router', 'AS 65030'] }, links: ['a-b', 'a-c', 'b-d', 'c-d', 'b-c'], frames: [
        { p: [['a>b', '203.0.113.0/24', 'ask'], ['a>c', '203.0.113.0/24', 'ask']], hot: 'a', run: ['a-b', 'a-c'], n: 'Tiệm báo cho hai nhà mạng: “tôi là chủ của 203.0.113.0/24”.', kv: [['AS_PATH', '65001', 1]] },
        { p: [['b>d', 'qua 65010', 'ask'], ['b>c', 'qua 65010', 'ask']], hot: 'b', run: ['b-d', 'b-c'], n: 'AS 65010 báo tiếp, thêm số của mình vào đầu.', kv: [['AS_PATH', '65010 65001', 1]] },
        { p: [['c>b', 'qua 65020 65010', 'bad']], hot: 'b', run: ['b-c'], n: 'Nếu 65020 báo ngược lại, 65010 thấy **số của mình** trong danh sách và bỏ. Không có vòng lặp.', kv: [['AS_PATH', '65020 65010 65001'], ['65010', 'bỏ', 1]] },
        { hot: 'd', run: ['a-b', 'b-d'], n: 'AS 65030 biết hai đường dài bằng nhau: qua 65010 và qua 65020. Chọn đường nào là tuỳ **chính sách** của nó.', kv: [['Đường 1', '65010 65001'], ['Đường 2', '65020 65001']] }] }] },
    { t: 'Hợp đồng đi trước tốc độ', s: 'Chính sách', g: 'k', d: [`
OSPF tìm đường **ngắn nhất**. BGP tìm đường **hợp với hợp đồng**. Với một nhà mạng, có ba loại hàng xóm:

- **Khách hàng** trả tiền cho mình.
- **Ngang hàng** (peer): đổi lưu lượng, không ai trả ai.
- **Nhà cung cấp**: mình phải trả tiền.

Nên thứ tự ưu tiên thường là khách hàng, rồi ngang hàng, cuối cùng mới tới nhà cung cấp, dù đường kia ngắn hơn. Đó là lý do gói tin đôi khi đi vòng qua nước khác.`],
      v: ['tabs', { title: 'Ba đường tới cùng một nơi', tabs: [
        { name: 'Có đủ ba đường', s: { up: ['Khách hàng', 'Ngang hàng', 'Nhà cung cấp'], win: 0 }, n: 'Chọn đường qua **khách hàng**: lưu lượng này sinh ra tiền, dù phải đi 3 AS.' },
        { name: 'Khách hàng mất kết nối', s: { up: ['Ngang hàng', 'Nhà cung cấp'], win: 1 }, n: 'Chuyển sang đường **ngang hàng**, miễn phí.' },
        { name: 'Chỉ còn nhà cung cấp', s: { up: ['Nhà cung cấp'], win: 2 }, n: 'Đành trả tiền. Đường này ngắn nhất, mà vẫn là lựa chọn cuối.' }] }] },
    { t: 'Báo bừa: route hijack', s: 'Route hijack', g: 'v', d: [`
BGP nguyên bản **tin mọi lời báo**. Một AS báo nhầm hoặc cố ý báo prefix của người khác, thì lưu lượng chạy về phía nó. Đó là **route hijack**.

Năm 2008, một nhà mạng ở Pakistan muốn chặn YouTube trong nước, nhưng lỡ báo ra ngoài prefix «208.65.153.0/24». YouTube lúc đó báo «/22». Theo luật **khớp dài nhất**, cả thế giới tin /24 và YouTube biến mất khoảng hai tiếng.

Cách phòng là **RPKI**: chủ prefix ký một bản xác nhận “chỉ AS này được báo prefix này, dài tối đa ngần này”. Nhà mạng kiểm tra và bỏ lời báo sai.`, from(rfcs(4271, 'BGP-4', 6811, 'kiểm tra nguồn bằng RPKI'), links('https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/', 'RIPE NCC: vụ YouTube 2008', 'https://manrs.org/', 'MANRS'))],
      v: ['net', { title: 'Hai nơi cùng nhận là chủ', nodes: { y: [-200, -54, 'server', 'Chủ thật'], x: [-150, 98, 'server', 'Kẻ báo bừa', '#f1c0b0'], r: [20, 4, 'router', 'Nhà mạng'], u: [204, -56, 'pc', 'Người dùng'] }, links: ['y-r', 'x-r', 'r-u'], modes: [
        { name: 'Bình thường', frames: [{ p: [['y>r', 'gói', 'eth']], hot: 'y', run: ['y-r', 'r-u'], n: 'Chỉ chủ thật báo 208.65.152.0/22.', kv: [['208.65.152.0/22', 'chủ thật', 1]] }] },
        { name: 'Bị hijack', frames: [{ p: [['x>r', 'gói', 'bad']], hot: 'x', run: ['x-r', 'r-u'], n: 'Kẻ kia báo /24 nằm trong /22. **Dài hơn nên thắng**, mọi gói chạy nhầm chỗ.', kv: [['208.65.152.0/22', 'chủ thật'], ['208.65.153.0/24', 'kẻ báo bừa', 1]] }] },
        { name: 'Có RPKI', frames: [{ p: [['y>r', 'gói', 'eth']], hot: 'y r', run: ['y-r', 'r-u'], cut: ['x-r'], n: 'Nhà mạng đối chiếu: /24 từ AS lạ không khớp bản ký, **bỏ lời báo**.', kv: [['208.65.152.0/22', 'chủ thật, hợp lệ', 1], ['208.65.153.0/24', 'không hợp lệ, đã bỏ']] }] }] }] }],
  quiz: [
    { q: 'OSPF và BGP khác nhau chỗ nào là chính?', a: ['OSPF nhanh hơn', 'OSPF chạy trong một tổ chức, BGP nối các tổ chức', 'BGP chỉ dùng cho IPv6'], c: 1, w: 'Trong thì tìm đường ngắn nhất, giữa thì theo chính sách.' },
    { q: 'AS_PATH chống vòng lặp thế nào?', a: ['Đếm TTL', 'AS thấy số của mình trong danh sách thì bỏ', 'Hỏi máy chủ trung tâm'], c: 1, w: 'Không cần ai điều phối.' },
    { q: 'Vì sao báo prefix /24 cướp được lưu lượng của /22?', a: ['Vì báo sau', 'Vì khớp dài nhất thắng', 'Vì /24 nhiều máy hơn'], c: 1, w: 'Luật của chương 16, áp dụng trên toàn Internet.' },
    { q: 'RPKI kiểm tra điều gì?', a: ['Nội dung gói tin', 'AS nào được quyền báo một prefix', 'Tốc độ đường truyền'], c: 1, w: 'Nó chặn báo nhầm chủ, chưa kiểm được cả đường đi.' },
    { q: 'Bạn và server đều ở Hà Nội nhưng khác nhà mạng, «traceroute» lại đi vòng qua Hồng Kông. Lý do hợp lý nhất?', a: ['BGP bị lỗi', 'Hai nhà mạng không trao đổi trực tiếp trong nước, nên đi theo đường mà hợp đồng cho phép', 'Server đang giả địa chỉ'], c: 1, w: 'BGP không biết khoảng cách địa lý. Nó chỉ biết ai báo prefix nào, và mình muốn trả tiền cho ai.' }]
});
