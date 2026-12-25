part('Bảo mật và mạng hiện đại',
{
  id: 'tan-cong', name: 'Các kiểu tấn công', sum: 'Hiểu kẻ xấu làm gì ở mỗi tầng để biết chặn ở đâu.',
  steps: [
    { t: 'Ba thứ cần giữ', s: 'Ba mục tiêu', g: 'k', d: [`
Mọi việc bảo mật đều nhằm giữ một trong ba thứ:

- **Bí mật**: chỉ người được phép mới đọc được.
- **Toàn vẹn**: không ai sửa được mà không bị phát hiện.
- **Sẵn sàng**: dịch vụ vẫn chạy khi cần.

Gặp một mối nguy, hãy hỏi nó đánh vào thứ nào. Câu trả lời thường chỉ luôn ra cách phòng.

! Chương này chỉ dạy để **phòng thủ**. Mọi thử nghiệm phải làm trên mạng của chính bạn, hoặc nơi đã cho phép bằng văn bản.`],
      v: ['sorter', { title: 'Đánh vào thứ nào?', ask: 'Chuyện này làm mất tính bí mật?', yes: 'Bí mật', no: 'Thứ khác', items: [
        { txt: 'Có người ngồi cùng quán cà phê đọc được trang HTTP bạn đang mở.', yes: true, why: 'Dữ liệu bị đọc trộm. Phòng bằng mã hoá.' },
        { txt: 'Trang đặt bánh bị hàng triệu yêu cầu rác làm cho sập.', yes: false, why: 'Mất **sẵn sàng**.' },
        { txt: 'Số tài khoản trong hoá đơn bị đổi dọc đường.', yes: false, why: 'Mất **toàn vẹn**. Phòng bằng mã hoá có xác thực và chữ ký.' },
        { txt: 'Cơ sở dữ liệu khách hàng bị tải lên mạng.', yes: true, why: 'Lộ dữ liệu.' }] }] },
    { t: 'Kẻ đứng giữa', s: 'Kẻ đứng giữa', g: 'v', d: [`
Ở chương 7 bạn đã thấy: ARP tin mọi câu trả lời. Kẻ xấu **trong cùng mạng** chỉ cần nói “tôi là gateway” là lưu lượng chạy qua máy nó. Biến thể khác cùng ý này: DHCP giả, và Wi-Fi giả trùng tên với Wi-Fi của tiệm.

Phòng theo từng lớp:

- **Switch**: Dynamic ARP Inspection và DHCP snooping bỏ những gói khai man.
- **Wi-Fi**: WPA3, hoặc 802.1X cho công ty.
- **Ứng dụng**: TLS. Kẻ đứng giữa vẫn nhận được gói, nhưng không đọc và không sửa được.

Vì vậy đừng bao giờ bấm “vẫn tiếp tục” khi trình duyệt cảnh báo chứng chỉ ở một mạng lạ.`],
      v: ['net', { title: 'Khách mở trang web từ Wi-Fi của tiệm', nodes: { a: [-200, -30, 'phone', 'Khách'], x: [-20, 100, 'pc', 'Kẻ xấu', '#f1c0b0'], r: [20, -70, 'router', 'Router'], w: [206, 0, 'server', 'Web server'] }, links: ['a-r', 'r-w', 'a-x', 'x-r'], modes: [
        { name: 'Bình thường', frames: [{ p: [['a>r', 'mật khẩu', 'data']], run: ['a-r', 'r-w'], hot: 'r', n: 'Khách gửi thẳng cho router.', kv: [['Khách nghĩ gateway là', 'router']] }] },
        { name: 'Giả ARP, HTTP', frames: [{ p: [['a>x', 'mật khẩu', 'bad']], run: ['a-x', 'x-r', 'r-w'], hot: 'x', n: 'Kẻ xấu nói “gateway là tôi”, đọc hết rồi chuyển tiếp. Khách không thấy gì lạ.', kv: [['Khách nghĩ gateway là', 'máy kẻ xấu', 1]] }] },
        { name: 'Giả ARP, có TLS', frames: [{ p: [['a>x', '7f a2 9c…', 'safe']], run: ['a-x', 'x-r', 'r-w'], hot: 'x', n: 'Gói vẫn đi qua kẻ xấu, nhưng chỉ là dữ liệu đã mã hoá. Muốn chen vào thì nó phải có chứng chỉ thật của trang.', kv: [['Khách nghĩ gateway là', 'máy kẻ xấu'], ['Đọc được', 'không', 1]] }] }] }] },
    { t: 'Làm quá tải', s: 'DDoS', g: 'v', d: [`
Không cần đột nhập, chỉ cần làm cho dịch vụ quá bận. Ba kiểu thường gặp:

- **SYN flood**: gửi hàng loạt SYN với địa chỉ giả rồi bỏ đó. Server giữ chỗ cho những kết nối không bao giờ hoàn tất.
- **Khuếch đại**: gửi câu hỏi nhỏ tới các server UDP công cộng, **giả địa chỉ nguồn là nạn nhân**. Câu trả lời to gấp hàng chục lần dội về nạn nhân.
- **Tầng ứng dụng**: gửi yêu cầu hợp lệ nhưng tốn sức, như tìm kiếm liên tục.

~ Gọi điện đặt bàn bằng tên giả rồi không tới. Tiệm giữ hết bàn cho khách ma, khách thật tới thì không còn chỗ.

**SYN cookies** giải kiểu đầu rất đẹp: server **không giữ chỗ**, mà nhét thông tin vào số thứ tự ban đầu. Ai trả lời đúng ACK thì mới tốn bộ nhớ. Linux bật sẵn khi hàng đợi đầy.

Lưu lượng lớn hơn đường truyền của bạn thì tự chống không nổi, phải nhờ nhà mạng hoặc CDN lọc từ xa.`],
      v: ['ladder', { title: 'SYN flood', cols: [['Kẻ xấu', 'pc'], ['Server', 'server']], modes: [
        { name: 'Không phòng', rows: [
          [0, 1, 'SYN, địa chỉ giả', 'bad', 'Server ghi vào hàng đợi và chờ.', [['Hàng đợi', '1 / 4']]],
          [0, 1, 'SYN, SYN, SYN…', 'bad', 'Thêm nữa, thêm nữa. Không cái nào hoàn tất.', [['Hàng đợi', '4 / 4', 1]]],
          [1, 1, 'hết chỗ', 'bad', 'Khách thật gõ cửa thì bị bỏ qua.', [['Hàng đợi', '4 / 4', 1]]]] },
        { name: 'SYN cookies', rows: [
          [0, 1, 'SYN, địa chỉ giả', 'bad', 'Server **không ghi gì**, chỉ tính ra một số từ địa chỉ, cổng và một bí mật.', [['Hàng đợi', '0 / 4']]],
          [1, 0, 'SYN-ACK, seq = con số đó', 'ans', 'Gửi đi rồi quên luôn. Địa chỉ giả nên không ai trả lời.', [['Hàng đợi', '0 / 4']]],
          [1, 1, 'vẫn còn chỗ', 'safe', 'Khách thật sẽ gửi ACK đúng con số, server tính lại, thấy khớp thì mới mở kết nối.', [['Hàng đợi', '0 / 4', 1]]]] }] }] },
    { t: 'Tấn công ở tầng nào, chặn ở tầng đó', s: 'Bảng tra', g: 't', d: [`
Mỗi lớp phòng thủ chỉ nhìn thấy tầng của nó. Firewall tầng 4 không biết trong gói có SQL injection, còn code của bạn thì không biết đường truyền đang bị làm đầy. Vì vậy phải hỏi: chuyện này xảy ra ở **tầng nào**?`, 
      grid('Tấn công|Tầng|Cách chặn', [
        ['Giả ARP, giả DHCP', '2', 'Dynamic ARP Inspection, DHCP snooping, TLS'],
        ['Wi-Fi trùng tên', '2', 'WPA3 hoặc 802.1X, để ý cảnh báo chứng chỉ'],
        ['Giả địa chỉ nguồn', '3', 'Nhà mạng lọc nguồn sai ở biên (BCP 38)'],
        ['Báo bừa route', '3', 'RPKI (chương 18)'],
        ['SYN flood', '4', 'SYN cookies, giới hạn tốc độ'],
        ['Trả lời DNS giả', '7', 'DNSSEC, DoH, và TLS ở cuối cùng'],
        ['SQL injection, XSS', '7', 'Sửa code. WAF chỉ là lớp đỡ thêm'],
        ['Đoán mật khẩu SSH', '7', 'Chỉ dùng khoá, tắt đăng nhập bằng mật khẩu']]), `
Không lớp nào hoàn hảo, nên xếp **nhiều lớp**. Bốn việc đáng làm nhất cho một hệ thống nhỏ: cập nhật đều, chặn mặc định, bật xác thực hai lớp, và có bản sao lưu đã **thử khôi phục**.`, from(rfcs(4987, 'SYN flood', 2827, 'BCP 38, lọc nguồn giả'), links('https://owasp.org/www-project-top-ten/', 'OWASP Top 10'))],
      v: ['sorter', { title: 'TLS có chặn được không?', ask: 'Chỉ riêng HTTPS có đủ ngăn chuyện này?', yes: 'Đủ', no: 'Không đủ', items: [
        { txt: 'Người cùng Wi-Fi đọc trộm nội dung trang.', yes: true, why: 'Dữ liệu đã mã hoá.' },
        { txt: 'Kẻ xấu chèn quảng cáo vào trang dọc đường.', yes: true, why: 'Sửa một bit là bị phát hiện.' },
        { txt: 'SQL injection vào ô tìm kiếm.', yes: false, why: 'TLS chở cả yêu cầu xấu lẫn tốt. Phải sửa code.' },
        { txt: 'DDoS 100 Gbps.', yes: false, why: 'Đường truyền đầy trước khi tới TLS.' }] }] }],
  quiz: [
    { q: 'DDoS đánh vào mục tiêu nào?', a: ['Bí mật', 'Toàn vẹn', 'Sẵn sàng'], c: 2, w: 'Không lấy gì, chỉ làm cho không dùng được.' },
    { q: 'Vì sao giả ARP chỉ làm được trong cùng mạng?', a: ['Vì ARP không đi qua router', 'Vì ARP có mã hoá', 'Vì cần quyền quản trị router'], c: 0, w: 'ARP là broadcast của tầng 2, dừng lại ở router.' },
    { q: 'SYN cookies chống SYN flood bằng cách nào?', a: ['Chặn IP lạ', 'Không giữ chỗ cho tới khi có ACK đúng', 'Tăng RAM'], c: 1, w: 'Thông tin nằm trong số thứ tự, không nằm trong bộ nhớ.' },
    { q: 'Nhật ký cho thấy 5.000 lần đoán mật khẩu SSH mỗi ngày. Cách nào dứt điểm?', a: ['Đổi SSH sang cổng 2222', 'Tắt đăng nhập bằng mật khẩu, chỉ dùng khoá', 'Đặt mật khẩu dài hơn một chút'], c: 1, w: 'Đổi cổng chỉ làm nhật ký bớt ồn, máy quét vẫn tìm ra. Không còn mật khẩu thì không còn gì để đoán.' },
    { q: 'Trang đăng nhập có HTTPS. Khách vẫn mất tài khoản vì dùng chung mật khẩu với một trang khác bị lộ. HTTPS có lỗi không?', a: ['Có, mã hoá đã bị phá', 'Không, HTTPS chỉ bảo vệ dữ liệu trên đường đi', 'Có, vì thiếu DNSSEC'], c: 1, w: 'Kẻ xấu đăng nhập bằng đúng mật khẩu, qua đúng cửa. Thứ chặn được chuyện này là xác thực hai lớp.' }]
},
{
  id: 'firewall', name: 'Firewall', sum: 'Chặn hết, rồi chỉ mở đúng thứ cần dùng.',
  steps: [
    { t: 'Chặn mặc định', s: 'Chặn mặc định', g: 'k', d: [`
**Firewall** xét từng gói theo một danh sách luật. Có hai triết lý:

- **Cho mặc định**: cho qua hết, chặn những thứ biết là xấu. Luôn sót.
- **Chặn mặc định** (default deny): chặn hết, chỉ mở thứ cần. Quên mở thì có người kêu ngay, còn quên chặn thì không ai biết cho tới lúc có chuyện.

Luôn chọn kiểu thứ hai.

Luật được xét **từ trên xuống**, dòng khớp đầu tiên quyết định. Khác với bảng định tuyến, ở đây **thứ tự rất quan trọng**.`],
      v: ['trace', { title: 'Khớp dòng đầu tiên', code: python({ solo: 1, run: 'khách vào web: cho\nkhách vào SSH: chặn\nquản trị SSH: cho' })`
from ipaddress import ip_address, ip_network

rules = [("0.0.0.0/0", 443, "cho"),
         ("10.0.9.0/24", 22, "cho"),
         ("0.0.0.0/0", None, "chặn")]

def check(src, port):
    for net, want, action in rules:
        if ip_address(src) in ip_network(net) \
                and want in (port, None):
            return action

print("khách vào web:", check("203.0.113.5", 443))
print("khách vào SSH:", check("203.0.113.5", 22))
print("quản trị SSH:", check("10.0.9.7", 22))`, frames: [
        { l: [3, 4, 5], s: { r: -1 }, n: 'Ba luật. Dòng cuối khớp mọi thứ: đó là **chặn mặc định**.' },
        { l: [13], s: { who: 'khách :443', r: 0, ok: 1 }, o: 'khách vào web: cho', n: 'Khớp ngay dòng một. Không xét tiếp.' },
        { l: [14], s: { who: 'khách :22', r: 2, ok: 0 }, o: 'khách vào SSH: chặn', n: 'Dòng một sai cổng, dòng hai sai địa chỉ, rơi xuống dòng cuối.' },
        { l: [15], s: { who: 'quản trị :22', r: 1, ok: 1 }, o: 'quản trị SSH: cho', n: 'Khớp dòng hai. Nếu dòng chặn nằm trên cùng thì cả hai luật kia vô dụng.' }] }] },
    { t: 'Nhớ hay không nhớ kết nối', s: 'Có trạng thái', g: 'c', d: [`
Server của bạn gọi ra ngoài để tải bản cập nhật. Câu trả lời **đi vào**. Chặn mọi thứ đi vào thì câu trả lời cũng bị chặn?

- **Không trạng thái** (stateless): xét từng gói riêng. Phải mở tay cho chiều về, tức là mở cả nghìn cổng tạm.
- **Có trạng thái** (stateful): **nhớ** các kết nối đang có, tự cho gói trả lời đi vào. Hầu hết firewall ngày nay thuộc loại này.

~ Người bảo vệ nhớ mặt: ai vừa từ trong ra thì được vào lại, người lạ thì phải có tên trong danh sách.

Thêm một loại nữa là **WAF**: hiểu cả nội dung HTTP, chặn được yêu cầu trông như SQL injection.`],
      v: ['ladder', { title: 'Server tải bản cập nhật', cols: [['Server', 'server'], ['Firewall', 'wall'], ['Internet', 'cloud']], modes: [
        { name: 'Có trạng thái', rows: [
          [0, 1, 'SYN ra :443', 'ask', 'Chiều ra được cho phép.', [['Đang nhớ', 'chưa có gì']]],
          [1, 2, 'SYN', 'ask', 'Cho qua, và **ghi lại** kết nối này.', [['Đang nhớ', '10.0.2.5:51000 ↔ :443', 1]]],
          [2, 1, 'SYN-ACK', 'ans', 'Gói từ ngoài vào, tới cổng 51000.', [['Đang nhớ', '10.0.2.5:51000 ↔ :443', 1]]],
          [1, 0, 'SYN-ACK', 'safe', 'Khớp với kết nối đã nhớ: cho vào, không cần luật riêng.', [['Đang nhớ', '10.0.2.5:51000 ↔ :443']]]] },
        { name: 'Không trạng thái', rows: [
          [0, 1, 'SYN ra :443', 'ask', 'Chiều ra được cho phép.', [['Đang nhớ', 'không nhớ gì']]],
          [1, 2, 'SYN', 'ask', 'Cho qua rồi quên luôn.', [['Đang nhớ', 'không nhớ gì']]],
          [2, 1, 'SYN-ACK', 'ans', 'Gói từ ngoài vào, tới cổng 51000.', [['Đang nhớ', 'không nhớ gì']]],
          [1, 1, 'bỏ gói', 'bad', 'Không luật nào mở cổng 51000 chiều vào. Muốn chạy phải mở cả dải cổng tạm.', [['Đang nhớ', 'không nhớ gì', 1]]]] }] }] },
    { t: 'Lab: firewall bằng nftables', s: 'Lab: nftables', g: 'm', d: [`
Bộ luật mẫu cho một server web. Đọc từ trên xuống, đủ mọi ý vừa học:`,
      nft({ title: 'rules.nft', run: '' })`
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    iif "lo" accept
    ct state established,related accept
    ct state invalid drop
    ip protocol icmp accept
    meta l4proto ipv6-icmp accept
    tcp dport { 22, 80, 443 } accept
  }
}`, `
«policy drop» là chặn mặc định. «ct state established» là phần có trạng thái. Giữ ICMP để dò MTU và IPv6 còn chạy (chương 12, 15).

Lab này mở hai cổng trên một “server”, rồi nạp một bản rút gọn của bộ luật và thử từ bên ngoài:`,
      bash({ title: 'Thử từ bên ngoài', solo: 1, run: 'cổng 80: mở\ncổng 8080: hết giờ\ncổng 81: hết giờ' })`
sudo ip netns add srv
sudo ip link add f0 type veth peer name f1 netns srv
sudo ip addr add 10.40.0.1/24 dev f0
sudo ip link set f0 up
sudo ip -n srv addr add 10.40.0.2/24 dev f1
sudo ip -n srv link set f1 up
sudo ip netns exec srv python3 -m http.server 80 -b 0.0.0.0 \
  > /dev/null 2>&1 & a=$!
sudo ip netns exec srv python3 -m http.server 8080 -b 0.0.0.0 \
  > /dev/null 2>&1 & b=$!
sudo ip netns exec srv nft -f - << 'EOF'
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    tcp dport 80 accept
  }
}
EOF
sleep 1
for port in 80 8080 81; do
  timeout 2 nc -z 10.40.0.2 $port
  case $? in 0) r="mở";; 124) r="hết giờ";; *) r="từ chối";; esac
  echo "cổng $port: $r"
done
sudo kill $a $b
sudo ip netns del srv`, `
Cổng 8080 **có** chương trình đang nghe mà vẫn “hết giờ”, giống hệt cổng 81 chẳng có gì. «drop» im lặng nên người ngoài không phân biệt được. Dùng «reject» thay cho «drop» thì họ nhận “từ chối” ngay.

! Khi sửa firewall của máy ở xa, luôn hẹn giờ tự gỡ luật sau vài phút. Gõ sai một dòng là tự khoá mình ở ngoài.`] },
    { t: 'Chia vùng: DMZ', s: 'Chia vùng', g: 'k', d: [`
Server web phải mở cho cả thế giới, nên dễ bị chiếm nhất. Đặt nó chung mạng với cơ sở dữ liệu thì mất một là mất cả.

Cách chia kinh điển có ba vùng: **Internet**, **DMZ** (nơi đặt thứ công khai) và **nội bộ**. Luật giữa các vùng:

- Internet vào DMZ: chỉ cổng 443.
- DMZ vào nội bộ: chỉ đúng một cổng, tới đúng một máy.
- Internet vào nội bộ: không bao giờ.

~ Khách vào được quầy bán. Muốn vào bếp phải qua một cửa nhỏ, và chỉ nhân viên mới có chìa.`, from(links('https://wiki.nftables.org/wiki-nftables/index.php/Simple_ruleset_for_a_server', 'nftables: bộ luật mẫu cho server', 'https://csrc.nist.gov/pubs/sp/800/41/r1/final', 'NIST SP 800-41'))],
      v: ['net', { title: 'Ba vùng', size: [92, 72], walls: [[-206, -96, 128, 112, '', C.stone], [0, 0, 140, 120, '', C.amber], [206, 96, 128, 112, '', C.sage]], nodes: { i: [-206, -96, 'cloud', 'Internet'], w: [0, 0, 'server', 'DMZ: web'], d: [206, 96, 'db', 'Nội bộ: db'] }, links: ['i-w', 'w-d'], frames: [
        { p: [['i>w', 'cổng 443', 'eth']], run: ['i-w'], hot: 'w', n: 'Khách vào web qua 443: được.' },
        { p: [['i>w', 'cổng 22', 'bad']], cut: ['i-w'], n: 'Gõ cổng SSH từ Internet: bị bỏ.' },
        { p: [['w>d', 'cổng 5432', 'eth']], run: ['w-d'], hot: 'd', n: 'Web gọi cơ sở dữ liệu, đúng cổng 5432: được.' },
        { p: [['w>d', 'cổng 22', 'bad']], cut: ['w-d'], tag: { w: ['đã bị chiếm', 'bad'] }, n: 'Giả sử web bị chiếm. Kẻ xấu vẫn **không** vào được máy dữ liệu bằng đường khác, bạn có thời gian phát hiện.' }] }] }],
  quiz: [
    { q: 'Luật nào nên nằm cuối danh sách?', a: ['Cho tất cả', 'Chặn tất cả', 'Cho SSH'], c: 1, w: 'Đó là chặn mặc định.' },
    { q: 'Firewall có trạng thái giúp gì?', a: ['Tự cho gói trả lời đi vào', 'Mã hoá dữ liệu', 'Tăng tốc mạng'], c: 0, w: 'Nó nhớ kết nối nào do bên trong mở.' },
    { q: 'Cổng bị drop trông thế nào từ bên ngoài?', a: ['Refused ngay', 'Chờ mãi tới hết giờ', 'Trả về 403'], c: 1, w: 'Không có lời nào về cả.' },
    { q: 'Vì sao đặt web server trong DMZ?', a: ['Cho nhanh', 'Để khi nó bị chiếm, phần nội bộ vẫn an toàn', 'Vì HTTPS bắt buộc'], c: 1, w: 'Khoanh thiệt hại lại một chỗ.' },
    { q: 'Bạn thêm luật “cho cổng 8080” vào cuối danh sách, nạp lại, mà bên ngoài vẫn chờ tới hết giờ. Vì sao?', a: ['Luật cần một lúc mới có hiệu lực', 'Nó nằm sau dòng “chặn tất cả” nên không bao giờ được xét tới', 'Cổng 8080 bị cấm'], c: 1, w: 'Dòng khớp đầu tiên quyết định. Luật cho phép phải đứng **trước** dòng chặn tất cả.' }]
},
{
  id: 'vpn', name: 'VPN và Zero Trust', sum: 'Đường hầm mã hoá qua mạng công cộng, và vì sao vào được mạng nội bộ chưa phải là đủ.',
  steps: [
    { t: 'Gói nằm trong gói', s: 'Đường hầm', g: 'c', d: [`
Tiệm mở chi nhánh hai. Máy ở hai nơi muốn nói chuyện như chung một mạng, nhưng ở giữa là Internet.

**VPN** lấy nguyên gói tin nội bộ, **mã hoá**, rồi bỏ vào trong một gói khác có địa chỉ công cộng. Đầu bên kia mở ra và thả gói gốc vào mạng của mình. Internet chỉ thấy lớp ngoài.

~ Bỏ lá thư nội bộ vào phong bì dán kín, gửi bưu điện từ tiệm này sang tiệm kia. Bưu tá chỉ đọc được địa chỉ hai tiệm.

Lớp bọc tốn chỗ, nên MTU trong đường hầm nhỏ hơn. WireGuard mặc định dùng **1.420** byte thay vì 1.500.`],
      v: ['net', { title: 'Từ chi nhánh 1 sang chi nhánh 2', nodes: { a: [-220, 60, 'pc', '10.1.0.5'], r: [-96, -14, 'key', 'VPN 1'], s: [96, -14, 'key', 'VPN 2'], b: [220, 60, 'db', '10.2.0.9'], i: [0, -118, 'cloud', 'Internet'] }, links: ['a-r', 'r-i', 'i-s', 's-b'], frames: [
        { p: [['a>r', 'gói nội bộ', 'data']], hot: 'a', run: ['a-r'], n: 'Máy ở chi nhánh 1 gửi gói bình thường, địa chỉ nội bộ.', kv: [['Nguồn', '10.1.0.5'], ['Đích', '10.2.0.9'], ['Nội dung', 'đọc được']] },
        { p: [['r', 'mã hoá rồi bọc', 'safe']], hot: 'r', n: 'Cổng VPN mã hoá cả gói và bọc thêm một lớp IP mới.', kv: [['Nguồn', '203.0.113.1', 1], ['Đích', '198.51.100.1', 1], ['Nội dung', 'đã mã hoá', 1]] },
        { p: [['i', 'UDP, đã mã hoá', 'safe']], hot: 'i', run: ['r-i', 'i-s'], n: 'Trên Internet, nó chỉ là gói UDP giữa hai địa chỉ công cộng.', kv: [['Nguồn', '203.0.113.1'], ['Đích', '198.51.100.1'], ['Nội dung', 'đã mã hoá']] },
        { p: [['s>b', 'gói nội bộ', 'data']], hot: 's b', run: ['s-b'], n: 'Đầu kia mở lớp bọc, kiểm tra, rồi thả gói gốc vào mạng.', kv: [['Nguồn', '10.1.0.5'], ['Đích', '10.2.0.9'], ['Nội dung', 'đọc được']] }] }] },
    { t: 'Chọn loại nào', s: 'Các loại VPN', g: 't', d: [`
Mọi loại VPN đều làm đúng việc ở bước trước: mã hoá rồi bọc. Chúng khác nhau ở chỗ cấu hình dài hay ngắn, và có **đi lọt** những mạng khó tính không.`, 
      grid('Loại|Đặc điểm|Hợp với', [
        ['IPsec', 'Chuẩn lâu đời, thiết bị nào cũng có, cấu hình dài', 'Nối hai văn phòng'],
        ['WireGuard', 'Ngắn gọn, nhanh, chạy trên UDP', 'Máy cá nhân, server'],
        ['OpenVPN và VPN trên TLS', 'Đi được qua cổng 443', 'Mạng chặn nhiều cổng']]), `
Hai kiểu dẫn đường khi đang nối VPN:

- **Full tunnel**: mọi thứ đi qua VPN. Công ty kiểm soát được hết, nhưng xem video cũng vòng qua công ty.
- **Split tunnel**: chỉ dải nội bộ đi qua VPN, còn lại ra thẳng.

Đó chẳng qua là bảng định tuyến (chương 16): full tunnel thêm dòng «0.0.0.0/0», split tunnel chỉ thêm «10.0.0.0/8».

! VPN thương mại không làm bạn vô hình. Bạn chỉ chuyển sự tin tưởng từ nhà mạng sang công ty VPN.`],
      v: ['lpm', { title: 'Split tunnel: gói nào vào đường hầm?', rows: [['10.0.0.0/8', 'wg0', 'Đường hầm VPN'], ['192.168.1.0/24', 'wlan0', 'Mạng Wi-Fi'], ['0.0.0.0/0', '192.168.1.1', 'Ra thẳng Internet']], tests: ['10.2.0.9', '192.168.1.20', '8.8.8.8'] }] },
    { t: 'Lab: WireGuard giữa hai máy', s: 'Lab: WireGuard', g: 'm', d: [`
WireGuard bỏ hết phần thương lượng: mỗi máy có một cặp khoá, và một danh sách “khoá này được dùng những IP nào”. Danh sách đó là **AllowedIPs**, vừa là bảng định tuyến vừa là firewall.

Cấu hình của tiệm chính:`,
      bash({ title: '/etc/wireguard/wg0.conf', log: 1 })`
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <khoá riêng của máy này>

[Peer]
PublicKey = <khoá công khai của chi nhánh>
AllowedIPs = 10.8.0.2/32`, `
Chi nhánh làm ngược lại, thêm dòng «Endpoint = <IP tiệm chính>:51820», rồi cả hai chạy «sudo wg-quick up wg0». Lab dưới đây dựng cả hai đầu trên một máy và bắt gói ở giữa để kiểm chứng:`,
      bash({ title: 'Lab WireGuard', solo: 1, real: 'cần WireGuard trong nhân Linux', run: 'ping qua VPN: tới\nở giữa chỉ thấy: UDP, length' })`
cd "$(mktemp -d)"; umask 077
for x in a b; do
  wg genkey > $x.key; wg pubkey < $x.key > $x.pub
  sudo ip netns add $x
done
sudo ip link add e0 netns a type veth peer name e0 netns b
sudo ip -n a addr add 192.0.2.1/24 dev e0
sudo ip -n b addr add 192.0.2.2/24 dev e0
for x in a b; do
  sudo ip -n $x link set e0 up
  sudo ip -n $x link add wg0 type wireguard
done
sudo ip netns exec a wg set wg0 listen-port 51820 \
  private-key a.key peer "$(cat b.pub)" \
  allowed-ips 10.8.0.2/32
sudo ip netns exec b wg set wg0 private-key b.key \
  peer "$(cat a.pub)" allowed-ips 10.8.0.0/24 \
  endpoint 192.0.2.1:51820
sudo ip -n a addr add 10.8.0.1/24 dev wg0
sudo ip -n b addr add 10.8.0.2/24 dev wg0
for x in a b; do sudo ip -n $x link set wg0 up; done

sudo timeout 4 ip netns exec a tcpdump -nli e0 udp \
  > cap.txt 2> /dev/null &
sleep 1
sudo ip netns exec b ping -c 2 -W 2 10.8.0.1 > /dev/null \
  && echo "ping qua VPN: tới"
wait
echo "ở giữa chỉ thấy:" \
  "$(grep -o 'UDP, length' cap.txt | sort -u)"
for x in a b; do sudo ip netns del $x; done`] },
    { t: 'Zero Trust: đừng tin vì ở trong nhà', s: 'Zero Trust', g: 'k', d: [`
VPN kiểu cũ có một lỗ hổng trong cách nghĩ: vào được mạng nội bộ là **được tin**. Một máy nhân viên nhiễm mã độc là kẻ xấu đi khắp nơi.

**Zero Trust** bỏ giả định đó. Mỗi lần truy cập **mỗi** ứng dụng đều hỏi lại:

- Bạn là ai? (đăng nhập, xác thực hai lớp)
- Máy này có đáng tin không? (đã cập nhật, đã mã hoá ổ đĩa)
- Bạn có quyền với đúng thứ này không?

Giữa các service với nhau thì dùng **mTLS**: hai bên cùng đưa chứng chỉ, bên nào cũng biết chắc bên kia là ai.

Trong thực tế hai cách sống chung: VPN để tới được, Zero Trust để quyết định được làm gì.`, from(links('https://www.wireguard.com/quickstart/', 'WireGuard: Quick Start', 'https://csrc.nist.gov/pubs/sp/800/207/final', 'NIST SP 800-207: Zero Trust'), rfcs(4301, 'IPsec'))],
      v: ['tabs', { title: 'Máy của Lan nhiễm mã độc', tabs: [
        { name: 'Tin mạng nội bộ', s: { k: 0 }, n: 'Qua được cửa VPN là chạm tới mọi thứ. Một máy hỏng, cả công ty hỏng.' },
        { name: 'Zero Trust', s: { k: 1 }, n: 'Mỗi ứng dụng hỏi lại từ đầu. Máy của Lan không đạt yêu cầu nên bị từ chối ở mọi cửa.' }] }] }],
  quiz: [
    { q: 'Người đứng giữa Internet thấy gì của một gói VPN?', a: ['Địa chỉ nội bộ', 'Chỉ địa chỉ công cộng của hai đầu và dữ liệu đã mã hoá', 'Mọi thứ'], c: 1, w: 'Gói gốc nằm trọn bên trong.' },
    { q: 'Split tunnel khác full tunnel ở đâu?', a: ['Ở mật khẩu', 'Ở những dòng thêm vào bảng định tuyến', 'Ở loại cáp'], c: 1, w: 'Chỉ dải nội bộ được dẫn vào đường hầm.' },
    { q: 'Bật VPN thì trang lớn bị treo. Nghi gì?', a: ['MTU', 'DHCP', 'VLAN'], c: 0, w: 'Lớp bọc làm gói to quá cỡ.' },
    { q: 'Ý chính của Zero Trust?', a: ['Không dùng mạng', 'Ở trong mạng nội bộ không có nghĩa là được tin', 'Không ai được đăng nhập'], c: 1, w: 'Mỗi lần truy cập đều phải kiểm tra.' },
    { q: 'Ở nhà Lan, mạng Wi-Fi là 192.168.1.0/24. Văn phòng cũng vậy. Nối VPN xong, Lan không in được ra máy in 192.168.1.50 ở văn phòng. Vì sao?', a: ['VPN chặn máy in', 'Máy của Lan cho rằng địa chỉ đó nằm ngay trong nhà nên không gửi vào đường hầm', 'Máy in không hỗ trợ mã hoá'], c: 1, w: 'Hai mạng trùng dải thì bảng định tuyến không phân biệt được. Vì vậy công ty nên tránh các dải hay gặp ở nhà như 192.168.0.0/24 và 192.168.1.0/24.' }]
},
{
  id: 'cloud', name: 'Mạng trong cloud', sum: 'VPC là những thứ bạn đã học, làm bằng phần mềm.',
  steps: [
    { t: 'Một VPC ba lớp', s: 'VPC ba lớp', g: 'c', d: [`
Thuê máy trên cloud thì bạn được một mạng riêng gọi là **VPC**. Bên trong là subnet, bảng định tuyến, firewall: toàn bộ kiến thức từ chương 10 tới giờ.

Cách xếp phổ biến nhất cho một ứng dụng web là **ba lớp**:

- **Public**: chỉ có load balancer và NAT gateway.
- **Private, ứng dụng**: các app server, không có địa chỉ công cộng.
- **Private, dữ liệu**: cơ sở dữ liệu, chỉ app server gọi được.

Mỗi lớp nên có ở ít nhất hai **Availability Zone** (khu nhà máy khác nhau), để một khu mất điện thì khu kia vẫn chạy.`],
      v: ['net', { title: 'Đường đi trong VPC 10.0.0.0/16', size: [70, 52], walls: [[-84, -64, 100, 260, 'Public', C.amber], [36, 6, 100, 260, 'App', C.lav], [156, 76, 100, 260, 'Data', C.sage]], nodes: { i: [-236, -130, 'cloud', 'Internet'], l: [-26, -98, 'lb', 'LB'], n: [-142, -30, 'router', 'NAT'], a: [94, -28, 'server', 'App A'], b: [-22, 40, 'server', 'App B'], d: [156, 76, 'db', 'Dữ liệu'] }, links: ['i-l', 'i-n', 'l-a', 'l-b', 'n-b', 'a-d', 'b-d'], modes: [
        { name: 'Khách vào', frames: [
          { p: [['i>l', 'HTTPS', 'eth']], run: ['i-l'], hot: 'l', n: 'Khách chỉ chạm được vào load balancer, máy duy nhất có địa chỉ công cộng.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] },
          { p: [['l>a', 'HTTP', 'eth']], run: ['l-a'], hot: 'a', n: 'Load balancer chọn một app server.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24', 1], ['Data', '10.0.3.0/24']] },
          { p: [['a>d', 'SQL', 'ans']], run: ['a-d'], hot: 'd', n: 'App A hỏi cơ sở dữ liệu. Internet không có đường nào tới đây.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24', 1]] }] },
        { name: 'App ra ngoài', frames: [
          { p: [['b>n', 'tải bản vá', 'ask']], run: ['n-b'], hot: 'n', n: 'App B cần tải thư viện. Nó đi qua NAT gateway.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] },
          { p: [['n>i', 'từ IP của NAT', 'ask']], run: ['i-n', 'n-b'], hot: 'i', n: 'Ra được, nhưng chiều ngược lại thì không ai tự vào được. Đúng như router nhà bạn.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] }] },
        { name: 'Kẻ xấu thử', frames: [{ p: [['i', 'tới 10.0.3.7', 'bad']], dim: '', hot: 'd', n: 'Địa chỉ riêng không đi được trên Internet, subnet dữ liệu không có đường ra vào. Muốn tới đây phải chiếm được app server trước.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24', 1]] }] }] }] },
    { t: 'Dịch từ cloud sang những gì đã học', s: 'Bảng dịch', g: 't', d: [`
Tên mới làm người ta tưởng phải học lại từ đầu. Thật ra mỗi thứ là một món cũ, chỉ khác là làm bằng phần mềm và đổi được trong vài giây.

Tên gọi theo AWS. Google Cloud và Azure có thứ tương đương.`,
      grid('Trong cloud|Bạn đã biết là|Nhớ điều này', [
        ['VPC', 'Mạng riêng của công ty', 'Chọn dải IP không trùng với nơi sẽ nối tới sau này'],
        ['Route table', 'Bảng định tuyến', 'Subnet là public <b>khi</b> có dòng 0.0.0.0/0 tới internet gateway'],
        ['Internet gateway', 'Cửa ra Internet', 'Máy còn cần thêm địa chỉ công cộng'],
        ['NAT gateway', 'NAT ở router nhà', 'Tính tiền theo giờ và theo dữ liệu'],
        ['Security group', 'Firewall có trạng thái', 'Gắn vào từng máy, chỉ có luật cho phép'],
        ['Network ACL', 'Firewall không trạng thái', 'Gắn vào subnet, phải mở cả chiều về']]), `
Không có công tắc nào tên là “public”. Subnet là public hay private **chỉ do bảng định tuyến** của nó.

Từ cuối 2025, AWS có thêm NAT gateway kiểu **regional**: tự trải khắp các zone và không cần đặt trong public subnet. Kiểu cũ (zonal) vẫn phải nằm ở public subnet như trong hình.`],
      v: ['sorter', { title: 'Public hay private?', ask: 'Subnet có bảng định tuyến này là loại nào?', yes: 'Public', no: 'Private', items: [
        { txt: '«10.0.0.0/16 → local», «0.0.0.0/0 → igw-1a2b»', yes: true, why: 'Có đường ra internet gateway.' },
        { txt: '«10.0.0.0/16 → local», «0.0.0.0/0 → nat-9f8e»', yes: false, why: 'Ra được qua NAT, nhưng không ai vào được.' },
        { txt: '«10.0.0.0/16 → local»', yes: false, why: 'Chỉ nói chuyện được trong VPC. Hợp cho cơ sở dữ liệu.' }] }] },
    { t: 'Security group trỏ vào nhau', s: 'Security group', g: 'm', d: [`
App server tự thêm bớt theo tải, IP thay đổi liên tục. Viết luật theo IP thì không kịp.

Security group cho phép ghi **nguồn là một security group khác**: “cơ sở dữ liệu nhận cổng 5432 từ bất kỳ máy nào mang nhãn **app**”. Thêm máy mới vào nhóm là có quyền ngay.

~ Luật ghi “ai mặc đồng phục bếp thì được vào bếp”, thay vì ghi tên từng người. Tuyển thêm người thì phát đồng phục, khỏi sửa luật.

- **lb**: nhận 443 từ mọi nơi.
- **app**: nhận 8080 từ nhóm **lb**.
- **db**: nhận 5432 từ nhóm **app**.

! Lỗi đau nhất và hay gặp nhất: mở cơ sở dữ liệu hoặc SSH cho «0.0.0.0/0» “tạm thời cho tiện”. Máy quét trên Internet tìm ra trong vài phút.`],
      v: ['net', { title: 'Ba nhóm trỏ vào nhau', nodes: { i: [-222, -96, 'cloud', 'Internet'], l: [-74, -32, 'lb', 'nhóm lb'], a: [74, 32, 'server', 'nhóm app'], d: [222, 96, 'db', 'nhóm db'] }, links: [['i-l', '443'], ['l-a', '8080'], ['a-d', '5432']], frames: [
        { run: ['i-l'], hot: 'l', p: [['i', '443', 'eth']], n: 'Mọi nơi vào được **lb** ở cổng 443.' },
        { run: ['l-a'], hot: 'a', p: [['l', '8080', 'eth']], n: 'Chỉ máy trong nhóm **lb** vào được **app**.' },
        { run: ['a-d'], hot: 'd', p: [['a', '5432', 'eth']], n: 'Chỉ máy trong nhóm **app** vào được **db**.' },
        { cut: ['a-d'], hot: 'l', p: [['l', '5432', 'bad']], n: 'Load balancer gọi thẳng cơ sở dữ liệu? Không có luật nào cho, nên bị bỏ.' }] }] },
    { t: 'Nối nhiều mạng lại', s: 'Nối các VPC', g: 'k', d: [`
Tới lúc nào đó bạn có nhiều VPC. Ba cách nối:

- **Peering**: nối thẳng từng cặp. Rẻ, đơn giản, nhưng **không bắc cầu**: A nối B, B nối C thì A vẫn không tới được C.
- **Transit gateway**: một router ở giữa, mọi VPC cắm vào. Hợp khi có nhiều hơn vài VPC.
- **VPN hoặc đường riêng** (như Direct Connect): nối cloud với văn phòng.

Điều kiện chung: các dải IP **không được trùng nhau**. Ai cũng dùng «10.0.0.0/16» mặc định rồi vài năm sau không nối được. Hãy lập một bảng phân dải ngay từ VPC đầu tiên.`,
      python({ title: 'Kiểm tra trước khi nối', solo: 1, run: 'web và dữ liệu: ổn\nweb và văn phòng: TRÙNG' })`
from ipaddress import ip_network as net

web = net("10.0.0.0/16")
others = {"dữ liệu": net("10.1.0.0/16"),
          "văn phòng": net("10.0.128.0/17")}

for name, other in others.items():
    bad = web.overlaps(other)
    print(f"web và {name}:", "TRÙNG" if bad else "ổn")`, from(links('https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html', 'AWS: Amazon VPC', 'https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html', 'AWS: regional NAT gateway', 'https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html', 'AWS: VPC peering'))],
      v: ['tabs', { title: 'A nói chuyện với C được không?', tabs: [
        { name: 'Peering A–B, B–C', s: { k: 0 }, n: 'Không. Peering không bắc cầu, B không chuyển tiếp hộ.' },
        { name: 'Thêm peering A–C', s: { k: 1 }, n: 'Được. Nhưng 10 VPC thì cần tới 45 đường nối.' },
        { name: 'Transit gateway', s: { k: 2 }, n: 'Được. Mỗi VPC chỉ cần một đường nối tới giữa.' }] }] }],
  quiz: [
    { q: 'Điều gì làm một subnet thành public?', a: ['Tên của nó', 'Dòng 0.0.0.0/0 trỏ tới internet gateway', 'Security group'], c: 1, w: 'Chỉ bảng định tuyến quyết định.' },
    { q: 'Security group và network ACL khác nhau chỗ nào?', a: ['Security group nhớ kết nối, ACL thì không', 'Không khác', 'ACL gắn vào từng máy'], c: 0, w: 'Với ACL phải tự mở chiều trả lời.' },
    { q: 'VPC A peer với B, B peer với C. A tới C?', a: ['Được', 'Không', 'Chỉ chiều đi'], c: 1, w: 'Peering không bắc cầu.' },
    { q: 'Máy ở private subnet cần tải bản vá. Dùng gì?', a: ['Gán IP công cộng', 'NAT gateway', 'Mở security group cho mọi nơi'], c: 1, w: 'Ra được mà không cho ai vào.' },
    { q: 'Máy nằm trong subnet có đường ra internet gateway, security group đã mở 443, chương trình đang nghe. Từ Internet vẫn không tới được. Còn thiếu gì?', a: ['Một NAT gateway', 'Địa chỉ công cộng cho máy đó', 'Thêm một route table'], c: 1, w: 'Internet gateway chỉ là cửa. Máy chỉ có địa chỉ riêng thì bên ngoài không có gì để gọi tới.' }]
},
{
  id: 'load-balancer', name: 'Load balancer và CDN', sum: 'Nhiều server đứng sau một địa chỉ, và nội dung đứng gần người dùng.',
  steps: [
    { t: 'Chia khách cho nhiều server', s: 'Chia tải', g: 'c', d: [`
Một server không đủ, hoặc bạn muốn nó hỏng mà trang vẫn chạy. **Load balancer** (LB) nhận mọi khách và chia cho các server phía sau.

Nó cũng **hỏi thăm** từng server vài giây một lần, gọi là **health check**. Server nào không trả lời thì bị rút khỏi danh sách, khoẻ lại thì được đưa vào.

~ Người đứng ở cửa tiệm nhìn quầy nào rảnh thì mời khách sang. Quầy nào nghỉ thì thôi, không mời tới nữa.

Các cách chia: **lần lượt** (round robin), **ít việc nhất** (least connections), hoặc theo **băm** địa chỉ để một khách luôn gặp một server.

! Server phải **không giữ trạng thái** riêng. Giỏ hàng nằm trong bộ nhớ của server A thì sang B là mất. Để nó ở cơ sở dữ liệu hoặc Redis.`],
      v: ['net', { title: 'Một server chết giữa chừng', nodes: { u: [-216, 0, 'phone', 'Khách'], l: [-66, 0, 'lb', 'Load balancer'], a: [84, -116, 'server', 'App A'], b: [214, 0, 'server', 'App B'], c: [84, 116, 'server', 'App C'] }, links: ['u-l', 'l-a', 'l-b', 'l-c'], frames: [
        { p: [['l>a', 'khách 1', 'eth']], run: ['u-l', 'l-a'], hot: 'a', tag: { a: ['khoẻ', 'fin'], b: ['khoẻ', 'fin'], c: ['khoẻ', 'fin'] }, n: 'Lần lượt: khách 1 vào A.' },
        { p: [['l>b', 'khách 2', 'eth']], run: ['u-l', 'l-b'], hot: 'b', tag: { a: ['khoẻ', 'fin'], b: ['khoẻ', 'fin'], c: ['khoẻ', 'fin'] }, n: 'Khách 2 vào B.' },
        { p: [['l>b', 'còn đó không?', 'ask']], hot: 'l', tag: { a: ['khoẻ', 'fin'], b: ['không trả lời', 'bad'], c: ['khoẻ', 'fin'] }, n: 'B sập. Health check hỏi vài lần không thấy trả lời.' },
        { p: [['l>c', 'khách 3', 'eth']], run: ['u-l', 'l-c'], cut: ['l-b'], dim: 'b', hot: 'c', tag: { a: ['khoẻ', 'fin'], b: ['đã rút ra', 'bad'], c: ['khoẻ', 'fin'] }, n: 'LB bỏ B khỏi danh sách. Khách 3 vào C, không hay biết gì.' }] }] },
    { t: 'Tầng 4 hay tầng 7', s: 'Tầng 4, tầng 7', g: 'k', d: [`
Hai loại khác nhau ở chỗ **mở gói ra tới đâu**. Mở ít thì nhanh và chở được mọi thứ. Mở nhiều thì chia khéo hơn, nhưng phải hiểu HTTP và phải giải mã TLS.`, 
      grid('|Tầng 4|Tầng 7', [
        ['Nhìn thấy', 'IP và cổng', 'Đường dẫn, header, cookie'],
        ['Làm được', 'Chuyển kết nối rất nhanh, giao thức nào cũng được', 'Chia theo URL, kết thúc TLS, thử lại, gắn WAF'],
        ['Ví dụ', 'AWS NLB, IPVS', 'AWS ALB, nginx, Envoy, Caddy']]), `
LB tầng 7 thật ra là một **reverse proxy**: nó nói chuyện HTTP với khách, rồi mở một kết nối **khác** tới server. Vì thế:

- Server thấy địa chỉ của LB, không phải của khách. Địa chỉ thật nằm trong header «X-Forwarded-For». Header này khách cũng tự gửi được, nên chỉ tin phần do LB của bạn thêm vào.
- Lỗi **502** và **504** là do LB tạo ra khi server phía sau hỏng hoặc chậm.`],
      v: ['sorter', { title: 'Cần tầng nào?', ask: 'Yêu cầu này cần LB tầng 7?', yes: 'Tầng 7', no: 'Tầng 4 là đủ', items: [
        { txt: '«/api» sang nhóm server này, «/anh» sang nhóm kia.', yes: true, why: 'Phải đọc được đường dẫn.' },
        { txt: 'Chia kết nối PostgreSQL cho hai bản chỉ đọc.', yes: false, why: 'Không phải HTTP, chỉ cần IP và cổng.' },
        { txt: 'Một chứng chỉ TLS cho mười server.', yes: true, why: 'LB kết thúc TLS rồi gọi vào trong.' },
        { txt: 'Hàng triệu gói UDP mỗi giây cho máy chủ game.', yes: false, why: 'Cần nhanh, không cần hiểu nội dung.' }] }] },
    { t: 'Load balancer tí hon', s: 'Tự viết LB', g: 'm', d: [`
Toàn bộ ý tưởng nằm trong một vòng lặp: lấy server kế tiếp, gọi thử, hỏng thì sang server sau. «open_shop» là hàm phụ mở một server nhỏ trên máy bạn, có trong bản sao chép.`,
      python({ title: 'Lần lượt, bỏ qua server chết', run: 'A B A B' })`
from itertools import cycle

def app(name):
    def handle(conn):
        with conn:
            conn.sendall(name.encode())
    return open_shop(handle)

dead = ("127.0.0.1", 9)          # không ai nghe ở đây
servers = [app("A"), dead, app("B")]
turn = cycle(servers)

def ask():
    for _ in servers:
        try:
            with socket.create_connection(next(turn)) as s:
                return s.recv(99).decode()
        except OSError:
            continue             # thử server kế tiếp
    return "503"

print(*[ask() for _ in range(4)])`, `
LB thật không để khách phải là người phát hiện server chết: health check chạy riêng ở phía sau.`] },
    { t: 'CDN: chép sẵn tới gần khách', s: 'CDN', g: 'c', d: [`
Ánh sáng không chạy nhanh hơn được (chương 4), nên cách duy nhất để giảm độ trễ là **đứng gần hơn**. **CDN** có server ở hàng trăm thành phố, giữ bản sao nội dung của bạn.

- **Hit**: có sẵn bản sao, trả ngay.
- **Miss**: chưa có, hỏi server gốc rồi giữ lại theo «Cache-Control».

CDN còn lo luôn TLS ở gần khách, HTTP/3, và hứng DDoS thay bạn.

Mẹo quan trọng nhất: đặt **tên tệp theo nội dung**, như «app.3f9a1c.js», rồi cho cache một năm. Đổi nội dung thì tên đổi, không bao giờ phải xoá cache.

! Đừng để CDN cache trang có thông tin riêng. Trang cá nhân phải có «Cache-Control: private, no-store».`],
      v: ['net', { title: 'Khách ở Hà Nội, server gốc ở California', nodes: { u: [-210, 60, 'phone', 'Khách 1'], v: [-150, -90, 'phone', 'Khách 2'], c: [10, 10, 'server', 'CDN Hà Nội', '#fbe3d3'], o: [210, -50, 'server', 'Server gốc'] }, links: ['u-c', 'v-c', 'c-o'], frames: [
        { p: [['u>c', 'logo.png?', 'ask']], hot: 'c', run: ['u-c'], n: 'Khách 1 hỏi CDN ở ngay trong thành phố.', kv: [['Mất', '5 ms'], ['CDN giữ', 'chưa có gì']] },
        { p: [['c>o', 'logo.png?', 'ask']], hot: 'o', run: ['c-o'], n: '**Miss**: CDN phải sang California lấy.', kv: [['Mất', '205 ms', 1], ['CDN giữ', 'chưa có gì']] },
        { p: [['u', 'logo.png', 'ans']], hot: 'c', run: ['u-c'], n: 'Trả cho khách 1 và giữ lại một bản.', kv: [['Mất', '205 ms'], ['CDN giữ', 'logo.png', 1]] },
        { p: [['v', 'logo.png', 'safe']], hot: 'c v', run: ['v-c'], n: '**Hit**: khách 2 nhận ngay. Server gốc không hề biết có khách này.', kv: [['Mất', '5 ms', 1], ['CDN giữ', 'logo.png']] }] }] },
    { t: 'Anycast: một địa chỉ, nhiều nơi', s: 'Anycast', g: 'c', d: [`
«1.1.1.1» có ở hàng trăm thành phố, mà vẫn chỉ là **một** địa chỉ IP. Làm sao được?

Nhiều nơi cùng **báo một prefix** qua BGP. Mỗi mạng tự chọn đường “gần” nhất theo BGP, nên khách ở đâu tới nơi gần đó. Kỹ thuật này gọi là **anycast**. DNS root, CDN và các dịch vụ chống DDoS đều dùng.

Một nơi hỏng thì ngừng báo prefix, BGP tự dẫn khách sang nơi kế tiếp.

“Gần” ở đây là gần **theo đường BGP**, không phải theo cây số. Thỉnh thoảng khách ở Hà Nội lại được dẫn sang Singapore vì hợp đồng giữa các nhà mạng.`, from(rfcs(4786, 'BCP 126, anycast', 9111, 'cache của HTTP'), links('https://www.cloudflare.com/learning/cdn/glossary/anycast-network/', 'Cloudflare: anycast', 'https://nginx.org/en/docs/http/load_balancing.html', 'nginx: load balancing'))],
      v: ['net', { title: 'Cùng hỏi 1.1.1.1', nodes: { a: [-210, -70, 'phone', 'Hà Nội'], b: [-210, 84, 'phone', 'Paris'], h: [150, -110, 'db', '1.1.1.1 Hà Nội'], s: [206, 0, 'db', '1.1.1.1 Singapore'], p: [150, 110, 'db', '1.1.1.1 Paris'], m: [-20, 0, 'cloud', 'BGP'] }, links: ['a-m', 'b-m', 'm-h', 'm-s', 'm-p'], modes: [
        { name: 'Mọi nơi khoẻ', frames: [{ run: ['a-m', 'm-h', 'b-m', 'm-p'], hot: 'h p', n: 'Mỗi người tới nơi gần mình. Hai người dùng cùng một địa chỉ mà gặp hai máy khác nhau.' }] },
        { name: 'Hà Nội hỏng', frames: [{ run: ['a-m', 'm-s', 'b-m', 'm-p'], cut: ['m-h'], dim: 'h', hot: 's p', n: 'Hà Nội ngừng báo prefix. BGP dẫn khách sang Singapore, không ai phải đổi gì.' }] }] }] }],
  quiz: [
    { q: 'Health check để làm gì?', a: ['Đo tốc độ mạng', 'Tự rút server hỏng khỏi danh sách', 'Kiểm tra virus'], c: 1, w: 'Khách không bị đưa vào server đã chết.' },
    { q: 'Muốn chia theo đường dẫn /api và /anh cần LB loại nào?', a: ['Tầng 4', 'Tầng 7'], c: 1, w: 'Phải đọc được HTTP.' },
    { q: 'Vì sao CDN làm trang nhanh hơn?', a: ['Vì có RTT ngắn hơn tới khách', 'Vì nén ảnh', 'Vì bỏ TLS'], c: 0, w: 'Bản sao ở gần nên mỗi lượt đi về ngắn lại.' },
    { q: 'Anycast hoạt động nhờ giao thức nào?', a: ['DHCP', 'BGP', 'ARP'], c: 1, w: 'Nhiều nơi cùng báo một prefix.' },
    { q: 'Server chặn IP nào gọi quá 100 lượt mỗi phút. Đặt load balancer tầng 7 ở trước xong thì mọi khách đều bị chặn. Vì sao?', a: ['Load balancer gửi trùng yêu cầu', 'Server thấy mọi khách chung một IP, là IP của load balancer', 'Health check gọi quá nhiều'], c: 1, w: 'Địa chỉ thật nằm trong «X-Forwarded-For». Đọc phần do load balancer của bạn thêm vào, đừng tin phần khách tự gửi.' }]
},
{
  id: 'container', name: 'Mạng container', sum: 'Tự dựng mạng của Docker bằng vài lệnh Linux, rồi nhìn sang Kubernetes.',
  steps: [
    { t: 'Container có mạng riêng nhờ đâu', s: 'Namespace', g: 'c', d: [`
Suốt khoá này bạn đã dùng «ip netns» để làm ra những “máy” trong lab. Đó chính là thứ Docker dùng. Mạng của container gồm bốn món đều đã học:

- **Network namespace**: card mạng, bảng định tuyến, firewall riêng.
- **veth**: sợi dây ảo, một đầu trong container, một đầu ngoài.
- **bridge**: switch ảo nối các đầu dây lại (chương 6).
- **NAT**: để ra Internet, và để mở cổng cho bên ngoài (chương 14).

Khi gõ «docker run -p 8080:80», Docker chỉ thêm một luật **đổi địa chỉ đích**: ai tới cổng 8080 của máy thì chuyển vào cổng 80 của container.

! Container không phải máy ảo. Nó là chương trình bình thường của máy chủ, chỉ được cho nhìn thấy một bộ mạng, một bộ tệp riêng. Vì vậy «localhost» trong container là **chính container đó**, không phải máy chủ.`],
      v: ['net', { title: 'Một máy chủ, hai container', size: [92, 72], walls: [[56, 8, 330, 260, 'Máy chủ', C.stone]], nodes: { i: [-236, -84, 'cloud', 'Internet'], h: [-84, -20, 'router', 'NAT'], b: [54, 40, 'switch', 'bridge'], a: [150, -56, 'server', 'web'], d: [200, 66, 'db', 'data'] }, links: ['i-h', 'h-b', 'b-a', 'b-d'], frames: [
        { p: [['a>b', 'tới data', 'eth']], run: ['b-a', 'b-d'], hot: 'd', n: '**Container với container**: qua bridge, không ra khỏi máy.', kv: [['Nguồn', '172.17.0.2'], ['Đích', '172.17.0.3']] },
        { p: [['h>i', 'từ IP máy chủ', 'ask']], run: ['i-h', 'h-b', 'b-a'], hot: 'h', n: '**Ra Internet**: NAT thay địa chỉ nguồn bằng IP của máy chủ.', kv: [['Nguồn', '172.17.0.2 → 203.0.113.10', 1], ['Đích', '198.51.100.7']] },
        { p: [['i>h', 'tới :8080', 'ans']], run: ['i-h', 'h-b', 'b-a'], hot: 'a', n: '**Từ ngoài vào**: luật «-p 8080:80» đổi **đích** thành container web.', kv: [['Nguồn', '198.51.100.9'], ['Đích', '203.0.113.10:8080 → 172.17.0.2:80', 1]] }] }] },
    { t: 'Lab: tự làm “docker run -p”', s: 'Lab: docker tự chế', g: 'm', d: [`
Không cần cài Docker. Lab này tạo bridge, hai “container”, rồi mở cổng 8080 bằng một luật NAT:`,
      bash({ title: 'Container tự chế', solo: 1, run: 'data gọi web: Chào từ web\nmở cổng 8080: Chào từ web' })`
sudo ip link add shop0 type bridge
sudo ip addr add 172.30.0.1/24 dev shop0
sudo ip link set shop0 up
for x in web:2 data:3; do
  n=${'$'}{x%:*}; i=${'$'}{x#*:}
  sudo ip netns add $n
  sudo ip link add v-$n type veth peer name eth0 netns $n
  sudo ip link set v-$n master shop0 up
  sudo ip -n $n addr add 172.30.0.$i/24 dev eth0
  sudo ip -n $n link set eth0 up
  sudo ip -n $n route add default via 172.30.0.1
done
cd "$(mktemp -d)"; echo "Chào từ web" > index.html
sudo ip netns exec web python3 -m http.server 80 -b 0.0.0.0 \
  > /dev/null 2>&1 & web=$!
sleep 1

echo "data gọi web:" \
  "$(sudo ip netns exec data curl -s --noproxy '*' 172.30.0.2)"

# giống docker run -p 8080:80
sudo sysctl -qw net.ipv4.ip_forward=1
sudo nft -f - << 'EOF'
table ip shopnat {
  chain pre {
    type nat hook output priority -100;
    tcp dport 8080 dnat to 172.30.0.2:80
  }
  chain post {
    type nat hook postrouting priority 100;
    ip saddr 172.30.0.0/24 oifname != "shop0" masquerade
  }
}
EOF
echo "mở cổng 8080:" \
  "$(curl -s --noproxy '*' 172.30.0.1:8080)"

sudo kill $web; sudo nft delete table ip shopnat
sudo ip netns del web; sudo ip netns del data
sudo ip link del shop0`, `
Vì gọi thử ngay trên máy chủ nên luật nằm ở «output». Docker thật đặt thêm một luật y như vậy ở «prerouting» cho khách từ ngoài tới.`] },
    { t: 'Kubernetes: nhiều máy, một mạng phẳng', s: 'Kubernetes', g: 'k', d: [`
Kubernetes chạy container trên nhiều máy. Nó đặt ra một luật đơn giản: **mỗi Pod có một IP riêng, và mọi Pod gọi được nhau không qua NAT**, dù nằm ở máy nào.

- **CNI**: plugin biến luật trên thành thật, như Cilium hay Calico.
- **Service**: Pod sinh ra chết đi, IP đổi liên tục. Service là một địa chỉ **ổn định** đứng trước cả nhóm Pod, kèm một tên trong DNS nội bộ.
- **Gateway API** (và Ingress đời trước): đưa HTTP từ ngoài vào đúng Service.
- **NetworkPolicy**: firewall giữa các Pod.

! Mặc định **mọi Pod nói chuyện được với nhau**. Phải tự thêm NetworkPolicy, và CNI phải có hỗ trợ thì nó mới có tác dụng.

Ingress vẫn dùng được nhưng không phát triển thêm. Riêng bộ **ingress-nginx** của cộng đồng đã ngừng bảo trì từ tháng 3/2026. Dự án mới nên dùng Gateway API.`],
      v: ['net', { title: 'Từ ngoài vào một Pod', size: [88, 68], nodes: { i: [-232, -70, 'cloud', 'Internet'], g: [-112, 0, 'lb', 'Gateway'], s: [16, 0, 'shop', 'Service'], a: [96, -116, 'server', '10.4.1.7'], b: [226, 0, 'server', '10.4.2.3'], c: [96, 116, 'server', '10.4.2.9'] }, links: ['i-g', 'g-s', 's-a', 's-b', 's-c'], frames: [
        { p: [['i>g', 'tiembanh.example', 'eth']], run: ['i-g'], hot: 'g', n: 'Gateway nhận HTTPS, xem tên miền và đường dẫn.' },
        { p: [['g>s', 'web:80', 'eth']], run: ['g-s'], hot: 's', n: 'Chuyển tới Service «web». Địa chỉ này không đổi dù Pod thay liên tục.' },
        { p: [['s>b', '10.4.2.3', 'eth']], run: ['s-b'], hot: 'b', n: 'Service chọn một Pod còn sống.' },
        { cut: ['s-b'], dim: 'b', run: ['s-a', 's-c'], hot: 'a c', n: 'Pod đó bị thay. Danh sách phía sau Service tự cập nhật, bên gọi không biết gì.' }] }] },
    { t: 'VXLAN: mạng ảo trên mạng thật', s: 'VXLAN', g: 'c', d: [`
Pod ở máy 1 gọi Pod ở máy 2. Router ở giữa không hề biết dải IP của Pod. Một cách giải là **bọc**: lấy cả frame của Pod, bỏ vào một gói UDP giữa hai máy thật. Đó là **VXLAN**, dùng cổng UDP 4789.

Bạn đã gặp ý này ở VPN. Khác ở chỗ VXLAN **không mã hoá**, chỉ để đi nhờ.

Lớp bọc tốn khoảng **50 byte**, nên MTU bên trong phải là 1.450. Quên chỉnh là lại gặp cảnh “trang nhỏ được, trang lớn treo” của chương 12.

Ô VNI dài 24 bit, cho khoảng 16 triệu mạng ảo, trong khi VLAN chỉ có 4.094.`, from(rfcs(7348, 'VXLAN'), links('https://kubernetes.io/docs/concepts/services-networking/', 'Kubernetes: mạng', 'https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/', 'Kubernetes: ngừng ingress-nginx', 'https://docs.docker.com/engine/network/', 'Docker: mạng'))],
      v: ['fields', { title: 'Frame của Pod nằm trong gói UDP', wide: 100, h: 60, rows: [
        ['Ethernet', 28, 'máy 1 → máy 2', 'Lớp ngoài: MAC của hai máy thật.', 'plain', '14 byte'],
        ['IP', 36, '10.0.0.1 → 10.0.0.2', 'Lớp ngoài: IP của hai máy thật. Router ở giữa chỉ nhìn ô này.', 'plain', '20 byte'],
        ['UDP', 18, 'cổng 4789', 'Đi nhờ trên UDP.', 'plain', '8 byte'],
        ['VXLAN', 18, 'VNI 42', 'Số của mạng ảo. Cùng số thì cùng mạng.', 'ask', '8 byte'],
        ['Ethernet', 28, 'Pod A → Pod B', 'Lớp trong: frame gốc của Pod, giữ nguyên.', 'eth', '14 byte', 'Ethernet của Pod'],
        ['IP', 36, '10.4.1.7 → 10.4.2.3', 'Lớp trong: IP của hai Pod.', 'ip', '20 byte', 'IP của Pod'],
        ['Dữ liệu', 36, 'HTTP', 'Thứ ứng dụng thật sự gửi.', 'data', 'tối đa 1.430 byte']] }] }],
  quiz: [
    { q: 'Thứ gì cho container một card mạng và bảng định tuyến riêng?', a: ['Máy ảo', 'Network namespace', 'VLAN'], c: 1, w: 'Chính là «ip netns» trong các lab.' },
    { q: '«docker run -p 8080:80» thực chất là gì?', a: ['Mở thêm một card mạng', 'Một luật NAT đổi địa chỉ đích', 'Một VPN'], c: 1, w: 'Ai tới 8080 thì chuyển vào cổng 80 của container.' },
    { q: 'Vì sao cần Service trong Kubernetes?', a: ['Vì IP của Pod hay đổi', 'Vì Pod không có IP', 'Để mã hoá'], c: 0, w: 'Service cho một địa chỉ và một tên ổn định.' },
    { q: 'Mặc định trong Kubernetes, Pod nào gọi được Pod nào?', a: ['Chỉ cùng máy', 'Mọi Pod gọi được nhau', 'Không ai gọi được ai'], c: 1, w: 'Muốn chặn phải viết NetworkPolicy.' },
    { q: 'App trong container gọi «localhost:5432», còn PostgreSQL chạy ở container bên cạnh. Kết quả là «Connection refused». Vì sao?', a: ['PostgreSQL chưa mở cổng ra ngoài máy chủ', '«localhost» là chính container của app, ở đó không có PostgreSQL', 'Hai container không bao giờ gọi được nhau'], c: 1, w: 'Mỗi container có loopback riêng. Phải gọi bằng tên hoặc IP của container kia, đi qua bridge.' }]
},
{
  id: 'giam-sat', name: 'Tự động hoá và giám sát', sum: 'Mạng viết bằng code, và biết hỏng trước khi khách gọi điện.',
  steps: [
    { t: 'SDN: tách bộ não khỏi tay chân', s: 'SDN', g: 'k', d: [`
Thiết bị mạng nào cũng làm hai việc:

- **Control plane**: quyết định gói nên đi đâu (OSPF, BGP, bảng định tuyến).
- **Data plane**: chuyển gói thật nhanh theo quyết định đó.

Kiểu cũ, mỗi thiết bị tự có cả hai, và bạn đăng nhập từng cái để cấu hình. **SDN** gom phần quyết định về một nơi, là phần mềm có API. Bấm một nút “tạo VPC” trên cloud chính là đang gọi API đó.

~ Hãng xe đời cũ: tài xế nào tự chọn đường nấy. Đời mới có tổng đài điều phối, tài xế chỉ lái. Đổi tuyến thì báo một chỗ.`],
      v: ['net', { title: 'Đổi luật cho ba switch', nodes: { c: [0, -120, 'pc', 'Bộ điều khiển', '#fbe3d3'], a: [-190, 56, 'switch', 'Switch 1'], b: [0, 96, 'switch', 'Switch 2'], d: [190, 56, 'switch', 'Switch 3'] }, links: ['c-a', 'c-b', 'c-d', 'a-b', 'b-d'], modes: [
        { name: 'Kiểu cũ', frames: [{ cut: ['c-a', 'c-b', 'c-d'], dim: 'c', tag: { a: ['gõ tay', 'amber'], b: ['gõ tay', 'amber'], d: ['quên!', 'bad'] }, n: 'Đăng nhập từng máy, gõ cùng một thứ ba lần. Quên một máy là mạng chạy lệch.' }] },
        { name: 'SDN', frames: [{ run: ['c-a', 'c-b', 'c-d'], hot: 'c', p: [['c>a', 'luật mới', 'ask'], ['c>b', 'luật mới', 'ask'], ['c>d', 'luật mới', 'ask']], n: 'Khai báo một lần ở bộ điều khiển. Các switch chỉ còn việc chuyển gói.' }] }] }] },
    { t: 'Hạ tầng viết bằng code', s: 'Hạ tầng dạng code', g: 'k', d: [`
Bấm chuột trên trang quản trị thì nhanh, nhưng sáu tháng sau không ai nhớ đã bấm gì. **Hạ tầng dạng code** ghi mọi thứ vào tệp, để trong Git: có lịch sử, có người duyệt, dựng lại được.

Công cụ như **Terraform** hay **OpenTofu** làm việc kiểu **khai báo**: bạn mô tả **trạng thái muốn có**, nó tự so với thực tế và chỉ làm phần khác nhau. **Ansible** hay dùng để cấu hình thiết bị và máy chủ.`,
      bash({ title: 'main.tf: chỉ app được gọi cơ sở dữ liệu', log: 1 })`
resource "aws_vpc_security_group_ingress_rule" "db" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.app.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}`, `
Luôn đọc kỹ «terraform plan» trước khi «apply», nhất là những dòng có chữ **destroy** và **replace**.`],
      v: ['tabs', { title: 'plan rồi mới apply', tabs: [
        { name: 'Muốn có', s: { k: 0 }, n: 'Tệp trong Git nói: ba subnet, cổng 443 mở.' },
        { name: 'Đang có', s: { k: 1 }, n: 'Ngoài thực tế: hai subnet, và ai đó đã mở tay cổng 22.' },
        { name: 'plan', s: { k: 2 }, n: 'Khác nhau hai chỗ: **thêm** một subnet, **gỡ** cổng 22. Đọc, gật đầu, rồi mới «apply».' }] }] },
    { t: 'Đo gì', s: 'Đo gì', g: 't', d: [`
Đợi khách gọi điện mới biết hỏng thì đã muộn. Nhưng đo hết mọi thứ rồi không ai xem cũng vô ích. Vài con số này đủ trả lời hai câu: người dùng **có khổ không**, và khổ **vì đâu**.`, 
      grid('Con số|Cho biết', [
        ['Độ trễ p50, p95, p99', 'Người dùng điển hình và người dùng kém may mắn'],
        ['Tỉ lệ lỗi', 'Bao nhiêu phần trăm yêu cầu hỏng'],
        ['Mất gói, TCP gửi lại', 'Đường truyền có vấn đề'],
        ['Mức dùng đường truyền', 'Sắp nghẽn chưa. Nên lo từ khoảng 70%'],
        ['Ngày hết hạn chứng chỉ', 'Sự cố ngớ ngẩn nhất và dễ tránh nhất']]), `
**Đừng nhìn số trung bình.** Nó che mất những người khổ nhất. **p95** là mức mà 95% yêu cầu nhanh hơn. Trong ví dụ này trung bình trông tạm ổn, mà cứ mười người có một người chờ hai giây:`,
      python({ title: 'Trung bình nói dối', solo: 1, run: 'trung bình 245 ms\np50 50 ms\np95 2000 ms' })`
from statistics import mean, quantiles

ms = [50] * 90 + [2000] * 10
cuts = quantiles(ms, n=100)

print(f"trung bình {mean(ms):.0f} ms")
print(f"p50 {cuts[49]:.0f} ms")
print(f"p95 {cuts[94]:.0f} ms")`],
      v: ['tabs', { title: '100 yêu cầu', tabs: [
        { name: 'Từng yêu cầu', s: { k: 0 }, n: '90 yêu cầu mất 50 ms, 10 yêu cầu mất 2 giây.' },
        { name: 'Trung bình', s: { k: 1 }, n: '**245 ms**. Không một ai thật sự gặp con số này.' },
        { name: 'p50', s: { k: 2 }, n: '**50 ms**: người ở giữa hàng thấy nhanh.' },
        { name: 'p95', s: { k: 3 }, n: '**2.000 ms**: số này mới cho thấy có chuyện.' }] }] },
    { t: 'Lấy số từ đâu, và khi nào thì báo', s: 'Nguồn số và cảnh báo', g: 'k', d: [`
- **SNMP**: hỏi thiết bị vài phút một lần. Cũ nhưng thiết bị nào cũng có.
- **Streaming telemetry**: thiết bị tự đẩy số ra liên tục, mịn hơn.
- **NetFlow, IPFIX, VPC Flow Logs**: ai nói chuyện với ai, bao nhiêu byte. Không có nội dung.
- **Kiểm tra từ ngoài**: một máy ở nơi khác cứ mỗi phút mở trang của bạn như khách thật. Rẻ và đáng làm nhất.

Cảnh báo tốt có ba điều kiện: **người dùng đang bị ảnh hưởng**, **cần người xử lý ngay**, và **có hướng dẫn phải làm gì**. Báo quá nhiều thì sau một tuần không ai đọc nữa.`, from(rfcs(7426, 'SDN', 7011, 'IPFIX'), links('https://sre.google/sre-book/monitoring-distributed-systems/', 'Google SRE: giám sát', 'https://developer.hashicorp.com/terraform/intro', 'Terraform'))],
      v: ['sorter', { title: 'Có nên gọi người dậy lúc 3 giờ sáng?', ask: 'Cảnh báo này đáng gọi ngay?', yes: 'Gọi ngay', no: 'Để sáng mai', items: [
        { txt: '20% khách đặt bánh gặp lỗi trong 5 phút qua.', yes: true, why: 'Khách đang bị ảnh hưởng và cần xử lý ngay.' },
        { txt: 'CPU một app server lên 85%.', yes: false, why: 'Khách chưa thấy gì. Ghi lại để xem ban ngày.' },
        { txt: 'Chứng chỉ còn 12 ngày.', yes: false, why: 'Cần làm, nhưng không phải lúc 3 giờ sáng.' },
        { txt: 'Trang không mở được từ mọi điểm kiểm tra bên ngoài.', yes: true, why: 'Không ai vào được cả.' }] }] }],
  quiz: [
    { q: 'Control plane làm gì?', a: ['Chuyển gói thật nhanh', 'Quyết định gói nên đi đâu', 'Cấp điện'], c: 1, w: 'Chuyển gói là việc của data plane.' },
    { q: 'p95 là 2 giây nghĩa là gì?', a: ['Trung bình 2 giây', '95% yêu cầu nhanh hơn 2 giây, 5% chậm hơn', '95 yêu cầu bị lỗi'], c: 1, w: 'Nó cho thấy phần đuôi mà trung bình che mất.' },
    { q: 'Trước khi «terraform apply» phải làm gì?', a: ['Khởi động lại máy', 'Đọc kỹ plan, nhất là dòng destroy', 'Xoá Git'], c: 1, w: 'Plan cho biết chính xác sẽ đổi gì.' },
    { q: 'Mỗi lần mở trang app gọi 50 API, API nào cũng có p99 là 2 giây. Cứ mười lần mở trang thì khoảng mấy lần dính ít nhất một API chậm hơn 2 giây?', a: ['Gần như không lần nào', 'Khoảng 4 lần', 'Cả mười lần'], c: 1, w: 'Khả năng cả 50 đều nhanh là 0,99 mũ 50, chừng 60%. Còn lại 40% là có một cái chậm. Càng gọi nhiều, phần “1%” càng thành chuyện thường.' },
    { q: 'Đêm qua có người mở tay cổng 22 trên trang quản trị cloud. Hạ tầng quản lý bằng Terraform. Sáng nay chạy «plan» thì thấy gì?', a: ['Không thấy gì', 'Đề nghị gỡ cổng 22, vì thực tế khác với tệp trong Git', 'Terraform tự thêm cổng 22 vào tệp'], c: 1, w: 'Tệp trong Git là chuẩn. Muốn giữ thay đổi thì phải ghi vào tệp, có người duyệt.' }]
});
