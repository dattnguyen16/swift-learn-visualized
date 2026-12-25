// Nạp một khoá học vào Node, theo đúng thứ tự các thẻ <script> trong index.html của khoá đó.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export const SITE = path.resolve(import.meta.dirname, '../public');
export const IDS = fs.readdirSync(`${SITE}/courses`).filter(d => fs.existsSync(`${SITE}/courses/${d}/index.html`)).sort();

export function loadCourse(id) {
  const dir = `${SITE}/courses/${id}`;
  if (!IDS.includes(id)) throw new Error(`Không có khoá "${id}". Đang có: ${IDS.join(', ')}`);
  // chỉ những tệp cần trình duyệt thật mới bị bỏ qua
  const files = [...fs.readFileSync(`${dir}/index.html`, 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/lib\/(shell|app)\.js$/.test(f));
  const box = vm.createContext({ console, innerWidth: 1440, innerHeight: 900, matchMedia: () => ({ matches: false }) });
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), box, { filename: path.join(dir, f) });
  const out = vm.runInContext('({ INFO, COURSE, SNIPPETS, EX, SCENES, VIZ, LANGS, STUBS, ICON, fullCode, stubsFor, renderBody, renderCode, md })', box);
  out.chapters = out.COURSE.flatMap(p => p.chapters);
  // mỗi đoạn code biết nó nằm ở đâu, và mô phỏng nói nó in ra gì
  const name = (n, at, said) => { if (n?.code) { n.at = at; if (said) n.said = said; } };
  out.chapters.forEach((c, i) => {
    c.no = i; c.ex = out.EX[c.id] || [];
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
