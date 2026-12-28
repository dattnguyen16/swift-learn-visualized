#!/bin/bash
# Đo PostgreSQL cho phần V, VI, VIII và IX của khoá System design.
# Chạy:  ./database.sh muc-luc | ket-noi | ghi | ban-sao | o-gan | tim-mon | hang-doi | doi-bang | chep-cu | bang-tin | voucher      (mỗi phần dưới một phút)
# Cần Linux và PostgreSQL 16 kèm contrib (pgbench, pg_trgm, unaccent, pageinspect). PGBIN nếu cài ở thư mục khác.
# Script dựng một cụm database tạm trong /tmp, đo xong thì tắt và xoá, không đụng tới database đang có trên máy.
set -e
P=${PGBIN:-/usr/lib/postgresql/16/bin}; WHAT=${1:-muc-luc}
if [ "$(id -u)" = 0 ]; then exec runuser -u postgres -- env PGBIN="$P" bash "$(realpath "$0")" "$WHAT"; fi
D=$(mktemp -d /tmp/do-pg.XXXXXX); cd "$D"
stop() { for x in b a; do [ -f "$D/$x/postmaster.pid" ] && $P/pg_ctl -D "$D/$x" -m immediate -w stop > /dev/null; done; rm -rf "$D"; }
trap stop EXIT
$P/initdb -D a -U postgres -A trust > /dev/null
printf "port=55432\nlisten_addresses=''\nunix_socket_directories='%s'\nshared_buffers=1GB\nmax_connections=400\nmax_wal_size=8GB\njit=off\n" "$D" >> a/postgresql.conf
$P/pg_ctl -D a -l a.log -w start > /dev/null
export PGHOST=$D PGPORT=55432 PGUSER=postgres
q() { $P/psql -qtAX -v ON_ERROR_STOP=1 -c "$1"; }
# thời gian chạy một câu: lấy số ở giữa của 5 lần
ms() { for _ in 1 2 3 4 5; do q "explain (analyze, timing off, costs off) $1" | sed -n 's/^Execution Time: //p'; done | sort -n | sed -n 3p; }
how() { q "explain (analyze, buffers, timing off, costs off) $1" | grep -E "Scan|shared hit" | head -${2:-2} | sed 's/^ */   /'; }
# số giao dịch mỗi giây và độ trễ trung bình: bench <số kết nối> <giây> <tệp> [thêm]
bench() { $P/pgbench -n -M prepared -c "$1" -j 2 -T "$2" -f "$3" ${4:-} 2> /dev/null | awk -v c="$1" '/latency average/{l=$4} /^tps/{printf "   %3d kết nối: %6d câu/giây, mỗi câu %.2f ms\n", c, $3, l}'; }
orders() { q "create table orders(id bigint generated always as identity primary key, customer int not null, shop int not null, total int not null, created timestamptz not null)
"; q "insert into orders(customer, shop, total, created) select random()*50000, random()*20000, random()*300, timestamptz '2026-12-01' - random()*interval '90 days' from generate_series(1,2000000)"; q "vacuum analyze orders"; }
# thời gian một lệnh theo đồng hồ, gồm cả khoảng 10 ms mở kết nối
took() { local a; a=$(date +%s%3N); q "$1" > /dev/null; echo "$(( $(date +%s%3N) - a ))"; }

case $WHAT in
muc-luc)
  orders; Q="select * from orders where customer = 4242 order by created desc limit 20"
  echo "2 triệu đơn, tìm 20 đơn gần nhất của một khách"
  echo "không có index: $(ms "$Q")"; how "$Q" 3
  echo "select * from orders where customer = (random()*50000)::int order by created desc limit 20;" > s1.sql
  sed -i 's/(random()\*50000)::int/:c/; 1i\\\\set c random(1, 50000)' s1.sql; bench 4 8 s1.sql
  q "create index on orders(customer, created desc)"; q "vacuum analyze orders"
  echo "có index (customer, created): $(ms "$Q")"; how "$Q"; bench 4 4 s1.sql
  q "create extension pageinspect"; echo "index cao $(q "select level + 1 from bt_metap('orders_customer_created_idx')") tầng, nặng $(q "select pg_size_pretty(pg_relation_size('orders_customer_created_idx'))"), bảng nặng $(q "select pg_size_pretty(pg_relation_size('orders'))")"
  R="select * from orders where created > timestamptz '2026-11-30' order by created desc limit 20"
  echo "hỏi theo ngày mà index bắt đầu bằng customer: $(ms "$R")"; how "$R" 3 ;;
