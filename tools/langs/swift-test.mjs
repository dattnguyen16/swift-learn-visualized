// Chạy một tệp test viết bằng Swift Testing rồi in lại kết quả của từng test, theo thứ tự trong code.
//   node swift-test.mjs <tệp code> <chương trình đã biên dịch>
// Các test chạy song song nên thứ tự in ra mỗi lần một khác. Thời gian và số dòng cũng đổi theo máy, nên bỏ đi để so được với run.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const [file, ...cmd] = process.argv.slice(2), code = fs.readFileSync(file, 'utf8'), found = new Map();
const { stdout, stderr } = spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
let now = null;
for (const line of `${stdout}\n${stderr}`.split('\n')) {
  const [, name] = line.match(/^[✔✘] Test (run with|"[^"]+"|[^\s(]+\()/) || [];
  if (name) { found.has(name) || found.set(name, []); now = found.get(name); now.push(line.replace(/ after [\d.]+ seconds/, '').replace(/ at \S+\.swift:\d+:\d+/, '')); }
  else if (now && /^↳/.test(line)) { if (!line.startsWith('↳ // ----')) now.push(line); }   // chú thích đứng ngay trên test cũng được in ra, bỏ dòng do nút Sao chép thêm vào
  else now = null;
}
const at = name => name === 'run with' ? Infinity : code.indexOf(name);
console.log([...found].sort(([a], [b]) => at(a) - at(b)).flatMap(([, lines]) => lines).join('\n'));
