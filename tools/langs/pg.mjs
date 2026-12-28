// Chạy thử SQL trên một PostgreSQL thật. start() dựng một máy chủ tạm, mỗi đoạn code có một database riêng, stop() dừng và xoá.
//   Đoạn thường: in từng hàng, các cột cách nhau bằng " | ", giống lệnh psql -qtA -F ' | ' -f bai.sql
//   Đoạn có dòng "-- máy A", "-- máy B" (và "-- máy C"): mỗi máy một kết nối, câu nào phải đợi khoá thì in "đang đợi"
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn, spawnSync } from 'node:child_process';

const PORT = '55439', root = process.getuid?.() === 0;
export const bin = () => process.env.PGBIN || ['16', '17', '18'].map(v => `/usr/lib/postgresql/${v}/bin`).find(d => fs.existsSync(d)) || '';
const exe = n => path.join(bin(), n), asUser = (cmd, args, o) => root ? execFileSync('runuser', ['-u', 'postgres', '--', cmd, ...args], o) : execFileSync(cmd, args, o);
let dir;
export function start() {
  // PostgreSQL không chịu chạy bằng quyền root, và đường dẫn tới socket phải ngắn
  dir = fs.mkdtempSync(path.join(root ? '/var/lib/postgresql' : os.tmpdir(), 'thu-')); if (root) execFileSync('chown', ['postgres', dir]);
  asUser(exe('initdb'), ['-D', `${dir}/d`, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--locale=C.UTF-8'], { stdio: 'ignore' });
  asUser(exe('pg_ctl'), ['-D', `${dir}/d`, '-w', '-l', `${dir}/log`, '-o', `-p ${PORT} -k ${dir} -c listen_addresses='' -c fsync=off -c max_connections=60 -c shared_buffers=256MB`, 'start'], { stdio: 'ignore' });
  process.env.PGHOST = dir; process.env.PGPORT = PORT; process.env.PGUSER = 'postgres';
}
export function stop() { if (!dir) return; asUser(exe('pg_ctl'), ['-D', `${dir}/d`, '-m', 'immediate', '-w', 'stop'], { stdio: 'ignore' }); fs.rmSync(dir, { recursive: true, force: true }); dir = null; }

// gọi trực tiếp: node pg.mjs tệp.sql
if (process.argv[1] === import.meta.filename) {
  const file = process.argv[2], sql = fs.readFileSync(file, 'utf8'), db = `t${process.pid}`, psql = (...a) => spawnSync(exe('psql'), ['-X', '-v', 'ON_ERROR_STOP=1', ...a], { encoding: 'utf8', env: { ...process.env, PGOPTIONS: '-c client_min_messages=warning' } });
  psql('-d', 'postgres', '-qc', `create database ${db}`);
  let code = 0;
  if (!/^-- máy [ABC]\b/m.test(sql)) { const r = psql('-d', db, '-qtA', '-F', ' | ', '-f', file); process.stdout.write(r.stdout); process.stderr.write(r.stderr.replaceAll(`psql:${file}:`, 'dòng ')); code = r.status; }
  else {
    // phần trước dòng "-- máy" đầu tiên chạy một lần để dựng bảng
    const [setup, ...parts] = sql.split(/^(?=-- máy [ABC]\b)/m); if (setup.trim()) { const r = spawnSync(exe('psql'), ['-X', '-v', 'ON_ERROR_STOP=1', '-d', db, '-qtA', '-f', '-'], { input: setup, encoding: 'utf8' }); if (r.status) { process.stderr.write(r.stderr); process.exit(1); } process.stdout.write(r.stdout); }
    const wait = ms => new Promise(r => setTimeout(r, ms)), S = {};
    const open = n => { const p = spawn(exe('psql'), ['-X', '-v', 'VERBOSITY=terse', '-d', db, '-tA', '-F', ' | '], { env: { ...process.env, PGOPTIONS: '-c client_min_messages=warning' } }), s = { p, buf: '', busy: false, n }; p.stdout.on('data', d => s.buf += d); p.stderr.on('data', d => s.buf += d); return s; };
    let mark = 0;
    const flush = s => { const m = s.buf.match(/^([\s\S]*?)~~(\d+)~~\n/); if (!m) return false; s.buf = s.buf.slice(m[0].length); s.busy = false; const t = m[1].trim(); console.log(t.split('\n').map(l => `${s.n}: ${l || 'xong'}`).join('\n')); return true; };
    for (const part of parts) {
      const n = part.match(/^-- máy ([ABC])/)[1], s = S[n] ||= open(n), list = part.replace(/^-- máy [ABC].*\n?/, '').split(/;\s*(?:\n|$)/).map(x => x.trim()).filter(Boolean);
      for (const q of list) {
        s.busy = true; s.p.stdin.write(`${q};\n\\echo ~~${++mark}~~\n`);
        let done = false; for (let i = 0; i < 60 && !(done = flush(s)); i++) await wait(10);
        if (!done) console.log(`${n}: đang đợi`);
        for (let i = 0; i < 20; i++) { for (const o of Object.values(S)) if (o !== s && o.busy) flush(o); await wait(5); }   // máy kia vừa được thả ra
      }
    }
    for (let i = 0; i < 200 && Object.values(S).some(s => s.busy); i++) { Object.values(S).forEach(s => s.busy && flush(s)); await wait(10); }
    Object.values(S).forEach(s => s.p.stdin.end());
  }
  psql('-d', 'postgres', '-qc', `drop database if exists ${db} with (force)`);
  process.exit(code);
}
