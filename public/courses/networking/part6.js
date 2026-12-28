part('Bảo mật và mạng hiện đại',
{
  id: 'tan-cong', name: 'Các kiểu tấn công', sum: 'Hiểu kẻ xấu làm gì ở mỗi tầng để biết phải chặn ở đâu.',
  steps: [
    { t: 'Ba mục tiêu của bảo mật', s: 'Ba mục tiêu', g: 'k', d: [`
Mọi việc bảo mật đều nhằm giữ một trong ba tính chất sau:

- **Bí mật**: chỉ người được phép mới đọc được.
- **Toàn vẹn**: không ai sửa được mà không bị phát hiện.
- **Sẵn sàng**: dịch vụ vẫn chạy khi cần.

Khi gặp một mối nguy, bạn hãy xem nó đánh vào tính chất nào, vì điều đó thường gợi luôn ra cách phòng.

! Chương này chỉ dạy để **phòng thủ**. Mọi thử nghiệm phải làm trên mạng của chính bạn, hoặc ở nơi đã cho phép bằng văn bản.`],
      v: ['sorter', { title: 'Đánh vào mục tiêu nào?', ask: 'Chuyện này có làm mất tính bí mật không?', yes: 'Bí mật', no: 'Mục tiêu khác', items: [
        { txt: 'Có người ngồi cùng quán cà phê đọc được trang HTTP bạn đang mở.', yes: true, why: 'Dữ liệu bị đọc trộm, và cách phòng là mã hoá.' },
        { txt: 'Trang đặt bánh bị hàng triệu yêu cầu rác làm cho sập.', yes: false, why: 'Mất **sẵn sàng**.' },
        { txt: 'Số tài khoản trong hoá đơn bị đổi dọc đường.', yes: false, why: 'Đây là mất **toàn vẹn**, và cách phòng là mã hoá có xác thực cùng với chữ ký.' },
        { txt: 'Cơ sở dữ liệu khách hàng bị tải lên mạng.', yes: true, why: 'Lộ dữ liệu.' }] }] },
    { t: 'Kẻ xấu chen vào giữa hai máy', s: 'Kẻ đứng giữa', g: 'v', d: [`
Ở chương 7 bạn đã thấy ARP tin mọi câu trả lời. Kẻ xấu **trong cùng mạng** chỉ cần nói “tôi là gateway” là lưu lượng chạy qua máy nó. Kiểu tấn công này gọi là **man-in-the-middle** (MITM). DHCP giả, hay Wi-Fi giả trùng tên với Wi-Fi của tiệm cũng là biến thể của cùng một ý.

Cách phòng là xếp nhiều lớp:

- **Switch** có Dynamic ARP Inspection và DHCP snooping để bỏ những gói khai man.
- **Wi-Fi** thì dùng WPA3. Công ty nên dùng **802.1X**, tức là mỗi nhân viên đăng nhập bằng tài khoản của mình thay vì chung một mật khẩu. Mạng cho khách nên bật thêm **client isolation**, để các máy khách không gửi được gói cho nhau.
- **Ứng dụng** thì dùng TLS. Kẻ đứng giữa vẫn nhận được gói, nhưng không đọc và cũng không sửa được.

TLS còn một kẽ hở ở lượt gọi đầu tiên. Nếu trình duyệt gọi «http://» trước rồi mới được dẫn sang «https://», kẻ đứng giữa chỉ việc giữ bạn lại ở bản HTTP. Trang web bịt kẽ hở này bằng header **HSTS**, dặn trình duyệt từ nay chỉ được gọi tên miền này bằng HTTPS.

! Đừng bao giờ bấm “vẫn tiếp tục” khi trình duyệt cảnh báo chứng chỉ ở một mạng lạ.`],
      v: ['net', { title: 'Khách mở trang web từ Wi-Fi của tiệm', nodes: { a: [-200, -30, 'phone', 'Khách'], x: [-20, 100, 'pc', 'Kẻ xấu', '#f1c0b0'], r: [20, -70, 'router', 'Router'], w: [206, 0, 'server', 'Web server'] }, links: ['a-r', 'r-w', 'a-x', 'x-r'], modes: [
        { name: 'Bình thường', frames: [{ p: [['a>r', 'mật khẩu', 'data']], run: ['a-r', 'r-w'], hot: 'r', n: 'Khách gửi thẳng cho router.', kv: [['Khách nghĩ gateway là', 'router']] }] },
        { name: 'Giả ARP, HTTP', frames: [{ p: [['a>x', 'mật khẩu', 'bad']], run: ['a-x', 'x-r', 'r-w'], hot: 'x', n: 'Kẻ xấu nói “gateway là tôi”, đọc hết rồi chuyển tiếp, nên khách không thấy gì lạ.', kv: [['Khách nghĩ gateway là', 'máy kẻ xấu', 1]] }] },
        { name: 'Giả ARP, có TLS', frames: [{ p: [['a>x', '7f a2 9c…', 'safe']], run: ['a-x', 'x-r', 'r-w'], hot: 'x', n: 'Gói vẫn đi qua kẻ xấu nhưng chỉ là dữ liệu đã mã hoá. Muốn chen vào thì nó phải có chứng chỉ thật của trang.', kv: [['Khách nghĩ gateway là', 'máy kẻ xấu'], ['Đọc được', 'không', 1]] }] }] }] },
    { t: 'Tấn công làm dịch vụ quá tải', s: 'DDoS', g: 'v', d: [`
Kẻ xấu không cần đột nhập, chỉ cần làm cho dịch vụ quá bận. Có ba kiểu thường gặp:

- **SYN flood**: gửi hàng loạt SYN với địa chỉ giả rồi bỏ đó, để server giữ chỗ cho những kết nối không bao giờ hoàn tất.
- **Khuếch đại**: gửi câu hỏi nhỏ tới các server UDP công cộng và **giả địa chỉ nguồn là nạn nhân**. Câu trả lời to gấp hàng chục lần sẽ dội về nạn nhân.
- **Tầng ứng dụng**: gửi những yêu cầu hợp lệ nhưng tốn sức xử lý, như tìm kiếm liên tục.

~ Giống như có người gọi điện đặt bàn bằng tên giả rồi không tới. Tiệm giữ hết bàn cho khách ma, còn khách thật tới thì không có chỗ.

**SYN cookies** giải quyết kiểu đầu tiên rất đẹp. Server **không giữ chỗ** mà nhét thông tin vào số thứ tự ban đầu, và chỉ tốn bộ nhớ cho ai trả lời đúng ACK. Linux bật sẵn tính năng này, dùng tới khi hàng đợi đầy.

Còn khi lưu lượng đã lớn hơn đường truyền của bạn thì tự chống không nổi, phải nhờ nhà mạng hoặc CDN lọc từ xa.`],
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
Mỗi lớp phòng thủ chỉ nhìn thấy tầng của nó. Firewall tầng 4 không biết trong gói có SQL injection, còn code của bạn thì không biết đường truyền đang bị làm đầy. Vì vậy trước khi chọn cách chặn, bạn phải biết chuyện xảy ra ở **tầng nào**.`, grid('Tấn công|Tầng|Cách chặn', [
        ['Giả ARP, giả DHCP', '2', 'Dynamic ARP Inspection, DHCP snooping, TLS'],
        ['Gửi hàng nghìn MAC giả để làm đầy bảng của switch', '2', 'Port security, giới hạn số MAC ở mỗi cổng'],
        ['Wi-Fi trùng tên', '2', 'WPA3 hoặc 802.1X, để ý cảnh báo chứng chỉ'],
        ['Giả địa chỉ nguồn', '3', 'Nhà mạng lọc nguồn sai ở biên (BCP 38)'],
        ['Báo bừa route', '3', 'RPKI (chương 18)'],
        ['SYN flood', '4', 'SYN cookies, giới hạn tốc độ'],
        ['Trả lời DNS giả', '7', 'DNSSEC, DoH. TLS là lớp chặn cuối cùng'],
        ['Nhét câu lệnh vào ô nhập (SQL injection), nhét JavaScript vào trang (XSS)', '7', 'Sửa code. WAF (chương 31) chỉ là lớp đỡ thêm'],
        ['Đoán mật khẩu SSH', '7', 'Chỉ dùng khoá, tắt đăng nhập bằng mật khẩu']]), `
Không lớp nào hoàn hảo nên phải xếp **nhiều lớp**. Với một hệ thống nhỏ, bốn việc đáng làm nhất là cập nhật đều, chặn mặc định, bật xác thực hai lớp, và có bản sao lưu mà bạn đã **thử khôi phục**.`, from(rfcs(4987, 'SYN flood', 2827, 'BCP 38, lọc nguồn giả'), links('https://owasp.org/www-project-top-ten/', 'OWASP Top 10'))],
      v: ['sorter', { title: 'TLS có chặn được không?', ask: 'Chỉ riêng HTTPS có đủ để ngăn chuyện này không?', yes: 'Đủ', no: 'Không đủ', items: [
        { txt: 'Người cùng Wi-Fi đọc trộm nội dung trang.', yes: true, why: 'Dữ liệu đã mã hoá.' },
        { txt: 'Kẻ xấu chèn quảng cáo vào trang dọc đường.', yes: true, why: 'Chỉ cần sửa một bit là bị phát hiện.' },
        { txt: 'SQL injection vào ô tìm kiếm.', yes: false, why: 'TLS chở cả yêu cầu xấu lẫn yêu cầu tốt, nên bạn phải sửa code.' },
        { txt: 'DDoS 100 Gbps.', yes: false, why: 'Đường truyền đã đầy trước khi tới lượt TLS.' }] }] }],
  quiz: [
    { q: 'DDoS đánh vào mục tiêu nào?', a: ['Bí mật', 'Toàn vẹn', 'Sẵn sàng'], c: 2, w: 'Kiểu này không lấy đi gì, chỉ làm cho dịch vụ không dùng được.' },
    { q: 'Vì sao giả ARP chỉ làm được trong cùng mạng?', a: ['Vì ARP không đi qua router', 'Vì ARP có mã hoá', 'Vì cần quyền quản trị router'], c: 0, w: 'ARP là broadcast của tầng 2 nên dừng lại ở router.' },
    { q: 'SYN cookies chống SYN flood bằng cách nào?', a: ['Chặn những địa chỉ IP gửi quá nhiều SYN', 'Không giữ chỗ cho tới khi có ACK đúng', 'Tăng bộ nhớ để giữ được nhiều chỗ hơn'], c: 1, w: 'Thông tin nằm trong số thứ tự chứ không nằm trong bộ nhớ của server.' },
    { q: 'Nhật ký cho thấy 5.000 lần đoán mật khẩu SSH mỗi ngày. Cách nào dứt điểm?', a: ['Chuyển SSH từ cổng 22 sang cổng 2222', 'Tắt mật khẩu, chỉ cho dùng khoá', 'Đặt một mật khẩu dài và khó đoán hơn'], c: 1, w: 'Đổi cổng chỉ làm nhật ký bớt ồn, máy quét vẫn tìm ra. Khi không còn mật khẩu thì không còn gì để đoán.' },
    { q: 'Trang đăng nhập có HTTPS. Khách vẫn mất tài khoản vì dùng chung mật khẩu với một trang khác bị lộ. Đây có phải lỗi của HTTPS không?', a: ['Có, vì lớp mã hoá của HTTPS đã bị phá rồi', 'Không, HTTPS chỉ bảo vệ trên đường đi', 'Có, vì tên miền còn thiếu DNSSEC'], c: 1, w: 'Kẻ xấu đăng nhập bằng đúng mật khẩu, đi vào bằng đúng cửa. Muốn chặn chuyện này thì phải có xác thực hai lớp.' }]
},
{
  id: 'firewall', name: 'Firewall', sum: 'Chặn hết, rồi chỉ mở đúng những gì cần dùng.',
  steps: [
    { t: 'Chặn hết rồi chỉ mở phần cần dùng', s: 'Chặn mặc định', g: 'k', d: [`
**Firewall** xét từng gói theo một danh sách luật. Có hai cách nghĩ khi viết danh sách này:

- **Cho mặc định**: cho qua hết và chỉ chặn những gì biết là xấu. Cách này lúc nào cũng sót.
- **Chặn mặc định** (default deny): chặn hết và chỉ mở những gì cần.

Bạn nên luôn chọn cách thứ hai. Nếu quên mở thì có người kêu ngay, còn nếu quên chặn thì không ai biết cho tới lúc có chuyện.

Luật được xét **từ trên xuống**, và dòng khớp đầu tiên quyết định. Khác với bảng định tuyến, ở đây **thứ tự rất quan trọng**.`],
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
        { l: [3, 4, 5], s: { r: -1 }, n: 'Đây là ba luật. Dòng cuối khớp với mọi gói, và đó chính là **chặn mặc định**.' },
        { l: [13], s: { who: 'khách :443', r: 0, ok: 1 }, o: 'khách vào web: cho', n: 'Gói khớp ngay dòng một nên không xét tiếp.' },
        { l: [14], s: { who: 'khách :22', r: 2, ok: 0 }, o: 'khách vào SSH: chặn', n: 'Dòng một sai cổng, dòng hai sai địa chỉ, nên gói rơi xuống dòng cuối.' },
        { l: [15], s: { who: 'quản trị :22', r: 1, ok: 1 }, o: 'quản trị SSH: cho', n: 'Gói khớp dòng hai. Nếu dòng chặn nằm trên cùng thì hai luật kia thành vô dụng.' }] }] },
    { t: 'Firewall nhớ kết nối để cho trả lời đi vào', s: 'Có trạng thái', g: 'c', d: [`
Server của bạn gọi ra ngoài để tải bản cập nhật, và câu trả lời phải **đi vào**. Nếu chặn mọi gói đi vào thì câu trả lời cũng bị chặn theo. Mỗi loại firewall xử lý chuyện này một cách:

- **Không trạng thái** (stateless): xét riêng từng gói. Bạn phải mở tay cho chiều về, tức là mở hàng chục nghìn cổng tạm.
- **Có trạng thái** (stateful): **nhớ** các kết nối đang có và tự cho gói trả lời đi vào. Hầu hết firewall ngày nay thuộc loại này.

~ Giống như người bảo vệ nhớ mặt. Ai vừa từ trong ra thì được vào lại, còn người lạ thì phải có tên trong danh sách.

Có hai loại thiết bị nữa hay đứng cùng firewall. **WAF** đọc được cả nội dung HTTP nên chặn được những yêu cầu trông như SQL injection. **IDS** và **IPS** thì so lưu lượng với dấu vết của những kiểu tấn công đã biết, IDS chỉ báo động còn IPS chặn luôn.`],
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
Đây là bộ luật mẫu cho một server web. Bạn đọc từ trên xuống sẽ gặp đủ mọi ý vừa học:`, nft({ title: 'rules.nft', run: '' })`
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
Dòng «policy drop» là chặn mặc định, còn «ct state established» là phần có trạng thái. ICMP được giữ lại để dò MTU và IPv6 còn chạy được (chương 12, 15).

Bạn sẽ còn gặp hai cái tên nữa. **iptables** là đời trước của nftables, nhiều tài liệu vẫn dùng. **ufw** của Ubuntu là một lệnh ngắn hơn, viết luật hộ bạn, như «sudo ufw allow 443/tcp».

Lab này mở hai cổng trên một “server”, rồi nạp một bản rút gọn của bộ luật và thử từ bên ngoài:`, bash({ title: 'Thử từ bên ngoài', solo: 1, run: 'cổng 80: mở\ncổng 8080: hết giờ\ncổng 81: hết giờ' })`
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
Cổng 8080 **có** chương trình đang nghe mà vẫn “hết giờ”, giống hệt cổng 81 chẳng có gì. «drop» im lặng nên người ngoài không phân biệt được. Nếu bạn dùng «reject» thay cho «drop» thì họ nhận “từ chối” ngay.`] },
    { t: 'Sửa firewall từ xa mà không tự khoá mình', s: 'Sửa từ xa', g: 'm', d: [`
Server nằm ở trung tâm dữ liệu và bạn chỉ vào được bằng SSH. Nếu nạp một bộ luật mới mà quên mở cổng 22, chính bạn cũng bị chặn ở ngoài và không còn đường nào vào để sửa lại.

Cách làm an toàn là **hẹn giờ quay về luật cũ trước**, rồi mới nạp luật mới:`, bash({ title: 'Trên server', skip: 'cần một máy có systemd' })`
# cất bộ luật đang chạy
(echo "flush ruleset"; sudo nft list ruleset) > old.nft

# 5 phút nữa tự nạp lại, kể cả khi bạn bị văng ra
sudo systemd-run --on-active=5min --unit=undo \
  nft -f "$PWD/old.nft"

sudo nft -f rules.nft`, `
Nạp xong, bạn mở **một cửa sổ SSH mới** để thử. Vào được thì huỷ hẹn giờ bằng «sudo systemctl stop undo.timer», còn không vào được thì chỉ cần đợi năm phút.

! Cửa sổ SSH đang mở sẵn mà vẫn gõ được lệnh thì chưa chứng tỏ điều gì. Kết nối đó có từ trước nên được dòng «established» cho qua, còn kết nối mới thì chưa chắc.

Lab dưới đây làm đúng như vậy, chỉ rút thời gian chờ còn ba giây. Một web server nghe ở cổng 22 để đóng vai SSH:`, bash({ title: 'Tự quay về luật cũ', solo: 1, run: 'vừa nạp luật mới: bị khoá ngoài\nbốn giây sau: vào được' })`
sudo ip netns add srv
sudo ip link add g0 type veth peer name g1 netns srv
sudo ip addr add 10.41.0.1/24 dev g0
sudo ip link set g0 up
sudo ip -n srv addr add 10.41.0.2/24 dev g1
sudo ip -n srv link set g1 up
sudo ip netns exec srv python3 -m http.server 22 -b 0.0.0.0 \
  > /dev/null 2>&1 & ssh=$!
# đợi server chạy lên
until nc -z 10.41.0.2 22; do sleep .2; done

rules() { sudo ip netns exec srv nft "$@"; }
try() {
  timeout 1 nc -z 10.41.0.2 22 \
    && echo "$1: vào được" || echo "$1: bị khoá ngoài"
}

old=$(mktemp)
(echo "flush ruleset"; rules list ruleset) > $old
(sleep 3; rules -f $old) &      # hẹn giờ trước
rules -f - << 'EOF'
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    tcp dport { 80, 443 } accept
  }
}
EOF
try "vừa nạp luật mới"
sleep 3
try "bốn giây sau"
sudo kill $ssh; sudo ip netns del srv`],
      v: ['timeline', { title: 'Nạp luật mới ở phút thứ 2, quên mở cổng 22', unit: 'phút', keys: { run: 'Vào được', block: 'Bị khoá ngoài' }, modes: [
        { name: 'Không hẹn giờ', note: 'Bộ luật sai cứ nằm đó. Bạn phải nhờ người tới tận nơi, hoặc vào bằng màn hình điều khiển của nhà cung cấp nếu họ có.', lanes: [{ n: 'Bộ luật', segs: [[0, 2, 'luật cũ', 'run'], [2, 8, 'luật mới, thiếu cổng 22', 'block']] }, { n: 'Bạn', segs: [[0, 2, 'vào được', 'run'], [2, 8, 'bị khoá ngoài', 'block']] }] },
        { name: 'Hẹn giờ trước', note: 'Đúng năm phút sau, server tự nạp lại luật cũ. Bạn vào lại, sửa dòng thiếu rồi làm lần nữa.', lanes: [{ n: 'Bộ luật', segs: [[0, 2, 'luật cũ', 'run'], [2, 5, 'luật mới, thiếu 22', 'block'], [7, 3, 'luật cũ', 'run']] }, { n: 'Bạn', segs: [[0, 2, 'vào được', 'run'], [2, 5, 'bị khoá ngoài', 'block'], [7, 3, 'vào được', 'run']] }] }] }] },
    { t: 'Tách server công khai vào vùng riêng', s: 'Vùng DMZ', g: 'k', d: [`
Server web phải mở cho cả thế giới nên dễ bị chiếm nhất. Nếu bạn đặt nó chung mạng với cơ sở dữ liệu thì mất một là mất cả hai.

Cách chia kinh điển có ba vùng: **Internet**, **DMZ** (nơi đặt các server công khai) và **nội bộ**. Giữa các vùng có luật như sau:

- Từ Internet vào DMZ chỉ mở cổng 443.
- Từ DMZ vào nội bộ chỉ mở đúng một cổng, tới đúng một máy.
- Từ Internet vào nội bộ thì không bao giờ.

~ Khách vào được quầy bán. Muốn vào bếp thì phải qua một cửa nhỏ, và chỉ nhân viên mới có chìa.`, from(links('https://wiki.nftables.org/wiki-nftables/index.php/Simple_ruleset_for_a_server', 'nftables: bộ luật mẫu cho server', 'https://csrc.nist.gov/pubs/sp/800/41/r1/final', 'NIST SP 800-41'))],
      v: ['net', { title: 'Ba vùng', size: [92, 72], walls: [[-206, -96, 128, 112, '', C.stone], [0, 0, 140, 120, '', C.amber], [206, 96, 128, 112, '', C.sage]], nodes: { i: [-206, -96, 'cloud', 'Internet'], w: [0, 0, 'server', 'DMZ: web'], d: [206, 96, 'db', 'Nội bộ: db'] }, links: ['i-w', 'w-d'], frames: [
        { p: [['i>w', 'cổng 443', 'eth']], run: ['i-w'], hot: 'w', n: 'Khách vào web qua cổng 443 thì được.' },
        { p: [['i>w', 'cổng 22', 'bad']], cut: ['i-w'], n: 'Người từ Internet gõ vào cổng SSH thì bị bỏ.' },
        { p: [['w>d', 'cổng 5432', 'eth']], run: ['w-d'], hot: 'd', n: 'Web gọi cơ sở dữ liệu đúng cổng 5432 thì được.' },
        { p: [['w>d', 'cổng 22', 'bad']], cut: ['w-d'], tag: { w: ['đã bị chiếm', 'bad'] }, n: 'Giả sử web bị chiếm, kẻ xấu vẫn **không** vào được máy dữ liệu bằng đường khác, nên bạn có thời gian để phát hiện.' }] }] }],
  quiz: [
    { q: 'Bạn nạp luật mới cho server qua SSH, và cửa sổ đang mở vẫn gõ được lệnh. Đóng cửa sổ này được chưa?', a: ['Được, vì gõ lệnh được là SSH vẫn thông', 'Chưa, phải thử một kết nối SSH mới đã', 'Chưa, phải khởi động lại máy trước đã'], c: 1, w: 'Kết nối cũ được dòng «established» cho qua dù bạn có quên mở cổng 22. Đóng cửa sổ rồi mới phát hiện ra thì đã muộn.' },
    { q: 'Firewall có trạng thái giúp gì?', a: ['Tự cho các gói trả lời đi vào', 'Mã hoá mọi gói đi ra ngoài', 'Nén gói để mạng nhanh hơn'], c: 0, w: 'Firewall nhớ những kết nối do bên trong mở ra.' },
    { q: 'Nhìn từ bên ngoài, một cổng bị drop trông thế nào?', a: ['Bị từ chối ngay lập tức', 'Chờ mãi tới hết giờ', 'Nhận được mã lỗi 403'], c: 1, w: 'Không có lời đáp nào quay về cả.' },
    { q: 'Vì sao đặt web server trong DMZ?', a: ['Để khách từ Internet vào được nhanh hơn', 'Để nó bị chiếm thì nội bộ vẫn an toàn', 'Để trình duyệt chấp nhận chứng chỉ HTTPS'], c: 1, w: 'Kẻ xấu chiếm được web server cũng chưa vào được máy nào khác.' },
    { q: 'Bạn thêm luật “cho cổng 8080” vào cuối danh sách, nạp lại, mà bên ngoài vẫn chờ tới hết giờ. Vì sao?', a: ['Luật mới cần một lúc mới có hiệu lực', 'Nó nằm sau dòng “chặn tất cả”', 'Cổng 8080 bị nhà mạng cấm từ trước'], c: 1, w: 'Dòng khớp đầu tiên quyết định, nên luật cho phép phải đứng **trước** dòng chặn tất cả.' }]
},
{
  id: 'vpn', name: 'VPN và Zero Trust', sum: 'Đường hầm mã hoá qua mạng công cộng, và vì sao vào được mạng nội bộ vẫn chưa đủ để được tin.',
  steps: [
    { t: 'VPN bọc gói này trong gói khác', s: 'Đường hầm', g: 'c', d: [`
Tiệm vừa mở chi nhánh hai. Máy ở hai nơi muốn nói chuyện như chung một mạng, nhưng ở giữa lại là Internet.

**VPN** lấy nguyên gói tin nội bộ, **mã hoá**, rồi bỏ vào trong một gói khác có địa chỉ công cộng. Đầu bên kia mở ra và thả gói gốc vào mạng của mình, còn Internet chỉ thấy lớp ngoài.

~ Giống như bỏ lá thư nội bộ vào phong bì dán kín rồi gửi bưu điện từ tiệm này sang tiệm kia. Bưu tá chỉ đọc được địa chỉ của hai tiệm.

Lớp bọc chiếm mất vài chục byte nên MTU trong đường hầm nhỏ hơn. WireGuard, loại VPN bạn sẽ dựng ở bước 3, mặc định dùng **1.420** byte thay vì 1.500.`],
      v: ['net', { title: 'Từ chi nhánh 1 sang chi nhánh 2', nodes: { a: [-220, 60, 'pc', '10.1.0.5'], r: [-96, -14, 'key', 'VPN 1', '', 1], s: [96, -14, 'key', 'VPN 2'], b: [220, 60, 'db', '10.2.0.9'], i: [0, -118, 'cloud', 'Internet'] }, links: ['a-r', 'r-i', 'i-s', 's-b'], frames: [
        { p: [['a>r', 'gói nội bộ', 'data']], hot: 'a', run: ['a-r'], n: 'Máy ở chi nhánh 1 gửi gói như bình thường, với địa chỉ nội bộ.', kv: [['Nguồn', '10.1.0.5'], ['Đích', '10.2.0.9'], ['Nội dung', 'đọc được']] },
        { p: [['r', 'mã hoá rồi bọc', 'safe']], hot: 'r', n: 'Cổng VPN mã hoá cả gói và bọc thêm một lớp IP mới.', kv: [['Nguồn', '203.0.113.1', 1], ['Đích', '198.51.100.1', 1], ['Nội dung', 'đã mã hoá', 1]] },
        { p: [['i', 'UDP, đã mã hoá', 'safe']], hot: 'i', run: ['r-i', 'i-s'], n: 'Trên Internet, nó chỉ là gói UDP giữa hai địa chỉ công cộng.', kv: [['Nguồn', '203.0.113.1'], ['Đích', '198.51.100.1'], ['Nội dung', 'đã mã hoá']] },
        { p: [['s>b', 'gói nội bộ', 'data']], hot: 's b', run: ['s-b'], n: 'Đầu kia mở lớp bọc, kiểm tra, rồi thả gói gốc vào mạng của mình.', kv: [['Nguồn', '10.1.0.5'], ['Đích', '10.2.0.9'], ['Nội dung', 'đọc được']] }] }] },
    { t: 'Chọn loại VPN', s: 'Các loại VPN', g: 't', d: [`
Loại VPN nào cũng làm đúng việc ở bước trước là mã hoá rồi bọc. Bạn chọn dựa vào việc cấu hình có phức tạp không, và gói có **đi lọt** qua những mạng khó tính không.`, grid('Loại|Đặc điểm|Hợp với', [
        ['IPsec', 'Chuẩn lâu đời, thiết bị nào cũng có, cấu hình dài', 'Nối hai văn phòng'],
        ['WireGuard', 'Ngắn gọn, nhanh, chạy trên UDP', 'Máy cá nhân, server'],
        ['OpenVPN và VPN trên TLS', 'Đi được qua cổng 443', 'Mạng chặn nhiều cổng'],
        ['Mesh VPN, như Tailscale', 'Dùng WireGuard, tự trao khoá và tự đục lỗ NAT (chương 29)', 'Máy ở khắp nơi, không ai mở được cổng']]), `
Công ty có nhiều chi nhánh còn hay thuê đường riêng của nhà mạng (**MPLS**), hoặc dùng **SD-WAN** để thiết bị tự chọn đường tốt nhất trong vài đường Internet.

Khi đang nối VPN, có hai cách dẫn đường:

- **Full tunnel** cho mọi lưu lượng đi qua VPN. Công ty kiểm soát được hết, nhưng bạn xem video cũng phải vòng qua công ty.
- **Split tunnel** chỉ cho dải nội bộ đi qua VPN, còn lại thì ra thẳng Internet.

Thật ra đó chỉ là chuyện của bảng định tuyến (chương 16). Full tunnel thêm dòng «0.0.0.0/0», còn split tunnel chỉ thêm «10.0.0.0/8».

! VPN thương mại không làm bạn vô hình. Bạn chỉ chuyển sự tin tưởng từ nhà mạng sang công ty VPN.`],
      v: ['lpm', { title: 'Split tunnel: gói nào vào đường hầm?', rows: [['10.0.0.0/8', 'wg0', 'Đường hầm VPN'], ['192.168.1.0/24', 'wlan0', 'Mạng Wi-Fi'], ['0.0.0.0/0', '192.168.1.1', 'Ra thẳng Internet']], tests: ['10.2.0.9', '192.168.1.20', '8.8.8.8'] }] },
    { t: 'Lab: WireGuard giữa hai máy', s: 'Lab: WireGuard', g: 'm', d: [`
WireGuard bỏ hết phần thương lượng. Mỗi máy có một cặp khoá, và một danh sách ghi khoá nào được dùng những IP nào. Danh sách đó gọi là **AllowedIPs**, vừa là bảng định tuyến vừa là firewall.

Đây là cấu hình của tiệm chính:`, bash({ title: '/etc/wireguard/wg0.conf', log: 1 })`
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <khoá riêng của máy này>

[Peer]
PublicKey = <khoá công khai của chi nhánh>
AllowedIPs = 10.8.0.2/32`, `
Chi nhánh làm ngược lại và thêm dòng «Endpoint = <IP tiệm chính>:51820», rồi cả hai chạy «sudo wg-quick up wg0». Lab dưới đây dựng cả hai đầu trên một máy và bắt gói ở giữa để kiểm chứng:`, bash({ title: 'Lab WireGuard', solo: 1, real: 'cần WireGuard trong nhân Linux', run: 'ping qua VPN: tới\nở giữa chỉ thấy: UDP, length' })`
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
    { t: 'Zero Trust kiểm tra từng yêu cầu', s: 'Zero Trust', g: 'k', d: [`
VPN kiểu cũ có một lỗ hổng trong cách nghĩ, đó là hễ vào được mạng nội bộ thì **được tin**. Chỉ cần một máy nhân viên nhiễm mã độc là kẻ xấu đi được khắp nơi.

**Zero Trust** bỏ giả định đó. Mỗi lần bạn truy cập **mỗi** ứng dụng, hệ thống đều kiểm tra lại:

- Bạn là ai, qua đăng nhập và xác thực hai lớp.
- Máy này có đáng tin không, tức là đã cập nhật và đã mã hoá ổ đĩa chưa.
- Bạn có quyền với đúng tài nguyên này không.

Giữa các service với nhau thì dùng **mTLS**. Hai bên cùng đưa chứng chỉ nên bên nào cũng biết chắc bên kia là ai.

Trong thực tế, hai cách này sống chung với nhau: VPN để tới được nơi cần tới, còn Zero Trust quyết định bạn được làm gì ở đó.`, from(links('https://www.wireguard.com/quickstart/', 'WireGuard: Quick Start', 'https://csrc.nist.gov/pubs/sp/800/207/final', 'NIST SP 800-207: Zero Trust'), rfcs(4301, 'IPsec'))],
      v: ['tabs', { title: 'Máy của Lan nhiễm mã độc', tabs: [
        { name: 'Tin mạng nội bộ', s: { k: 0 }, n: 'Qua được cửa VPN là chạm tới mọi nơi, nên một máy hỏng thì cả công ty bị ảnh hưởng.' },
        { name: 'Zero Trust', s: { k: 1 }, n: 'Ứng dụng nào cũng kiểm tra lại từ đầu. Máy của Lan không đạt yêu cầu nên bị từ chối ở mọi cửa.' }] }] }],
  quiz: [
    { q: 'Người đứng giữa Internet thấy gì của một gói VPN?', a: ['Địa chỉ nội bộ của hai máy đang nói chuyện', 'Địa chỉ công cộng của hai đầu đường hầm', 'Toàn bộ gói, kể cả dữ liệu ở bên trong'], c: 1, w: 'Gói gốc nằm trọn bên trong lớp bọc, và lớp đó đã được mã hoá.' },
    { q: 'Split tunnel khác full tunnel ở đâu?', a: ['Ở thuật toán mã hoá gói trong đường hầm', 'Ở các dòng thêm vào bảng định tuyến', 'Ở loại dây cáp nối tới máy chủ VPN'], c: 1, w: 'Chỉ dải nội bộ được dẫn vào đường hầm.' },
    { q: 'Bật VPN lên thì trang lớn bị treo. Bạn nghi điều gì?', a: ['MTU', 'DHCP', 'VLAN'], c: 0, w: 'Lớp bọc thêm vào làm gói to quá cỡ.' },
    { q: 'Ý chính của Zero Trust là gì?', a: ['Cắt mọi máy ra khỏi mạng nội bộ', 'Ở trong mạng chưa có nghĩa là được tin', 'Không cho ai đăng nhập từ bên ngoài công ty'], c: 1, w: 'Mỗi lần truy cập đều phải được kiểm tra.' },
    { q: 'Mạng Wi-Fi ở nhà Lan là 192.168.1.0/24, và văn phòng cũng vậy. Nối VPN xong, Lan không in được ra máy in 192.168.1.50 ở văn phòng. Vì sao?', a: ['VPN chặn mọi gói gửi tới máy in', 'Máy của Lan tưởng máy in nằm trong nhà', 'Máy in không hỗ trợ dữ liệu đã mã hoá'], c: 1, w: 'Vì tưởng vậy nên nó không gửi gói vào đường hầm. Hai mạng trùng dải thì bảng định tuyến không phân biệt được, nên công ty cần tránh những dải hay gặp ở nhà như 192.168.0.0/24 và 192.168.1.0/24.' }]
},
{
  id: 'cloud', name: 'Mạng trong cloud', sum: 'VPC gồm toàn những kiến thức bạn đã học, chỉ khác là làm bằng phần mềm.',
  steps: [
    { t: 'Dựng một VPC ba lớp', s: 'VPC ba lớp', g: 'c', d: [`
Khi thuê máy trên cloud, bạn được một mạng riêng gọi là **VPC**. Bên trong có subnet, bảng định tuyến, firewall, tức là toàn bộ kiến thức từ chương 10 tới giờ.

Với một ứng dụng web, cách xếp phổ biến nhất là **ba lớp**:

- **Public** chỉ có load balancer và NAT gateway.
- **Private, ứng dụng** chứa các app server, không có địa chỉ công cộng.
- **Private, dữ liệu** chứa cơ sở dữ liệu, chỉ app server gọi được.

Mỗi lớp nên có mặt ở ít nhất hai **Availability Zone**, tức là hai cụm trung tâm dữ liệu nằm tách nhau trong cùng một vùng, để cụm này mất điện thì cụm kia vẫn chạy.`],
      v: ['net', { title: 'Đường đi trong VPC 10.0.0.0/16', size: [70, 52], walls: [[-84, -64, 100, 260, 'Public', C.amber], [36, 6, 100, 260, 'App', C.lav], [156, 76, 100, 260, 'Data', C.sage]], nodes: { i: [-236, -130, 'cloud', 'Internet'], l: [-26, -98, 'lb', 'LB'], n: [-142, -30, 'router', 'NAT'], a: [94, -28, 'server', 'App A'], b: [-22, 40, 'server', 'App B'], d: [156, 76, 'db', 'Dữ liệu'] }, links: ['i-l', 'i-n', 'l-a', 'l-b', 'n-b', 'a-d', 'b-d'], modes: [
        { name: 'Khách vào', frames: [
          { p: [['i>l', 'HTTPS', 'eth']], run: ['i-l'], hot: 'l', n: 'Khách chỉ chạm được vào load balancer, máy duy nhất có địa chỉ công cộng.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] },
          { p: [['l>a', 'HTTP', 'eth']], run: ['l-a'], hot: 'a', n: 'Load balancer chọn một app server.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24', 1], ['Data', '10.0.3.0/24']] },
          { p: [['a>d', 'SQL', 'ans']], run: ['a-d'], hot: 'd', n: 'App A hỏi cơ sở dữ liệu. Internet không có đường nào tới đây.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24', 1]] }] },
        { name: 'App ra ngoài', frames: [
          { p: [['b>n', 'tải bản vá', 'ask']], run: ['n-b'], hot: 'n', n: 'App B cần tải thư viện. Nó đi qua NAT gateway.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] },
          { p: [['n>i', 'từ IP của NAT', 'ask']], run: ['i-n', 'n-b'], hot: 'i', n: 'Máy ra được Internet, nhưng chiều ngược lại thì không ai tự vào được, giống hệt router nhà bạn.', kv: [['Public', '10.0.1.0/24', 1], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24']] }] },
        { name: 'Kẻ xấu thử', frames: [{ p: [['i', 'tới 10.0.3.7', 'bad']], dim: '', hot: 'd', n: 'Địa chỉ riêng không đi được trên Internet, và subnet dữ liệu không có đường ra vào. Muốn tới đây thì phải chiếm được app server trước.', kv: [['Public', '10.0.1.0/24'], ['App', '10.0.2.0/24'], ['Data', '10.0.3.0/24', 1]] }] }] }] },
    { t: 'Tên gọi trong cloud ứng với kiến thức nào', s: 'Đối chiếu tên gọi', g: 't', d: [`
Nhìn tên mới, người ta dễ tưởng phải học lại từ đầu. Thật ra mỗi tên ứng với một khái niệm cũ, chỉ khác là làm bằng phần mềm và đổi được trong vài giây. Bảng dưới dùng tên gọi của AWS, còn Google Cloud và Azure đều có phần tương đương.`, grid('Trong cloud|Bạn đã biết là|Nhớ điều này', [
        ['VPC', 'Mạng riêng của công ty', 'Chọn dải IP không trùng với nơi sẽ nối tới sau này'],
        ['Subnet', 'Subnet', 'AWS giữ lại 5 địa chỉ, nên một /24 chỉ còn 251 thay vì 254'],
        ['Route table', 'Bảng định tuyến', 'Subnet là public <b>khi</b> có dòng 0.0.0.0/0 tới internet gateway'],
        ['Internet gateway', 'Cửa ra Internet', 'Máy còn cần thêm địa chỉ công cộng'],
        ['NAT gateway', 'NAT ở router nhà', 'Tính tiền theo giờ và theo dữ liệu'],
        ['VPC endpoint', 'Một route riêng tới dịch vụ của cloud', 'Gọi kho tệp S3 không phải qua NAT gateway nên đỡ tốn tiền'],
        ['Security group', 'Firewall có trạng thái', 'Gắn vào từng máy, chỉ có luật cho phép'],
        ['Network ACL', 'Firewall không trạng thái', 'Gắn vào subnet, phải mở cả chiều về']]), `
Trên AWS không có công tắc nào tên là “public”. Một subnet là public hay private **chỉ do bảng định tuyến** của nó.

Từ cuối 2025, AWS có thêm NAT gateway kiểu **regional**, tự trải khắp các zone và không cần đặt trong public subnet. Kiểu cũ (zonal) thì vẫn phải nằm ở public subnet như trong hình.`],
      v: ['sorter', { title: 'Public hay private?', ask: 'Subnet có bảng định tuyến này thuộc loại nào?', yes: 'Public', no: 'Private', items: [
        { txt: '«10.0.0.0/16 → local», «0.0.0.0/0 → igw-1a2b»', yes: true, why: 'Có đường ra internet gateway.' },
        { txt: '«10.0.0.0/16 → local», «0.0.0.0/0 → nat-9f8e»', yes: false, why: 'Máy ra được Internet qua NAT, nhưng không ai vào được.' },
        { txt: '«10.0.0.0/16 → local»', yes: false, why: 'Subnet này chỉ nói chuyện được trong VPC, hợp cho cơ sở dữ liệu.' }] }] },
    { t: 'Viết luật theo nhóm thay vì theo IP', s: 'Security group', g: 'm', d: [`
App server tự thêm bớt theo tải nên IP thay đổi liên tục. Nếu viết luật theo IP thì bạn sửa không kịp.

Vì vậy security group cho phép ghi **nguồn là một security group khác**, như “cơ sở dữ liệu nhận cổng 5432 từ bất kỳ máy nào mang nhãn **app**”. Máy mới chỉ cần vào nhóm là có quyền ngay.

~ Giống như luật ghi “ai mặc đồng phục bếp thì được vào bếp” thay vì ghi tên từng người. Tuyển thêm người thì phát đồng phục, khỏi phải sửa luật.

Với mô hình ba lớp, bạn có ba nhóm:

- **lb** nhận 443 từ mọi nơi.
- **app** nhận 8080 từ nhóm **lb**.
- **db** nhận 5432 từ nhóm **app**.

! Lỗi tai hại và cũng hay gặp nhất là mở cơ sở dữ liệu hoặc SSH cho «0.0.0.0/0» “tạm thời cho tiện”. Các máy quét trên Internet sẽ tìm ra trong vài phút.`],
      v: ['net', { title: 'Ba nhóm trỏ vào nhau', nodes: { i: [-222, -96, 'cloud', 'Internet'], l: [-74, -32, 'lb', 'nhóm lb'], a: [74, 32, 'server', 'nhóm app'], d: [222, 96, 'db', 'nhóm db'] }, links: [['i-l', '443'], ['l-a', '8080'], ['a-d', '5432']], frames: [
        { run: ['i-l'], hot: 'l', p: [['i', '443', 'eth']], n: 'Mọi nơi vào được **lb** ở cổng 443.' },
        { run: ['l-a'], hot: 'a', p: [['l', '8080', 'eth']], n: 'Chỉ máy trong nhóm **lb** vào được **app**.' },
        { run: ['a-d'], hot: 'd', p: [['a', '5432', 'eth']], n: 'Chỉ máy trong nhóm **app** vào được **db**.' },
        { cut: ['a-d'], hot: 'l', p: [['l', '5432', 'bad']], n: 'Load balancer gọi thẳng cơ sở dữ liệu thì không có luật nào cho phép, nên bị bỏ.' }] }] },
    { t: 'Nối nhiều VPC với nhau', s: 'Nối các VPC', g: 'k', d: [`
Tới lúc nào đó bạn sẽ có nhiều VPC và cần nối chúng lại. Có ba cách:

- **Peering** nối thẳng từng cặp. Cách này rẻ và đơn giản nhưng **không bắc cầu**: A nối B, B nối C thì A vẫn không tới được C.
- **Transit gateway** là một router ở giữa để mọi VPC cắm vào, hợp khi bạn có nhiều hơn vài VPC.
- **VPN hoặc đường riêng** (như Direct Connect) nối cloud với văn phòng.

Dù chọn cách nào, các dải IP cũng **không được trùng nhau**. Nhiều nơi cứ dùng «10.0.0.0/16» mặc định cho mọi mạng, rồi vài năm sau không nối lại được. Bạn nên lập một bảng phân dải ngay từ VPC đầu tiên.`, python({ title: 'Kiểm tra trước khi nối', solo: 1, run: 'web và dữ liệu: ổn\nweb và văn phòng: TRÙNG' })`
from ipaddress import ip_network as net

web = net("10.0.0.0/16")
others = {"dữ liệu": net("10.1.0.0/16"),
          "văn phòng": net("10.0.128.0/17")}

for name, other in others.items():
    bad = web.overlaps(other)
    print(f"web và {name}:", "TRÙNG" if bad else "ổn")`, from(links('https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html', 'AWS: Amazon VPC', 'https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html', 'AWS: regional NAT gateway', 'https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html', 'AWS: VPC peering'))],
      v: ['tabs', { title: 'A có nói chuyện với C được không?', tabs: [
        { name: 'Peering A–B, B–C', s: { k: 0 }, n: 'Không được. Peering không bắc cầu nên B không chuyển tiếp hộ.' },
        { name: 'Thêm peering A–C', s: { k: 1 }, n: 'Được, nhưng nếu có 10 VPC thì cần tới 45 đường nối.' },
        { name: 'Transit gateway', s: { k: 2 }, n: 'Được, và mỗi VPC chỉ cần một đường nối tới giữa.' }] }] }],
  quiz: [
    { q: 'Bạn tạo một subnet /28 trên AWS cho 14 máy, tính đúng như ở chương 11. Tới máy thứ 12 thì AWS báo hết địa chỉ. Vì sao?', a: ['Máy đã xoá vẫn còn giữ địa chỉ cũ', 'AWS giữ lại 5 địa chỉ ở mỗi subnet', 'Security group chỉ cho tối đa 11 máy'], c: 1, w: 'Bốn địa chỉ đầu và địa chỉ cuối là của AWS, nên /28 chỉ còn 11. Trên cloud, bạn nên chia subnet rộng hơn mức vừa đủ.' },
    { q: 'Security group và network ACL khác nhau thế nào?', a: ['Security group nhớ kết nối, ACL thì không', 'ACL nhớ kết nối, security group thì không', 'Security group gắn vào subnet, ACL gắn vào máy'], c: 0, w: 'Với ACL, bạn phải tự mở cho chiều trả lời.' },
    { q: 'VPC A peer với B, B peer với C. Vậy A có tới được C không?', a: ['Được', 'Không', 'Chỉ chiều đi'], c: 1, w: 'Peering không bắc cầu qua mạng thứ ba.' },
    { q: 'Máy ở private subnet cần tải bản vá. Dùng gì?', a: ['Gán IP công cộng', 'NAT gateway', 'Mở security group cho mọi nơi'], c: 1, w: 'Nhờ nó, máy ra được Internet mà bên ngoài không vào được.' },
    { q: 'Máy nằm trong subnet có đường ra internet gateway, security group đã mở 443, chương trình đang nghe. Từ Internet vẫn không tới được. Còn thiếu gì?', a: ['Một NAT gateway đặt trong subnet đó', 'Địa chỉ công cộng cho máy đó', 'Thêm một route table nữa cho VPC'], c: 1, w: 'Internet gateway chỉ là cửa. Máy chỉ có địa chỉ riêng thì bên ngoài không có địa chỉ nào để gọi tới.' }]
},
{
  id: 'load-balancer', name: 'Load balancer và CDN', sum: 'Nhiều server đứng sau một địa chỉ, và nội dung được đặt gần người dùng.',
  steps: [
    { t: 'Chia khách cho nhiều server', s: 'Chia tải', g: 'c', d: [`
Khi một server không đủ, hoặc bạn muốn nó hỏng mà trang vẫn chạy, bạn cần **load balancer** (LB). Nó nhận mọi khách rồi chia cho các server phía sau.

LB cũng **hỏi thăm** từng server vài giây một lần, gọi là **health check**. Server nào không trả lời thì bị rút khỏi danh sách, khi khoẻ lại thì được đưa vào.

~ Giống như người đứng ở cửa tiệm, thấy quầy nào rảnh thì mời khách sang, quầy nào nghỉ thì không mời tới nữa.

LB có vài cách chia: **lần lượt** (round robin), **ít việc nhất** (least connections), hoặc theo **băm** địa chỉ để một khách luôn gặp cùng một server.

Bản thân LB cũng có thể hỏng, nên người ta thường chạy hai LB giữ chung một địa chỉ bằng VRRP (chương 16). Trên cloud thì nhà cung cấp đã lo sẵn việc này.

! Server phải **không giữ trạng thái** riêng. Nếu giỏ hàng nằm trong bộ nhớ của server A thì khách sang B là mất, nên bạn để nó ở cơ sở dữ liệu hoặc Redis.`],
      v: ['net', { title: 'Một server chết giữa chừng', nodes: { u: [-216, 0, 'phone', 'Khách'], l: [-66, 0, 'lb', 'Load balancer'], a: [84, -116, 'server', 'App A'], b: [214, 0, 'server', 'App B'], c: [84, 116, 'server', 'App C'] }, links: ['u-l', 'l-a', 'l-b', 'l-c'], frames: [
        { p: [['l>a', 'khách 1', 'eth']], run: ['u-l', 'l-a'], hot: 'a', tag: { a: ['khoẻ', 'fin'], b: ['khoẻ', 'fin'], c: ['khoẻ', 'fin'] }, n: 'LB chia lần lượt nên khách 1 vào A.' },
        { p: [['l>b', 'khách 2', 'eth']], run: ['u-l', 'l-b'], hot: 'b', tag: { a: ['khoẻ', 'fin'], b: ['khoẻ', 'fin'], c: ['khoẻ', 'fin'] }, n: 'Khách 2 vào B.' },
        { p: [['l>b', 'còn đó không?', 'ask']], hot: 'l', tag: { a: ['khoẻ', 'fin'], b: ['không trả lời', 'bad'], c: ['khoẻ', 'fin'] }, n: 'B sập. Health check hỏi vài lần mà không thấy trả lời.' },
        { p: [['l>c', 'khách 3', 'eth']], run: ['u-l', 'l-c'], cut: ['l-b'], dim: 'b', hot: 'c', tag: { a: ['khoẻ', 'fin'], b: ['đã rút ra', 'bad'], c: ['khoẻ', 'fin'] }, n: 'LB bỏ B khỏi danh sách. Khách 3 vào C mà không hay biết gì.' }] }] },
    { t: 'Load balancer tầng 4 và tầng 7', s: 'Tầng 4, tầng 7', g: 'k', d: [`
Hai loại LB khác nhau ở việc **mở gói ra tới đâu**. Loại mở ít thì nhanh và chở được mọi giao thức. Loại mở nhiều thì chia khéo hơn, nhưng phải hiểu HTTP và phải giải mã TLS.`, grid('Điểm so sánh|Tầng 4|Tầng 7', [
        ['Nhìn thấy', 'IP và cổng', 'Đường dẫn, header, cookie'],
        ['Làm được', 'Chuyển kết nối rất nhanh, giao thức nào cũng được', 'Chia theo URL, kết thúc TLS, thử lại, gắn WAF'],
        ['Ví dụ', 'AWS NLB, IPVS', 'AWS ALB, nginx, Envoy, Caddy']]), `
LB tầng 7 thật ra là một **reverse proxy**. Nó nói chuyện HTTP với khách, rồi mở một kết nối **khác** tới server. Điều này kéo theo hai hệ quả:

- Server thấy địa chỉ của LB chứ không phải của khách. Địa chỉ thật nằm trong header «X-Forwarded-For», nhưng khách cũng tự gửi được header này, nên bạn chỉ tin phần do LB của mình thêm vào.
- Lỗi **502** và **504** là do LB tạo ra khi server phía sau hỏng hoặc chậm.`],
      v: ['sorter', { title: 'Cần tầng nào?', ask: 'Yêu cầu này có cần LB tầng 7 không?', yes: 'Tầng 7', no: 'Tầng 4 là đủ', items: [
        { txt: '«/api» sang nhóm server này, «/anh» sang nhóm kia.', yes: true, why: 'Phải đọc được đường dẫn.' },
        { txt: 'Chia kết nối PostgreSQL cho hai bản chỉ đọc.', yes: false, why: 'Đây không phải HTTP, LB chỉ cần nhìn IP và cổng.' },
        { txt: 'Một chứng chỉ TLS cho mười server.', yes: true, why: 'LB giải mã TLS rồi mới gọi vào trong.' },
        { txt: 'Hàng triệu gói UDP mỗi giây cho máy chủ game.', yes: false, why: 'Việc này cần nhanh và không cần hiểu nội dung.' }] }] },
    { t: 'Viết load balancer bằng Python', s: 'Tự viết LB', g: 'm', d: [`
Toàn bộ ý tưởng nằm gọn trong một vòng lặp: lấy server kế tiếp, gọi thử, hỏng thì sang server sau. «open_shop» là hàm phụ mở một server nhỏ trên máy bạn, có sẵn trong bản sao chép.`, python({ title: 'Lần lượt, bỏ qua server chết', run: 'A B A B' })`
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
LB thật không để khách phải là người phát hiện ra server chết, vì health check chạy riêng ở phía sau.`] },
    { t: 'Thay bản mới mà không làm rớt khách', s: 'Thay bản mới', g: 'm', d: [`
Tiệm ra bản app mới nên phải khởi động lại từng server. Nếu cứ thế mà tắt, những khách đang đặt bánh dở sẽ gặp lỗi 502, dù vẫn còn server khác đang chạy tốt.

Muốn không ai bị rớt thì bạn thay từng server một, theo đúng thứ tự này:

- Báo cho LB ngừng đưa khách **mới** vào server sắp tắt.
- Chờ những yêu cầu đang làm dở xong hết. Khoảng chờ này gọi là **connection draining**.
- Tắt server, cài bản mới rồi bật lại.
- Đợi health check báo khoẻ thì cho nhận khách, rồi mới sang server kế tiếp.

~ Giống như thay ca ở quầy. Nhân viên đặt tấm biển “mời sang quầy khác”, phục vụ nốt người đang đứng, rồi mới nghỉ.

App cũng phải góp phần. Docker và Kubernetes báo sắp tắt bằng tín hiệu **SIGTERM**, đợi 10 giây (Docker) hoặc 30 giây (Kubernetes) rồi mới tắt hẳn. App nào không nghe tín hiệu này thì bỏ dở mọi việc. Server dưới đây nghe SIGTERM và làm nốt cho khách cuối cùng:`, python({ title: 'Làm xong việc dở rồi mới tắt', run: 'nhận lệnh tắt, còn 1 khách\nhết khách, tắt được rồi\nkhách nhận: bánh của bạn' })`
import os, signal, time

busy = 0                 # số khách đang phục vụ

def handle(conn):
    global busy
    busy += 1
    time.sleep(0.3)      # đang làm dở
    conn.sendall("bánh của bạn".encode())
    conn.close()
    busy -= 1

def stop(*_):
    print("nhận lệnh tắt, còn", busy, "khách")
    while busy:
        time.sleep(0.01)
    print("hết khách, tắt được rồi")

signal.signal(signal.SIGTERM, stop)
s = socket.create_connection(open_shop(handle))
time.sleep(0.1)
os.kill(os.getpid(), signal.SIGTERM)  # như docker stop
print("khách nhận:", s.recv(99).decode())`],
      v: ['net', { title: 'Cài bản mới cho App A', nodes: { u: [-216, 0, 'phone', 'Khách'], l: [-60, 0, 'lb', 'Load balancer'], a: [130, -84, 'server', 'App A'], b: [130, 88, 'server', 'App B'] }, links: ['u-l', 'l-a', 'l-b'], modes: [
        { name: 'Tắt ngay', frames: [
          { p: [['l>a', 'đơn của Lan', 'eth']], run: ['u-l', 'l-a'], hot: 'a', n: 'App A đang xử lý dở đơn của Lan.' },
          { p: [['u', '502', 'bad']], cut: ['l-a'], dim: 'a', hot: 'u', n: 'Bạn tắt A để cài bản mới. Đơn đang làm dở mất theo, và LB chỉ còn cách trả lỗi **502** cho Lan.' }] },
        { name: 'Rút ra rồi mới tắt', frames: [
          { p: [['l>b', 'đơn của Minh', 'eth']], run: ['u-l', 'l-b', 'l-a'], hot: 'b', tag: { a: ['không nhận thêm', 'amber'] }, n: 'LB đưa khách mới sang B. Đơn của Lan thì vẫn ở A.' },
          { p: [['l>a', 'đơn của Lan xong', 'ans']], run: ['u-l', 'l-a'], hot: 'a', tag: { a: ['không nhận thêm', 'amber'] }, n: 'A làm nốt đơn của Lan và trả lời.' },
          { dim: 'a', cut: ['l-a'], run: ['u-l', 'l-b'], tag: { a: ['đang cài bản mới', 'amber'] }, n: 'Không còn ai ở A, nên tắt lúc này chẳng ảnh hưởng tới khách nào.' },
          { run: ['u-l', 'l-a', 'l-b'], hot: 'a', tag: { a: ['bản mới, khoẻ', 'fin'] }, n: 'Health check thấy A khoẻ thì LB mới đưa khách vào lại. Sau đó tới lượt B.' }] }] }] },
    { t: 'Đặt nội dung gần người dùng với CDN', s: 'CDN', g: 'c', d: [`
Ánh sáng không chạy nhanh hơn được (chương 4), nên muốn giảm độ trễ thì chỉ có cách **đứng gần hơn**. **CDN** có server ở hàng trăm thành phố, nơi nào cũng giữ bản sao nội dung của bạn.

- **Hit** là khi có sẵn bản sao, CDN trả ngay.
- **Miss** là khi chưa có, CDN hỏi server gốc rồi giữ lại theo «Cache-Control».

Ngoài ra CDN còn lo luôn TLS ở gần khách, hỗ trợ HTTP/3, và hứng DDoS thay bạn.

Mẹo quan trọng nhất là đặt **tên tệp theo nội dung**, như «app.3f9a1c.js», rồi cho cache một năm. Nội dung đổi thì tên cũng đổi, nên bạn không bao giờ phải xoá cache.

! Đừng để CDN cache trang có thông tin riêng. Trang cá nhân phải có «Cache-Control: private, no-store».`],
      v: ['net', { title: 'Khách ở Hà Nội, server gốc ở California', nodes: { u: [-210, 60, 'phone', 'Khách 1'], v: [-150, -90, 'phone', 'Khách 2'], c: [10, 10, 'server', 'CDN Hà Nội', '#fbe3d3'], o: [210, -50, 'server', 'Server gốc'] }, links: ['u-c', 'v-c', 'c-o'], frames: [
        { p: [['u>c', 'logo.png?', 'ask']], hot: 'c', run: ['u-c'], n: 'Khách 1 hỏi CDN ở ngay trong thành phố.', kv: [['Mất', '5 ms'], ['CDN giữ', 'chưa có gì']] },
        { p: [['c>o', 'logo.png?', 'ask']], hot: 'o', run: ['c-o'], n: '**Miss**: CDN chưa có nên phải sang California lấy.', kv: [['Mất', '205 ms', 1], ['CDN giữ', 'chưa có gì']] },
        { p: [['u', 'logo.png', 'ans']], hot: 'c', run: ['u-c'], n: 'CDN trả cho khách 1 và giữ lại một bản.', kv: [['Mất', '205 ms'], ['CDN giữ', 'logo.png', 1]] },
        { p: [['v', 'logo.png', 'safe']], hot: 'c v', run: ['v-c'], n: '**Hit**: khách 2 nhận được ngay, còn server gốc không hề biết có khách này.', kv: [['Mất', '5 ms', 1], ['CDN giữ', 'logo.png']] }] }] },
    { t: 'Một địa chỉ IP có mặt ở nhiều nơi', s: 'Anycast', g: 'c', d: [`
«1.1.1.1» có mặt ở hàng trăm thành phố mà vẫn chỉ là **một** địa chỉ IP. Làm được vậy là nhờ nhiều nơi cùng **báo một prefix** qua BGP. Mỗi mạng tự chọn đường “gần” nhất, nên khách ở đâu thì tới nơi gần đó.

Kỹ thuật này gọi là **anycast**. DNS root, CDN và các dịch vụ chống DDoS đều dùng nó. Khi một nơi hỏng, nơi đó ngừng báo prefix và BGP tự dẫn khách sang nơi kế tiếp.

“Gần” ở đây là gần **theo đường BGP** chứ không phải theo cây số. Thỉnh thoảng khách ở Hà Nội lại được dẫn sang Singapore, vì hợp đồng giữa các nhà mạng là như vậy.`, from(rfcs(4786, 'BCP 126, anycast', 9111, 'cache của HTTP'), links('https://www.cloudflare.com/learning/cdn/glossary/anycast-network/', 'Cloudflare: anycast', 'https://nginx.org/en/docs/http/load_balancing.html', 'nginx: load balancing'))],
      v: ['net', { title: 'Cùng hỏi 1.1.1.1', nodes: { a: [-210, -70, 'phone', 'Hà Nội'], b: [-210, 84, 'phone', 'Paris'], h: [150, -110, 'db', '1.1.1.1 Hà Nội'], s: [206, 0, 'db', '1.1.1.1 Singapore'], p: [150, 110, 'db', '1.1.1.1 Paris'], m: [-20, 0, 'cloud', 'BGP'] }, links: ['a-m', 'b-m', 'm-h', 'm-s', 'm-p'], modes: [
        { name: 'Mọi nơi khoẻ', frames: [{ run: ['a-m', 'm-h', 'b-m', 'm-p'], hot: 'h p', n: 'Mỗi người tới nơi gần mình. Hai người dùng cùng một địa chỉ mà gặp hai máy khác nhau.' }] },
        { name: 'Hà Nội hỏng', frames: [{ run: ['a-m', 'm-s', 'b-m', 'm-p'], cut: ['m-h'], dim: 'h', hot: 's p', n: 'Hà Nội ngừng báo prefix, BGP dẫn khách sang Singapore, và không ai phải đổi gì.' }] }] }] }],
  quiz: [
    { q: 'Mỗi lần cập nhật app là có vài khách gặp lỗi 502, dù lúc nào cũng còn ít nhất hai server chạy. Vì sao?', a: ['Load balancer bị quá tải trong lúc cập nhật', 'Server bị tắt khi chưa làm xong yêu cầu', 'Trình duyệt của khách còn giữ bản app cũ'], c: 1, w: 'Phải rút server khỏi danh sách trước, chờ nó làm xong rồi mới tắt. App cũng phải nghe SIGTERM thay vì thoát ngay.' },
    { q: 'Ba app server đều khoẻ mà cả trang vẫn sập, vì máy chạy load balancer bị hỏng. Lần sau tránh bằng cách nào?', a: ['Thêm app server thứ tư để dự phòng', 'Chạy hai load balancer chung một địa chỉ', 'Cho health check hỏi thăm các app dày hơn'], c: 1, w: 'Máy chính hỏng thì máy kia nhận lấy địa chỉ sau vài giây (VRRP, chương 16). Bộ phận nào chỉ có một bản thì đều có thể kéo sập cả hệ thống.' },
    { q: 'Vì sao CDN làm trang nhanh hơn?', a: ['Vì nó đứng gần khách hơn', 'Vì nó có CPU mạnh hơn', 'Vì nó bỏ bớt lớp TLS'], c: 0, w: 'Bản sao ở gần nên mỗi lượt đi về đều ngắn lại.' },
    { q: 'Anycast hoạt động nhờ giao thức nào?', a: ['DHCP', 'BGP', 'ARP'], c: 1, w: 'Nhiều nơi cùng báo một prefix qua BGP.' },
    { q: 'Server chặn IP nào gọi quá 100 lượt mỗi phút. Sau khi đặt load balancer tầng 7 ở trước thì mọi khách đều bị chặn. Vì sao?', a: ['Load balancer gửi mỗi yêu cầu hai lần', 'Server thấy mọi khách chung một địa chỉ', 'Health check gọi vượt quá 100 lượt rồi'], c: 1, w: 'Đó là địa chỉ của load balancer. Địa chỉ thật nằm trong «X-Forwarded-For», bạn đọc phần do load balancer của mình thêm vào, đừng tin phần khách tự gửi.' }]
},
{
  id: 'container', name: 'Mạng của container', sum: 'Tự dựng mạng của Docker bằng vài lệnh Linux, rồi nhìn sang Kubernetes.',
  steps: [
    { t: 'Container có mạng riêng nhờ đâu', s: 'Namespace', g: 'c', d: [`
Suốt khoá này bạn đã dùng «ip netns» để tạo ra những “máy” trong lab, và Docker cũng dùng đúng cách đó. Mạng của container gồm bốn phần mà bạn đều đã học:

- **Network namespace** cho container card mạng, bảng định tuyến và firewall riêng.
- **veth** là sợi dây ảo, một đầu trong container, một đầu ở ngoài.
- **bridge** là switch ảo nối các đầu dây lại (chương 6).
- **NAT** để container ra được Internet, và để mở cổng cho bên ngoài (chương 14).

Khi bạn gõ «docker run -p 8080:80», Docker chỉ thêm một luật **đổi địa chỉ đích**, để ai tới cổng 8080 của máy thì được chuyển vào cổng 80 của container.

! Container không phải máy ảo. Nó là một chương trình bình thường của máy chủ, chỉ được cho nhìn thấy một bộ mạng và một bộ tệp riêng. Vì vậy «localhost» trong container là **chính container đó**, không phải máy chủ.`],
      v: ['net', { title: 'Một máy chủ, hai container', size: [92, 72], walls: [[56, 8, 330, 260, 'Máy chủ', C.stone]], nodes: { i: [-236, -84, 'cloud', 'Internet'], h: [-84, -20, 'router', 'NAT'], b: [54, 40, 'switch', 'bridge'], a: [150, -56, 'server', 'web'], d: [200, 66, 'db', 'data'] }, links: ['i-h', 'h-b', 'b-a', 'b-d'], frames: [
        { p: [['a>b', 'tới data', 'eth']], run: ['b-a', 'b-d'], hot: 'd', n: '**Container với container** đi qua bridge, không ra khỏi máy.', kv: [['Nguồn', '172.17.0.2'], ['Đích', '172.17.0.3']] },
        { p: [['h>i', 'từ IP máy chủ', 'ask']], run: ['i-h', 'h-b', 'b-a'], hot: 'h', n: '**Ra Internet** thì NAT thay địa chỉ nguồn bằng IP của máy chủ.', kv: [['Nguồn', '172.17.0.2 → 203.0.113.10', 1], ['Đích', '198.51.100.7']] },
        { p: [['i>h', 'tới :8080', 'ans']], run: ['i-h', 'h-b', 'b-a'], hot: 'a', n: '**Từ ngoài vào** thì luật «-p 8080:80» đổi **đích** thành container web.', kv: [['Nguồn', '198.51.100.9'], ['Đích', '203.0.113.10:8080 → 172.17.0.2:80', 1]] }] }] },
    { t: 'Lab: tự làm “docker run -p”', s: 'Lab: docker tự chế', g: 'm', d: [`
Lab này không cần cài Docker. Nó tạo bridge, hai “container”, rồi mở cổng 8080 bằng một luật NAT:`, bash({ title: 'Container tự chế', solo: 1, run: 'data gọi web: Chào từ web\nmở cổng 8080: Chào từ web' })`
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
# đợi server chạy lên
until nc -z 172.30.0.2 80; do sleep .2; done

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
Vì ta gọi thử ngay trên máy chủ nên luật nằm ở «output». Docker thật đặt thêm một luật y như vậy ở «prerouting» cho khách từ ngoài tới.`] },
    { t: 'Cổng mở bằng -p đi vòng qua firewall', s: '-p và firewall', g: 'v', d: [`
Lỗi này đã làm nhiều người mất dữ liệu. Bạn bật ufw (chương 31) trên server, chỉ mở cổng 22 và 443, rồi chạy cơ sở dữ liệu bằng «docker run -p 5432:5432». Xem «ufw status» thì cổng 5432 vẫn đóng, vậy mà cả Internet vào được cơ sở dữ liệu của bạn.

Nguyên nhân là luật của Docker được xét **trước**. Gói vừa vào tới máy đã bị đổi đích thành container, nên từ đó nó chỉ **đi ngang qua** máy chủ. Còn luật bạn viết trong ufw chỉ xét những gói **gửi cho** chính máy chủ.

Lab này dựng đúng tình huống đó. Luật «input» chỉ mở cổng 22, còn cổng 8080 được chuyển vào container giống như «-p 8080:80»:`, bash({ title: 'Cùng một firewall, hai kết quả', solo: 1, run: 'chương trình thường, 9090: bị chặn\ncontainer mở bằng -p, 8080: vào được' })`
for n in out host web; do sudo ip netns add $n; done
sudo ip link add e0 netns out type veth peer name e0 netns host
sudo ip link add c0 netns host type veth peer name e0 netns web
sudo ip -n out addr add 10.1.0.2/24 dev e0
sudo ip -n host addr add 10.1.0.1/24 dev e0
sudo ip -n host addr add 172.17.0.1/24 dev c0
sudo ip -n web addr add 172.17.0.2/24 dev e0
for x in "out e0" "host e0" "host c0" "web e0"; do
  set -- $x; sudo ip -n $1 link set dev $2 up
done
sudo ip -n web route add default via 172.17.0.1
sudo ip netns exec host sysctl -qw net.ipv4.ip_forward=1

sudo ip netns exec host nft -f - << 'EOF'
table inet fw {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    tcp dport 22 accept
  }
}
table ip docker {
  chain pre {
    type nat hook prerouting priority -100;
    tcp dport 8080 dnat to 172.17.0.2:80
  }
}
EOF
sudo ip netns exec host python3 -m http.server 9090 \
  -b 0.0.0.0 > /dev/null 2>&1 & a=$!
sudo ip netns exec web python3 -m http.server 80 \
  -b 0.0.0.0 > /dev/null 2>&1 & b=$!
# đợi server trong container chạy lên
until sudo ip netns exec host nc -z 172.17.0.2 80
do sleep .2; done

try() {
  sudo ip netns exec out timeout 2 nc -z 10.1.0.1 $2 \
    && echo "$1, $2: vào được" || echo "$1, $2: bị chặn"
}
try "chương trình thường" 9090
try "container mở bằng -p" 8080
sudo kill $a $b
for n in out host web; do sudo ip netns del $n; done`, `
Có ba cách tránh:

- Nếu app cũng chạy trong Docker, bạn cho cả hai vào chung một mạng tạo bằng «docker network create» rồi **bỏ hẳn** «-p». Container trong mạng đó gọi được nhau bằng tên.
- Nếu chỉ chương trình trên cùng máy cần dùng, bạn viết «-p 127.0.0.1:5432:5432».
- Đặt thêm một lớp firewall **ở ngoài** máy, như security group của cloud (chương 33).`, from(links('https://docs.docker.com/engine/network/packet-filtering-firewalls/', 'Docker: firewall và ufw'))],
      v: ['net', { title: 'Gói đi tới đâu thì bị xét?', size: [96, 74], walls: [[52, 10, 322, 268, 'Máy chủ', C.stone]], nodes: { i: [-240, -96, 'cloud', 'Internet'], n: [-106, -24, 'router', 'NAT'], f: [28, 50, 'wall', 'input (ufw)'], a: [172, 122, 'server', 'cổng 9090'], c: [164, -96, 'server', 'container', '', 1] }, links: ['i-n', 'n-f', 'f-a', 'n-c'], modes: [
        { name: 'Cổng 9090', frames: [{ p: [['n>f', '', 'bad']], run: ['i-n'], cut: ['f-a'], hot: 'f', tag: { f: ['chặn :9090', 'bad'] }, n: 'Docker không có luật cho cổng 9090, nên gói này là gửi cho máy chủ. Nó gặp luật «input» và bị chặn.' }] },
        { name: 'Cổng 8080', frames: [{ p: [['n>c', 'tới 172.17.0.2:80', 'eth', 'trên']], run: ['i-n', 'n-c'], hot: 'c', tag: { f: ['không được hỏi tới', 'idle'] }, n: 'Đích bị đổi thành container ngay từ cửa. Gói rẽ sang nhánh khác và không bao giờ gặp luật «input».' }] }] }] },
    { t: 'Mỗi Pod trong Kubernetes có một IP riêng', s: 'Kubernetes', g: 'k', d: [`
Kubernetes chạy container trên nhiều máy. Nó đặt ra một luật đơn giản: **mỗi Pod có một IP riêng, và mọi Pod gọi được nhau không qua NAT**, dù nằm ở máy nào. Để làm được điều đó, có bốn khái niệm bạn nên biết:

- **CNI** là plugin biến luật trên thành sự thật, như Cilium hay Calico.
- **Service** là một địa chỉ **ổn định** đứng trước cả nhóm Pod, kèm một tên trong DNS nội bộ. Bạn cần nó vì Pod sinh ra rồi mất đi, IP đổi liên tục. Kiểu mặc định là **ClusterIP**, chỉ gọi được từ trong cụm. Muốn bên ngoài vào thì có **NodePort** (mở một cổng trên mọi máy) và **LoadBalancer** (nhờ cloud dựng thêm một load balancer).
- **Gateway API** (và Ingress đời trước) đưa HTTP từ ngoài vào đúng Service.
- **NetworkPolicy** là firewall giữa các Pod.

! Mặc định **mọi Pod nói chuyện được với nhau**. Bạn phải tự thêm NetworkPolicy, và CNI phải hỗ trợ thì nó mới có tác dụng.

Ingress vẫn dùng được nhưng không được phát triển thêm nữa, riêng bộ **ingress-nginx** của cộng đồng đã ngừng bảo trì từ tháng 3/2026. Vì vậy dự án mới nên dùng Gateway API.`],
      v: ['net', { title: 'Từ ngoài vào một Pod', size: [88, 68], nodes: { i: [-232, -70, 'cloud', 'Internet'], g: [-112, 0, 'lb', 'Gateway'], s: [16, 0, 'shop', 'Service'], a: [96, -116, 'server', '10.4.1.7'], b: [226, 0, 'server', '10.4.2.3'], c: [96, 116, 'server', '10.4.2.9'] }, links: ['i-g', 'g-s', 's-a', 's-b', 's-c'], frames: [
        { p: [['i>g', 'tiembanh.example', 'eth']], run: ['i-g'], hot: 'g', n: 'Gateway nhận HTTPS rồi xem tên miền và đường dẫn.' },
        { p: [['g>s', 'web:80', 'eth']], run: ['g-s'], hot: 's', n: 'Gateway chuyển tới Service «web». Địa chỉ này không đổi dù Pod thay liên tục.' },
        { p: [['s>b', '10.4.2.3', 'eth']], run: ['s-b'], hot: 'b', n: 'Service chọn một Pod còn sống.' },
        { cut: ['s-b'], dim: 'b', run: ['s-a', 's-c'], hot: 'a c', n: 'Pod đó bị thay. Danh sách phía sau Service tự cập nhật nên bên gọi không biết gì.' }] }] },
    { t: 'Nối Pod ở hai máy bằng VXLAN', s: 'VXLAN', g: 'c', d: [`
Pod ở máy 1 gọi Pod ở máy 2, nhưng router ở giữa không hề biết dải IP của Pod. Một cách giải quyết là **bọc**, tức là lấy cả frame của Pod bỏ vào một gói UDP giữa hai máy thật. Đó là **VXLAN**, dùng cổng UDP 4789.

Bạn đã gặp ý này ở VPN, chỉ khác là VXLAN **không mã hoá**, nó chỉ để đi nhờ.

Lớp bọc tốn khoảng **50 byte**, nên MTU bên trong phải là 1.450. Quên chỉnh thì bạn lại gặp cảnh “trang nhỏ được, trang lớn treo” ở chương 12.

Ô VNI dài 24 bit nên cho khoảng 16 triệu mạng ảo, trong khi VLAN chỉ có 4.094.`, from(rfcs(7348, 'VXLAN'), links('https://kubernetes.io/docs/concepts/services-networking/', 'Kubernetes: mạng', 'https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/', 'Kubernetes: ngừng ingress-nginx', 'https://docs.docker.com/engine/network/', 'Docker: mạng'))],
      v: ['fields', { title: 'Frame của Pod nằm trong gói UDP', wide: 100, h: 60, rows: [
        ['Ethernet', 28, 'máy 1 → máy 2', 'Lớp ngoài: MAC của hai máy thật.', 'plain', '14 byte'],
        ['IP', 36, '10.0.0.1 → 10.0.0.2', 'Lớp ngoài: IP của hai máy thật. Router ở giữa chỉ nhìn ô này.', 'plain', '20 byte'],
        ['UDP', 18, 'cổng 4789', 'Đi nhờ trên UDP.', 'plain', '8 byte'],
        ['VXLAN', 18, 'VNI 42', 'Số của mạng ảo. Cùng số thì cùng mạng.', 'ask', '8 byte'],
        ['Ethernet', 28, 'Pod A → Pod B', 'Lớp trong: frame gốc của Pod, giữ nguyên.', 'eth', '14 byte', 'Ethernet của Pod'],
        ['IP', 36, '10.4.1.7 → 10.4.2.3', 'Lớp trong: IP của hai Pod.', 'ip', '20 byte', 'IP của Pod'],
        ['Dữ liệu', 36, 'HTTP', 'Thứ ứng dụng thật sự gửi.', 'data', 'tối đa 1.430 byte']] }] }],
  quiz: [
    { q: 'Server đã bật ufw, chỉ mở cổng 22 và 443. Bạn chạy «docker run -p 6379:6379 redis», vài hôm sau dữ liệu trong Redis bị người lạ xoá sạch. Họ vào bằng đường nào?', a: ['Qua cổng 22, vì đoán được mật khẩu SSH', 'Qua cổng 6379, vì Docker đi vòng qua ufw', 'Qua cổng 443, vì trang web có lỗ hổng'], c: 1, w: 'Gói tới container không đi qua luật của ufw, nên cổng 6379 mở cho cả Internet. Chỉ app trên cùng máy cần Redis thì viết «-p 127.0.0.1:6379:6379», hoặc bỏ «-p» và cho cả hai vào chung một mạng Docker.' },
    { q: '«docker run -p 8080:80» thực chất là gì?', a: ['Một card mạng mới cho container', 'Một luật NAT đổi địa chỉ đích', 'Một đường hầm VPN vào container'], c: 1, w: 'Ai tới cổng 8080 thì được chuyển vào cổng 80 của container.' },
    { q: 'Vì sao cần Service trong Kubernetes?', a: ['Vì IP của Pod đổi liên tục', 'Vì Pod không có IP nào cả', 'Vì Pod cần được mã hoá'], c: 0, w: 'Service cho bạn một địa chỉ và một tên không thay đổi.' },
    { q: 'Mặc định trong Kubernetes, Pod nào gọi được Pod nào?', a: ['Chỉ các Pod trên cùng một máy', 'Mọi Pod gọi được nhau', 'Không Pod nào gọi được Pod khác'], c: 1, w: 'Muốn chặn thì bạn phải viết NetworkPolicy.' },
    { q: 'App trong container gọi «localhost:5432», còn PostgreSQL chạy ở một container khác. Kết quả là «Connection refused». Vì sao?', a: ['PostgreSQL chưa mở cổng ra ngoài máy chủ', '«localhost» là chính container của app', 'Hai container không bao giờ gọi được nhau'], c: 1, w: 'Mỗi container có loopback riêng, mà trong container của app thì không có PostgreSQL. Bạn phải gọi bằng tên hoặc IP của container kia, đi qua bridge.' }]
},
{
  id: 'mang-di-dong', name: 'Mạng di động 4G và 5G', sum: 'Đường đi qua trạm phát, và app lúc sóng yếu.',
  steps: [
    { t: 'Đường đi từ điện thoại qua trạm phát', s: 'Qua trạm phát', g: 'c', d: [`
Ra khỏi tiệm, điện thoại mất Wi-Fi và chuyển sang mạng di động. App không thấy gì khác, vì bên trên vẫn là IP, TCP và DNS như cũ. Khác biệt nằm ở đoạn đầu của đường đi, gồm ba phần:

- **Trạm phát** quyết định máy nào được gửi, vào lúc nào, trên tần số nào. Nhờ có người xếp lượt, hàng trăm máy dùng chung một trạm mà không phải tranh nhau như ở Wi-Fi (chương 9).
- **SIM** giữ một khoá bí mật mà nhà mạng cũng có. Nhờ khoá này, nhà mạng biết chắc bạn là ai. Từ 3G trở đi, điện thoại cũng kiểm tra lại được trạm phát có đúng là của nhà mạng không.
- **Lõi mạng** cấp địa chỉ IP cho điện thoại, và là cửa ra Internet.

Trạm phát không xem gói của bạn định đi đâu. Nó bọc cả gói vào một đường hầm tên là **GTP** rồi gửi về lõi mạng, giống cách VPN bọc gói ở chương 32, chỉ khác là bản thân GTP không mã hoá.

~ Giống như bưu phẩm của cả vùng đều gom về một kho rồi mới đi tiếp. Người nhận chỉ thấy địa chỉ của kho, không biết kiện hàng được gửi từ quận nào.

Vì cửa ra nằm ở lõi mạng nên những trang đoán vị trí theo IP hay đoán sai khi bạn dùng 4G. Bạn đang ở Cần Thơ mà trang web tưởng là Thành phố Hồ Chí Minh là chuyện bình thường.`, from(links('https://www.3gpp.org/technologies/5g-system-overview', '3GPP: tổng quan hệ thống 5G'))],
      v: ['net', { title: 'Bật 4G rồi mở trang của tiệm', nodes: { p: [-216, -76, 'phone', 'Điện thoại'], c: [-72, -20, 'cell', 'Trạm phát'], k: [74, 40, 'router', 'Lõi mạng'], w: [216, 98, 'server', 'Web server'] }, links: ['p-c', 'c-k', 'k-w'], frames: [
        { p: [['p>c', 'xác nhận', 'ask']], run: ['p-c', 'c-k'], hot: 'k', n: 'Điện thoại và nhà mạng kiểm tra lẫn nhau bằng khoá bí mật nằm trong SIM.', kv: [['IP của điện thoại', 'chưa có']] },
        { p: [['c>k', 'IP 100.64.7.20', 'ans']], run: ['p-c', 'c-k'], hot: 'p', n: 'Lõi mạng cấp cho điện thoại một địa chỉ. Đây là địa chỉ dùng sau CGNAT, bạn đã gặp ở chương 14.', kv: [['IP của điện thoại', '100.64.7.20', 1]] },
        { p: [['c>k', 'bọc trong GTP', 'data']], run: ['p-c', 'c-k'], hot: 'c', n: 'Trạm phát bọc gói của bạn lại rồi đưa về lõi mạng, dù lõi mạng có khi nằm ở thành phố khác.', kv: [['IP của điện thoại', '100.64.7.20']] },
        { p: [['k>w', 'gói đã đổi nguồn', 'eth']], run: ['k-w'], hot: 'w', n: 'Lõi mạng mở lớp bọc, đổi địa chỉ nguồn rồi mới thả gói ra Internet. Web server chỉ thấy địa chỉ của nhà mạng.', kv: [['IP của điện thoại', '100.64.7.20'], ['Web server thấy', '203.0.113.9:40210', 1]] }] }] },
    { t: 'Đổi trạm phát thì giữ IP, rời Wi-Fi thì đổi IP', s: 'Đổi trạm, rời Wi-Fi', g: 'c', d: [`
Ngồi xe buýt đi qua cả chục trạm phát mà nhạc vẫn phát đều, trong khi chỉ cần bước ra khỏi cửa nhà là bản tải về bị hỏng. Hai lần đổi sóng đó khác nhau ở **địa chỉ IP**:

- Khi đi **từ trạm này sang trạm khác** (gọi là handover), lõi mạng chỉ nối lại đường hầm sang trạm mới. Địa chỉ của điện thoại nằm ở lõi mạng nên không đổi, và mọi kết nối TCP vẫn sống.
- Khi đi **từ Wi-Fi sang 4G**, điện thoại dùng một card mạng khác, với địa chỉ khác. Kết nối TCP gắn liền với địa chỉ cũ (chương 19) nên phải mở lại từ đầu.

App phải chuẩn bị cho trường hợp thứ hai:

- Khi tải tệp lớn, app nhớ mình đã nhận tới byte nào rồi xin tiếp bằng header «Range: bytes=5000-». Server trả về mã **206** kèm phần còn thiếu.
- Nếu server có HTTP/3 thì nên dùng, vì QUIC giữ được kết nối khi IP thay đổi (chương 23).
- Đừng dựa vào địa chỉ IP để nhận ra khách. Một người có thể đổi vài địa chỉ trong một buổi chiều, còn cả nghìn người lại có thể chung một địa chỉ vì CGNAT.`],
      v: ['net', { title: 'Đang tải tệp thì đổi sóng', size: [96, 74], nodes: { p: [-226, 12, 'phone', 'Điện thoại'], a: [-84, -108, 'cell', 'Trạm 1'], b: [-34, 10, 'cell', 'Trạm 2'], h: [-84, 126, 'ap', 'Wi-Fi nhà'], k: [96, -66, 'router', 'Lõi mạng'], w: [226, 34, 'server', 'Server'] }, links: ['p-a', 'p-b', 'p-h', 'a-k', 'b-k', 'k-w', 'h-w'], modes: [
        { name: 'Đổi trạm', frames: [
          { run: ['p-a', 'a-k', 'k-w'], hot: 'a', dim: 'h', n: 'Điện thoại đang tải tệp qua trạm 1.', kv: [['IP của điện thoại', '100.64.7.20'], ['Kết nối TCP', 'đang tải']] },
          { run: ['p-b', 'b-k', 'k-w'], hot: 'b', dim: 'h', n: 'Xe chạy sang vùng của trạm 2. Lõi mạng chuyển đường hầm sang trạm mới, địa chỉ vẫn như cũ nên tệp tải tiếp.', kv: [['IP của điện thoại', '100.64.7.20'], ['Kết nối TCP', 'vẫn sống', 1]] }] },
        { name: 'Rời Wi-Fi', frames: [
          { run: ['p-h', 'h-w'], hot: 'h', n: 'Điện thoại đang tải tệp qua Wi-Fi ở nhà.', kv: [['IP của điện thoại', '192.168.1.20'], ['Kết nối TCP', 'đang tải']] },
          { run: ['p-a', 'a-k', 'k-w'], cut: ['p-h'], hot: 'a', n: 'Ra khỏi nhà là sang card mạng khác, địa chỉ khác. Server không nhận ra kết nối cũ nên app phải kết nối lại.', kv: [['IP của điện thoại', '100.64.7.20', 1], ['Kết nối TCP', 'đã hỏng', 1]] }] }] }] },
    { t: 'Vào trang IPv4 từ mạng chỉ có IPv6', s: 'Mạng chỉ có IPv6', g: 'c', d: [`
Nhà mạng có hàng chục triệu thuê bao mà IPv4 thì đã hết, nên nhiều nơi chỉ cấp cho điện thoại **một địa chỉ IPv6** (chương 15). Để máy vẫn vào được những trang chỉ có IPv4, họ đặt thêm hai bộ chuyển đổi:

- **DNS64** lo phần tên. Gặp một tên chỉ có địa chỉ IPv4, nó **ghép** địa chỉ đó vào cuối một dải IPv6 đặc biệt rồi trả về.
- **NAT64** lo phần gói. Gói nào gửi tới dải đặc biệt đó thì nó tách địa chỉ IPv4 ra, rồi gửi tiếp bằng IPv4.

Ghép chỉ là một phép cộng, vì dải «64:ff9b::» để trống bốn byte cuối cho địa chỉ IPv4:`, python({ title: 'DNS64 ghép địa chỉ thế nào', solo: 1, run: '64:ff9b::cb00:710a' })`
from ipaddress import ip_address

prefix = int(ip_address("64:ff9b::"))
old = int(ip_address("203.0.113.10"))
print(ip_address(prefix + old))`, `
Bốn byte cuối «cb00:710a» chính là 203.0.113.10 viết bằng hex.

App gọi bằng **tên miền** thì không cần biết gì về chuyện này. Còn app ghi cứng «203.0.113.10» thì không hỏi DNS, nên không ai ghép địa chỉ giúp, và gói không có đường đi. Nhiều điện thoại có thêm một bộ chuyển đổi ngay trong máy (**464XLAT**) để đỡ cho những app như vậy, nhưng bạn đừng trông vào nó.

! Apple đòi mọi app trên App Store phải chạy được ở mạng chỉ có IPv6. Nếu app dùng URLSession và gọi bằng tên miền thì bạn đã đạt.`, from(rfcs(6146, 'NAT64', 6147, 'DNS64', 6877, '464XLAT'), links('https://developer.apple.com/support/ipv6', 'Apple: hỗ trợ mạng chỉ có IPv6'))],
      v: ['ladder', { title: 'Server chỉ có IPv4', cols: [['App', 'phone'], ['DNS64', 'db'], ['NAT64', 'router'], ['Server', 'server']], modes: [
        { name: 'Gọi bằng tên', rows: [
          [0, 1, 'địa chỉ IPv6?', 'ask', 'Máy chỉ có IPv6 nên hỏi địa chỉ IPv6 của «tiembanh.example».'],
          [1, 0, '64:ff9b::cb00:710a', 'ans', 'Tên này chỉ có 203.0.113.10, nên DNS64 ghép ra một địa chỉ IPv6 cho máy dùng.'],
          [0, 2, 'gói IPv6', 'eth', 'App gửi đi như với mọi địa chỉ IPv6 khác.'],
          [2, 3, 'gói IPv4', 'ip', 'NAT64 tách ra 203.0.113.10 rồi gửi tiếp bằng IPv4.'],
          [3, 2, 'trả lời', 'ip', 'Server chỉ thấy một khách dùng IPv4 bình thường.'],
          [2, 0, 'trả lời', 'eth', 'NAT64 đổi ngược lại thành IPv6 cho điện thoại.']] },
        { name: 'Ghi cứng IPv4', rows: [
          [0, 0, 'gọi 203.0.113.10', 'amber', 'App ghi sẵn địa chỉ trong code nên bỏ qua bước hỏi tên.'],
          [0, 0, 'không có đường đi', 'bad', 'Máy không có địa chỉ IPv4 nào, nên lệnh gọi hỏng ngay với lỗi **Network is unreachable**.']] }] }] },
    { t: 'Gom các lượt gửi để đỡ hao pin', s: 'Đỡ hao pin', g: 'c', d: [`
Bộ thu phát sóng là một trong những bộ phận ngốn pin nhất của điện thoại, nên hễ hết việc là nó đi ngủ. Tuy nhiên nó không ngủ ngay mà **thức chờ thêm khoảng mười giây**, phòng khi còn dữ liệu tới. Khoảng chờ này dài bao lâu là do nhà mạng đặt.

Cách ngủ đó kéo theo hai chuyện:

- Gửi một gói bé tí cũng tốn trọn một lần thức chờ. App gửi vị trí 15 giây một lần thì bộ thu phát phải thức tới hai phần ba thời gian.
- Yêu cầu đầu tiên sau lúc nghỉ chậm hơn những yêu cầu sau, vì phải đánh thức bộ thu phát trước.

Đoạn code này tính xem trong mười phút, bộ thu phát phải thức bao lâu:`, python({ title: 'Mười phút, hai cách gửi', solo: 1, run: 'cứ 15 giây một lần: thức 400 giây\ngom lại, 5 phút một lần: thức 20 giây' })`
TAIL = 10        # gửi xong còn thức chờ 10 giây

def awake(times):
    total = until = 0
    for t in times:
        total += t + TAIL - max(until, t)
        until = t + TAIL
    return total

often = awake(range(0, 600, 15))
rarely = awake(range(0, 600, 300))
print(f"cứ 15 giây một lần: thức {often} giây")
print(f"gom lại, 5 phút một lần: thức {rarely} giây")`, `
Những việc không gấp như gửi số liệu hay đồng bộ ảnh thì bạn nên gom lại. Hệ điều hành cũng làm hộ được. Trên iPhone, bạn đặt «isDiscretionary» cho URLSession chạy nền, còn trên Android thì có WorkManager.`, from(links('https://developer.android.com/training/connectivity/network-access-optimization', 'Android: giảm hao pin khi dùng mạng'))],
      v: ['timeline', { title: 'Bộ thu phát trong nửa phút', unit: 'giây', keys: { run: 'Đang gửi', block: 'Thức chờ', other: 'Ngủ' }, modes: [
        { name: 'Cứ 15 giây', note: 'Mỗi lần chỉ gửi trong một giây mà phải thức tới mười một giây.', lanes: [{ n: 'Bộ thu phát', segs: [[0, 1, '', 'run'], [1, 10, 'thức chờ', 'block'], [11, 4, 'ngủ', 'other'], [15, 1, '', 'run'], [16, 10, 'thức chờ', 'block'], [26, 4, 'ngủ', 'other']] }] },
        { name: 'Gom vào một lần', note: 'Gửi chung hai lần làm một, bộ thu phát ngủ thêm được mười một giây. Gom càng nhiều thì càng đỡ tốn pin.', lanes: [{ n: 'Bộ thu phát', segs: [[0, 1, '', 'run'], [1, 10, 'thức chờ', 'block'], [11, 19, 'ngủ', 'other']] }] }] }] },
    { t: 'Giữ app dùng được khi sóng yếu', s: 'Khi sóng yếu', g: 'm', d: [`
Trong thang máy hay dưới hầm gửi xe, yêu cầu của app sẽ hỏng. Chuyện này xảy ra hằng ngày, nên app phải được viết để chịu được nó:

- **Đặt thời hạn vừa phải.** URLSession mặc định chờ 60 giây, quá lâu với một người đang đứng đợi.
- **Thử lại thưa dần**, chẳng hạn sau 1, 2, 4 rồi 8 giây, và cộng thêm một khoảng **ngẫu nhiên**.
- **Chỉ tự gửi lại khi gửi hai lần cũng không sao.** «GET» thì được. Còn đặt bánh thì mỗi đơn phải kèm một mã riêng, để server nhận ra đơn nào đã có rồi (chương 25).
- **Đừng hỏi “có mạng không” rồi mới gửi.** Sóng có thể mất ngay sau câu hỏi đó. Bạn cứ gửi rồi xử lý khi hỏng, hoặc bật «waitsForConnectivity» để URLSession tự đợi tới khi có mạng.

Khoảng ngẫu nhiên quan trọng hơn người ta tưởng. Khi server sập, cả nghìn máy cùng hỏng một lúc, rồi lại cùng thử lại một lúc:`, python({ title: 'Lúc đông nhất có bao nhiêu máy cùng gọi', solo: 1, run: 'không ngẫu nhiên: 1000 máy\ncó ngẫu nhiên: 154 máy' })`
from collections import Counter
from random import Random

def busiest(jitter):
    dice, calls = Random(1), Counter()
    for phone in range(1000):
        t = 0
        for wait in [1, 2, 4, 8, 16]:
            t += dice.uniform(0, wait) if jitter else wait
            calls[int(t * 10)] += 1    # từng 0,1 giây
    return max(calls.values())

print("không ngẫu nhiên:", busiest(False), "máy")
print("có ngẫu nhiên:", busiest(True), "máy")`, `
Muốn thử app trong cảnh này, bạn dùng **Network Link Conditioner** của Apple, hoặc phần giới hạn tốc độ trong tab Network của trình duyệt.`],
      v: ['timeline', { title: 'Ba máy cùng hỏng ở giây 0', unit: 'giây', keys: { run: 'Gọi server', wait: 'Đang đợi' }, modes: [
        { name: 'Cùng một nhịp', note: 'Lần nào ba máy cũng gọi cùng lúc. Server vừa dậy đã phải đỡ tất cả nên lại sập.', lanes: ['Máy của Lan', 'Máy của Minh', 'Máy của An'].map(n => ({ n, segs: [[0, 1, '', 'wait'], [1, .4, '', 'run'], [1.4, 2, '', 'wait'], [3.4, .4, '', 'run'], [3.8, 4, '', 'wait'], [7.8, .4, '', 'run']] })) },
        { name: 'Cộng ngẫu nhiên', note: 'Mỗi máy đợi một khoảng khác nhau nên server chỉ phải trả lời từng máy một.', lanes: [
          { n: 'Máy của Lan', segs: [[0, .4, '', 'wait'], [.4, .4, '', 'run'], [.8, 1.7, '', 'wait'], [2.5, .4, '', 'run'], [2.9, 2.4, '', 'wait'], [5.3, .4, '', 'run']] },
          { n: 'Máy của Minh', segs: [[0, .9, '', 'wait'], [.9, .4, '', 'run'], [1.3, .7, '', 'wait'], [2, .4, '', 'run'], [2.4, 3.6, '', 'wait'], [6, .4, '', 'run']] },
          { n: 'Máy của An', segs: [[0, 1.4, '', 'wait'], [1.4, .4, '', 'run'], [1.8, 1.3, '', 'wait'], [3.1, .4, '', 'run'], [3.5, 3.3, '', 'wait'], [6.8, .4, '', 'run']] }] }] }] }],
  quiz: [
    { q: 'Bạn ngồi xe buýt nghe nhạc trực tuyến bằng 4G, đi qua năm trạm phát mà nhạc không ngắt. Vì sao?', a: ['Trạm nào cũng cấp IP mới rất nhanh', 'Đổi trạm không làm đổi địa chỉ IP', 'App đã tải sẵn cả album từ trước'], c: 1, w: 'Địa chỉ IP nằm ở lõi mạng, và lõi mạng chỉ nối đường hầm sang trạm mới. Server và kết nối TCP không hề biết bạn đã đổi trạm.' },
    { q: 'App ghi cứng địa chỉ «203.0.113.10». Ở văn phòng thì chạy tốt, còn người duyệt của App Store báo không kết nối được. Bạn sửa thế nào?', a: ['Xin thêm quyền dùng mạng', 'Gọi server bằng tên miền', 'Nhắc người dùng bật Wi-Fi'], c: 1, w: 'Ở mạng chỉ có IPv6, phải có một lượt hỏi DNS thì DNS64 mới ghép được địa chỉ. Tốt hơn nữa là cho server có luôn IPv6.' },
    { q: 'Khách đang tải video 200 MB bằng Wi-Fi thì ra khỏi nhà. App báo lỗi rồi tải lại từ đầu bằng 4G. Nên sửa gì trước?', a: ['Chỉ cho tải khi máy đang có Wi-Fi', 'Cho app tải tiếp từ byte dang dở', 'Tăng thời hạn chờ lên tới mười phút'], c: 1, w: 'Đổi sang 4G là đổi IP nên kết nối cũ không cứu được, đợi bao lâu cũng vậy. URLSession có sẵn cách tải tiếp bằng resume data.' },
    { q: 'App giao bánh gửi vị trí 10 giây một lần, mỗi lần chỉ 200 byte, mà bộ thu phát sóng vẫn ngốn pin nhiều nhất. Vì sao?', a: ['Gói 200 byte là quá lớn với mạng 4G', 'Bộ thu phát không lúc nào được ngủ', 'Server trả lời chậm nên máy phải chờ'], c: 1, w: 'Lần gửi nào cũng kéo theo khoảng mười giây thức chờ. Gom vài vị trí vào một lần gửi thì không mất dữ liệu mà đỡ tốn hơn nhiều.' },
    { q: 'Server sập một phút rồi chạy lại. Vừa lên được vài giây lại sập vì quá tải, cứ thế lặp mãi. App đang thiếu điều gì?', a: ['Thử lại thưa dần và lệch nhau', 'Một thời hạn chờ dài hơn nhiều', 'Nhiều kết nối mở song song hơn'], c: 0, w: 'Mọi máy cùng thử lại một nhịp thì server vừa dậy đã phải đỡ tất cả. Thưa ra, rồi cộng thêm một khoảng ngẫu nhiên cho lệch nhau, thì nó mới kịp hồi lại.' }]
},
{
  id: 'giam-sat', name: 'Tự động hoá và giám sát', sum: 'Mạng viết bằng code, và biết hỏng trước khi khách gọi điện.',
  steps: [
    { t: 'Điều khiển cả mạng từ một nơi với SDN', s: 'SDN', g: 'k', d: [`
Thiết bị mạng nào cũng làm hai việc:

- **Control plane** quyết định gói nên đi đâu (OSPF, BGP, bảng định tuyến).
- **Data plane** chuyển gói thật nhanh theo quyết định đó.

Theo kiểu cũ, mỗi thiết bị tự làm cả hai, và bạn phải đăng nhập từng thiết bị để cấu hình. **SDN** gom phần quyết định về một nơi, là một phần mềm có API. Khi bạn bấm nút “tạo VPC” trên cloud, bạn đang gọi chính API đó.

~ Ở hãng xe đời cũ, tài xế nào tự chọn đường nấy. Hãng đời mới có tổng đài điều phối, tài xế chỉ việc lái, và muốn đổi tuyến thì chỉ cần báo cho tổng đài.`],
      v: ['net', { title: 'Đổi luật cho ba switch', nodes: { c: [0, -120, 'pc', 'Bộ điều khiển', '#fbe3d3'], a: [-190, 56, 'switch', 'Switch 1'], b: [0, 96, 'switch', 'Switch 2'], d: [190, 56, 'switch', 'Switch 3'] }, links: ['c-a', 'c-b', 'c-d', 'a-b', 'b-d'], modes: [
        { name: 'Kiểu cũ', frames: [{ cut: ['c-a', 'c-b', 'c-d'], dim: 'c', tag: { a: ['gõ tay', 'amber'], b: ['gõ tay', 'amber'], d: ['quên!', 'bad'] }, n: 'Bạn đăng nhập từng máy và gõ cùng một cấu hình ba lần. Quên một máy là mạng chạy lệch.' }] },
        { name: 'SDN', frames: [{ run: ['c-a', 'c-b', 'c-d'], hot: 'c', p: [['c>a', 'luật mới', 'ask'], ['c>b', 'luật mới', 'ask'], ['c>d', 'luật mới', 'ask']], n: 'Bạn khai báo một lần ở bộ điều khiển, còn các switch chỉ việc chuyển gói.' }] }] }] },
    { t: 'Khai báo hạ tầng bằng code', s: 'Hạ tầng dạng code', g: 'k', d: [`
Bấm chuột trên trang quản trị thì nhanh, nhưng sáu tháng sau không ai nhớ đã bấm những gì. **Hạ tầng dạng code** ghi mọi thứ vào tệp và để trong Git, nhờ vậy có lịch sử, có người duyệt, và dựng lại được khi cần.

Những công cụ như **Terraform** hay **OpenTofu** làm việc theo kiểu **khai báo**. Bạn mô tả **trạng thái muốn có**, còn công cụ tự so với thực tế và chỉ làm phần khác nhau. Để cấu hình thiết bị và máy chủ thì người ta hay dùng **Ansible**.`, bash({ title: 'main.tf: chỉ app được gọi cơ sở dữ liệu', log: 1 })`
resource "aws_vpc_security_group_ingress_rule" "db" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.app.id
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}`, `
Trước khi «apply», bạn luôn đọc kỹ «terraform plan», nhất là những dòng có chữ **destroy** và **replace**.`],
      v: ['tabs', { title: 'plan rồi mới apply', tabs: [
        { name: 'Muốn có', s: { k: 0 }, n: 'Tệp trong Git mô tả ba subnet và mở cổng 443.' },
        { name: 'Đang có', s: { k: 1 }, n: 'Ngoài thực tế chỉ có hai subnet, và ai đó đã mở tay cổng 22.' },
        { name: 'plan', s: { k: 2 }, n: 'Hai bên khác nhau ở hai điểm nên plan đề nghị **thêm** một subnet và **gỡ** cổng 22. Bạn đọc kỹ, thấy đúng rồi mới «apply».' }] }] },
    { t: 'Nên đo những số liệu nào', s: 'Đo gì', g: 't', d: [`
Đợi khách gọi điện mới biết hỏng thì đã muộn, nhưng đo hết mọi thứ rồi không ai xem cũng vô ích. Chỉ vài con số dưới đây là đủ để biết người dùng **có đang gặp khó không**, và khó **vì đâu**.`, grid('Con số|Cho biết', [
        ['Độ trễ p50, p95, p99', 'Người dùng điển hình và người dùng kém may mắn'],
        ['Tỉ lệ lỗi', 'Bao nhiêu phần trăm yêu cầu hỏng'],
        ['Mất gói, TCP gửi lại', 'Đường truyền có vấn đề'],
        ['Mức dùng đường truyền', 'Sắp nghẽn chưa. Nên lo từ khoảng 70%'],
        ['Ngày hết hạn chứng chỉ', 'Quên gia hạn là cả trang không mở được, mà lỗi này rất dễ tránh']]), `
**Đừng nhìn số trung bình**, vì nó che mất những người đang chờ lâu nhất. Bạn nên nhìn **p95**, mức mà 95% yêu cầu nhanh hơn. Trong ví dụ này, trung bình trông tạm ổn mà cứ mười người lại có một người chờ hai giây:`, python({ title: 'Trung bình che mất người chờ lâu', solo: 1, run: 'trung bình 245 ms\np50 50 ms\np95 2000 ms' })`
from statistics import mean, quantiles

ms = [50] * 90 + [2000] * 10
cuts = quantiles(ms, n=100)

print(f"trung bình {mean(ms):.0f} ms")
print(f"p50 {cuts[49]:.0f} ms")
print(f"p95 {cuts[94]:.0f} ms")`],
      v: ['tabs', { title: '100 yêu cầu', tabs: [
        { name: 'Từng yêu cầu', s: { k: 0 }, n: 'Có 90 yêu cầu mất 50 ms và 10 yêu cầu mất 2 giây.' },
        { name: 'Trung bình', s: { k: 1 }, n: 'Trung bình là **245 ms**, mà không một ai thật sự gặp con số này.' },
        { name: 'p50', s: { k: 2 }, n: 'p50 là **50 ms**, tức là người ở giữa hàng thấy nhanh.' },
        { name: 'p95', s: { k: 3 }, n: 'p95 là **2.000 ms**, và con số này mới cho thấy có chuyện.' }] }] },
    { t: 'Lấy số liệu ở đâu và khi nào thì báo', s: 'Nguồn số và cảnh báo', g: 'k', d: [`
Số liệu có thể lấy từ bốn nguồn:

- **SNMP** hỏi thiết bị vài phút một lần. Cách này cũ nhưng thiết bị nào cũng có.
- **Streaming telemetry** để thiết bị tự đẩy số ra liên tục, nên mịn hơn.
- **NetFlow, IPFIX, VPC Flow Logs** cho biết ai nói chuyện với ai, bao nhiêu byte, nhưng không có nội dung.
- **Kiểm tra từ ngoài** là đặt một máy ở nơi khác, cứ mỗi phút mở trang của bạn như khách thật. Cách này rẻ và đáng làm nhất.

Một cảnh báo tốt có ba điều kiện: **người dùng đang bị ảnh hưởng**, **cần người xử lý ngay**, và **có hướng dẫn phải làm gì**. Nếu báo quá nhiều thì sau một tuần không ai đọc nữa.`, from(rfcs(7426, 'SDN', 7011, 'IPFIX'), links('https://sre.google/sre-book/monitoring-distributed-systems/', 'Google SRE: giám sát', 'https://developer.hashicorp.com/terraform/intro', 'Terraform'))],
      v: ['sorter', { title: 'Có nên gọi người dậy lúc 3 giờ sáng?', ask: 'Cảnh báo này có đáng gọi ngay không?', yes: 'Gọi ngay', no: 'Để sáng mai', items: [
        { txt: '20% khách đặt bánh gặp lỗi trong 5 phút qua.', yes: true, why: 'Khách đang bị ảnh hưởng và cần xử lý ngay.' },
        { txt: 'CPU một app server lên 85%.', yes: false, why: 'Khách chưa thấy gì, nên chỉ cần ghi lại để xem ban ngày.' },
        { txt: 'Chứng chỉ còn 12 ngày.', yes: false, why: 'Việc này cần làm, nhưng không phải lúc 3 giờ sáng.' },
        { txt: 'Trang không mở được từ mọi điểm kiểm tra bên ngoài.', yes: true, why: 'Không ai vào được cả.' }] }] }],
  quiz: [
    { q: 'Control plane làm gì?', a: ['Chuyển gói thật nhanh', 'Quyết định gói nên đi đâu', 'Mã hoá gói trước khi gửi đi'], c: 1, w: 'Còn chuyển gói thật nhanh là việc của data plane.' },
    { q: 'p95 là 2 giây nghĩa là gì?', a: ['Trung bình mỗi yêu cầu mất 2 giây', '5% yêu cầu chậm hơn 2 giây', '95% yêu cầu chậm hơn 2 giây'], c: 1, w: 'Còn 95% thì nhanh hơn 2 giây. Con số này cho thấy phần đuôi mà trung bình che mất.' },
    { q: 'Trước khi «terraform apply» phải làm gì?', a: ['Khởi động lại các máy đang chạy', 'Đọc kỹ plan, nhất là dòng destroy', 'Xoá tệp cũ trong Git để khỏi trùng'], c: 1, w: 'Plan cho biết chính xác sẽ có gì thay đổi.' },
    { q: 'Mỗi lần mở trang app gọi 50 API, API nào cũng có p99 là 2 giây. Cứ mười lần mở trang thì khoảng mấy lần dính ít nhất một API chậm hơn 2 giây?', a: ['Gần như không lần nào', 'Khoảng 4 lần', 'Cả mười lần'], c: 1, w: 'Khả năng cả 50 API đều nhanh là 0,99 mũ 50, chừng 60%. Còn lại 40% là có ít nhất một API chậm. Càng gọi nhiều thì phần “1%” càng thành chuyện thường.' },
    { q: 'Đêm qua có người mở tay cổng 22 trên trang quản trị cloud, trong khi hạ tầng được quản lý bằng Terraform. Sáng nay chạy «plan» thì thấy gì?', a: ['Không thấy gì, vì tệp không đổi', 'Plan đề nghị gỡ cổng 22', 'Plan tự thêm cổng 22 vào tệp'], c: 1, w: 'Tệp trong Git là chuẩn, mà thực tế đang khác với nó. Muốn giữ thay đổi này thì bạn phải ghi vào tệp và có người duyệt.' }]
});
