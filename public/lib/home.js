// Trang chủ: khoá đang học dở đứng trên cùng, bên dưới là mọi khoá chia theo nhóm. Tiến độ đọc từ trình duyệt.
{
  const go = (c, hash = '') => page(`courses/${c.id}/`) + hash;
  // big là thẻ "Đang học dở": gọn hơn và nói đang ở chương nào
  const card = (c, big) => {
    const { chapters, sims, ex, learn } = c.size, did = didIn(c), last = read('vi-tri', c.id), at = big && read('dang', c.id);
    return `<section class="card course${big ? ' lead' : ''}"><div class="scene">${c.cover()}</div>
      <div class="about">${did === learn ? '<header><span class="kind m">Đã học xong</span></header>' : ''}<h3><a href="${go(c)}">${esc(c.title)}</a></h3>${big ? at ? `<p class="need">${icon('book')}<span>Đang ở chương ${esc(at)}</span></p>` : '' : `<p>${esc(c.sum)}</p>
      <ul class="facts"><li><b>${chapters}</b> chương</li><li><b>${sims}</b> mô phỏng</li><li><b>${ex}</b> bài tập</li></ul>
      ${c.need ? `<p class="need">${icon('target')}<span><b>Cần biết trước:</b> ${esc(c.need)}</span></p>` : ''}`}
      ${last || did ? `<div class="total" style="--n:${did / learn * 100}%"><div>Tiến độ<i></i><small>${did} / ${learn}</small></div></div>` : ''}
      <div class="bar"><a class="next" href="${go(c)}">${did === learn ? 'Xem lại' : last || did ? 'Học tiếp' : 'Bắt đầu học'}${icon('next')}</a>${ex ? `<a class="prev" href="${go(c, '#bai-tap')}">${icon('code')}Bài tập</a>` : ''}</div></div></section>`;
  };
  const didIn = c => Math.min(load('da-hoc', c.id).size, c.size.learn);
  // Cuối trang: cách cài web thành app. Đang ở trong app thì nói đã lưu được mấy khoá để học lúc mất mạng, theo lời báo của sw.js
  const get = document.createElement('section'), all = COURSES.length; get.className = 'group get';
  let ask, set, ids = [], end;   // lời mời cài của Chrome, đã cài xong, các khoá đã lưu, sw.js đã làm xong việc
  const kept = () => ids.length >= all ? `Cả ${all} khoá đã nằm trong máy, mất mạng bạn vẫn học được.` : end ? `Trong máy mới có ${ids.length} trên ${all} khoá. Khi có mạng, app sẽ lưu nốt.` : `Đang lưu các khoá vào máy để học được lúc mất mạng, xong ${ids.length} trên ${all}.`;
  const ways = `<ul><li>Trên <b>Chrome</b> hoặc <b>Edge</b>, bấm biểu tượng cài đặt ở cuối thanh địa chỉ.</li>
    <li>Trên <b>Safari</b> của máy Mac, mở menu <b lang="en">File</b> rồi chọn <b lang="en">Add to Dock</b>. Cách này cần macOS Sonoma trở lên.</li>
    <li>Trên <b>iPhone</b> và <b>iPad</b>, bấm nút chia sẻ rồi chọn <b lang="en">Add to Home Screen</b>.</li></ul>
    <p class="soft">App cài từ Safari có tiến độ riêng, không mang tiến độ đang có trong trình duyệt sang được.</p>`;
  const offer = () => get.innerHTML = APP ? `<p class="need">${icon(ids.length >= all ? 'ok' : 'down')}<span>${kept()}</span></p>`
    : `<h2>Cài web này thành app</h2><div class="card">${LOGO}<div class="about">${set ? `<p>Đã cài xong. Lần sau bạn tìm “${esc(SITE)}” trong máy rồi mở như mọi app khác.</p>` : `<p>App mở trong cửa sổ riêng, có biểu tượng riêng, và lúc mất mạng bạn vẫn học tiếp được.</p>
      ${ask ? `<div class="bar"><button type="button" class="next">${icon('down')}Cài app</button></div>` : ways}`}</div></div>`;
  get.onclick = async e => { if (!e.target.closest('button')) return; const p = ask; ask = null; await p.prompt(); offer(); };   // mỗi lời mời chỉ dùng được một lần
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; offer(); });
  addEventListener('appinstalled', () => { set = true; offer(); });
  navigator.serviceWorker?.addEventListener('message', e => { ({ ids, end } = e.data); if (APP) offer(); });
  offer();
  const draw = () => {
    const now = COURSES.filter(c => read('vi-tri', c.id) && didIn(c) < c.size.learn).sort((a, b) => (read('luc', b.id) || 0) - (read('luc', a.id) || 0))[0];
    const groups = [...new Set(COURSES.map(c => c.group))];   // theo thứ tự các khoá trong index.html
    q$('main').innerHTML = `<h1 class="sr">${esc(SITE)}</h1>
      ${now ? `<section class="group"><h2>Đang học dở</h2>${card(now, true)}</section>` : ''}
      ${groups.map(g => { const list = COURSES.filter(c => c.group === g); return `<section class="group"><h2>${esc(g)}<small>${list.length} khoá${list.length > 1 ? ', xếp theo thứ tự nên học' : ''}</small></h2><div class="shelf">${list.map(c => card(c)).join('')}</div></section>`; }).join('')}`;
    q$('main').append(get);
  };
  draw(); window.ready = 1;
  addEventListener('pageshow', e => e.persisted && draw());   // quay lại bằng nút Back thì tiến độ có thể đã đổi
  addEventListener('storage', e => e.key?.startsWith('web-') || draw());   // tab khác vừa ghi tiến độ mới
}
