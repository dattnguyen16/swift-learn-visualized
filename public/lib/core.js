// Lõi dùng chung: khai báo khoá học, định dạng chữ, đoạn code. Mọi trang đều nạp tệp này đầu tiên.
const SITE = 'Học lập trình bằng hình', MOTTO = 'Nhìn cho hiểu, làm cho nhớ';
const COURSES = [];     // trang chủ có mọi khoá, trang khoá học chỉ có một
let INFO = {};          // khoá đang mở, xem course.js của từng khoá
const course = o => { COURSES.push(o); INFO = o; };
const COURSE = [];      // mỗi phần học: {name, chapters: []}
const part = (name, ...chapters) => COURSE.push({ name, chapters });
const SNIPPETS = [];    // mọi đoạn code trong bài, để tools/check-code.mjs chạy thử
const EX = {};          // bài tập theo mã chương
// mức có thể viết kèm số thứ tự mục tiêu của chương mà bài này kiểm, ví dụ [MID, 1]
const ex = (t, lv, d, hint, why, start, sol) => ({ t, lv: [lv].flat()[0], g: [lv].flat()[1], d, hint, why, start, sol });
const EASY = 'Khởi động', MID = 'Vừa', HARD = 'Khó';
// bài tập của một chương, xếp từ dễ tới khó. i là vị trí gốc trong exercises.js: dấu "đã làm xong" lưu theo số này nên thêm bài mới thì thêm vào cuối
const exOf = id => (EX[id] || []).map((e, i) => ({ ...e, i })).sort((a, b) => [EASY, MID, HARD].indexOf(a.lv) - [EASY, MID, HARD].indexOf(b.lv));

/* Nguồn của từng bước. Khoá khai báo một lần trong sources.js: sources({ mã: ['https://…', 'Tên nguồn'] }), mỗi bước ghi src: ['mã', …].
   Hai mã có sẵn: 'tinh' là phép tính trong bài, 'chay' là đoạn code trong bài đã chạy thật */
const SRC = { tinh: ['', 'phép tính ngay trong bài'], chay: ['', 'kết quả chạy code trong bài'] };
const sources = o => Object.assign(SRC, o);
// tên không có dấu tiếng Việt là tên tiếng Anh, ghi lang để trình đọc màn hình đọc đúng giọng (WCAG 3.1.2)
const srcOf = k => { const [u, s] = SRC[k] || ['', k]; return u ? `<a href="${u}"${/[À-ỹĐđ]/.test(s) ? '' : ' lang="en"'}>${esc(s)}</a>` : esc(s); };
const srcLine = list => list?.length ? `<p class="src">Nguồn: ${list.map(srcOf).join('; ')}</p>` : '';
// thời gian học một chương, ước chừng: đọc 170 chữ một phút, thêm chỗ cho mô phỏng và câu ôn
const minutes = c => { const n = c.steps.reduce((a, s) => a + s.d.reduce((b, d) => b + (typeof d === 'string' ? d.split(/\s+/).length : d.code ? d.code.split(/\s+/).length * .7 : 0), 0) / 170 + ('v' in s ? 1 : .3), 0) + c.quiz.length * .8; return Math.max(5, Math.round(n / 5) * 5); };
// ${calc('2e6 * 20 / 86400', '463')} in ra "463", còn tools/check.mjs tính lại xem con số viết trong bài có khớp không
const CALCS = [];
const calc = (expr, shown) => { CALCS.push({ expr, shown }); return shown; };

