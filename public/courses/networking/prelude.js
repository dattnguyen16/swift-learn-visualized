// Khối phụ mà những đoạn code ngắn trong bài dùng tới, mỗi khối cách nhau một dòng trống.
// Nút "Sao chép" và tools/check-code.mjs chỉ lấy khối nào đoạn code cần.
const python = code('python'), bash = code('bash'), cisco = code('cisco'), nft = code('nft');
prelude('python', String.raw`
import socket
import threading
def open_shop(handle):
    # mở một server nhỏ trên máy này, mỗi khách một thread
    server = socket.create_server(("127.0.0.1", 0))
    def loop():
        while True:
            conn, _ = server.accept()
            threading.Thread(target=handle, args=(conn,), daemon=True).start()
    threading.Thread(target=loop, daemon=True).start()
    return server.getsockname()
`);
// bảng nhiều cột: màn hẹp thì mỗi ô tự ghi tên cột ở trước
const grid = (head, rows) => { const h = head.split('|'); return `<div class="wrap"><table class="stack"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td>${i && h[i] ? `<span class="vh">${h[i]}: </span>` : ''}${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
// dòng nguồn ở cuối chương: rfc(9293, 'TCP', …) và src('https://…', 'tên', …)
const pairs = (a, f) => a.reduce((r, x, i) => i % 2 ? r : [...r, f(x, a[i + 1])], []);
const rfcs = (...a) => pairs(a, (n, s) => `<a href="https://www.rfc-editor.org/rfc/rfc${n}.html">RFC ${n}</a> (${s})`);
const links = (...a) => pairs(a, (u, s) => `<a href="${u}">${s}</a>`);
const from = (...l) => `<p>Nguồn: ${l.flat().join(', ')}</p>`;
