part('Gỡ lỗi và dự án',
{
  id: 'khoanh-vung', name: 'Khoanh vùng sự cố', sum: 'Bảy câu hỏi để biết mạng hỏng ở đâu, và cách tìm đoạn đường đang chậm.',
  steps: [
    { t: 'Ba câu cần hỏi trước khi gõ lệnh', s: 'Hỏi trước khi gõ', g: 'm', d: [`
“Mạng hỏng rồi” chưa phải là thông tin. Chỉ cần hỏi thêm ba câu, bạn thường tiết kiệm được cả buổi:

- **Một máy hay mọi máy?** Nếu chỉ một máy thì lỗi ở máy đó, còn mọi máy cùng bị thì lỗi ở phần dùng chung.
- **Từ lúc nào, vừa đổi gì?** Phần lớn sự cố đến ngay sau một thay đổi.
- **Báo lỗi nguyên văn là gì?** “Refused”, “timed out” và “could not resolve” chỉ tới ba nơi khác nhau.

Trong lúc sửa, **mỗi lần bạn chỉ đổi một cài đặt**, ghi lại, và nếu không đúng thì trả về như cũ. Đổi ba cài đặt cùng lúc mà hết lỗi thì bạn vẫn không biết vì sao.`],
      v: ['decide', { title: 'Lỗi nằm ở đâu?', nodes: {
        start: { q: 'Máy khác trong cùng mạng có bị như vậy không?', y: 'all', n: 'one' },
        one: { q: 'Đổi sang mạng khác (như 4G) thì máy này chạy được không?', y: 'cfg', n: 'pc' },
        cfg: { r: 'Cách máy nối vào mạng này', d: 'Bạn xem Wi-Fi, IP, DNS của máy, và firewall trên đường đi.' },
        pc: { r: 'Chính máy đó', d: 'Bạn xem trình duyệt, VPN, proxy, tệp hosts và đồng hồ.' },
        all: { q: 'Mọi trang đều hỏng?', y: 'net', n: 'site' },
        net: { r: 'Đường ra Internet hoặc DNS', d: 'Bạn xem router, nhà mạng và server DNS.' },
        site: { r: 'Trang đó, hoặc đường tới trang đó', d: 'Bạn thử từ 4G, nếu vẫn hỏng thì là lỗi của trang.' } } }] },
    { t: 'Bảy câu hỏi để tìm ra tầng bị hỏng', s: 'Bảy câu hỏi', g: 'm', d: [`
Mỗi câu đều dựa trên câu trước. Câu đầu tiên có câu trả lời “không” chính là **tầng bị hỏng**, và bạn khỏi cần xem các câu phía sau.`, grid('Câu hỏi|Lệnh|Ổn khi thấy', [
        ['1. Có nối vào mạng?', '<code>ip link</code>', 'UP, LOWER_UP'],
        ['2. Có địa chỉ?', '<code>ip addr</code>', 'IP bình thường, không phải 169.254…'],
        ['3. Tới được gateway?', '<code>ip route</code>, rồi ping nó', 'Có trả lời'],
        ['4. Ra được Internet?', '<code>ping 1.1.1.1</code>', 'Có trả lời'],
        ['5. DNS chạy?', '<code>dig tiembanh.example</code>', 'NOERROR và có địa chỉ'],
        ['6. Cổng có mở?', '<code>nc -vz máy 443</code>', 'succeeded'],
        ['7. Ứng dụng ổn?', '<code>curl -v https://…</code>', 'Mã 2xx hoặc 3xx']]), `
! Nhiều mạng chặn ping. Nếu câu 3 hoặc 4 hỏng, bạn vẫn thử tiếp câu 5 và 6, chúng chạy được thì mạng vẫn ổn.

Người quen việc hay nhảy thẳng vào **câu 5** vì nó chia đôi đoạn đường. DNS trả lời được thì bốn câu trước gần như chắc chắn ổn, miễn là câu trả lời đó không lấy từ cache ngay trong máy. Muốn chắc, bạn hỏi thẳng một server ở ngoài, như «dig @1.1.1.1 tiembanh.example».`],
      v: ['net', { title: 'Leo từng nấc', nodes: { a: [-214, 70, 'pc', 'Máy bạn'], r: [-86, -30, 'router', 'Router'], i: [44, 22, 'cloud', 'Internet'], d: [70, -126, 'db', 'DNS'], w: [214, -20, 'server', 'Web server'] }, links: ['a-r', 'r-i', 'i-d', 'i-w'], frames: [
        { hot: 'a', tag: { a: ['1 và 2', 'fin'] }, n: 'Dây có tín hiệu và máy có địa chỉ.', o: 'state UP\ninet 192.168.1.20/24' },
        { hot: 'r', run: ['a-r'], tag: { r: ['3', 'fin'] }, n: 'Gateway trả lời, vậy là mạng trong nhà ổn.', o: '64 bytes from 192.168.1.1' },
        { hot: 'i', run: ['a-r', 'r-i'], tag: { i: ['4', 'fin'] }, n: 'Gói ra tới Internet, vậy là nhà mạng ổn.', o: '64 bytes from 1.1.1.1' },
        { hot: 'd', run: ['a-r', 'r-i', 'i-d'], tag: { d: ['5', 'fin'] }, n: 'Tên đổi được ra địa chỉ.', o: 'status: NOERROR' },
        { hot: 'w', run: ['a-r', 'r-i'], cut: ['i-w'], tag: { w: ['6 hỏng', 'bad'] }, n: 'Cổng 443 không mở nên bạn dừng ở đây. Năm câu trước đều ổn, vậy lỗi nằm ở **server hoặc firewall của nó**.', o: 'connection refused' }] }] },
    { t: 'Viết code tự kiểm tra từng tầng', s: 'Tự động hoá', g: 'm', d: [`
Ba câu cuối gom được vào một hàm. Mỗi loại lỗi của Python ứng với đúng một tầng, nên việc còn lại chỉ là dịch lỗi ra tiếng người:`, python({ title: 'diagnose.py', run: 'tên không có thật: hỏng ở DNS\ncổng không ai nghe: hỏng ở ứng dụng, máy vẫn sống\nserver của tiệm: ổn' })`
def diagnose(host, port):
    try:
        ip = socket.gethostbyname(host)
    except OSError:
        return "hỏng ở DNS"
    try:
        socket.create_connection((ip, port), 3).close()
    except ConnectionRefusedError:
        return "hỏng ở ứng dụng, máy vẫn sống"
    except TimeoutError:
        return "hỏng ở firewall hoặc đường đi"
    except OSError as e:
        return f"hỏng ở định tuyến: {e}"
    return "ổn"

shop = open_shop(lambda conn: conn.close())
print("tên không có thật:", diagnose("khong.invalid", 80))
print("cổng không ai nghe:", diagnose("127.0.0.1", 9))
print("server của tiệm:", diagnose(*shop))`, `
«.invalid» là đuôi tên dành riêng, bảo đảm không bao giờ có thật nên rất hợp để thử.`, from(rfcs(2606, 'tên miền dành riêng cho thử nghiệm'))],
      v: ['ladder', { title: 'diagnose() đi tới đâu?', cols: [['Hàm', 'pc'], ['DNS', 'db'], ['Server', 'server']], modes: [
        { name: 'Hỏng DNS', rows: [[0, 1, 'khong.invalid?', 'ask', 'Hỏi tên trước.'], [1, 0, 'NXDOMAIN', 'bad', 'Không có tên này. Dừng luôn, chưa hề chạm tới server.']] },
        { name: 'Refused', rows: [[0, 1, 'tên?', 'ask', 'Hỏi tên.'], [1, 0, 'địa chỉ', 'ans', 'Có địa chỉ.'], [0, 2, 'SYN', 'eth', 'Gõ cửa.'], [2, 0, 'RST', 'bad', 'Bị từ chối ngay: máy sống, cổng không ai nghe.']] },
        { name: 'Hết giờ', rows: [[0, 1, 'tên?', 'ask', 'Hỏi tên.'], [1, 0, 'địa chỉ', 'ans', 'Có địa chỉ.'], [0, -3, 'SYN', 'bad', 'Gõ cửa, im lặng: firewall bỏ gói hoặc không có đường.']] }] }] },
    { t: 'Tìm đoạn đường đang làm mạng chậm', s: 'Chậm ở đoạn nào', g: 'm', d: [`
Bảy câu hỏi ở bước 2 dùng khi mạng hỏng hẳn. Nhiều hôm mạng vẫn chạy, chỉ là chậm, và lúc đó câu nào cũng trả lời “có”. Việc cần làm là tìm xem **đoạn nào** trên đường đang chậm, bằng hai lệnh sau:

- «mtr» là «traceroute» chạy lặp đi lặp lại. Nó cho biết gói đi tới từng chặng thì trễ bao nhiêu và mất bao nhiêu phần trăm.
- «iperf3» gửi dữ liệu hết sức giữa hai máy của bạn để đo tốc độ thật. Nếu cắm dây được 900 Mbps mà qua Wi-Fi chỉ còn 60 Mbps thì đoạn chậm là Wi-Fi, có gọi nhà mạng cũng vô ích.

Đây là báo cáo của «mtr» sau 100 lượt hỏi, chỉ in phần trăm gói mất và độ trễ trung bình. Khi tự chạy, bạn thay «203.0.113.10» bằng địa chỉ hoặc tên miền của server đang chậm, rồi chờ gần hai phút cho đủ 100 lượt:`, bash({ title: 'Báo cáo mtr', skip: 'địa chỉ mẫu, máy thật không tới được', solo: 1 })`
mtr -rn -c 100 -o LA 203.0.113.10
#                      Loss%   Avg
#  1.|-- 192.168.1.1    0.0%   2.1
#  2.|-- 10.9.0.1      55.0%   6.0
#  3.|-- 203.0.113.10   0.0%  31.4`, `
Bạn **nhìn dòng cuối trước**, vì đó mới là server bạn cần tới. Ở đây server không mất gói nào, nên con số 55% ở chặng 2 không phải là lỗi. Router lo chuyển gói trước, còn trả lời «mtr» thì nó chỉ làm cầm chừng.

Đường chỉ thật sự có vấn đề khi trễ hoặc mất gói bắt đầu từ một chặng rồi **kéo dài tới tận dòng cuối**. Đoạn chậm nằm ngay trước chặng đầu tiên bị như vậy.

Lab này dựng một đường ba chặng, trong đó đoạn từ nhà tới nhà mạng chỉ chở được 20 Mbps:`, bash({ title: 'Lab: một đoạn bị nghẽn', solo: 1, run: 'Đường rảnh:\nchặng 1 nhanh\nchặng 2 nhanh\nchặng 3 nhanh\nCó người tải tệp:\nchặng 1 nhanh\nchặng 2 chậm\nchặng 3 chậm\niperf3: khoảng 20 Mbps' })`
noi() {  # nối hai máy bằng một sợi dây ảo
  sudo ip link add $2 netns $1 type veth \
    peer name $5 netns $4
  sudo ip -n $1 addr add $3 dev $2
  sudo ip -n $4 addr add $6 dev $5
  sudo ip -n $1 link set $2 up
  sudo ip -n $4 link set $5 up
}
for n in may nha isp web; do sudo ip netns add $n; done
noi may m0 192.168.1.10/24 nha n0 192.168.1.1/24
noi nha n1 10.9.0.2/24 isp i0 10.9.0.1/24
noi isp i1 203.0.113.1/24 web w0 203.0.113.10/24
sudo ip -n may route add default via 192.168.1.1
sudo ip -n nha route add default via 10.9.0.1
sudo ip -n isp route add 192.168.1.0/24 via 10.9.0.2
sudo ip -n web route add default via 203.0.113.1
for r in nha isp; do
  sudo ip netns exec $r sysctl -qw net.ipv4.ip_forward=1
done
# đoạn từ nhà tới nhà mạng chỉ chở được 20 Mbps
sudo ip netns exec nha tc qdisc add dev n1 root \
  tbf rate 20mbit burst 32kbit latency 300ms

xem() {
  sudo ip netns exec may \
    mtr -rn -c 5 -i 0.3 -G 1 203.0.113.10 |
  awk '/--/ { print "chặng", $1 + 0,
              ($6 > 50 ? "chậm" : "nhanh") }'
}
echo "Đường rảnh:"; xem
sudo ip netns exec web iperf3 -s -1 -D
sudo ip netns exec may \
  iperf3 -c 203.0.113.10 -t 5 -P 8 > tai.txt &
sleep 2
echo "Có người tải tệp:"; xem
wait
awk '/SUM.*receiver/ { print "iperf3: khoảng",
     int($6 / 10 + 0.5) * 10, "Mbps" }' tai.txt
for n in may nha isp web; do sudo ip netns del $n; done
rm tai.txt`, `
Trễ vọt lên từ chặng 2 và giữ tới cuối, đúng với đoạn dây mà lab đã bóp lại.

! Phải đo **đúng lúc đang chậm**. Báo cáo chạy lúc mạng bình thường thì đẹp, nhưng không giúp được gì. Khi gửi cho nhà mạng, bạn kèm một báo cáo lúc chậm và một báo cáo lúc nhanh để họ so.

Các con số này gồm cả **lượt về**, mà đường về có khi khác hẳn đường đi. Vì vậy nếu đầu kia cũng là máy của bạn, hãy chạy «mtr» theo cả hai chiều.

Trên macOS, bạn cài bằng «brew install mtr» và chạy kèm «sudo». Windows thì có sẵn «pathping», làm việc gần giống như vậy.`, from(links('https://github.com/traviscross/mtr', 'mtr', 'https://software.es.net/iperf/', 'iperf3', 'https://blog.apnic.net/2022/03/28/how-to-properly-interpret-a-traceroute-or-mtr', 'APNIC: đọc báo cáo mtr thế nào cho đúng'))],
      v: ['net', { title: 'Trễ tăng từ chặng nào?', nodes: { a: [-218, -104, 'pc', 'Laptop'], r: [-74, -36, 'router', 'Router nhà'], i: [70, 32, 'router', 'Nhà mạng'], w: [214, 100, 'server', 'Server'] }, links: ['a-r', 'r-i', 'i-w'], modes: [
        { name: 'Không có lỗi', frames: [{ hot: 'w', run: ['a-r', 'r-i', 'i-w'], tag: { r: ['1: 2 ms', 'fin'], i: ['2: 6 ms, mất 55%', 'amber'], w: ['3: 31 ms', 'fin'] }, n: 'Server ở dòng cuối nhận đủ gói và trễ bình thường, nên đường này không có lỗi. Chặng 2 chỉ trả lời cầm chừng nên mới bị ghi là mất 55%.', kv: [['Đoạn chậm', 'không có']] }] },
        { name: 'Nhà mạng nghẽn', frames: [{ p: [['r>i', '', 'bad']], hot: 'i w', run: ['a-r', 'r-i', 'i-w'], tag: { r: ['1: 2 ms', 'fin'], i: ['2: 180 ms', 'bad'], w: ['3: 205 ms', 'bad'] }, n: 'Trễ nhảy từ 2 lên 180 ms ở chặng 2 rồi giữ tới cuối. Đoạn chậm là đường **từ router nhà tới nhà mạng**.', kv: [['Đoạn chậm', 'router nhà → nhà mạng', 1]] }] },
        { name: 'Wi-Fi yếu', frames: [{ p: [['a>r', '', 'bad']], hot: 'r i w', run: ['a-r', 'r-i', 'i-w'], tag: { r: ['1: 95 ms, mất 8%', 'bad'], i: ['2: 99 ms, mất 8%', 'bad'], w: ['3: 125 ms, mất 8%', 'bad'] }, n: 'Ngay chặng đầu đã chậm và mất gói, các chặng sau chỉ gánh theo. Đoạn chậm là **Wi-Fi**, bạn cắm dây rồi đo lại cho chắc.', kv: [['Đoạn chậm', 'laptop → router nhà', 1]] }] }] }] }],
  quiz: [
    { q: 'Mọi máy trong tiệm đều mất mạng. Bạn xem gì trước?', a: ['Trình duyệt của một máy bất kỳ', 'Router và đường ra Internet', 'Dây cáp của một máy bất kỳ'], c: 1, w: 'Khi mọi máy cùng lỗi thì nguyên nhân nằm ở phần dùng chung, như router, DNS hay nhà mạng.' },
    { q: '«dig» ra địa chỉ, «nc» tới cổng 443 bị refused. Tầng nào hỏng?', a: ['Wi-Fi ở phía máy bạn', 'DNS của tên miền đó', 'Ứng dụng trên server'], c: 2, w: 'Mạng và DNS đều chạy, chỉ là không có ai nghe ở cổng đó.' },
    { q: 'Ping 1.1.1.1 không được nhưng web vẫn mở. Điều đó nghĩa là gì?', a: ['Mạng chặn ping', 'Máy bị hỏng card', 'DNS không chạy'], c: 0, w: 'Bạn đừng kết luận chỉ dựa vào ping.' },
    { q: 'Mạng chậm, bạn đổi DNS, thay dây và khởi động lại router cùng một lúc thì hết chậm. Hôm sau lại chậm như cũ. Lần này nên làm khác đi thế nào?', a: ['Làm lại đúng ba việc của hôm qua', 'Mỗi lần chỉ đổi một việc rồi đo lại', 'Mua một router mới và đắt hơn'], c: 1, w: 'Đổi ba việc cùng lúc thì bạn không biết việc nào có tác dụng, nên lần sau vẫn phải đoán lại từ đầu.' },
    { q: 'Trang công ty vừa chuyển máy chủ. Chỉ máy của Minh không vào được, còn các trang khác vẫn mở. «dig» trên máy Minh ra IP mới, nhưng «curl -v» lại nối tới IP cũ. Bạn nghi điều gì?', a: ['Nhà mạng đang chặn riêng máy của Minh', 'Tệp hosts trên máy Minh ghi IP cũ', 'Chứng chỉ của trang vừa hết hạn'], c: 1, w: '«dig» hỏi thẳng server DNS nên không nhìn tệp hosts, còn «curl» và trình duyệt thì có. Hai lệnh cho kết quả khác nhau là một manh mối rất tốt.' }]
},
{
  id: 'trieu-chung', name: 'Từ triệu chứng tới nguyên nhân', sum: 'Đọc báo lỗi, bắt gói làm bằng chứng, và tìm nguyên nhân cho bảy ca.',
  steps: [
    { t: 'Phân biệt refused và timed out', s: 'Refused, timed out', g: 'k', d: [`
Mấy lỗi này hay bị coi là một, nhưng chúng chỉ tới những nơi rất khác nhau:

- **Connection refused** nghĩa là có gói **RST** quay về. Máy còn sống, đường đi tốt, chỉ là **không ai nghe** ở cổng đó. Bạn kiểm tra trên server bằng «ss -tulpn».
- **Timed out** nghĩa là không có gì quay về. Gói đã bị **bỏ** ở đâu đó, có thể do firewall, security group, hoặc đi sai đường.
- **No route to host** nghĩa là chính máy bạn hoặc một router báo “không có đường”, hoặc ARP không thấy ai trả lời.

~ Refused giống như gõ cửa thì có người đáp “không bán”, còn timed out là gõ mãi không ai thưa.

Có một ngoại lệ. Firewall đặt «reject» thay vì «drop» thì cũng cho ra refused, dù phía sau vẫn có chương trình đang nghe.`],
      v: ['ladder', { title: 'Cùng một lệnh curl', cols: [['Khách', 'pc'], ['Firewall', 'wall'], ['Server', 'server']], modes: [
        { name: 'Refused', rows: [[0, 1, 'SYN :443', 'eth', 'Khách gõ cổng 443.'], [1, 2, 'SYN :443', 'eth', 'Firewall cho qua.'], [2, 1, 'RST', 'bad', 'Hệ điều hành trả RST vì không chương trình nào mở cổng này.'], [1, 0, 'RST', 'bad', 'curl báo **Connection refused**, sau vài mili giây.']] },
        { name: 'Timed out', rows: [[0, 1, 'SYN :443', 'eth', 'Khách gõ cổng 443.'], [1, 1, 'bỏ', 'bad', 'Firewall im lặng bỏ gói.'], [0, 1, 'SYN lần 2', 'eth', 'Không thấy ai trả lời, một giây sau máy gửi lại.'], [0, 1, 'SYN lần 3', 'eth', 'Rồi gửi lại nữa, càng về sau càng thưa. Hết kiên nhẫn thì báo **timed out**.']] }] }] },
    { t: 'Bảng triệu chứng và nguyên nhân', s: 'Bảng triệu chứng', g: 't', d: [`
Mỗi dòng dưới đây chỉ là một **nghi ngờ** hợp lý, còn cột cuối cho bạn cách xác nhận. Bạn đừng sửa gì khi chưa xác nhận, kẻo một lỗi lại thành hai.`, grid('Bạn thấy|Thường là|Kiểm tra', [
        ['Connection refused', 'Dịch vụ chưa chạy, hoặc chỉ nghe ở 127.0.0.1', '<code>ss -tulpn</code> trên server'],
        ['Timed out', 'Firewall, security group, sai đường', 'Luật vào, <code>traceroute</code>'],
        ['Could not resolve host', 'DNS', '<code>dig</code>, <code>/etc/resolv.conf</code>'],
        ['No route to host', 'Thiếu route, hoặc máy đích tắt', '<code>ip route</code>, <code>ip neigh</code>'],
        ['IP 169.254…', 'Không xin được DHCP', 'Server DHCP, VLAN của cổng'],
        ['Tên công khai ra 192.168…', 'Router hoặc DNS nội bộ ghi đè', 'So <code>dig</code> với <code>dig +trace</code>'],
        ['Trang nhỏ được, trang lớn treo', 'MTU', '<code>ping -M do -s 1472</code>'],
        ['Lỗi chứng chỉ', 'Hết hạn, sai tên, thiếu CA giữa, đồng hồ sai', '<code>openssl s_client</code>'],
        ['502, 504', 'Server phía sau hỏng hoặc chậm', 'Nhật ký của ứng dụng'],
        ['Chậm theo giờ', 'Nghẽn, hoặc Wi-Fi nhiễu', '<code>mtr</code>, <code>iperf3</code>, thử cắm dây (chương 38)'],
        ['Để yên một lúc thì đứt', 'NAT hoặc firewall quên kết nối đang rảnh', 'Bật keepalive (chương 20)'],
        ['Postman gọi được, trình duyệt báo lỗi CORS', 'Server thiếu header cho phép', 'Tab Network, câu hỏi OPTIONS (chương 25)'],
        ['Chạy bằng Wi-Fi, hỏng bằng 4G', 'Mạng chỉ có IPv6, app ghi cứng IPv4', 'Gọi bằng tên miền (chương 36)']]), `
Con số 1472 trong bảng cộng thêm 8 byte ICMP và 20 byte IP là vừa đủ **1500**. Nếu 1472 hỏng mà 1464 lại được thì đường truyền có MTU 1492, dấu hiệu của PPPoE. Trên macOS bạn dùng «ping -D -s 1472».`],
      v: ['sorter', { title: 'Lỗi ở phía server?', ask: 'Triệu chứng này có chỉ tới phía server không?', yes: 'Phía server', no: 'Phía mình', items: [
        { txt: '«curl: (7) Connection refused», mọi trang khác vẫn mở được.', yes: true, why: 'Có RST từ server, tức là không ai nghe ở cổng đó.' },
        { txt: 'Máy có IP «169.254.7.3».', yes: false, why: 'Đó là do máy mình không xin được địa chỉ.' },
        { txt: '«504 Gateway Timeout».', yes: true, why: 'Load balancer của họ chờ server phía sau quá lâu.' },
        { txt: 'Mọi trang đều báo chứng chỉ hết hạn.', yes: false, why: 'Khi mọi trang cùng hỏng thì bạn nên xem lại đồng hồ máy mình.' }] }] },
    { t: 'Bắt gói để biết lỗi ở bên nào', s: 'tcpdump, Wireshark', g: 'm', d: [`
Khi một bên nói “tôi gửi rồi” còn bên kia nói “tôi có nhận gì đâu”, chỉ gói tin mới phân xử được. Bạn **bắt ở cả hai đầu cùng lúc** rồi so với nhau.`, bash({ title: 'Ghi ra tệp để mở bằng Wireshark', log: 1 })`
sudo tcpdump -i any -nn -w loi.pcap \
  'host 198.51.100.7 and port 443'`, grid('Bộ lọc Wireshark|Để tìm', [
        ['<code>tcp.flags.syn == 1 && tcp.flags.ack == 0</code>', 'Mọi lần xin mở kết nối'],
        ['<code>tcp.flags.reset == 1</code>', 'Kết nối bị cắt ngang hoặc từ chối'],
        ['<code>tcp.analysis.retransmission</code>', 'Gói phải gửi lại, tức là mất gói'],
        ['<code>dns.flags.rcode != 0</code>', 'Câu trả lời DNS báo lỗi'],
        ['<code>tls.handshake.type == 1</code>', 'ClientHello, xem được tên miền']]), `
! Tệp pcap có thể chứa mật khẩu và dữ liệu khách hàng. Bạn chỉ nên bắt đúng máy và cổng cần xem, và đừng gửi bừa cho người khác.`],
      v: ['tabs', { title: 'Thấy gì ở mỗi đầu?', tabs: [
        { name: 'Cả hai đều thấy', s: { k: 0 }, n: 'Gói đã tới nơi. Server không trả lời là do ứng dụng, hoặc do firewall ngay trên máy đó.' },
        { name: 'Chỉ khách thấy', s: { k: 1 }, n: 'Gói rời khách mà không tới server, tức là mất ở **giữa đường**. Bạn đi hỏi người quản lý firewall.' },
        { name: 'Trả lời không về', s: { k: 2 }, n: 'Server đã trả lời nhưng khách không nhận được, tức là hỏng **chiều về**. Hay gặp khi bảng định tuyến ở server sai.' }] }] },
    { t: 'Luyện tìm nguyên nhân qua bảy ca', s: 'Bảy ca hay gặp', g: 'q', d: [`
Bảy ca dưới đây đều rất hay gặp ngoài đời. Bạn bấm vào lệnh để xem kết quả, rồi chọn nguyên nhân.

Hãy thử giải bằng **ít lệnh nhất**. Trước khi bấm một lệnh, bạn nghĩ xem câu trả lời của nó sẽ loại được bao nhiêu khả năng.`],
      v: ['doctor', { title: 'Khách báo: “Mạng hỏng!”', cases: [
        { say: 'Lan không mở được trang nào. Máy bên cạnh vẫn chạy.', cmds: [['ip addr', 'inet 169.254.18.7/16 scope link', 0, false], ['ping 1.1.1.1', 'Network is unreachable', 2, false], ['dig tiembanh.example', 'no servers could be reached', 3, false]], opts: ['Không xin được DHCP', 'DNS hỏng', 'Trang web sập'], a: 0, w: '169.254 là địa chỉ máy tự đặt khi không có DHCP server nào trả lời. Mọi lỗi khác chỉ là hậu quả.' },
        { say: 'Zalo vẫn nhắn được, nhưng gõ trang nào cũng báo không tìm thấy.', cmds: [['ping 1.1.1.1', '64 bytes from 1.1.1.1: time=6 ms', 2, true], ['dig tiembanh.example', ';; connection timed out; no servers could be reached', 3, false], ['dig @1.1.1.1 tiembanh.example', 'status: NOERROR\n203.0.113.10', 3, true]], opts: ['Đứt cáp', 'Server DNS đang dùng bị hỏng', 'Trang web sập'], a: 1, w: 'Máy vẫn ra Internet được và hỏi 1.1.1.1 thì có câu trả lời. Chỉ server DNS mặc định là chết.' },
        { say: 'Vừa cài lại server. Trang không mở được.', cmds: [['dig tiembanh.example', 'NOERROR 203.0.113.10', 3, true], ['curl -v https://tiembanh.example', 'connect to 203.0.113.10 port 443 failed: Connection refused', 4, false], ['ssh server ss -tln', 'LISTEN 127.0.0.1:443', 4, false]], opts: ['Firewall chặn', 'Dịch vụ chỉ nghe ở 127.0.0.1', 'DNS sai'], a: 1, w: 'Refused nghĩa là có RST, không phải firewall bỏ gói. «ss» cho thấy chương trình chỉ nghe ở địa chỉ nội bộ, nên bạn đổi sang 0.0.0.0.' },
        { say: 'Vừa dựng máy mới trên cloud. curl đứng im rồi báo lỗi.', cmds: [['curl -v https://203.0.113.10', 'Trying 203.0.113.10:443...\nConnection timed out', 4, false], ['ssh server ss -tln', 'LISTEN 0.0.0.0:443', 4, true], ['ssh server curl -kI https://localhost', 'HTTP/2 200', 4, true]], opts: ['Ứng dụng chưa chạy', 'Security group chưa mở cổng 443', 'Chứng chỉ hết hạn'], a: 1, w: 'Gọi từ trong máy thì chạy, gọi từ ngoài thì im lặng. Im lặng là dấu hiệu của luật chặn.' },
        { say: 'Từ khi bật VPN, trang chủ mở được nhưng tải tệp thì treo.', cmds: [['curl -I https://noibo.example', 'HTTP/2 200', 4, true], ['ping -M do -s 1472 10.2.0.9', 'message too long, mtu=1420', 1, false], ['dig noibo.example', 'NOERROR 10.2.0.9', 3, true]], opts: ['MTU qua đường hầm nhỏ hơn', 'Server yếu', 'DNS chậm'], a: 0, w: 'Gói nhỏ qua được còn gói lớn thì không. VPN bọc thêm một lớp nên MTU chỉ còn 1420.' },
        { say: 'Khách bên ngoài mở trang được. Riêng máy trong tiệm thì không.', cmds: [['dig tiembanh.example', 'NOERROR 192.168.1.50', 3, false], ['dig @1.1.1.1 tiembanh.example', 'NOERROR 203.0.113.10', 3, true], ['ping 192.168.1.50', 'Destination Host Unreachable', 1, false]], opts: ['DNS trong tiệm còn ghi địa chỉ cũ', 'Nhà mạng chặn', 'Trang web sập'], a: 0, w: 'Hai server DNS trả lời khác nhau. Router của tiệm đang ghi đè tên bằng một IP nội bộ không còn dùng.' },
        { say: 'Sáng nay mọi khách đều thấy trang cảnh báo đỏ.', cmds: [['curl https://tiembanh.example', 'curl: (60) SSL certificate problem: certificate has expired', 4, false], ['nc -vz tiembanh.example 443', 'succeeded!', 4, true], ['dig tiembanh.example', 'NOERROR 203.0.113.10', 3, true]], opts: ['Bị tấn công', 'Chứng chỉ hết hạn', 'Firewall chặn'], a: 1, w: 'Việc gia hạn tự động đã hỏng mà không ai biết. Sửa xong, bạn nên thêm cảnh báo trước 14 ngày.' }] }] },
    { t: 'Lab: tự làm hỏng rồi tự sửa', s: 'Lab: phá rồi sửa', g: 'm', d: [`
Cách học gỡ lỗi nhanh nhất là tự làm hỏng. Lab này dựng một máy khách và một server, rồi lần lượt gây ba lỗi để bạn thấy mỗi lỗi **báo ra** thế nào:`, bash({ title: 'Ba kiểu hỏng', solo: 1, run: 'bình thường: 200\nserver tắt: refused\nfirewall bỏ gói: timed out\nmất route: unreachable' })`
sudo ip netns add cli; sudo ip netns add srv
sudo ip link add c0 netns cli type veth peer name s0 netns srv
sudo ip -n cli addr add 10.50.0.2/24 dev c0
sudo ip -n srv addr add 10.50.0.1/24 dev s0
sudo ip -n cli link set c0 up; sudo ip -n srv link set s0 up
sudo ip -n srv addr add 10.60.0.1/32 dev s0
sudo ip -n cli route add default via 10.50.0.1

try() {
  out=$(sudo ip netns exec cli curl -sS --noproxy '*' \
    -m 3 -o /dev/null -w '%{http_code}' 10.60.0.1 2>&1)
  case $out in
    *refused*|*"Couldn't connect"*|*"Could not connect"*)
      sudo ip netns exec cli ip route get 10.60.0.1 \
        > /dev/null 2>&1 && r=refused || r=unreachable ;;
    *"timed out"*) r="timed out" ;;
    200) r=200 ;;
    *) r="$out" ;;
  esac
  echo "$1: $r"
}

sudo ip netns exec srv python3 -m http.server 80 \
  -b 0.0.0.0 > /dev/null 2>&1 & web=$!
# đợi server chạy lên
until sudo ip netns exec cli nc -z 10.60.0.1 80
do sleep .2; done
try "bình thường"
sudo kill $web; wait $web 2> /dev/null
try "server tắt"
sudo ip netns exec srv nft \
  'add table ip f; add chain ip f in {
    type filter hook input priority 0; policy drop; }'
try "firewall bỏ gói"
sudo ip -n cli route del default
try "mất route"
sudo ip netns del cli; sudo ip netns del srv`, `
Muốn luyện thêm, bạn nhờ một người bạn gây một lỗi bất kỳ rồi giấu đi, còn bạn tìm trong năm phút. Có hai kiểu khó hơn để thử là đặt sai subnet mask, và thêm trễ bằng «tc qdisc add dev c0 root netem delay 300ms loss 10%».`, from(links('https://www.wireshark.org/docs/dfref/', 'Wireshark: danh sách bộ lọc', 'https://www.tcpdump.org/manpages/pcap-filter.7.html', 'tcpdump: cú pháp lọc'))] }],
  quiz: [
    { q: '«Connection refused» cho biết chắc điều gì?', a: ['Có gói từ phía kia quay về', 'Máy đích đã tắt từ trước', 'DNS không tìm ra tên miền'], c: 0, w: 'Phải có RST (hoặc ICMP từ chối) thì máy mới báo lỗi ngay được.' },
    { q: 'Trang nhỏ mở được, còn tệp lớn thì treo. Bạn nghi điều gì?', a: ['DNS', 'MTU', 'Chứng chỉ'], c: 1, w: 'Khi MTU sai, chỉ những gói lớn mới bị ảnh hưởng.' },
    { q: 'Muốn chứng minh gói mất giữa đường thì làm gì?', a: ['Ping thật nhiều lần rồi đếm', 'Bắt gói ở cả hai đầu rồi đem so', 'Khởi động lại router rồi thử'], c: 1, w: 'Gói có ở đầu này mà không có ở đầu kia chính là bằng chứng.' },
    { q: 'Dịch vụ chạy tốt khi gọi từ trong máy, còn gọi từ ngoài thì bị refused. Khả năng nào cao nhất?', a: ['Nó chỉ nghe ở 127.0.0.1', 'Tên miền chưa có bản ghi', 'Chứng chỉ đã hết hạn'], c: 0, w: 'Bạn kiểm tra bằng «ss -tln».' },
    { q: 'Tối nào từ 8 tới 10 giờ mạng cũng chậm, cắm dây thẳng vào router vẫn chậm, sáng ra lại nhanh. Bạn làm gì trước?', a: ['Mua một router Wi-Fi đời mới hơn', 'Chạy «mtr» đúng lúc đang chậm', 'Đổi DNS sang 1.1.1.1 cho nhanh'], c: 1, w: 'Nhờ đó bạn biết trễ tăng từ chặng nào. Cắm dây mà vẫn chậm nên không phải do Wi-Fi. Chậm theo giờ là dấu hiệu nghẽn, và phải đo đúng lúc đang nghẽn thì mới có bằng chứng gửi nhà mạng.' }]
},
{
  id: 'du-an', name: 'Bốn dự án', sum: 'Làm một dự án thật thì nhớ lâu hơn đọc lại cả khoá.',
  steps: [
    { t: 'Chọn dự án', s: 'Chọn dự án', g: 'm', d: [grid('Dự án|Ôn lại phần|Cần có', [
        ['Tự viết DNS resolver', 'Ứng dụng, UDP', 'Python, khoảng 60 dòng'],
        ['Tự viết HTTP server', 'Ứng dụng, TCP, bảo mật', 'Python, khoảng 50 dòng'],
        ['Công ty hai chi nhánh', 'Mạng cục bộ, định tuyến, NAT', 'Packet Tracer (miễn phí)'],
        ['Ứng dụng ba lớp trên cloud', 'Mạng hiện đại', 'Tài khoản cloud, có thể tốn tiền']]), `
Hai dự án đầu có sẵn phiên bản chạy được ở hai bước sau, nhưng bạn **hãy tự viết trước**, bí quá mới xem.

Khi làm xong, bạn nên viết một trang kể lại: vẽ sơ đồ, đã chọn gì và vì sao, thử thế nào, hỏng ở đâu. Trang đó giá trị hơn nhiều so với dòng “biết TCP/IP” trong hồ sơ.`],
      v: ['decide', { title: 'Nên bắt đầu từ đâu?', nodes: {
        start: { q: 'Công việc chính của bạn có phải là viết phần mềm không?', y: 'dev', n: 'ops' },
        dev: { q: 'Bạn đã tự viết server nào bằng socket chưa?', y: 'dns', n: 'http' },
        http: { r: 'HTTP server', d: 'Dự án này gần với việc hằng ngày nhất, và thử được ngay bằng trình duyệt.' },
        dns: { r: 'DNS resolver', d: 'Bạn sẽ đọc gói nhị phân thật và lần theo từ root xuống.' },
        ops: { q: 'Công việc bạn nhắm tới có phải là cloud không?', y: 'cloud', n: 'net' },
        cloud: { r: 'Ứng dụng ba lớp', d: 'Bạn viết bằng Terraform để dựng và xoá được trong vài phút.' },
        net: { r: 'Công ty hai chi nhánh', d: 'Dự án này sát với kỳ thi chứng chỉ mạng và việc quản trị mạng.' } } }] },
    { t: 'Dự án 1: tự viết DNS resolver', s: 'DNS resolver', g: 'm', d: [`
Lần này bạn không nhờ ai hỏi hộ. Chương trình bắt đầu từ một root server, rồi đi theo từng lời chỉ dẫn cho tới khi có địa chỉ, đúng như bạn đã xem ở chương 24.

Điểm khó nhất là **đọc tên bị nén**. Khi hai bit đầu là «11», phần còn lại của tên nằm ở một vị trí khác trong gói.`, python({ title: 'resolver.py', solo: 1, real: 'cần hỏi thẳng root server qua UDP 53', run: /^hỏi 198\.41\.0\.4\n(hỏi .+\n)+www\.python\.org → \d+\.\d+\.\d+\.\d+$/ })`
import secrets, socket, struct

def ask(server, name, qtype=1):
    qid = secrets.randbits(16)
    q = struct.pack(">6H", qid, 0, 1, 0, 0, 0)
    for part in name.split("."):
        q += bytes([len(part)]) + part.encode()
    q += b"\0" + struct.pack(">2H", qtype, 1)
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.settimeout(3)
        s.connect((server, 53))
        s.send(q)
        data = s.recv(4096)
    if data[:2] != q[:2]:
        raise ValueError("sai mã câu hỏi")
    return data

def read_name(d, i):
    parts = []
    while d[i]:
        if d[i] >= 0xC0:                 # tên bị nén
            at = (d[i] & 0x3F) << 8 | d[i + 1]
            return ".".join(parts + [read_name(d, at)[0]]), i + 2
        parts.append(d[i + 1:i + 1 + d[i]].decode())
        i += 1 + d[i]
    return ".".join(parts), i + 1

def records(d):
    qd, *counts = struct.unpack(">4H", d[4:12])
    i = 12
    for _ in range(qd):
        i = read_name(d, i)[1] + 4
    for _ in range(sum(counts)):
        name, i = read_name(d, i)
        kind, _, _, size = struct.unpack(">2HIH", d[i:i + 10])
        i += 10
        if kind == 1:
            yield name, "A", socket.inet_ntoa(d[i:i + 4])
        elif kind in (2, 5):
            what = "NS" if kind == 2 else "CNAME"
            yield name, what, read_name(d, i)[0]
        i += size

def resolve(name, log=False):
    server = "198.41.0.4"                # a.root-servers.net
    for _ in range(20):
        if log:
            print("hỏi", server)
        found = list(records(ask(server, name)))
        mine = {k: v for n, k, v in found
                if n.lower() == name.lower()}
        if "A" in mine:
            return mine["A"]
        if "CNAME" in mine:
            return resolve(mine["CNAME"], log)
        ns = [v for _, k, v in found if k == "NS"]
        glue = [v for n, k, v in found if k == "A" and n in ns]
        if not ns:
            raise LookupError(name)
        server = glue[0] if glue else resolve(ns[0])
    raise LookupError("đi vòng quá lâu")

print("www.python.org →", resolve("www.python.org", log=True))`, `
Muốn làm tiếp, bạn cho chương trình nhớ kết quả theo TTL, hỏi lại bằng TCP khi gói trả lời bị cắt, và thử server khác khi một server im lặng.`],
      v: ['ladder', { title: 'resolver.py đang làm gì', cols: [['Bạn', 'pc'], ['root', 'db'], ['.org', 'db'], ['python.org', 'db']], rows: [
        [0, 1, 'www.python.org?', 'ask', 'Root server chỉ biết ai giữ «.org».'],
        [1, 0, 'NS của .org + IP', 'ans', 'Kèm luôn địa chỉ, gọi là **glue**, để khỏi phải hỏi thêm.'],
        [0, 2, 'www.python.org?', 'ask', 'Cùng câu hỏi, server khác.'],
        [2, 0, 'NS của python.org', 'ans', 'Có khi không kèm glue: lúc đó resolver phải tự đi tìm IP của server này trước.'],
        [0, 3, 'www.python.org?', 'ask', 'Server có thẩm quyền.'],
        [3, 0, 'A hoặc CNAME', 'safe', 'Có địa chỉ là xong. Gặp CNAME thì bắt đầu lại với tên mới.']] }] },
    { t: 'Dự án 2: tự viết HTTP server', s: 'HTTP server', g: 'm', d: [`
Dự án này là một server phục vụ các tệp trong một thư mục. Có bốn yêu cầu tạo nên khác biệt giữa “chạy được” và “dùng được”:

- Phục vụ được nhiều khách một lúc.
- Yêu cầu đến **từng mẩu** vẫn đọc đúng (TCP là dòng byte, chương 19).
- Không cho ra khỏi thư mục bằng «../».
- «Content-Length» tính bằng **byte**, không phải bằng chữ.`, python({ title: 'server.py, tự thử luôn', solo: 1, run: 'trang chủ: 200 OK, 28 byte\nkhông có: 404 Not Found\ntrèo ra ngoài: 403 Forbidden\ngửi từng mẩu: 200 OK' })`
import mimetypes, socket, tempfile, threading, time
from pathlib import Path
from urllib.parse import unquote

def reply(root, target):
    path = unquote(target.split("?")[0]).lstrip("/")
    file = (root / (path or "index.html")).resolve()
    if not file.is_relative_to(root):
        return "403 Forbidden", b"", "text/plain"
    if not file.is_file():
        return "404 Not Found", b"", "text/plain"
    kind = mimetypes.guess_type(file)[0] or "text/plain"
    if kind.startswith("text/"):
        kind += "; charset=utf-8"
    return "200 OK", file.read_bytes(), kind

def serve(conn, root):
    with conn:
        conn.settimeout(5)
        data = b""
        while b"\r\n\r\n" not in data and len(data) < 8192:
            more = conn.recv(1024)
            if not more:
                return
            data += more
        parts = data.split(b"\r\n")[0].decode("latin-1").split()
        if len(parts) != 3 or parts[0] != "GET":
            status, body, kind = "400 Bad Request", b"", "text/plain"
        else:
            status, body, kind = reply(root, parts[1])
        head = (f"HTTP/1.1 {status}\r\nContent-Type: {kind}\r\n"
                f"Content-Length: {len(body)}\r\n"
                "Connection: close\r\n\r\n")
        conn.sendall(head.encode() + body)

def start(root, port=0):
    server = socket.create_server(("127.0.0.1", port))
    def loop():
        while True:
            conn, _ = server.accept()
            threading.Thread(target=serve, args=(conn, root),
                             daemon=True).start()
    threading.Thread(target=loop, daemon=True).start()
    return server.getsockname()

root = Path(tempfile.mkdtemp()).resolve()
(root / "index.html").write_text("Chào từ tiệm bánh Mây", "utf-8")
address = start(root)

def get(*pieces):
    with socket.create_connection(address) as s:
        for piece in pieces:
            s.sendall(piece.encode())
            time.sleep(0.05)
        head, body = s.makefile("rb").read().split(b"\r\n\r\n", 1)
    return head.split(b"\r\n")[0].decode()[9:], len(body)

end = " HTTP/1.1\r\nHost: x\r\n\r\n"
status, size = get("GET /" + end)
print(f"trang chủ: {status}, {size} byte")
print("không có:", get("GET /a" + end)[0])
print("trèo ra ngoài:", get("GET /..%2f..%2fetc/passwd" + end)[0])
print("gửi từng mẩu:", get("GE", "T / HT", "TP/1.1\r\n", "\r\n")[0])`, `
Muốn mở bằng trình duyệt, bạn gọi «start(root, 8000)», thêm «input()» ở cuối để chương trình không thoát, rồi vào «http://localhost:8000».

Sau đó bạn có thể làm tiếp: giữ kết nối để dùng lại, trả 304 theo «ETag», và gắn TLS bằng thư viện «ssl».`],
      v: ['sorter', { title: 'Có an toàn không?', ask: 'Server trên có trả tệp này không?', yes: 'Trả tệp', no: 'Từ chối', items: [
        { txt: '«GET /banh/su.html», tệp có thật trong thư mục.', yes: true, why: 'Nằm trong thư mục gốc.' },
        { txt: '«GET /../../etc/passwd»', yes: false, why: '«resolve()» tính ra đường dẫn thật, thấy nằm ngoài thư mục nên trả 403.' },
        { txt: '«GET /..%2f..%2fetc/passwd»', yes: false, why: 'Phải giải mã «%2f» **trước** rồi mới kiểm tra. Làm ngược lại là có lỗ hổng.' },
        { txt: '«GET /anh.html?v=2», có tệp «anh.html».', yes: true, why: 'Phần sau dấu hỏi được bỏ đi.' }] }] },
    { t: 'Dự án 3: mạng cho công ty hai chi nhánh', s: 'Hai chi nhánh', g: 'm', d: [`
Tiệm bánh đã lớn thành công ty, trụ sở có **100 máy**, chi nhánh có **30 máy**, và dải được cấp là «10.20.0.0/22». Bạn dựng mạng này trong Packet Tracer.

**Phải có**

- Chia subnet vừa đủ cho từng nơi (VLSM), và chừa vài subnet nhỏ cho các đường nối giữa router.
- VLAN riêng cho nhân viên và khách, mỗi VLAN có DHCP.
- Hai đường nối giữa hai nơi, chạy OSPF.
- NAT ra Internet. Khách **chỉ** ra được Internet, không vào được mạng nhân viên.

**Coi là xong khi**

- Nhân viên hai nơi ping được nhau.
- Khách ping máy nhân viên thì **không** được.
- Rút đường nối chính, vài giây sau vẫn thông.
- Có một trang sơ đồ và bảng địa chỉ đủ để người khác dựng lại.`],
      v: ['net', { title: 'Rút đường chính thì sao?', nodes: { a: [-216, 56, 'switch', 'Trụ sở'], r: [-90, -20, 'router', 'R1'], s: [96, -20, 'router', 'R2', '', 1], b: [216, 56, 'switch', 'Chi nhánh'], c: [0, -130, 'router', 'R3'], d: [0, 100, 'cloud', 'Internet'] }, links: ['a-r', 's-b', ['r-s', 'chính'], ['r-c', 'dự phòng'], 'c-s', 'r-d', 's-d'], modes: [
        { name: 'Bình thường', frames: [{ run: ['a-r', 'r-s', 's-b'], n: 'OSPF chọn đường nối chính.' }] },
        { name: 'Đứt đường chính', frames: [{ run: ['a-r', 'r-c', 'c-s', 's-b'], cut: ['r-s'], n: 'OSPF báo tin, tính lại, rồi chuyển sang đường qua R3 mà không ai phải gõ lệnh.' }] }] }] },
    { t: 'Dự án 4: hệ thống ba lớp trên cloud', s: 'Ba lớp trên cloud', g: 'm', d: [`
Bạn dựng đúng sơ đồ ở chương 33, **toàn bộ bằng Terraform**, và để trong Git.

**Phải có**

- Chỉ load balancer có địa chỉ công cộng, chạy HTTPS.
- Hai app server ở hai zone, không có địa chỉ công cộng.
- Cơ sở dữ liệu chỉ nhận kết nối từ security group của app.

**Coi là xong khi**

- Tắt một app server, trang vẫn mở được.
- Từ máy bạn gõ thẳng cổng cơ sở dữ liệu thì **timed out**.
- «terraform destroy» rồi «apply» lại ra y như cũ.

! NAT gateway và load balancer **tính tiền theo giờ** dù không ai dùng. Bạn nên đặt cảnh báo ngân sách trước khi bắt đầu, và luôn «terraform destroy» khi nghỉ tay.`, from(links('https://implement-dns.wizardzines.com/', 'Implement DNS in a weekend', 'https://www.netacad.com/cisco-packet-tracer', 'Cisco Packet Tracer', 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started', 'Terraform: bắt đầu với AWS'), rfcs(1035, 'DNS', 9112, 'HTTP/1.1'))],
      v: ['net', { title: 'Bài kiểm tra cuối', nodes: { u: [-216, 0, 'pc', 'Bạn'], l: [-70, 0, 'lb', 'Load balancer'], a: [70, -100, 'server', 'App A (zone a)'], b: [70, 100, 'server', 'App B (zone b)'], d: [210, 0, 'db', 'Dữ liệu'] }, links: ['u-l', 'l-a', 'l-b', 'a-d', 'b-d'], frames: [
        { run: ['u-l', 'l-a', 'a-d'], hot: 'l', n: 'Mở trang qua HTTPS: chạy.' },
        { run: ['u-l', 'l-b', 'b-d'], cut: ['l-a'], dim: 'a', hot: 'b', n: 'Bạn tắt App A, trang vẫn chạy nhờ App B.' },
        { p: [['u', 'cổng 5432', 'bad']], hot: 'd', n: 'Bạn gõ thẳng vào cơ sở dữ liệu thì không có đường, đúng như mong muốn.' },
        { dim: 'l a b d', cut: ['u-l'], n: 'Chạy «terraform destroy» là dọn sạch, không tốn thêm tiền.' }] }] }],
  quiz: [
    { q: 'Vì sao resolver phải kiểm tra mã câu hỏi trong gói trả lời?', a: ['Để khỏi phải hỏi lại lần thứ hai', 'Để khó bị chen câu trả lời giả', 'Để biết gói đi qua bao nhiêu chặng'], c: 1, w: 'UDP không có kết nối nên ai cũng gửi được tới cổng đó.' },
    { q: 'Vì sao phải giải mã «%2f» trước khi kiểm tra đường dẫn?', a: ['Để đường dẫn trông gọn và dễ đọc hơn', 'Để «../» giấu trong mã không lọt qua', 'Vì trình duyệt yêu cầu server làm vậy'], c: 1, w: 'Bạn luôn kiểm tra trên dạng cuối cùng sẽ dùng.' },
    { q: 'Sau một buổi làm lab trên cloud, bạn nên làm gì?', a: ['Đóng trình duyệt lại là đủ', 'Chạy «terraform destroy»', 'Không cần làm gì thêm'], c: 1, w: 'NAT gateway và load balancer vẫn tính tiền cả khi không ai dùng.' },
    { q: 'Dự án 3 đã xong, ping thông hết. Vì sao vẫn phải rút thử đường nối chính?', a: ['Để đo xem đường phụ có nhanh không', 'Để biết chắc đường dự phòng có chạy', 'Để OSPF được khởi động lại từ đầu'], c: 1, w: 'Cũng như bản sao lưu chưa khôi phục thử, một đường dự phòng chưa từng chuyển thử thì bạn chỉ có thể hy vọng là nó chạy.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Lệnh, cổng, con số và nguồn để mở lại khi cần.',
  steps: [
    { t: 'Lệnh hay dùng', s: 'Lệnh', g: 't', d: [
      grid('Muốn biết|Linux|macOS|Windows', [
        ['Địa chỉ của máy', '<code>ip addr</code>', '<code>ifconfig</code>', '<code>ipconfig /all</code>'],
        ['Bảng định tuyến', '<code>ip route</code>', '<code>netstat -rn</code>', '<code>route print</code>'],
        ['Bảng ARP', '<code>ip neigh</code>', '<code>arp -a</code>', '<code>arp -a</code>'],
        ['Cổng đang mở', '<code>ss -tulpn</code>', '<code>lsof -nP -iTCP -sTCP:LISTEN</code>', '<code>netstat -ano</code>'],
        ['Hỏi DNS', '<code>dig tên</code>', '<code>dig tên</code>', '<code>nslookup tên</code>'],
        ['Đường đi', '<code>traceroute</code>, <code>mtr</code>', '<code>traceroute</code>', '<code>tracert</code>'],
        ['Đo tốc độ giữa hai máy', '<code>iperf3 -s</code> và <code>iperf3 -c máy</code>', 'như Linux', 'như Linux'],
        ['Thử một cổng', '<code>nc -vz máy cổng</code>', '<code>nc -vz máy cổng</code>', '<code>Test-NetConnection máy -Port cổng</code>'],
        ['Xem chứng chỉ', '<code>openssl s_client -connect máy:443</code>', 'như Linux', 'dùng trình duyệt'],
        ['Bắt gói', '<code>tcpdump</code>', '<code>tcpdump</code>', 'Wireshark']])] },
    { t: 'Cổng và giao thức hay gặp', s: 'Cổng, giao thức', g: 't', d: [grid('Cổng|Giao thức|Ghi chú', [
        ['22', 'SSH', 'Điều khiển máy từ xa, chép tệp (SFTP)'],
        ['25, 587, 465', 'SMTP', 'Gửi email. 25 dùng giữa các server, 587 và 465 dùng từ máy bạn'],
        ['993, 995', 'IMAP, POP3', 'Đọc email, có TLS'],
        ['53', 'DNS', 'UDP, dùng TCP khi trả lời dài. 853 là DNS trên TLS'],
        ['67, 68', 'DHCP', 'UDP, server ở 67, khách ở 68'],
        ['80, 443', 'HTTP, HTTPS', '443 cả TCP lẫn UDP (HTTP/3)'],
        ['123', 'NTP', 'UDP. Đồng hồ sai là TLS hỏng'],
        ['161', 'SNMP', 'UDP, hỏi số liệu thiết bị'],
        ['179', 'BGP', 'TCP, giữa các router'],
        ['3389', 'RDP', 'Màn hình Windows từ xa. Đừng mở ra Internet'],
        ['3478', 'STUN, TURN', 'UDP, giúp hai máy sau NAT gọi được cho nhau'],
        ['5432, 3306, 6379', 'PostgreSQL, MySQL, Redis', 'Đừng mở ra Internet'],
        ['51820', 'WireGuard', 'UDP'],
        ['4789', 'VXLAN', 'UDP']]), `
Email còn cần ba bản ghi DNS là SPF, DKIM và DMARC để không bị coi là thư rác, bạn xem lại ở chương 29.`],
      v: ['sorter', { title: 'Có nên mở ra Internet?', ask: 'Cổng này có mở cho mọi nơi được không?', yes: 'Được', no: 'Không nên', items: [
        { txt: '**443** của web server.', yes: true, why: 'Đó là việc của nó.' },
        { txt: '**6379** của Redis.', yes: false, why: 'Cổng này bị quét và chiếm rất nhanh, nên chỉ mở cho nhóm app.' },
        { txt: '**51820** của WireGuard.', yes: true, why: 'Gói không đúng khoá thì nó im lặng, người quét không thấy gì.' },
        { txt: '**3389** của máy Windows.', yes: false, why: 'Đây là cửa vào quen thuộc của mã độc tống tiền, nên bạn cho đi qua VPN.' }] }] },
    { t: 'Con số nên nhớ', s: 'Con số', g: 't', d: [
      grid('Con số|Là gì', [
        ['1.500 byte', 'MTU của Ethernet'],
        ['1.460 byte', 'MSS của TCP trên IPv4: 1.500 − 20 − 20'],
        ['1.420 byte', 'MTU mặc định của WireGuard'],
        ['254', 'Số máy trong một /24'],
        ['65.535', 'Cổng lớn nhất'],
        ['4.094', 'Số VLAN dùng được'],
        ['100.64/10', 'Dải dùng sau CGNAT của nhà mạng'],
        ['64:ff9b::/96', 'Dải NAT64 dùng để chở địa chỉ IPv4'],
        ['10/8, 172.16/12, 192.168/16', 'Ba dải IP riêng'],
        ['127.0.0.1, ::1', 'Chính máy này'],
        ['169.254/16, fe80::/10', 'Địa chỉ link-local, chỉ dùng được trong cùng một mạng'],
        ['200.000 km/giây', 'Tốc độ tín hiệu trong cáp quang'],
        ['1, 2, 3 RTT', 'QUIC, TCP với TLS 1.3, TCP với TLS 1.2: số vòng trước khi gửi được yêu cầu']])],
      v: ['drill', { title: 'Khởi động lại phần chia subnet' }] },
    { t: 'Nguồn và học tiếp', s: 'Nguồn, học tiếp', g: 't', d: [`
**Tài liệu gốc**`, from(rfcs(791, 'IPv4', 8200, 'IPv6', 9293, 'TCP', 768, 'UDP', 9000, 'QUIC', 1034, 'DNS', 9110, 'HTTP', 9846, 'TLS 1.3', 4271, 'BGP', 2328, 'OSPF')), `
**Sách và khoá học miễn phí**

<ul><li><a href="https://gaia.cs.umass.edu/kurose_ross/">Computer Networking: A Top-Down Approach</a>: trang của sách, có video và lab Wireshark</li><li><a href="https://book.systemsapproach.org/">Computer Networks: A Systems Approach</a>: đọc trọn trên mạng</li><li><a href="https://hpbn.co/">High Performance Browser Networking</a>: vì sao web nhanh hay chậm</li><li><a href="https://beej.us/guide/bgnet/">Beej's Guide to Network Programming</a>: lập trình socket</li><li><a href="https://www.cloudflare.com/learning/">Cloudflare Learning Center</a>: giải thích ngắn từng khái niệm</li></ul>

**Chứng chỉ**, nếu công việc cần: Network+ cho người mới, CCNA cho quản trị mạng, AWS Advanced Networking cho cloud. Không có chứng chỉ bạn vẫn làm được nghề, nhưng đề cương của chúng là danh sách tốt để biết mình còn thiếu gì.

**Tự kiểm tra cuối khoá.** Bạn thử kể lại thành lời, không nhìn bài, chuyện gì xảy ra từ lúc gõ «https://tiembanh.example» tới lúc thấy trang. Nếu bạn nhắc đủ DHCP, DNS, ARP, NAT, định tuyến, TCP, TLS và HTTP theo đúng thứ tự, là bạn đã học xong.`],
      v: ['sorter', { title: 'Đúng hay sai?', ask: 'Câu này đúng không?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'Gói đi từ Hà Nội tới California giữ nguyên MAC đích suốt đường.', yes: false, why: 'MAC đổi ở **mỗi** chặng. IP đích thì giữ nguyên, trừ khi gặp NAT, proxy hoặc load balancer trên đường.' },
        { txt: 'Hai máy cùng IP 192.168.1.5 ở hai nhà khác nhau là chuyện bình thường.', yes: true, why: 'Đó là dải riêng, chỉ có nghĩa trong từng nhà.' },
        { txt: 'Băng thông gấp đôi thì trang nhỏ mở nhanh gấp đôi.', yes: false, why: 'Trang nhỏ bị giới hạn bởi số lượt đi về, tức là độ trễ.' },
        { txt: 'HTTPS giấu được bạn đang vào trang nào khỏi nhà mạng.', yes: false, why: 'Họ vẫn thấy IP đích, và thường thấy cả tên miền trong ClientHello nếu không có ECH.' }] }] }],
  quiz: []
});
