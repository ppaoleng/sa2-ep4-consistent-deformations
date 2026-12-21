// สูตรคำนวณทั้งหมดของบทเรียน: y บวก = โก่งขึ้น และค่าการโก่งที่คืนคือ EI·y
const SM = (() => {
  const ssPoint = (L, P, a, x) => x <= a
    ? -P * (L - a) * x * (L * L - (L - a) ** 2 - x * x) / (6 * L)
    : -P * a * (L - x) * (L * L - a * a - (L - x) ** 2) / (6 * L);
  const ssUDL = (L, w, x) => -w * x * (L ** 3 - 2 * L * x * x + x ** 3) / 24;
  const ssMomentA = (L, M, x) => M * x * (L - x) * (2 * L - x) / (6 * L);
  const canPoint = (P, a, x) => x <= a ? -P * x * x * (3 * a - x) / 6 : -P * a * a * (3 * x - a) / 6;
  const canUDL = (L, w, x) => -w * x * x * (6 * L * L - 4 * L * x + x * x) / 24;

  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-9) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const k = M[r][c] / M[c][c];
        for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j];
      }
    }
    return M.map((r, i) => r[n] / r[i]);
  }

  // คาน ABC: เลือก By เป็น redundant, loads = [[P, a], ...]
  function twoSpan(L, xB, loads) {
    const d0 = loads.reduce((s, [P, a]) => s + ssPoint(L, P, a, xB), 0);
    const f = ssPoint(L, -1, xB, xB);
    const By = -d0 / f;
    const total = loads.reduce((s, [P]) => s + P, 0);
    const Cy0 = loads.reduce((s, [P, a]) => s + P * a / L, 0);
    const Ay0 = total - Cy0, AyB = -(L - xB) / L, CyB = -xB / L;
    return { d0, f, By, Ay0, Cy0, AyB, CyB, Ay: Ay0 + AyB * By, Cy: Cy0 + CyB * By };
  }

  // คาน 4 ช่วงเท่ากัน รับ w: redundant R1 R2 R3 ที่ B C D (DI = 3)
  function fourSpan(l, w) {
    const Lt = 4 * l, xs = [l, 2 * l, 3 * l];
    const d0 = xs.map(x => ssUDL(Lt, w, x));
    const F = xs.map(xi => xs.map(xj => ssPoint(Lt, -1, xj, xi)));
    const R = solve(F, d0.map(v => -v));
    const Ay = w * Lt / 2 - R.reduce((s, r, i) => s + r * (Lt - xs[i]) / Lt, 0);
    const Ey = w * Lt / 2 - R.reduce((s, r, i) => s + r * xs[i] / Lt, 0);
    return { Lt, xs, d0, F, R, Ay, Ey };
  }

  // เสถียรภาพของคาน: ต้องกันแนวราบได้ และ stiffness matrix ต้องไม่ singular
  function beamStable(len, supports, hinges) {
    if (!supports.some(s => s.type === 'pin' || s.type === 'fixed')) return false;
    const xs = [...new Set([0, len, ...supports.map(s => s.x), ...hinges])].sort((a, b) => a - b);
    let n = 0;
    const v = xs.map(() => n++);
    const th = xs.map(x => { const l = n++; return hinges.includes(x) ? [l, n++] : [l, l]; });
    const K = Array.from({ length: n }, () => Array(n).fill(0));
    for (let e = 0; e < xs.length - 1; e++) {
      const h = xs[e + 1] - xs[e], d = [v[e], th[e][1], v[e + 1], th[e + 1][0]];
      const k = [[12, 6 * h, -12, 6 * h], [6 * h, 4 * h * h, -6 * h, 2 * h * h],
        [-12, -6 * h, 12, -6 * h], [6 * h, 2 * h * h, -6 * h, 4 * h * h]];
      d.forEach((i, a) => d.forEach((j, b) => { K[i][j] += k[a][b] / h ** 3; }));
    }
    const fixedDof = new Set();
    supports.forEach(s => {
      const i = xs.indexOf(s.x);
      fixedDof.add(v[i]);
      if (s.type === 'fixed') th[i].forEach(t => fixedDof.add(t));
    });
    const free = [...Array(n).keys()].filter(i => !fixedDof.has(i));
    return solve(free.map(i => free.map(j => K[i][j])), free.map(() => 1)) !== null;
  }

  return { ssPoint, ssUDL, ssMomentA, canPoint, canUDL, solve, twoSpan, fourSpan, beamStable };
})();
if (typeof module !== 'undefined') module.exports = SM;
