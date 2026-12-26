// Mô phỏng riêng của khoá SwiftData.

/* Context và kho: thêm, sửa, xoá ở context, chỉ tới đĩa khi save. ops: những nút được hiện */
VIZ.desk = (el, c) => {
  const NAMES = ['Doraemon', 'Conan', 'Tý Quậy', 'Shin'], OPS = {
    add: ['insert', 'context.insert(comic)'], edit: ['Sửa giá', 'comic.price += 1'], del: ['delete', 'context.delete(comic)'],
    save: ['save()', 'try context.save()'], undo: ['rollback()', 'context.rollback()'], quit: ['Tắt app đột ngột', 'mở lại app']
  };
  const paint = live(lay(el, c, bar(Object.keys(OPS).filter(k => c.ops.includes(k)).map(k => `<button type="button" data-o="${k}" class="${k === 'save' ? 'go' : ''}">${OPS[k][0]}</button>`).join('')) + NOTE), VB);
  let desk, disk, next;
  const same = () => JSON.stringify(desk) === JSON.stringify(disk), copy = x => x.map(y => ({ ...y }));
  const spots = [[-44, -30], [44, -30], [-44, 34], [44, 34]];
  const shelf = (xs, was) => spots.map(([x, y], i) => { const b = xs.find(z => z.i === i), o = was?.find(z => z.i === i); return b ? at(x, y, 0, key(`${b.t} ${b.p}`, was && (!o || o.p !== b.p) ? C.coral : was ? C.sage : C.amber, 82, 40)) : slot(x, y, 82, 40); }).join('');
  const draw = (op, why) => {
    const dirty = !same();
    paint(rod([-148, -8], [148, 8], dirty ? { c: C.stone } : { run: 2.2 }) + pads(pad(-150, -8, 186, 150, 'ModelContext', shelf(desk, disk), { hot: dirty }), pad(150, 8, 186, 150, 'Trên đĩa', shelf(disk), { R: 1 })) + tag(-148, -150, `hasChanges: ${dirty}`, { c: dirty ? 'amber' : 'fin' }));
    $(el, '.note').innerHTML = `${op ? `<code>${esc(OPS[op][1])}</code> ` : ''}${inline(why)}`;
    const off = { add: desk.length > 3, edit: !desk.length, del: !desk.length, save: !dirty, undo: !dirty };
    el.querySelectorAll('[data-o]').forEach(b => b.disabled = !!off[b.dataset.o]);
  };
  const act = {
    add: () => { const i = [0, 1, 2, 3].find(k => !desk.some(b => b.i === k)); desk.push({ i, t: NAMES[i], p: 3 + i }); return `«${NAMES[i]}» mới chỉ nằm trong context, trên đĩa chưa có gì.`; },
    edit: () => { const b = desk[next++ % desk.length]; b.p++; return `Bạn chỉ gán giá mới, còn context tự ghi nhận là «${b.t}» đã đổi.`; },
    del: () => { const b = desk.pop(); return `«${b.t}» biến mất khỏi context${disk.some(x => x.i === b.i) ? ', nhưng trên đĩa vẫn còn cho tới khi bạn «save()».' : '. Cuốn này chưa từng được ghi xuống đĩa.'}`; },
    save: () => { disk = copy(desk).sort((x, y) => x.i - y.i); desk = copy(disk); return 'Mọi thay đổi được ghi xuống đĩa trong một lần.'; },
    undo: () => { desk = copy(disk); return 'Mọi thay đổi chưa lưu bị bỏ hết, context trở lại giống như trên đĩa.'; },
    quit: () => { const lost = !same(); desk = copy(disk); return lost ? 'Những gì chưa lưu đã mất. App đọc lại đúng những gì có trên đĩa.' : 'Không mất gì, vì trước đó bạn đã lưu hết rồi.'; }
  };
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = b.dataset.o; draw(o, act[o]()); });
  disk = [{ i: 0, t: NAMES[0], p: 3 }]; desk = copy(disk); next = 0;
  draw('', c.start || 'Hai bên đang giống nhau. Bấm thử một nút.');
};

