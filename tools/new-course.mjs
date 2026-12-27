// Tạo khoá mới từ khoá mẫu và thêm nó vào trang chủ.
//   node tools/new-course.mjs <mã khoá> "<Tên khoá>" "<Nhóm>"        ví dụ: node tools/new-course.mjs git "Git" "Công cụ"
import fs from 'node:fs';
import path from 'node:path';

const [id, title, group] = process.argv.slice(2), root = path.resolve(import.meta.dirname, '..'), to = `${root}/public/courses/${id}`, home = `${root}/public/index.html`;
const stop = why => { console.error(why); process.exit(1); };
if (!title || !group) stop('Cách dùng: node tools/new-course.mjs <mã khoá> "<Tên khoá>" "<Nhóm>"');
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) stop('Mã khoá chỉ gồm chữ thường không dấu, số và gạch nối, ví dụ swift-concurrency');
if (/['"<>&`\\$]/.test(title + group)) stop('Tên khoá và nhóm không được có các ký tự \' " < > & ` \\ $');
if (fs.existsSync(to)) stop(`Đã có khoá ${id}`);

fs.cpSync(`${root}/templates/course`, to, { recursive: true });
for (const f of fs.readdirSync(to)) fs.writeFileSync(`${to}/${f}`, fs.readFileSync(`${to}/${f}`, 'utf8').replaceAll('__ID__', id).replaceAll('__TITLE__', title).replaceAll('__GROUP__', group));
const html = fs.readFileSync(home, 'utf8'), end = '<script src="lib/shell.js"></script>';
if (!html.includes(end)) stop('Không tìm thấy chỗ thêm khoá trong public/index.html');
fs.writeFileSync(home, html.replace(end, `<script src="courses/${id}/course.js"></script>\n${end}`));
console.log(`Đã tạo public/courses/${id}. Thay nội dung mẫu, rồi chạy: node tools/covers.mjs ${id} && node tools/check.mjs ${id} --fix`);