/* Lưu trong trình duyệt. Mỗi khoá có tiền tố riêng, giao diện sáng tối thì dùng chung cho cả web */
const read = (k, id = INFO.id) => { try { return JSON.parse(localStorage.getItem(`${id}-${k}`)); } catch {} };
const keep = (k, v, id = INFO.id) => { try { localStorage.setItem(`${id}-${k}`, JSON.stringify(v ?? null)); } catch {} };
const load = (k, id) => new Set([read(k, id)].flat().filter(x => typeof x === 'string'));
// tách hay gộp bước thì chuyển dấu đã học sang bước mới. moved: mỗi lần đổi là một mục {mã chương: [bước cũ 1 → [các bước mới], bước cũ 2 → …]}, ver là số lần đổi mà dấu cũ đã qua
const moveSteps = (seen, moved = [], ver) => moved.slice(ver).reduce((s, m) => s.flatMap(h => { const [, id, k] = h.match(/^#(.+)-(\d+)$/) || []; return m[id] ? (m[id][k - 1] || []).map(n => `#${id}-${n}`) : h; }), seen);

/* Biểu tượng nét mảnh dùng trên khung trang */
const ICON = {
  book: 'M12 6.500C9.500 4.800 6.500 4.500 3.500 5v13c3-.5 6-.2 8.500 1.500 2.500-1.700 5.500-2 8.500-1.500V5c-3-.5-6-.2-8.500 1.500zM12 6.500V19', code: 'M9 4.500C6.500 4.500 6.500 6 6.500 8s0 4-2.500 4c2.500 0 2.500 2 2.500 4s0 3.500 2.500 3.500M15 4.500c2.500 0 2.500 1.500 2.500 3.500s0 4 2.500 4c-2.500 0-2.500 2-2.500 4s0 3.500-2.500 3.500',
  stack: 'M12 3.500L3 8.200l9 4.700 9-4.700zM3 12.500l9 4.700 9-4.700M3 16.500l9 4.700 9-4.700', search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20.500 20.500', menu: 'M4 7h16M4 12h16M4 17h16',
  moon: 'M20 14.200A8.300 8.300 0 0 1 9.800 4a8.300 8.300 0 1 0 10.200 10.200z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  next: 'M9 5.500l6.500 6.500L9 18.500', back: 'M15 5.500L8.500 12l6.500 6.500', home: 'M4 11.500L12 4.500l8 7M6 10v9.500h12V10M10 19.500v-5h4v5', tree: 'M12 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM5.500 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18.500 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 8.500V12M5.500 15.500V12h13v3.500',
  shield: 'M12 3.500l7.500 2.800v5.200c0 4.700-3 7.800-7.500 9.500-4.500-1.700-7.500-4.800-7.500-9.500V6.300z', flow: 'M4 8.500c3-4 5 4 8 0s5 4 8 0M4 15.500c3-4 5 4 8 0s5 4 8 0', target: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11.900v.2',
  bulb: 'M9.500 18.500h5M10.500 21h3M8.500 15.500c0-2-2.500-3-2.500-6.500a6 6 0 0 1 12 0c0 3.500-2.500 4.500-2.500 6.500z', grid: 'M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z',
  tool: 'M19.800 8a4.800 4.800 0 0 1-6.300 4.400l-6.300 6.500a2 2 0 0 1-2.900-2.800l6.500-6.300A4.800 4.800 0 0 1 16.500 4l-2.700 2.900.4 2.600 2.700.4z', doc: 'M6.500 3.500h11v17h-11zM9.500 8h5M9.500 12h5M9.500 16h5', ask: 'M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18v.2', pen: 'M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM14 6.500l3.500 3.500', bowl: 'M3.500 11h17c0 4-2.500 7-6 8h-5c-3.500-1-6-4-6-8zM9 7.500c-1-1.300 1-2.200 0-3.500M13.500 7.500c-1-1.300 1-2.200 0-3.500', warn: 'M12 4L2.800 19.500h18.400zM12 10v4.500M12 17v.2',
  phone: 'M7.500 2.800h9a1.200 1.200 0 0 1 1.200 1.200v16a1.200 1.200 0 0 1-1.200 1.200h-9a1.200 1.200 0 0 1-1.200-1.200V4a1.200 1.200 0 0 1 1.200-1.200zM10.500 18.300h3',
  down: 'M12 4v10.500M7.500 10.500L12 15l4.500-4.500M5 19.500h14', ok: 'M5 12.500l4.500 4.500L19 7.500', no: 'M6.500 6.500l11 11M17.500 6.500l-11 11'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const tokens = {};
function highlight(code, lang = INFO.lang) {
  const re = tokens[lang] ||= tokenOf(LANGS[lang]);
  let out = '', last = 0;
  for (const m of code.matchAll(re)) {
    const i = m.slice(1).findIndex(x => x !== undefined);
    out += esc(code.slice(last, m.index)) + m[0].split('\n').map(x => `<i class="${CLS[i]}">${esc(x)}</i>`).join('\n');
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
// tên dài thì ngắt ở dấu gạch dưới hoặc trước chữ hoa, không ngắt giữa một từ
const cut = s => s.replace(/(\w_)(?=\w)/g, '$1<wbr>').replace(/\w{18,}/g, w => w.replace(/[a-z](?=[A-Z])/g, '$&<wbr>'));
// mỗi dòng là một khối: dòng dài thì xuống dòng và thụt vào, không bao giờ bị cắt. n là đoạn code, hoặc một chuỗi viết bằng ngôn ngữ chính của khoá
const codeLines = n => {
  const { code, lang, log } = typeof n === 'string' ? { code: n } : n, raw = code.split('\n');
  return (log ? esc(code) : highlight(code, lang)).split('\n').map((l, i) => `<span class="ln" style="--i:${raw[i].search(/\S|$/)}">${cut(l).replace(/^ +/, '<span class="in">$&</span>') || ' '}</span>`).join('');
};

/* Phần minh hoạ: các kiểu và hàm phụ khai báo một lần trong prelude.js của khoá, mỗi khối cách nhau một dòng trống.
   Mỗi đoạn code chỉ kéo theo những khối mà nó thật sự dùng tới */
const STUBS = {};
const prelude = (lang, text) => STUBS[lang] = text.trim().split(/\n\n+/).map(code => ({ code, names: [...code.matchAll(LANGS[lang].decl || DECL)].map(m => m[1]) }));
const bare = (s, lang) => s.replace(new RegExp(`${LANGS[lang].rem || '//'}.*|"(?:\\\\.|[^"\\\\\\n])*"`, 'g'), m => m[0] === '"' ? (m.match(/\\\(.*?\)/g) || []).join(' ') : '');   // bỏ chú thích và chuỗi, giữ phần \(…) chèn trong chuỗi
const uses = (text, name) => new RegExp(`\\b${name}\\b`).test(text);
function stubsFor(code, lang) {
  const all = STUBS[lang] || [], own = new Set([...code.matchAll(OWN)].map(m => m[1])), need = new Set();
  let text = bare(code, lang);
  for (let n = -1; n < need.size;) {
    n = need.size;
    for (const s of all) if (!need.has(s) && s.names.some(x => !own.has(x) && uses(text, x))) { need.add(s); text += bare(s.code, lang); }
  }
  return all.filter(s => need.has(s));
}
// thứ mà nút "Sao chép" đưa ra: dán vào một tệp trống là chạy được
function fullCode(n) {
  if (n.solo || n.raw) return n.code;
  const L = LANGS[n.lang], rem = L.rem || '//', stubs = stubsFor(`${n.code}\n${n.go || ''}`, n.lang).map(s => s.code), all = [...stubs, n.code, n.go || ''];
  const head = [...new Set([...(L.top?.(all.join('\n')) || []), ...all.flatMap(s => L.hoist && s.match(L.hoist) || [])])];   // import, #include… dồn lên đầu, mỗi dòng một lần
  const rest = s => L.hoist ? s.replace(new RegExp(L.hoist.source + '\\n*', 'gm'), '') : s;
  return [head.join('\n'), (stubs.length ? `${rem} ---- Phần minh hoạ, để đoạn bên dưới chạy được ----\n${stubs.map(rest).join('\n\n')}\n\n${rem} ---- Đoạn trong bài ----\n` : '') + rest(n.code), n.go && `${rem} ---- Gọi thử ----\n${rest(n.go)}`].filter(Boolean).join('\n\n');
}

// const swift = code('swift'), rồi viết swift`...` hoặc swift({...})`...` với các tuỳ chọn:
//   title: tên hiện trên khung        bad: lỗi phải có                 run: kết quả in ra, hoặc mẫu /…/ khi kết quả tuỳ máy
//   want: kết quả hiện cho người học, phải có khi run là mẫu hoặc khi đoạn code không in ra gì
//   go: dòng gọi thử, chép kèm        alt: khác gì trong môi trường thứ hai (INFO.alt là tên môi trường đó)
//   skip: lý do không kiểm tra được   min: bản thấp nhất của ngôn ngữ, ví dụ 6.2
//   lib: tệp để đặt trong app (có View hay App), chỉ kiểm tra biên dịch chứ không chạy
//   shot: 1 là chụp màn hình đoạn này trên simulator, View chính phải tên ContentView (tools/shots.mjs)
//   solo, raw: chép y nguyên, không kèm gì
//   hang: phải treo                   crash: phải dừng đột ngột, nhật ký có dòng này (1: dừng vì lý do gì cũng được)
//   real: lý do phải chạy trên máy đủ tính năng, ví dụ cần Internet (xem tools/check-code.mjs)
//   log: nhật ký chứ không phải code, nên không tô màu và không có nút Sao chép
const code = lang => (a, ...rest) => Array.isArray(a) ? makeSnippet(String.raw(a, ...rest), { lang }) : (s, ...v) => makeSnippet(String.raw(s, ...v), { lang, ...a });
function makeSnippet(raw, opts) {
  const node = { code: raw.replace(/^\n/, '').trimEnd(), id: SNIPPETS.length, ...opts };
  SNIPPETS.push(node);
  return node;
}
const copyButton = n => `<button class="copy" type="button" data-n="${n.id}">Sao chép</button>`;
function renderCode(n) {
  const stubs = n.solo || n.raw ? [] : stubsFor(`${n.code}\n${n.go || ''}`, n.lang), all = stubs.flatMap(s => s.names), used = all.filter(x => uses(bare(n.code, n.lang), x)), names = used.length ? used : all;
  const list = names.length > 4 ? `${names.slice(0, 3).join(', ')} và ${names.length - 3} tên khác` : names.join(', ');
  return `<figure class="code${n.bad ? ' bad' : ''}"><figcaption><span>${esc(n.title || LANGS[n.lang].name)}</span>${n.bad ? `<em>${esc(INFO.bad || 'Lỗi')}</em>` : ''}${n.log ? '' : copyButton(n)}</figcaption>
    <pre><code>${codeLines(n)}</code></pre>${n.run && !n.solo ? `<p class="out"><b>${n.go ? 'Chạy thử' : 'In ra'}</b><span>${esc(n.want || n.run)}</span></p>` : ''}${n.alt ? `<p class="app"><b>${esc(INFO.alt)}</b><span>${inline(n.alt)}</span></p>` : ''}${stubs.length ? `<details class="stub"><summary>Sao chép đã kèm: ${list}</summary><pre><code>${codeLines({ code: stubs.map(s => s.code).join('\n\n'), lang: n.lang })}</code></pre></details>` : ''}</figure>`;
}

// «mã» → <code>, **đậm**, "- " danh sách, "~ " ví dụ đời thường (INFO.story), "! " cảnh báo, "@ " app thấy gì, "# " khi nào không cần, "<" HTML thô
const inline = s => esc(s)
  .replace(/«([^»]+)»/g, (_, x) => `<code${x.length < 17 ? ' class="nb"' : ''}>${cut(x).replace(/ (-[a-z][\w-]*)/g, ' <span class="nb">$1</span>')}</code>`)   // mã ngắn và tham số dòng lệnh không bị ngắt giữa chừng
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
// ba đáp án đều là con số thì trả về giá trị của chúng, để xếp từ nhỏ tới lớn cho dễ dò. Có đáp án không phải là số thì trả về null
const PER = { '%': 1, RTT: 1, GHz: 1, KB: 1e3, MB: 1e6, GB: 1e9, Mbps: 1e6, Gbps: 1e9, ms: 1e-3, 'giây': 1, 'phút': 60, 'giờ': 3600 };
function amounts(a) {
  const out = a.map(x => {
    const [, n, unit] = x.match(/^(?:Khoảng )?([\d.,]+) ?([^\s,]*)(?: số lần)?(?:, vì .+)?$/u) || [];
    if (!n || (unit && !PER[unit])) return NaN;
    return +(/^\d{1,3}(\.\d{3})+$/.test(n) ? n.replace(/\./g, '') : n.replace(',', '.')) * (PER[unit] || 1);
  });
  return out.some(Number.isNaN) ? null : out;
}
// liên kết trong bảng: cột đã có đầu đề "Chương" nên chỉ hiện số, trên điện thoại thì hiện đủ
const chap = (n, to) => `<a href="#${to}"><span class="vh">Chương </span>${n}</a>`;
function md(text) {
  return text.trim().split(/\n\s*\n/).map(b => {
    b = b.trim();
    if (b[0] === '<') return b.replace(/«([^»]+)»/g, (_, x) => `<code>${cut(esc(x))}</code>`);
    if (b.startsWith('- ')) return `<ul>${b.split(/\n\s*- /).map(l => `<li>${inline(l.replace(/^- /, ''))}</li>`).join('')}</ul>`;
    if (b.startsWith('~ ')) return `<aside class="story">${icon(INFO.story?.icon || 'bulb')}<p><b>${esc(INFO.story?.name || 'Ví dụ')}.</b> ${inline(b.slice(2))}</p></aside>`;
    if (b.startsWith('! ')) return `<aside class="warn">${icon('warn')}<p><b>Cẩn thận.</b> ${inline(b.slice(2))}</p></aside>`;
    if (b.startsWith('@ ')) return `<aside class="seen">${icon('phone')}<p><b>Nhìn từ app.</b> ${inline(b.slice(2))}</p></aside>`;
    if (b.startsWith('# ')) return `<aside class="skip-it">${icon('no')}<p><b>Khi nào không cần.</b> ${inline(b.slice(2))}</p></aside>`;
    return `<p>${inline(b)}</p>`;
  }).join('');
}
// phần tử là hàm thì tới lúc vẽ mới gọi, để chương cuối liệt kê được những gì các chương trước khai báo
const renderBody = parts => parts.map(p => typeof p === 'function' ? md(p()) : typeof p === 'string' ? md(p) : renderCode(p)).join('');
