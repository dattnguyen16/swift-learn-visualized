// Cảnh riêng của từng bước, vẽ bằng bộ hình trong lib/iso.js. Tên cảnh là <mã chương>-<bước>.
SCENES['bat-dau-1'] = SCENES['tra-cuu-1'] = INFO.cover;

/* Cảnh tĩnh: bước không có v thì phải có một cảnh ở đây */
SCENES['mau-3'] = () => scene(rod([-120, 0], [120, 0], { run: 2 }) + pads(
  pad(-140, 0, 150, 120, 'Trước', at(0, 0, 0, crate('5', C.amber))),
  pad(140, 0, 150, 120, 'Sau', at(0, 0, 0, crate('6', C.sage)), { R: 1 })), '-290 -170 580 340');

/* Cảnh đi theo trace: s là trạng thái ở khung đang xem, h(tên) cho biết giá trị đó vừa đổi */
SCENES['mau-1'] = (s, h) => { const A = [-140, 0], B = [140, 0];
  return [rod(A, B) + pads(pad(...A, 160, 130, 'total', at(0, 0, 0, tower('total', s.total)), { hot: h('total') }), pad(...B, 160, 130, 'cups', '', { R: 1 })),
    [s.cup && item('cup', spot(B), card(s.cup))].filter(Boolean)]; };
SCENES['mau-1'].vb = '-290 -190 580 370';
