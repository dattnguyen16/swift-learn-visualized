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
  let said = '', bad = false, undo = null;
  const draw = () => {
    const now = COURSES.filter(c => read('vi-tri', c.id) && didIn(c) < c.size.learn).sort((a, b) => (read('luc', b.id) || 0) - (read('luc', a.id) || 0))[0];
    const groups = [...new Set(COURSES.map(c => c.group))];   // theo thứ tự các khoá trong index.html
    q$('main').innerHTML = `<header class="hello"><h1>Học lập trình bằng hình bấm được</h1><p>Mỗi bước là một ý ngắn, một hình để thử và một ví dụ chạy được. Tiến độ lưu ngay trong trình duyệt này.</p></header>
      ${now ? `<section class="group"><h2>Đang học dở</h2>${card(now, true)}</section>` : ''}
      ${groups.map(g => { const list = COURSES.filter(c => c.group === g); return `<section class="group"><h2>${esc(g)}<small>${list.length} khoá</small></h2><div class="shelf">${list.map(c => card(c)).join('')}</div></section>`; }).join('')}
      <section class="card safe" id="sao-luu"><div><h2>Sao lưu tiến độ</h2><p>Tiến độ chỉ nằm trong trình duyệt này. Tải về một tệp để mở ở máy khác, hoặc phòng khi dữ liệu trình duyệt bị xoá. Khôi phục sẽ <b>gộp thêm</b>, không xoá bước nào bạn đã học ở đây.</p></div>
      <div class="bar"><button type="button" class="go" id="tai-ve" ${Backup.any() ? '' : 'disabled'}>Tải tệp sao lưu</button><button type="button" id="mo-tep">Khôi phục từ tệp</button><input type="file" id="tep" accept=".json,application/json" hidden>${undo ? '<button type="button" id="hoan-tac">Hoàn tác</button>' : ''}</div>
      <p class="said ${bad ? 'no' : ''}" role="status">${esc(said || (Backup.any() ? '' : 'Chưa có tiến độ nào để sao lưu.'))}</p></section>`;
    q$('#tai-ve').onclick = () => {
      const d = new Date(), a = document.createElement('a'), two = n => String(n).padStart(2, '0');
      a.href = URL.createObjectURL(new Blob([Backup.make()], { type: 'application/json' }));
      a.download = `tien-do-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      say(`Đã tạo tệp ${a.download}. Tìm trong mục Tải về của máy.`);
    };
    q$('#mo-tep').onclick = () => q$('#tep').click();
    q$('#tep').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        if (f.size > 1e6) throw new Error('Tệp quá lớn, không phải tệp sao lưu tiến độ.');
        const r = Backup.restore(await f.text()); undo = r.undo;
        said = r.added ? `Đã khôi phục, thêm ${r.added} mục đã học và bài tập đã làm.` : 'Tệp hợp lệ, nhưng ở đây đã có đủ các mục đó.'; bad = false;
      } catch (x) { said = x.message; bad = true; undo = null; }
      draw(); q$('#mo-tep').focus();
    };
    if (undo) q$('#hoan-tac').onclick = () => { undo(); undo = null; said = 'Đã trả lại tiến độ như trước khi khôi phục.'; bad = false; draw(); q$('#mo-tep').focus(); };
  };
  const say = t => { said = t; bad = false; const p = q$('.said'); p.classList.remove('no'); p.textContent = t; };
  draw();
  if (location.hash === '#sao-luu') q$('#sao-luu').scrollIntoView();
  addEventListener('pageshow', e => e.persisted && draw());   // quay lại bằng nút Back thì tiến độ có thể đã đổi
  addEventListener('storage', e => { if (e.key?.startsWith('web-')) return; undo = null; draw(); });   // tab khác vừa ghi tiến độ thì hoàn tác sẽ xoá mất phần mới đó
}
