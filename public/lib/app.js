// Trang khoá học: định tuyến theo hash (#actor-2 = chương "actor", bước 2), cây khoá học, tiến độ, tìm kiếm.
// Bọc trong một hàm chứ không chỉ trong { }: Safari cũ (đã gặp ở 15.4 và 16.4) không cho hàm khai báo trong khối đọc biến let của khối đó, cả trang sẽ trắng.
(() => {
if (window.missing) return;   // thiếu một tệp thì đoạn trong <head> sẽ báo. Vẽ tiếp là khoá mất vài chương và ghi sai chỗ đang học
const CH = COURSE.flatMap(p => p.chapters);
// thứ tự trong chương: các bước, Ôn tập, Bài tập. Chương mở đầu mang số 0.
CH.forEach((c, i) => { c.no = i; c.ex = exOf(c.id); c.learn = c.steps.length + (c.quiz.length ? 1 : 0); c.n = c.learn + (c.ex.length ? 1 : 0); });
const isEx = x => x.k > x.c.learn;
const titleOf = x => x.c.steps[x.k - 1]?.t || (isEx(x) ? 'Bài tập' : 'Ôn tập');
const ALL = CH.flatMap(c => Array.from({ length: c.n }, (_, k) => ({ c, k: k + 1 })));
const link = x => `#${x.c.id}-${x.k}`;
const PART = c => COURSE.findIndex(p => p.chapters.includes(c)), PIC = i => INFO.icons?.[i] || 'stack', ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const LOOKUP = CH.find(c => c.id === 'tra-cuu');   // chương tra cứu, nếu có thì được một thẻ riêng ở thanh trên
const short = c => INFO.path?.ids.includes(c.id);   // chương nằm trong đường học ngắn, xem path trong course.js
const goals = c => c.goals ? `<section class="goals"><h3>${icon('target')}Học xong chương này bạn sẽ</h3><ul>${c.goals.map(g => `<li>${inline(g)}</li>`).join('')}</ul><p>Khoảng ${minutes(c)} phút đọc và ôn${c.ex.length ? `, chưa tính ${c.ex.length} bài tập` : ''}.</p></section>` : '';
const KIND = { k: 'Khái niệm', c: 'Cách hoạt động', v: 'Vấn đề', m: 'Cách làm', t: 'Tra cứu', q: 'Thử sức' };
const main = q$('main'), nav = q$('#nav'), menu = q$('#menu');
if (INFO.strict) document.body.classList.add('strict');
// dòng góp ý ở cuối mỗi trang, chỉ có khi khoá khai báo feedback. Tên trang được điền sẵn để người đọc chỉ phải viết phần của mình
const feedback = (x, what) => INFO.feedback ? `<p class="src">Thấy sai hoặc khó hiểu? <a href="${esc(`${INFO.feedback}?title=${encodeURIComponent(`${INFO.title}, chương ${x.c.no}, ${what}`)}&body=${encodeURIComponent(`Trang: ${location.href.split('#')[0]}${link(x)}\n\nĐoạn sai hoặc khó hiểu:\n\nMáy và trình duyệt đang dùng:\n`)}`)}">Góp ý cho ${what}</a></p>` : '';

/* Tiến độ: một bước chỉ tính là đã học khi bấm Tiếp, trả lời hết câu ôn hoặc tự đánh dấu, và lúc nào cũng bỏ dấu được */
let seen = load('da-hoc'), solved = load('bai-tap'), last = read('vi-tri'), undo = null, cur, open = new Set();
const VER = (INFO.moved || []).length;
const save = () => { keep('da-hoc', [...seen]); keep('bai-tap', [...solved]); keep('vi-tri', last); keep('phien-ban', VER); };
seen = new Set(moveSteps([...seen], INFO.moved, read('phien-ban') ?? VER));
const LEARN = ALL.filter(x => !isEx(x)), EXS = CH.flatMap(c => c.ex.map(e => `${c.id}/${e.i}`));
const pages = c => LEARN.filter(x => x.c === c), doneIn = c => pages(c).filter(x => seen.has(link(x))).length;
const exDone = c => c.ex.filter(e => solved.has(`${c.id}/${e.i}`)).length;
const done = x => isEx(x) ? exDone(x.c) === x.c.ex.length : seen.has(link(x));
const mark = (xs, on) => { xs.forEach(x => seen[on ? 'add' : 'delete'](link(x))); save(); refresh(); };
const state = (n, all, now) => `<i class="st ${n && n === all ? 'all' : now ? 'now' : n ? 'some' : ''}"></i>`, said = (n, all) => n ? `<span class="sr">, ${n === all ? 'đã học xong' : 'đang học dở'}</span>` : '';

const parse = () => { const m = location.hash.slice(1).match(/^(.+)-(\d+)$/); return m && ALL.find(x => x.c.id === m[1] && x.k === +m[2]); };
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);   // để không đoán được theo vị trí

// ba khu vực của khoá. Màn hình hẹp không có thanh trên nên "Bài tập" và "Tra cứu" nằm ở đầu mục lục
function areas() {
  const tab = !cur || isEx(cur) ? 1 : cur.c === LOOKUP ? 2 : 0, back = ALL.find(x => link(x) === last);
  return [['book', 'Bài học', tab === 0 ? link(cur) : back && !isEx(back) && back.c !== LOOKUP ? link(back) : link(ALL.find(x => !done(x) && !isEx(x)) || ALL[0])], ['code', 'Bài tập', '#bai-tap'], ...(LOOKUP ? [['stack', 'Tra cứu', `#${LOOKUP.id}-1`]] : [])].map(([i, t, h], n) => `<a href="${h}" ${n === tab ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`);
}
function drawNav() {
  const all = LEARN.length, did = LEARN.filter(done).length;
  nav.innerHTML = `<a class="up" href="${page('../../')}">${icon('back')}Tất cả khoá học</a><div class="areas">${areas().slice(1).join('')}</div><header>${icon('book')}Mục lục<small>${CH.length - 1} chương</small></header><div class="tree">${COURSE.map((p, i) => `<details class="${cur && PART(cur.c) === i ? 'in' : ''}" data-i="${i}" ${open.has(i) ? 'open' : ''}><summary>${icon('next')}${icon(PIC(i))}<span>${ROMAN[i]}. ${p.name}</span><small>${p.chapters.filter(c => doneIn(c) === c.learn).length}/${p.chapters.length}</small></summary>
    <ul>${p.chapters.map(c => `<li><a href="#${c.id}-1" ${cur?.c === c ? 'aria-current="page"' : ''}>${state(doneIn(c), c.learn, cur?.c === c)}<span>${c.no}. ${esc(c.name)}${said(doneIn(c), c.learn)}${short(c) ? `<span class="sr">, thuộc ${esc(INFO.path.name)}</span>` : ''}</span>${short(c) ? icon('target') : ''}</a></li>`).join('')}</ul></details>`).join('')}</div>
    <div class="total" style="--n:${did / all * 100}%"><div>Tiến độ<i></i><small>${did} / ${all}</small></div>${undo || did || solved.size ? `<button type="button" id="again">${undo ? 'Khôi phục tiến độ vừa xoá' : 'Học lại từ đầu'}</button>` : ''}</div>`;
  nav.querySelectorAll('details').forEach(d => d.ontoggle = () => open[d.open ? 'add' : 'delete'](+d.dataset.i));
  const again = nav.querySelector('#again');
  if (again) again.onclick = () => {
    if (undo) { seen = new Set([...undo.seen, ...seen]); solved = new Set([...undo.solved, ...solved]); last = undo.last; undo = null; }
    else { undo = { seen, solved, last }; seen = new Set(); solved = new Set(); last = null; }
    save(); refresh(); if (!cur) route();
  };
}

/* Vẽ lại cây khoá học và các dấu đã học, không dựng lại bài */
function refresh() {
  const top = nav.querySelector('.tree')?.scrollTop || 0;
  drawNav();
  nav.querySelector('.tree').scrollTop = top;
  if (!cur) return;
  const { c } = cur, n = doneIn(c), all = main.querySelector('#ca-chuong'), one = main.querySelector('#buoc-nay');
  if (one) one.checked = done(cur);
  main.querySelectorAll('.steps a').forEach((a, i) => a.classList.toggle('done', done(ALL.filter(y => y.c === c)[i])));
  if (!all) return;
  all.checked = n === c.learn; all.indeterminate = n > 0 && n < c.learn;
  main.querySelector('.learn small').textContent = `${n}/${c.learn}`;
  main.querySelectorAll('.learn [data-k]').forEach(b => { const y = pages(c)[b.dataset.k - 1]; b.checked = done(y); b.parentNode.classList.toggle('done', done(y)); });
}

const crumb = (a, b) => `<div class="crumb"><a href="${link(ALL[0])}">${icon('book')}${a}</a><span>${b}</span></div>`;
// màn hình hẹp: tên bước nằm ngay trên hình, còn tên chương thu nhỏ lại từ bước thứ hai
const heading = (c, k, name) => `<header class="title${k > 1 ? ' on' : ''}"><div><h1><span class="nth">Chương ${c.no}. </span>${esc(c.name)}</h1><p>${esc(c.sum)}</p><h2 class="now">${esc(name)}</h2></div>${crumb('Bài học', icon(PIC(PART(c))) + COURSE[PART(c)].name)}</header>`;
const learnCard = x => `<details class="card learn" open><summary>${icon('target')}Trong chương này<small></small>${icon('next')}</summary><ul>${pages(x.c).map(y => `<li class="${y === x ? 'now' : ''}"><input type="checkbox" class="ck" data-k="${y.k}" aria-label="Đã học: ${esc(titleOf(y))}"><a href="${link(y)}">${esc(titleOf(y))}</a></li>`).join('')}</ul>
  <label class="tick-l every"><input type="checkbox" class="ck" id="ca-chuong">Đã học cả chương</label></details>`;
function pager(x) {
  const { c } = x, i = ALL.indexOf(x), prev = ALL[i - 1], next = ALL[i + 1];
  return `<nav class="pager" aria-label="Các bước">${icon('doc')}<div class="where">Chương ${c.no} trên ${CH.length - 1}<b>${esc(c.name)}</b></div><div class="steps">${ALL.filter(y => y.c === c).map(y => { const s = c.steps[y.k - 1];
    return `<a href="${link(y)}" ${y === x ? 'aria-current="step"' : ''} title="${esc(titleOf(y))}" aria-label="${s ? `${y.k} ${esc(s.s)}: ` : ''}${esc(titleOf(y))}"><b>${s ? y.k : icon(isEx(y) ? 'pen' : 'ask')}</b> <span>${esc(s?.s || titleOf(y))}</span></a>`; }).join('')}</div>
    <a class="prev" ${prev ? `href="${link(prev)}"` : 'role="link" aria-disabled="true"'} aria-label="Trước">${icon('back')}<span>Trước</span></a><a class="next" href="${next ? link(next) : '#bai-tap'}">${!next ? 'Bài tập' : next.c === c ? 'Tiếp' : '<span class="lg">Chương sau</span><span class="sm">Tiếp</span>'}${icon('next')}</a></nav>`;
}

function drawLesson(x) {
  const { c, k } = x, s = c.steps[k - 1];
  document.title = `${titleOf(x)} | ${c.name} | ${INFO.title}`;
  let hold = false;   // vừa tự bỏ dấu ở đây thì Tiếp không đánh dấu lại
  if (isEx(x)) drawExercises(c, pager(x), feedback(x, 'bài tập'));
  else {
    const kind = s ? s.g || 'k' : 'q', name = s ? s.t : 'Bạn nhớ được bao nhiêu?';
    main.innerHTML = `<section class="stage">${heading(c, k, name)}<div class="sim" style="display:contents"></div></section>
      <div class="side"><section class="card step"><header><span>${s ? `Bước ${k}<span class="of"> trên ${c.steps.length}</span>` : `${c.quiz.length} câu hỏi`}</span><label class="tick-l"><input type="checkbox" class="ck" id="buoc-nay">Đã học</label><span class="kind ${kind === 'q' ? 't' : kind}">${s ? KIND[kind] : 'Ôn tập'}</span></header>
      <h2>${esc(name)}</h2>${s ? `<div class="text">${k === 1 ? goals(c) : ''}${renderBody(s.d)}${srcLine(s.src)}${feedback(x, `bước ${k}`)}</div>` : `<div class="quiz">${c.quiz.map((q, a) => `<fieldset data-q="${a}"><legend>${q.old ? `<span class="old">Nhắc lại chương ${CH.find(y => y.id === q.old).no}</span>` : ''}${a + 1}. ${inline(q.q)}</legend>${q.own ? `<textarea rows="3" aria-label="Câu trả lời của bạn cho câu ${a + 1}" placeholder="Bạn viết hoặc nói ra câu trả lời trước, rồi mới mở câu trả lời mẫu"></textarea><button type="button" class="own" data-own>So với câu trả lời mẫu</button>` : (amounts(q.a) ? x => x : shuffle)(q.a.map((t, b) => `<button type="button" data-a="${b}"><span>${inline(t)}</span></button>`)).join('')}<p aria-live="polite"></p></fieldset>`).join('')}<div class="score" aria-live="polite"></div>${c.mine ? `<aside class="mine">${icon('pen')}<div><p><b>Với app bạn đang làm.</b> ${inline(c.mine)}</p></div></aside>` : ''}${feedback(x, 'phần ôn tập')}</div>`}</section>${learnCard(x)}</div>${pager(x)}`;
    const sim = main.querySelector('.sim');
    if (s) { s.v ? VIZ[s.v[0]](sim, { key: `${c.id}-${k}`, ...s.v[1] }) : sim.innerHTML = `<div class="scene">${SCENES[`${c.id}-${k}`]()}</div>`; if (s.alt) tell(sim, s.alt); }
    else {
      const got = [], show = VIZ.quiz(sim, c.quiz.length), tag = (b, cls, say) => { b.classList.add(cls); b.insertAdjacentHTML('beforeend', `${icon(cls === 'right' ? 'ok' : 'no')}<span class="sr"> (${say})</span>`); };
      const again = q => q.at ? ` <a href="#${q.old || c.id}-${q.at}">Xem lại ${q.old ? `chương ${CH.find(y => y.id === q.old).no}` : `bước ${q.at}`}</a>` : '';
      main.querySelectorAll('fieldset').forEach(f => f.onclick = e => {
        const b = e.target.closest('[data-a]'), q = c.quiz[f.dataset.q];
        // câu tự trả lời: mở câu mẫu ra, rồi người học tự chấm
        if (e.target.closest('[data-own]')) { const o = e.target.closest('[data-own]'); f.querySelector('p').innerHTML = `<b>Câu trả lời mẫu.</b> ${inline(q.own)}`; o.outerHTML = '<div class="bar"><button type="button" data-a="1">Mình trả lời đủ ý</button><button type="button" data-a="0">Mình còn thiếu ý</button></div>'; f.append(f.querySelector('.bar')); f.querySelector('[data-a]').focus({ preventScroll: true }); return; }
        if (!b || got[f.dataset.q] !== undefined) return;
        const ok = q.own ? b.dataset.a === '1' : +b.dataset.a === q.c;
        if (q.own) { f.querySelectorAll('.bar button').forEach(y => y.setAttribute('aria-disabled', true)); tag(b, ok ? 'right' : 'wrong', 'bạn tự chấm'); if (!ok) f.querySelector('p').insertAdjacentHTML('beforeend', again(q)); }
        else {
        // aria-disabled chứ không disabled, để người dùng bàn phím không bị mất chỗ đang đứng
        f.querySelectorAll('button').forEach(y => { y.setAttribute('aria-disabled', true); if (+y.dataset.a === q.c) tag(y, 'right', 'đáp án đúng'); }); if (!ok) tag(b, 'wrong', 'bạn chọn, chưa đúng');
        f.querySelector('p').innerHTML = `<span class="${ok ? 'good' : 'no'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</span> ${inline(q.w)}${ok ? '' : again(q)}`;
        }
        got[f.dataset.q] = ok; show(got);
        if (got.filter(y => y !== undefined).length < c.quiz.length) return;
        mark([x], true);
        const end = main.querySelector('.score'); end.innerHTML = `<p class="big">Đúng ${got.filter(Boolean).length} trên ${got.length} câu</p><button type="button">Làm lại</button>`;
        end.lastChild.onclick = () => { drawLesson(x); refresh(); scrollTo(0, 0); main.focus({ preventScroll: true }); };
      });
    }
    // danh sách bước ghim dưới cột phải: bài dài thì tự gập để nhường chỗ, trừ khi người học đã tự chọn
    const list = main.querySelector('.learn'), card = main.querySelector('.step');
    list.open = keepList ?? (card.scrollHeight <= card.clientHeight + 2); list.firstChild.onclick = () => keepList = !list.open;
    const set = (xs, on) => { if (xs.includes(x)) hold = !on; mark(xs, on); };
    main.querySelector('#ca-chuong').onchange = e => set(pages(c), e.target.checked);
    main.querySelector('#buoc-nay').onchange = e => set([x], e.target.checked);
    main.querySelectorAll('.learn [data-k]').forEach(b => b.onchange = () => set([pages(c)[b.dataset.k - 1]], b.checked));
  }
  if (s) main.querySelector('.pager .next').onclick = () => { if (!hold) mark([x], true); };
}

/* Bài tập: đề, kết quả bây giờ và cần đạt, gợi ý và lời giải ẩn */
const lv = e => `<span class="kind ${{ [EASY]: 'm', [MID]: 'k', [HARD]: 'v' }[e.lv]}">${e.lv}</span>`;
function drawExercises(c, pager, say) {
  const todo = s => s.bad && LANGS[s.lang].todo?.test(s.bad), script = s => LANGS[s.lang].script;
  const now = s => s.now ? s.now : s.hang ? 'Treo, không bao giờ kết thúc' : s.crash ? 'Crash lúc chạy' : !s.bad ? s.run : todo(s) ? `Chưa ${script(s) ? 'chạy' : 'biên dịch'} được: còn thiếu phần bạn viết` : script(s) ? 'Báo lỗi khi chạy' : 'Lỗi biên dịch';
  const one = (e, i) => {
    const { start, sol } = e, id = `${c.id}/${e.i}`;
    const cmp = sol ? `<dl class="cmp"><div><dt>Bây giờ</dt><dd>${esc(now(start))}</dd></div><div><dt>Cần đạt</dt><dd>${esc(sol.want || sol.run)}</dd></div></dl>` : '';
    return `<section class="card ex" id="bt-${i + 1}"><header><h2>${i + 1}. ${esc(e.t)}</h2><label class="tick-l"><input type="checkbox" class="ck" data-ex="${id}" ${solved.has(id) ? 'checked' : ''}>Đã làm xong</label>${lv(e)}</header>
      <div class="${start ? 'exg' : ''}"><div class="text">${md(e.d)}${cmp}<details class="fold"><summary>Gợi ý</summary><div class="text">${md(e.hint)}</div></details></div>
      ${start ? `<div>${renderCode({ ...start, bad: start.bad && !todo(start) })}</div>` : ''}</div>
      <details class="fold sol"><summary>Lời giải</summary><div class="${sol ? 'exg' : ''}"><div class="text">${md(e.why)}</div>${sol ? `<div>${renderCode(sol)}</div>` : ''}</div></details></section>`;
  };
  main.innerHTML = `<div class="wide"><header class="title"><div><h1>Bài tập: ${esc(c.name)}</h1><p>Tự làm trước, bí quá mới mở gợi ý. <span id="exn"></span></p></div>${crumb('Bài học', icon(PIC(PART(c))) + COURSE[PART(c)].name)}</header>
    ${INFO.howto && c.ex.some(e => e.start) ? `<details class="fold"><summary>Cách chạy bài</summary><div class="card text">${md(INFO.howto)}</div></details>` : ''}
    ${c.ex.map(one).join('')}${say}</div>${pager}`;
  exTicks(() => main.querySelector('#exn').textContent = `Đã xong ${exDone(c)} trên ${c.ex.length} bài.`);
}
const exTicks = after => { main.querySelectorAll('[data-ex]').forEach(b => b.onchange = () => { solved[b.checked ? 'add' : 'delete'](b.dataset.ex); save(); after(); refresh(); }); after(); };

/* Mọi bài tập trên một trang */
function drawAll() {
  document.title = `Bài tập | ${INFO.title}`;
  main.innerHTML = `<div class="wide"><header class="title"><div><h1>Bài tập</h1><p>${CH.some(c => c.ex.some(e => !e.start)) ? 'Có bài là chương trình còn thiếu, có bài là tình huống để bạn tự viết hoặc tự vẽ. Bài nào cũng kèm gợi ý và lời giải.' : 'Mỗi bài là một chương trình nhỏ có lỗi hoặc còn thiếu, kèm gợi ý và lời giải.'} <span id="exn"></span></p></div></header>
    <div class="all">${CH.filter(c => c.ex.length).map(c => `<section class="card"><h2>${c.no}. ${esc(c.name)}</h2><ul>${c.ex.map((e, i) => `<li><input type="checkbox" class="ck" data-ex="${c.id}/${e.i}" aria-label="Đã làm xong: ${esc(e.t)}" ${solved.has(`${c.id}/${e.i}`) ? 'checked' : ''}><a href="#${c.id}-${c.n}" data-go="${i + 1}">${esc(e.t)}</a>${lv(e)}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
  exTicks(() => main.querySelector('#exn').textContent = `Đã xong ${EXS.filter(e => solved.has(e)).length} trên ${EXS.length} bài.`);
  main.querySelectorAll('[data-go]').forEach(a => a.onclick = () => goEx = a.dataset.go);
}
let goEx, keepList;

let first = true;
function route() {
  clearStage();
  const was = cur && PART(cur.c), all = location.hash === '#bai-tap';
  cur = parse();
  if (!cur && !all) { const c = CH.find(c => c.id === location.hash.slice(1).replace(/-\d+$/, '')); return location.replace(link(c ? { c, k: 1 } : ALL.find(x => link(x) === last) || ALL.find(x => !done(x)) || ALL[0])); }
  if (cur) { last = link(cur); keep('luc', Date.now()); keep('dang', `${cur.c.no}. ${cur.c.name}`); save(); if (PART(cur.c) !== was) open = new Set([PART(cur.c)]); drawLesson(cur); } else drawAll();
  refresh();
  q$('.tabs').innerHTML = areas().join('');
  shut();
  { const n = nav.querySelector('[aria-current]'), l = nav.querySelector('.tree'); if (n) l.scrollTop = n.offsetTop - l.clientHeight / 2; }
  scrollTo(0, 0);
  if (goEx) { main.querySelector(`#bt-${goEx}`)?.scrollIntoView(); goEx = null; }
  if (!first) main.focus({ preventScroll: true });
  first = false; window.ready = 1;
}

/* Mục lục trên màn hẹp, tìm kiếm */
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); q$('.find').classList.remove('open'); showHits(false); box.value = ''; };
const box = q$('#find'), hits = q$('.hits');
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
// có dấu, và đưa "hủy", "khóa" về "huỷ", "khoá" cho khớp cách viết trong bài
const toned = s => s.toLowerCase().normalize('NFD').replace(/([ou])([\u0300\u0301\u0303\u0309\u0323])([aey])(?!\p{L})/gu, '$1$3$2');
// chữ của mọi bước, gồm cả lời trong mô phỏng, gom một lần ở lần gõ đầu tiên. Mỗi phần giữ ba bản: có dấu, bỏ dấu, và chỉ còn chữ với số để gõ "wifi" vẫn ra "Wi-Fi"
const SAID = /^(title|hint|name|n|q|r|d|o|txt|why|note|code|frames|tabs|modes|items|nodes)$/, forms = s => [toned(s), plain(s), plain(s).replace(/[^a-z0-9]+/g, '')];
const words = v => typeof v === 'string' ? v[0] === '<' ? v.replace(/<[^>]+>/g, ' ') : v : !v || typeof v !== 'object' ? '' : Object.entries(v).map(([k, x]) => Array.isArray(v) || SAID.test(k) ? words(k === 'nodes' ? Object.values(x) : x) : '').join(' ');
const gather = () => ALL.filter(x => x.c.steps[x.k - 1] || isEx(x)).map(x => { const s = x.c.steps[x.k - 1]; return { x, part: [titleOf(x), x.c.name, words(s ? [s.d, s.v?.[1], x.k === 1 && x.c.sum] : x.c.ex.map(e => [e.t, e.d]))].map(forms) }; });
// 0 là gặp ở đầu một từ, .5 là gặp giữa từ, 9 là không có
const at = (text, q) => { let i = text.indexOf(q), mid = i < 0 ? 9 : .5; for (; i >= 0; i = text.indexOf(q, i + 1)) if (!i || !/[\p{L}\p{M}\d]/u.test(text[i - 1])) return 0; return mid; };
let index;
function search(said) {
  index ||= gather();
  const [a, b, z] = forms(said), each = b.split(/\s+/), rank = (i, f, q) => Math.min(...i.part.map((t, n) => at(t[f], q) + n));   // tên bài xếp trên, rồi tới tên chương, rồi tới lời trong bài
  const scan = fit => index.map(i => [fit(i), i.x]).filter(y => y[0] < 9).sort((y, w) => y[0] - w[0]).map(y => y[1]);
  let hit = a === b ? [] : scan(i => rank(i, 0, a) % 1 ? 9 : rank(i, 0, a));   // gõ có dấu thì tìm đúng dấu, đúng từ: "ảnh" không ra "cạnh"
  if (!hit.length) hit = scan(i => Math.min(rank(i, 1, b), z.length > 3 ? rank(i, 2, z) + .3 : 9));
  // ít kết quả thì thêm những bài có đủ các chữ nhưng nằm rời nhau
  if (hit.length < 3 && each.length > 1) hit = [...new Set([...hit, ...scan(i => each.every(w => i.part.some(t => !at(t[1], w))) ? 0 : 9)])];
  return hit;
}
const pick1 = n => { const a = [...hits.querySelectorAll('a')], i = a.findIndex(x => x.classList.contains('on')), to = a[(i + n + a.length) % a.length]; a.forEach(x => { x.classList.toggle('on', x === to); x.setAttribute('aria-selected', x === to); }); if (to) { box.setAttribute('aria-activedescendant', to.id); to.scrollIntoView({ block: 'nearest' }); } else box.removeAttribute('aria-activedescendant'); };
const showHits = on => { hits.hidden = !on; box.setAttribute('aria-expanded', on); };
box.oninput = () => {
  const q = box.value.trim(), hit = q ? search(q) : []; showHits(!!q);
  hits.innerHTML = hit.map((x, i) => `<li role="presentation"><a href="${link(x)}" role="option" id="ket-qua-${i}" aria-selected="false">${esc(titleOf(x))}<small>${x.c.no}. ${esc(x.c.name)}</small></a></li>`).join('') || '<li role="presentation"><p>Không có bài nào khớp.</p></li>';
  hits.scrollTop = 0; pick1(1); q$('.find .sr').textContent = !q ? '' : hit.length ? `Có ${hit.length} bài khớp` : 'Không có bài nào khớp';
};
box.onkeydown = e => { if (e.key === 'ArrowDown') pick1(1); else if (e.key === 'ArrowUp') pick1(-1); else if (e.key === 'Enter') hits.querySelector('.on')?.click(); else if (e.key === 'Escape') { shut(); box.blur(); } else return; e.preventDefault(); };
hits.onclick = e => { if (e.target.closest('a')?.hash === location.hash) shut(); };
q$('.find').addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.find,#look')) { showHits(false); q$('.find').classList.remove('open'); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find,#look')) { showHits(false); q$('.find').classList.remove('open'); } if (nav.classList.contains('open') && !e.target.closest('#nav,#menu')) shut(); });
q$('#look').onclick = () => { q$('.find').classList.add('open'); box.focus(); };
menu.onclick = () => { const on = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', on); if (on) setTimeout(() => nav.querySelector('a').focus({ preventScroll: true }), 60); };
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q$('.find').classList.add('open'); return box.focus(); }
  if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); return menu.focus(); }
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input:not([type=checkbox]),select,textarea')) return;
  const q = { ArrowLeft: '.pager .prev[href]', ArrowRight: '.pager .next' }[e.key], a = q && q$(q);
  if (a) a.click();
});
// tab khác đã ghi tiến độ mới: đọc lại để không ghi đè bằng bản cũ
const reread = () => { seen = load('da-hoc'); solved = load('bai-tap'); last = read('vi-tri'); undo = null; refresh(); main.querySelectorAll('[data-ex]').forEach(b => b.checked = solved.has(b.dataset.ex)); };
addEventListener('storage', e => { if (e.key === null || [`${INFO.id}-da-hoc`, `${INFO.id}-bai-tap`].includes(e.key)) reread(); });
addEventListener('pageshow', e => e.persisted && reread());
// in ra giấy: mở mọi phần đang gập, in xong thì gập lại như cũ
let shutAfter = [];
addEventListener('beforeprint', () => { shutAfter = [...main.querySelectorAll('details:not([open])')]; shutAfter.forEach(d => d.open = true); });
addEventListener('afterprint', () => shutAfter.forEach(d => d.open = false));
addEventListener('hashchange', route);
route();
})();