ket-noi)
  orders; q "create index on orders(customer, created desc)"; q "vacuum analyze orders"
  printf '\\set c random(1, 50000)\nselect * from orders where customer = :c order by created desc limit 20;\n' > s.sql
  echo "tăng dần số kết nối, máy này có $(nproc) nhân"; for c in 1 4 8 16 32 64 128 256; do bench $c 4 s.sql; done
  $P/pgbench -n -c 100 -j 2 -T 6 -R 200 -f s.sql > /dev/null 2>&1 & sleep 4
  echo "bộ nhớ riêng của mỗi kết nối: $(for p in $(pgrep -u "$(id -u)" -f 'postgres: postgres postgres'); do awk '/^Private/{s+=$2} END{print s}' "/proc/$p/smaps_rollup" 2> /dev/null; done | awk '{s+=$1; n++} END{printf "%.1f MB, đo trên %d kết nối", s/n/1000, n}')"; wait ;;
ghi)
  q "create table t(id bigint generated always as identity primary key, customer int, shop int, total int, created timestamptz default now())"
  echo "insert into t(customer, shop, total) values (random()*50000, random()*20000, random()*300);" > i.sql
  echo "ghi đơn, mỗi đơn một giao dịch"; for c in 1 16 64; do bench $c 5 i.sql; done
  B="insert into t(customer, shop, total) select random()*50000, random()*20000, random()*300 from generate_series(1,300000)"
  echo "ghi một lượt 300.000 đơn"; q "truncate t"; echo "   chỉ có khoá chính: $(ms "$B")"
  q "truncate t; create index on t(customer, created desc); create index on t(shop, created desc); create index on t(created); create index on t(total)"; echo "   thêm bốn index:    $(ms "$B")"
  q "create table rider(id int primary key, lat float8, lon float8, seen timestamptz) with (fillfactor=50); insert into rider select g, 10.7, 106.7, now() from generate_series(1,20000) g"; q "vacuum analyze rider"
  printf '\\set r random(1, 20000)\nupdate rider set lat = 10.7 + random()/10, lon = 106.7 + random()/10, seen = now() where id = :r;\n' > u.sql
  echo "ghi vị trí của 20.000 shipper"; for c in 16 64; do bench $c 5 u.sql; done ;;
ban-sao)
  q "create table t(id bigint primary key, note text)"; $P/pg_basebackup -c fast -D b -R > /dev/null; echo "port=55433" >> b/postgresql.conf; $P/pg_ctl -D b -l b.log -w start > /dev/null
  cat > probe.py <<'PY'
