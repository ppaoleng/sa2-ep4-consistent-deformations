// ตัวช่วยวาด SVG
const D = {
  svg: (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`,
  line: (x1, y1, x2, y2, c = 'mem') => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`,
  text: (x, y, s, c = '', a = 'middle') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`,
  path: (pts, c) => `<path class="${c}" d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}"/>`,
  arrow(x1, y1, x2, y2, c = 'load') {
    const l = Math.hypot(x2 - x1, y2 - y1);
    if (l < 1) return '';
    const ux = (x2 - x1) / l, uy = (y2 - y1) / l, h = Math.min(10, l), bx = x2 - ux * h, by = y2 - uy * h;
    return `<g class="${c}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}"/><path d="M${x2} ${y2}L${bx - uy * 5} ${by + ux * 5}L${bx + uy * 5} ${by - ux * 5}Z"/></g>`;
  },
  hatch(x, y, dir) {
    let s = '';
    if (dir === 'down') {
      s = D.line(x - 16, y, x + 16, y, 'sup');
      for (let i = -12; i <= 16; i += 7) s += D.line(x + i, y, x + i - 6, y + 7, 'sup');
    } else {
      const k = dir === 'left' ? -1 : 1;
      s = D.line(x, y - 18, x, y + 18, 'sup');
      for (let i = -15; i <= 18; i += 7) s += D.line(x, y + i, x + 7 * k, y + i - 6, 'sup');
    }
    return s;
  },
  support(x, y, type) {
    const tri = (b) => `<path class="sup" d="M${x} ${y}L${x - 10} ${b}H${x + 10}Z"/>`;
    if (type === 'pin') return tri(y + 17) + D.hatch(x, y + 17, 'down');
    if (type === 'roller') return tri(y + 13) + `<circle class="sup" cx="${x - 5}" cy="${y + 17}" r="3.6"/><circle class="sup" cx="${x + 5}" cy="${y + 17}" r="3.6"/>` + D.hatch(x, y + 21, 'down');
    if (type === 'fixed') return D.hatch(x, y, 'down');
    if (type === 'wallL') return D.hatch(x, y, 'left');
    return D.hatch(x, y, 'right');
  },
  udl(x1, x2, y, label, c = 'load') {
    let s = D.line(x1, y - 30, x2, y - 30, c);
    const n = Math.max(6, Math.round((x2 - x1) / 36));
    for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n; s += D.arrow(x, y - 30, x, y - 4, c); }
    return s + D.text((x1 + x2) / 2, y - 38, label, 't-l');
  },
  // โมเมนต์: โค้งทางซ้ายของจุด (x,y) ทิศทวนเข็มนาฬิกา
  moment(x, y, label, c = 'react') {
    return `<path class="${c}" style="fill:none" d="M${x - 8} ${y - 24}A26 26 0 0 0 ${x - 8} ${y + 24}"/>` +
      D.arrow(x - 16, y + 22, x - 6, y + 25, c) + D.text(x - 24, y - 30, label, c === 'unit' ? 't-u' : 't-r', 'middle');
  },
  dim(x1, x2, y, label) {
    return D.arrow((x1 + x2) / 2, y, x1, y, 'dim') + D.arrow((x1 + x2) / 2, y, x2, y, 'dim') +
      D.line(x1, y - 7, x1, y + 7, 'dim') + D.line(x2, y - 7, x2, y + 7, 'dim') + D.text((x1 + x2) / 2, y + 17, label, 't-s');
  },
  // พื้นที่ใต้กราฟ fn(x) จาก 0..L
  area(X, y0, L, fn, k, c) {
    const pts = [[X(0), y0]];
    for (let i = 0; i <= 60; i++) { const x = L * i / 60; pts.push([X(x), y0 - fn(x) * k]); }
    pts.push([X(L), y0]);
    return D.path(pts, c);
  },
  curve(X, y0, L, fn, k, c = 'defl') {
    const pts = [];
    for (let i = 0; i <= 120; i++) { const x = L * i / 120; pts.push([X(x), y0 - fn(x) * k]); }
    return D.path(pts, c);
  },
};
// ตัดศูนย์ท้ายเฉพาะส่วนทศนิยม (40 ต้องยังเป็น 40)
const fmt = (v, n = 2) => {
  const s = (Math.abs(v) < 0.5 * 10 ** -n ? 0 : v).toFixed(n);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};