/* Màn hình khớp với dữ liệu. mode: 'live' là thêm, sửa, xoá; 'search' là gõ để tìm */
VIZ.shelf = (el, c) => {
  const live_ = c.mode === 'live', plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ctl = live_ ? [['add', 'Nhập một cuốn'], ['up', 'Tăng giá'], ['del', 'Xoá một cuốn'], ['bg', 'Context khác lưu']].map(([k, t]) => `<button type="button" data-o="${k}">${t}</button>`).join('')
    : `<input type="text" data-q aria-label="Tìm truyện" placeholder="Gõ: conan, tham" autocomplete="off" style="width:190px;font-size:16px"><button type="button" data-o="cheap" aria-pressed="false">Rẻ trước</button>`;
  const paint = live(lay(el, c, bar(ctl) + NOTE), VB);
  let all = live_ ? [['Conan', 5], ['Doraemon', 3]] : [['Conan', 5], ['Doraemon', 3], ['Thám tử K', 4], ['Tý Quậy', 2]], shown = [], cheap = false, q = '', n = 0;
  const NEW = ['Shin', 'Tý Quậy', 'Naruto', 'Asari'];
  const draw = why => {
    const now = all.filter(x => plain(x[0]).includes(plain(q))).sort((a, b) => cheap ? a[1] - b[1] : a[0].localeCompare(b[0], 'vi'));
    const line = x => `${x[0]} ${x[1]}`, old = shown.map(line);
    paint(rod([-148, -8], [148, 8], { run: 2.2 }) + pads(
      pad(-150, -8, 186, 150, live_ ? 'ModelContext' : 'Trong kho', grid(Array.from({ length: Math.max(4, all.length) }, (_, i) => all[i] ? [line(all[i]), now.includes(all[i]) ? C.amber : C.cream] : ['']), 2, 82, 36)),
      pad(150, 4, 160, 200, '@Query', now.length ? now.slice(0, 5).map((x, i) => at(0, -76 + i * 38, 0, key(line(x), old.includes(line(x)) ? C.sage : C.coral, 134, 32))).join('') : none('trống'), { R: 1 })));
    shown = now; $(el, '.note').innerHTML = inline(why);
    if (live_) for (const k of ['add', 'bg']) $(el, `[data-o="${k}"]`).disabled = all.length > 4;
    if (live_) for (const k of ['up', 'del']) $(el, `[data-o="${k}"]`).disabled = !all.length;
  };
  const fresh = () => { while (all.some(x => x[0] === NEW[n % 4])) n++; return NEW[n++ % 4]; };
  const act = {
    add: () => { const t = fresh(); all.push([t, 3]); draw(`«context.insert(…)»: màn hình có thêm “${t}” ngay, dù chưa lưu.`); },
    up: () => { all[0] = [all[0][0], all[0][1] + 1]; draw(`Gán «price» của “${all[0][0]}”. Dòng đó vẽ lại.`); },
    del: () => { const [t] = all.pop(); draw(`«context.delete(…)»: “${t}” biến khỏi danh sách.`); },
    bg: () => { const t = fresh(); all.push([t, 4]); draw(`Một context khác nhập “${t}” rồi «save()». «@Query» cũng nhận ra.`); },
    cheap: () => { cheap = !cheap; const b = $(el, '[data-o="cheap"]'); b.setAttribute('aria-pressed', cheap); b.classList.toggle('on', cheap); draw(cheap ? 'View con được tạo lại với «sort: \\.price».' : 'View con được tạo lại với «sort: \\.title».'); }
  };
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => act[b.dataset.o]());
  const input = $(el, '[data-q]');
  if (input) input.oninput = () => { q = input.value.trim(); draw(q ? `«ComicList(search: "${q.replace(/[<>&"«»*]/g, '')}")»: query mới, còn ${all.filter(x => plain(x[0]).includes(plain(q))).length} cuốn.` : 'Ô tìm kiếm trống thì hiện tất cả.'); };
  shown = all; draw(live_ ? 'Màn hình đang có hai cuốn. Bấm một nút và nhìn bên phải.' : 'Gõ vào ô tìm kiếm, có dấu hay không đều được.');
};
