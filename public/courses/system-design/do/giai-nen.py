# So việc giải nén cả tấm ảnh chụp 12 triệu điểm với việc giải nén thẳng ra cỡ nhỏ, dùng cho chương 51 của khoá System design.
# Chạy: python3 giai-nen.py   (cần thư viện Pillow, chừng 10 giây)
import io, random, resource, statistics, sys, time
from PIL import Image, ImageFilter, features

W, H = 4032, 3024
rnd = random.Random(5)
# một "ảnh chụp" giả: nhiều mảng màu mờ chồng lên nhau, thêm nhiễu hạt cho tệp nặng cỡ ảnh thật
small = Image.frombytes('RGB', (63, 48), bytes(rnd.randrange(256) for _ in range(63 * 48 * 3)))
photo = small.resize((W, H), Image.BICUBIC)
grain = Image.effect_noise((W, H), 26).convert('RGB')
photo = Image.blend(photo, grain, .18)
f = io.BytesIO(); photo.save(f, 'JPEG', quality=82); data = f.getvalue()
print(f'tệp JPEG {len(data) / 1e6:.1f} MB, {W} x {H} điểm ảnh, giải nén ra {W * H * 4 / 1e6:.1f} MB')

def full():
    im = Image.open(io.BytesIO(data)); im.load(); return im.size
def shrink_after():
    im = Image.open(io.BytesIO(data)); im.load(); return im.resize((360, 270), Image.BILINEAR, reducing_gap=2).size
def shrink_while():
    im = Image.open(io.BytesIO(data)); im.draft('RGB', (360, 270)); im.load(); s = im.size; return s, im.resize((360, 270), Image.BILINEAR).size

for name, run in [('giải nén cả tấm', full), ('cả tấm rồi thu nhỏ', shrink_after), ('thu nhỏ ngay khi giải nén', shrink_while)]:
    t = []
    for _ in range(15):
        a = time.perf_counter(); size = run(); t.append((time.perf_counter() - a) * 1000)
    print(f'{name}: {statistics.median(t):.0f} ms', size)
print(features.version('libjpeg_turbo'), features.version('pil'))
