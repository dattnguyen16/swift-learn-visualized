// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'bit-byte': [
  ex('Gói cước nào đủ', EASY, `
Tiệm muốn tải bản sao lưu 5 GB trong **tối đa 10 phút**. Sửa hàm để in ra tốc độ tối thiểu tính bằng Mbps. Hàm đang quên đổi đơn vị.`,
    'GB là byte, Mbps là bit.', `
5 GB là 40.000 megabit, chia cho 600 giây được khoảng 67 Mbps. Quên nhân 8 thì mua thiếu tám lần.`,
    python({ title: 'Đề bài', run: '8.3 Mbps' })`
def need_mbps(gigabytes, minutes):
    megabytes = gigabytes * 1000
    return megabytes / (minutes * 60)

print(f"{need_mbps(5, 10):.1f} Mbps")   # muốn: 66.7`,
    python({ title: 'Lời giải', run: '66.7 Mbps' })`
def need_mbps(gigabytes, minutes):
    megabits = gigabytes * 1000 * 8
    return megabits / (minutes * 60)

print(f"{need_mbps(5, 10):.1f} Mbps")`),
  ex('Nhìn địa chỉ IP bằng mắt của máy', MID, `
Viết «to_bits» để đổi địa chỉ IP thành 32 bit, chia thành bốn nhóm cách nhau bằng dấu chấm.`,
    '«split(".")» rồi định dạng từng số bằng «:08b».', `
Bốn số trong địa chỉ IP chỉ là bốn byte viết cho người đọc. Máy luôn thấy một dãy 32 bit. Chương 10 sẽ cắt dãy này làm đôi.`,
    python({ title: 'Đề bài', run: '192.168.1.10' })`
def to_bits(ip):
    return ip   # viết ở đây

print(to_bits("192.168.1.10"))`,
    python({ title: 'Lời giải', run: '11000000.10101000.00000001.00001010' })`
def to_bits(ip):
    return ".".join(f"{int(x):08b}" for x in ip.split("."))

print(to_bits("192.168.1.10"))`)],
'internet': [
  ex('Gói tới lộn xộn', MID, `
Gói có thể đi những đường khác nhau nên tới không đúng thứ tự. Mỗi gói mang theo số thứ tự. Ghép lại cho đúng câu chào.`,
    'Sắp xếp theo phần tử đầu của mỗi cặp trước khi ghép.', `
Tầng mạng không hứa giữ thứ tự, nên bên nhận phải tự xếp. TCP làm đúng việc này cho bạn, bằng số thứ tự trong header.`,
    python({ title: 'Đề bài', run: 'bánh Mây Tiệm chào xin' })`
packets = [(2, "bánh"), (3, "Mây"), (1, "Tiệm"),
           (4, "chào"), (5, "xin")]
print(" ".join(word for _, word in packets))
# muốn: Tiệm bánh Mây chào xin`,
    python({ title: 'Lời giải', run: 'Tiệm bánh Mây chào xin' })`
packets = [(2, "bánh"), (3, "Mây"), (1, "Tiệm"),
           (4, "chào"), (5, "xin")]
print(" ".join(word for _, word in sorted(packets)))`),
  ex('Cắt thành gói', EASY, `
Một tấm ảnh 4.000 byte, mỗi gói chở tối đa 1.500 byte. Sửa «cut» để cắt đủ, gói cuối ngắn hơn cũng được.`,
    '«range(0, len(data), size)» cho vị trí đầu của từng gói.', `
Gói cuối gần như luôn ngắn hơn. Bên nhận biết được nhờ độ dài ghi trong header.`,
    python({ title: 'Đề bài', run: '[1500]' })`
def cut(data, size):
    return [data[:size]]

print([len(p) for p in cut(bytes(4000), 1500)])`,
    python({ title: 'Lời giải', run: '[1500, 1500, 1000]' })`
def cut(data, size):
    return [data[i:i + size] for i in range(0, len(data), size)]

print([len(p) for p in cut(bytes(4000), 1500)])`)],
'cac-tang': [
  ex('Bọc rồi gỡ', EASY, `
«wrap» bọc ba lớp quanh dữ liệu. Viết «unwrap» để lấy lại dữ liệu gốc. Nhớ gỡ từ ngoài vào trong.`,
    'Lớp bọc sau cùng thì gỡ đầu tiên.', `
Bên nhận luôn làm ngược thứ tự của bên gửi. Nếu gỡ sai thứ tự, «removeprefix» không thấy gì để gỡ và dữ liệu vẫn còn nguyên các lớp.`,
    python({ title: 'Đề bài', run: 'ETH|IP|TCP|1 bánh su' })`
LAYERS = ["TCP|", "IP|", "ETH|"]

def wrap(data):
    for header in LAYERS:
        data = header + data
    return data

def unwrap(frame):
    return frame   # viết ở đây

print(unwrap(wrap("1 bánh su")))`,
    python({ title: 'Lời giải', run: '1 bánh su' })`
LAYERS = ["TCP|", "IP|", "ETH|"]

def wrap(data):
    for header in LAYERS:
        data = header + data
    return data

def unwrap(frame):
    for header in reversed(LAYERS):
        frame = frame.removeprefix(header)
    return frame

print(unwrap(wrap("1 bánh su")))`),
  ex('Router đổi gì, giữ gì', MID, `
Gói đi từ khách qua hai router tới tiệm. Hàm «forward» đang sửa nhầm địa chỉ IP. Sửa để mỗi chặng chỉ đổi đúng lớp cần đổi.`,
    'Chương 3 bước 3: MAC đổi, IP giữ nguyên.', `
Nếu router đổi IP đích thành router kế tiếp thì router kế tiếp sẽ tưởng gói dành cho mình, và gói không bao giờ tới nơi.`,
    python({ title: 'Đề bài', run: "{'mac': 'R1', 'ip': 'tiem'}\n{'mac': 'R1', 'ip': 'R2'}\n{'mac': 'R1', 'ip': 'tiem-mac'}" })`
def forward(packet, next_mac):
    return {**packet, "ip": next_mac}

p = {"mac": "R1", "ip": "tiem"}
print(p)
for hop in ["R2", "tiem-mac"]:
    p = forward(p, hop)
    print(p)`,
    python({ title: 'Lời giải', run: "{'mac': 'R1', 'ip': 'tiem'}\n{'mac': 'R2', 'ip': 'tiem'}\n{'mac': 'tiem-mac', 'ip': 'tiem'}" })`
def forward(packet, next_mac):
    return {**packet, "mac": next_mac}

p = {"mac": "R1", "ip": "tiem"}
print(p)
for hop in ["R2", "tiem-mac"]:
    p = forward(p, hop)
    print(p)`)],
