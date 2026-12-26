// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'bit-byte': [
  ex('Gói cước nào đủ', EASY, `
Tiệm muốn tải bản sao lưu 5 GB trong **tối đa 10 phút**. Hàm đang quên đổi đơn vị, bạn sửa để in ra tốc độ tối thiểu tính bằng Mbps.`,
    'GB tính bằng byte, còn Mbps tính bằng bit.', `
5 GB là 40.000 megabit, chia cho 600 giây được khoảng 67 Mbps. Nếu quên nhân 8, bạn sẽ mua thiếu tám lần.`,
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
    'Dùng «split(".")» rồi định dạng từng số bằng «:08b».', `
Bốn số trong địa chỉ IP chỉ là bốn byte viết cho người đọc, còn máy luôn thấy một dãy 32 bit. Chương 10 sẽ cắt dãy này làm đôi.`,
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
Các gói có thể đi những đường khác nhau nên tới không đúng thứ tự, nhưng gói nào cũng mang theo số thứ tự. Bạn ghép lại cho đúng câu chào.`,
    'Sắp xếp theo phần tử đầu của mỗi cặp trước khi ghép.', `
Tầng mạng không bảo đảm giữ thứ tự nên bên nhận phải tự xếp. TCP làm đúng việc này cho bạn, bằng số thứ tự trong header.`,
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
Một tấm ảnh dài 4.000 byte, mà mỗi gói chỉ chở tối đa 1.500 byte. Sửa «cut» để cắt đủ, gói cuối ngắn hơn cũng được.`,
    '«range(0, len(data), size)» cho vị trí đầu của từng gói.', `
Gói cuối gần như luôn ngắn hơn, và bên nhận biết được điều đó nhờ độ dài ghi trong header.`,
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
«wrap» bọc ba lớp quanh dữ liệu. Bạn viết «unwrap» để lấy lại dữ liệu gốc, nhớ gỡ từ ngoài vào trong.`,
    'Lớp nào bọc sau cùng thì gỡ đầu tiên.', `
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
Gói đi từ khách qua hai router tới tiệm, nhưng hàm «forward» đang sửa nhầm địa chỉ IP. Sửa để mỗi chặng chỉ đổi đúng lớp cần đổi.`,
    'Xem lại chương 3 bước 3: MAC thì đổi, còn IP giữ nguyên.', `
Nếu router đổi IP đích thành router kế tiếp thì router đó sẽ tưởng gói dành cho mình, và gói không bao giờ tới nơi.`,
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
Có sẵn tốc độ của từng chặng, bạn in ra tên chặng đang giới hạn cả đường đi.`,
    'Hàm «min» nhận thêm tham số «key».', `
Cộng lại hay lấy trung bình đều sai. Dữ liệu phải lọt qua mọi chặng, nên chặng hẹp nhất quyết định.`,
    python({ title: 'Đề bài', run: 'Trung bình 580' })`
hops = {"Wi-Fi": 240, "Cáp quang": 1000, "Server": 500}
print("Trung bình", sum(hops.values()) // len(hops))`,
    python({ title: 'Lời giải', run: 'Wi-Fi 240' })`
hops = {"Wi-Fi": 240, "Cáp quang": 1000, "Server": 500}
name = min(hops, key=hops.get)
print(name, hops[name])`),
  ex('Ảnh nhỏ hay server gần?', HARD, `
Trang tiệm tải một ảnh 200 KB từ server cách 10.000 km, đường 50 Mbps. Tính xem cách nào nhanh hơn: **giảm ảnh còn một nửa** hay **đưa server lại gần còn 1.000 km**? Giả sử một lượt hỏi và một lượt trả lời.`,
    'Tổng thời gian bằng một RTT cộng với thời gian đẩy ảnh lên dây.', `
Đẩy 200 KB chỉ mất 32 ms, còn đi về 20.000 km mất 100 ms. Với tệp nhỏ thì khoảng cách quan trọng hơn kích thước, còn với tệp vài trăm MB thì ngược lại.`,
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
Trong byte đầu của MAC, bit có giá trị 2 cho biết địa chỉ do phần mềm tự đặt. Viết «is_random» để kiểm tra bit đó.`,
    'Phép «&» giữ lại đúng bit bạn muốn xem.', `
«0xda» là «11011010», trong đó bit giá trị 2 đang bật. Đó cũng là lý do chữ số hex thứ hai của MAC ngẫu nhiên luôn là 2, 6, a hoặc e.`,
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
Chỉ cần sai một bit là mã khác hẳn. Bên nhận không biết sai ở đâu nên không sửa được, chỉ bỏ đi.`,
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
Nếu có máy gửi bậy với MAC nguồn là địa chỉ broadcast, đoạn này học luôn địa chỉ đó, và từ đó mọi broadcast chỉ ra một cổng. Sửa để broadcast **luôn** ra mọi cổng.`,
    'Kiểm tra xem đích có phải broadcast không, rồi mới tra bảng.', `
Broadcast không phải địa chỉ của máy nào nên không bao giờ được chuyển tiếp như địa chỉ thường.`,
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
Switch phải quên những mục quá 300 giây. Bảng đang lưu «mac: (cổng, giờ học)». Sửa «find» để mục nào hết hạn thì trả về «None».`,
    'So giờ hiện tại với giờ học.', `
Nếu switch không quên, khi máy chuyển sang cổng khác, frame gửi tới nó cứ đi nhầm cổng cũ cho tới khi nó tự lên tiếng.`,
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
Nếu mỗi lần gửi gói lại hỏi ARP một lần thì cả mạng rất ồn ào. Sửa «mac_of» để chỉ hỏi khi chưa biết.`,
    'Tra «cache» trước, không có thì mới gọi «ask».', `
Lần đầu tốn một broadcast, còn các lần sau lấy từ bảng. Máy thật còn cho mục cũ hết hạn, để không giữ mãi một địa chỉ đã sai.`,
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
Máy 192.168.1.10 gửi gói cho 198.51.100.7 qua gateway 192.168.1.1. Hàm «frame_for» đang điền sai MAC đích nên không máy nào nhận. Bạn sửa lại cho đúng.`,
    'Khi đích ở khác mạng thì MAC đích là của ai?', `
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
  ex('Flood đúng trong VLAN', MID, `
Thêm VLAN vào switch, sao cho broadcast từ một cổng chỉ ra các cổng **cùng VLAN**.`,
    'So «vlan[p]» với «vlan[port]».', `
Chỉ thêm một điều kiện mà một switch thành nhiều switch nhỏ. Thiết bị thật cũng tách bảng MAC theo từng VLAN như vậy.`,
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
Linux có sẵn một switch ảo tên **bridge**, và nó cũng hiểu VLAN. Ba “máy” đang cắm chung một bridge nên «m1» ping được cả hai máy kia. Bạn tách «m3» sang VLAN 20 để «m1» không tới được nó nữa.`,
    '«bridge vlan add dev … vid 20 pvid untagged» đặt VLAN cho một cổng access. Nhớ xoá VLAN 1 mặc định.', `
«pvid» là VLAN gán cho frame đi vào, còn «untagged» là gỡ thẻ khi đi ra. Có cả hai thì đó chính là một cổng access. IP của «m3» vẫn cùng dải với «m1», nhưng ARP không qua được vách ngăn.`,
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
Quét quanh tiệm thì thấy các mạng hàng xóm ở những kênh dưới đây. Trong ba kênh 1, 6, 11, kênh nào ít bị ảnh hưởng nhất? Hai kênh cách nhau dưới 5 số thì coi là chồng lên nhau.`,
    'Với mỗi kênh, đếm số mạng có khoảng cách nhỏ hơn 5.', `
Kênh 6 chỉ dính các mạng ở kênh 3 và 8. Đếm số mạng chỉ là ước lượng, vì một mạng ở xa mà vắng thì ít hại hơn một mạng ngay sát vách.`,
    python({ title: 'Đề bài', run: 'chọn kênh 1' })`
nearby = [1, 1, 3, 8, 11, 11, 12]

def crowd(channel):
    return 0   # viết ở đây

print("chọn kênh", min([1, 6, 11], key=crowd))`,
    python({ title: 'Lời giải', run: 'chọn kênh 6' })`
nearby = [1, 1, 3, 8, 11, 11, 12]

def crowd(channel):
    return sum(abs(channel - x) < 5 for x in nearby)

print("chọn kênh", min([1, 6, 11], key=crowd))`),
  ex('Chia kênh cho bốn bộ phát', MID, `
Tiệm lắp bốn bộ phát 2,4 GHz, và «hear» ghi mỗi bộ nghe thấy những bộ nào. Hiện cả bốn đều dùng kênh 1. Viết lại «plan» để hai bộ nghe thấy nhau không bao giờ trùng kênh, chỉ dùng kênh 1, 6 và 11.`,
    'Đi qua từng bộ phát, bỏ những kênh mà hàng xóm của nó đã lấy, rồi chọn kênh nhỏ nhất còn lại.', `
Hai bộ ở xa nhau thì dùng lại một kênh cũng không sao, vì chúng không nghe thấy nhau. Nếu có bốn bộ mà bộ nào cũng nghe thấy ba bộ kia thì ba kênh không đủ. Khi đó bạn phải giảm công suất phát hoặc chuyển bớt sang 5 GHz.`,
    python({ title: 'Đề bài', run: 'trùng kênh: 4 cặp' })`
hear = {"quầy": ["bếp", "tầng 2"],
        "bếp": ["quầy", "tầng 2"],
        "tầng 2": ["quầy", "bếp", "sân"],
        "sân": ["tầng 2"]}

def plan():
    return {ap: 1 for ap in hear}   # sửa ở đây

got = plan()
bad = [(a, b) for a in hear for b in hear[a]
       if a < b and got[a] == got[b]]
print("trùng kênh:", len(bad), "cặp")`,
    python({ title: 'Lời giải', run: "{'quầy': 1, 'bếp': 6, 'tầng 2': 11, 'sân': 1}\ntrùng kênh: 0 cặp" })`
hear = {"quầy": ["bếp", "tầng 2"],
        "bếp": ["quầy", "tầng 2"],
        "tầng 2": ["quầy", "bếp", "sân"],
        "sân": ["tầng 2"]}

def plan():
    got = {}
    for ap in hear:
        used = {got.get(near) for near in hear[ap]}
        got[ap] = min({1, 6, 11} - used)
    return got

got = plan()
bad = [(a, b) for a in hear for b in hear[a]
       if a < b and got[a] == got[b]]
print(got)
print("trùng kênh:", len(bad), "cặp")`)]
});

/* III. IP và định tuyến */
Object.assign(EX, {
'dia-chi-ip': [
  ex('Từ prefix ra mask', EASY, `
Viết «mask» đổi số prefix thành subnet mask viết kiểu bốn số.`,
    '«ipaddress.ip_network(f"0.0.0.0/{p}").netmask» làm sẵn việc này. Còn muốn tự làm thì tạo 32 bit với p số 1 ở đầu.', `
Bạn dịch trái «0xffffffff» đi 32 − p bit, giữ lại 32 bit cuối, rồi cắt thành bốn byte.`,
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
    'Đối tượng địa chỉ có sẵn «is_loopback», «is_link_local», «is_private». Bạn cần kiểm tra theo đúng thứ tự.', `
Trong Python, «is_private» đúng cả với loopback và link-local, nên phải hỏi hai loại kia **trước**.`,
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
    'Bước nhảy là «2 ** (32 - prefix)». Bạn làm tròn xuống bội số của bước nhảy.', `
Khi coi cả địa chỉ là một số 32 bit, bạn không cần biết prefix cắt ở byte nào. Bốn bước ở chương này cũng là phép tính đó, chỉ khác là làm bằng đầu.`,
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
Hai máy được đặt IP bằng tay, cắm cùng một switch mà không nói chuyện được. In ra «True» nếu chúng cùng mạng.`,
    'So sánh «.network» của hai «ip_interface».', `
Nếu máy thứ hai gõ nhầm prefix thì cũng hỏng, nên phải so cả địa chỉ mạng lẫn prefix.`,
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
«send» mô phỏng một gói đi qua các router và trả về ai đã trả lời. Viết vòng lặp tăng TTL để in ra cả đường đi, dừng khi tới đích.`,
    'Bắt đầu với TTL bằng 1, tăng dần cho tới khi người trả lời là «path[-1]».', `
Bạn không cần quyền gì đặc biệt ở các router, chỉ cần chúng làm đúng luật là khi TTL về 0 thì báo lại.`,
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
Đây là 20 byte đầu của một gói thật, nhưng đoạn code đang đọc sai vị trí. Dùng «struct» để đọc ra TTL, tên giao thức bên trong và địa chỉ đích.`,
    'TTL ở byte 8, protocol ở byte 9, nguồn ở 12 tới 15, đích ở 16 tới 19.', `
Vị trí của mỗi trường là cố định, đúng như lưới ô ở bước 1 của chương 12. Wireshark cũng làm việc này, nhưng cho hàng nghìn giao thức.`,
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
Server cấp địa chỉ từ một dải nhỏ. Hiện giờ máy cũ quay lại vẫn bị cấp địa chỉ mới, nên chẳng mấy chốc là hết dải. Sửa để server **nhớ** máy cũ theo MAC.`,
    'Tra «leases» trước, chưa có thì mới lấy địa chỉ mới.', `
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
    print(mac, "→", request(mac))`),
  ex('Quán hết địa chỉ giữa giờ trưa', MID, `
Quán chỉ có 20 địa chỉ, cứ 5 phút lại có một khách mới. «refused» đếm số khách không xin được địa chỉ trong bốn giờ, nhưng nó quên thu lại những địa chỉ đã hết hạn thuê. Sửa để thấy thời hạn thuê ảnh hưởng thế nào.`,
    'Đầu mỗi vòng lặp, chỉ giữ lại những giờ hết hạn lớn hơn «now».', `
Khách về mà điện thoại không báo gì, nên server chỉ lấy lại được địa chỉ khi hết hạn. Thuê 24 giờ thì hợp với văn phòng, còn quán đông khách vãng lai thì nên đặt một, hai giờ.`,
    python({ title: 'Đề bài', run: 'thuê 24 giờ: 28 khách không có mạng\nthuê 1 giờ: 28 khách không có mạng' })`
def refused(lease):
    ends, lost = [], 0            # giờ hết hạn của mỗi địa chỉ
    for now in range(0, 240, 5):  # phút thứ 0, 5, 10…
        if len(ends) < 20:
            ends.append(now + lease)
        else:
            lost += 1
    return lost

for hours in [24, 1]:
    n = refused(hours * 60)
    print(f"thuê {hours} giờ: {n} khách không có mạng")`,
    python({ title: 'Lời giải', run: 'thuê 24 giờ: 28 khách không có mạng\nthuê 1 giờ: 0 khách không có mạng' })`
def refused(lease):
    ends, lost = [], 0            # giờ hết hạn của mỗi địa chỉ
    for now in range(0, 240, 5):  # phút thứ 0, 5, 10…
        ends = [end for end in ends if end > now]
        if len(ends) < 20:
            ends.append(now + lease)
        else:
            lost += 1
    return lost

for hours in [24, 1]:
    n = refused(hours * 60)
    print(f"thuê {hours} giờ: {n} khách không có mạng")`)],
'nat': [
  ex('Bảng NAT bằng Python', HARD, `
«out» đã ghi bảng cho gói đi ra. Bạn viết «back» cho gói trả lời: trả về máy bên trong, hoặc «None» nếu không có ai trong nhà hỏi.`,
    'Dò bảng theo giá trị, hoặc giữ thêm một bảng ngược.', `
Dùng bảng ngược thì tra nhanh hơn. Gói lạ không có trong bảng nên trả về «None», và đó là lý do người ngoài không tự vào được.`,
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
print(back(40002), back(40009))`),
  ex('Mở một cổng cho bên ngoài', EASY, `
Bạn chạy web server ở nhà và đã ghi luật port forwarding vào «forward», nhưng router chưa dùng tới nó. Sửa «come_in» để gói tới cổng 443 vào được server, còn cổng lạ vẫn bị bỏ.`,
    'Tra «table» trước. Không thấy thì tra «forward», vẫn không thấy thì bỏ gói.', `
«table» do router tự ghi khi máy trong nhà gọi ra, còn «forward» do bạn ghi và nằm đó mãi. Vì vậy bạn chỉ nên mở đúng cổng cần dùng, và xoá đi khi không dùng nữa.`,
    python({ title: 'Đề bài', run: "40001 → ('192.168.1.20', 51000)\n443 → bỏ gói\n22 → bỏ gói" })`
table = {40001: ("192.168.1.20", 51000)}   # Lan mở web
forward = {443: ("192.168.1.10", 443)}     # bạn tự ghi

def come_in(port):
    return table.get(port, "bỏ gói")

for port in [40001, 443, 22]:
    print(port, "→", come_in(port))`,
    python({ title: 'Lời giải', run: "40001 → ('192.168.1.20', 51000)\n443 → ('192.168.1.10', 443)\n22 → bỏ gói" })`
table = {40001: ("192.168.1.20", 51000)}   # Lan mở web
forward = {443: ("192.168.1.10", 443)}     # bạn tự ghi

def come_in(port):
    return table.get(port) or forward.get(port, "bỏ gói")

for port in [40001, 443, 22]:
    print(port, "→", come_in(port))`)],
