// Trang chủ: khoá đang học đứng trên cùng, các khoá khác xếp lưới bên dưới. Tiến độ đọc từ trình duyệt.
{
  const go = (c, hash = '') => page(`courses/${c.id}/`) + hash;
  const card = (c, big) => {
    const { chapters, sims, ex, learn } = c.size, did = Math.min(load('da-hoc', c.id).size, learn), last = read('vi-tri', c.id);
    const tone = !last ? ['c', 'Chưa bắt đầu'] : did === learn ? ['m', 'Đã học xong'] : ['k', 'Đang học'];
    return `<section class="card course ${big ? 'lead' : ''}"><div class="scene">${c.cover()}</div>
      <div class="about"><header><span class="kind ${tone[0]}">${tone[1]}</span></header><h2><a href="${go(c)}">${esc(c.title)}</a></h2><p>${esc(c.sum)}</p>
      <ul class="facts"><li><b>${chapters}</b> chương</li><li><b>${sims}</b> mô phỏng</li><li><b>${ex}</b> bài tập</li></ul>
      ${c.need ? `<p class="need">${icon('target')}<span><b>Cần biết trước:</b> ${esc(c.need)}</span></p>` : ''}
      <div class="total" style="--n:${did / learn * 100}%"><div>Tiến độ<i></i><small>${did} / ${learn}</small></div></div>
      <nav class="bar"><a class="next" href="${go(c)}">${did === learn ? 'Xem lại' : last ? 'Học tiếp' : 'Bắt đầu học'}${icon('next')}</a>${ex ? `<a class="prev" href="${go(c, '#bai-tap')}">${icon('code')}Bài tập</a>` : ''}</nav></div></section>`;
  };
  const draw = () => {
    const list = [...COURSES].sort((a, b) => (read('luc', b.id) || 0) - (read('luc', a.id) || 0)), [first, ...rest] = list, many = list.length > 1;
    q$('main').innerHTML = `<header class="hello"><h1>Học lập trình bằng hình bấm được</h1><p>Mỗi bước là một ý ngắn, một hình để thử và một ví dụ chạy được. Tiến độ lưu ngay trong trình duyệt này.</p></header>
      ${card(first, true)}${many ? `<h2 class="more">Các khoá khác</h2><div class="shelf">${rest.map(c => card(c)).join('')}</div>` : ''}`;
  };
  draw();
  addEventListener('pageshow', e => e.persisted && draw());   // quay lại bằng nút Back thì tiến độ có thể đã đổi
}
