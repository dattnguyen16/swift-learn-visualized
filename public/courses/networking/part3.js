part('IP và định tuyến',
{
  id: 'dia-chi-ip', name: 'Địa chỉ IPv4', sum: 'Một dãy 32 bit cắt làm hai, phần chỉ mạng và phần chỉ máy.',
  steps: [
    { t: 'Địa chỉ IP gồm phần mạng và phần máy', s: 'Mạng và máy', g: 'k', d: [`
Địa chỉ IPv4 dài **32 bit**, viết thành bốn số từ 0 tới 255. Điều quan trọng nhất là nó được cắt làm hai phần:

- **Phần mạng** ở bên trái, giống nhau với mọi máy trong cùng một mạng.
- **Phần máy** ở bên phải, mỗi máy một số khác nhau.

Con số sau dấu gạch chéo gọi là **prefix**, cho biết phải cắt ở đâu. «192.168.10.77/26» nghĩa là 26 bit đầu là phần mạng, 6 bit còn lại là phần máy. Bạn kéo thanh prefix trong hình để xem ranh giới dịch chuyển.

~ Giống như tên phố và số nhà. Người giao hàng tìm phố trước, tới phố rồi mới tìm số nhà, và router cũng chỉ quan tâm tới “phố”.`],
      v: ['subnet', { title: 'Cắt 32 bit ở đâu?', ip: '192.168.10.77', p: 26 }] },
    { t: 'Máy tự biết đích có cùng mạng hay không', s: 'So bằng subnet mask', g: 'c', d: [`
Trước khi gửi, máy phải biết đích có **cùng mạng** với mình không. Cùng mạng thì nó gửi thẳng, khác mạng thì nó nhờ router. Máy không hỏi ai cả mà tự tính ra bằng **subnet mask**.

Mask cũng là một dãy 32 bit, trong đó phần mạng toàn bit 1 còn phần máy toàn bit 0. «/26» có 26 bit 1, nên viết ra là «255.255.255.192». Nó cho biết cùng một điều với prefix, chỉ là viết theo kiểu cũ.

Máy đem địa chỉ **AND** với mask, tức là bit nào gặp 1 thì giữ lại, gặp 0 thì bị xoá thành 0. Phần còn lại chính là địa chỉ mạng. Nó tính cho địa chỉ của mình, tính tiếp cho địa chỉ đích, rồi so hai kết quả.`, python({ title: 'Phép tính mà máy đang làm', solo: 1, run: '64 64 128' })`
mask = 192   # số cuối của 255.255.255.192

print(77 & mask, 100 & mask, 130 & mask)`, `
Máy .77 thấy .100 cũng ra 64 nên gửi thẳng. Còn .130 ra 128, tức là nằm ở mạng khác, nên gói phải đi qua router dù hai máy có cắm chung một switch.

! Máy chỉ dùng mask **của chính nó**, vì nó không biết mask của bên kia. Khi một máy bị đặt sai mask thì chỉ mình nó tính sai, nên triệu chứng khá lạ: nó gọi được máy này mà không gọi được máy kia.`],
      v: ['tabs', { title: 'Máy .77 so với máy đích', tabs: [
        { name: 'Gửi tới .100', s: { b: 100 }, n: 'Hai địa chỉ giống nhau ở những bit mà mask giữ lại, đều ra **64**. Vậy là cùng mạng, máy gửi thẳng.' },
        { name: 'Gửi tới .130', s: { b: 130 }, n: 'Hai bit đầu khác nhau, nên một bên ra 64 còn bên kia ra **128**. Vậy là khác mạng, máy đưa gói cho router.' }] }] },
    { t: 'Mỗi prefix chứa được bao nhiêu máy', s: 'Prefix và số máy', g: 't', d: [`
Khi chia mạng, câu hỏi hay gặp nhất là có từng này máy thì chọn prefix nào. Mỗi mạng mất hai địa chỉ, vì địa chỉ **đầu** là tên của mạng còn địa chỉ **cuối** là broadcast. Vậy số máy dùng được là 2 mũ (32 − prefix), rồi trừ 2.`, grid('Prefix|Mask|Số máy|Bước nhảy', [
        ['/24', '255.255.255.0', '254', '256'],
        ['/25', '255.255.255.128', '126', '128'],
        ['/26', '255.255.255.192', '62', '64'],
        ['/27', '255.255.255.224', '30', '32'],
        ['/28', '255.255.255.240', '14', '16'],
        ['/29', '255.255.255.248', '6', '8'],
        ['/30', '255.255.255.252', '2', '4']]), `
**Bước nhảy** là khoảng cách giữa hai mạng liền nhau, chẳng hạn các mạng /26 bắt đầu ở 0, 64, 128 và 192. Nhìn vào bảng, bạn sẽ thấy nó cộng với số cuối của mask luôn bằng **256**. Chương sau sẽ dùng mẹo này.

Còn hai prefix nữa là trường hợp riêng. «/31» dành cho đường nối thẳng hai router, nó không cần địa chỉ mạng và broadcast nên dùng được cả hai địa chỉ. «/32» là **đúng một máy**, và bạn sẽ gặp nó trong luật firewall lẫn bảng định tuyến.`, from(rfcs(3021, '/31 cho đường nối thẳng'))] },
    { t: 'Địa chỉ riêng và địa chỉ đặc biệt', s: 'Địa chỉ đặc biệt', g: 't', d: [`
Có khoảng 4,3 tỉ địa chỉ IPv4, không đủ cho mọi thiết bị. Vì vậy vài dải được dành làm **địa chỉ riêng**, nhà nào cũng dùng lại được nhưng không đi được trên Internet. Máy bạn gần như chắc chắn đang dùng một địa chỉ riêng.`, grid('Dải|Ý nghĩa', [
        ['10.0.0.0/8', 'Riêng, hay gặp ở công ty và cloud'],
        ['172.16.0.0/12', 'Riêng, từ 172.16 tới 172.31'],
        ['192.168.0.0/16', 'Riêng, hay gặp ở nhà'],
        ['127.0.0.0/8', 'Chính máy đang dùng (loopback)'],
        ['169.254.0.0/16', 'Máy tự đặt khi không xin được địa chỉ (chương 13)'],
        ['100.64.0.0/10', 'Nhà mạng dùng khi thiếu địa chỉ công cộng (chương 14)'],
        ['224.0.0.0/4', 'Multicast, gửi cho một nhóm máy'],
        ['255.255.255.255', 'Broadcast, gửi cho mọi máy trong đoạn mạng đang đứng'],
        ['0.0.0.0', 'Máy chưa có địa chỉ, hoặc “mọi địa chỉ của máy này” khi server nghe (chương 19)'],
        ['192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24', 'Dành cho ví dụ trong tài liệu, khoá này dùng chúng']]), from(rfcs(791, 'IPv4', 1918, 'địa chỉ riêng', 5737, 'địa chỉ cho ví dụ'), links('https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml', 'IANA: danh sách dải đặc biệt'))],
      v: ['sorter', { title: 'Đi được trên Internet không?', ask: 'Địa chỉ này là riêng hay công cộng?', yes: 'Riêng', no: 'Công cộng', items: [
        { txt: '«192.168.1.10»', yes: true, why: 'Đây là dải hay gặp nhất trong nhà.' },
        { txt: '«8.8.8.8»', yes: false, why: 'Đây là một DNS resolver công cộng, ai cũng gọi được.' },
        { txt: '«172.20.5.1»', yes: true, why: 'Dải 172.16.0.0/12 chạy từ 172.16 tới 172.31, nên có cả 172.20.' },
        { txt: '«172.32.5.1»', yes: false, why: 'Địa chỉ này vừa ra khỏi dải riêng. Nhìn thì giống nhưng không phải.' },
        { txt: '«10.255.0.3»', yes: true, why: 'Cả dải bắt đầu bằng 10 là riêng.' }] }] }],
  quiz: [
    { q: 'Trong «10.1.2.3/16», phần mạng là gì?', a: ['10', '10.1', '10.1.2'], c: 1, w: '16 bit chính là hai byte đầu.' },
    { q: 'Mạng /28 có bao nhiêu máy dùng được?', a: ['14', '16', '28'], c: 0, w: 'Còn 4 bit cho phần máy, tức 16 địa chỉ, trừ đi địa chỉ mạng và broadcast.' },
    { q: 'Địa chỉ nào không đi được trên Internet?', a: ['172.20.0.1', '1.1.1.1', '203.0.114.9'], c: 0, w: 'Địa chỉ này nằm trong 172.16.0.0/12, một dải riêng.' },
    { q: 'Prefix càng lớn thì mạng càng thế nào?', a: ['Lớn', 'Nhỏ', 'Nhanh'], c: 1, w: 'Phần mạng chiếm nhiều bit hơn nên phần máy còn ít bit hơn.' },
    { q: 'Máy 10.0.0.20/24 và máy 10.0.1.20/24 cắm chung một switch, không có router. Chúng ping được nhau không?', a: ['Được, vì hai máy cắm chung một switch', 'Không, vì mỗi máy coi máy kia ở mạng khác', 'Được, nhưng gói phải đi vòng nên chậm hơn'], c: 1, w: 'Máy gửi quyết định dựa vào prefix của chính nó, không dựa vào dây cắm ở đâu. Thấy máy kia ở mạng khác, nó đi tìm gateway, mà ở đây không có.' }]
},
{
  id: 'chia-subnet', name: 'Chia subnet', sum: 'Tìm địa chỉ mạng, broadcast và dải máy bằng tay trong vài giây.',
  steps: [
    { t: 'Tính subnet bằng tay qua bốn bước', s: 'Bốn bước', g: 'm', d: [`
Bạn không cần đổi cả địa chỉ ra nhị phân. Chỉ có **một byte** đáng quan tâm, là byte bị prefix cắt ngang. Các byte bên trái giữ nguyên, còn các byte bên phải là 0 hoặc 255.

Lấy ví dụ «192.168.10.77/26», bạn đi qua bốn bước:

- **Bước nhảy**: mask kết thúc bằng 192, nên bước nhảy là 256 − 192 = **64**.
- **Địa chỉ mạng**: đếm 0, 64, 128, 192. Số 77 nằm giữa 64 và 128, nên mạng là **.64**.
- **Broadcast**: nằm ngay trước mốc kế tiếp, tức là **.127**.
- **Dải máy**: nằm ở giữa, từ **.65** tới **.126**.

Đoạn code trong mô phỏng làm đúng bốn bước này, bạn bấm để xem từng con số hiện ra.`],
      v: ['trace', { title: 'Tính bằng code', code: python({ solo: 1, run: 'bước nhảy 64\nmạng .64, broadcast .127\nmáy .65 tới .126' })`
host, prefix = 77, 26

step = 2 ** (32 - prefix)
net = host // step * step
broadcast = net + step - 1

print(f"bước nhảy {step}")
print(f"mạng .{net}, broadcast .{broadcast}")
print(f"máy .{net + 1} tới .{broadcast - 1}")`, frames: [
        { l: [1], s: {}, n: 'Chỉ cần nhìn số cuối, vì /26 cắt ở trong byte thứ tư.' },
        { l: [3, 7], s: { step: 64 }, o: 'bước nhảy 64', n: 'Còn 6 bit cho phần máy, mà 2 mũ 6 là 64. Các mạng bắt đầu ở 0, 64, 128, 192.' },
        { l: [4], s: { step: 64, net: 64 }, n: '«77 // 64» là 1, nhân lại 64 được **64**. Đó là mốc ngay trước 77.' },
        { l: [5, 8], s: { step: 64, net: 64, last: 127 }, o: 'mạng .64, broadcast .127', n: 'Mốc kế tiếp là 128, trừ đi 1 thì ra broadcast.' },
        { l: [9], s: { step: 64, net: 64, last: 127, all: 1 }, o: 'máy .65 tới .126', n: 'Bỏ đi hai đầu thì còn 62 máy.' }] }] },
    { t: 'Luyện tính subnet', s: 'Luyện tập', g: 'q', d: [`
Kỹ năng này phải làm nhiều mới quen. Bốn câu đầu đều nằm trong byte cuối, sau đó sẽ có những câu rơi vào byte thứ ba.

Khi prefix nhỏ hơn 24, bạn làm y như cũ nhưng ở **byte thứ ba**. Ví dụ với «172.16.45.200/20», mask là 255.255.**240**.0 nên bước nhảy là 16. Số 45 nằm giữa 32 và 48, vậy mạng là **172.16.32.0** và broadcast là **172.16.47.255**.

Khi nào làm đúng mười câu liền mà không cần tra bảng là bạn đã nắm được.`],
      v: ['drill', { title: 'Luyện chia subnet' }] },
    { t: 'Chia mạng to nhỏ khác nhau với VLSM', s: 'VLSM', g: 'm', d: [`
Tiệm có một dải «192.168.1.0/24» và cần bốn mạng to nhỏ khác nhau. Nếu chia đều thì có mạng thừa, có mạng thiếu. **VLSM** cho phép mỗi mạng dùng một prefix riêng, vừa với nhu cầu của nó.

Khi chia, bạn **cấp mạng lớn nhất trước**. Mỗi mạng nhận khoảng nhỏ nhất vừa đủ máy, rồi mạng sau nối tiếp mạng trước. Đi từ lớn xuống nhỏ thì mạng nào cũng tự rơi đúng mốc, còn cấp mạng nhỏ trước thì dễ để lại những khoảng trống không dùng được.`, python({ title: 'Cấp địa chỉ tự động', solo: 1, run: 'nhân viên    192.168.1.0/25     126 máy\nkhách        192.168.1.128/26   62 máy\ncamera       192.168.1.192/27   30 máy\nnối router   192.168.1.224/30   2 máy' })`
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
        { name: '1. Nhân viên', s: { k: 1 }, n: 'Mạng này cần 100 máy nên lấy /25, chứa được 126 máy và chiếm nửa đầu.' },
        { name: '2. Khách', s: { k: 2 }, n: 'Mạng này cần 50 máy nên lấy /26, chứa được 62 máy và bắt đầu ngay ở .128.' },
        { name: '3. Camera', s: { k: 3 }, n: 'Mạng này cần 20 máy nên lấy /27, chứa được 30 máy và bắt đầu ở .192.' },
        { name: '4. Nối router', s: { k: 4 }, n: 'Đường nối chỉ cần 2 địa chỉ nên /30 là vừa. Vẫn còn dư từ .228 tới .255 cho sau này.' }] }] },
    { t: 'Kiểm tra đáp án bằng Python', s: 'Kiểm bằng Python', g: 'm', d: [`
Python có sẵn thư viện «ipaddress». Bạn dùng nó để kiểm tra bài tự làm, và trong code thật cũng nên dùng nó thay vì tự cắt chuỗi.`, python({ title: 'Kiểm tra ba bài khó', solo: 1, run: '172.16.32.0/20 → 172.16.47.255\n10.10.14.128/27 → 10.10.14.159\n192.168.5.32/28 → 192.168.5.47\nTrue' })`
import ipaddress as ipa

for text in ["172.16.45.200/20",
             "10.10.14.130/27", "192.168.5.33/28"]:
    net = ipa.ip_interface(text).network
    print(net, "→", net.broadcast_address)

shop = ipa.ip_network("192.168.1.0/25")
print(ipa.ip_address("192.168.1.77") in shop)`, `
«ip_interface» là một máy kèm prefix, còn «ip_network» là cả mạng. Nếu bạn đưa «192.168.10.77/26» cho «ip_network» thì sẽ gặp lỗi, vì 77 không phải địa chỉ đầu của mạng.`, from(rfcs(4632, 'CIDR'), links('https://docs.python.org/3/library/ipaddress.html', 'Python: ipaddress'))] }],
  quiz: [
    { q: 'Địa chỉ mạng của «192.168.5.200/27» là gì?', a: ['192.168.5.192', '192.168.5.200', '192.168.5.128'], c: 0, w: 'Bước nhảy là 32, nên các mốc là …, 160, 192, 224. Số 200 nằm sau mốc 192.' },
    { q: 'Broadcast của «10.0.0.5/29» là gì?', a: ['10.0.0.6', '10.0.0.7', '10.0.0.255'], c: 1, w: 'Bước nhảy là 8, nên mạng này bắt đầu từ 0 và kết thúc ở 7.' },
    { q: 'Cần 60 máy thì chọn prefix nào?', a: ['/27', '/26', '/25'], c: 1, w: '/27 chỉ chứa được 30 máy, còn /26 chứa được 62 nên vừa đủ.' },
    { q: 'VLSM nên cấp mạng nào trước?', a: ['Nhỏ nhất', 'Lớn nhất', 'Quan trọng nhất'], c: 1, w: 'Mạng lớn phải bắt đầu ở mốc lớn, nên cấp trước thì mốc đó còn trống.' },
    { q: 'Mạng «192.168.1.64/26» đã hết chỗ và bạn muốn mở thành /25. Cần lưu ý điều gì?', a: ['Không cần gì, chỉ sửa prefix trên các máy', 'Dải từ .0 tới .63 cũng phải đang trống', 'Phải chuyển hết sang dải 10.0.0.0 trước'], c: 1, w: 'Mốc của /25 chỉ có thể là .0 hoặc .128, nên mạng /25 chứa .64 phải bắt đầu từ .0. Vì vậy ngay từ lần chia đầu, bạn nên chừa chỗ cho những mạng sẽ lớn lên.' }]
},
{
  id: 'goi-ip', name: 'Đường đi của một gói IP', sum: 'TTL, MTU, và những thông báo lỗi ICMP bạn gặp dọc đường.',
  steps: [
    { t: 'Header IP gồm những gì', s: 'Header IP', g: 'c', d: [`
Header IPv4 dài ít nhất 20 byte, bạn bấm vào từng ô để xem. Ba ô đáng nhớ nhất là **TTL**, **Protocol** và **địa chỉ đích**.

IP làm việc theo kiểu **cố hết sức**. Nó cố chuyển gói đi, nhưng không bảo đảm gói sẽ tới, không bảo đảm đúng thứ tự, và khi mất cũng không báo cho bạn biết.

Nghe thì tệ, nhưng đó là chủ ý. Router không phải nhớ gì về từng cuộc trò chuyện nên chuyển được rất nhiều gói. Còn ai cần chắc chắn thì **hai đầu tự lo**, như TCP ở chương 21.`],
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
        ['Địa chỉ nguồn', 32, '192.168.1.10', 'Máy gửi. Không ai kiểm tra nó là thật, nên có thể bị giả mạo (chương 30).', 'data'],
        ['Địa chỉ đích', 32, '203.0.113.10', 'Máy nhận. Router chỉ cần ô này để chọn đường.', 'ip']] }] },
    { t: 'Dò đường đi của gói bằng traceroute', s: 'TTL, traceroute', g: 'c', d: [`
**TTL** giúp gói không đi vòng mãi. Mỗi router trừ đi 1, tới khi về 0 thì router bỏ gói và gửi lại cho nguồn một thông báo **ICMP Time Exceeded**, trong đó có địa chỉ của chính router đó.

«traceroute» lợi dụng đúng điều này. Nó gửi gói với TTL là 1, rồi 2, rồi 3, nên lần lượt từng router trên đường phải tự lộ địa chỉ của mình.

Gói tới được đích thì TTL vẫn còn, nên đích trả lời theo cách khác. Trên Linux và macOS, «traceroute» gửi gói UDP vào một cổng không ai nghe, và đích báo lại là không có ai ở cổng đó. «tracert» của Windows thì gửi ping nên đích trả lời ping. Dù cách nào, thấy đích lên tiếng là lệnh dừng.

Khi gặp một dòng «* * *», bạn đừng vội nghĩ là hỏng, thường chỉ là router đó không muốn trả lời. Nếu các dòng sau vẫn hiện thì đường vẫn thông.`],
      v: ['net', { title: 'traceroute hỏi đường', nodes: { a: [-208, 70, 'pc', 'Bạn'], r: [-76, -34, 'router', 'Router 1'], t: [66, 44, 'router', 'Router 2'], b: [208, -60, 'server', 'Server'] }, links: ['a-r', 'r-t', 't-b'], frames: [
        { p: [['a>r', 'TTL 1', 'ip']], hot: 'a', run: ['a-r'], n: 'Gói đầu tiên có TTL là 1.', o: '' },
        { p: [['r>a', 'hết hạn', 'bad']], hot: 'r', run: ['a-r'], n: 'Router 1 trừ đi thì còn 0, nên bỏ gói và báo lại. Vậy là bạn biết chặng thứ nhất là ai.', o: '1  192.168.1.1   2 ms' },
        { p: [['r>t', 'TTL 2 → 1', 'ip']], hot: 'r', run: ['a-r', 'r-t'], n: 'Gói thứ hai có TTL là 2 nên qua được router 1.', o: '1  192.168.1.1   2 ms' },
        { p: [['t>r', 'hết hạn', 'bad']], hot: 't', run: ['a-r', 'r-t'], n: 'Tới router 2 thì hết TTL, và router 2 tự lộ địa chỉ của mình.', o: '1  192.168.1.1   2 ms\n2  198.51.100.1  9 ms' },
        { p: [['b', 'TTL 3', 'eth']], hot: 'b', run: ['a-r', 'r-t', 't-b'], n: 'Gói thứ ba tới nơi và server trả lời. Vậy là bạn có đủ cả đường đi.', o: '1  192.168.1.1   2 ms\n2  198.51.100.1  9 ms\n3  203.0.113.10  14 ms' }] }] },
    { t: 'Khi gói lớn hơn MTU', s: 'MTU', g: 'v', d: [`
**MTU** là cỡ gói lớn nhất mà một đoạn đường chở được. Với Ethernet là **1.500** byte. Đường có VPN (chương 32) hoặc cáp quang kiểu **PPPoE** thì nhỏ hơn, vì mất chỗ cho lớp bọc thêm.

Khi gói lớn hơn MTU của chặng kế tiếp, router xử lý tuỳ theo cờ DF trên gói:

- **Không có cờ DF**: router chia gói thành nhiều mảnh, rồi máy đích ghép lại. Cách này chậm và dễ hỏng.
- **Có cờ DF**: router bỏ gói và báo **ICMP “cần chia nhỏ”** kèm MTU của nó, để máy gửi tự giảm cỡ gói. Việc này gọi là **dò MTU**. Với IPv6 thì router không bao giờ chia gói, nên lúc nào cũng theo cách này.

! Nhiều nơi chặn sạch ICMP cho “an toàn”. Khi đó thông báo kia không về được, còn máy gửi cứ gửi gói to rồi mất. Triệu chứng rất lạ: **ping được, trang nhỏ mở được, còn trang lớn thì treo**.`],
      v: ['net', { title: 'Đường có một chặng hẹp', nodes: { a: [-208, 66, 'pc', 'Bạn'], r: [-70, -30, 'router', 'Router'], v: [72, 40, 'lb', 'VPN 1420'], b: [208, -56, 'server', 'Server'] }, links: [['a-r', '1500'], ['r-v', '1420'], ['v-b', '1500']], modes: [
        { name: 'ICMP về được', frames: [
          { p: [['a', '1500 byte', 'ip']], hot: 'a', n: 'Bạn gửi gói 1.500 byte, có cờ DF.' },
          { p: [['r>a', 'tối đa 1420', 'ask']], hot: 'r', run: ['a-r'], n: 'Router không chuyển nổi. Nó bỏ gói và báo lại con số 1.420.' },
          { p: [['b', '1420 byte', 'eth']], hot: 'b', run: ['a-r', 'r-v', 'v-b'], n: 'Máy bạn gửi lại với gói nhỏ hơn. Người dùng không nhận ra gì.' }] },
        { name: 'ICMP bị chặn', frames: [
          { p: [['a', '1500 byte', 'ip']], hot: 'a', n: 'Bạn vẫn gửi gói 1.500 byte, có cờ DF.' },
          { p: [['r', 'bỏ gói', 'bad']], hot: 'r', n: 'Router bỏ gói, nhưng thông báo ICMP bị firewall chặn mất.' },
          { p: [['a', 'gửi lại 1500', 'bad']], hot: 'a', n: 'Máy bạn tưởng gói bị thất lạc nên gửi lại y như cũ. Trang **treo mãi**.' }] }] }] },
    { t: 'Đọc các thông báo của ICMP', s: 'ICMP', g: 't', d: [`
**ICMP** là kênh để máy và router báo cho nhau về tình trạng của mạng. Bạn sẽ hay gặp bốn loại:`, grid('Thông báo|Nghĩa là', [
        ['Echo request, reply', 'Ping hỏi và trả lời'],
        ['Destination unreachable', 'Không có đường, hoặc không ai nghe ở cổng đó'],
        ['Time exceeded', 'TTL về 0, «traceroute» sống nhờ loại này'],
        ['Fragmentation needed', 'Gói quá to, kèm MTU cho phép']]), `
Lab này nối ba “máy” thành một hàng, máy ở giữa làm router, rồi chạy «traceroute» đi qua nó:`, bash({ title: 'Lab: traceroute qua router của bạn', solo: 1, run: '1 10.1.0.1\n2 10.2.0.2' })`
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
Trong lab, dòng «ip_forward=1» biến một máy Linux bình thường thành router, vì nó cho phép máy chuyển những gói không phải của mình.`, from(rfcs(791, 'IPv4', 792, 'ICMP', 1191, 'dò MTU'))] }],
  quiz: [
    { q: '«traceroute» tìm ra từng router trên đường nhờ đâu?', a: ['Nhà mạng cung cấp danh sách', 'Router báo lại mỗi khi TTL về 0', 'DNS có ghi sẵn cả đường đi'], c: 1, w: 'Khi TTL tăng dần, lần lượt từng router trên đường phải lên tiếng.' },
    { q: 'Ping được nhưng trang lớn cứ treo, nhất là khi bật VPN. Bạn nghi gì trước?', a: ['DNS', 'MTU', 'Mật khẩu Wi-Fi'], c: 1, w: 'Gói nhỏ lọt qua được, còn gói to thì không.' },
    { q: 'Vì sao không nên chặn toàn bộ ICMP?', a: ['Vì nó mang dữ liệu của người dùng', 'Vì hỏng việc dò MTU', 'Vì trái luật'], c: 1, w: 'Khi thông báo ICMP không về được, máy gửi không biết là phải giảm cỡ gói.' },
    { q: 'Ô Protocol trong header IP bằng 17. Bên trong gói là gì?', a: ['TCP', 'UDP', 'ICMP'], c: 1, w: 'Ba số hay gặp là 1 cho ICMP, 6 cho TCP và 17 cho UDP.' },
    { q: '«traceroute» hiện dòng 3 và 4 là «* * *», dòng 5 là server với 30 ms. Mạng hỏng ở đâu?', a: ['Ở router thứ 3, vì nó im lặng đầu tiên', 'Ở đoạn dây nối giữa router 3 và router 4', 'Không hỏng, hai router đó chỉ không đáp'], c: 2, w: 'Gói đã tới được dòng 5 thì chắc chắn đã đi qua dòng 3 và 4. Bạn chỉ cần lo khi từ một dòng trở đi **toàn bộ** là dấu sao.' }]
},
{
  id: 'dhcp', name: 'DHCP', sum: 'Vì sao vừa vào Wi-Fi là có ngay địa chỉ IP mà không phải gõ gì.',
  steps: [
    { t: 'Máy xin địa chỉ IP qua bốn bước', s: 'Bốn bước DORA', g: 'c', d: [`
Máy mới vào mạng chưa có IP, cũng chưa biết router ở đâu. Nó hỏi cả mạng, và **DHCP server** (thường nằm luôn trong router) trả lời. Việc này diễn ra qua bốn bước, gọi tắt là **DORA**: Discover, Offer, Request, Ack.

~ Khách vào tiệm hỏi to “còn bàn trống không?”, và hai nhân viên cùng mời. Khách nói “tôi ngồi bàn 5” thì nhân viên kia biết là khỏi phải giữ bàn của mình.

Bước Request có vẻ thừa vì máy đã được mời rồi. Nhưng có thể **nhiều server** cùng mời, nên máy phải cho tất cả biết mình đã chọn ai.`],
      v: ['ladder', { title: 'Điện thoại vào Wi-Fi của tiệm', cols: [['Điện thoại', 'phone'], ['Router', 'router']], rows: [
        [0, 1, 'Discover', 'ask', 'Gửi **broadcast** từ địa chỉ «0.0.0.0» tới «255.255.255.255»: có ai cấp địa chỉ không?', [['IP của điện thoại', '0.0.0.0']]],
        [1, 0, 'Offer: 192.168.1.57', 'ans', 'Router chọn một địa chỉ đang rảnh và mời.', [['IP của điện thoại', '0.0.0.0'], ['Được mời', '192.168.1.57', 1]]],
        [0, 1, 'Request: 192.168.1.57', 'ask', 'Vẫn broadcast, để mọi DHCP server đều biết máy đã chọn ai.', [['IP của điện thoại', '0.0.0.0'], ['Xin', '192.168.1.57', 1]]],
        [1, 0, 'Ack', 'safe', 'Xác nhận. Kèm theo mọi thứ cần để dùng mạng.', [['IP', '192.168.1.57', 1], ['Mask', '255.255.255.0'], ['Gateway', '192.168.1.1'], ['DNS', '192.168.1.1'], ['Hạn thuê', '24 giờ']]]] }] },
    { t: 'Địa chỉ IP chỉ được thuê có hạn', s: 'Thuê có hạn', g: 'k', d: [`
Mỗi địa chỉ chỉ được **cho thuê** trong một thời hạn, để khi khách về rồi thì người khác dùng lại được. Hết **nửa thời hạn**, máy tự xin gia hạn thẳng với server cũ và thường được giữ nguyên địa chỉ.

Vì vậy khi bật lại Wi-Fi, bạn hay chỉ thấy hai gói **Request** và **Ack**. Máy còn nhớ địa chỉ cũ nên xin lại luôn, bỏ qua hai bước đầu. Muốn tự xem, bạn lọc «dhcp» trong Wireshark, tắt Wi-Fi rồi bật lại.

Những máy cần địa chỉ cố định, như máy in, thì bạn đặt **giữ chỗ** trong router để địa chỉ MAC này luôn nhận đúng một IP.`, from(rfcs(2131, 'DHCP'))],
      v: ['timeline', { title: 'Thuê địa chỉ 24 giờ', unit: 'giờ', tick: 6, keys: { run: 'Đang dùng', other: 'Gia hạn', block: 'Mất địa chỉ', wait: 'Thử lại' }, modes: [
        { name: 'Bình thường', lanes: [{ n: 'Điện thoại', segs: [[0, 12, 'đang dùng', 'run'], [12, 1.2, '', 'other'], [13.2, 12, 'dùng tiếp', 'run'], [25.2, 1.2, '', 'other']] }, { n: 'DHCP server', segs: [[12, 1.2, '', 'other'], [25.2, 1.2, '', 'other']] }], note: 'Cứ hết nửa hạn thì máy gia hạn một lần. Người dùng không thấy gì, địa chỉ cũng không đổi.' },
        { name: 'Server hỏng', lanes: [{ n: 'Điện thoại', segs: [[0, 12, 'đang dùng', 'run'], [12, 12, 'xin mãi không ai trả lời', 'wait'], [24, 6, 'mất IP', 'block']] }, { n: 'DHCP server', segs: [[0, 10, '', 'run']] }], note: 'Máy vẫn dùng được địa chỉ cũ cho tới hết hạn. Vì vậy DHCP hỏng từ sáng mà tới **chiều mọi người mới kêu**.' }] }] },
    { t: 'Khi không xin được địa chỉ', s: 'Không xin được', g: 'v', d: [`
Nếu không có ai trả lời, Windows và macOS tự đặt cho mình một địa chỉ trong dải **169.254.0.0/16**, còn Linux thường để trống luôn. Khi thấy địa chỉ này, bạn biết ngay là **máy đã nối dây hoặc Wi-Fi, nhưng không có DHCP server nào trả lời**.

Lúc đó bạn kiểm tra lần lượt: DHCP server còn chạy không, cổng switch có nằm sai VLAN không, và dải địa chỉ có bị cấp hết không.

Công ty có nhiều VLAN thường chỉ dựng một DHCP server cho tất cả. Gói Discover là broadcast nên không qua được router, vì vậy trên router phải bật **DHCP relay** để nó chuyển hộ. Quên bật ở VLAN mới là cả VLAN đó không xin được địa chỉ.

! Chỉ cần ai đó cắm nhầm một chiếc router Wi-Fi mua ngoài tiệm vào mạng công ty là có ngay **hai** DHCP server. Máy nào nhận địa chỉ từ cái sai thì có gateway sai và mất mạng. Switch của công ty có tính năng **DHCP snooping** để chặn chuyện này.`],
      v: ['sorter', { title: 'Nhìn IP đoán chuyện', ask: 'Máy đã xin được địa chỉ từ DHCP chưa?', yes: 'Đã được', no: 'Chưa được', items: [
        { txt: 'IP «192.168.1.57», gateway «192.168.1.1»', yes: true, why: 'Máy đã có đủ địa chỉ và gateway.' },
        { txt: 'IP «169.254.88.3», không có gateway', yes: false, why: 'Máy tự đặt vì không ai trả lời.' },
        { txt: 'IP «0.0.0.0»', yes: false, why: 'Máy còn đang hỏi, chưa có địa chỉ nào.' },
        { txt: 'IP «10.0.3.12», gateway «10.0.3.1»', yes: true, why: 'Dải 10 hay gặp ở công ty và quán cà phê.' }] }] }],
  quiz: [
    { q: 'Bốn bước của DHCP diễn ra theo thứ tự nào?', a: ['Discover, Offer, Request, Ack', 'Request, Offer, Discover, Ack', 'Offer, Discover, Ack, Request'], c: 0, w: 'Bạn nhớ theo chữ DORA: tìm, mời, xin, chốt.' },
    { q: 'Máy có IP «169.254.10.5». Chuyện gì đã xảy ra?', a: ['Firewall chặn nên máy đổi địa chỉ', 'Không xin được DHCP nên máy tự đặt', 'VPN cấp cho máy một địa chỉ riêng'], c: 1, w: 'Lúc này bạn nên kiểm tra DHCP server và VLAN của cổng.' },
    { q: 'DHCP server cho biết thêm gì ngoài IP?', a: ['Không gì cả, DHCP chỉ cấp IP', 'Mask, gateway, DNS và hạn thuê', 'Tên Wi-Fi và mật khẩu để vào mạng'], c: 1, w: 'Nhờ có đủ những thông tin đó, máy vừa vào mạng là dùng được Internet.' },
    { q: 'Quán có 100 địa chỉ, hạn thuê 24 giờ, mỗi ngày có 300 khách ghé chừng một tiếng. Buổi chiều khách không vào được mạng. Nên sửa gì?', a: ['Mua đường truyền nhanh hơn của nhà mạng', 'Rút hạn thuê xuống một hai giờ', 'Đổi mật khẩu Wi-Fi vào mỗi buổi trưa'], c: 1, w: 'Khách về rồi mà địa chỉ vẫn bị giữ tới hôm sau. Khi hạn thuê ngắn, địa chỉ quay vòng kịp. Mở rộng dải địa chỉ cũng là một cách.' }]
},
{
  id: 'nat', name: 'NAT', sum: 'Cả nhà dùng chung một địa chỉ công cộng và phân biệt nhau bằng số cổng.',
  steps: [
    { t: 'Nhiều máy dùng chung một địa chỉ công cộng', s: 'Đổi địa chỉ', g: 'c', d: [`
Địa chỉ riêng không đi được trên Internet. Router nhà bạn giải quyết bằng **NAT**: khi gói đi ra, nó thay địa chỉ nguồn bằng địa chỉ công cộng của router.

Khi nhiều máy cùng ra, router phải biết gói trả lời là của ai. Vì vậy nó đổi luôn **số cổng nguồn** và ghi vào một bảng. Gói trả lời về cổng nào thì tra bảng là ra đúng máy đó. Kiểu này có tên đầy đủ là **PAT**, nhưng mọi người vẫn quen gọi là NAT, và nó chính là ngoại lệ của câu “IP giữ nguyên suốt đường đi”.

~ Cả công ty dùng chung một địa chỉ nhận thư. Lễ tân ghi vào sổ: thư trả lời số 40001 là của Lan, số 40002 là của Minh.

Bảng này có hạn, nên dòng nào im lặng một lúc thì bị router xoá, và kết nối đứt mà hai đầu không biết. Đó là lý do các app chat hay gửi đều đặn một gói nhỏ để giữ chỗ.`],
      v: ['net', { title: 'Hai máy cùng mở một trang web', nodes: { a: [-206, -76, 'pc', '192.168.1.10'], b: [-206, 86, 'phone', '192.168.1.11'], r: [-16, 6, 'router', 'Router'], w: [196, -40, 'server', '198.51.100.7', '', 1] }, links: ['a-r', 'b-r', 'r-w'], frames: [
        { p: [['a>r', 'từ .10:51000', 'ip']], hot: 'a', run: ['a-r'], n: 'Máy .10 mở trang web, cổng nguồn là 51000.', kv: [['Bảng NAT', 'trống']] },
        { p: [['r>w', 'từ 203.0.113.5:40001', 'eth']], hot: 'r', run: ['r-w'], tag: { r: '203.0.113.5' }, n: 'Router thay nguồn thành địa chỉ công cộng của mình, cổng 40001, và ghi lại.', kv: [['203.0.113.5:40001', '192.168.1.10:51000', 1]] },
        { p: [['b>r', 'từ .11:51000', 'ip']], hot: 'b', run: ['b-r'], n: 'Máy .11 cũng mở trang đó và tình cờ dùng **cùng cổng 51000**. Không sao cả.', kv: [['203.0.113.5:40001', '192.168.1.10:51000']] },
        { p: [['r>w', 'từ 203.0.113.5:40002', 'eth']], hot: 'r', run: ['r-w'], n: 'Router cấp cho nó cổng khác là 40002. Web server chỉ thấy **một** địa chỉ.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] },
        { p: [['w>r', 'tới cổng 40002', 'ans']], hot: 'w', run: ['r-w'], n: 'Server trả lời về cổng 40002.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] },
        { p: [['b', 'tới .11:51000', 'ans']], hot: 'b', run: ['b-r'], n: 'Router tra bảng, đổi ngược lại rồi giao cho máy .11.', kv: [['203.0.113.5:40001', '192.168.1.10:51000'], ['203.0.113.5:40002', '192.168.1.11:51000', 1]] }] }] },
    { t: 'Cho bên ngoài gọi vào máy trong nhà', s: 'Từ ngoài vào', g: 'v', d: [`
Giả sử có gói từ Internet tới cổng 40009 mà trong bảng không có dòng nào khớp. Router **không biết phải giao cho ai** nên bỏ gói đi. Vì vậy máy trong nhà không tự nhận kết nối từ bên ngoài được.

Muốn chạy server ở nhà, bạn mở **port forwarding**, tức là ghi sẵn một dòng vào bảng, như “cổng 443 luôn giao cho 192.168.1.10”.

Nhiều nhà mạng cũng hết địa chỉ nên đặt thêm **một lớp NAT nữa** ở phía họ, gọi là **CGNAT**. Khi đó bạn có mở cổng ở router nhà cũng vô ích. Để nhận ra, bạn so địa chỉ **WAN**, tức là địa chỉ ở phía Internet, trong trang quản trị router với địa chỉ mà các trang “IP của tôi” hiện ra, nếu khác nhau thì bạn đang nằm sau CGNAT.

! NAT chặn được người lạ chỉ là tác dụng phụ, nó **không phải firewall**. Máy trong nhà muốn gọi đi đâu cũng được, và nhiều router còn cho phần mềm trong nhà tự xin mở cổng qua **UPnP** mà không hỏi bạn. Muốn chặn thật thì phải có luật firewall như ở chương 31.

Hai người đều nằm sau NAT vẫn gọi video thẳng cho nhau được, và chương 29 kể lại cách họ tìm ra nhau.`],
      v: ['net', { title: 'Người ngoài gõ cửa', nodes: { a: [-204, 50, 'server', '192.168.1.10'], r: [-10, -20, 'router', '203.0.113.5'], w: [198, 30, 'pc', 'Người ngoài'] }, links: ['a-r', 'r-w'], modes: [
        { name: 'Chưa mở cổng', frames: [{ p: [['r', 'tới cổng 443', 'bad']], hot: 'r', run: ['r-w'], n: 'Trong bảng không có dòng nào cho cổng 443 nên router bỏ gói.', kv: [['Bảng NAT', 'không có cổng 443']] }] },
        { name: 'Có port forwarding', frames: [{ p: [['a', 'tới .10:443', 'eth']], hot: 'a', run: ['r-w', 'a-r'], n: 'Dòng ghi sẵn cho router biết phải giao vào đâu.', kv: [['203.0.113.5:443', '192.168.1.10:443', 1]] }] },
        { name: 'Sau CGNAT', frames: [{ p: [['w>r', 'tới cổng 443', 'bad']], hot: 'w', name: { r: '100.64.3.9' }, n: 'Router nhà chỉ có địa chỉ 100.64.x.x của nhà mạng. Gói dừng ngay ở NAT của nhà mạng nên không bao giờ tới được router nhà.', kv: [['Địa chỉ WAN', '100.64.3.9', 1]] }] }] }] },
    { t: 'Lab: tự làm NAT', s: 'Lab: tự làm NAT', g: 'm', d: [`
Vẫn là ba “máy” như ở chương 12, nhưng lần này router có thêm **một luật NAT** viết bằng «nftables», công cụ lọc gói của Linux. Web server sẽ in ra địa chỉ khách mà nó nhìn thấy.`, bash({ title: 'Lab NAT', solo: 1, run: 'web thấy khách là 203.0.113.1' })`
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
Máy «web» trong lab **không có đường về** 192.168.1.0/24. Nếu không có NAT, nó nhận được gói nhưng không biết phải trả lời đi đâu. Bạn thử xoá hai dòng luật NAT để thấy lab bị treo.`, from(rfcs(3022, 'NAT', 6598, 'dải 100.64.0.0/10'), links('https://wiki.nftables.org/', 'nftables wiki'))] }],
  quiz: [
    { q: 'Router phân biệt hai máy cùng mở một trang web nhờ gì?', a: ['Địa chỉ MAC ghi trong gói trả lời', 'Số cổng riêng cấp cho từng kết nối', 'Tên của từng máy trong mạng'], c: 1, w: 'Router ghi cổng đó vào bảng, nên gói trả lời về cổng nào thì giao cho đúng máy đã mở kết nối ấy.' },
    { q: 'Web server nhìn thấy địa chỉ nào?', a: ['Địa chỉ riêng của máy bạn', 'Địa chỉ công cộng của router', 'Cả địa chỉ riêng lẫn công cộng'], c: 1, w: 'Địa chỉ riêng đã bị thay ngay tại router.' },
    { q: 'Bạn đã mở cổng ở router nhà mà bên ngoài vẫn không vào được. Lý do nào dễ gặp?', a: ['Nhà mạng dùng CGNAT', 'Sai mật khẩu Wi-Fi', 'Cáp mạng quá ngắn'], c: 0, w: 'Khi đó router nhà bạn không có địa chỉ công cộng thật.' },
    { q: 'API của bạn chặn theo IP, tối đa 100 lượt mỗi phút. Một văn phòng 40 người kêu bị chặn dù ai cũng dùng ít. Vì sao?', a: ['Có người tấn công API từ văn phòng đó', 'Cả văn phòng ra Internet bằng một địa chỉ', 'Đồng hồ của server chạy nhanh hơn bình thường'], c: 1, w: 'Vì có NAT, server chỉ thấy một địa chỉ nên đếm chung cả 40 người. Một IP không ứng với một người, nên bạn hãy đếm theo tài khoản hoặc khoá API, và chỉ dùng IP làm lớp chặn thô.' }]
},
{
  id: 'ipv6', name: 'IPv6', sum: 'Địa chỉ dài 128 bit, đủ cho mọi thiết bị, và cách đọc nó.',
  steps: [
    { t: 'Vì sao cần IPv6 và cách viết gọn', s: 'Viết gọn', g: 'k', d: [`
IPv4 chỉ có khoảng 4,3 tỉ địa chỉ và đã cấp hết. **IPv6** dài **128 bit**, nhiều tới mức mỗi thiết bị có một địa chỉ công cộng riêng mà không cần NAT.

! Có địa chỉ công cộng không có nghĩa là ai cũng vào được. Router nhà vẫn có **firewall** chặn kết nối từ ngoài vào, chỉ là không còn đổi địa chỉ nữa.

~ IPv4 với NAT giống như số tổng đài, gọi vào phải qua lễ tân. Với IPv6 thì mỗi bàn có một số riêng, nhưng cửa toà nhà vẫn có bảo vệ.

Địa chỉ IPv6 viết thành tám nhóm hex, cách nhau bằng dấu hai chấm. Vì dài nên người ta hay viết gọn theo hai quy tắc:

- Bỏ các số 0 **đứng đầu** mỗi nhóm, như «0042» thành «42».
- Thay một dãy nhóm toàn 0 bằng «::», nhưng **chỉ được một lần**.`, python({ title: 'Python làm giúp', solo: 1, run: '2001:db8::ff00:42:8329\n2001:0db8:0000:0000:0000:ff00:0042:8329' })`
import ipaddress

full = "2001:0db8:0000:0000:0000:ff00:0042:8329"
short = ipaddress.ip_address(full)
print(short)
print(short.exploded)`],
      v: ['tabs', { title: 'Viết gọn từng bước', tabs: [
        { name: 'Đầy đủ', s: { g: ['2001', '0db8', '0000', '0000', '0000', 'ff00', '0042', '8329'] }, n: 'Tám nhóm, mỗi nhóm 16 bit.' },
        { name: 'Bỏ 0 đứng đầu', s: { g: ['2001', 'db8', '0', '0', '0', 'ff00', '42', '8329'] }, n: 'Bạn chỉ bỏ số 0 ở **đầu** nhóm, nên «ff00» giữ nguyên.' },
        { name: 'Gộp nhóm 0', s: { g: ['2001', 'db8', '::', 'ff00', '42', '8329'] }, n: 'Ba nhóm 0 liền nhau thành «::». Nếu dùng hai lần thì không biết mỗi bên thay cho mấy nhóm, nên chỉ được dùng một lần.' }] }] },
    { t: 'Nhận biết các loại địa chỉ IPv6', s: 'Các loại địa chỉ', g: 't', d: [`
Chỉ cần nhìn vài ký tự đầu là bạn biết địa chỉ thuộc loại nào:`, grid('Bắt đầu bằng|Loại|Giống bên IPv4', [
        ['2 hoặc 3 (2000::/3)', 'Global unicast', 'Địa chỉ công cộng'],
        ['fc, fd (fc00::/7)', 'Unique local', 'Địa chỉ riêng'],
        ['fe80 (fe80::/10)', 'Link-local', '169.254.0.0/16, nhưng card nào cũng luôn có'],
        ['ff (ff00::/8)', 'Multicast', 'Multicast, và thay luôn broadcast'],
        ['::1', 'Loopback', '127.0.0.1']]), `
Mạng LAN gần như luôn dùng **/64**, tức là 64 bit cho mạng và 64 bit cho máy. Bạn không phải tính số máy nữa, vì có bao nhiêu máy cũng không dùng hết.

Một card có **nhiều địa chỉ cùng lúc** là chuyện bình thường, thường là một địa chỉ link-local và một hai địa chỉ công cộng.`],
      v: ['sorter', { title: 'Ra được Internet không?', ask: 'Địa chỉ này có đi được trên Internet không?', yes: 'Được', no: 'Không', items: [
        { txt: '«2a00:1450:4001:82a::200e»', yes: true, why: 'Địa chỉ bắt đầu bằng 2, tức là global unicast.' },
        { txt: '«fe80::1c2b:3aff:fe4d:5e6f»', yes: false, why: 'Đây là link-local, chỉ dùng trong một đoạn mạng.' },
        { txt: '«fd12:3456:789a::1»', yes: false, why: 'Đây là unique local, giống như địa chỉ riêng.' },
        { txt: '«::1»', yes: false, why: 'Chính máy đang dùng.' }] }] },
    { t: 'Máy tự đặt địa chỉ với SLAAC', s: 'SLAAC', g: 'c', d: [`
Với IPv6, router chỉ thông báo **phần mạng** (/64), còn 64 bit còn lại thì máy **tự nghĩ ra**. Cách này gọi là **SLAAC** và không cần DHCP server ghi sổ. Máy đời mới chọn 64 bit này một cách **ngẫu nhiên** và đổi định kỳ, để các trang web không nhận ra bạn qua địa chỉ. Thông báo của router có thể kèm luôn địa chỉ DNS server, còn mạng công ty muốn ghi sổ từng máy thì vẫn dùng **DHCPv6**.

IPv6 cũng không còn **ARP** mà thay bằng **NDP**. NDP chạy trên ICMPv6 và gửi multicast thay vì broadcast. Vì vậy nếu chặn sạch ICMPv6 thì bạn mất mạng hẳn.`],
      v: ['ladder', { title: 'Máy mới vào mạng IPv6', cols: [['Laptop', 'pc'], ['Router', 'router']], rows: [
        [0, 0, 'tự đặt fe80::…', 'safe', 'Vừa cắm vào là tự có địa chỉ **link-local**, chưa cần ai.', [['Link-local', 'fe80::8c1f:2eff:fe07:9a31']]],
        [0, 1, 'Router Solicitation', 'ask', 'Hỏi: có router nào ở đây không?', [['Link-local', 'fe80::8c1f:2eff:fe07:9a31']]],
        [1, 0, 'mạng 2001:db8:5:1::/64', 'ans', 'Router Advertisement: đây là phần mạng, và tôi là gateway.', [['Phần mạng', '2001:db8:5:1::/64', 1]]],
        [0, 0, 'tự thêm 64 bit', 'safe', 'Máy ghép phần mạng với 64 bit ngẫu nhiên thành địa chỉ công cộng.', [['Địa chỉ', '2001:db8:5:1:71c3:9e02:44d8:b6a5', 1]]],
        [0, 1, 'có ai trùng không?', 'ask', 'Máy hỏi thử một câu trước khi dùng, gọi là **DAD**. Im lặng nghĩa là không ai trùng.', [['Địa chỉ', '2001:db8:5:1:71c3:9e02:44d8:b6a5', 1]]]] }] },
    { t: 'Dùng IPv6 song song với IPv4', s: 'Chạy song song', g: 'k', d: [`
Hai phiên bản này **không nói chuyện thẳng** với nhau được. Cách làm phổ biến là **dual stack**: máy có cả hai địa chỉ, trang web có cả hai bản ghi DNS, và trình duyệt chọn bên nào kết nối nhanh hơn.

Ngày 28/3/2026, lần đầu tiên **một nửa** lượng truy cập vào Google đi bằng IPv6 (50,10%). Đó là mức đỉnh của một ngày, tính trung bình thì vẫn thấp hơn một chút. Vì vậy bây giờ bạn phải biết cả hai. Nhiều mạng di động còn chỉ cấp cho điện thoại địa chỉ IPv6, chương 36 nói app của bạn cần làm gì khi đó.

Khi viết code, bạn nhớ ba điều: đừng lưu IP vào một ô chỉ dài 15 ký tự, địa chỉ IPv6 trong URL phải đặt trong ngoặc vuông như «http://[::1]:8000/», và firewall phải có luật cho **cả hai** phiên bản.`, python({ title: 'Một server nghe cả hai', solo: 1, real: 'cần máy có IPv6', run: 'IPv6: ::1\nIPv4: ::ffff:127.0.0.1' })`
import socket

server = socket.create_server(("", 0),
    family=socket.AF_INET6, dualstack_ipv6=True)
port = server.getsockname()[1]

for name, host in [("IPv6", "::1"), ("IPv4", "127.0.0.1")]:
    client = socket.create_connection((host, port))
    print(f"{name}: {server.accept()[1][0]}")
    client.close()`, from(rfcs(8200, 'IPv6', 4862, 'SLAAC', 4861, 'NDP', 8305, 'chọn giữa IPv4 và IPv6'), links('https://pulse.internetsociety.org/en/blog/18-years-later-ipv6-reaches-majority/', 'Internet Society: IPv6 vượt 50%'))] }],
  quiz: [
    { q: 'Cách viết gọn nào của «2001:0db8:0:0:0:0:0:0001» là đúng?', a: ['2001:db8::1', '2001:db8:::1', '21:db8::1'], c: 0, w: 'Bạn bỏ các số 0 đứng đầu, rồi gộp dãy nhóm 0 thành một «::».' },
    { q: 'Trong IPv6, cái gì thay cho ARP?', a: ['DHCP', 'NDP', 'NAT'], c: 1, w: 'NDP chạy trên ICMPv6 và dùng multicast.' },
    { q: 'Địa chỉ bắt đầu bằng «fe80» dùng ở đâu?', a: ['Ở mọi nơi trên Internet', 'Chỉ trong một đoạn mạng', 'Chỉ bên trong chính máy đó'], c: 1, w: 'Router không chuyển địa chỉ link-local sang mạng khác.' },
    { q: 'Vì sao IPv6 thường không cần NAT?', a: ['Vì mọi gói IPv6 đã được mã hoá sẵn', 'Vì đủ địa chỉ công cộng cho mọi thiết bị', 'Vì router không biết cách đổi địa chỉ IPv6'], c: 1, w: 'Bạn vẫn cần firewall để chặn người lạ, vì NAT chưa bao giờ là firewall.' },
    { q: 'Bạn đã chặn cổng 5432 của database bằng luật IPv4. Tuần sau server được bật thêm IPv6. Có rủi ro gì?', a: ['Không có, luật áp dụng cho mọi địa chỉ', 'Cổng 5432 có thể mở toang qua IPv6', 'Database không chạy được trên IPv6'], c: 1, w: 'Ở nhiều hệ thống, hai phiên bản có hai bộ luật riêng. Quên một bên là để ngỏ một cửa.' }]
},
{
  id: 'bang-dinh-tuyen', name: 'Bảng định tuyến', sum: 'Router chọn dòng nào khi nhiều dòng cùng khớp, và những dòng đó từ đâu ra.',
  steps: [
    { t: 'Router chọn dòng khớp dài nhất', s: 'Khớp dài nhất', g: 'c', d: [`
Router không nhớ từng máy trên thế giới. Nó giữ một **bảng định tuyến**, trong đó mỗi dòng cho biết muốn tới mạng này thì đi hướng nào. Khi nhận một gói, nó so IP đích với mọi dòng trong bảng.

Nếu nhiều dòng cùng khớp, dòng có **prefix dài nhất** thắng, vì đó là chỉ dẫn cụ thể nhất.

~ Sổ giao hàng ghi “miền Nam: xe A”, “quận 1: xe B”, “đường Lê Lợi quận 1: xe C”. Đơn ở Lê Lợi thì đi xe C, dù cả ba dòng đều đúng.

Dòng «0.0.0.0/0» khớp với mọi địa chỉ nhưng dài 0 bit nên luôn xếp cuối. Nó gọi là **default route**, lối đi dành cho những gói mà router không biết phải đi đâu.`],
      v: ['lpm', { title: 'Gói này đi lối nào?', rows: [['10.1.2.0/24', '10.0.0.3', 'Bếp chính'], ['10.1.0.0/16', '10.0.0.2', 'Chi nhánh 1'], ['10.0.0.0/8', '10.0.0.1', 'Cả công ty'], ['0.0.0.0/0', '203.0.113.1', 'Internet']], tests: ['10.1.2.9', '10.1.9.9', '10.7.0.1', '8.8.8.8'] }] },
    { t: 'Xem bảng định tuyến trên máy bạn', s: 'Xem trên máy bạn', g: 'm', d: [`
Không riêng gì router, máy tính và điện thoại nào cũng có một bảng như vậy, chỉ là ngắn hơn nhiều. Đây là một laptop vừa cắm dây vừa bật Wi-Fi:`, bash({ title: 'Trên Linux', real: 'phụ thuộc mạng của từng máy' })`
ip route
# default via 192.168.1.1 dev eth0 metric 100
# default via 192.168.1.1 dev wlan0 metric 600
# 192.168.1.0/24 dev eth0 scope link metric 100

ip route get 203.0.113.10
# 203.0.113.10 via 192.168.1.1 dev eth0 src 192.168.1.10`, `
Bạn đọc từng dòng theo mấy từ khoá sau:

- «default» là cách viết khác của «0.0.0.0/0», còn «via» là router sẽ nhận gói.
- «dev» là card mạng dùng để gửi. Dòng có «scope link» là mạng nối trực tiếp, nên máy gửi thẳng tới đích mà không cần «via».
- «metric» chỉ được xét khi hai dòng trùng prefix, số nhỏ thì thắng. Nhờ vậy laptop này đang đi bằng dây.

Lệnh «ip route get» hỏi thẳng hệ điều hành xem gói tới một địa chỉ sẽ đi lối nào, nên bạn khỏi phải tự dò. Trên macOS, hai lệnh tương đương là «netstat -rn» và «route get 203.0.113.10». Trên Windows thì là «route print» và «Find-NetRoute».

! Khi ping báo «Network is unreachable», lỗi nằm ngay ở bảng này. Không có dòng nào khớp với đích, nên gói còn chưa rời khỏi máy.`],
      v: ['tabs', { title: 'Gói đi lối nào?', tabs: [
        { name: 'Cắm dây, bật Wi-Fi', s: { k: 0 }, o: '203.0.113.10 via 192.168.1.1 dev eth0 src 192.168.1.10', n: 'Hai dòng «default» trùng prefix nên so metric. Dây có số nhỏ hơn nên thắng.' },
        { name: 'Rút dây', s: { k: 1 }, o: '203.0.113.10 via 192.168.1.1 dev wlan0 src 192.168.1.23', n: 'Các dòng của eth0 biến mất cùng sợi dây, và gói tự chuyển sang Wi-Fi. Địa chỉ nguồn cũng đổi theo, nên những kết nối đang mở sẽ hỏng.' },
        { name: 'Bật VPN công ty', s: { k: 2 }, o: '10.1.2.9 dev wg0 src 10.8.0.2\n203.0.113.10 via 192.168.1.1 dev wlan0 src 192.168.1.23', n: 'VPN thêm một dòng «10.0.0.0/8 dev wg0». Gói tới máy trong công ty đi vào VPN, còn trang web khác vẫn ra Internet như cũ.' }] }] },
    { t: 'Viết luật chọn đường bằng Python', s: 'Viết bằng Python', g: 'm', d: [`
Luật này viết ra chỉ cần hai dòng. Dòng đầu lọc những mạng chứa địa chỉ đích, dòng sau lấy mạng có prefix lớn nhất.

Router lõi của Internet giữ hơn một triệu dòng và phải chọn hàng trăm triệu lần mỗi giây nên cần phần cứng riêng. Router ở nhà thì chỉ có vài dòng, nhưng luật chọn vẫn y hệt.`],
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
        { l: [3, 4, 5, 6], s: { ip: '', hits: [] }, n: 'Bảng có ba dòng, và thứ tự ghi không quan trọng.' },
        { l: [9], s: { ip: '10.1.2.9', hits: ['/0', '/16', '/24'] }, n: 'Cả ba dòng đều chứa 10.1.2.9.' },
        { l: [10, 11], s: { ip: '10.1.2.9', hits: ['/0', '/16', '/24'], best: '10.0.0.3' }, o: '10.1.2.9 → 10.0.0.3', n: '/24 dài nhất.' },
        { l: [9], s: { ip: '8.8.8.8', hits: ['/0'] }, n: 'Địa chỉ này chỉ khớp default route.' },
        { l: [10, 11], s: { ip: '8.8.8.8', hits: ['/0'], best: '203.0.113.1' }, o: '8.8.8.8 → 203.0.113.1', n: 'Không còn lựa chọn nào khác nên gói đi ra Internet.' }] }] },
    { t: 'Các dòng trong bảng đến từ đâu', s: 'Route từ đâu ra', g: 't', d: [`
Các dòng trong bảng đến từ ba nguồn:

- **Connected** tự có khi một cổng được đặt IP và đang bật.
- **Static** do người quản trị gõ tay, hợp với mạng nhỏ.
- **Động** là khi các router nói chuyện với nhau rồi tự điền, bằng OSPF (chương 17) hoặc BGP (chương 18).

Khi hai nguồn cùng chỉ đường tới **đúng một prefix**, router chọn nguồn đáng tin hơn. Cisco gọi mức tin cậy này là **administrative distance**, số nhỏ thì thắng:`, grid('Nguồn|Số|Ghi chú', [
        ['Connected', '0', 'Nối trực tiếp thì không cãi được'],
        ['Static', '1', 'Người gõ tay được tin gần như tuyệt đối'],
        ['eBGP', '20', 'Học từ tổ chức khác'],
        ['OSPF', '110', 'Trong nội bộ'],
        ['RIP', '120', 'Giao thức cũ'],
        ['iBGP', '200', 'BGP trong cùng tổ chức']]), `
! Con số này chỉ được xét khi **cùng prefix**. Nếu prefix khác nhau thì luật khớp dài nhất quyết định trước, bất kể dòng đó từ nguồn nào.

Còn khi cùng prefix và cùng một nguồn, router so tiếp **metric**, tức là chi phí mà giao thức đó tính ra. Nếu metric cũng bằng nhau, nó dùng luôn cả hai đường và chia các kết nối ra hai bên. Cách chia này gọi là **ECMP**, phòng máy lớn nhờ nó mà có nhiều đường cùng chạy một lúc.`],
      v: ['sorter', { title: 'Dòng nào thắng?', ask: 'Gói tới 10.1.5.5 đi theo dòng A hay dòng B?', yes: 'Dòng A', no: 'Dòng B', items: [
        { txt: 'A: «10.1.0.0/16» từ RIP. B: «10.0.0.0/8» từ OSPF.', yes: true, why: 'Hai prefix khác nhau, /16 dài hơn nên thắng, dù RIP kém tin cậy hơn.' },
        { txt: 'A: «10.1.0.0/16» từ RIP. B: «10.1.0.0/16» từ OSPF.', yes: false, why: 'Hai dòng cùng prefix nên so độ tin cậy, và OSPF 110 nhỏ hơn RIP 120.' },
        { txt: 'A: «10.1.0.0/16» static. B: «10.1.0.0/16» từ OSPF.', yes: true, why: 'Cùng prefix: static là 1.' },
        { txt: 'A: «0.0.0.0/0» static. B: «10.1.0.0/16» từ RIP.', yes: false, why: 'Default route có prefix ngắn nhất nên luôn thua khi có dòng khác khớp.' }] }] },
    { t: 'Gộp nhiều mạng thành một dòng', s: 'Gộp mạng', g: 'm', d: [`
Chi nhánh có bốn mạng, từ «10.1.0.0/24» tới «10.1.3.0/24», và gói tới mạng nào cũng phải qua cùng một router. Router ở trụ sở không cần ghi bốn dòng. Nó chỉ cần một dòng «10.1.0.0/22», vì bốn mạng kia nằm gọn trong đó. Việc này gọi là **gộp mạng** (route summarization).

Cứ bớt đi 1 ở prefix thì mạng to gấp đôi. Vì vậy muốn gộp được thành **một** dòng, các mạng phải liền nhau, số lượng là 2, 4, 8…, và mạng đầu phải nằm đúng mốc của prefix mới. Bốn mạng từ .1 tới .4 cũng liền nhau nhưng lệch mốc, nên gộp khéo nhất vẫn còn ba dòng.`, python({ title: 'Để Python gộp giúp', solo: 1, run: "['10.1.0.0/22']\n['10.1.1.0/24', '10.1.2.0/23', '10.1.4.0/24']" })`
import ipaddress as ipa

def merge(first, last):
    nets = [ipa.ip_network(f"10.1.{i}.0/24")
            for i in range(first, last + 1)]
    return [str(n) for n in ipa.collapse_addresses(nets)]

print(merge(0, 3))
print(merge(1, 4))`, `
Nhà mạng cũng làm vậy. Họ báo ra Internet một prefix lớn thay cho hàng nghìn mạng nhỏ của khách, nhờ đó bảng định tuyến của cả thế giới không phình ra quá mức. Đổi lại, bạn phải chia địa chỉ có trật tự ngay từ đầu, mỗi chi nhánh giữ một khoảng liền nhau.

! Đừng gộp cả những mạng mà chi nhánh chưa có. Gói tới mạng đó vẫn chạy về chi nhánh, router ở đấy không biết đưa cho ai nên đẩy ngược về trụ sở, và gói cứ chạy qua chạy lại tới khi hết TTL.`, from(rfcs(4632, 'CIDR và việc gộp mạng'))],
      v: ['tabs', { title: 'Gộp được mấy dòng?', tabs: [
        { name: 'Từ .0 tới .3', s: { a: 0, b: 3, m: [[0, 4, '10.1.0.0/22']] }, n: 'Bốn mạng liền nhau, bắt đầu đúng ở mốc 0, nên gộp thành **một** dòng.' },
        { name: 'Từ .4 tới .7', s: { a: 4, b: 7, m: [[4, 4, '10.1.4.0/22']] }, n: 'Mốc kế tiếp của /22 là 4, nên bốn mạng này cũng gộp được thành **một** dòng.' },
        { name: 'Từ .1 tới .4', s: { a: 1, b: 4, m: [[1, 1, '/24'], [2, 2, '/23'], [4, 1, '/24']] }, n: 'Vẫn là bốn mạng liền nhau nhưng bắt đầu ở 1, lệch mốc của /22, nên còn **ba** dòng.' }] }] },
    { t: 'Lab: tự ghi static route', s: 'Lab: static route', g: 'm', d: [`
Lab này có hai router nối nhau, mỗi bên có một máy. Ban đầu mỗi router chỉ biết mạng nối trực tiếp với mình. Phải thêm một dòng static ở **mỗi bên** thì hai máy mới nói chuyện được.`, bash({ title: 'Lab static route', solo: 1, run: 'trước: không tới\nsau: tới được\n10.0.12.0/30 dev x0 proto kernel scope link src 10.0.12.1\n10.10.1.0/24 dev r1 proto kernel scope link src 10.10.1.1\n10.10.2.0/24 via 10.0.12.2 dev x0' })`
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
Lỗi hay gặp nhất là chỉ thêm đường **đi** mà quên đường **về**. Khi đó gói vẫn tới nơi, nhưng câu trả lời không quay lại được, nên nhìn từ bên gửi thì y như không tới.`] },
    { t: 'Hai router giữ chung một địa chỉ gateway', s: 'Gateway dự phòng', g: 'c', d: [`
Máy nào trong văn phòng cũng chỉ biết một gateway, chẳng hạn «192.168.1.1». Router đó hỏng là cả văn phòng mất mạng, dù trong tủ còn một router thứ hai đang chạy tốt. Bạn cũng không thể đi sửa gateway trên từng máy.

**VRRP** giải quyết bằng một địa chỉ IP **ảo**. Hai router có địa chỉ thật là .2 và .3, còn .1 là địa chỉ chung mà lúc nào cũng có đúng một router đứng ra giữ. Router đang giữ gửi đi một gói báo mỗi giây, và nếu router kia không nghe thấy gì trong khoảng ba giây thì nó tự nhận lấy địa chỉ .1.

Địa chỉ ảo đi kèm một **MAC ảo**, nên bảng ARP của máy tính vẫn đúng. Router mới chỉ cần gửi một frame để switch biết MAC đó giờ nằm ở cổng khác.

~ Tiệm chỉ có một số điện thoại đặt bánh, ai trực thì người đó nghe. Người này nghỉ thì người kia nhấc máy, còn khách vẫn gọi đúng số cũ.

Thiết bị Cisco còn có **HSRP**, giao thức riêng của hãng làm cùng việc này. Bạn sẽ gặp lại cách giữ chung một địa chỉ ở load balancer (chương 34).`, from(rfcs(9568, 'VRRP phiên bản 3'))],
      v: ['net', { title: 'Khi router đang giữ .1 mất điện', size: [100, 78], nodes: { a: [-226, -66, 'pc', 'Máy A'], b: [-226, 84, 'pc', 'Máy B'], s: [-84, 8, 'switch', 'Switch'], r: [70, -86, 'router', 'R1: .2', '', 1], t: [70, 100, 'router', 'R2: .3'], w: [226, 8, 'cloud', 'Internet'] }, links: ['a-s', 'b-s', 's-r', 's-t', 'r-w', 't-w'], frames: [
        { p: [['s>r', 'tới .1', 'ip']], run: ['a-s', 's-r', 'r-w'], hot: 'r', tag: { r: ['giữ .1', 'fin'], t: ['dự phòng', 'idle'] }, n: 'R1 đang giữ địa chỉ .1 nên mọi gói ra Internet đi qua nó. R2 chỉ lắng nghe gói báo của R1.' },
        { p: [['a>s', 'tới .1', 'bad']], dim: 'r', tag: { r: ['mất điện', 'bad'], t: ['chờ gói báo', 'amber'] }, n: 'R1 mất điện. Máy tính không biết gì nên vẫn gửi tới .1, và các gói trong vài giây này bị mất.' },
        { p: [['t>s', '.1 ở cổng này', 'ask', 'dưới']], run: ['s-t'], dim: 'r', hot: 't', tag: { r: ['mất điện', 'bad'], t: ['giữ .1', 'fin'] }, n: 'Quá ba giây không nghe thấy gì, R2 nhận lấy địa chỉ .1 và báo cho switch.' },
        { p: [['s>t', 'tới .1', 'ip']], run: ['a-s', 'b-s', 's-t', 't-w'], dim: 'r', hot: 't', tag: { r: ['mất điện', 'bad'], t: ['giữ .1', 'fin'] }, n: 'Gói đi qua R2. Không máy nào phải đổi cài đặt, người dùng chỉ thấy mạng khựng lại một chút.' }] }] }],
  quiz: [
    { q: 'Gói tới 10.1.2.9 khớp cả ba dòng /8, /16 và /24. Router đi theo dòng nào?', a: ['/8', '/16', '/24'], c: 2, w: 'Prefix dài nhất là chỉ dẫn cụ thể nhất.' },
    { q: 'Gói không khớp dòng nào, kể cả default route. Router làm gì?', a: ['Gửi ra mọi cổng, giống như switch', 'Bỏ gói và báo ICMP unreachable', 'Giữ gói lại cho tới khi có đường'], c: 1, w: 'Khác với switch, router không gửi ra mọi cổng khi chưa biết đường. Nhờ thông báo ICMP, máy gửi biết ngay là không tới được.' },
    { q: 'Một chiều đã có đường đi mà ping vẫn hỏng. Bạn đã quên gì?', a: ['Đường về ở router bên kia', 'Đổi địa chỉ MAC của máy đích', 'Tăng TTL của gói ping lên'], c: 0, w: 'Câu trả lời cũng là một gói tin nên cũng cần có đường để về.' },
    { q: 'Bảng có «10.1.0.0/16» đi chi nhánh và «0.0.0.0/0» đi Internet. Đường tới chi nhánh đứt, dòng /16 biến mất. Gói tới 10.1.2.9 đi đâu?', a: ['Nằm chờ ở router tới khi có đường', 'Ra Internet theo default route', 'Quay ngược lại máy đã gửi nó đi'], c: 1, w: 'Luật vẫn là khớp dài nhất, mà giờ chỉ còn default route khớp. Địa chỉ riêng ra tới nhà mạng thì không ai nhận, nên gói bị bỏ ở đó.' },
    { q: 'Văn phòng có hai router. DHCP trao gateway là 192.168.1.2, tức địa chỉ thật của router thứ nhất. Router này hỏng thì cả văn phòng mất mạng dù router kia vẫn chạy. Nên sửa thế nào?', a: ['Đổi gateway trên từng máy khi có sự cố', 'Cho hai router giữ chung một địa chỉ ảo', 'Thêm một dòng default route trên switch'], c: 1, w: 'Máy tính chỉ biết đúng một gateway, nên bạn cho DHCP trao địa chỉ ảo đó. Hai router thay nhau giữ nó, và khi một router hỏng thì không máy nào phải đổi gì.' }]
},
{
  id: 'ospf', name: 'OSPF', sum: 'Mọi router trong công ty giữ cùng một bản đồ và tự tìm đường ngắn nhất.',
  steps: [
    { t: 'Khi nào cần định tuyến động', s: 'Định tuyến động', g: 'v', d: [`
Với mạng ba router, bạn gõ static route bằng tay được. Với ba mươi router thì không, vì mỗi lần thêm một mạng là phải sửa ở mọi nơi, và khi đứt dây thì chẳng ai tự đổi hướng.

**Giao thức định tuyến động** giải quyết bằng cách để các router tự nói chuyện với nhau. Có ba họ:`, grid('Họ|Cách nghĩ|Đại diện', [
        ['Distance vector', 'Hỏi hàng xóm “anh cách đích bao xa?”', 'RIP'],
        ['Link state', 'Ai cũng có cùng bản đồ, tự tính đường', 'OSPF, IS-IS'],
        ['Path vector', 'Trao đổi cả danh sách nơi đã đi qua', 'BGP']]), `
~ Hỏi đường ở từng ngã tư là distance vector, còn mỗi người cầm sẵn một tấm bản đồ là link state.

Trong một công ty, **OSPF** được dùng nhiều nhất vì nó là chuẩn mở, thiết bị của hãng nào cũng có. Trước khi vào OSPF, bạn nên xem cách hỏi hàng xóm hỏng ở đâu, để hiểu vì sao người ta chịu tốn công vẽ cả bản đồ.`] },
    { t: 'RIP tìm đường bằng cách hỏi hàng xóm', s: 'Distance vector', g: 'c', d: [`
Với distance vector, không router nào biết sơ đồ của cả mạng. Mỗi router chỉ giữ một bảng ghi tới từng đích thì xa bao nhiêu và phải đi qua hàng xóm nào, rồi đều đặn gửi bảng đó cho các hàng xóm.

Khi hàng xóm báo “tôi cách D 3”, router cộng thêm chi phí tới hàng xóm đó. Nếu tổng nhỏ hơn con số đang có thì nó đổi sang đi lối này. Chỉ sau vài vòng, router nào cũng có đường ngắn nhất dù không ai nhìn thấy toàn bộ mạng.`, python({ title: 'Khoảng cách tới D qua từng vòng', solo: 1, run: "1 {'A': 99, 'B': 99, 'C': 1, 'D': 0}\n2 {'A': 8, 'B': 3, 'C': 1, 'D': 0}\n3 {'A': 4, 'B': 3, 'C': 1, 'D': 0}" })`
near = {"A": {"B": 1, "C": 7},
        "B": {"A": 1, "C": 2},
        "C": {"A": 7, "B": 2, "D": 1}}
far = {"A": 99, "B": 99, "C": 99, "D": 0}

for turn in range(1, 4):
    heard = far.copy()     # hàng xóm báo số của vòng trước
    for me, links in near.items():
        far[me] = min(99, *(c + heard[n]
                            for n, c in links.items()))
    print(turn, far)`, `
Cách này gọn nhưng **tin xấu lan rất chậm**. Khi dây C–D đứt, B vẫn báo “tôi cách D 3” theo số cũ và C tin luôn, trong khi đường của B lại đi qua chính C. Rồi các router cứ nghe nhau mà cộng thêm mãi, chuyện này gọi là **đếm tới vô cực**.

**RIP**, giao thức lâu đời nhất theo cách này, đành coi 16 là vô cực để dừng lại. Vì vậy mạng chạy RIP không dài quá 15 chặng được, và mỗi lần đứt dây có khi mất vài phút mới yên. OSPF tránh được chuyện đó vì router nào cũng thấy cả bản đồ.`, from(rfcs(2453, 'RIP phiên bản 2'))],
      v: ['net', { title: 'Mỗi router cách D bao xa?', nodes: { a: [-206, 50, 'router', 'A'], b: [-60, -100, 'router', 'B'], c: [60, 84, 'router', 'C'], d: [212, -30, 'server', 'D'] }, links: [['a-b', '1'], ['b-c', '2'], ['a-c', '7'], ['c-d', '1']], modes: [
        { name: 'Mới bật lên', frames: [
          { hot: 'c', tag: { a: ['chưa biết', 'idle'], b: ['chưa biết', 'idle'], c: ['1', 'fin'] }, n: 'Vòng đầu, chỉ C nối thẳng với D nên nó biết mình cách D 1.' },
          { p: [['c>b', 'cách D 1', 'ask'], ['c>a', 'cách D 1', 'ask']], run: ['b-c', 'a-c'], hot: 'a b', tag: { a: ['7 + 1 = 8', 'amber'], b: ['2 + 1 = 3', 'fin'], c: ['1', 'fin'] }, n: 'C báo cho hai hàng xóm. B cộng thêm 2, còn A cộng thêm 7.' },
          { p: [['b>a', 'cách D 3', 'ask']], run: ['a-b'], hot: 'a', tag: { a: ['1 + 3 = 4', 'fin'], b: ['3', 'fin'], c: ['1', 'fin'] }, n: 'B báo cho A. Đi qua B chỉ tốn 4 nên A bỏ con số 8. Nó tìm ra đường ngắn nhất mà không hề biết sơ đồ.' }] },
        { name: 'Dây C–D đứt', frames: [
          { cut: ['c-d'], tag: { a: ['4', 'amber'], b: ['3', 'amber'], c: ['mất đường', 'bad'] }, n: 'C mất đường tới D, còn A và B chưa hay biết gì.' },
          { cut: ['c-d'], p: [['b>c', 'cách D 3', 'ask']], run: ['b-c'], hot: 'c', tag: { a: ['4', 'amber'], b: ['3', 'amber'], c: ['2 + 3 = 5', 'bad'] }, n: 'B báo lại số cũ. C tưởng đi qua B là tới nên ghi 5, mà không biết đường của B đi qua chính mình.' },
          { cut: ['c-d'], run: ['a-b', 'b-c', 'a-c'], tag: { a: ['6', 'bad'], b: ['5', 'bad'], c: ['7', 'bad'] }, n: 'Vài vòng sau, A và B cũng cộng lên theo nhau, rồi C lại cộng tiếp theo họ. Gói tới D cứ chạy vòng giữa ba router.' },
          { cut: ['c-d'], tag: { a: ['16', 'idle'], b: ['16', 'idle'], c: ['16', 'idle'] }, n: 'Con số tăng tới **16** thì RIP coi là không tới được, và cả ba mới chịu bỏ. Với OSPF, C báo dây đứt là mọi router biết ngay.' }] }] }] },
    { t: 'Router dựng bản đồ mạng thế nào', s: 'Dựng bản đồ', g: 'c', d: [`
OSPF làm ba việc nối tiếp nhau:

- Gửi gói **Hello** để tìm hàng xóm, rồi gửi đều đặn để biết hàng xóm còn sống.
- Mỗi router mô tả các đường nối của mình trong một **LSA** và gửi cho cả mạng, nên cuối cùng router nào cũng có **cùng một bản đồ**.
- Mỗi router tự chạy thuật toán **Dijkstra** trên bản đồ đó.

Mọi router phải có **cùng** một bản đồ thì mạng mới chạy đúng. Nếu R1 tính ra “đi qua R2” trong khi R2 lại tính ra “đi qua R1”, gói sẽ chạy qua chạy lại cho tới khi hết TTL. Còn khi cùng bản đồ và cùng thuật toán thì các câu trả lời luôn khớp nhau.

! Khi hai router không nhận nhau làm hàng xóm, thường là do chúng lệch **area**, lệch **subnet mask** hoặc lệch **thời gian Hello**. Còn nếu lệch **MTU** thì chúng vẫn chào nhau được, nhưng kẹt lúc trao đổi bản đồ và «show ip ospf neighbor» cứ hiện «EXSTART» mãi.`],
      v: ['net', { title: 'Ba router mới bật lên', nodes: { a: [-180, 60, 'router', 'R1'], b: [0, -92, 'router', 'R2'], c: [180, 60, 'router', 'R3'] }, links: ['a-b', 'b-c', 'a-c'], frames: [
        { p: [['a>b', 'Hello', 'ask'], ['b>c', 'Hello', 'ask'], ['c>a', 'Hello', 'ask']], run: ['a-b', 'b-c', 'a-c'], n: 'Router nào cũng chào ra mọi cổng. Khi nghe thấy tên mình trong lời chào của bên kia thì hai bên thành hàng xóm.', kv: [['R1 biết', 'có R2 và R3 ở cạnh']] },
        { p: [['a>b', 'LSA của R1', 'data'], ['a>c', 'LSA của R1', 'data']], hot: 'a', run: ['a-b', 'a-c'], n: 'R1 báo “tôi nối R2 với chi phí 10, nối R3 với chi phí 30”, và các router chuyển tiếp nguyên văn.', kv: [['R1 biết', 'phần của mình']] },
        { p: [['b>a', 'LSA của R2', 'data'], ['c>a', 'LSA của R3', 'data']], hot: 'b c', run: ['a-b', 'a-c', 'b-c'], n: 'R2 và R3 cũng báo phần của mình.', kv: [['R1 biết', 'phần của cả ba']] },
        { hot: 'a b c', tag: { a: ['bản đồ', 'fin'], b: ['bản đồ', 'fin'], c: ['bản đồ', 'fin'] }, n: 'Ba router đã có **cùng một bản đồ**. Từ đây mỗi router tự tính đường cho mình.', kv: [['R1–R2', '10'], ['R2–R3', '10'], ['R1–R3', '30']] }] }] },
    { t: 'Chọn đường có chi phí thấp nhất', s: 'Đường ngắn nhất', g: 'c', d: [`
Mỗi đường nối có một **chi phí** (cost), đường càng nhanh thì chi phí càng thấp. Dijkstra bắt đầu từ chính router đang tính. Mỗi lượt, nó chốt router **gần nhất chưa chốt**, rồi xem đi qua router đó có gần hơn tới các router khác không.

Bạn thử cắt một đường trong hình. Hai router ở hai đầu phát hiện ra, gửi LSA mới, và cả mạng tính lại trong vài giây hoặc nhanh hơn.

Khi nhiều router cắm chung một switch, để router nào cũng gửi LSA cho mọi router còn lại thì rất tốn. Vì vậy chúng bầu ra một router làm đầu mối, gọi là **DR**, rồi các router khác chỉ trao đổi với nó.

! Cisco mặc định tính chi phí theo mốc 100 Mbps, nên đường 100 Mbps, 1 Gbps và 10 Gbps **đều có chi phí 1**. Với mạng ngày nay, bạn phải chỉnh lại mốc bằng «auto-cost reference-bandwidth».`],
      v: ['paths', { title: 'Từ R1 tới R6', from: 'R1', to: 'R6', nodes: { R1: [-216, 0], R2: [-86, -104], R3: [-86, 104], R4: [86, -104], R5: [86, 104], R6: [216, 0] }, links: [['R1', 'R2', 10], ['R1', 'R3', 5], ['R2', 'R4', 10], ['R3', 'R5', 20], ['R2', 'R3', 3], ['R4', 'R5', 2], ['R4', 'R6', 10], ['R5', 'R6', 5]] }] },
    { t: 'Viết Dijkstra bằng Python', s: 'Dijkstra', g: 'm', d: [`
Thuật toán dùng một **hàng đợi ưu tiên** («heapq»), lúc nào cũng lấy ra router gần nhất. Bạn đi qua từng bước để thấy khoảng cách được cập nhật ra sao.`],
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
        { l: [8], s: { done: [], q: ['R1: 0'] }, n: 'Ta bắt đầu từ R1, và từ R1 tới chính nó là 0.' },
        { l: [10, 13, 14, 15], s: { done: ['R1: 0'], q: ['R2: 10', 'R3: 30'] }, n: 'Chốt R1. Từ R1 tới R2 là 10, tới R3 đi thẳng là 30.' },
        { l: [10, 13, 14, 15], s: { done: ['R1: 0', 'R2: 10'], q: ['R3: 20', 'R3: 30'] }, n: 'Gần nhất là R2, chốt ở 10. Đi qua R2 tới R3 chỉ tốn 20, **rẻ hơn đi thẳng**. (Đường quay lại R1 bị bỏ qua.)' },
        { l: [10, 13], s: { done: ['R1: 0', 'R2: 10', 'R3: 20'], q: ['R3: 30'] }, n: 'Router kế tiếp lấy ra là R3 với chi phí 20, chốt lại.' },
        { l: [11, 12, 16, 18], s: { done: ['R1: 0', 'R2: 10', 'R3: 20'], q: [] }, o: "{'R1': 0, 'R2': 10, 'R3': 20}", n: 'Đường 30 được lấy ra sau, nhưng R3 đã chốt rồi nên bỏ.' }] }] },
    { t: 'Lab: OSPF trong Packet Tracer', s: 'Lab: Cisco', g: 'm', d: [`
Bạn nối ba router thành hình tam giác bằng ba mạng /30, và mỗi router có một mạng LAN ở «gi0/0»:

- R1–R2: 10.0.12.0/30, R1–R3: 10.0.13.0/30, R2–R3: 10.0.23.0/30.
- LAN: 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24.

Bạn đặt IP cho các cổng trước, rồi cấu hình OSPF trên R1:`, cisco({ title: 'R1' })`
router ospf 1
 router-id 1.1.1.1
 network 10.0.12.0 0.0.0.3 area 0
 network 10.0.13.0 0.0.0.3 area 0
 network 192.168.1.0 0.0.0.255 area 0
 passive-interface gi0/0`, `
Trong đó, «0.0.0.3» là **wildcard mask**, ngược với subnet mask: lấy 255.255.255.255 trừ đi mask. Còn «passive-interface» giữ mạng LAN trong bản đồ nhưng không gửi Hello ra đó, vì ở LAN chỉ có máy tính. R2 và R3 làm tương tự với mạng của chúng.

**Đạt khi**: bạn ping liên tục từ LAN 1 sang LAN 2 rồi rút dây R1–R2, ping mất vài gói rồi tự chạy lại qua R3. Để kiểm tra, bạn dùng «show ip ospf neighbor» và «show ip route».

Mạng lớn thì được chia thành nhiều **area** cho bản đồ nhỏ lại, và mọi area phải nối về **area 0**. Đoạn cấu hình này được đối chiếu với tài liệu chứ không chạy thử tự động được.`, from(rfcs(2328, 'OSPF phiên bản 2'))] }],
  quiz: [
    { q: 'Trong OSPF, mỗi router biết những gì?', a: ['Chỉ các hàng xóm', 'Bản đồ của cả area', 'Bản đồ cả Internet'], c: 1, w: 'Các router trong cùng một area có chung một bản đồ.' },
    { q: 'Đường thẳng có chi phí 30, đường vòng qua R2 là 10 + 10. OSPF chọn gì?', a: ['Đường thẳng vì ít chặng', 'Đường vòng vì tổng nhỏ hơn', 'Cả hai đường, mỗi đường một nửa'], c: 1, w: 'OSPF so tổng chi phí chứ không so số chặng.' },
    { q: 'Hai router cắm chung dây mà không thành hàng xóm. Bạn kiểm tra gì?', a: ['Area, subnet mask và thời gian Hello', 'Phiên bản hệ điều hành của hai router', 'Tốc độ của các đường nối khác trong mạng'], c: 0, w: 'Chỉ cần lệch một trong ba thông số này là hai bên không nhận nhau. Lệch MTU thì nhận nhau rồi mới kẹt ở bước trao đổi bản đồ.' },
    { q: 'Một dây vừa đứt. Trong khoảng một giây, vài gói chạy vòng giữa hai router rồi mất. Vì sao?', a: ['TTL của các gói bị đặt quá lớn', 'Hai router giữ hai bản đồ khác nhau', 'Dijkstra tính sai khi mạng thay đổi'], c: 1, w: 'Tin mới chưa tới kịp mọi router. Khoảng thời gian cho tới khi mọi router lại có cùng bản đồ gọi là **thời gian hội tụ**. Trong lúc đó, nhờ TTL mà các gói bị kẹt không đi vòng mãi.' },
    { q: 'Mạng cũ chạy RIP. Dây tới kho bị đứt, mà mấy phút sau gói tới kho vẫn chạy vòng giữa các router. Chuyện gì đang xảy ra?', a: ['Các router cứ tin số cũ của nhau', 'RIP chờ người quản trị gõ lệnh xoá đường', 'Bảng định tuyến đầy nên không ghi thêm được'], c: 0, w: 'Đường mà hàng xóm báo lại đi qua chính mình, nên các con số cứ tăng dần, tới 16 thì RIP mới chịu bỏ. OSPF và BGP tránh được vì một bên có cả bản đồ, một bên có danh sách nơi đã đi qua.' }]
},
{
  id: 'bgp', name: 'BGP', sum: 'Cách hàng chục nghìn mạng độc lập báo cho nhau biết ai ở đâu.',
  steps: [
    { t: 'Internet chia thành các hệ tự trị (AS)', s: 'Hệ tự trị', g: 'k', d: [`
Internet chia thành các **AS** (hệ tự trị). Mỗi AS là mạng của một tổ chức, như nhà mạng, công ty lớn, trường đại học, và có một số riêng.

- **Bên trong** một AS, người ta dùng OSPF hoặc giao thức tương tự để tìm đường ngắn nhất.
- **Giữa** các AS, người ta dùng **BGP**, trong đó mỗi bên báo “tôi tới được prefix này”.

~ Trong một bưu cục, nhân viên tự biết lối đi. Còn giữa các công ty vận chuyển thì chỉ cần thoả thuận “hàng đi miền Trung cứ đưa tôi”.

Không thể dùng OSPF cho cả thế giới, vì nó bắt mọi router giữ cùng một bản đồ chi tiết. Bản đồ đó sẽ quá lớn, mà cũng chẳng công ty nào muốn để lộ sơ đồ mạng của mình.`],
      v: ['net', { title: 'Bên trong và giữa các AS', size: [76, 60], walls: [[-152, -24, 176, 176, '', C.sage], [152, -24, 176, 176, '', C.lav]], nodes: { a: [-218, 0, 'router', 'R1'], b: [-152, -46, 'router', 'R2'], c: [-86, 0, 'router', 'R3'], d: [86, 0, 'router', 'R4'], e: [152, -46, 'router', 'R5'], f: [218, 0, 'router', 'R6'] }, links: ['a-b', 'a-c', 'b-c', 'd-e', 'd-f', 'e-f', 'c-d'], modes: [
        { name: 'OSPF bên trong', frames: [{ tag: { b: ['AS 65001: tiệm bánh', 'fin'], e: ['AS 65010: nhà mạng', 'amber'] }, run: ['a-b', 'a-c', 'b-c', 'd-e', 'd-f', 'e-f'], n: 'Mỗi AS chạy OSPF **riêng**. R1 không biết gì về R5.' }] },
        { name: 'BGP ở biên', frames: [{ tag: { b: ['AS 65001: tiệm bánh', 'fin'], e: ['AS 65010: nhà mạng', 'amber'] }, run: ['c-d'], hot: 'c d', p: [['c>d', 'tôi có 203.0.113.0/24', 'ask']], n: 'Chỉ R3 và R4 nói chuyện BGP với nhau (**eBGP**). Chúng báo prefix chứ không kể đường đi bên trong.' }] }] }] },
    { t: 'AS_PATH ghi lại những AS đã đi qua', s: 'AS_PATH', g: 'c', d: [`
Lời báo của BGP kèm theo **AS_PATH**, danh sách các AS phải đi qua để tới prefix đó. AS nào chuyển lời báo đi tiếp thì thêm số của mình vào đầu danh sách. Nhờ vậy BGP làm được hai việc:

- **Chống vòng lặp**: AS nào thấy số của chính mình trong danh sách thì bỏ lời báo đó.
- **So đường**: khi các điều kiện khác như nhau, danh sách ngắn hơn được chọn.

BGP chạy trên **TCP cổng 179**. Hai bên giữ kết nối suốt và chỉ báo cho nhau khi có thay đổi.`],
      v: ['net', { title: 'Lời báo lan ra', nodes: { a: [-206, 40, 'shop', 'AS 65001'], b: [-60, -76, 'router', 'AS 65010'], c: [-10, 98, 'router', 'AS 65020'], d: [186, 0, 'router', 'AS 65030'] }, links: ['a-b', 'a-c', 'b-d', 'c-d', 'b-c'], frames: [
        { p: [['a>b', '203.0.113.0/24', 'ask'], ['a>c', '', 'ask']], hot: 'a', run: ['a-b', 'a-c'], n: 'Tiệm báo cho hai nhà mạng: “tôi là chủ của 203.0.113.0/24”.', kv: [['AS_PATH', '65001', 1]] },
        { p: [['b>d', 'qua 65010', 'ask'], ['b>c', 'qua 65010', 'ask']], hot: 'b', run: ['b-d', 'b-c'], n: 'AS 65010 báo tiếp và thêm số của mình vào đầu.', kv: [['AS_PATH', '65010 65001', 1]] },
        { p: [['c>b', 'qua 65020 65010', 'bad']], hot: 'b', run: ['b-c'], n: 'Nếu 65020 báo ngược lại, 65010 thấy **số của mình** trong danh sách nên bỏ. Nhờ vậy không có vòng lặp.', kv: [['AS_PATH', '65020 65010 65001'], ['65010', 'bỏ', 1]] },
        { hot: 'd', run: ['a-b', 'b-d'], n: 'AS 65030 biết hai đường dài bằng nhau, một qua 65010 và một qua 65020. Chọn đường nào là tuỳ **chính sách** của nó.', kv: [['Đường 1', '65010 65001'], ['Đường 2', '65020 65001']] }] }] },
    { t: 'BGP chọn đường theo hợp đồng', s: 'Chính sách', g: 'k', d: [`
OSPF tìm đường **ngắn nhất**, còn BGP tìm đường **hợp với hợp đồng**. Với một nhà mạng, hàng xóm có ba loại:

- **Khách hàng** trả tiền cho mình.
- **Ngang hàng** (peer) đổi lưu lượng với mình, không ai trả ai.
- **Nhà cung cấp** thì mình phải trả tiền.

Vì vậy nhà mạng thường ưu tiên đi qua khách hàng, rồi tới ngang hàng, cuối cùng mới tới nhà cung cấp, dù đường kia ngắn hơn. Đó là lý do đôi khi gói tin đi vòng qua cả một nước khác.`],
      v: ['tabs', { title: 'Ba đường tới cùng một nơi', tabs: [
        { name: 'Có đủ ba đường', s: { up: ['Khách hàng', 'Ngang hàng', 'Nhà cung cấp'], win: 0 }, n: 'Nhà mạng chọn đường qua **khách hàng**, vì lưu lượng này sinh ra tiền, dù phải đi qua 3 AS.' },
        { name: 'Khách hàng mất kết nối', s: { up: ['Ngang hàng', 'Nhà cung cấp'], win: 1 }, n: 'Nhà mạng chuyển sang đường **ngang hàng**, không mất tiền.' },
        { name: 'Chỉ còn nhà cung cấp', s: { up: ['Nhà cung cấp'], win: 2 }, n: 'Nhà mạng đành trả tiền. Đường này ngắn nhất mà vẫn là lựa chọn cuối cùng.' }] }] },
    { t: 'Khi một AS báo sai đường đi', s: 'Route hijack', g: 'v', d: [`
BGP nguyên bản **tin mọi lời báo**. Nếu một AS báo nhầm, hoặc cố ý báo prefix của người khác, thì lưu lượng sẽ chạy về phía nó. Chuyện này gọi là **route hijack**.

Năm 2008, một nhà mạng ở Pakistan muốn chặn YouTube trong nước nhưng lỡ báo ra ngoài prefix «208.65.153.0/24», trong khi YouTube lúc đó báo «/22». Theo luật **khớp dài nhất**, cả thế giới tin vào /24, và YouTube biến mất khoảng hai tiếng.

Để phòng chuyện này, người ta dùng **RPKI**. Chủ của prefix ký một bản xác nhận “chỉ AS này được báo prefix này, dài tối đa ngần này”, rồi các nhà mạng kiểm tra và bỏ những lời báo sai.`, from(rfcs(4271, 'BGP-4', 6811, 'kiểm tra nguồn bằng RPKI'), links('https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/', 'RIPE NCC: vụ YouTube 2008', 'https://manrs.org/', 'MANRS'))],
      v: ['net', { title: 'Hai nơi cùng nhận là chủ', nodes: { y: [-200, -54, 'server', 'Chủ thật'], x: [-150, 98, 'server', 'Kẻ báo bừa', '#f1c0b0'], r: [20, 4, 'router', 'Nhà mạng'], u: [204, -56, 'pc', 'Người dùng'] }, links: ['y-r', 'x-r', 'r-u'], modes: [
        { name: 'Bình thường', frames: [{ p: [['y>r', 'gói', 'eth']], hot: 'y', run: ['y-r', 'r-u'], n: 'Chỉ chủ thật báo 208.65.152.0/22.', kv: [['208.65.152.0/22', 'chủ thật', 1]] }] },
        { name: 'Bị hijack', frames: [{ p: [['x>r', 'gói', 'bad']], hot: 'x', run: ['x-r', 'r-u'], n: 'Kẻ kia báo /24 nằm trong /22. **Prefix dài hơn nên thắng**, và mọi gói chạy nhầm chỗ.', kv: [['208.65.152.0/22', 'chủ thật'], ['208.65.153.0/24', 'kẻ báo bừa', 1]] }] },
        { name: 'Có RPKI', frames: [{ p: [['y>r', 'gói', 'eth']], hot: 'y r', run: ['y-r', 'r-u'], cut: ['x-r'], n: 'Nhà mạng đối chiếu thì thấy /24 từ AS lạ không khớp bản đã ký, nên **bỏ lời báo**.', kv: [['208.65.152.0/22', 'chủ thật, hợp lệ', 1], ['208.65.153.0/24', 'không hợp lệ, đã bỏ']] }] }] }] }],
  quiz: [
    { q: 'OSPF và BGP khác nhau chủ yếu ở điểm nào?', a: ['OSPF chạy nhanh, BGP chạy chậm', 'OSPF ở trong một AS, BGP nối các AS', 'OSPF cho IPv4, BGP chỉ cho IPv6'], c: 1, w: 'Bên trong một tổ chức thì tìm đường ngắn nhất, còn giữa các tổ chức thì đi theo chính sách.' },
    { q: 'AS_PATH giúp tránh vòng lặp bằng cách nào?', a: ['Trừ dần một số đếm giống như TTL', 'AS thấy số của chính mình thì bỏ', 'Hỏi một máy chủ trung tâm trước'], c: 1, w: 'Mỗi AS tự kiểm tra được nên không cần ai điều phối.' },
    { q: 'Vì sao báo prefix /24 cướp được lưu lượng của /22?', a: ['Vì lời báo /24 tới sau', 'Vì prefix khớp dài nhất thắng', 'Vì /24 chứa nhiều máy hơn'], c: 1, w: 'Đây đúng là luật ở chương 16, chỉ khác là áp dụng trên toàn Internet.' },
    { q: 'RPKI kiểm tra điều gì?', a: ['Nội dung bên trong từng gói tin', 'AS nào được quyền báo một prefix', 'Đường đi nào có tốc độ cao nhất'], c: 1, w: 'RPKI chặn được chuyện báo nhầm chủ, nhưng chưa kiểm tra được cả đường đi.' },
    { q: 'Bạn và server đều ở Hà Nội nhưng khác nhà mạng, «traceroute» lại đi vòng qua Hồng Kông. Lý do hợp lý nhất?', a: ['BGP bị lỗi nên chọn nhầm đường dài hơn', 'Hai nhà mạng chỉ gặp nhau ở Hồng Kông', 'Server giả địa chỉ để giấu vị trí thật'], c: 1, w: 'Hai bên không trao đổi trực tiếp trong nước nên gói đi theo đường mà hợp đồng cho phép. BGP không biết gì về khoảng cách địa lý, nó chỉ biết ai báo prefix nào và mình muốn trả tiền cho ai.' }]
});