import subprocess, sys, time, os
# hai psql mở sẵn: ghi ở máy chính, xong là đọc ngay ở bản sao
def open_(port): return subprocess.Popen([sys.argv[1] + '/psql', '-qtAX', '-p', port], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def ask(p, s): p.stdin.write(s + '\n'); p.stdin.flush(); return p.stdout.readline().strip()
a, b, base = open_('55432'), open_('55433'), int(sys.argv[2])
for wait in (0, 1, 5, 20, 100):
    miss = 0; n = 100 if wait >= 20 else 300
    for i in range(n):
        base += 1; ask(a, f"insert into t values ({base}, 'x') returning id;"); time.sleep(wait / 1000)
        miss += ask(b, f"select count(*) from t where id = {base};") == '0'
    print(f'   đợi {wait:3} ms rồi đọc: {miss * 100 / n:.0f}% chưa thấy')
PY
  echo "ghi xong rồi đọc ở bản sao, máy rảnh"; python3 probe.py $P 1000000
  q "create table big(id bigint generated always as identity primary key, x text)"; echo "insert into big(x) select repeat(md5(random()::text), 8) from generate_series(1, 2000);" > w.sql
  $P/pgbench -n -c 3 -j 1 -T 14 -f w.sql > /dev/null 2>&1 & sleep 2; echo "ghi xong rồi đọc ở bản sao, lúc máy đang ghi rất nhiều"; python3 probe.py $P 2000000; wait
  echo "insert into t select (random()*1e15)::bigint, 'x' on conflict do nothing;" > i.sql
  echo "không đợi bản sao:"; bench 1 4 i.sql; q "alter system set synchronous_standby_names = '*'"; q "select pg_reload_conf()" > /dev/null; sleep 1; echo "đợi bản sao ghi xong mới báo:"; bench 1 4 i.sql ;;
o-gan)
  # 200.000 quán, phần lớn dồn quanh 12 thành phố, rải từ vĩ độ 8,6 tới 23,4
  q "select setseed(.5); create table shop as select g id, c.lat + (random()+random()-1)*.12 lat, c.lon + (random()+random()-1)*.12 lon from generate_series(1,200000) g cross join lateral (select * from (values (10.77,106.70),(21.03,105.85),(16.05,108.20),(10.03,105.78),(20.86,106.68),(12.24,109.19),(11.94,108.44),(10.95,106.82),(16.46,107.59),(13.78,109.22),(18.67,105.69),(10.35,107.08)) v(lat,lon) offset (g % 12) limit 1) c" > /dev/null
  q "alter table shop add primary key(id); alter table shop add cell text; update shop set cell = floor(lat*50)::int || ':' || floor(lon*50)::int"; q "vacuum full analyze shop"
  F="acos(least(1, sin(radians(lat))*sin(radians(10.77)) + cos(radians(lat))*cos(radians(10.77))*cos(radians(lon-106.70))))*6371"
  A="select id from shop where $F < 2"; echo "200.000 quán, tìm quán trong vòng 2 km: có $(q "select count(*) from ($A) x") quán"
  echo "tính khoảng cách tới từng quán: $(ms "$A")"
  q "create index on shop(lat)"; q "analyze shop"; B="$A and lat between 10.77-.018 and 10.77+.018"; echo "index theo vĩ độ: $(ms "$B")"; how "$B"
  echo "   số quán nằm trong dải vĩ độ đó: $(q "select count(*) from shop where lat between 10.77-.018 and 10.77+.018")"
  q "create index on shop(cell)"; q "analyze shop"; C="$A and cell = any(array(select (538+i) || ':' || (5335+j) from generate_series(-1,1) i, generate_series(-1,1) j))"
  echo "index theo ô, tra 9 ô: $(ms "$C")"; echo "   số quán trong 9 ô: $(q "select count(*) from shop where cell = any(array(select (538+i) || ':' || (5335+j) from generate_series(-1,1) i, generate_series(-1,1) j))"), tìm ra $(q "select count(*) from ($C) x")"
  q "create index on shop using gist(point(lon, lat))"; q "analyze shop"; N="select id from shop order by point(lon, lat) <-> point(106.70, 10.77) limit 10"; echo "index theo điểm, 10 quán gần nhất: $(ms "$N")"; how "$N" ;;
hang-doi)
  q "create table jobs(id bigint generated always as identity primary key, kind text not null, run_at timestamptz not null default now())"
  fill() { q "truncate jobs; insert into jobs(kind) select 'gui hoa don' from generate_series(1, 1000000)"; q "vacuum analyze jobs"; }
  echo "insert into jobs(kind) values ('gui hoa don');" > put.sql
  take() { echo "delete from jobs where id = (select id from jobs where run_at <= now() order by id limit 1 for update$1);"; }
  take " skip locked" > skip.sql; take "" > wait.sql
  echo "bỏ việc vào hàng đợi"; for c in 1 16; do bench $c 4 put.sql; done
  echo "lấy việc ra, dòng nào đang có người giữ thì bỏ qua"; for c in 1 8 32; do fill; bench $c 4 skip.sql; done
  echo "lấy việc ra, dòng nào đang có người giữ thì đứng đợi"; for c in 8 32; do fill; bench $c 4 wait.sql; done ;;
