// Biên dịch và chạy thử đúng những gì nút "Sao chép" đưa ra, cho mọi đoạn code trong bài học và bài tập.
//   node tools/check-code.mjs <mã khoá>              cả khoá
//   node tools/check-code.mjs <mã khoá> --only 13    chỉ chương 13
//   node tools/check-code.mjs <mã khoá> --alt        trong môi trường thứ hai của ngôn ngữ, ví dụ dự án app mới với Swift
// Đặt JOBS để giới hạn số đoạn chạy cùng lúc. Đoạn có real: 'lý do' chỉ chạy khi đặt REAL=1, vì cần Internet hoặc nhân Linux đủ tính năng.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { SITE, IDS, loadCourse } from './load.mjs';
import RUNNERS from './langs/index.mjs';

const args = process.argv.slice(2), alt = args.includes('--alt'), only = args.includes('--only') && args[args.indexOf('--only') + 1], ids = args.filter((a, i) => a[0] !== '-' && args[i - 1] !== '--only');
const out = fs.mkdtempSync(path.join(process.env.WORK || os.tmpdir(), 'code-'));

const exec = ([cmd, ...rest], limit = 60000) => new Promise(done => {
  const p = spawn(cmd, rest, { timeout: limit, env: { ...process.env, NO_COLOR: '1' } }); let out = '', err = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
  p.on('error', e => done({ ok: false, out, log: e.message, missing: true }));
  p.on('close', (code, signal) => done({ ok: code === 0, stopped: signal === 'SIGTERM', signal, out, log: out + err }));
});
const older = (a, b) => { const [x, y] = [a, b].map(v => String(v).split('.').map(Number)); return (x[0] - y[0] || (x[1] || 0) - (y[1] || 0)) < 0; };
const versions = {};
let now;   // khoá đang kiểm tra
const versionOf = lang => versions[lang] ||= RUNNERS[lang] ? exec(RUNNERS[lang].version).then(r => r.missing ? null : r.log.match(/\d+\.\d+/)?.[0]) : Promise.resolve(null);

// ok: qua bước biên dịch; run: lệnh chạy chương trình, thiếu thì hiểu là chỉ có bước chạy
async function build(L, dir, code, lib) {
  if (typeof L.build === 'function') return L.build(dir, code, { exec, alt, lib });
  const at = a => a.map(x => x.replace('DIR', dir).replace('SITE', `${SITE}/courses/${now}`));
  fs.writeFileSync(`${dir}/${L.file}`, code + '\n');
  if (!L.build) return { ok: true, script: true, log: '', run: at(L.run) };
  const r = await exec(at(L.build));
  return { ...r, warn: r.ok ? r.log.split('\n').filter(l => /warning/i.test(l)) : [], run: at(L.run) };
}

// trả về lỗi, hoặc '' nếu đoạn code làm đúng như bài nói
async function run(s, fullCode, dir) {
  fs.mkdirSync(dir);
  const r = await build(RUNNERS[s.lang], dir, fullCode(s), s.lib), warn = [...new Set(r.warn || [])], has = log => [s.bad].flat().some(b => log.includes(b));
  if (s.bad && !r.script) return { warn, no: r.ok ? 'biên dịch được, trong khi bài nói là lỗi' : alt || has(r.log) ? '' : 'lỗi khác với bài nói\n' + r.log };
  if (!r.ok) return { warn, no: 'không biên dịch được\n' + r.log };
  if (s.lib) return { warn, no: '' };
  const x = await exec(r.run, s.hang ? 4000 : 60000), got = x.out.trim();
  if (s.bad) return { warn, no: x.ok ? 'chạy được, trong khi bài nói là lỗi' : has(x.log) ? '' : 'lỗi khác với bài nói\n' + x.log };
  const right = s.hang ? x.stopped && (s.hang === 1 || x.log.includes(s.hang)) : s.crash ? !x.ok && !x.stopped && (s.crash === 1 ? !!x.signal : x.log.includes(s.crash))
    : x.ok && ('run' in s ? s.run.test ? s.run.test(got) : got === s.run : got !== '') && got.startsWith(s.said || '');
  return { warn, no: right ? '' : `in ra: ${x.log || '(không có gì)'}` };
}

async function check(s, fullCode, dir) {
  const name = `${s.at || '?'}: ${s.title || s.code.trim().split('\n').find(l => !/^(\/\/|#|import|@)/.test(l)) || s.code.split('\n')[0]}`, v = await versionOf(s.lang);
  const why = s.log ? 'là nhật ký' : s.skip || s.real && !process.env.REAL && `${s.real}, đặt REAL=1 để chạy` || RUNNERS[s.lang]?.cannot?.(fullCode(s)) || (!RUNNERS[s.lang] ? `chưa có cách chạy ${s.lang}, xem tools/langs` : !v ? `máy này không có ${s.lang}` : s.min && older(v, s.min) ? `cần ${s.lang} ${s.min}` : alt && !RUNNERS[s.lang].alt ? `${s.lang} không có môi trường thứ hai` : '');
  if (why) return { kind: 'bỏ qua', text: `BỎ QUA ${name} (${why})` };
  const { no, warn } = await run(s, fullCode, dir);
  // có alt thì ở môi trường thứ hai phải khác thật
  const ok = alt && s.alt ? !!no : !no, first = no.split('\n').find(l => l.includes('error:')) || no.split('\n')[0];
  return { kind: ok ? 'đạt' : 'hỏng', text: `${ok ? 'ĐẠT ' : 'HỎNG'} ${name}${!ok ? '\n  ' + (no || 'có nhãn alt mà vẫn chạy y như cũ') : alt && s.alt ? '\n  khác: ' + first.replace(/^.*error: /, '') : ''}${warn.map(w => '\n  ' + w).join('')}` };
}

// busy: những đoạn ghi cùng một tệp dữ liệu (như đề và lời giải của một bài tập), và các lab dùng sudo, phải chạy lần lượt
let broken = 0;
const used_ = new Set();
for (const id of ids.length ? ids : IDS) {
  now = id;
  const { SNIPPETS, fullCode } = loadCourse(id), results = [], busy = new Map(), list = SNIPPETS.filter(s => !only || new RegExp(`^${only}[. ]`).test(s.at)); let next = 0;
  for (const l of new Set(list.map(s => s.lang))) if (RUNNERS[l]?.start && !used_.has(l) && await versionOf(l)) { used_.add(l); RUNNERS[l].start(); }
  await Promise.all(Array.from({ length: +process.env.JOBS || Math.max(1, os.availableParallelism() - 1) }, async () => {
    while (next < list.length) { const i = next++; const s = list[i], file = s.lang === 'bash' && /\bsudo\b/.test(s.code) ? 'lab' : s.code.match(/newStore\("([^"]+)"/)?.[1] || i, before = busy.get(file);
      const job = (async () => { await before; return check(s, fullCode, `${out}/${id}-${i}`); })(); busy.set(file, job); results[i] = await job; }
  }));
  results.forEach(r => console.log(r.text));
  const count = k => results.filter(r => r.kind === k).length, used = (await Promise.all([...new Set(list.map(s => s.lang))].map(async l => `${l} ${await versionOf(l) || 'không có'}`))).join(', ');
  console.log(`\n${id} (${used}${alt ? ', môi trường thứ hai' : ''}): ${count('đạt')} đạt, ${count('hỏng')} hỏng, ${count('bỏ qua')} bỏ qua`);
  broken += count('hỏng');
}
used_.forEach(l => RUNNERS[l].stop());
fs.rmSync(out, { recursive: true });
process.exit(broken ? 1 : 0);
