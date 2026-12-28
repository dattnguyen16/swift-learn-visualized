// Thanh trên của mọi trang, nút sáng tối và nút sao chép. Nạp ngay sau course.js để thanh trên hiện trước khi bài học tải xong.
const HOME = document.body.classList.contains('home');
// mở bằng cách bấm đúp vào tệp thì phải ghi rõ index.html, còn trên máy chủ thì địa chỉ gọn hơn
const page = dir => dir + (location.protocol === 'file:' ? 'index.html' : '');
const q$ = s => document.querySelector(s);

document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#noi-dung">Tới nội dung</a>
<header class="top">${HOME ? '' : `<button type="button" id="menu" class="ib" aria-expanded="false" aria-controls="nav" aria-label="Mục lục">${icon('menu')}</button>`}
  <a class="brand" href="${page(HOME ? './' : '../../')}">${LOGO}<span><b>${esc(HOME ? SITE : INFO.title)}</b><small>${HOME ? MOTTO : SITE}</small></span>${HOME ? '' : '<span class="sr">, về danh sách khoá học</span>'}</a>
  ${HOME ? '' : `<nav class="tabs" aria-label="Khu vực"></nav>
  <div class="find" role="search">${icon('search')}<input id="find" type="search" placeholder="Tìm bài…" aria-label="Tìm bài" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ket-qua"><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd><p class="sr" role="status"></p><ul class="hits" id="ket-qua" role="listbox" aria-label="Kết quả tìm" hidden></ul></div>
  <button type="button" id="look" class="ib" aria-label="Tìm bài">${icon('search')}</button>`}
  <button type="button" id="theme" class="ib"></button>
</header>
<p class="sr" role="status" id="bao"></p>${HOME ? '' : '<nav id="nav" aria-label="Mục lục"></nav>'}<main id="noi-dung" tabindex="-1">${HOME ? '' : '<p>Đang mở bài học…</p>'}</main>`);
q$('.skip').onclick = e => { e.preventDefault(); q$('main').focus(); };

{
  const root = document.documentElement, night = matchMedia('(prefers-color-scheme:dark)');
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : night.matches;
  // Safari trước 17.5 chưa hiểu light-dark() nên mất hết màu: nạp thêm một bản của style.css, trong đó mỗi cặp chỉ còn một màu
  const old = !CSS.supports('color', 'light-dark(red,red)') && document.head.appendChild(document.createElement('style'));
  let css = '';
  const paint = () => { if (old) old.textContent = css.replace(/light-dark\(([^,()]+),([^,()]+)\)/g, (_, a, b) => dark() ? b : a); root.classList.toggle('dark', dark()); q$('meta[name=theme-color]')?.setAttribute('content', dark() ? '#1a1817' : '#fef4ec'); q$('#theme').innerHTML = icon(dark() ? 'sun' : 'moon'); q$('#theme').setAttribute('aria-label', dark() ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'); };
  if (read('giao-dien', 'web')) root.dataset.theme = read('giao-dien', 'web');
  q$('#theme').onclick = () => keep('giao-dien', root.dataset.theme = dark() ? 'light' : 'dark', 'web');
  night.addEventListener('change', paint);
  new MutationObserver(paint).observe(root, { attributeFilter: ['data-theme'] });   // trang chứa web này cũng có thể đổi data-theme
  paint();
  if (old) fetch(q$('link[href$="style.css"]').href).then(r => r.text()).then(t => { css = t; paint(); });
}
document.addEventListener('click', async e => {
  const b = e.target.closest('.copy');
  if (!b) return;
  try { await navigator.clipboard.writeText(fullCode(SNIPPETS[b.dataset.n])); b.textContent = 'Đã chép'; }
  catch { b.textContent = 'Không chép được'; }
  q$('#bao').textContent = `${b.textContent} đoạn code`;   // người dùng trình đọc màn hình không thấy chữ trên nút vừa đổi
  setTimeout(() => { b.textContent = 'Sao chép'; q$('#bao').textContent = ''; }, 1500);
});
