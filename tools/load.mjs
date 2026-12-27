// Nạp một khoá học vào Node, theo đúng thứ tự các thẻ <script> trong index.html của khoá đó.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export const SITE = path.resolve(import.meta.dirname, '../public');
export const IDS = fs.readdirSync(`${SITE}/courses`).filter(d => fs.existsSync(`${SITE}/courses/${d}/index.html`)).sort();
// địa chỉ công khai: ảnh khi chia sẻ link phải ghi địa chỉ đầy đủ. Đổi tên miền thì sửa ở đây rồi chạy node tools/check.mjs --fix
export const WEB = 'https://swift-learn-visualized.dattnguyen16.workers.dev/';
// các khoá theo thứ tự trên trang chủ
export const order = () => [...fs.readFileSync(`${SITE}/index.html`, 'utf8').matchAll(/courses\/([^/]+)\/course\.js/g)].map(m => m[1]);

// phần <head> sinh ra từ tên và lời tả của khoá, để thẻ <title>, lời tả và ảnh chia sẻ không lệch nhau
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
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400..800;1,400&display=swap">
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
  const out = vm.runInContext('({ INFO, COURSE, SNIPPETS, EX, exOf, SCENES, VIZ, LANGS, STUBS, ICON, LOGO, fullCode, stubsFor, renderBody, renderCode, md })', box);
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
  return out;
}