'do-tre': [
  ex('Đo chỗ hẹp nhất', EASY, `
Cho tốc độ từng chặng, in ra tên chặng đang giới hạn cả đường đi.`,
    '«min» nhận thêm tham số «key».', `
Cộng hay lấy trung bình đều sai. Dữ liệu phải lọt qua mọi chặng, nên chặng hẹp nhất quyết định.`,
    python({ title: 'Đề bài', run: 'Trung bình 580' })`
hops = {"Wi-Fi": 240, "Cáp quang": 1000, "Server": 500}
print("Trung bình", sum(hops.values()) // len(hops))`,
    python({ title: 'Lời giải', run: 'Wi-Fi 240' })`
hops = {"Wi-Fi": 240, "Cáp quang": 1000, "Server": 500}
name = min(hops, key=hops.get)
print(name, hops[name])`),
  ex('Ảnh nhỏ hay server gần?', HARD, `
Trang tiệm tải một ảnh 200 KB từ server cách 10.000 km, đường 50 Mbps. Tính xem cách nào nhanh hơn: **giảm ảnh còn một nửa** hay **đưa server lại gần còn 1.000 km**? Giả sử một lượt hỏi và một lượt trả lời.`,
    'Tổng = một RTT + thời gian đẩy ảnh lên dây.', `
Đẩy 200 KB mất 32 ms, còn đi về 20.000 km mất 100 ms. Với tệp nhỏ, khoảng cách quan trọng hơn kích thước. Với tệp vài trăm MB thì ngược lại.`,
    python({ title: 'Đề bài', run: 'hiện tại 32 ms' })`
def total_ms(kilobytes, km, mbps=50):
    send = kilobytes * 8 / mbps   # KB*8/Mbps ra ms
    return send                   # còn thiếu gì?

print(f"hiện tại {total_ms(200, 10_000):.0f} ms")`,
    python({ title: 'Lời giải', run: 'hiện tại 132 ms\nảnh nhỏ 116 ms\nserver gần 42 ms' })`
def total_ms(kilobytes, km, mbps=50):
    send = kilobytes * 8 / mbps
    rtt = 2 * km / 200_000 * 1000
    return send + rtt

print(f"hiện tại {total_ms(200, 10_000):.0f} ms")
print(f"ảnh nhỏ {total_ms(100, 10_000):.0f} ms")
print(f"server gần {total_ms(200, 1_000):.0f} ms")`)]
});

