// Mô phỏng riêng của khoá Swift.

/* Chuyển qua lại giữa vài trường hợp, mỗi trường hợp một cảnh. tabs: [{name, s: trạng thái cho cảnh, o: 'in ra', n: 'giải thích'}] */
VIZ.tabs = (el, c) => {
  const lines = Math.max(0, ...c.tabs.map(t => t.o ? t.o.split('\n').length : 0));
  const paint = live(lay(el, c, bar(pick('m', c.tabs.map(t => t.name))) + NOTE + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả"></div>` : '')), SCENES[c.key].vb);
  let was;
  const show = i => {
    const t = c.tabs[i]; press(el, 'm', i); paint(...SCENES[c.key](t.s, k => !!was && was[k] !== t.s[k], i)); was = t.s;
    $(el, '.note').innerHTML = inline(t.n); if (lines) $(el, '.console').textContent = t.o || '(không in gì)';
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m));
  show(0);
};
