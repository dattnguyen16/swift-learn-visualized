#!/bin/bash
# Đo Redis khi giữ vị trí của 20.000 shipper rải trên một vùng khoảng 33 x 27 km, và khi đếm số lần gọi của từng người.
# Chạy: bash redis.sh. Cần có redis-server và python3, mất khoảng 15 giây, xong thì tự dọn sạch.
P=${PORT:-6399}; D=$(mktemp -d)
redis-server --port $P --save '' --appendonly no --dir "$D" > "$D/log" 2>&1 & SV=$!
trap 'kill $SV; wait $SV 2>/dev/null; rm -rf "$D"' EXIT
until redis-cli -p $P ping 2>/dev/null | grep -q PONG; do sleep .1; done
used() { redis-cli -p $P info memory | tr -d '\r' | awk -F: '/^used_memory:/{print $2}'; }
b() { timeout 20 redis-benchmark -p $P -c 50 -n $1 -r 20000 --csv "${@:2}" 2>/dev/null | tail -1 |
  awk -F'","|"' '{printf "%d lần mỗi giây, trung bình %s ms, p99 %s ms\n", $3, $4, $8}'; }

before=$(used)
python3 - <<'PY' | redis-cli -p $P --pipe > /dev/null
import random
random.seed(5)
for i in range(1, 20001):
    print(f"GEOADD riders {random.uniform(106.55, 106.85):.6f} {random.uniform(10.68, 10.92):.6f} {i}")
PY
echo "$(redis-cli -p $P zcard riders) vị trí chiếm $(( ($(used) - before) / 1024 )) KB bộ nhớ"
echo "trong 2 km quanh khách có $(redis-cli -p $P geosearch riders fromlonlat 106.70 10.78 byradius 2 km | wc -l) shipper"
echo -n "tìm 10 shipper gần nhất trong 2 km: "; b 100000 geosearch riders fromlonlat 106.70 10.78 byradius 2 km asc count 10
echo -n "ghi vị trí mới: "; b 300000 geoadd bench 106.70 10.78 __rand_int__
# đếm số lần gọi của một người trong 10 giây: tăng số đếm và đặt hạn trong cùng một lệnh
COUNT="local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], 10) end return n"
echo -n "đếm số lần gọi: "; b 300000 eval "$COUNT" 1 user:__rand_int__
