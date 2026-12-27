// Vẽ ảnh hiện ra khi chia sẻ link, và biểu tượng của trang, từ hình bìa trong course.js. Cần có Playwright.
//   node tools/covers.mjs [mã khoá…]      không ghi mã nào thì vẽ lại tất cả
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { SITE, IDS, loadCourse, order } from './load.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const pick = process.argv.slice(2), browser = await chromium.launch(), css = fs.readFileSync(`${SITE}/lib/style.css`, 'utf8');
const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
const { LOGO } = loadCourse(IDS[0]);
const shoot = async (file, size, body, more) => {
  await p.setViewportSize(size);
  await p.setContent(`<!DOCTYPE html><html lang="vi"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400..800&display=block"><style>${css}
    body{display:block;height:auto;margin:0;background:#fef4ec;color:#2b2320;overflow:hidden}.og{display:grid;grid-template-columns:540px 1fr;width:1200px;height:630px;align-items:center}.og .l{padding:0 0 0 64px;display:grid;gap:22px}.og .brand{width:auto;gap:14px}.og .brand svg{width:52px;height:52px}.og .brand b{font-size:24px}
    .og h1{font-size:64px;line-height:1.12;letter-spacing:-.05em;color:#1d2440}.og p{font-size:23px;line-height:1.5;text-wrap:pretty}.og .scene{height:630px;margin:0;padding-right:20px}.og .scene::before{inset:-40px -20px}.og .iso{width:100%;height:auto;max-height:none;margin:auto}</style>${body}</html>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, ...more });
  console.log(`${file.slice(SITE.length + 1)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
};
const card = (title, text, scene) => `<div class="og"><div class="l"><span class="brand">${LOGO}<b>Tự học trực quan</b></span><h1>${title}</h1><p>${text}</p></div><div class="scene">${scene}</div></div>`;
for (const id of pick.length ? pick : IDS) {
  const { INFO } = loadCourse(id);
  await shoot(`${SITE}/courses/${id}/cover.jpg`, { width: 1200, height: 630 }, card(INFO.title, INFO.sum, INFO.cover()), { type: 'jpeg', quality: 86 });
}
if (!pick.length) {
  const first = loadCourse(order()[0]).INFO;
  await shoot(`${SITE}/cover.jpg`, { width: 1200, height: 630 }, card('Tự học lập trình qua hình vẽ và mô phỏng', 'Các khoá học miễn phí bằng tiếng Việt, mỗi bài có một hình để bấm thử và code đã chạy thật.', first.cover()).replace('<h1>', '<h1 style="font-size:46px">'), { type: 'jpeg', quality: 86 });
  fs.writeFileSync(`${SITE}/icon.svg`, LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '') + '\n');
  await shoot(`${SITE}/icon.png`, { width: 180, height: 180 }, `<div style="width:180px;height:180px;display:grid;place-items:center">${LOGO.replace('<svg ', '<svg width="140" height="140" ')}</div>`);
}
await browser.close();