'ipv6': [
  ex('Tách cổng khỏi địa chỉ', MID, `
Hàm này tách «địa-chỉ:cổng» bằng cách cắt ở dấu hai chấm, nên gặp IPv6 là hỏng ngay. Sửa để đúng với cả hai loại.`,
    '«urllib.parse.urlsplit("//" + text)» hiểu cả ngoặc vuông.', `
Địa chỉ IPv6 chứa sẵn dấu hai chấm, nên mới có luật đặt trong ngoặc vuông. Khi dùng thư viện thay vì tự cắt chuỗi, bạn tránh được cả loại lỗi này.`,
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
print(split("[2001:db8::1]:443"))`),
  ex('Viết địa chỉ ra đủ tám nhóm', MID, `
Hai cách viết khác nhau có thể là cùng một địa chỉ, nên so bằng chuỗi hay bị sai. Viết «full» để đưa địa chỉ về dạng đầy đủ, gồm tám nhóm, mỗi nhóm bốn chữ số hex. Lần này bạn đừng dùng «ipaddress».`,
    'Cắt ở «::» một lần bằng «partition». Đếm xem hai bên có bao nhiêu nhóm, phần còn thiếu cho đủ tám là các nhóm 0.', `
«::» chỉ được xuất hiện một lần, vì có hai lần thì không biết mỗi bên thiếu bao nhiêu nhóm. Trong code thật, bạn so hai đối tượng «ip_address» thay vì so hai chuỗi.`,
    python({ title: 'Đề bài', run: '2001:db8::1\nfe80::a:b' })`
def full(text):
    return text   # viết ở đây

print(full("2001:db8::1"))
print(full("fe80::a:b"))`,
    python({ title: 'Lời giải', run: '2001:0db8:0000:0000:0000:0000:0000:0001\nfe80:0000:0000:0000:0000:0000:000a:000b' })`
def full(text):
    head, _, tail = text.partition("::")
    left = head.split(":") if head else []
    right = tail.split(":") if tail else []
    gap = ["0"] * (8 - len(left) - len(right))
    return ":".join(g.zfill(4) for g in left + gap + right)

print(full("2001:db8::1"))
print(full("fe80::a:b"))`)],
'bang-dinh-tuyen': [
  ex('Bỏ quên độ dài prefix', EASY, `
Hàm này trả về dòng khớp **đầu tiên** nên gói đi sai hướng. Sửa lại theo luật khớp dài nhất.`,
    'Lấy «max» theo «prefixlen» trong các mạng khớp.', `
Thứ tự ghi trong bảng không được ảnh hưởng tới kết quả. Đây là điểm khác với luật firewall, nơi thứ tự rất quan trọng.`,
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
Chi nhánh có bốn mạng /24 liền nhau, báo từng dòng cho nhà mạng thì dài. Bạn gộp chúng thành **một** prefix.`,
    'Dùng «ipaddress.collapse_addresses», hoặc nghĩ xem bốn mạng /24 liền nhau là /mấy.', `
Bốn mạng /24 bằng một /22, miễn là bắt đầu đúng mốc, ở đây 8 chia hết cho 4. Nhờ gộp như vậy mà bảng của Internet chỉ có hơn một triệu dòng.`,
    python({ title: 'Đề bài', run: '10.1.8.0/24 10.1.9.0/24 10.1.10.0/24 10.1.11.0/24' })`
import ipaddress as ipa
nets = [ipa.ip_network(f"10.1.{n}.0/24")
        for n in (8, 9, 10, 11)]
print(*nets)`,
    python({ title: 'Lời giải', run: '10.1.8.0/22' })`
import ipaddress as ipa
nets = [ipa.ip_network(f"10.1.{n}.0/24")
        for n in (8, 9, 10, 11)]
print(*ipa.collapse_addresses(nets))`),
  ex('Tự chuyển sang đường 4G khi đứt cáp', EASY, `
Tiệm có hai đường ra Internet là cáp quang và 4G. Cả hai cùng là default route, đường nào có metric nhỏ hơn thì được ưu tiên. Sửa «gateway» để chọn đúng đường trong những đường **còn sống**.`,
    'Lọc những đường có «up» là «True», rồi lấy «min» theo «metric».', `
Máy Linux dùng NetworkManager đặt metric 100 cho mạng dây và 600 cho Wi-Fi, nên hễ cắm dây là máy tự chuyển sang dây. Có một trường hợp cách này không cứu được là dây vẫn cắm mà nhà mạng hỏng ở phía xa. Router thấy cổng vẫn sáng nên không đổi đường, trừ khi bạn cho nó ping thử ra ngoài đều đặn.`,
    python({ title: 'Đề bài', run: 'bình thường: cáp quang\nđứt cáp: cáp quang' })`
routes = [{"name": "4G", "metric": 600, "up": True},
          {"name": "cáp quang", "metric": 100, "up": True}]

def gateway():
    return routes[1]["name"]   # sửa ở đây

print("bình thường:", gateway())
routes[1]["up"] = False
print("đứt cáp:", gateway())`,
    python({ title: 'Lời giải', run: 'bình thường: cáp quang\nđứt cáp: 4G' })`
routes = [{"name": "4G", "metric": 600, "up": True},
          {"name": "cáp quang", "metric": 100, "up": True}]

def gateway():
    alive = [r for r in routes if r["up"]]
    return min(alive, key=lambda r: r["metric"])["name"]

print("bình thường:", gateway())
routes[1]["up"] = False
print("đứt cáp:", gateway())`)],
'ospf': [
  ex('In cả đường đi', HARD, `
Dijkstra trong bài chỉ cho khoảng cách. Sửa để in cả **danh sách router** phải đi qua.`,
    'Cho luôn đường đi vào hàng đợi: «(chi phí, router, đường đi tới đó)».', `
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

print(*path("R1", "R3"))`),
  ex('Tìm sợi dây không có đường thay thế', MID, `
OSPF chỉ tự đổi đường được khi **có** đường khác để đổi. Viết «weak» trả về những dây mà chỉ cần đứt một dây đó là có router bị cô lập. Hàm «connected» đã có sẵn.`,
    'Bỏ thử từng dây ra khỏi danh sách rồi hỏi «connected».', `
R1, R2, R3 nối thành vòng nên đứt dây nào trong đó cũng còn đường vòng lại. R4 và R5 thì mỗi máy chỉ có một đường về. Bạn nên chạy phép thử này trên sơ đồ mạng thật trước khi quyết định kéo thêm dây nào.`,
    python({ title: 'Đề bài', run: 'dây nguy hiểm: []' })`
links = [("R1", "R2"), ("R2", "R3"), ("R3", "R1"),
         ("R3", "R4"), ("R4", "R5")]

def connected(links):
    seen = {"R1"}
    for _ in links:                  # lan dần từ R1
        for a, b in links:
            if a in seen or b in seen:
                seen |= {a, b}
    return len(seen) == 5

def weak():
    return []   # viết ở đây

print("dây nguy hiểm:", weak())`,
    python({ title: 'Lời giải', run: "dây nguy hiểm: [('R3', 'R4'), ('R4', 'R5')]" })`
links = [("R1", "R2"), ("R2", "R3"), ("R3", "R1"),
         ("R3", "R4"), ("R4", "R5")]

def connected(links):
    seen = {"R1"}
    for _ in links:                  # lan dần từ R1
        for a, b in links:
            if a in seen or b in seen:
                seen |= {a, b}
    return len(seen) == 5

def weak():
    return [cut for cut in links
            if not connected([x for x in links if x != cut])]

print("dây nguy hiểm:", weak())`)],
'bgp': [
  ex('Chọn đường kiểu BGP', MID, `
Chọn đường theo hai luật: ưu tiên **loại hàng xóm** (khách hàng, ngang hàng, nhà cung cấp), nếu bằng nhau thì chọn **AS_PATH ngắn hơn**. Đoạn code hiện chỉ nhìn độ dài.`,
    'Khoá so sánh có thể là một tuple: «(hạng, độ dài)».', `
Tuple so phần tử đầu trước, bằng nhau thì mới so phần tử sau, giống cách BGP xét từng tiêu chí. BGP thật còn có thêm nhiều tiêu chí nữa.`,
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
  ex('RPKI cho kết quả gì?', MID, `
Bản xác nhận ghi: AS 65001 được báo «203.0.113.0/24», dài tối đa /24. Viết «check» trả về «hợp lệ», «không hợp lệ» hoặc «không rõ» (khi không có bản xác nhận nào bao trùm prefix).`,
    'Dùng «subnet_of» để xem có bao trùm không, rồi mới so AS và độ dài.', `
“Không rõ” khác với “không hợp lệ”. Nhiều prefix chưa được ký, nên nhà mạng vẫn nhận loại không rõ.`,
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

/* IV. Giao vận */
Object.assign(EX, {
'cong-socket': [
  ex('Đọc cho hết', MID, `
«recv(1024)» chỉ trả về những gì **đang có sẵn**, nên thực đơn dài bị cụt. Sửa client để đọc tới khi tiệm đóng kết nối.`,
    '«recv» trả về «b""» khi bên kia đã đóng.', `
Đây là cách đúng để đọc mọi dữ liệu từ TCP: đọc lặp lại, gom vào một biến, và phải biết lúc nào thì hết.`,
    python({ title: 'Đề bài', run: 'nhận 1024 byte' })`
def handle(conn):
    with conn:
        conn.sendall(b"banh " * 2000)

shop = open_shop(handle)
with socket.create_connection(shop) as s:
    data = s.recv(1024)
print("nhận", len(data), "byte")   # muốn: 10000`,
    python({ title: 'Lời giải', run: 'nhận 10000 byte' })`
def handle(conn):
    with conn:
        conn.sendall(b"banh " * 2000)

shop = open_shop(handle)
data = b""
with socket.create_connection(shop) as s:
    while chunk := s.recv(1024):
        data += chunk
print("nhận", len(data), "byte")`),
  ex('Phục vụ nhiều khách cùng lúc', HARD, `
Khách đầu tiên cầm máy mà chưa nói gì, thế là khách thứ hai phải chờ. Sửa server để mỗi khách có một **thread** riêng.`,
    'Gọi «threading.Thread(target=serve, args=(conn,)).start()» trong vòng lặp «accept».', `
Vòng «accept» phải rảnh thật nhanh để đón người sau. Server lớn dùng «asyncio» hoặc một nhóm thread cố định, nhưng ý thì vẫn vậy.`,
    python({ title: 'Đề bài', solo: 1, run: 'Bình phải chờ' })`
import socket, threading

server = socket.create_server(("127.0.0.1", 0))

def serve(conn):
    with conn:
        conn.sendall(b"ok " + conn.recv(99))

def loop():
    while True:
        conn, _ = server.accept()
        serve(conn)

threading.Thread(target=loop, daemon=True).start()
an = socket.create_connection(server.getsockname())
binh = socket.create_connection(server.getsockname())
binh.settimeout(0.5)
binh.sendall(b"Binh")
try:
    print(binh.recv(99).decode())
except TimeoutError:
    print("Bình phải chờ")`,
    python({ title: 'Lời giải', solo: 1, run: 'ok Binh' })`
import socket, threading

server = socket.create_server(("127.0.0.1", 0))

def serve(conn):
    with conn:
        conn.sendall(b"ok " + conn.recv(99))

def loop():
    while True:
        conn, _ = server.accept()
        threading.Thread(target=serve, args=(conn,),
                         daemon=True).start()

threading.Thread(target=loop, daemon=True).start()
an = socket.create_connection(server.getsockname())
binh = socket.create_connection(server.getsockname())
binh.settimeout(0.5)
binh.sendall(b"Binh")
try:
    print(binh.recv(99).decode())
except TimeoutError:
    print("Bình phải chờ")`),
  ex('Hỏi lại khi UDP mất gói', MID, `
Server này giả vờ làm rơi câu hỏi đầu tiên, nên client chờ mãi rồi báo lỗi. Sửa «ask» để hỏi tối đa ba lần, và trả về “không ai trả lời” nếu cả ba lần đều im lặng.`,
    'Cho phần gửi và nhận vào vòng lặp «for _ in range(3)», gặp «TimeoutError» thì «continue».', `
Với TCP thì hệ điều hành tự gửi lại, còn với UDP thì app phải tự lo. Máy bạn hỏi DNS cũng làm đúng như vậy. Hãy để ý là server có thể nhận được một câu hỏi hai lần, nên chỉ hỏi lại kiểu này với những việc làm hai lần cũng không sao.`,
    python({ title: 'Đề bài', solo: 1, bad: 'TimeoutError' })`
import socket, threading

server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
server.bind(("127.0.0.1", 0))

def loop():
    for n in range(9):
        question, who = server.recvfrom(999)
        if n > 0:                    # câu đầu tiên bị rơi
            server.sendto("còn bánh".encode(), who)

threading.Thread(target=loop, daemon=True).start()

def ask():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.settimeout(0.3)
        s.sendto(b"con banh khong?", server.getsockname())
        return s.recv(999).decode()

print(ask())`,
    python({ title: 'Lời giải', solo: 1, run: 'còn bánh' })`
import socket, threading

server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
server.bind(("127.0.0.1", 0))

def loop():
    for n in range(9):
        question, who = server.recvfrom(999)
        if n > 0:                    # câu đầu tiên bị rơi
            server.sendto("còn bánh".encode(), who)

threading.Thread(target=loop, daemon=True).start()

def ask():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.settimeout(0.3)
        for _ in range(3):
            s.sendto(b"con banh khong?", server.getsockname())
            try:
                return s.recv(999).decode()
            except TimeoutError:
                continue
    return "không ai trả lời"

print(ask())`)],
'ket-noi-tcp': [
  ex('Cổng nào đang mở?', MID, `
Viết «is_open» thử nối tới một cổng và trả về «True» nếu có chương trình nghe. Bạn chỉ dùng nó với máy của **chính mình**.`,
    '«create_connection» thành công nghĩa là cổng đang mở. Bắt «OSError» cho các trường hợp còn lại.', `
«ConnectionRefusedError» và «TimeoutError» đều là «OSError». Khi gỡ lỗi kỹ, bạn nên phân biệt hai loại này như trong bài.`,
    python({ title: 'Đề bài', solo: 1, run: 'False False' })`
import socket

def is_open(host, port):
    return False   # viết ở đây

server = socket.create_server(("127.0.0.1", 0))
port = server.getsockname()[1]
print(is_open("127.0.0.1", port), is_open("127.0.0.1", 9))
# muốn: True False`,
    python({ title: 'Lời giải', solo: 1, run: 'True False' })`
import socket

def is_open(host, port):
    try:
        socket.create_connection((host, port), timeout=2).close()
        return True
    except OSError:
        return False

server = socket.create_server(("127.0.0.1", 0))
port = server.getsockname()[1]
print(is_open("127.0.0.1", port), is_open("127.0.0.1", 9))`),
  ex('Đọc cờ TCP', MID, `
Trong byte cờ của TCP, FIN có giá trị 1, SYN là 2, RST là 4, PSH là 8, ACK là 16. Viết «names» để đổi số thành tên các cờ.`,
    'Với mỗi cờ, bạn kiểm tra «value & bit».', `
«0x12» là 18, tức 16 + 2, nên SYN và ACK cùng bật. Đó là gói thứ hai của bắt tay. Trong Wireshark bạn lọc được đúng như vậy: «tcp.flags == 0x12».`,
    python({ title: 'Đề bài', run: '0x2\n0x12\n0x11\n0x4' })`
FLAGS = {"FIN": 1, "SYN": 2, "RST": 4, "PSH": 8, "ACK": 16}

def names(value):
    return hex(value)   # viết ở đây

for v in [0x02, 0x12, 0x11, 0x04]:
    print(names(v))`,
    python({ title: 'Lời giải', run: 'SYN\nSYN ACK\nFIN ACK\nRST' })`
FLAGS = {"FIN": 1, "SYN": 2, "RST": 4, "PSH": 8, "ACK": 16}

def names(value):
    return " ".join(k for k, bit in FLAGS.items()
                    if value & bit)

for v in [0x02, 0x12, 0x11, 0x04]:
    print(names(v))`)],
'tin-cay': [
  ex('Bên nhận trả ACK gì?', HARD, `
Mỗi gói là «(số thứ tự, độ dài)». Viết «ack» để sau mỗi gói, bên nhận trả về **byte kế tiếp đang chờ**, kể cả khi gói tới sai thứ tự.`,
    'Giữ lại các gói tới sớm. Mỗi khi có gói mới, bạn tăng số đang chờ lên chừng nào còn gói nối tiếp.', `
Gói 2001 tới sớm hai lần chỉ làm lặp lại ACK 1001. Khi gói 1001 tới, ACK nhảy thẳng lên 4001, đúng như phần “ACK trùng” trong bài.`,
    python({ title: 'Đề bài', run: '1001 3001 4001 2001' })`
packets = [(1, 1000), (2001, 1000), (3001, 1000), (1001, 1000)]

def receiver():
    def ack(seq, size):
        return seq + size   # sai khi tới lộn
    return ack

ack = receiver()
print(*[ack(*p) for p in packets])   # muốn: 1001 1001 1001 4001`,
    python({ title: 'Lời giải', run: '1001 1001 1001 4001' })`
packets = [(1, 1000), (2001, 1000), (3001, 1000), (1001, 1000)]

def receiver():
    early, want = {}, 1
    def ack(seq, size):
        nonlocal want
        early[seq] = size
        while want in early:
            want += early.pop(want)
        return want
    return ack

ack = receiver()
print(*[ack(*p) for p in packets])`),
  ex('Thử lại cho khéo', MID, `
App gọi server, hỏng thì thử lại ngay lập tức năm lần, dồn dập đúng lúc server đang yếu. Sửa để thời gian chờ **gấp đôi** sau mỗi lần, giống RTO của TCP. Bạn in ra thời gian chờ thay vì chờ thật.`,
    'Lần thứ n chờ «2 ** n» lần thời gian đầu.', `
Trong thực tế, bạn nên cộng thêm một chút **ngẫu nhiên**, để hàng nghìn máy không thử lại vào đúng một lúc.`,
    python({ title: 'Đề bài', run: '[0, 0, 0, 0, 0]' })`
def waits(times, first=0.5):
    return [0 for n in range(times)]

print(waits(5))`,
    python({ title: 'Lời giải', run: '[0.5, 1.0, 2.0, 4.0, 8.0]' })`
def waits(times, first=0.5):
    return [first * 2 ** n for n in range(times)]

print(waits(5))`)],
'tac-nghen': [
  ex('Slow start mất mấy lượt?', MID, `
Trang có 200 KB, mỗi gói 1.460 byte, cwnd bắt đầu bằng 10 và gấp đôi mỗi RTT. Tính số lượt đi về để gửi hết, rồi thử cả với 14 KB.`,
    'Bạn lặp lại: mỗi lượt gửi được cwnd gói, rồi nhân đôi cwnd.', `
14 KB vừa đúng **một** lượt. Vì vậy người ta khuyên đặt phần quan trọng nhất của trang trong 14 KB đầu.`,
    python({ title: 'Đề bài', run: '1 1' })`
def rounds(size, cwnd=10, mss=1460):
    return 1   # viết ở đây

print(rounds(14_000), rounds(200_000))`,
    python({ title: 'Lời giải', run: '1 4' })`
def rounds(size, cwnd=10, mss=1460):
    count = 0
    while size > 0:
        size -= cwnd * mss
        cwnd *= 2
        count += 1
    return count

print(rounds(14_000), rounds(200_000))`),
  ex('Vẽ răng cưa', HARD, `
Viết phần còn thiếu của Reno. Dưới ngưỡng thì cwnd gấp đôi (nhưng không vượt ngưỡng), từ ngưỡng trở lên thì cộng 1. Khi mất gói, đặt ngưỡng bằng nửa cwnd và cho cwnd về đúng ngưỡng đó.`,
    'Có ba nhánh: mất gói, cwnd nhỏ hơn ngưỡng, và trường hợp còn lại.', `
Nhờ giảm nhanh mà tăng chậm, nhiều kết nối cùng chia một đường sẽ dần dần được phần gần bằng nhau.`,
    python({ title: 'Đề bài', run: '[1, 1, 1, 1, 1, 1, 1, 1]' })`
def reno(rounds, lost, cwnd=1, limit=8):
    history = []
    for r in range(rounds):
        history.append(cwnd)
        # sửa cwnd và limit ở đây
    return history

print(reno(8, lost={5}))`,
    python({ title: 'Lời giải', run: '[1, 2, 4, 8, 9, 10, 5, 6]' })`
def reno(rounds, lost, cwnd=1, limit=8):
    history = []
    for r in range(rounds):
        history.append(cwnd)
        if r in lost:
            limit = cwnd // 2
            cwnd = limit
        elif cwnd < limit:
            cwnd = min(cwnd * 2, limit)
        else:
            cwnd += 1
    return history

print(reno(8, lost={5}))`)],
'quic': [
  ex('Tính thời gian mở trang', EASY, `
RTT là 80 ms. Tính thời gian tới khi nhận được byte đầu tiên của câu trả lời, với ba kiểu kết nối. Công thức hiện quên mất lượt của chính yêu cầu.`,
    'Mỗi kiểu cần một số RTT để bắt tay, cộng thêm 1 RTT cho yêu cầu và trả lời.', `
Mỗi lần mở kết nối chênh nhau 80 ms. Trên mạng di động có RTT 200 ms thì chênh tới 200 ms, nên QUIC có ích nhất ở mạng có độ trễ cao.`,
    python({ title: 'Đề bài', run: 'TCP+TLS 160 ms\nQUIC 80 ms\nQUIC 0-RTT 0 ms' })`
kinds = {"TCP+TLS": 2, "QUIC": 1, "QUIC 0-RTT": 0}
for name, rtts in kinds.items():
    print(name, rtts * 80, "ms")`,
    python({ title: 'Lời giải', run: 'TCP+TLS 240 ms\nQUIC 160 ms\nQUIC 0-RTT 80 ms' })`
kinds = {"TCP+TLS": 2, "QUIC": 1, "QUIC 0-RTT": 0}
for name, rtts in kinds.items():
    print(name, (rtts + 1) * 80, "ms")`),
  ex('Một hàng hay nhiều hàng', HARD, `
Gói thứ hai (của A) tới trễ, ở nhịp 9. Hàm «tcp» giao dữ liệu theo **một** thứ tự chung. Viết «quic» để mỗi luồng chỉ chờ gói của chính nó, rồi so lúc mỗi tệp xong.`,
    'Với TCP, giờ giao của một gói là lớn nhất trong mọi gói đứng trước. Với QUIC, bạn chỉ xét các gói cùng luồng.', `
B và C xong ở nhịp 5 và 6 thay vì 9. Lợi ích của “luồng độc lập” nằm trọn ở đây.`,
    python({ title: 'Đề bài', run: "{'A': 9, 'B': 9, 'C': 9}\n{'A': 9, 'B': 9, 'C': 9}" })`
# (luồng, nhịp tới nơi), theo thứ tự gửi
packets = [("A", 1), ("A", 9), ("B", 3), ("C", 4),
           ("B", 5), ("C", 6)]

def tcp(packets):
    done, latest = {}, 0
    for stream, at in packets:
        latest = max(latest, at)
        done[stream] = latest
    return done

quic = tcp   # viết hàm riêng ở đây

print(tcp(packets))
print(quic(packets))`,
    python({ title: 'Lời giải', run: "{'A': 9, 'B': 9, 'C': 9}\n{'A': 9, 'B': 5, 'C': 6}" })`
# (luồng, nhịp tới nơi), theo thứ tự gửi
packets = [("A", 1), ("A", 9), ("B", 3), ("C", 4),
           ("B", 5), ("C", 6)]

def tcp(packets):
    done, latest = {}, 0
    for stream, at in packets:
        latest = max(latest, at)
        done[stream] = latest
    return done

def quic(packets):
    done = {}
    for stream, at in packets:
        done[stream] = max(done.get(stream, 0), at)
    return done

print(tcp(packets))
print(quic(packets))`)]
});

/* V. Ứng dụng */
Object.assign(EX, {
'dns': [
  ex('Cache biết hết hạn', MID, `
Resolver tí hon này nhớ câu trả lời **mãi mãi**, nên bạn đổi IP rồi mà nó vẫn trả IP cũ. Sửa để tôn trọng TTL. Biến «now» đóng vai đồng hồ.`,
    'Lưu thêm giờ hết hạn là «now + ttl», rồi so với «now» trước khi dùng.', `
Lần hỏi ở giây 400 đã quá 300 giây nên phải hỏi lại, và nhờ vậy nhận được IP mới.`,
    python({ title: 'Đề bài', run: '203.0.113.10 203.0.113.10' })`
real = {"tiembanh.example": ("203.0.113.10", 300)}
cache = {}

def lookup(name, now):
    if name in cache:
        return cache[name]
    ip, ttl = real[name]
    cache[name] = ip
    return ip

a = lookup("tiembanh.example", now=0)
real["tiembanh.example"] = ("203.0.113.99", 300)
b = lookup("tiembanh.example", now=400)
print(a, b)   # muốn: 203.0.113.10 203.0.113.99`,
    python({ title: 'Lời giải', run: '203.0.113.10 203.0.113.99' })`
real = {"tiembanh.example": ("203.0.113.10", 300)}
cache = {}

def lookup(name, now):
    if name in cache and cache[name][1] > now:
        return cache[name][0]
    ip, ttl = real[name]
    cache[name] = (ip, now + ttl)
    return ip

a = lookup("tiembanh.example", now=0)
real["tiembanh.example"] = ("203.0.113.99", 300)
b = lookup("tiembanh.example", now=400)
print(a, b)`),
  ex('Đi theo CNAME', MID, `
«www» là bí danh trỏ tới một tên khác, và tên đó lại có bản ghi A. Viết «resolve» đi theo CNAME cho tới khi gặp A. Trong dữ liệu có hai tên trỏ vòng vào nhau, khi đó phải báo lỗi thay vì chạy mãi.`,
    'Lặp tối đa vài lần, chẳng hạn 8 lần. Quá số đó thì báo «SERVFAIL».', `
Resolver thật cũng giới hạn số bước. Đếm bước thì đơn giản hơn nhớ mọi tên đã qua, mà vẫn an toàn.`,
    python({ title: 'Đề bài', run: 'tiembanh.example\nb.example' })`
zone = {"www.tiembanh.example": ("CNAME", "tiembanh.example"),
        "tiembanh.example": ("A", "203.0.113.10"),
        "a.example": ("CNAME", "b.example"),
        "b.example": ("CNAME", "a.example")}

def resolve(name):
    kind, value = zone[name]
    return value

print(resolve("www.tiembanh.example"))
print(resolve("a.example"))`,
    python({ title: 'Lời giải', run: '203.0.113.10\nSERVFAIL' })`
zone = {"www.tiembanh.example": ("CNAME", "tiembanh.example"),
        "tiembanh.example": ("A", "203.0.113.10"),
        "a.example": ("CNAME", "b.example"),
        "b.example": ("CNAME", "a.example")}

def resolve(name):
    for _ in range(8):
        kind, value = zone[name]
        if kind == "A":
            return value
        name = value
    return "SERVFAIL"

print(resolve("www.tiembanh.example"))
print(resolve("a.example"))`)],
'http': [
  ex('Đọc một câu trả lời HTTP', MID, `
Tách câu trả lời thô thành mã trạng thái, header và thân. Header không phân biệt hoa thường, nên hãy đổi tên về chữ thường.`,
    'Cắt ở «\\r\\n\\r\\n» một lần, rồi cắt phần đầu theo từng dòng.', `
Ở đây phải dùng «split(..., 1)» và «partition», vì phần thân hoặc giá trị của header cũng có thể chứa dấu xuống dòng hoặc dấu hai chấm.`,
    python({ title: 'Đề bài', bad: 'ValueError' })`
raw = ("HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n"
       "Date: Mon, 01 Jun 2026 08:00:00 GMT\r\n\r\nMenu\r\n\r\nSu")

def parse(raw):
    head, body = raw.split("\r\n\r\n")
    status, *lines = head.split("\r\n")
    headers = dict(x.split(":") for x in lines)
    return int(status.split()[1]), headers, body

code, headers, body = parse(raw)
print(code, headers["content-type"], repr(body))`,
    python({ title: 'Lời giải', run: "200 text/plain 'Menu\\r\\n\\r\\nSu'" })`
raw = ("HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n"
       "Date: Mon, 01 Jun 2026 08:00:00 GMT\r\n\r\nMenu\r\n\r\nSu")

def parse(raw):
    head, body = raw.split("\r\n\r\n", 1)
    status, *lines = head.split("\r\n")
    headers = {}
    for line in lines:
        name, _, value = line.partition(":")
        headers[name.lower()] = value.strip()
    return int(status.split()[1]), headers, body

code, headers, body = parse(raw)
print(code, headers["content-type"], repr(body))`),
  ex('Bấm hai lần, một đơn', HARD, `
Khách gửi lại đơn với cùng «key». Sửa «order» để không tạo đơn trùng mà vẫn trả về **đúng câu trả lời cũ**.`,
    'Nhớ kết quả theo key trong «done[key]».', `
Bạn trả lại câu trả lời cũ chứ không báo lỗi, vì với khách, lần gửi lại phải giống hệt như lần đầu đã thành công. Trong thực tế, key được lưu vào cơ sở dữ liệu và có hạn, chẳng hạn 24 giờ.`,
    python({ title: 'Đề bài', run: "(201, 'đơn 1') (201, 'đơn 2')\n2 đơn" })`
orders = []

def order(key, cake):
    orders.append(cake)
    return 201, f"đơn {len(orders)}"

print(order("a7", "su"), order("a7", "su"))
print(len(orders), "đơn")`,
    python({ title: 'Lời giải', run: "(201, 'đơn 1') (201, 'đơn 1')\n1 đơn" })`
orders, done = [], {}

def order(key, cake):
    if key not in done:
        orders.append(cake)
        done[key] = (201, f"đơn {len(orders)}")
    return done[key]

print(order("a7", "su"), order("a7", "su"))
print(len(orders), "đơn")`)],
'mat-ma': [
  ex('Phát hiện tệp bị sửa', EASY, `
Trang tải về ghi sẵn SHA-256 của tệp. Viết «safe» để so sánh trước khi mở.`,
    'Dùng «hashlib.sha256(data).hexdigest()».', `
Hash chỉ có ích khi con số được lấy từ nơi **đáng tin**. Nếu kẻ xấu sửa được cả tệp lẫn con số trên trang thì hash vô nghĩa, và khi đó bạn cần chữ ký.`,
    python({ title: 'Đề bài', run: 'True True' })`
import hashlib
data = b"cong thuc banh su"
listed = hashlib.sha256(data).hexdigest()

def safe(data, listed):
    return True   # viết ở đây

print(safe(data, listed), safe(data + b"!", listed))`,
    python({ title: 'Lời giải', run: 'True False' })`
import hashlib
data = b"cong thuc banh su"
listed = hashlib.sha256(data).hexdigest()

def safe(data, listed):
    return hashlib.sha256(data).hexdigest() == listed

print(safe(data, listed), safe(data + b"!", listed))`),
  ex('Kẻ đứng giữa', HARD, `
Khi không có chữ ký, Diffie–Hellman bị lừa như sau: trộm đứng giữa và hẹn khoá riêng với **từng bên**. Điền hai dòng còn thiếu để thấy trộm có cả hai khoá.`,
    'Trộm kết hợp số bí mật của mình với số công khai của mỗi bên.', `
Khách và tiệm đều tưởng mình đang nói chuyện với nhau. Vì vậy TLS luôn kèm chứng chỉ và chữ ký, chỉ hẹn khoá thôi là chưa đủ.`,
    python({ title: 'Đề bài', run: 'khách 18 tiệm 7\ntrộm 0 0' })`
p, g = 23, 5
khach, tiem, trom = 6, 15, 13
T = pow(g, trom, p)            # trộm gửi cho cả hai bên

k1 = pow(T, khach, p)
k2 = pow(T, tiem, p)
print("khách", k1, "tiệm", k2)

t1 = t2 = 0   # trộm tính ra k1 và k2 thế nào?
print("trộm", t1, t2)`,
    python({ title: 'Lời giải', run: 'khách 18 tiệm 7\ntrộm 18 7' })`
p, g = 23, 5
khach, tiem, trom = 6, 15, 13
T = pow(g, trom, p)            # trộm gửi cho cả hai bên

k1 = pow(T, khach, p)
k2 = pow(T, tiem, p)
print("khách", k1, "tiệm", k2)

t1 = pow(pow(g, khach, p), trom, p)
t2 = pow(pow(g, tiem, p), trom, p)
print("trộm", t1, t2)`)],
'tls': [
  ex('Tên có khớp không?', MID, `
Chứng chỉ ghi «*.tiembanh.example». Dấu sao chỉ thay cho **đúng một** nhãn. Viết «match» theo luật đó.`,
    'So số nhãn trước. Nhãn đầu có thể là «*», còn các nhãn sau phải giống hệt.', `
Vì vậy chứng chỉ có dấu sao không che được tên gốc «tiembanh.example», bạn phải liệt kê thêm tên đó.`,
    python({ title: 'Đề bài', run: 'True\nTrue\nFalse' })`
def match(pattern, host):
    return host.endswith(pattern[1:])

for host in ["www.tiembanh.example",
             "a.b.tiembanh.example",
             "tiembanh.example"]:
    print(match("*.tiembanh.example", host))
# muốn: True, False, False`,
    python({ title: 'Lời giải', run: 'True\nFalse\nFalse' })`
def match(pattern, host):
    p, h = pattern.split("."), host.split(".")
    return (len(p) == len(h) and p[1:] == h[1:]
            and p[0] in ("*", h[0]))

for host in ["www.tiembanh.example",
             "a.b.tiembanh.example",
             "tiembanh.example"]:
    print(match("*.tiembanh.example", host))`),
  ex('Nhắc trước khi hết hạn', EASY, `
Viết bộ nhắc in ra tên các chứng chỉ còn **dưới 14 ngày**.`,
    'Lấy hai «date» trừ nhau được «timedelta», rồi đọc «.days».', `
Theo dõi ngày hết hạn là tuyến phòng thủ thứ hai, còn tuyến thứ nhất vẫn là tự động gia hạn.`,
    python({ title: 'Đề bài', run: 'web 40 ngày\nanh 9 ngày\nmail 3 ngày' })`
from datetime import date
today = date(2026, 6, 1)
certs = {"web": date(2026, 7, 11), "anh": date(2026, 6, 10),
         "mail": date(2026, 6, 4)}

for name, end in certs.items():
    print(name, (end - today).days, "ngày")`,
    python({ title: 'Lời giải', run: 'anh 9 ngày\nmail 3 ngày' })`
from datetime import date
today = date(2026, 6, 1)
certs = {"web": date(2026, 7, 11), "anh": date(2026, 6, 10),
         "mail": date(2026, 6, 4)}

for name, end in certs.items():
    left = (end - today).days
    if left < 14:
        print(name, left, "ngày")`)],
'mo-trang-web': [
  ex('Tìm bước chậm nhất', MID, `
Có sẵn các mốc cộng dồn của «curl», bạn in ra tên bước tốn nhiều thời gian nhất. Đoạn code đang lấy nhầm mốc lớn nhất, vốn luôn là bước cuối.`,
    'Tính hiệu của hai mốc liền nhau trước, rồi mới lấy số lớn nhất.', `
Đây là lỗi hay gặp nhất khi đọc kết quả của curl.`,
    python({ title: 'Đề bài', run: 'tải' })`
marks = {"dns": 12, "tcp": 215, "tls": 420,
         "server": 660, "tải": 700}

print(max(marks, key=marks.get))   # muốn: server`,
    python({ title: 'Lời giải', run: 'server 240 ms' })`
marks = {"dns": 12, "tcp": 215, "tls": 420,
         "server": 660, "tải": 700}

steps, before = {}, 0
for name, at in marks.items():
    steps[name], before = at - before, at
slow = max(steps, key=steps.get)
print(slow, steps[slow], "ms")`),
  ex('Dùng lại kết nối', HARD, `
Hiện giờ mỗi lần gọi đều mở kết nối mới. Bạn đếm số kết nối mà server nhận, rồi sửa client để ba yêu cầu dùng **chung một** kết nối.`,
    'Tạo một «HTTPConnection» rồi gọi «request» nhiều lần. Phải «read()» hết câu trả lời trước khi hỏi tiếp.', `
HTTP/1.1 mặc định giữ kết nối mở. Với «requests», bạn dùng «Session». Với «URLSession» của Swift thì dùng lại một session.`,
    python({ title: 'Đề bài', solo: 1, run: '3 kết nối' })`
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, HTTPServer
import threading

opened = 0
class Shop(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    log_message = lambda *a: None
    def setup(self):
        global opened
        opened += 1
        super().setup()
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"ok")

server = HTTPServer(("127.0.0.1", 0), Shop)
threading.Thread(target=server.serve_forever,
                 daemon=True).start()

for _ in range(3):
    c = HTTPConnection(*server.server_address)
    c.request("GET", "/")
    c.getresponse().read()
    c.close()
print(opened, "kết nối")`,
    python({ title: 'Lời giải', solo: 1, run: '1 kết nối' })`
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, HTTPServer
import threading

opened = 0
class Shop(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    log_message = lambda *a: None
    def setup(self):
        global opened
        opened += 1
        super().setup()
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"ok")

server = HTTPServer(("127.0.0.1", 0), Shop)
threading.Thread(target=server.serve_forever,
                 daemon=True).start()

c = HTTPConnection(*server.server_address)
for _ in range(3):
    c.request("GET", "/")
    c.getresponse().read()
print(opened, "kết nối")`)],
'giao-thuc-khac': [
  ex('Máy này có được gửi thư không?', EASY, `
Bản ghi SPF của tiệm liệt kê những máy được gửi thư thay cho tiệm. Hiện «allowed» cho qua hết. Sửa để nó chỉ nhận những địa chỉ có trong bản ghi.`,
    'Cắt bản ghi theo dấu cách, giữ lại các phần bắt đầu bằng «ip4:», rồi dùng «ip_network». Địa chỉ không có prefix được coi là /32.', `
Server nhận thư làm đúng phép thử này với địa chỉ của máy đang nối vào nó. Vì vậy khi tiệm chuyển sang dịch vụ gửi email khác, bạn phải thêm địa chỉ của họ vào SPF **trước** khi gửi, không thì thư thật cũng bị nghi là giả.`,
    python({ title: 'Đề bài', run: '203.0.113.25 True\n198.51.100.77 True\n192.0.2.66 True' })`
from ipaddress import ip_address, ip_network

spf = ("v=spf1 ip4:203.0.113.25 "
       "ip4:198.51.100.0/24 -all")

def allowed(ip):
    return True   # viết ở đây

for ip in ["203.0.113.25", "198.51.100.77", "192.0.2.66"]:
    print(ip, allowed(ip))`,
    python({ title: 'Lời giải', run: '203.0.113.25 True\n198.51.100.77 True\n192.0.2.66 False' })`
from ipaddress import ip_address, ip_network

spf = ("v=spf1 ip4:203.0.113.25 "
       "ip4:198.51.100.0/24 -all")

def allowed(ip):
    nets = [part[4:] for part in spf.split()
            if part.startswith("ip4:")]
    return any(ip_address(ip) in ip_network(n) for n in nets)

for ip in ["203.0.113.25", "198.51.100.77", "192.0.2.66"]:
    print(ip, allowed(ip))`),
  ex('Chọn lần hỏi giờ đáng tin nhất', MID, `
Đồng hồ máy bạn chậm đúng 5 giây. Ba lần hỏi giờ lại cho ra ba kết quả khác nhau, vì có lúc gói bị kẹt trên đường. Hiện code lấy trung bình cả ba nên vẫn sai 17 ms. Sửa «slow» để chỉ dùng lần hỏi có **thời gian đi về ngắn nhất**.`,
    'Thời gian đi về là «(t4 - t1) - (t3 - t2)». Lấy «min» của «asks» theo số đó rồi mới tính độ lệch.', `
Gói đi về càng nhanh thì lượt đi và lượt về càng khó lệch nhau nhiều, nên kết quả càng đáng tin. NTP cũng nhớ tám lần hỏi gần nhất rồi chọn lần có độ trễ nhỏ nhất.`,
    python({ title: 'Đề bài', run: 'chậm 4.983 giây' })`
asks = [(10.000, 15.120, 15.121, 10.141),
        (20.000, 25.010, 25.011, 20.021),
        (30.000, 35.010, 35.011, 30.221)]

def offset(t1, t2, t3, t4):
    return ((t2 - t1) + (t3 - t4)) / 2

def slow():      # sửa ở đây
    return sum(offset(*a) for a in asks) / len(asks)

print(f"chậm {slow():.3f} giây")`,
    python({ title: 'Lời giải', run: 'chậm 5.000 giây' })`
asks = [(10.000, 15.120, 15.121, 10.141),
        (20.000, 25.010, 25.011, 20.021),
        (30.000, 35.010, 35.011, 30.221)]

def offset(t1, t2, t3, t4):
    return ((t2 - t1) + (t3 - t4)) / 2

def rtt(ask):
    t1, t2, t3, t4 = ask
    return (t4 - t1) - (t3 - t2)

def slow():
    return offset(*min(asks, key=rtt))

print(f"chậm {slow():.3f} giây")`),
  ex('Tự viết luật DMARC', HARD, `
Cả bốn thư đều ghi From là «tiembanh.example». Mỗi thư kèm tên miền đã qua SPF và tên miền đã qua DKIM, không qua thì là «None». Hiện «accept» nhận mọi thư qua được một trong hai, nên thư mạo danh cũng lọt. Thêm phần **so tên**: tên đã qua phải là chính tên miền trong From, hoặc là tên miền con của nó.`,
    'So phần đuôi thì nhớ kèm dấu chấm, vì «gia-tiembanh.example» cũng kết thúc bằng «tiembanh.example».', `
Kẻ xấu vẫn qua được SPF của tên miền **hắn**, nhưng nhờ bước so tên mà kết quả đó không dùng được cho tiệm. DMARC chấp nhận tên miền con theo mặc định. Muốn phải giống y hệt thì chủ tên miền ghi thêm «aspf=s» và «adkim=s» vào bản ghi.`,
    python({ title: 'Đề bài', run: 'thư thật True\nchuyển tiếp True\nmạo danh True\ntên na ná True' })`
# (tên đã qua SPF, tên đã qua DKIM)
mails = {"thư thật": ("thu.tiembanh.example", None),
         "chuyển tiếp": (None, "tiembanh.example"),
         "mạo danh": ("ke-xau.example", None),
         "tên na ná": ("gia-tiembanh.example", None)}

def accept(sender, spf, dkim):
    return bool(spf or dkim)   # sửa ở đây

for name, (spf, dkim) in mails.items():
    print(name, accept("tiembanh.example", spf, dkim))`,
    python({ title: 'Lời giải', run: 'thư thật True\nchuyển tiếp True\nmạo danh False\ntên na ná False' })`
# (tên đã qua SPF, tên đã qua DKIM)
mails = {"thư thật": ("thu.tiembanh.example", None),
         "chuyển tiếp": (None, "tiembanh.example"),
         "mạo danh": ("ke-xau.example", None),
         "tên na ná": ("gia-tiembanh.example", None)}

def accept(sender, spf, dkim):
    return any(name == sender
               or name.endswith("." + sender)
               for name in (spf, dkim) if name)

for name, (spf, dkim) in mails.items():
    print(name, accept("tiembanh.example", spf, dkim))`)]
});

/* VI. Bảo mật và mạng hiện đại */
Object.assign(EX, {
'tan-cong': [
  ex('Tìm kẻ giả ARP', MID, `
Đây là bảng ARP của máy bạn. Nếu một MAC nhận hai IP, trong đó có gateway, thì có thể có người đang giả mạo. In ra MAC đáng ngờ.`,
    'Gom IP theo MAC, rồi tìm MAC có nhiều hơn một IP.', `
Các công cụ như arpwatch cũng làm theo cách này. Một máy có hai IP đôi khi là hợp lệ, nên bạn hãy đối chiếu với MAC thật của router ghi trên nhãn máy.`,
    python({ title: 'Đề bài', run: 'chưa kiểm tra' })`
arp = {"192.168.1.1": "de:ad:01", "192.168.1.20": "3c:22:07",
       "192.168.1.66": "de:ad:01"}

print("chưa kiểm tra")`,
    python({ title: 'Lời giải', run: "de:ad:01 nhận ['192.168.1.1', '192.168.1.66']" })`
arp = {"192.168.1.1": "de:ad:01", "192.168.1.20": "3c:22:07",
       "192.168.1.66": "de:ad:01"}

owners = {}
for ip, mac in arp.items():
    owners.setdefault(mac, []).append(ip)
for mac, ips in owners.items():
    if len(ips) > 1:
        print(mac, "nhận", ips)`),
  ex('SYN cookie', HARD, `
Viết «cookie» tính ra một số từ địa chỉ khách và một bí mật, để server kiểm tra được ACK mà **không cần nhớ** gì.`,
    'Dùng «hmac.new(secret, client.encode(), "sha256")» rồi lấy 4 byte đầu làm số.', `
Kẻ xấu không biết bí mật nên không đoán được con số, dù có biết công thức. Cookie thật còn trộn thêm thời gian để hết hạn sau khoảng một phút.`,
    python({ title: 'Đề bài', run: 'True True' })`
import hmac
secret = b"chi server biet"

def cookie(client):
    return 0   # viết ở đây

def ack_ok(client, ack):
    return ack == cookie(client) + 1

good = cookie("203.0.113.5:40001") + 1
print(ack_ok("203.0.113.5:40001", good),
      ack_ok("198.51.100.9:5555", good))   # muốn: True False`,
    python({ title: 'Lời giải', run: 'True False' })`
import hmac
secret = b"chi server biet"

def cookie(client):
    mac = hmac.new(secret, client.encode(), "sha256")
    return int.from_bytes(mac.digest()[:4])

def ack_ok(client, ack):
    return ack == cookie(client) + 1

good = cookie("203.0.113.5:40001") + 1
print(ack_ok("203.0.113.5:40001", good),
      ack_ok("198.51.100.9:5555", good))`)],
'firewall': [
  ex('Luật bị che khuất', MID, `
Người quản trị đã thêm luật cho phép SSH mà vẫn không vào được. Bạn tìm ra và sửa **thứ tự**, không thêm luật mới.`,
    'Dòng khớp đầu tiên thắng. Vậy dòng nào đang đứng trước?', `
Luật cụ thể phải đặt trước, luật chung đặt sau. Nhiều công cụ cảnh báo được những “luật không bao giờ được dùng”.`,
    python({ title: 'Đề bài', run: 'chặn' })`
from ipaddress import ip_address, ip_network
rules = [("0.0.0.0/0", 443, "cho"),
         ("0.0.0.0/0", None, "chặn"),
         ("10.0.9.0/24", 22, "cho")]

def check(src, port):
    for net, want, action in rules:
        if ip_address(src) in ip_network(net) \
                and want in (port, None):
            return action

print(check("10.0.9.7", 22))   # muốn: cho`,
    python({ title: 'Lời giải', run: 'cho' })`
from ipaddress import ip_address, ip_network
rules = [("0.0.0.0/0", 443, "cho"),
         ("10.0.9.0/24", 22, "cho"),
         ("0.0.0.0/0", None, "chặn")]

def check(src, port):
    for net, want, action in rules:
        if ip_address(src) in ip_network(net) \
                and want in (port, None):
            return action

print(check("10.0.9.7", 22))`),
  ex('Firewall biết nhớ', HARD, `
Hàm «inbound» đang chặn hết, kể cả gói trả lời. Bạn thêm trí nhớ cho nó, để gói từ ngoài vào được phép nếu là **chiều ngược lại** của một kết nối đã ra.`,
    '«outbound» ghi «(src, dst)» vào một tập, còn «inbound» kiểm tra «(dst, src)».', `
«ct state established» cũng hoạt động đúng như vậy. Firewall thật còn theo dõi cờ TCP và xoá mục cũ sau một thời gian.`,
    python({ title: 'Đề bài', run: 'chặn chặn' })`
def outbound(src, dst):
    return "cho"

def inbound(src, dst):
    return "chặn"

outbound("10.0.2.5:51000", "198.51.100.7:443")
print(inbound("198.51.100.7:443", "10.0.2.5:51000"),
      inbound("203.0.113.66:443", "10.0.2.5:51000"))
# muốn: cho chặn`,
    python({ title: 'Lời giải', run: 'cho chặn' })`
known = set()

def outbound(src, dst):
    known.add((src, dst))
    return "cho"

def inbound(src, dst):
    return "cho" if (dst, src) in known else "chặn"

outbound("10.0.2.5:51000", "198.51.100.7:443")
print(inbound("198.51.100.7:443", "10.0.2.5:51000"),
      inbound("203.0.113.66:443", "10.0.2.5:51000"))`)],
'vpn': [
  ex('Bọc rồi mở', MID, `
Viết «unwrap» cho đầu kia của đường hầm: bỏ lớp ngoài, giải mã, rồi trả lại gói gốc. Ở đây ta dùng phép lật bit thay cho mã hoá thật, chỉ để thấy cấu trúc.`,
    'Lấy «packet["data"]», gọi «flip» lần nữa, rồi «json.loads».', `
Lớp ngoài chỉ để đi qua Internet. Mọi nội dung bên trong, kể cả địa chỉ nội bộ, đều nằm trong phần đã mã hoá.`,
    python({ title: 'Đề bài', run: 'None' })`
import json
def flip(data, key=0x5a):
    return bytes(b ^ key for b in data)

def wrap(inner):
    return {"src": "203.0.113.1", "dst": "198.51.100.1",
            "data": flip(json.dumps(inner).encode())}

def unwrap(packet):
    return None   # viết ở đây

p = wrap({"src": "10.1.0.5", "dst": "10.2.0.9"})
print(unwrap(p))`,
    python({ title: 'Lời giải', run: "{'src': '10.1.0.5', 'dst': '10.2.0.9'}" })`
import json
def flip(data, key=0x5a):
    return bytes(b ^ key for b in data)

def wrap(inner):
    return {"src": "203.0.113.1", "dst": "198.51.100.1",
            "data": flip(json.dumps(inner).encode())}

def unwrap(packet):
    return json.loads(flip(packet["data"]))

p = wrap({"src": "10.1.0.5", "dst": "10.2.0.9"})
print(unwrap(p))`),
  ex('AllowedIPs của WireGuard', MID, `
WireGuard bỏ gói khi IP nguồn bên trong không thuộc danh sách của khoá đã gửi nó. Viết «accept» theo luật đó.`,
    'Tìm danh sách theo khoá, rồi kiểm tra IP có nằm trong mạng nào không.', `
Nhờ vậy chi nhánh không giả được IP của máy khác, dù đang ở trong một đường hầm hợp lệ.`,
    python({ title: 'Đề bài', run: 'True True' })`
from ipaddress import ip_address, ip_network
allowed = {"khoá chi nhánh": ["10.8.0.2/32", "10.2.0.0/16"]}

def accept(key, src):
    return True   # viết ở đây

print(accept("khoá chi nhánh", "10.2.0.9"),
      accept("khoá chi nhánh", "10.1.0.5"))`,
    python({ title: 'Lời giải', run: 'True False' })`
from ipaddress import ip_address, ip_network
allowed = {"khoá chi nhánh": ["10.8.0.2/32", "10.2.0.0/16"]}

def accept(key, src):
    return any(ip_address(src) in ip_network(net)
               for net in allowed.get(key, []))

print(accept("khoá chi nhánh", "10.2.0.9"),
      accept("khoá chi nhánh", "10.1.0.5"))`)],
'cloud': [
  ex('Tìm cổng mở toang', MID, `
Rà các security group và in ra những nhóm mở cổng **khác 80 và 443** cho cả thế giới.`,
    'Những nhóm đó có nguồn là «0.0.0.0/0» hoặc «::/0».', `
Nhiều người quên «::/0», tức là mở cho cả thế giới bằng IPv6. Bạn nên cho việc rà soát này chạy tự động mỗi ngày.`,
    python({ title: 'Đề bài', run: 'db 5432' })`
groups = {"lb": [(443, "0.0.0.0/0"), (443, "::/0")],
          "db": [(5432, "0.0.0.0/0")],
          "app": [(8080, "sg-lb"), (22, "::/0")]}

for name, rules in groups.items():
    for port, source in rules:
        if source == "0.0.0.0/0" and port != 443:
            print(name, port)`,
    python({ title: 'Lời giải', run: 'db 5432\napp 22' })`
groups = {"lb": [(443, "0.0.0.0/0"), (443, "::/0")],
          "db": [(5432, "0.0.0.0/0")],
          "app": [(8080, "sg-lb"), (22, "::/0")]}

world = {"0.0.0.0/0", "::/0"}
for name, rules in groups.items():
    for port, source in rules:
        if source in world and port not in (80, 443):
            print(name, port)`),
  ex('Chia VPC cho hai zone', MID, `
Từ dải «10.0.0.0/16», cấp sáu subnet /24 cho ba lớp (public, app, data), mỗi lớp nằm ở hai zone a và b.`,
    '«vpc.subnets(new_prefix=24)» trả về lần lượt từng /24.', `
Một dải /16 có 256 subnet /24 nên còn rất rộng. Bạn nên để cách quãng cho mỗi lớp dễ mở rộng về sau, chẳng hạn public từ 0, app từ 10, data từ 20.`,
    python({ title: 'Đề bài', run: 'chưa chia' })`
import ipaddress
vpc = ipaddress.ip_network("10.0.0.0/16")

print("chưa chia")
# muốn: public-a 10.0.0.0/24, public-b 10.0.1.0/24, app-a …`,
    python({ title: 'Lời giải', run: 'public-a 10.0.0.0/24\npublic-b 10.0.1.0/24\napp-a 10.0.2.0/24\napp-b 10.0.3.0/24\ndata-a 10.0.4.0/24\ndata-b 10.0.5.0/24' })`
import ipaddress
vpc = ipaddress.ip_network("10.0.0.0/16")

free = vpc.subnets(new_prefix=24)
for layer in ["public", "app", "data"]:
    for zone in "ab":
        print(f"{layer}-{zone}", next(free))`)],
'load-balancer': [
  ex('Ít việc nhất', MID, `
Chia lần lượt không tốt khi có những yêu cầu rất lâu. Viết «pick» chọn server đang có **ít kết nối nhất** và bỏ qua server chết.`,
    'Lọc ra server còn sống, rồi lấy «min» theo số kết nối.', `
Server chết thường có 0 kết nối, nên nếu quên lọc thì LB dồn hết khách vào đúng server chết. Nhiều hệ thống thật đã sập vì đúng lỗi này.`,
    python({ title: 'Đề bài', run: 'C' })`
busy = {"A": 12, "B": 3, "C": 0}
alive = {"A": True, "B": True, "C": False}

def pick():
    return min(busy, key=busy.get)

print(pick())   # muốn: B`,
    python({ title: 'Lời giải', run: 'B' })`
busy = {"A": 12, "B": 3, "C": 0}
alive = {"A": True, "B": True, "C": False}

def pick():
    ok = [s for s in busy if alive[s]]
    return min(ok, key=busy.get)

print(pick())`),
  ex('Thêm một server mà ít xáo trộn', HARD, `
Khi chọn server bằng «hash % số server», chỉ cần thêm server thứ tư là phần lớn khách bị chuyển sang server khác. Viết «ring» theo kiểu **consistent hashing**, tức là chọn server có «hash(khách + server)» lớn nhất.`,
    'Dùng «max(servers, key=lambda s: h(client + s))».', `
Kiểu này có tên là rendezvous hashing. Thêm một server vào ba server thì chỉ khoảng một phần tư số khách phải chuyển, đúng bằng phần của server mới.`,
    python({ title: 'Đề bài', run: 'modulo đổi 756, ring đổi 756' })`
from hashlib import md5
def h(text):
    return int(md5(text.encode()).hexdigest(), 16)

def modulo(client, servers):
    return servers[h(client) % len(servers)]

ring = modulo   # viết hàm riêng ở đây

def moved(f):
    old, new = ["A", "B", "C"], ["A", "B", "C", "D"]
    return sum(f(str(i), old) != f(str(i), new)
               for i in range(1000))

print(f"modulo đổi {moved(modulo)}, ring đổi {moved(ring)}")`,
    python({ title: 'Lời giải', run: 'modulo đổi 756, ring đổi 240' })`
from hashlib import md5
def h(text):
    return int(md5(text.encode()).hexdigest(), 16)

def modulo(client, servers):
    return servers[h(client) % len(servers)]

def ring(client, servers):
    return max(servers, key=lambda s: h(client + s))

def moved(f):
    old, new = ["A", "B", "C"], ["A", "B", "C", "D"]
    return sum(f(str(i), old) != f(str(i), new)
               for i in range(1000))

print(f"modulo đổi {moved(modulo)}, ring đổi {moved(ring)}")`)],
'container': [
  ex('Tính MTU sau mỗi lớp bọc', EASY, `
Pod chạy trên VXLAN, và VXLAN lại chạy trong WireGuard. Tính MTU còn lại cho Pod.`,
    'Trừ lần lượt phần bọc của từng lớp.', `
Bạn nên nhớ hai con số: VXLAN tốn 50 byte, WireGuard tốn 80 byte (tính cả trường hợp chạy trên IPv6). Quên chỉnh thì trang lớn sẽ bị treo.`,
    python({ title: 'Đề bài', run: 'MTU cho Pod: 1500' })`
overhead = {"WireGuard": 80, "VXLAN": 50}
mtu = 1500

print("MTU cho Pod:", mtu)`,
    python({ title: 'Lời giải', run: 'MTU cho Pod: 1370' })`
overhead = {"WireGuard": 80, "VXLAN": 50}
mtu = 1500

for size in overhead.values():
    mtu -= size
print("MTU cho Pod:", mtu)`),
  ex('NetworkPolicy bằng Python', HARD, `
Trong Kubernetes, Pod **không có** policy nào chọn tới thì ai gọi cũng được. Đã có policy thì chỉ những nhãn được ghi mới gọi được. Sửa «allowed» theo luật đó.`,
    'Lấy các policy có «target» là Pod đích. Danh sách rỗng nghĩa là cho phép hết.', `
Khi bạn thêm policy đầu tiên cho một Pod, nó chuyển từ “cho hết” sang “chặn mặc định”. Nhiều người ngạc nhiên vì vừa thêm một luật “cho phép” thì những kết nối khác lại hỏng.`,
    python({ title: 'Đề bài', run: 'True True True' })`
policies = [{"target": "db", "from": ["app"]}]

def allowed(src, dst):
    return True   # viết ở đây

print(allowed("app", "db"), allowed("web", "db"),
      allowed("web", "app"))   # muốn: True False True`,
    python({ title: 'Lời giải', run: 'True False True' })`
policies = [{"target": "db", "from": ["app"]}]

def allowed(src, dst):
    rules = [p for p in policies if p["target"] == dst]
    return not rules or any(src in p["from"] for p in rules)

print(allowed("app", "db"), allowed("web", "db"),
      allowed("web", "app"))`)],
'mang-di-dong': [
  ex('App đang gọi server IPv4 nào?', EASY, `
Nhật ký của app có những địa chỉ bắt đầu bằng «64:ff9b::», và bạn muốn biết thật ra app đang gọi server IPv4 nào. Viết «hidden» trả về địa chỉ IPv4 nằm bên trong, hoặc «None» nếu địa chỉ không thuộc dải này.`,
    'Địa chỉ IPv4 nằm ở 32 bit cuối, lấy ra bằng «int(address) & 0xFFFFFFFF».', `
Đây là việc ngược lại với DNS64, và cũng là việc đầu tiên NAT64 phải làm khi nhận gói. Có nhà mạng dùng một dải riêng thay cho «64:ff9b::», nên không thấy dải này thì chưa chắc đã là không có NAT64.`,
    python({ title: 'Đề bài', run: 'None\nNone' })`
from ipaddress import IPv4Address, ip_address, ip_network

NAT64 = ip_network("64:ff9b::/96")

def hidden(text):
    return None   # viết ở đây

print(hidden("64:ff9b::cb00:710a"))
print(hidden("2001:db8::1"))`,
    python({ title: 'Lời giải', run: '203.0.113.10\nNone' })`
from ipaddress import IPv4Address, ip_address, ip_network

NAT64 = ip_network("64:ff9b::/96")

def hidden(text):
    address = ip_address(text)
    if address in NAT64:
        return IPv4Address(int(address) & 0xFFFFFFFF)

print(hidden("64:ff9b::cb00:710a"))
print(hidden("2001:db8::1"))`),
  ex('Gom việc lại cho đỡ tốn pin', MID, `
Bốn việc dưới đây không gấp, mỗi việc gửi lúc nào cũng được miễn là trong khoảng phút đã ghi. Hiện việc nào cũng gửi ngay khi có thể, nên bộ thu phát phải thức bốn lần. Viết lại «plan» để trả về **ít thời điểm nhất** mà vẫn kịp mọi việc.`,
    'Xếp các việc theo hạn chót. Gặp một việc chưa gửi chung được với lần trước thì đặt thêm một lần gửi vào đúng hạn chót của nó.', `
Đợi tới sát hạn chót thì gom được nhiều việc nhất. Hệ điều hành cũng làm vậy với những việc mà app đã khai là không gấp, và nó còn gom chung được với việc của các app khác.`,
    python({ title: 'Đề bài', run: 'gửi ở phút [0, 3, 4, 20]' })`
# tên việc, sớm nhất, muộn nhất
jobs = [("vị trí", 0, 5), ("số liệu", 3, 30),
        ("ảnh", 4, 60), ("nhật ký", 20, 60)]

def plan():
    return [start for _, start, _ in jobs]   # sửa ở đây

print("gửi ở phút", plan())`,
    python({ title: 'Lời giải', run: 'gửi ở phút [5, 60]' })`
# tên việc, sớm nhất, muộn nhất
jobs = [("vị trí", 0, 5), ("số liệu", 3, 30),
        ("ảnh", 4, 60), ("nhật ký", 20, 60)]

def plan():
    times = []
    for _, start, end in sorted(jobs, key=lambda j: j[2]):
        if not times or start > times[-1]:
            times.append(end)
    return times

print("gửi ở phút", plan())`),
  ex('Tải tiếp phần còn thiếu', HARD, `
Server này giả làm mạng yếu, mỗi lần chỉ gửi được 4.000 byte rồi ngắt, và lần thứ hai thì không gửi được byte nào. Hiện «download» chỉ xin một lần nên tệp bị cụt. Sửa để nó xin tiếp từ byte dang dở cho tới khi đủ, và bỏ cuộc nếu **ba lần liền** không nhận thêm được gì.`,
    'Giữ những byte đã có trong «data», lần sau gọi «fetch(len(data))». Đếm riêng số lần liền nhau mà không nhận được gì.', `
Nhờ vậy mỗi lần rớt mạng chỉ mất phần chưa kịp nhận. Server trong bài bỏ bớt header cho ngắn, còn server thật trả về mã 206 kèm header. App thật nên gửi thêm «If-Range» với ETag của lần đầu, để lỡ tệp trên server đã đổi thì nó gửi lại cả tệp mới, không ghép nửa cũ với nửa mới.`,
    python({ title: 'Đề bài', run: 'có 4000/10240 byte, đúng tệp: False' })`
FILE = bytes(range(256)) * 40
calls = 0

def handle(conn):
    global calls
    calls += 1
    with conn:
        ask = conn.recv(999).decode()
        start = int(ask.split("bytes=")[1].split("-")[0])
        if calls != 2:           # lần thứ hai mất sóng hẳn
            conn.sendall(FILE[start:start + 4000])

shop = open_shop(handle)

def fetch(start):
    with socket.create_connection(shop) as s:
        s.sendall(b"GET /phim HTTP/1.1\r\n"
                  b"Range: bytes=%d-\r\n\r\n" % start)
        data = b""
        while chunk := s.recv(4096):
            data += chunk
    return data

def download(size):
    return fetch(0)   # sửa ở đây

got = download(len(FILE))
print(f"có {len(got)}/{len(FILE)} byte,",
      "đúng tệp:", got == FILE)`,
    python({ title: 'Lời giải', run: 'có 10240/10240 byte, đúng tệp: True' })`
FILE = bytes(range(256)) * 40
calls = 0

def handle(conn):
    global calls
    calls += 1
    with conn:
        ask = conn.recv(999).decode()
        start = int(ask.split("bytes=")[1].split("-")[0])
        if calls != 2:           # lần thứ hai mất sóng hẳn
            conn.sendall(FILE[start:start + 4000])

shop = open_shop(handle)

def fetch(start):
    with socket.create_connection(shop) as s:
        s.sendall(b"GET /phim HTTP/1.1\r\n"
                  b"Range: bytes=%d-\r\n\r\n" % start)
        data = b""
        while chunk := s.recv(4096):
            data += chunk
    return data

def download(size):
    data, empty = b"", 0
    while len(data) < size and empty < 3:
        more = fetch(len(data))
        empty = 0 if more else empty + 1
        data += more
    return data

got = download(len(FILE))
print(f"có {len(got)}/{len(FILE)} byte,",
      "đúng tệp:", got == FILE)`)],
'giam-sat': [
  ex('Tự viết terraform plan', MID, `
Có hai trạng thái là **muốn có** và **đang có**. In ra phần cần thêm và phần cần gỡ.`,
    'Lấy hai tập hợp trừ nhau, mỗi chiều một lần.', `
Khi hai bên đã khớp thì chạy lại không ra gì cả. Tính chất đó (idempotent) là lý do kiểu khai báo an toàn hơn viết script từng lệnh.`,
    python({ title: 'Đề bài', run: 'thêm []\ngỡ []' })`
want = {"subnet A", "subnet B", "subnet C", "cổng 443"}
have = {"subnet A", "subnet B", "cổng 443", "cổng 22"}

print("thêm", [])
print("gỡ", [])`,
    python({ title: 'Lời giải', run: "thêm ['subnet C']\ngỡ ['cổng 22']" })`
want = {"subnet A", "subnet B", "subnet C", "cổng 443"}
have = {"subnet A", "subnet B", "cổng 443", "cổng 22"}

print("thêm", sorted(want - have))
print("gỡ", sorted(have - want))`),
  ex('Đừng báo vì một phút trục trặc', MID, `
Cảnh báo đang réo mỗi khi có **một** phút lỗi cao. Sửa để chỉ báo khi **ba phút liền** đều trên 5%.`,
    'Đếm số phút liên tiếp vượt ngưỡng, dưới ngưỡng thì về 0.', `
Cách này báo chậm hơn vài phút, nhưng lần báo nào cũng đáng tin. Hệ thống lớn thường dùng hai cửa sổ, một ngắn một dài.`,
    python({ title: 'Đề bài', run: 'báo ở phút [1, 4, 5, 6]' })`
errors = [1, 9, 2, 1, 8, 12, 15, 3]   # phần trăm mỗi phút

print("báo ở phút", [i for i, e in enumerate(errors) if e > 5])`,
    python({ title: 'Lời giải', run: 'báo ở phút [6]' })`
errors = [1, 9, 2, 1, 8, 12, 15, 3]   # phần trăm mỗi phút

alerts, streak = [], 0
for i, e in enumerate(errors):
    streak = streak + 1 if e > 5 else 0
    if streak == 3:
        alerts.append(i)
print("báo ở phút", alerts)`)]
});

/* VII. Gỡ lỗi và dự án */
Object.assign(EX, {
'khoanh-vung': [
  ex('Tầng đầu tiên bị hỏng', EASY, `
Có sẵn kết quả của bảy câu hỏi, bạn in ra **câu đầu tiên** hỏng, vì những câu sau chỉ là hậu quả.`,
    'Dùng «next(... for ... if not ok)».', `
Thói quen quan trọng nhất khi gỡ lỗi là đừng chữa hậu quả. Ở đây DNS hỏng chỉ vì máy không có đường ra.`,
    python({ title: 'Đề bài', run: 'cổng 443' })`
checks = {"dây": True, "địa chỉ": True, "gateway": False,
          "Internet": False, "DNS": False, "cổng 443": False}

print([name for name, ok in checks.items() if not ok][-1])`,
    python({ title: 'Lời giải', run: 'gateway' })`
checks = {"dây": True, "địa chỉ": True, "gateway": False,
          "Internet": False, "DNS": False, "cổng 443": False}

print(next(name for name, ok in checks.items() if not ok))`),
  ex('Chia đôi đường đi', MID, `
Đường đi có 16 chặng, và từ một chặng nào đó trở đi thì hỏng. Tìm chặng hỏng đầu tiên với **ít lần thử nhất**.`,
    'Dùng tìm kiếm nhị phân: thử chặng ở giữa rồi bỏ đi một nửa.', `
Đi từ đầu tới cuối mất 11 lần, còn chia đôi chỉ mất 4. Khi gỡ lỗi mạng, nhảy thẳng vào «dig» cũng là theo ý này.`,
    python({ title: 'Đề bài', run: 'chặng 11 sau 11 lần thử' })`
tries = 0
def works(hop):              # chặng 11 trở đi hỏng
    global tries
    tries += 1
    return hop < 11

hop = 1
while works(hop):
    hop += 1
print(f"chặng {hop} sau {tries} lần thử")`,
    python({ title: 'Lời giải', run: 'chặng 11 sau 4 lần thử' })`
tries = 0
def works(hop):              # chặng 11 trở đi hỏng
    global tries
    tries += 1
    return hop < 11

good, bad = 0, 16
while bad - good > 1:
    mid = (good + bad) // 2
    if works(mid):
        good = mid
    else:
        bad = mid
print(f"chặng {bad} sau {tries} lần thử")`),
  ex('Tìm đoạn chậm trong báo cáo mtr', MID, `
Mỗi dòng là một chặng và độ trễ trung bình tới chặng đó. Tìm **đoạn làm trễ tăng nhiều nhất**. Code dưới đây so từng dòng với dòng trước, và đổ oan cho nhà mạng ở báo cáo đầu tiên.`,
    'Gói tới các chặng sau đều đi qua chặng này. Vậy độ trễ thật của nó không thể lớn hơn con số nhỏ nhất từ nó trở đi.', `
Ở báo cáo đầu, nhà mạng ghi 240 ms mà server phía sau chỉ 31 ms, tức là router đó chuyển gói vẫn nhanh, chỉ trả lời «mtr» chậm. Lấy số nhỏ nhất từ chặng đó trở đi là bỏ được con số ảo. Ở báo cáo thứ hai thì mọi chặng phía sau đều chậm theo, nên lần này đúng là lỗi của nhà mạng.`,
    python({ title: 'Đề bài', run: 'hôm qua: nhà mạng, thêm 238 ms\nhôm nay: nhà mạng, thêm 178 ms' })`
def slow_part(report):
    jumps, before = [], 0
    for name, ms in report:
        jumps.append((ms - before, name))
        before = ms
    return max(jumps)

reports = {
    "hôm qua": [("router nhà", 2), ("nhà mạng", 240),
                ("quốc tế", 9), ("server", 31)],
    "hôm nay": [("router nhà", 2), ("nhà mạng", 180),
                ("quốc tế", 184), ("server", 205)]}
for day, report in reports.items():
    ms, name = slow_part(report)
    print(f"{day}: {name}, thêm {ms} ms")`,
    python({ title: 'Lời giải', run: 'hôm qua: server, thêm 22 ms\nhôm nay: nhà mạng, thêm 178 ms' })`
def slow_part(report):
    jumps, before = [], 0
    for i, (name, _) in enumerate(report):
        real = min(ms for _, ms in report[i:])
        jumps.append((real - before, name))
        before = real
    return max(jumps)

reports = {
    "hôm qua": [("router nhà", 2), ("nhà mạng", 240),
                ("quốc tế", 9), ("server", 31)],
    "hôm nay": [("router nhà", 2), ("nhà mạng", 180),
                ("quốc tế", 184), ("server", 205)]}
for day, report in reports.items():
    ms, name = slow_part(report)
    print(f"{day}: {name}, thêm {ms} ms")`)],
'trieu-chung': [
  ex('Tìm MTU bằng cách chia đôi', MID, `
«fits(size)» cho biết gói «size» byte (tính cả header) có đi lọt không. Tìm MTU của đường truyền, rồi in ra con số phải ghi sau «ping -s».`,
    'Trừ 28 byte: 20 của IP và 8 của ICMP.', `
1492 là dấu hiệu của PPPoE, còn 1420 là của WireGuard. Thấy đúng con số là bạn đoán được nguyên nhân.`,
    python({ title: 'Đề bài', run: 'MTU ?, ping -s ?' })`
def fits(size):
    return size <= 1492

print("MTU ?, ping -s ?")`,
    python({ title: 'Lời giải', run: 'MTU 1492, ping -s 1464' })`
def fits(size):
    return size <= 1492

good, bad = 576, 1501
while bad - good > 1:
    mid = (good + bad) // 2
    if fits(mid):
        good = mid
    else:
        bad = mid
print(f"MTU {good}, ping -s {good - 28}")`),
  ex('Đọc nhật ký tcpdump', HARD, `
Mỗi dòng là một gói, ghi ai gửi và cờ gì. Bạn phân loại từng cổng: **mở** (có SYN-ACK), **refused** (có RST), hay **im lặng**.`,
    'Gom theo cổng. Ban đầu mọi cổng đều là “im lặng”, gặp câu trả lời thì đổi.', `
nmap cũng quét cổng theo cách này, và gọi ba loại đó là open, closed và filtered. Bạn chỉ quét máy của mình hoặc nơi đã cho phép.`,
    python({ title: 'Đề bài', run: '22 ?\n80 ?\n443 ?\n5432 ?' })`
log = """khách S 22
server R 22
khách S 443
server SA 443
khách S 5432
khách S 5432
khách S 80
server SA 80"""

for port in [22, 80, 443, 5432]:
    print(port, "?")`,
    python({ title: 'Lời giải', run: '22 refused\n80 mở\n443 mở\n5432 im lặng' })`
log = """khách S 22
server R 22
khách S 443
server SA 443
khách S 5432
khách S 5432
khách S 80
server SA 80"""

state = {}
for line in log.splitlines():
    who, flags, port = line.split()
    state.setdefault(int(port), "im lặng")
    if who == "server":
        state[int(port)] = {"SA": "mở", "R": "refused"}[flags]
for port in sorted(state):
    print(port, state[port])`)],
'du-an': [
  ex('Đọc tên bị nén', HARD, `
Đây là phần khó nhất của dự án DNS. Trong gói này, tên thứ hai ở vị trí 13 là «www» rồi trỏ về vị trí 0. Bạn viết phần đọc con trỏ.`,
    'Byte từ 0xC0 trở lên là con trỏ. Vị trí được ghép từ 6 bit còn lại và byte kế tiếp.', `
Nhờ nén mà một gói có mười bản ghi cùng tên miền vẫn vừa trong UDP. Code thật phải giới hạn số lần nhảy, nếu không một gói ác ý trỏ vòng tròn sẽ làm chương trình chạy mãi.`,
    python({ title: 'Đề bài', run: 'www.?' })`
d = b"\x03may\x07example\0"[:13] + b"\x03www\xc0\x00"

def read_name(d, i):
    parts = []
    while d[i]:
        if d[i] >= 0xC0:
            return ".".join(parts + ["?"])   # viết ở đây
        parts.append(d[i + 1:i + 1 + d[i]].decode())
        i += 1 + d[i]
    return ".".join(parts)

print(read_name(d, 13))`,
    python({ title: 'Lời giải', run: 'www.may.example' })`
d = b"\x03may\x07example\0"[:13] + b"\x03www\xc0\x00"

def read_name(d, i):
    parts = []
    while d[i]:
        if d[i] >= 0xC0:
            at = (d[i] & 0x3F) << 8 | d[i + 1]
            return ".".join(parts + [read_name(d, at)])
        parts.append(d[i + 1:i + 1 + d[i]].decode())
        i += 1 + d[i]
    return ".".join(parts)

print(read_name(d, 13))`),
  ex('Chặn đường trèo ra ngoài', MID, `
Hàm «safe» chỉ tìm chữ «..» nên bị mã «%2e» qua mặt. Bạn sửa lại cho đúng.`,
    'Giải mã, tính đường dẫn thật bằng «resolve()», rồi hỏi «is_relative_to».', `
Đừng cố liệt kê những chuỗi xấu, vì lúc nào cũng sót. Bạn hãy tính ra kết quả cuối cùng rồi kiểm tra nó có nằm trong vùng cho phép không.`,
    python({ title: 'Đề bài', run: 'True True' })`
from pathlib import Path
from urllib.parse import unquote
root = Path("/srv/web").resolve()

def safe(target):
    return ".." not in target

print(safe("/banh/su.html"), safe("/%2e%2e/%2e%2e/etc/passwd"))
# muốn: True False`,
    python({ title: 'Lời giải', run: 'True False' })`
from pathlib import Path
from urllib.parse import unquote
root = Path("/srv/web").resolve()

def safe(target):
    path = root / unquote(target).lstrip("/")
    return path.resolve().is_relative_to(root)

print(safe("/banh/su.html"), safe("/%2e%2e/%2e%2e/etc/passwd"))`)]
});