tim-mon)
  q "create extension pg_trgm; create extension unaccent"
  q "select setseed(.5); create table dish as select g id, (array['Phở','Bún','Cơm','Bánh mì','Mì','Cháo','Lẩu','Gỏi','Chè','Trà sữa','Cà phê','Hủ tiếu'])[1+floor(random()*12)] || ' ' || (array['bò','gà','heo quay','tôm','cá','chay','sườn','đậu hũ','hải sản','trứng'])[1+floor(random()*10)] || ' ' || (array['đặc biệt','tái','chín','nướng','xào','chiên','hấp','kho','truyền thống','sốt cay','nhỏ','lớn'])[1+floor(random()*12)] || ' quán số ' || (random()*20000)::int as name from generate_series(1,300000) g" > /dev/null
  q "insert into dish select 300000 + g, 'Bánh tráng nướng mỡ hành quán số ' || g * 400 from generate_series(1,40) g"
  q "alter table dish add plain text; update dish set plain = lower(unaccent(name))"; q "vacuum full analyze dish"
  echo "300.000 món"; A="select id from dish where plain like '%mo hanh%'"; echo "chữ nằm ở giữa, không có index: $(ms "$A")"; how "$A"
  q "create index on dish(plain text_pattern_ops)"; q "analyze dish"; echo "chữ nằm ở giữa, có index thường: $(ms "$A")"; how "$A"
  B="select id from dish where plain like 'banh trang%' order by plain limit 10"; echo "chữ nằm ở đầu, có index thường: $(ms "$B")"; how "$B"
  q "create index on dish using gin(plain gin_trgm_ops)"; q "analyze dish"; echo "chữ nằm ở giữa, có index ba chữ: $(ms "$A")"; how "$A" 3; echo "   tìm ra $(q "select count(*) from ($A) x") món"
  echo "index ba chữ nặng $(q "select pg_size_pretty(pg_relation_size('dish_plain_idx1'))"), bảng nặng $(q "select pg_size_pretty(pg_relation_size('dish'))")"
  echo "gõ 'pho': cột có dấu tìm ra $(q "select count(*) from dish where lower(name) like 'pho%'"), cột bỏ dấu tìm ra $(q "select count(*) from dish where plain like 'pho%'")" ;;
doi-bang)
  orders; q checkpoint; echo "đổi một bảng có 2 triệu đơn"; N="insert into orders(customer, shop, total, created) values (1, 1, 1, now())"
  echo "   thêm một cột trống: $(took "alter table orders add column region text") ms"
  echo "   thêm cột có sẵn một giá trị chung: $(took "alter table orders add column pay text not null default 'cash'") ms"
  echo "   thêm cột mà mỗi dòng một giá trị riêng: $(took "alter table orders add column code uuid default gen_random_uuid()") ms"
  echo "   đổi kiểu một cột từ int sang bigint: $(took "alter table orders alter column total type bigint") ms"
  q "vacuum analyze orders"; q checkpoint; echo "đặt một đơn lúc máy rảnh: $(took "$N") ms"
  { echo "   dựng index thường: $(took "create index a on orders(customer, created)") ms"; } & sleep .1; echo "   đặt đơn đúng lúc đó: đợi $(took "$N") ms"; wait $!
  q "drop index a"; q checkpoint; { echo "   dựng index concurrently: $(took "create index concurrently b on orders(customer, created)") ms"; } & p=$!; m=0
  while kill -0 $p 2> /dev/null; do x=$(took "$N"); [ "$x" -gt $m ] && m=$x; done; wait $p; echo "   đặt đơn liên tục trong lúc đó: lần đợi lâu nhất $m ms" ;;
chep-cu)
  orders; q "alter table orders add column region text"; q checkpoint; echo "điền một cột mới cho 2 triệu đơn đang có"
  { echo "   một lệnh cho tất cả: $(took "update orders set region = 'hcm'") ms"; } & sleep 1; echo "   khách sửa đơn 10 đúng lúc đó: đợi $(took "update orders set shop = 7 where id = 10") ms"; wait $!
  q "drop table orders"; orders; q "alter table orders add column region text"; q checkpoint
  for ((i = 0; i < 2000000; i += 5000)); do echo "update orders set region = 'hcm' where id > $i and id <= $((i + 5000)) and region is null;"; done > b.sql
  { a=$(date +%s%3N); $P/psql -qtAX -f b.sql > /dev/null; echo "   chia 400 lô, mỗi lô 5.000 đơn: $(( $(date +%s%3N) - a )) ms"; } & p=$!; m=0; n=0
  while kill -0 $p 2> /dev/null; do x=$(took "update orders set shop = 7 where id = $((RANDOM * 60 + 1))"); n=$((n + 1)); [ "$x" -gt $m ] && m=$x; done; wait $p; echo "   khách sửa $n đơn trong lúc đó: lần đợi lâu nhất $m ms" ;;
