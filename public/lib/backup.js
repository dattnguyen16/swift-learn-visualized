// Sao lưu và khôi phục tiến độ bằng một tệp, không qua máy chủ. Chỉ trang chủ nạp tệp này.
const Backup = (() => {
  const MARK = 'tu-hoc-truc-quan', KEYS = ['da-hoc', 'bai-tap', 'vi-tri', 'phien-ban', 'luc'];
  const STEP = /^#[a-z0-9-]+-\d+$/, EXER = /^[a-z0-9-]+\/\d+$/;
  const count = v => load('da-hoc', v).size + load('bai-tap', v).size;
  const any = () => COURSES.some(c => count(c.id) || read('vi-tri', c.id));
  const snap = () => Object.fromEntries(COURSES.map(c => [c.id, Object.fromEntries(KEYS.map(k => [k, read(k, c.id)]))]));

  const make = () => JSON.stringify({ loai: MARK, ban: 1, ngay: new Date().toISOString(), khoa: Object.fromEntries(Object.entries(snap()).filter(([id]) => count(id) || read('vi-tri', id))) }, null, 1);

  // Tệp do người dùng đưa vào nên chỉ nhận đúng những gì khung tự ghi ra, còn lại bỏ qua
  const list = (v, re) => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.length < 80 && re.test(x)) : [];
  function parse(text) {
    let o; try { o = JSON.parse(text); } catch {}
    if (o?.loai !== MARK || !o.khoa || typeof o.khoa !== 'object') throw new Error('Đây không phải tệp sao lưu tiến độ của web này.');
    if (o.ban !== 1) throw new Error('Tệp này do bản web mới hơn tạo ra. Tải lại trang rồi thử lại.');
    return COURSES.filter(c => Object.hasOwn(o.khoa, c.id) && o.khoa[c.id]).map(c => {
      const k = o.khoa[c.id], all = (c.moved || []).length, ver = Number.isInteger(k['phien-ban']) && k['phien-ban'] >= 0 ? k['phien-ban'] : all;
      return { c, seen: moveSteps(list(k['da-hoc'], STEP), c.moved, ver), solved: list(k['bai-tap'], EXER), last: list([k['vi-tri']], STEP)[0] || null, at: Number.isFinite(k.luc) && k.luc > 0 ? Math.min(k.luc, Date.now()) : 0 };
    });
  }

  const put = all => { for (const id in all) for (const k of KEYS) all[id][k] == null ? drop(k, id) : keep(k, all[id][k], id); };
  // Gộp chứ không thay: bước đã học ở một trong hai nơi thì vẫn là đã học
  function restore(text) {
    const old = snap(); let added = 0, wrote = true; const got = parse(text);
    if (!got.some(g => g.seen.length || g.solved.length || g.last)) throw new Error('Tệp này không có tiến độ của khoá nào đang có trên web.');
    for (const { c, seen, solved, last, at } of got) {
      const id = c.id, all = (c.moved || []).length, before = count(id), mine = read('luc', id) || 0;
      const a = new Set([...moveSteps([...load('da-hoc', id)], c.moved, read('phien-ban', id) ?? all), ...seen]), b = new Set([...load('bai-tap', id), ...solved]);
      keep('da-hoc', [...a], id); keep('bai-tap', [...b], id); keep('phien-ban', all, id);
      if (last && (at > mine || !read('vi-tri', id))) { keep('vi-tri', last, id); keep('luc', at || Date.now(), id); }
      wrote &&= load('da-hoc', id).size === a.size && load('bai-tap', id).size === b.size;
      added += count(id) - before;
    }
    if (!wrote) { put(old); throw new Error('Trình duyệt không cho lưu. Thử ngoài cửa sổ ẩn danh.'); }
    return { added, undo: () => put(old) };
  }
  return { any, make, restore };
})();