/* II. Mạng cục bộ */
Object.assign(EX, {
'ethernet': [
  ex('MAC thật hay MAC tự đặt', MID, `
Bit có giá trị 2 trong byte đầu của MAC cho biết địa chỉ do phần mềm tự đặt. Viết «is_random» kiểm tra bit đó.`,
    'Phép «&» giữ lại đúng bit bạn muốn xem.', `
«0xda» là «11011010», bit giá trị 2 đang bật. Đó cũng là lý do chữ số hex thứ hai của MAC ngẫu nhiên luôn là 2, 6, a hoặc e.`,
    python({ title: 'Đề bài', run: 'False\nFalse' })`
def is_random(mac):
    first = int(mac.split(":")[0], 16)
    return False   # viết ở đây

print(is_random("3c:22:fb:12:34:56"))
print(is_random("da:a1:19:7e:02:c4"))   # muốn: True`,
    python({ title: 'Lời giải', run: 'False\nTrue' })`
def is_random(mac):
    first = int(mac.split(":")[0], 16)
    return first & 2 != 0

print(is_random("3c:22:fb:12:34:56"))
print(is_random("da:a1:19:7e:02:c4"))`),
  ex('Phát hiện frame hỏng', MID, `
Ethernet dùng mã CRC-32 cho FCS, trong Python là «zlib.crc32». Viết «ok» để nhận ra frame bị lật một bit.`,
    'Tính lại mã từ dữ liệu nhận được rồi so với mã đi kèm.', `
Chỉ cần sai một bit là mã khác hẳn. Bên nhận không biết sai ở đâu nên cũng không sửa, chỉ bỏ đi.`,
    python({ title: 'Đề bài', run: 'True True' })`
import zlib

data = b"2 banh su, 1 banh mi"
fcs = zlib.crc32(data)
broken = b"3 banh su, 1 banh mi"

def ok(data, fcs):
    return True   # viết ở đây

print(ok(data, fcs), ok(broken, fcs))   # muốn: True False`,
    python({ title: 'Lời giải', run: 'True False' })`
import zlib

data = b"2 banh su, 1 banh mi"
fcs = zlib.crc32(data)
broken = b"3 banh su, 1 banh mi"

def ok(data, fcs):
    return zlib.crc32(data) == fcs

print(ok(data, fcs), ok(broken, fcs))`)],
'switch': [
  ex('Broadcast thì sao?', EASY, `
Đoạn này học luôn cả địa chỉ broadcast nếu có máy gửi bậy với MAC nguồn đó, rồi từ đó mọi broadcast chỉ ra một cổng. Sửa để broadcast **luôn** ra mọi cổng.`,
    'Kiểm tra đích là broadcast trước khi tra bảng.', `
Broadcast không phải địa chỉ của máy nào, nên không bao giờ được chuyển tiếp như địa chỉ thường.`,
    python({ title: 'Đề bài', run: '[2]' })`
ALL = "ff:ff:ff:ff:ff:ff"
ports, table = [1, 2, 3], {ALL: 2}

def send(port, dst):
    if dst in table:
        return [table[dst]]
    return [p for p in ports if p != port]

print(send(1, ALL))   # muốn: [2, 3]`,
    python({ title: 'Lời giải', run: '[2, 3]' })`
ALL = "ff:ff:ff:ff:ff:ff"
ports, table = [1, 2, 3], {ALL: 2}

def send(port, dst):
    if dst != ALL and dst in table:
        return [table[dst]]
    return [p for p in ports if p != port]

print(send(1, ALL))`),
  ex('Quên những máy đã lâu không nói', HARD, `
Switch phải quên mục quá 300 giây. Bảng đang lưu «mac: (cổng, giờ học)». Sửa «find» để mục hết hạn thì trả về «None».`,
    'So giờ hiện tại với giờ học.', `
Không quên thì khi máy chuyển sang cổng khác, frame gửi tới nó cứ đi nhầm cổng cũ cho tới khi nó tự lên tiếng.`,
    python({ title: 'Đề bài', run: '3 3' })`
AGE = 300
table = {"A": (3, 1000)}

def find(mac, now):
    port, learned = table[mac]
    return port

print(find("A", 1100), find("A", 1400))   # muốn: 3 None`,
    python({ title: 'Lời giải', run: '3 None' })`
AGE = 300
table = {"A": (3, 1000)}

def find(mac, now):
    port, learned = table[mac]
    return port if now - learned <= AGE else None

print(find("A", 1100), find("A", 1400))`)],
'arp': [
  ex('Bảng ARP biết nhớ', MID, `
Mỗi lần gửi gói lại hỏi ARP một lần thì cả mạng ồn ào. Sửa «mac_of» để chỉ hỏi khi chưa biết.`,
    'Tra «cache» trước, không có mới gọi «ask».', `
Lần đầu tốn một broadcast, các lần sau lấy từ bảng. Máy thật còn cho mục cũ hết hạn để không giữ mãi một địa chỉ đã sai.`,
    python({ title: 'Đề bài', run: 'hỏi 192.168.1.1\nhỏi 192.168.1.1\nhỏi 192.168.1.1' })`
cache = {}

def ask(ip):
    print("hỏi", ip)
    return "3c:22:fb:12:34:56"

def mac_of(ip):
    return ask(ip)

for _ in range(3):
    mac_of("192.168.1.1")`,
    python({ title: 'Lời giải', run: 'hỏi 192.168.1.1' })`
cache = {}

def ask(ip):
    print("hỏi", ip)
    return "3c:22:fb:12:34:56"

def mac_of(ip):
    if ip not in cache:
        cache[ip] = ask(ip)
    return cache[ip]

for _ in range(3):
    mac_of("192.168.1.1")`),
  ex('Điền đúng hai địa chỉ', MID, `
Máy 192.168.1.10 gửi gói cho 198.51.100.7 qua gateway 192.168.1.1. Hàm «frame_for» đang điền sai MAC đích nên không máy nào nhận. Sửa lại.`,
    'Khác mạng thì MAC đích là của ai?', `
Gói IP vẫn ghi đích cuối cùng, còn frame chỉ ghi chặng kế tiếp. Đây là điều quan trọng nhất của chương 7.`,
    python({ title: 'Đề bài', bad: 'KeyError' })`
import ipaddress
lan = ipaddress.ip_network("192.168.1.0/24")
macs = {"192.168.1.1": "aa:aa", "192.168.1.20": "bb:bb"}

def frame_for(ip):
    return {"mac": macs[ip], "ip": ip}

print(frame_for("198.51.100.7"))`,
    python({ title: 'Lời giải', run: "{'mac': 'aa:aa', 'ip': '198.51.100.7'}" })`
import ipaddress
lan = ipaddress.ip_network("192.168.1.0/24")
macs = {"192.168.1.1": "aa:aa", "192.168.1.20": "bb:bb"}

def frame_for(ip):
    near = ipaddress.ip_address(ip) in lan
    hop = ip if near else "192.168.1.1"
    return {"mac": macs[hop], "ip": ip}

print(frame_for("198.51.100.7"))`)],
'vlan': [
  ex('Flood đúng VLAN', MID, `
Thêm VLAN vào switch: broadcast từ một cổng chỉ được ra các cổng **cùng VLAN**.`,
    'So «vlan[p]» với «vlan[port]».', `
Chỉ thêm một điều kiện là switch thành nhiều switch nhỏ. Thiết bị thật cũng tách bảng MAC theo từng VLAN như vậy.`,
    python({ title: 'Đề bài', run: '[2, 3, 4]' })`
vlan = {1: 10, 2: 10, 3: 20, 4: 20}

def flood(port):
    return [p for p in vlan if p != port]

print(flood(1))   # muốn: [2]`,
    python({ title: 'Lời giải', run: '[2]' })`
vlan = {1: 10, 2: 10, 3: 20, 4: 20}

def flood(port):
    return [p for p in vlan
            if p != port and vlan[p] == vlan[port]]

print(flood(1))`),
  ex('Lab: vách ngăn trên bridge của Linux', HARD, `
Linux có sẵn switch ảo tên **bridge**, cũng hiểu VLAN. Ba “máy” đang cắm chung một bridge nên «m1» ping được cả hai. Tách «m3» sang VLAN 20 để «m1» không tới được nó nữa.`,
    '«bridge vlan add dev … vid 20 pvid untagged» đặt VLAN cho một cổng access. Nhớ xoá VLAN 1 mặc định.', `
«pvid» là VLAN gán cho frame đi vào, «untagged» là gỡ thẻ khi đi ra. Hai thứ đó cộng lại chính là cổng access. IP của «m3» vẫn cùng dải với «m1», nhưng ARP không qua được vách ngăn.`,
    bash({ title: 'Đề bài', real: 'cần bridge có VLAN', run: 'm2: tới được\nm3: tới được' })`
sudo ip link add br0 type bridge vlan_filtering 1
sudo ip link set br0 up
for i in 1 2 3; do
  sudo ip netns add m$i
  sudo ip link add p$i type veth peer name e0 netns m$i
  sudo ip link set p$i master br0 up
  sudo ip -n m$i addr add 10.9.0.$i/24 dev e0
  sudo ip -n m$i link set e0 up
done
sleep 1
for i in 2 3; do
  sudo ip netns exec m1 ping -c 1 -W 1 10.9.0.$i \
    > /dev/null && echo "m$i: tới được" || echo "m$i: không tới"
done
for i in 1 2 3; do sudo ip netns del m$i; done
sudo ip link del br0`,
    bash({ title: 'Lời giải', real: 'cần bridge có VLAN', run: 'm2: tới được\nm3: không tới' })`
sudo ip link add br0 type bridge vlan_filtering 1
sudo ip link set br0 up
for i in 1 2 3; do
  sudo ip netns add m$i
  sudo ip link add p$i type veth peer name e0 netns m$i
  sudo ip link set p$i master br0 up
  sudo ip -n m$i addr add 10.9.0.$i/24 dev e0
  sudo ip -n m$i link set e0 up
done
sudo bridge vlan del dev p3 vid 1
sudo bridge vlan add dev p3 vid 20 pvid untagged
sleep 1
for i in 2 3; do
  sudo ip netns exec m1 ping -c 1 -W 1 10.9.0.$i \
    > /dev/null && echo "m$i: tới được" || echo "m$i: không tới"
done
for i in 1 2 3; do sudo ip netns del m$i; done
sudo ip link del br0`)],
'wifi': [
  ex('Chọn kênh vắng nhất', EASY, `
Quét quanh tiệm thấy các mạng hàng xóm ở những kênh dưới đây. Trong ba kênh 1, 6, 11, kênh nào ít bị ảnh hưởng nhất? Kênh cách nhau dưới 5 số thì coi là chồng lên nhau.`,
    'Với mỗi kênh, đếm số mạng có khoảng cách nhỏ hơn 5.', `
Kênh 6 chỉ dính mạng ở kênh 3 và 8. Đếm số mạng chỉ là ước lượng: một mạng ở xa mà vắng thì ít hại hơn mạng ngay sát vách.`,
    python({ title: 'Đề bài', run: 'chọn kênh 1' })`
nearby = [1, 1, 3, 8, 11, 11, 12]

def crowd(channel):
    return 0   # viết ở đây

print("chọn kênh", min([1, 6, 11], key=crowd))`,
    python({ title: 'Lời giải', run: 'chọn kênh 6' })`
nearby = [1, 1, 3, 8, 11, 11, 12]

def crowd(channel):
    return sum(abs(channel - x) < 5 for x in nearby)

print("chọn kênh", min([1, 6, 11], key=crowd))`)]
});

