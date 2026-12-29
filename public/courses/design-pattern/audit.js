// Phiếu soát của khoá, hiện ở bước 6 của chương Tra cứu. Nằm riêng một tệp vì chỉ bước đó dùng.
// Con số và vị trí từng bước thì đếm từ chính khoá lúc mở trang, nên không lệch với bài. Phần chấm tay là HAND, DONE và những dòng ghi ở bước 33.6,
// soát lần cuối tháng 12/2026. Sửa bài thì soát lại. Các đoạn cho iPhone đã được dựng thử trên macOS bằng workflow mac.yml, ở cả hai kiểu dự án.
const AUDIT = (() => {
  const HAND = {
    lib: 'Đã dựng được với SDK của iPhone trên macOS, chưa mở lên xem',
    '27.6': 'Mới đọc đối chiếu với tài liệu của thư viện'
  };
  const DONE = ['28.5'];   // bộ kiểm bỏ qua, nhưng đã dựng thử bằng tay với swift build
  const list = () => COURSE.flatMap(p => p.chapters), every = () => list().flatMap((c, no) => c.steps.map((s, i) => ({ s, c, no, i: i + 1 })));
  const link = (c, no, i) => `<a class="nb" href="#${c.id}-${i}" aria-label="bước ${no}.${i}">${no}.${i}</a>`;
  // dấu phẩy đi liền với liên kết đứng trước nó khi xuống dòng
  const links = a => a.map((x, i) => i < a.length - 1 ? `<span class="nb">${x},</span>` : x).join(' ');
  const starts = (s, mark) => s.d.some(x => typeof x === 'string' && x.split(/\n\s*\n/).some(b => b.trim().startsWith(mark)));
  const where = (c, no, f) => c.steps.flatMap((s, i) => f(s) ? [link(c, no, i + 1)] : []);
  const goals = () => { const all = list().flatMap(c => (c.goals || []).map((_, i) => c.quiz.some(q => q.g === i) || exOf(c.id).some(e => e.g === i))); return [all.filter(Boolean).length, all.length]; };

  // đoạn nào cần UIKit, SwiftUI, Keychain hoặc thư viện ngoài thì chỉ sống trong app, nên bộ kiểm dựng thử được chứ không xem được nó chạy
  const apart = () => every().flatMap(({ s, c, no, i }) => s.d.filter(x => x?.lib || x?.skip).map(x => ({ x, c, no, i }))).filter(({ no, i }) => !DONE.includes(`${no}.${i}`));
  const rest = () => grid('Bước|Đoạn code|Đã kiểm tới đâu', apart().map(({ x, c, no, i }) => [link(c, no, i), x.title, HAND[`${no}.${i}`] || (x.lib ? HAND.lib : `Chưa chạy, vì ${x.skip}`)]), 'Những đoạn code chưa chạy trong app thật, và đã kiểm chúng tới đâu');

  const deep = () => list().map((c, no) => [c, no]).filter(([c]) => INFO.deep.includes(COURSE.findIndex(p => p.chapters.includes(c))));
  const skip = () => grid('Chương|Khi nào không cần|Nhìn từ app', deep().map(([c, no]) => [`${no}. ${c.name}`, links(where(c, no, s => starts(s, '# '))), links(where(c, no, s => starts(s, '@ ')))]), 'Bước nói khi nào không cần và bước nói app thấy gì khi hỏng, của từng chương');

  return { every, goals, apart, deep, folds: () => [[`${apart().length} đoạn code chưa chạy trong app thật`, rest], [`Khi nào không cần, của ${deep().length} chương`, skip]].map(([n, f]) => `<details class="fold"><summary>${n}</summary>${f()}</details>`).join('') };
})();
