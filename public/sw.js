// Giữ một bản sao của web trong máy người học, để app đã cài hoặc tab trình duyệt vẫn học được lúc mất mạng.
// Có mạng thì lúc nào cũng hỏi mạng trước, nên bài vừa sửa là thấy ngay. Bản sao chỉ dùng khi mạng hỏng hoặc quá lâu chưa trả lời.
// Trang nào mở ra thì nhờ tệp này lưu khoá đó (xem cuối lib/shell.js). files.json cho biết mỗi khoá gồm những tệp nào, và tệp nào đã đổi.
// Đừng xoá hay đổi tên tệp này: máy người học vẫn giữ bản cũ. Cách gỡ hẳn ghi ở mục "Học lúc mất mạng" trong CLAUDE.md.
const at = f => new URL(f.replace(/index\.html$/, ''), registration.scope).href, NOTE = at('da-luu');   // địa chỉ giả, giữ { ids: các khoá đã lưu, files: { tệp: mã băm } }

// chỉ nhận việc khi đã cất xong phần chung, gồm phông và trang báo mất mạng
addEventListener('install', e => { skipWaiting(); e.waitUntil(queue([])); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
// mạng treo thì yêu cầu có thể nằm đó mãi mà không báo hỏng, nên việc nào cũng phải có giờ
const within = (ms, work) => Promise.race([work, new Promise((_, no) => setTimeout(no, ms))]);

/* Trả lời trang. Trang nào đã phải lấy từ máy thì các tệp đi kèm cũng lấy từ máy, để không phải đợi từng tệp và không lẫn hai bản.
   Còn mở sang trang khác thì luôn hỏi lại mạng, nên có mạng trở lại là thấy bài mới.
   Phông không bao giờ đổi nội dung nên lấy luôn từ máy. Safari 16.4 còn hay sập cả trang nếu phông đi qua fetch ở đây */
const local = new Set();
const find = url => caches.match(url, { ignoreSearch: true, ignoreVary: true }).catch(() => {});   // kho trong máy mà hỏng thì coi như chưa lưu gì, trang vẫn mở bằng mạng
addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(answer(e)); });
async function answer({ request, clientId, resultingClientId }) {
  const page = request.mode === 'navigate', kept = await find(request.url.replace(/index\.html$/, ''));
  if (kept && !page && (request.destination === 'font' || local.has(clientId))) return kept;
  try {
    // chỉ đặt giờ khi có sẵn bản sao. Trang đã về tới nơi nghĩa là mạng còn sống, nên code đi kèm được đợi lâu hơn để khỏi lẫn bản cũ với bản mới
    const got = await (kept ? within(/script|style/.test(request.destination) ? 15000 : 3000, fetch(request)) : fetch(request));
    if (got.status < 500 || !kept) return got;
  } catch {}
  if (kept && page) local.add(resultingClientId);
  return kept || page && await find(at('offline.html')) || Response.error();
}

/* Lưu, lần lượt từng việc dù có nhiều tab cùng nhờ */
let job = Promise.resolve();
const queue = ask => job = job.catch(() => {}).then(() => save(ask));
addEventListener('message', e => e.waitUntil(queue(e.data).catch(() => {}).then(() => tell(true))));
const note = async () => (await (await caches.match(NOTE))?.json()) || { ids: [], files: {} };
// cho các trang đang mở biết đã lưu được những khoá nào. end là đã làm xong việc được nhờ, hoặc phải dừng vì mất mạng
const tell = async end => { const { ids } = await note(); (await clients.matchAll()).forEach(c => c.postMessage({ ids, end })); };
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 4).map(x => x.toString(16).padStart(2, '0')).join('');

async function save(ask) {   // ask là mảng mã khoá, hoặc 'all'
  const list = await within(30000, fetch(at('files.json'), { cache: 'no-cache' }).then(r => r.json())), box = await caches.open('web'), had = await note();
  had.ids = had.ids.filter(id => list[id]);
  // trước hết đưa mọi thứ đã lưu lên cùng một bản mới nhất, rồi mới thêm từng khoá
  for (const group of [['', ...had.ids], ...(ask === 'all' ? Object.keys(list) : ask).filter(id => id && list[id] && !had.ids.includes(id)).map(id => [id])]) {
    const need = group.flatMap(id => Object.entries(list[id])).filter(([f, h]) => had.files[f] !== h);
    // tải đủ cả nhóm rồi mới cất, nên mạng đứt giữa chừng thì bản cũ còn nguyên. Mã băm tính từ chính nội dung vừa tải: web đang đổi dở thì lần sau tải lại
    const got = await within(300000, Promise.all(need.map(async ([f]) => {
      const r = await fetch(at(f), { cache: 'no-cache' }); if (!r.ok) throw f;
      const body = await r.arrayBuffer(), headers = Object.fromEntries(['content-type', 'cache-control'].map(k => [k, r.headers.get(k) || '']));
      return [f, await hash(body), new Response(body, { headers })];
    })));
    for (const [f, h, r] of got) { await box.put(at(f), r); had.files[f] = h; }
    had.ids = [...new Set([...had.ids, ...group.filter(Boolean)])];
    await box.put(NOTE, new Response(JSON.stringify(had))); await tell();
  }
  const live = new Set(['', ...had.ids].flatMap(id => Object.keys(list[id]))), gone = Object.keys(had.files).filter(f => !live.has(f));
  for (const f of gone) { await box.delete(at(f)); delete had.files[f]; }
  if (gone.length) await box.put(NOTE, new Response(JSON.stringify(had)));
}