/* III. IP và định tuyến */
Object.assign(EX, {
'dia-chi-ip': [
  ex('Từ prefix ra mask', EASY, `
Viết «mask» đổi số prefix thành subnet mask viết kiểu bốn số.`,
    '«ipaddress.ip_network(f"0.0.0.0/{p}").netmask» làm sẵn. Muốn tự làm thì tạo 32 bit với p số 1 ở đầu.', `
Dịch trái «0xffffffff» đi 32 − p bit rồi giữ lại 32 bit cuối. Sau đó cắt thành bốn byte.`,
    python({ title: 'Đề bài', run: '255.255.255.0\n255.255.255.0' })`
def mask(prefix):
    return "255.255.255.0"   # chỉ đúng với /24

print(mask(24))
print(mask(26))   # muốn: 255.255.255.192`,
    python({ title: 'Lời giải', run: '255.255.255.0\n255.255.255.192' })`
def mask(prefix):
    bits = (0xffffffff << (32 - prefix)) & 0xffffffff
    return ".".join(str(b) for b in bits.to_bytes(4))

print(mask(24))
print(mask(26))`),
  ex('Địa chỉ này là loại gì?', MID, `
Viết «kind» in ra loại của mỗi địa chỉ: «loopback», «tự đặt», «riêng» hoặc «công cộng».`,
    'Đối tượng địa chỉ có sẵn «is_loopback», «is_link_local», «is_private». Thứ tự kiểm tra có quan trọng.', `
«is_private» trong Python đúng cả với loopback và link-local, nên phải hỏi hai loại kia **trước**.`,
    python({ title: 'Đề bài', run: 'riêng\nriêng\nriêng\ncông cộng' })`
import ipaddress

def kind(text):
    ip = ipaddress.ip_address(text)
    return "riêng" if ip.is_private else "công cộng"

for x in ["127.0.0.1", "169.254.7.7", "172.20.1.1", "8.8.8.8"]:
    print(kind(x))`,
    python({ title: 'Lời giải', run: 'loopback\ntự đặt\nriêng\ncông cộng' })`
import ipaddress

def kind(text):
    ip = ipaddress.ip_address(text)
    if ip.is_loopback:
        return "loopback"
    if ip.is_link_local:
        return "tự đặt"
    return "riêng" if ip.is_private else "công cộng"

for x in ["127.0.0.1", "169.254.7.7", "172.20.1.1", "8.8.8.8"]:
    print(kind(x))`)],
'chia-subnet': [
  ex('Tự chia, không dùng thư viện', MID, `
Viết «subnet» trả về địa chỉ mạng và broadcast chỉ bằng phép tính trên số nguyên. Hàm «dot» đã đổi số thành chữ giúp bạn.`,
    'Bước nhảy là «2 ** (32 - prefix)». Làm tròn xuống bội số của bước nhảy.', `
Coi cả địa chỉ là một số 32 bit thì không cần biết prefix cắt ở byte nào. Bốn bước ở chương này là cùng phép tính, làm bằng đầu.`,
    python({ title: 'Đề bài', run: '172.16.45.200 172.16.45.200' })`
def num(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) + (b << 16) + (c << 8) + d

def dot(n):
    return ".".join(str(b) for b in n.to_bytes(4))

def subnet(ip, prefix):
    n = num(ip)
    return dot(n), dot(n)   # sửa ở đây

print(*subnet("172.16.45.200", 20))`,
    python({ title: 'Lời giải', run: '172.16.32.0 172.16.47.255' })`
def num(ip):
    a, b, c, d = map(int, ip.split("."))
    return (a << 24) + (b << 16) + (c << 8) + d

def dot(n):
    return ".".join(str(b) for b in n.to_bytes(4))

def subnet(ip, prefix):
    step = 2 ** (32 - prefix)
    net = num(ip) // step * step
    return dot(net), dot(net + step - 1)

print(*subnet("172.16.45.200", 20))`),
  ex('Hai máy có cùng mạng không', EASY, `
Hai máy đặt IP tay, cùng cắm một switch mà không nói chuyện được. In ra «True» nếu chúng cùng mạng.`,
    'So sánh «.network» của hai «ip_interface».', `
Máy thứ hai gõ nhầm prefix thì cũng hỏng, nên phải so cả địa chỉ mạng lẫn prefix.`,
    python({ title: 'Đề bài', run: 'True\nTrue' })`
import ipaddress as ipa

def same(a, b):
    return True   # viết ở đây

print(same("192.168.1.20/26", "192.168.1.50/26"))
print(same("192.168.1.20/26", "192.168.1.70/26"))`,
    python({ title: 'Lời giải', run: 'True\nFalse' })`
import ipaddress as ipa

def same(a, b):
    return ipa.ip_interface(a).network \
        == ipa.ip_interface(b).network

print(same("192.168.1.20/26", "192.168.1.50/26"))
print(same("192.168.1.20/26", "192.168.1.70/26"))`)],
'goi-ip': [
  ex('Tự viết traceroute giả lập', MID, `
«send» mô phỏng một gói đi qua các router, trả về ai đã trả lời. Viết vòng lặp tăng TTL để in ra cả đường đi, dừng khi tới đích.`,
    'Bắt đầu với TTL bằng 1, tăng dần cho tới khi người trả lời là «path[-1]».', `
Không cần quyền gì đặc biệt ở các router. Chỉ cần chúng làm đúng luật: TTL về 0 thì báo lại.`,
    python({ title: 'Đề bài', run: '1 192.168.1.1' })`
path = ["192.168.1.1", "198.51.100.1", "203.0.113.10"]

def send(ttl):
    return path[min(ttl, len(path)) - 1]

print(1, send(1))   # muốn: cả ba chặng`,
    python({ title: 'Lời giải', run: '1 192.168.1.1\n2 198.51.100.1\n3 203.0.113.10' })`
path = ["192.168.1.1", "198.51.100.1", "203.0.113.10"]

def send(ttl):
    return path[min(ttl, len(path)) - 1]

ttl, who = 0, None
while who != path[-1]:
    ttl += 1
    who = send(ttl)
    print(ttl, who)`),
  ex('Đọc header IP từ byte', HARD, `
Đây là 20 byte đầu của một gói thật. Dùng «struct» đọc ra TTL, tên giao thức bên trong và địa chỉ đích. Đoạn code đang đọc sai vị trí.`,
    'TTL ở byte 8, protocol ở byte 9, nguồn ở 12 tới 15, đích ở 16 tới 19.', `
Vị trí của mỗi trường là cố định, chính là lưới ô ở bước 1 của chương 12. Wireshark cũng chỉ làm việc này, cho hàng nghìn giao thức.`,
    python({ title: 'Đề bài', run: '64 ? 192.168.1.10' })`
raw = bytes.fromhex("450000341c464000400600"
                    "00c0a8010acb00710a")
names = {1: "ICMP", 6: "TCP", 17: "UDP"}

ttl = raw[8]
proto = names.get(raw[8], "?")
to = ".".join(map(str, raw[12:16]))
print(ttl, proto, to)`,
    python({ title: 'Lời giải', run: '64 TCP 203.0.113.10' })`
raw = bytes.fromhex("450000341c464000400600"
                    "00c0a8010acb00710a")
names = {1: "ICMP", 6: "TCP", 17: "UDP"}

ttl = raw[8]
proto = names.get(raw[9], "?")
to = ".".join(map(str, raw[16:20]))
print(ttl, proto, to)`)],
'dhcp': [
  ex('DHCP server tí hon', MID, `
Server cấp địa chỉ từ một dải nhỏ. Hiện máy cũ quay lại thì bị cấp địa chỉ mới, chẳng mấy chốc hết dải. Sửa để **nhớ** máy cũ theo MAC.`,
    'Tra «leases» trước khi lấy địa chỉ mới.', `
Server thật còn ghi giờ hết hạn, và chỉ lấy lại địa chỉ khi đã hết hạn.`,
    python({ title: 'Đề bài', run: 'aa → 192.168.1.50\nbb → 192.168.1.51\naa → 192.168.1.52' })`
free = [f"192.168.1.{n}" for n in range(50, 60)]
leases = {}

def request(mac):
    leases[mac] = free.pop(0)
    return leases[mac]

for mac in ["aa", "bb", "aa"]:
    print(mac, "→", request(mac))`,
    python({ title: 'Lời giải', run: 'aa → 192.168.1.50\nbb → 192.168.1.51\naa → 192.168.1.50' })`
free = [f"192.168.1.{n}" for n in range(50, 60)]
leases = {}

def request(mac):
    if mac not in leases:
        leases[mac] = free.pop(0)
    return leases[mac]

for mac in ["aa", "bb", "aa"]:
    print(mac, "→", request(mac))`)],
'nat': [
  ex('Bảng NAT bằng Python', HARD, `
«out» đã ghi bảng cho gói đi ra. Viết «back» cho gói trả lời: trả về máy bên trong, hoặc «None» nếu không ai trong nhà hỏi.`,
    'Dò bảng theo giá trị, hoặc giữ thêm một bảng ngược.', `
Bảng ngược tra nhanh hơn. Gói lạ không có trong bảng nên trả về «None», đó là lý do người ngoài không tự vào được.`,
    python({ title: 'Đề bài', run: "40001 40002\nNone None" })`
table, last = {}, 40000

def out(ip, port):
    global last
    if (ip, port) not in table:
        last += 1
        table[(ip, port)] = last
    return table[(ip, port)]

def back(public_port):
    return None   # viết ở đây

print(out("192.168.1.10", 51000), out("192.168.1.11", 51000))
print(back(40002), back(40009))`,
    python({ title: 'Lời giải', run: "40001 40002\n('192.168.1.11', 51000) None" })`
table, reverse, last = {}, {}, 40000

def out(ip, port):
    global last
    if (ip, port) not in table:
        last += 1
        table[(ip, port)] = last
        reverse[last] = (ip, port)
    return table[(ip, port)]

def back(public_port):
    return reverse.get(public_port)

print(out("192.168.1.10", 51000), out("192.168.1.11", 51000))
print(back(40002), back(40009))`)],
'ipv6': [
  ex('Tách cổng khỏi địa chỉ', MID, `
Hàm này tách «địa-chỉ:cổng» bằng cách cắt ở dấu hai chấm, nên hỏng ngay với IPv6. Sửa để đúng cả hai.`,
    '«urllib.parse.urlsplit("//" + text)» hiểu cả ngoặc vuông.', `
Địa chỉ IPv6 chứa sẵn dấu hai chấm, nên mới có luật đặt trong ngoặc vuông. Dùng thư viện thay vì tự cắt chuỗi là tránh được cả loại lỗi này.`,
    python({ title: 'Đề bài', run: "('10.0.0.1', '80')\n('[2001', 'db8')" })`
def split(text):
    parts = text.split(":")
    return parts[0], parts[1]

print(split("10.0.0.1:80"))
print(split("[2001:db8::1]:443"))`,
    python({ title: 'Lời giải', run: "('10.0.0.1', 80)\n('2001:db8::1', 443)" })`
from urllib.parse import urlsplit

def split(text):
    u = urlsplit("//" + text)
    return u.hostname, u.port

print(split("10.0.0.1:80"))
print(split("[2001:db8::1]:443"))`)],
'bang-dinh-tuyen': [
  ex('Bỏ quên độ dài prefix', EASY, `
Hàm này trả về dòng khớp **đầu tiên** nên sai hướng. Sửa theo luật khớp dài nhất.`,
    'Lấy «max» theo «prefixlen» trong các mạng khớp.', `
Thứ tự ghi trong bảng không được ảnh hưởng tới kết quả. Đây là điểm khác với luật firewall, nơi thứ tự có ý nghĩa.`,
    python({ title: 'Đề bài', run: 'Internet' })`
import ipaddress as ipa
table = [("0.0.0.0/0", "Internet"), ("10.0.0.0/8", "công ty"),
         ("10.1.2.0/24", "bếp")]

def route(ip):
    for net, name in table:
        if ipa.ip_address(ip) in ipa.ip_network(net):
            return name

print(route("10.1.2.9"))   # muốn: bếp`,
    python({ title: 'Lời giải', run: 'bếp' })`
import ipaddress as ipa
table = [("0.0.0.0/0", "Internet"), ("10.0.0.0/8", "công ty"),
         ("10.1.2.0/24", "bếp")]

def route(ip):
    hits = [(ipa.ip_network(net).prefixlen, name)
            for net, name in table
            if ipa.ip_address(ip) in ipa.ip_network(net)]
    return max(hits)[1]

print(route("10.1.2.9"))`),
  ex('Gộp nhiều dòng thành một', MID, `
Chi nhánh có bốn mạng /24 liền nhau. Báo từng dòng cho nhà mạng thì dài. Gộp chúng thành **một** prefix.`,
    '«ipaddress.collapse_addresses» làm được. Hoặc nghĩ xem bốn mạng /24 liền nhau là /mấy.', `
Bốn mạng /24 bằng một /22, miễn là bắt đầu đúng mốc: 8 chia hết cho 4. Nhờ gộp như vậy mà bảng của Internet chỉ hơn một triệu dòng.`,
    python({ title: 'Đề bài', run: '10.1.8.0/24 10.1.9.0/24 10.1.10.0/24 10.1.11.0/24' })`
import ipaddress as ipa
nets = [ipa.ip_network(f"10.1.{n}.0/24")
        for n in (8, 9, 10, 11)]
print(*nets)`,
    python({ title: 'Lời giải', run: '10.1.8.0/22' })`
import ipaddress as ipa
nets = [ipa.ip_network(f"10.1.{n}.0/24")
        for n in (8, 9, 10, 11)]
print(*ipa.collapse_addresses(nets))`)],
'ospf': [
  ex('In cả đường đi', HARD, `
Dijkstra ở bài chỉ cho khoảng cách. Sửa để in cả **danh sách router** phải đi qua.`,
    'Bỏ luôn đường đi vào hàng đợi: «(chi phí, router, đường đi tới đó)».', `
Router thật chỉ cần **chặng đầu tiên** của danh sách này để ghi vào bảng định tuyến.`,
    python({ title: 'Đề bài', run: '20' })`
import heapq
links = {"R1": {"R2": 10, "R3": 30},
         "R2": {"R1": 10, "R3": 10},
         "R3": {"R1": 30, "R2": 10}}

def path(start, end):
    done, queue = set(), [(0, start)]
    while queue:
        cost, node = heapq.heappop(queue)
        if node == end:
            return cost
        if node in done:
            continue
        done.add(node)
        for near, c in links[node].items():
            heapq.heappush(queue, (cost + c, near))

print(path("R1", "R3"))   # muốn: 20 R1 → R2 → R3`,
    python({ title: 'Lời giải', run: '20 R1 → R2 → R3' })`
import heapq
links = {"R1": {"R2": 10, "R3": 30},
         "R2": {"R1": 10, "R3": 10},
         "R3": {"R1": 30, "R2": 10}}

def path(start, end):
    done, queue = set(), [(0, start, [start])]
    while queue:
        cost, node, way = heapq.heappop(queue)
        if node == end:
            return cost, " → ".join(way)
        if node in done:
            continue
        done.add(node)
        for near, c in links[node].items():
            heapq.heappush(queue, (cost + c, near, way + [near]))

print(*path("R1", "R3"))`)],
'bgp': [
  ex('Chọn đường kiểu BGP', MID, `
Chọn đường theo hai luật: ưu tiên **loại hàng xóm** (khách hàng, ngang hàng, nhà cung cấp), bằng nhau thì chọn **AS_PATH ngắn hơn**. Đoạn code đang chỉ nhìn độ dài.`,
    'Khoá so sánh có thể là một tuple: «(hạng, độ dài)».', `
Tuple so phần tử đầu trước, bằng nhau mới so phần tử sau, đúng kiểu BGP xét từng tiêu chí. BGP thật còn thêm nhiều tiêu chí nữa.`,
    python({ title: 'Đề bài', run: 'nhà cung cấp' })`
RANK = {"khách hàng": 0, "ngang hàng": 1, "nhà cung cấp": 2}
routes = [("nhà cung cấp", [65001]),
          ("ngang hàng", [65010, 65020, 65001]),
          ("ngang hàng", [65030, 65001])]

best = min(routes, key=lambda r: len(r[1]))
print(best[0])   # muốn: ngang hàng [65030, 65001]`,
    python({ title: 'Lời giải', run: 'ngang hàng [65030, 65001]' })`
RANK = {"khách hàng": 0, "ngang hàng": 1, "nhà cung cấp": 2}
routes = [("nhà cung cấp", [65001]),
          ("ngang hàng", [65010, 65020, 65001]),
          ("ngang hàng", [65030, 65001])]

best = min(routes, key=lambda r: (RANK[r[0]], len(r[1])))
print(*best)`),
  ex('RPKI nói gì?', MID, `
Bản xác nhận nói: AS 65001 được báo «203.0.113.0/24», dài tối đa /24. Viết «check» trả về «hợp lệ», «không hợp lệ» hoặc «không rõ» (không có bản xác nhận nào bao trùm prefix).`,
    'Có bao trùm không, dùng «subnet_of». Rồi mới so AS và độ dài.', `
“Không rõ” khác với “không hợp lệ”: nhiều prefix chưa được ký, nên nhà mạng vẫn nhận loại không rõ.`,
    python({ title: 'Đề bài', run: 'hợp lệ\nhợp lệ\nhợp lệ\nhợp lệ' })`
import ipaddress as ipa
ROA = ("203.0.113.0/24", 24, 65001)

def check(prefix, asn):
    return "hợp lệ"   # viết ở đây

for p, asn in [("203.0.113.0/24", 65001),
               ("203.0.113.0/24", 64999),
               ("203.0.113.0/25", 65001),
               ("198.51.100.0/24", 64999)]:
    print(check(p, asn))`,
    python({ title: 'Lời giải', run: 'hợp lệ\nkhông hợp lệ\nkhông hợp lệ\nkhông rõ' })`
import ipaddress as ipa
ROA = ("203.0.113.0/24", 24, 65001)

def check(prefix, asn):
    net, limit, owner = ROA
    p = ipa.ip_network(prefix)
    if not p.subnet_of(ipa.ip_network(net)):
        return "không rõ"
    ok = asn == owner and p.prefixlen <= limit
    return "hợp lệ" if ok else "không hợp lệ"

for p, asn in [("203.0.113.0/24", 65001),
               ("203.0.113.0/24", 64999),
               ("203.0.113.0/25", 65001),
               ("198.51.100.0/24", 64999)]:
    print(check(p, asn))`)]
});
