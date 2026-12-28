"""Server nhỏ để tập, dùng trong khoá "System design cho dev mobile".

Chạy:   python3 server.py          rồi mở một cửa sổ Terminal khác và gửi curl tới localhost:8080
Dừng:   Ctrl C

Chỉ dùng thư viện có sẵn của Python 3.9 trở lên. Dữ liệu nằm trong bộ nhớ, tắt đi là về như cũ.
Đây là server để học: mã đơn, token đều là số đếm cho dễ đọc, và nó cố ý biết "hỏng" khi bạn yêu cầu.
Đừng dùng cho app thật.
"""
import base64
import hashlib
import json
import re
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

LOCK = threading.Lock()   # mỗi lúc chỉ một request được sửa dữ liệu
ROUTES = []


def route(method, pattern):
    def add(f):
        ROUTES.append((method, re.compile(pattern + "$"), f))
        return f
    return add


class Problem(Exception):
    """Lỗi trả về theo RFC 9457 (chương 9)."""
    def __init__(self, status, kind, title, headers=None, **more):
        self.status, self.headers = status, headers or {}
        self.body = {"type": f"/loi/{kind}", "title": title, "status": status, **more}


class Server(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def reply(self, status, body=None, headers=None):
        data = b"" if body is None else (json.dumps(body, ensure_ascii=False) + "\n").encode()
        # bỏ Date và Server cho kết quả lần nào cũng giống nhau
        self.send_response_only(status, "Unprocessable Content" if status == 422 else None)
        head = {**({"Content-Type": "application/json"} if data else {}), **(headers or {})}
        for k, v in head.items():
            self.send_header(k, str(v))
        if status not in (204, 304):
            self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def body(self):
        try:
            return json.loads(self.raw or b"{}")
        except ValueError:
            raise Problem(400, "json-sai", "Không đọc được JSON")

    def broken(self, before):
        """?hong=… để server cố ý hỏng: trước khi làm, sau khi làm xong, hoặc báo bận."""
        how = self.query.get("hong")
        if before and how == "ban":
            raise Problem(503, "qua-tai", "Server đang quá tải", {"Retry-After": 2})
        if how == ("truoc" if before else "sau"):
            self.close_connection = True
            return True

    def run(self):
        url = urlsplit(self.path)
        self.query = {k: v[0] for k, v in parse_qs(url.query).items()}
        self.raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        try:
            if self.broken(True):
                return
            for method, pattern, f in ROUTES:
                m = pattern.match(url.path)
                if m and method == self.command.replace("HEAD", "GET" if "uploads" not in url.path else "HEAD"):
                    return f(self, *m.groups())
            raise Problem(404, "khong-co", "Không có địa chỉ này")
        except Problem as p:
            self.reply(p.status, p.body, {"Content-Type": "application/problem+json", **p.headers})

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = run


def etag(value):
    return '"' + hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()[:8] + '"'


# chuỗi mờ: app chỉ việc gửi lại nguyên văn, không cần hiểu bên trong (chương 8)
def pack(kind, n):
    return base64.urlsafe_b64encode(f"{kind}:{n}".encode()).decode().rstrip("=")


def unpack(kind, text):
    try:
        name, n = base64.urlsafe_b64decode(text + "=" * (-len(text) % 4)).decode().split(":")
        assert name == kind
        return int(n)
    except (ValueError, AssertionError):
        raise Problem(400, "con-tro-sai", "Con trỏ không hợp lệ")


# ---------- Quán (chương 6, 8, 13) ----------
SHOPS = [
    {"id": 1, "name": "Phở Góc Phố", "open": True, "fee": 15000},
    {"id": 2, "name": "Cơm Tấm Đầu Ngõ", "open": True, "fee": 12000},
    {"id": 3, "name": "Bún Chả Sân Sau", "open": True, "fee": 18000},
    {"id": 4, "name": "Bánh Mì Bến Xe", "open": True, "fee": 10000},
    {"id": 5, "name": "Chè Cuối Tuần", "open": False, "fee": 9000},
]


@route("GET", "/shops")
def shops(r):
    limit, after = int(r.query.get("limit", 20)), r.query.get("after")
    last = unpack("shop", after) if after else 0
    page = [s for s in SHOPS if s["id"] > last][:limit + 1]   # lấy dư một dòng để biết còn trang sau không
    more = len(page) > limit
    page = page[:limit]
    r.reply(200, {"shops": page, "next": pack("shop", page[-1]["id"]) if more else None})


@route("GET", r"/shops/(\d+)")
def shop(r, id):
    found = next((s for s in SHOPS if s["id"] == int(id)), None)
    if not found:
        raise Problem(404, "khong-co-quan", "Không có quán này")
    tag = etag(found)
    cache = {"ETag": tag, "Cache-Control": "max-age=60, stale-while-revalidate=300"}
    if r.headers.get("If-None-Match") == tag:
        return r.reply(304, None, cache)
    r.reply(200, found, cache)


# ---------- Đơn hàng (chương 1, 7, 9, 18) ----------
ORDERS, SAVED, CHANGES = {}, {}, []   # đơn, kết quả theo Idempotency-Key, sổ thay đổi


def note(id, order):
    CHANGES.append((id, order))


@route("POST", "/orders")
def create(r):
    key, order = r.headers.get("Idempotency-Key"), r.body()
    with LOCK:
        if key in SAVED:   # đã làm rồi: trả lại đúng kết quả cũ
            same, status, answer, more = SAVED[key]
            if same != order:
                raise Problem(422, "trung-khoa", "Khoá này đã dùng cho một yêu cầu khác")
            return r.reply(status, answer, {**more, "Idempotent-Replayed": "true"})
        if not order.get("dish"):
            raise Problem(422, "thieu-thong-tin", "Đơn chưa đủ thông tin",
                          errors=[{"pointer": "#/dish", "detail": "Chưa chọn món"}])
        place = next((s for s in SHOPS if s["id"] == order.get("shop")), None)
        if not place or not place["open"]:
            raise Problem(409, "quan-dong-cua", "Quán đang đóng cửa", shop=order.get("shop"))
        id = 88 + len(ORDERS)
        ORDERS[id] = made = {"id": id, "shop": order["shop"], "dish": order["dish"], "status": "moi", "version": 1}
        note(id, made)
        more = {"Location": f"/orders/{id}"}
        if key:
            SAVED[key] = (order, 201, made, more)
    if r.broken(False):   # đơn đã tạo xong nhưng phản hồi không về tới app
        return
    r.reply(201, made, more)


def major(r):
    """Số đứng đầu của phiên bản app. Đổi ra số rồi mới so, vì so bằng chữ thì "10" đứng trước "3" (chương 42)"""
    first = r.headers.get("App-Version", "9").split(".")[0]
    return int(first) if first.isdigit() else 9


def find(id):
    if int(id) not in ORDERS:
        raise Problem(404, "khong-co-don", "Không có đơn này")
    return ORDERS[int(id)]


@route("GET", "/orders")
def orders(r):
    r.reply(200, {"orders": list(ORDERS.values())})


@route("GET", r"/orders/(\d+)")
def order(r, id):
    o, old = find(id), major(r) < 3
    if old:   # app bản 2 chỉ hiểu tên trường cũ (chương 11)
        o = {"id": o["id"], "state": o["status"].upper()}
        return r.reply(200, o, {"Deprecation": "@1767225600", "Sunset": "Fri, 01 Jan 2027 00:00:00 GMT"})
    r.reply(200, o, {"ETag": f'"{o["version"]}"'})


@route("PATCH", r"/orders/(\d+)")
def change(r, id):
    with LOCK:
        o, want = find(id), r.headers.get("If-Match")
        if want and want != f'"{o["version"]}"':   # có người sửa trước rồi (chương 18)
            raise Problem(412, "ban-da-doi", "Đơn đã đổi từ lúc bạn mở", now=o)
        o = {**o, **{k: v for k, v in r.body().items() if k in ("dish", "status", "note")}, "version": o["version"] + 1}
        ORDERS[int(id)] = o
        note(int(id), o)
    r.reply(200, o, {"ETag": f'"{o["version"]}"'})


@route("DELETE", r"/orders/(\d+)")
def remove(r, id):
    with LOCK:
        if ORDERS.pop(int(id), None):
            note(int(id), None)
    r.reply(204)


# ---------- Đăng nhập (chương 10) ----------
GRACE = 2          # giây: token vừa đổi xong mà gửi lại thì vẫn nhận, phòng khi phản hồi bị rớt
TOKENS = {}        # refresh token -> {"next": cặp mới, "at": lúc đổi}
COUNT = [0]


def pair():
    COUNT[0] += 1
    TOKENS[f"r{COUNT[0]}"] = {"next": None, "at": 0}
    return {"access": f"a{COUNT[0]}", "refresh": f"r{COUNT[0]}", "expires_in": 900}


@route("POST", "/login")
def login(r):
    with LOCK:
        r.reply(200, pair())


@route("POST", "/token/refresh")
def refresh(r):
    with LOCK:
        t = TOKENS.get(r.body().get("refresh"))
        if t and not t["next"]:
            t["next"], t["at"] = pair(), time.time()
        elif t and time.time() - t["at"] < GRACE:
            pass   # vừa đổi xong: có lẽ app chưa nhận được phản hồi, trả lại đúng cặp đó
        else:
            TOKENS.clear()   # token cũ quay lại sau thời gian ân hạn: coi như bị lộ, thu hồi hết
            raise Problem(401, "dang-nhap-lai", "Phiên đã bị thu hồi")
        answer = t["next"]
    if r.broken(False):
        return
    r.reply(200, answer)


# ---------- Tải lên nối tiếp (chương 15) ----------
UPLOADS = {}


@route("POST", "/uploads")
def start_upload(r):
    id = len(UPLOADS) + 1
    UPLOADS[id] = bytearray(r.raw)
    r.reply(201, None, {"Location": f"/uploads/{id}", "Upload-Offset": len(UPLOADS[id])})


@route("HEAD", r"/uploads/(\d+)")
def upload_state(r, id):
    r.reply(204, None, {"Upload-Offset": len(UPLOADS[int(id)]), "Cache-Control": "no-store"})


@route("PATCH", r"/uploads/(\d+)")
def upload_more(r, id):
    have, at = UPLOADS[int(id)], int(r.headers.get("Upload-Offset", -1))
    if at != len(have):
        raise Problem(409, "sai-vi-tri", "Vị trí không khớp với phần server đang có", have=len(have))
    have.extend(r.raw)
    if r.broken(False):   # đã nhận đủ khúc này nhưng app không hay
        return
    r.reply(204, None, {"Upload-Offset": len(have)})


# ---------- Đồng bộ (chương 17) ----------
@route("GET", "/changes")
def changes(r):
    since = unpack("sync", r.query["since"]) if "since" in r.query else 0
    latest = {id: o for id, o in CHANGES[since:]}   # mỗi đơn chỉ gửi bản mới nhất
    r.reply(200, {"changed": [o for o in latest.values() if o], "deleted": [id for id, o in latest.items() if not o],
                  "token": pack("sync", len(CHANGES))})


# ---------- Nhận tin mới (chương 19) ----------
STEPS = ["da-nhan", "dang-nau", "dang-giao", "da-giao"]


@route("GET", "/events")
def events(r):
    start = int(r.headers.get("Last-Event-ID", 0))
    r.send_response_only(200)
    r.send_header("Content-Type", "text/event-stream")
    r.send_header("Connection", "close")
    r.end_headers()
    for i, s in list(enumerate(STEPS, 1))[start:start + 2]:   # gửi hai tin rồi ngắt, để bạn thử nối lại
        r.wfile.write(f"id: {i}\nevent: status\ndata: {s}\n\n".encode())
        r.wfile.flush()
        time.sleep(0.1)
    r.close_connection = True


# ---------- Việc kéo dài (chương 31) ----------
EXPORTS = {}


@route("POST", "/exports")
def start_export(r):
    id = len(EXPORTS) + 1
    EXPORTS[id] = 0
    r.reply(202, {"id": id, "state": "dang-lam"}, {"Location": f"/exports/{id}", "Retry-After": 3})


@route("GET", r"/exports/(\d+)")
def export(r, id):
    # server thật thì có worker làm ở phía sau. Ở đây mỗi lần bạn hỏi là làm thêm được một nửa, cho khỏi phải đợi
    n = EXPORTS[int(id)] = EXPORTS[int(id)] + 1
    if n < 2:
        r.reply(200, {"id": int(id), "state": "dang-lam", "done": 2000, "total": 4000}, {"Retry-After": 3})
    else:
        r.reply(200, {"id": int(id), "state": "xong", "url": f"/files/hoa-don-{id}.pdf"})


# ---------- Giới hạn số request (chương 37) và cấu hình từ xa (chương 42) ----------
BUCKET = {"left": 3.0, "at": time.time()}


@route("GET", "/search")
def search(r):
    with LOCK:
        now = time.time()
        BUCKET["left"], BUCKET["at"] = min(3.0, BUCKET["left"] + (now - BUCKET["at"]) * 0.5), now
        if BUCKET["left"] < 1:
            raise Problem(429, "qua-nhieu", "Bạn tìm hơi nhanh", {"Retry-After": 2})
        BUCKET["left"] -= 1
    q = r.query.get("q", "").lower()
    r.reply(200, {"shops": [s["name"] for s in SHOPS if q in s["name"].lower()]})


@route("GET", "/config")
def config(r):
    old = major(r) < 3
    r.reply(200, {"must_update": old, "flags": {"live_map": not old, "voucher": False}, "poll_seconds": 30})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    server = ThreadingHTTPServer(("127.0.0.1", port), Server)
    server.daemon_threads = True
    print(f"Đang chạy ở localhost:{server.server_address[1]}, bấm Ctrl C để dừng", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
