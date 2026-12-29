// Nạp một khoá học vào Node, theo đúng thứ tự các thẻ <script> trong index.html của khoá đó.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

export const SITE = path.resolve(import.meta.dirname, '../public');
export const IDS = fs.readdirSync(`${SITE}/courses`).filter(d => fs.existsSync(`${SITE}/courses/${d}/index.html`)).sort();
// địa chỉ công khai: ảnh khi chia sẻ link phải ghi địa chỉ đầy đủ. Đổi tên miền thì sửa ở đây rồi chạy node tools/check.mjs --fix
export const WEB = 'https://swift-learn-visualized.dattnguyen16.workers.dev/';
// tên trang và dòng giới thiệu, lấy từ lib/core.js. Đổi ở đó thì chạy lại node tools/check.mjs --fix và node tools/covers.mjs
export const [, NAME, MOTTO] = fs.readFileSync(`${SITE}/lib/core.js`, 'utf8').match(/const SITE = '([^']+)', MOTTO = '([^']+)'/);
// các khoá theo thứ tự trên trang chủ
export const order = () => [...fs.readFileSync(`${SITE}/index.html`, 'utf8').matchAll(/courses\/([^/]+)\/course\.js/g)].map(m => m[1]);

export const SUM = 'Các khoá tự học lập trình miễn phí bằng tiếng Việt, mỗi bài có một hình để bấm thử và code đã chạy thật.';

// Hai tệp sinh ra từ phần còn lại của web, node tools/check.mjs --fix ghi lại khi có gì đổi:
// app.webmanifest là tên, biểu tượng và trang mở đầu khi cài web thành app
export const manifest = () => JSON.stringify({ id: '/', name: NAME, short_name: 'Học lập trình', description: SUM, lang: 'vi', start_url: './', scope: './', display: 'standalone', background_color: '#fef4ec', theme_color: '#fef4ec',
  icons: [[192, 'any'], [512, 'any'], [512, 'maskable']].map(([n, purpose]) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose })) }, null, 2) + '\n';
// files.json cho sw.js biết mỗi khoá gồm những tệp nào, kèm mã băm để chỉ tải lại tệp đã đổi. Mục '' là phần chung: trang chủ, lib/ và course.js của mọi khoá
export function files() {
  const hash = f => createHash('sha256').update(fs.readFileSync(`${SITE}/${f}`)).digest('hex').slice(0, 8), pack = list => Object.fromEntries(list.sort().map(f => [f, hash(f)]));
  // ảnh chia sẻ link, server.py và do/ không hiện trên trang nên không cần lưu
  const under = dir => fs.readdirSync(`${SITE}/${dir}`, { recursive: true }).map(f => `${dir}/${f.replaceAll('\\', '/')}`).filter(f => /\.(html|js|css|webp|png|svg|woff2)$/.test(f) && !f.startsWith(`${dir}/do/`));
  return JSON.stringify({ '': pack(['index.html', 'offline.html', 'app.webmanifest', 'icon.svg', 'icon.png', ...under('lib'), ...order().map(id => `courses/${id}/course.js`)]), ...Object.fromEntries(order().map(id => [id, pack(under(`courses/${id}`))])) }, null, 1) + '\n';
}

// phần <head> sinh ra từ tên và lời tả của khoá, để thẻ <title>, lời tả và ảnh chia sẻ không lệch nhau.
// Đoạn <script> báo cho người học khi mạng yếu làm thiếu một tệp hoặc trình duyệt quá cũ, viết bằng cú pháp cũ để máy nào cũng chạy được. Nó phải đứng trước
// các thẻ nạp CSS, không thì Safari và Firefox báo lỗi của CSS khi chưa có ai nghe.
// app.js và home.js đặt window.ready sau khi vẽ xong trang.
export function head(title, sum, dir = '') {
  const e = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), up = dir && '../../';
  return `<head>
<meta charset="utf-8">
<title>${e(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${e(sum)}">
<meta name="theme-color" content="#fef4ec">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(sum)}">
<meta property="og:url" content="${WEB}${dir}">
<meta property="og:image" content="${WEB}${dir}cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${WEB}${dir}">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}icon.png">
<link rel="manifest" href="${up}app.webmanifest">
<script>
addEventListener('error',function(e){var t=e.target;if(/^(SCRIPT|LINK)$/.test(t.tagName)&&(t.src||t.href).indexOf(location.protocol+'//'+location.host)===0)window.missing=1},true)
addEventListener('load',function(){setTimeout(function(){
if(window.ready&&!window.missing)return
document.body.className='home'
document.body.innerHTML='<main><header class="hello"><h1>'+(window.missing?'Trang tải chưa đủ</h1><p>Mạng có thể đang yếu nên thiếu mất một tệp. Bạn bấm tải lại là được':'Trình duyệt này không mở được trang</h1><p>Thường là do trình duyệt đã cũ. Bạn cập nhật trình duyệt, hoặc mở trang bằng một máy khác nhé')+', tiến độ của bạn vẫn còn nguyên.</p></header><div class="bar"><button type="button" class="next" style="padding:0 18px" onclick="location.reload()">Tải lại trang</button>${up && `<a class="prev" href="${up}index.html">Về trang chủ</a>`}</div></main>'
},500)})
</script>
<link rel="stylesheet" href="${up}lib/style.css">
</head>`;
}

export function loadCourse(id) {
  const dir = `${SITE}/courses/${id}`;
  if (!IDS.includes(id)) throw new Error(`Không có khoá "${id}". Đang có: ${IDS.join(', ')}`);
  // chỉ những tệp cần trình duyệt thật mới bị bỏ qua
  const files = [...fs.readFileSync(`${dir}/index.html`, 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/lib\/(shell|app)\.js$/.test(f));
  const box = vm.createContext({ console, innerWidth: 1440, innerHeight: 900, matchMedia: () => ({ matches: false }) });
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), box, { filename: path.join(dir, f) });
  const out = vm.runInContext('({ INFO, COURSE, SNIPPETS, EX, exOf, SCENES, VIZ, LANGS, STUBS, ICON, LOGO, fullCode, stubsFor, renderBody, renderCode, md, amounts, SRC, CALCS })', box);
  out.chapters = out.COURSE.flatMap(p => p.chapters);
  // mỗi đoạn code biết nó nằm ở đâu, và mô phỏng nói nó in ra gì
  const name = (n, at, said) => { if (n?.code) { n.at = at; if (said) n.said = said; } };
  out.chapters.forEach((c, i) => {
    c.no = i; c.ex = out.exOf(c.id);
    c.steps.forEach((s, k) => {
      const v = s.v?.[1];
      s.d.filter(d => d.code !== undefined).forEach((d, j) => name(d, `${i}.${k + 1} đoạn ${j + 1}`));
      name(v?.code, `${i}.${k + 1} mô phỏng`, v?.frames?.map(f => f.o).filter(Boolean).join('\n'));
      v?.tabs?.forEach((x, j) => name(x.code, `${i}.${k + 1} mô phỏng ${j + 1}`));
      v?.items?.forEach((x, j) => name(x.code, `${i}.${k + 1} câu ${j + 1}`));
    });
    c.ex.forEach((e, k) => { name(e.start, `${i} bài ${k + 1}, đề`); name(e.sol, `${i} bài ${k + 1}, giải`); });
  });
  return loadCourse.last = out;
}
