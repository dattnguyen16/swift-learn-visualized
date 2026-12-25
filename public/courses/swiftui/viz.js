// Mô phỏng riêng của khoá: xem một chuyển động thật sự chạy.
// spring(duration, bounce) của SwiftUI: lò xo tắt dần, t và d tính bằng giây
const springAt = (t, d, bounce) => { const w = 2 * Math.PI / d, z = 1 - bounce; if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const q = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(q * t) + z * w / q * Math.sin(q * t)); };
const CURVE = { none: () => 1, linear: t => Math.min(1, t / .8), smooth: t => springAt(t, .8, 0), snappy: t => springAt(t, .8, .15), bouncy: t => springAt(t, .8, .3) };
const HEART = 'M0 22C-34-2-28-30-10-30-3-30 0-24 0-20 0-24 3-30 10-30 28-30 34-2 0 22z';
const posterFlat = (w, c = '#cb7d2f') => `<rect x="${-w / 2}" y="${-w * .75}" width="${w}" height="${w * 1.5}" rx="${w * .08}" fill="${c}" stroke="${OL}" stroke-width="1.500"/><circle cy="${-w * .15}" r="${w * .16}" fill="#fff"/><path d="M${-w * .2} ${w * .3}h${w * .4}" stroke="#fff" stroke-width="${w * .05}" stroke-linecap="round"/>`;

/* modes: [{ name, n, f: đường cong, w: kiểu vào ra }], hoặc race: bốn viên bi chạy cùng lúc, heart: tim, toast: thông báo trượt vào */
VIZ.motion = (el, c) => {
  const box = lay(el, c, bar(pick('m', c.modes.map(m => m.name))) + NOTE), W = 420, H = 380;
  box.innerHTML = scene(`<rect class="bezel" x="${-W / 2 - 9}" y="${-H / 2 - 9}" width="${W + 18}" height="${H + 18}" rx="43"/><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="34" fill="#fff"/><g class="act"></g>`, '-300 -215 600 430');
  const act = $(box, '.act'); let on = 0, raf = 0;
  const draw = (m, t, done) => {
    if (c.race) return m.all.map((f, i) => { const x = -110 + 260 * (done ? 1 : CURVE[f](t)); return `<text x="-190" y="${-112 + i * 78}" font-size="17" fill="${OL}">${f}</text><path d="M-110 ${-90 + i * 78}h260" stroke="#dacec4" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${-90 + i * 78}" r="15" fill="${HUE[i]}" stroke="${OL}" stroke-width="1.500"/>`; }).join('');
    const p = done ? 1 : CURVE[m.f](t), a = on ? p : 1 - p, k = Math.max(0, a);
    if (c.heart) return `<g transform="scale(2.200)"><g transform="scale(${Math.max(0, 1 - k)})"><path d="${HEART}" fill="none" stroke="#8e837c" stroke-width="3"/></g><g transform="scale(${k})"><path d="${HEART}" fill="${C.red}"/></g></g>`;
    if (c.toast) return `<rect x="-60" y="110" width="120" height="44" rx="22" fill="#5b57c9"/><text y="138" text-anchor="middle" font-size="18" fill="#fff">Giữ ghế</text><g transform="translate(0 ${m.w === 'move' ? -260 + 130 * a : -130}) scale(${m.w === 'scale' ? k : 1})" opacity="${m.w === 'opacity' ? Math.min(1, k) : 1}"><rect x="-105" y="-26" width="210" height="52" rx="26" fill="#5fc46b"/><text y="6" text-anchor="middle" font-size="19" fill="#12310f">Đã giữ ghế A2</text></g><path d="M${-W / 2} ${-H / 2 - 9}h${W}" stroke="#26201d" stroke-width="0"/>`;
    return posterFlat(100 + 130 * a);
  };
  const play = i => {
    const m = c.modes[i]; press(el, 'm', i); $(el, '.note').innerHTML = inline(m.n) + (c.race ? '' : ' Bấm lại để xem chiều ngược lại.'); on = c.race ? 1 : 1 - on;
    cancelAnimationFrame(raf); const from = performance.now(), go = now => { const t = Math.max(0, now - from) / 1000, done = calm || m.f === 'none' || t > 2; act.innerHTML = draw(m, t, done); if (!done) raf = requestAnimationFrame(go); };
    go(from);
  };
  onLeave(() => cancelAnimationFrame(raf));
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => play(+b.dataset.m)); play(0);
};
