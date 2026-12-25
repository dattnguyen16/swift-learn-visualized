// Trang khoá học: định tuyến theo hash (#actor-2 = chương "actor", bước 2), cây khoá học, tiến độ, tìm kiếm.
{
const CH = COURSE.flatMap(p => p.chapters);
// thứ tự trong chương: các bước, Ôn tập, Bài tập. Chương mở đầu mang số 0.
CH.forEach((c, i) => { c.no = i; c.ex = EX[c.id] || []; c.learn = c.steps.length + (c.quiz.length ? 1 : 0); c.n = c.learn + (c.ex.length ? 1 : 0); });
const isEx = x => x.k > x.c.learn;
const titleOf = x => x.c.steps[x.k - 1]?.t || (isEx(x) ? 'Bài tập' : 'Ôn tập');
const ALL = CH.flatMap(c => Array.from({ length: c.n }, (_, k) => ({ c, k: k + 1 })));
const link = x => `#${x.c.id}-${x.k}`;
const PART = c => COURSE.findIndex(p => p.chapters.includes(c)), PIC = i => INFO.icons?.[i] || 'stack', ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const LOOKUP = CH.find(c => c.id === 'tra-cuu');   // chương tra cứu, nếu có thì được một thẻ riêng ở thanh trên
const KIND = { k: 'Khái niệm', c: 'Cách hoạt động', v: 'Vấn đề', m: 'Cách làm', t: 'Tra cứu', q: 'Thử sức' };
const main = q$('main'), nav = q$('#nav'), menu = q$('#menu');

/* Tiến độ: một bước chỉ tính là đã học khi bấm Tiếp, trả lời hết câu ôn hoặc tự đánh dấu, và lúc nào cũng bỏ dấu được */
let seen = load('da-hoc'), solved = load('bai-tap'), last = read('vi-tri'), undo = null, cur, open = new Set();
const VER = (INFO.moved || []).length;
const save = () => { keep('da-hoc', [...seen]); keep('bai-tap', [...solved]); keep('vi-tri', last); keep('phien-ban', VER); };
seen = new Set(moveSteps([...seen], INFO.moved, read('phien-ban') ?? VER));
const LEARN = ALL.filter(x => !isEx(x)), EXS = CH.flatMap(c => c.ex.map((_, i) => `${c.id}/${i}`));
const pages = c => LEARN.filter(x => x.c === c), doneIn = c => pages(c).filter(x => seen.has(link(x))).length;
const exDone = c => c.ex.filter((_, i) => solved.has(`${c.id}/${i}`)).length;
const done = x => isEx(x) ? exDone(x.c) === x.c.ex.length : seen.has(link(x));
const mark = (xs, on) => { xs.forEach(x => seen[on ? 'add' : 'delete'](link(x))); save(); refresh(); };
const state = (n, all, now) => `<i class="st ${n && n === all ? 'all' : now ? 'now' : n ? 'some' : ''}"></i>`;

const parse = () => { const m = location.hash.slice(1).match(/^(.+)-(\d+)$/); return m && ALL.find(x => x.c.id === m[1] && x.k === +m[2]); };
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);   // để không đoán được theo vị trí

