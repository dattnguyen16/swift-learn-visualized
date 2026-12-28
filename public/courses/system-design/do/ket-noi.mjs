// Đo giá của một kết nối đang mở, dùng cho chương 20 của khoá System design.
// Chạy:  node --expose-gc ket-noi.mjs 10000      (Linux, Node.js 22, chỉ dùng thư viện có sẵn)
// Nó mở một server nhỏ, cho 10.000 máy khách giả cùng giữ kết nối SSE, rồi đọc bộ nhớ của riêng tiến trình server.
import http from 'node:http';
import net from 'node:net';
import { fork } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PORT = 9190, N = +(process.argv[2] || 10000);

if (process.argv[3] === 'khach') {
  // máy khách giả: mở kết nối, xin SSE, rồi im lặng. Chia ra năm địa chỉ để không hết cổng
  const open = i => new Promise(ok => {
    const s = net.connect({ host: `127.0.0.${1 + i % 5}`, port: PORT }, () => s.write('GET / HTTP/1.1\r\nHost: a\r\n\r\n'));
    s.once('data', () => ok(1)).on('data', () => {}).on('error', () => ok(0));
  });
  let up = 0;
  for (let i = 0; i < N; i += 200) up += (await Promise.all(Array.from({ length: Math.min(200, N - i) }, (_, k) => open(i + k)))).reduce((a, b) => a + b, 0);
  process.send(up);
} else {
  const all = new Set();
  const server = http.createServer((_, r) => { r.writeHead(200, { 'content-type': 'text/event-stream' }); r.write(':ok\n\n'); all.add(r); r.on('close', () => all.delete(r)); });
  const kb = () => { globalThis.gc?.(); return +/VmRSS:\s+(\d+)/.exec(readFileSync('/proc/self/status', 'utf8'))[1]; };
  server.listen(PORT, '0.0.0.0', 65535, () => {
    const before = kb(), guests = fork(process.argv[1], [String(N), 'khach']);
    guests.on('message', up => setTimeout(() => {
      const more = kb() - before, t = process.hrtime.bigint();
      for (const r of all) r.write('id: 1\ndata: dang-giao\n\n');
      const ms = Number(process.hrtime.bigint() - t) / 1e6;
      console.log(`${up} kết nối đang mở: thêm ${Math.round(more / 1000)} MB, ${(more / up).toFixed(1)} KB mỗi kết nối`);
      console.log(`chép một tin cho cả ${all.size} kết nối: ${ms.toFixed(0)} ms`);
      guests.kill(); process.exit();
    }, 500));
  });
}
