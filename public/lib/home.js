// Trang chủ: khoá đang học dở đứng trên cùng, bên dưới là mọi khoá chia theo nhóm. Tiến độ đọc từ trình duyệt.
{
  const go = (c, hash = '') => page(`courses/${c.id}/`) + hash;
  const card = (c, big) => {
    const { chapters, sims, ex, learn } = c.size, did = didIn(c), last = read('vi-tri', c.id);
    const tone = !last && !did ? ['c', 'Chưa bắt đầu'] : did === learn ? ['m', 'Đã học xong'] : ['k', 'Đang học'];
    return `<section class="card course ${big ? 'lead' : ''}"><div class="scene">${c.cover()}</div>
      <div class="about"><header><span class="kind ${tone[0]}">${tone[1]}</span></header><h3><a href="${go(c)}">${esc(c.title)}</a></h3><p>${esc(c.sum)}</p>
      <ul class="facts"><li><b>${chapters}</b> chương</li><li><b>${sims}</b> mô phỏng</li><li><b>${ex}</b> bài tập</li></ul>
      ${c.need ? `<p class="need">${icon('target')}<span><b>Cần biết trước:</b> ${esc(c.need)}</span></p>` : ''}
      <div class="total" style="--n:${did / learn * 100}%"><div>Tiến độ<i></i><small>${did} / ${learn}</small></div></div>
      <nav class="bar"><a class="next" href="${go(c)}">${did === learn ? 'Xem lại' : tone[0] === 'k' ? 'Học tiếp' : 'Bắt đầu học'}${icon('next')}</a>${ex ? `<a class="prev" href="${go(c, '#bai-tap')}">${icon('code')}Bài tập</a>` : ''}</nav></div></section>`;
  };
  const didIn = c => Math.min(load('da-hoc', c.id).size, c.size.learn);
  const draw = () => {
    const now = COURSES.filter(c => read('vi-tri', c.id) && didIn(c) < c.size.learn).sort((a, b) => (read('luc', b.id) || 0) - (read('luc', a.id) || 0))[0];
    const groups = [...new Set(COURSES.map(c => c.group))];   // theo thứ tự các khoá trong index.html
    q$('main').innerHTML = `<header class="hello"><h1>Học lập trình bằng hình bấm được</h1><p>Mỗi bước là một ý ngắn, một hình để thử và một ví dụ chạy được. Tiến độ lưu ngay trong trình duyệt này.</p></header>
      ${now ? `<section class="group"><h2>Đang học dở</h2>${card(now, true)}</section>` : ''}
      ${groups.map(g => { const list = COURSES.filter(c => c.group === g); return `<section class="group"><h2>${esc(g)}<small>${list.length} khoá</small></h2><div class="shelf">${list.map(c => card(c)).join('')}</div></section>`; }).join('')}`;
  };
  draw();
  addEventListener('pageshow', e => e.persisted && draw());   // quay lại bằng nút Back thì tiến độ có thể đã đổi
  addEventListener('storage', e => e.key?.startsWith('web-') || draw());   // tab khác vừa ghi tiến độ mới
}
