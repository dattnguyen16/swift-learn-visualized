// So giá của một lời gọi hàm với một lời gọi qua mạng, dùng cho chương 32 của khoá System design.
// Chạy:  node goi-ham.mjs      (Node.js 22, chừng 5 giây, chỉ dùng thư viện có sẵn)
// Cả hai cùng hỏi giá một voucher. Lời gọi mạng ở đây đi trong cùng một máy, nên chưa tính đường dây giữa hai máy.
import http from 'node:http';
import { fork } from 'node:child_process';

const PRICES = { TRUA30: 30, CUOITUAN: 15 };
const discount = code => ({ code, percent: PRICES[code] ?? 0 });

if (process.argv[2] === 'server') {
  http.createServer((q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(discount(q.url.slice(1)))); }).listen(9191, '127.0.0.1', () => process.send('mo'));
} else {
  const mid = a => a.sort((x, y) => x - y)[a.length >> 1], codes = ['TRUA30', 'CUOITUAN', 'KHONGCO'];
  // gọi hàm: đo từng lượt 1 triệu lần, vì một lần thì nhanh quá không đo được
  let sum = 0;
  const calls = Array.from({ length: 15 }, () => { const t = process.hrtime.bigint(); for (let i = 0; i < 1e6; i++) sum += discount(codes[i % 3]).percent; return Number(process.hrtime.bigint() - t) / 1e6; });
  console.log(`gọi hàm: ${mid(calls).toFixed(0)} ns mỗi lần`);
  const child = fork(process.argv[1], ['server']);
  child.on('message', async () => {
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    const ask = code => new Promise((ok, no) => http.get({ port: 9191, host: '127.0.0.1', path: `/${code}`, agent }, r => { let b = ''; r.on('data', d => b += d).on('end', () => ok(JSON.parse(b))); }).on('error', no));
    const times = [];
    for (let i = 0; i < 6000; i++) { const t = process.hrtime.bigint(); sum += (await ask(codes[i % 3])).percent; if (i > 1000) times.push(Number(process.hrtime.bigint() - t) / 1e3); }
    const one = mid(times);
    console.log(`gọi qua HTTP, hai chương trình trên cùng một máy: ${one.toFixed(0)} µs mỗi lần, gấp ${Math.round(one * 1000 / mid(calls)).toLocaleString('vi')} lần`);
    agent.destroy(); child.kill();
  });
}
