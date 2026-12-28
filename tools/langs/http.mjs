// Chạy thử một đoạn curl với server nhỏ của khoá: node http.mjs <server.py> <tệp lệnh>. Mỗi đoạn có một server mới tinh ở một cổng riêng.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const [server, file] = process.argv.slice(2), p = spawn('python3', ['-u', server, '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
const port = await new Promise((ok, no) => { let s = ''; p.stdout.on('data', d => { s += d; const m = s.match(/localhost:(\d+)/); if (m) ok(m[1]); }); p.on('exit', () => no(new Error('server không chạy được'))); });
const r = spawnSync('bash', ['-c', 'curl() { command curl -s "$@"; }\n' + fs.readFileSync(file, 'utf8').replaceAll('localhost:8080', `localhost:${port}`)], { encoding: 'utf8', timeout: 50000, cwd: path.dirname(path.resolve(file)) });
process.stdout.write(r.stdout.replaceAll('\r', '').replaceAll(`localhost:${port}`, 'localhost:8080')); process.stderr.write(r.stderr);
p.kill(); process.exit(r.status ?? 1);