bang-tin)
  q "create table bai(id bigint generated always as identity primary key, nguon int not null, chu text)"
  q "insert into bai(nguon, chu) select random()*100000, 'x' from generate_series(1,2000000)"; q "create index on bai(nguon, id desc)"
  q "create table theo_doi(nguon int, khach int, primary key (nguon, khach))"
  q "insert into theo_doi select distinct (random()*100000)::int, k from generate_series(1,5000) k, generate_series(1,200)"
  q "insert into theo_doi select 100001, k from generate_series(1,500000) k"; q "create index on theo_doi(khach)"
  q "create table bang_tin(khach int, bai bigint, primary key (khach, bai))"
  q "insert into bang_tin select k, b*7 + k % 7 from generate_series(1,500000) k, generate_series(1,10) b"; q "vacuum analyze"
  G="select b.id from theo_doi t cross join lateral (select id from bai where nguon = t.nguon order by id desc limit 20) b where t.khach = K order by b.id desc limit 20"
  S="select bai from bang_tin where khach = K order by bai desc limit 20"
  echo "20 bài mới nhất cho một khách theo dõi 200 nơi"
  echo "   gộp lúc đọc:  $(ms "${G//K/4242}")"; how "${G//K/4242}" 4
  echo "   đã chép sẵn:  $(ms "${S//K/4242}")"; how "${S//K/4242}" 1
  printf '\\set k random(1, 5000)\n%s;\n' "${G//K/:k}" > g.sql; printf '\\set k random(1, 5000)\n%s;\n' "${S//K/:k}" > s.sql
  echo "mỗi dòng của danh sách chép sẵn nặng $(q "select pg_total_relation_size('bang_tin') / 5000000") byte, tính cả index"
  echo "gộp lúc đọc:"; bench 16 6 g.sql; echo "đã chép sẵn:"; bench 16 6 s.sql
  for n in 200 500000; do q "delete from theo_doi where nguon = 100002; insert into theo_doi select 100002, k from generate_series(1,$n) k"; echo "chép một bài cho $n người: $(took "insert into bang_tin select khach, 9000000 + $n from theo_doi where nguon = 100002") ms"; done ;;
voucher)
  q "create table voucher(id int, phan int, con int not null, primary key (id, phan)) with (fillfactor=50); insert into voucher select 1, p, 100000000 from generate_series(0, 9) p"
  q "create table da_nhan(voucher int, khach bigint, luc timestamptz default now(), primary key (voucher, khach))"
  echo "update voucher set con = con - 1 where id = 1 and phan = 0 and con > 0;" > a.sql
  printf '\\set p random(0, 9)\nupdate voucher set con = con - 1 where id = 1 and phan = :p and con > 0;\n' > b.sql
  printf '\\set k random(1, 1000000000)\nwith moi as (insert into da_nhan(voucher, khach) values (1, :k) on conflict do nothing returning 1)\nupdate voucher set con = con - 1 where id = 1 and phan = 0 and con > 0 and exists (select 1 from moi);\n' > c.sql
  printf 'begin;\nupdate voucher set con = con - 1 where id = 1 and phan = 0 and con > 0;\n\\sleep 5 ms\ncommit;\n' > d.sql
  echo "mọi người trừ cùng một dòng"; for c in 1 16 64; do bench $c 4 a.sql; done
  echo "chia số voucher thành 10 dòng"; bench 64 4 b.sql
  echo "ghi tên người nhận rồi trừ, trong cùng một câu"; for c in 16 64; do bench $c 4 c.sql; done
  echo "giữ khoá thêm 5 ms để đợi một lời gọi khác"; bench 64 4 d.sql
  q "update voucher set con = 0"; echo "voucher đã hết, câu trừ không khớp dòng nào"; bench 64 4 a.sql ;;
*) echo "không có phần $WHAT"; exit 1 ;;
esac
