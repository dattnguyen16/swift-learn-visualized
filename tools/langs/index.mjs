// Cách chạy thử từng ngôn ngữ. Thêm ngôn ngữ mới: file là tên tệp, run là lệnh chạy, build là lệnh biên dịch nếu có. DIR là thư mục nháp, SITE là thư mục của khoá.
// Phần tô màu và ghép đoạn phụ của ngôn ngữ nằm ở public/lib/langs.js.
import path from 'node:path';
import swift from './swift.mjs';
import * as pg from './pg.mjs';

const native = (file, version, ...build) => ({ file, version, build: [...build, '-o', 'DIR/run', `DIR/${file}`], run: ['DIR/run'] });
export default {
  swift,
  python: { file: 'main.py', version: ['python3', '--version'], run: ['python3', 'DIR/main.py'] },
  js: { file: 'main.mjs', version: ['node', '--version'], run: ['node', 'DIR/main.mjs'] },
  ts: { file: 'main.mts', version: ['tsc', '--version'], build: ['tsc', '--strict', '--target', 'es2022', '--module', 'nodenext', '--skipLibCheck', '--noEmitOnError', '--outDir', 'DIR', 'DIR/main.mts'], run: ['node', 'DIR/main.mjs'] },
  go: native('main.go', ['go', 'version'], 'go', 'build'),
  rust: native('main.rs', ['rustc', '--version'], 'rustc', '--edition', '2021'),
  c: native('main.c', ['gcc', '--version'], 'gcc', '-std=c17', '-Wall', '-pthread'),
  cpp: native('main.cpp', ['g++', '--version'], 'g++', '-std=c++20', '-Wall', '-pthread'),
  java: { file: 'Main.java', version: ['javac', '-version'], build: ['javac', '-d', 'DIR', 'DIR/Main.java'], run: ['java', '-cp', 'DIR', 'Main'] },
  // nft -c chỉ kiểm tra cú pháp, không nạp luật
  nft: { file: 'main.nft', version: ['nft', '--version'], run: ['sudo', 'nft', '-c', '-f', 'DIR/main.nft'] },
  cisco: { file: 'main.txt', version: ['node', '--version'], cannot: () => 'lệnh Cisco, cần Packet Tracer hoặc thiết bị thật' },
  // start và stop chạy một lần cho cả lượt kiểm tra
  pg: { file: 'main.sql', version: [path.join(pg.bin(), 'postgres'), '--version'], start: pg.start, stop: pg.stop, run: ['node', path.join(import.meta.dirname, 'pg.mjs'), 'DIR/main.sql'] },
  http: { file: 'main.sh', version: ['curl', '--version'], run: ['node', path.join(import.meta.dirname, 'http.mjs'), 'SITE/server.py', 'DIR/main.sh'] },
  bash: { cannot: s => /\bsudo\b/.test(s) && process.platform !== 'linux' ? 'lab cần Linux' : '', file: 'main.sh', version: ['bash', '--version'], run: ['bash', 'DIR/main.sh'] },
  sql: { file: 'main.sql', version: ['python3', '-c', 'import sqlite3; print(sqlite3.sqlite_version)'], run: ['python3', path.join(import.meta.dirname, 'sqlite.py'), 'DIR/main.sql'] }
};
