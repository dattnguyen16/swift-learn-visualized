// Chụp màn hình thật của những đoạn code SwiftUI (ui`…`, hay lib với shot: 1), trên iPhone giả lập. Cần macOS có Xcode.
//   node tools/shots.mjs <mã khoá>                   chụp hết, in ảnh ra nhật ký dưới dạng base64
//   node tools/shots.mjs <mã khoá> --only '^bo-cuc'  chỉ những ảnh có tên khớp
//   node tools/shots.mjs <mã khoá> --part 1/3        chia ra nhiều máy chạy cùng lúc
//   node tools/shots.mjs <mã khoá> --save <nhật ký>  lấy ảnh từ nhật ký, ghi vào shots/ dạng webp (chạy ở máy nào cũng được)
// Trên GitHub Actions: Run workflow với tham số "tools/shots.mjs <mã khoá>".
import fs from 'node:fs';
import os from 'node:os';
import { execFile, execFileSync } from 'node:child_process';
import { SITE, loadCourse } from './load.mjs';
import { APP_FLAGS } from './langs/swift.mjs';

const args = process.argv.slice(2), id = args[0], opt = n => args.includes(n) ? args[args.indexOf(n) + 1] : '';
const run = (cmd, ...a) => execFileSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

if (opt('--save')) {
  const { chromium } = (await import('node:module')).createRequire(import.meta.url)('playwright');
  const got = {}, whole = new Set(); let name;
  for (const l of fs.readFileSync(opt('--save'), 'utf8').split('\n')) { const m = l.match(/^IMG (\S+)$/); if (m) got[name = m[1]] = ''; else if (l === 'END') { if (name) whole.add(name); name = ''; } else if (name) got[name] += l.trim(); }
  for (const n in got) if (!whole.has(n)) { console.log(`Bỏ ảnh cụt: ${n}`); delete got[n]; }
  const dir = `${SITE}/courses/${id}/shots`, b = await chromium.launch(), page = await b.newPage(); fs.mkdirSync(dir, { recursive: true });
  for (const [n, data] of Object.entries(got)) {
    const url = await page.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 804; c.height = Math.round(804 * i.height / i.width); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .82); }, 'data:image/jpeg;base64,' + data);
    fs.writeFileSync(`${dir}/${n}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
  console.log(`Đã ghi ${Object.keys(got).length} ảnh vào ${dir}`); process.exit();
}

const { chapters, fullCode } = loadCourse(id), [k, of] = (opt('--part') || '1/1').split('/').map(Number);
const all = chapters.flatMap(c => c.steps.flatMap(s => [...s.d, ...(s.v?.[1].tabs || []).map(t => t.code)])).filter(d => d?.shot);
const list = all.filter(d => !opt('--only') || new RegExp(opt('--only')).test(d.shot)).filter((_, i) => i % of === k - 1);
const dir = fs.mkdtempSync(`${os.tmpdir()}/shots-`), app = `${dir}/Shots.app`, sdk = run('xcrun', '--sdk', 'iphonesimulator', '--show-sdk-path').trim();
const swift = ['-sdk', sdk, '-target', `arm64-apple-ios${sdk.match(/Simulator(\d+)/)[1]}.0-simulator`, '-swift-version', '6'];
fs.mkdirSync(app);
fs.writeFileSync(`${app}/Info.plist`, `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict>${Object.entries({ CFBundleIdentifier: 'com.example.shots', CFBundleExecutable: 'Shots', CFBundleName: 'Shots', CFBundlePackageType: 'APPL', CFBundleVersion: '1', CFBundleShortVersionString: '1', MinimumOSVersion: '27.0', CFBundleDevelopmentRegion: 'vi' }).map(([a, b]) => `<key>${a}</key><string>${b}</string>`).join('')}<key>CFBundleLocalizations</key><array><string>vi</string></array><key>UILaunchScreen</key><dict/><key>LSRequiresIPhoneOS</key><true/></dict></plist>`);

// mỗi đoạn là một thư viện riêng nên trùng tên kiểu cũng không sao; app chỉ nạp thư viện được gọi tên
fs.writeFileSync(`${dir}/host.swift`, `import SwiftUI
@main struct Shots: App {
    let screen: AnyView
    init() {
        let lib = dlopen(Bundle.main.bundlePath + "/" + CommandLine.arguments[1] + ".dylib", RTLD_NOW)!
        let make = unsafeBitCast(dlsym(lib, "makeScreen")!, to: (@convention(c) () -> Int).self)
        screen = Unmanaged<AnyObject>.fromOpaque(UnsafeRawPointer(bitPattern: make())!).takeRetainedValue() as! AnyView
    }
    var body: some Scene { WindowGroup { screen } }
}
`);
fs.writeFileSync(`${dir}/entry.swift`, `import SwiftUI
@_cdecl("makeScreen") public nonisolated func makeScreen() -> Int {
    MainActor.assumeIsolated { Int(bitPattern: Unmanaged.passRetained(AnyView(ContentView()) as AnyObject).toOpaque()) }
}
`);
const swiftc = a => new Promise(done => execFile('xcrun', ['swiftc', ...swift, ...a], { maxBuffer: 1 << 26 }, (e, out, err) => done(e ? (err || String(e)).split('\n').filter(l => !/already enabled/.test(l)).join('\n') : '')));

const phones = Object.entries(JSON.parse(run('xcrun', 'simctl', 'list', 'devices', 'available', '-j')).devices).filter(([r]) => /iOS-\d+-\d+$/.test(r)).sort(([a], [b]) => a < b ? 1 : -1).flatMap(([, d]) => d).filter(d => /^iPhone \d+ Pro$/.test(d.name));
const { udid, name } = phones[0]; console.log(`Máy: ${name}, ${list.length} ảnh`);
const boot = new Promise(done => execFile('xcrun', ['simctl', 'bootstatus', udid, '-b'], done));

const bad = [], jobs = [() => swiftc(['-parse-as-library', `${dir}/host.swift`, '-o', `${app}/Shots`]).then(e => e && bad.push('host\n' + e)), ...list.map((d, i) => async () => {
  const f = `${dir}/s${i}`; fs.mkdirSync(f); fs.writeFileSync(`${f}/Screen.swift`, fullCode(d));
  const e = await swiftc(['-module-name', `Screen${i}`, ...APP_FLAGS, '-parse-as-library', '-emit-library', `${f}/Screen.swift`, `${dir}/entry.swift`, '-o', `${app}/${d.shot}.dylib`]);
  if (e) bad.push(`${d.shot}\n${e}`);
})];
await Promise.all(Array.from({ length: os.availableParallelism() }, async () => { while (jobs.length) await jobs.shift()(); }));
await boot;
const sim = (...a) => run('xcrun', 'simctl', ...a);
sim('status_bar', udid, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--wifiBars', '3', '--cellularBars', '4');
for (const d of ['com.apple.Preferences', 'com.apple.keyboard.preferences']) sim('spawn', udid, 'defaults', 'write', d, 'DidShowContinuousPathIntroduction', '-bool', 'true');   // máy mới tinh hiện màn giới thiệu gõ lướt, che mất bàn phím
sim('install', udid, app);
const wait = ms => new Promise(r => setTimeout(r, ms));
const BLANK = 30000; let first = true;
for (const d of list) {
  if (!fs.existsSync(`${app}/${d.shot}.dylib`)) continue;
  try {
    sim('launch', '--terminate-running-process', udid, 'com.example.shots', d.shot, '-AppleLanguages', '(vi)', '-AppleLocale', 'vi_VN');
    await wait(first ? 15000 : 3500); first = false;
    if (!sim('spawn', udid, 'launchctl', 'list').includes('com.example.shots')) throw new Error('app đã tắt');
    const snap = () => { sim('io', udid, 'screenshot', `${dir}/a.png`); run('sips', '-Z', '1748', '-s', 'format', 'jpeg', '-s', 'formatOptions', '88', `${dir}/a.png`, '--out', `${dir}/a.jpg`); return fs.statSync(`${dir}/a.jpg`).size; };
    if (snap() < BLANK) { await wait(8000); snap(); }   // gần như trống: có thể chưa vẽ xong (Charts nạp lâu)
    console.log(`IMG ${d.shot}\n${fs.readFileSync(`${dir}/a.jpg`, 'base64').match(/.{1,40000}/g).join('\n')}\nEND`);
  } catch (e) { bad.push(`${d.shot}\n${e.stderr || e.message}`); }
}
bad.forEach(b => console.log('HỎNG ' + b));
process.exitCode = bad.length ? 1 : 0;   // process.exit() ở đây làm cụt ảnh cuối khi in ra ống dẫn