function drawNav() {
  const all = LEARN.length, did = LEARN.filter(done).length;
  nav.innerHTML = `<a class="up" href="${page('../../')}">${icon('back')}Tất cả khoá học</a><header>${icon('book')}Mục lục<small>${CH.length - 1} chương</small></header><div class="tree">${COURSE.map((p, i) => `<details class="${cur && PART(cur.c) === i ? 'in' : ''}" data-i="${i}" ${open.has(i) ? 'open' : ''}><summary>${icon('next')}${icon(PIC(i))}<span>${ROMAN[i]}. ${p.name}</span><small>${p.chapters.filter(c => doneIn(c) === c.learn).length}/${p.chapters.length}</small></summary>
    <ul>${p.chapters.map(c => `<li><a href="#${c.id}-1" ${cur?.c === c ? 'aria-current="page"' : ''}>${state(doneIn(c), c.learn, cur?.c === c)}<span>${c.no}. ${esc(c.name)}</span></a></li>`).join('')}</ul></details>`).join('')}</div>
    <div class="total" style="--n:${did / all * 100}%"><div>Tiến độ<i></i><small>${did} / ${all}</small></div>${undo || did || solved.size ? `<button type="button" id="again">${undo ? 'Khôi phục tiến độ vừa xoá' : 'Học lại từ đầu'}</button>` : ''}<a href="${page('../../')}#sao-luu">Sao lưu</a></div>`;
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
const heading = c => `<header class="title"><div><h1>${esc(c.name)}</h1><p>${esc(c.sum)}</p></div>${crumb('Bài học', icon(PIC(PART(c))) + COURSE[PART(c)].name)}</header>`;
const learnCard = x => `<details class="card learn" open><summary>${icon('target')}Bạn sẽ học<small></small>${icon('next')}</summary><ul>${pages(x.c).map(y => `<li class="${y === x ? 'now' : ''}"><input type="checkbox" class="ck" data-k="${y.k}" aria-label="Đã học: ${esc(titleOf(y))}"><a href="${link(y)}">${esc(titleOf(y))}</a></li>`).join('')}</ul>
  <label class="tick-l every"><input type="checkbox" class="ck" id="ca-chuong">Đã học cả chương</label></details>`;
function pager(x) {
  const { c } = x, i = ALL.indexOf(x), prev = ALL[i - 1], next = ALL[i + 1];
  return `<nav class="pager" aria-label="Các bước">${icon('doc')}<div class="where">Chương ${c.no} trên ${CH.length - 1}<b>${esc(c.name)}</b></div><div class="steps">${ALL.filter(y => y.c === c).map(y => { const s = c.steps[y.k - 1];
    return `<a href="${link(y)}" ${y === x ? 'aria-current="step"' : ''} title="${esc(titleOf(y))}" aria-label="${esc(titleOf(y))}"><b>${s ? y.k : icon(isEx(y) ? 'pen' : 'ask')}</b><span>${esc(s?.s || titleOf(y))}</span></a>`; }).join('')}</div>
    <a class="prev" ${prev ? `href="${link(prev)}"` : 'aria-disabled="true"'} aria-label="Trước">${icon('back')}<span>Trước</span></a><a class="next" href="${next ? link(next) : '#bai-tap'}">${!next ? 'Bài tập' : next.c === c ? 'Tiếp' : '<span class="lg">Chương sau</span><span class="sm">Tiếp</span>'}${icon('next')}</a></nav>`;
}

function drawLesson(x) {
  const { c, k } = x, s = c.steps[k - 1];
  document.title = `${titleOf(x)} | ${c.name} | ${INFO.title}`;
  let hold = false;   // vừa tự bỏ dấu ở đây thì Tiếp không đánh dấu lại
  if (isEx(x)) drawExercises(c, pager(x));
  else {
    const kind = s ? s.g || 'k' : 'q';
    main.innerHTML = `<section class="stage">${heading(c)}<div class="sim" style="display:contents"></div></section>
      <div class="side"><section class="card step"><header><span>${s ? `Bước ${k}<span class="of"> trên ${c.steps.length}</span>` : `${c.quiz.length} câu hỏi`}</span><label class="tick-l"><input type="checkbox" class="ck" id="buoc-nay">Đã học</label><span class="kind ${kind === 'q' ? 't' : kind}">${s ? KIND[kind] : 'Ôn tập'}</span></header>
      <h2>${s ? esc(s.t) : 'Bạn nhớ được bao nhiêu?'}</h2>${s ? `<div class="text">${renderBody(s.d)}</div>` : `<div class="quiz">${c.quiz.map((q, a) => `<fieldset data-q="${a}"><legend>${a + 1}. ${inline(q.q)}</legend>${shuffle(q.a.map((t, b) => `<button type="button" data-a="${b}">${inline(t)}</button>`)).join('')}<p aria-live="polite"></p></fieldset>`).join('')}</div>`}</section>${learnCard(x)}</div>${pager(x)}`;
    const sim = main.querySelector('.sim');
    if (s) (s.v ? VIZ[s.v[0]](sim, { key: `${c.id}-${k}`, ...s.v[1] }) : sim.innerHTML = `<div class="scene">${SCENES[`${c.id}-${k}`]()}</div>`);
    else {
      const got = [], show = VIZ.quiz(sim, c.quiz.length);
      main.querySelectorAll('fieldset').forEach(f => f.onclick = e => {
        const b = e.target.closest('[data-a]'), q = c.quiz[f.dataset.q];
        if (!b) return;
        f.querySelectorAll('button').forEach(y => { y.disabled = true; if (+y.dataset.a === q.c) y.classList.add('right'); });
        const ok = +b.dataset.a === q.c; if (!ok) b.classList.add('wrong');
        f.querySelector('p').innerHTML = `<span class="${ok ? 'good' : 'no'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</span> ${inline(q.w)}`;
        got[f.dataset.q] = ok; show(got);
        if (got.filter(y => y !== undefined).length === c.quiz.length) mark([x], true);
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
function drawExercises(c, pager) {
  const todo = s => s.bad && LANGS[s.lang].todo?.test(s.bad), script = s => LANGS[s.lang].script;
  const now = s => s.hang ? 'Treo, không bao giờ kết thúc' : s.crash ? 'Crash lúc chạy' : !s.bad ? s.run : todo(s) ? `Chưa ${script(s) ? 'chạy' : 'biên dịch'} được: còn thiếu phần bạn viết` : script(s) ? 'Báo lỗi khi chạy' : 'Lỗi biên dịch';
  const one = (e, i) => {
    const { start, sol } = e, id = `${c.id}/${i}`;
    const cmp = sol ? `<dl class="cmp"><div><dt>Bây giờ</dt><dd>${esc(now(start))}</dd></div><div><dt>Cần đạt</dt><dd>${esc(sol.want || sol.run)}</dd></div></dl>` : '';
    return `<section class="card ex" id="bt-${i + 1}"><header><h2>${i + 1}. ${esc(e.t)}</h2><label class="tick-l"><input type="checkbox" class="ck" data-ex="${id}" ${solved.has(id) ? 'checked' : ''}>Đã làm xong</label>${lv(e)}</header>
      <div class="${start ? 'exg' : ''}"><div class="text">${md(e.d)}${cmp}<details class="fold"><summary>Gợi ý</summary><div class="text">${md(e.hint)}</div></details></div>
      ${start ? `<div>${renderCode({ ...start, bad: start.bad && !todo(start) })}</div>` : ''}</div>
      <details class="fold sol"><summary>Lời giải</summary><div class="${sol ? 'exg' : ''}"><div class="text">${md(e.why)}</div>${sol ? `<div>${renderCode(sol)}</div>` : ''}</div></details></section>`;
  };
  main.innerHTML = `<div class="wide"><header class="title"><div><h1>Bài tập: ${esc(c.name)}</h1><p>Tự làm trước, bí quá mới mở gợi ý. <span id="exn"></span></p></div>${crumb('Bài học', icon(PIC(PART(c))) + COURSE[PART(c)].name)}</header>
    ${INFO.howto && c.ex.some(e => e.start) ? `<details class="fold"><summary>Cách chạy bài</summary><div class="card text">${md(INFO.howto)}</div></details>` : ''}
    ${c.ex.map(one).join('')}</div>${pager}`;
  exTicks(() => main.querySelector('#exn').textContent = `Đã xong ${exDone(c)} trên ${c.ex.length} bài.`);
}
const exTicks = after => { main.querySelectorAll('[data-ex]').forEach(b => b.onchange = () => { solved[b.checked ? 'add' : 'delete'](b.dataset.ex); save(); after(); refresh(); }); after(); };

/* Mọi bài tập trên một trang */
function drawAll() {
  document.title = `Bài tập | ${INFO.title}`;
  main.innerHTML = `<div class="wide"><header class="title"><div><h1>Bài tập</h1><p>Mỗi bài là một chương trình nhỏ có lỗi hoặc còn thiếu, kèm gợi ý và lời giải. <span id="exn"></span></p></div></header>
    <div class="all">${CH.filter(c => c.ex.length).map(c => `<section class="card"><h3>${c.no}. ${esc(c.name)}</h3><ul>${c.ex.map((e, i) => `<li><input type="checkbox" class="ck" data-ex="${c.id}/${i}" aria-label="Đã làm xong: ${esc(e.t)}" ${solved.has(`${c.id}/${i}`) ? 'checked' : ''}><a href="#${c.id}-${c.n}" data-go="${i + 1}">${esc(e.t)}</a>${lv(e)}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
  exTicks(() => main.querySelector('#exn').textContent = `Đã xong ${EXS.filter(e => solved.has(e)).length} trên ${EXS.length} bài.`);
  main.querySelectorAll('[data-go]').forEach(a => a.onclick = () => goEx = a.dataset.go);
}
let goEx, keepList;

let first = true;
function route() {
  clearStage();
  const was = cur && PART(cur.c), all = location.hash === '#bai-tap';
  cur = parse();
  if (!cur && !all) return location.replace(link(ALL.find(x => link(x) === last) || ALL.find(x => !done(x)) || ALL[0]));
  if (cur) { last = link(cur); keep('luc', Date.now()); save(); if (PART(cur.c) !== was) open = new Set([PART(cur.c)]); drawLesson(cur); } else drawAll();
  refresh();
  const tab = !cur || isEx(cur) ? 1 : cur.c === LOOKUP ? 2 : 0, back = ALL.find(x => link(x) === last);
  q$('.tabs').innerHTML = [['book', 'Bài học', tab === 0 ? link(cur) : back && !isEx(back) && back.c !== LOOKUP ? link(back) : link(ALL.find(x => !done(x) && !isEx(x)) || ALL[0])], ['code', 'Bài tập', '#bai-tap'], ...(LOOKUP ? [['stack', 'Tra cứu', `#${LOOKUP.id}-1`]] : [])].map(([i, t, h], n) => `<a href="${h}" ${n === tab ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`).join('');
  shut();
  { const n = nav.querySelector('[aria-current]'), l = nav.querySelector('.tree'); if (n) l.scrollTop = n.offsetTop - l.clientHeight / 2; }
  scrollTo(0, 0);
  if (goEx) { main.querySelector(`#bt-${goEx}`)?.scrollIntoView(); goEx = null; }
  if (!first) main.focus({ preventScroll: true });
  first = false;
}

/* Mục lục trên màn hẹp, tìm kiếm */
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); q$('.find').classList.remove('open'); hits.hidden = true; box.value = ''; };
const box = q$('#find'), hits = q$('.hits');
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const pick1 = n => { const a = [...hits.querySelectorAll('a')], i = a.findIndex(x => x.classList.contains('on')); a[i]?.classList.remove('on'); const to = a[(i + n + a.length) % a.length]; to?.classList.add('on'); to?.scrollIntoView({ block: 'nearest' }); };
box.oninput = () => {
  const q = plain(box.value.trim()); hits.hidden = !q;
  const hit = q ? ALL.map(x => { const s = x.c.steps[x.k - 1], w = s ? s.d.map(d => d.code || d) : isEx(x) ? x.c.ex.flatMap(e => [e.t, e.d]) : 0, t = plain(`${titleOf(x)} ${x.c.name}`); return w && [t.includes(q) ? 0 : plain(w.join(' ')).includes(q) ? 1 : 2, x]; }).filter(y => y && y[0] < 2).sort((a, b) => a[0] - b[0]) : [];
  hits.innerHTML = hit.map(([, x], i) => `<li><a href="${link(x)}" class="${i ? '' : 'on'}">${esc(titleOf(x))}<small>${x.c.no}. ${esc(x.c.name)}</small></a></li>`).join('') || '<li><p>Không có bài nào khớp.</p></li>';
};
box.onkeydown = e => { if (e.key === 'ArrowDown') pick1(1); else if (e.key === 'ArrowUp') pick1(-1); else if (e.key === 'Enter') hits.querySelector('.on')?.click(); else if (e.key === 'Escape') { shut(); box.blur(); } else return; e.preventDefault(); };
hits.onclick = e => { if (e.target.closest('a')?.hash === location.hash) shut(); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find,#look')) { hits.hidden = true; q$('.find').classList.remove('open'); } if (nav.classList.contains('open') && !e.target.closest('#nav,#menu')) shut(); });
q$('#look').onclick = () => { q$('.find').classList.add('open'); box.focus(); };
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q$('.find').classList.add('open'); return box.focus(); }
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input:not([type=checkbox]),select')) return;
  const q = { ArrowLeft: '.pager .prev[href]', ArrowRight: '.pager .next' }[e.key], a = q && q$(q);
  if (a) a.click();
});
// tab khác, hoặc trang chủ vừa khôi phục, đã ghi tiến độ mới: đọc lại để không ghi đè bằng bản cũ
const reread = () => { seen = load('da-hoc'); solved = load('bai-tap'); last = read('vi-tri'); undo = null; refresh(); main.querySelectorAll('[data-ex]').forEach(b => b.checked = solved.has(b.dataset.ex)); };
addEventListener('storage', e => { if (e.key === null || [`${INFO.id}-da-hoc`, `${INFO.id}-bai-tap`].includes(e.key)) reread(); });
addEventListener('pageshow', e => e.persisted && reread());
addEventListener('hashchange', route);
route();
}
