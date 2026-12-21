const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// แอนิเมชัน 0→1 (ยกเลิกตัวเก่าตาม key)
const timers = {};
function animate(key, ms, fn) {
  cancelAnimationFrame(timers[key]);
  if (still || document.hidden) return fn(1);
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms));
    fn(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    if (t < 1) timers[key] = requestAnimationFrame(step);
  };
  timers[key] = requestAnimationFrame(step);
}
function tabs(el, names, onPick) {
  el.innerHTML = names.map(n => `<button type="button">${n}</button>`).join('');
  const pick = i => { [...el.children].forEach((b, k) => b.classList.toggle('on', k === i)); onPick(i); };
  [...el.children].forEach((b, i) => { b.onclick = () => pick(i); });
  pick(0);
}
function sliders(el, defs, state, onChange) {
  el.innerHTML = defs.map(d => `<label>${d.label} <output></output><input type="range" data-k="${d.k}" min="${d.min}" max="${d.max}" step="${d.step}"></label>`).join('');
  const sync = () => el.querySelectorAll('input').forEach((inp, i) => {
    inp.value = state[defs[i].k];
    inp.previousElementSibling.textContent = fmt(state[defs[i].k], 2) + ' ' + defs[i].unit;
  });
  el.oninput = e => { state[e.target.dataset.k] = +e.target.value; sync(); onChange(); };
  sync();
  return sync;
}

/* ---------- hero ---------- */
(() => {
  const X = x => 60 + x * 80;
  const draw = k => {
    $('#heroFig').innerHTML = D.svg(600, 150,
      D.udl(X(0), X(6), 70, 'w') + D.line(X(0), 70, X(6), 70) + D.hatch(X(0), 70, 'left') + D.support(X(6), 70, 'roller') +
      D.curve(X, 70, 6, x => SM.canUDL(6, 1, x) + SM.canPoint(-2.25 * k, 6, x), 0.34, k > 0.97 ? 'defl good' : 'defl') +
      D.arrow(X(6), 70 + 70 * k + 26, X(6), 98, 'react') + D.text(X(6) - 34, 130, 'By', 't-r'), 'คานยื่นถูกดันปลายกลับด้วยแรง By');
  };
  let t0 = null;
  if (still) return draw(1);
  draw(0);
  const loop = now => {
    t0 ??= now;
    const p = ((now - t0) / 4200) % 1;
    if (window.scrollY < 600) draw(Math.min(1, Math.max(0, (p - 0.2) / 0.5)));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

/* ---------- ตัวจำลองถอดฐานรองรับ ---------- */
(() => {
  const pos = [0, 4, 8, 12], names = 'ABCD', X = x => 70 + x * 46.6;
  let sup, hinge;
  const reset = () => { sup = ['pin', 'roller', 'roller', 'none']; hinge = false; draw(); };
  function draw() {
    const list = pos.map((x, i) => ({ x, type: sup[i] })).filter(s => s.type !== 'none');
    let s = D.line(X(0), 70, X(12), 70);
    pos.forEach((x, i) => {
      const t = sup[i];
      if (t !== 'none') s += D.support(X(x), 70, t === 'fixed' ? (i ? 'wallR' : 'wallL') : t);
      else s += `<circle cx="${X(x)}" cy="88" r="12" class="ghost"/>`;
      s += D.text(X(x), 52, names[i]) + D.text(X(x), 128, t === 'none' ? 'ไม่มี' : t, 't-s') +
        `<rect data-i="${i}" x="${X(x) - 40}" y="30" width="80" height="110" fill="transparent"/>`;
    });
    if (hinge) s += `<circle class="hinge" cx="${X(6)}" cy="70" r="7"/>` + D.text(X(6), 52, 'hinge', 't-s');
    $('#diLab').innerHTML = D.svg(700, 145, s, 'คานสำหรับทดลองเปลี่ยนฐานรองรับ');
    const r = list.reduce((a, q) => a + { roller: 1, pin: 2, fixed: 3 }[q.type], 0), ec = hinge ? 1 : 0, di = r - 3 - ec;
    const stable = SM.beamStable(12, list, hinge ? [6] : []);
    let verdict;
    if (!stable) verdict = `<span class="bad">ไม่เสถียร (Unstable)${di >= 0 ? ' ถึง DI จะไม่ติดลบ การจัดฐานยังปล่อยให้คานขยับได้' : ''}</span>`;
    else if (di === 0) verdict = '<span class="ok">Determinate: สมการสมดุลพอ</span>';
    else verdict = `<span style="color:var(--blue)">Indeterminate ดีกรี ${di}: ต้องหาสมการเพิ่มอีก ${di} สมการ</span>`;
    $('#diOut').innerHTML = `r = ${r}, e<sub>c</sub> = ${ec} → DI<sub>e</sub> = ${r} − (3 + ${ec}) = <b>${di}</b><div class="big">${verdict}</div>`;
    $('#hingeBtn').textContent = hinge ? 'เอา internal hinge ออก' : 'ใส่ internal hinge';
  }
  $('#diLab').onclick = e => {
    const i = e.target.dataset?.i;
    if (i === undefined) return;
    const cycle = (i === '0' || i === '3') ? ['none', 'roller', 'pin', 'fixed'] : ['none', 'roller', 'pin'];
    sup[i] = cycle[(cycle.indexOf(sup[i]) + 1) % cycle.length];
    draw();
  };
  $('#hingeBtn').onclick = () => { hinge = !hinge; draw(); };
  $('#diReset').onclick = reset;
  reset();
})();

/* ---------- แกลเลอรีตัวอย่าง DI ---------- */
function figDI(f) {
  let s = '';
  const N = f.nodes;
  f.members.forEach(([a, b], i) => {
    let [x1, y1] = N[a], [x2, y2] = N[b];
    if (f.rollerJoint && a === 2) { y1 -= 9; y2 -= 9; }
    s += `<line class="mem" style="animation-delay:${i * 0.05}s" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  });
  f.sup.forEach(([n, type]) => {
    let [x, y] = N[n];
    if (f.rollerJoint && n === 3) y -= 9;
    s += D.support(x, y, type);
    s += '<g class="rx">';
    const up = type === 'wallL' || type === 'wallR' || type === 'fixed';
    s += D.arrow(x, y + (up ? 34 : 50), x, y + (up ? 6 : 24), 'react');
    if (type !== 'roller') s += type === 'wallR' ? D.arrow(x + 34, y, x + 6, y, 'react') : D.arrow(x - 34, y, x - 6, y, 'react');
    if (up) s += `<path class="react" style="fill:none" d="M${x - 12} ${y - 14}A18 18 0 0 1 ${x + 12} ${y - 14}"/>` + D.arrow(x + 7, y - 19, x + 13, y - 12, 'react');
    s += '</g>';
  });
  if (f.cat !== 'beam') N.forEach(([x, y], i) => { s += `<circle class="joint" style="animation-delay:${i * 0.07}s" cx="${x}" cy="${y}" r="3.5"/>`; });
  f.hinges.forEach(n => {
    let [x, y] = N[n];
    if (f.rollerJoint) y -= 4.5;
    s += `<circle class="hinge" cx="${x}" cy="${y}" r="5.5"/>` +
      D.text(x, y - 13, f.rollerJoint ? 'internal roller' : f.cat === 'truss' ? 'ΣM = 0' : 'hinge', 't-s hinge-label');
  });
  return D.svg(360, 195, s, f.title);
}
function calcDI(f) {
  const L = [`DI<sub>e</sub> = r − (3 + e<sub>c</sub>) = ${f.r} − (3 + ${f.ec}) = <b>${f.die}</b>`];
  if (f.cat === 'truss') L.push(`DI = (m + r) − 2j = (${f.m} + ${f.r}) − 2(${f.j}) = <b>${f.di}</b>`);
  if (f.cat === 'frame') L.push(`DI = (3m + r) − (3j + e<sub>c</sub>) = (3×${f.m} + ${f.r}) − (3×${f.j} + ${f.ec}) = <b>${f.di}</b>`);
  let v;
  if (f.di < 0) v = 'โครงสร้างไม่มีเสถียรภาพ (Unstable)';
  else if (f.di === 0) v = 'Determinate';
  else if (f.cat === 'beam') v = 'Externally indeterminate';
  else if (f.die <= 0) v = 'Internally indeterminate';
  else v = f.di > f.die ? 'Externally and internally indeterminate' : 'Externally indeterminate';
  L.push(`<span class="${f.di < 0 ? 'bad' : 'ok'}"><b>→ ${v}</b></span>`);
  return L.map((t, i) => `<p style="animation-delay:${i * 0.35}s">${t}</p>`).join('');
}
tabs($('#diTabs'), ['คาน / internal hinge', 'โครงข้อหมุน (Truss)', 'โครงข้อแข็ง (Frame)'], i => {
  const cat = ['beam', 'truss', 'frame'][i], figs = DI_FIGS.filter(f => f.cat === cat);
  const keys = { beam: ['r', 'ec'], truss: ['r', 'm', 'j'], frame: ['r', 'm', 'j', 'ec'] }[cat];
  $('#diGallery').innerHTML = figs.map(f => `<div class="card"><h4>${f.title}</h4><div class="fig">${figDI(f)}</div>
    <div class="chips">${keys.map(k => `<button type="button" data-k="${k}">${k === 'ec' ? 'e<sub>c</sub>' : k}</button>`).join('')}</div>
    <button type="button" class="btn ghost show">ดูวิธีคิด</button><div class="calc"></div></div>`).join('');
  $('#diGallery').querySelectorAll('.card').forEach((card, n) => {
    const f = figs[n];
    card.querySelectorAll('.chips button').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.k, on = !b.classList.contains('on');
        card.classList.toggle('hl-' + k, on);
        b.classList.toggle('on', on);
        b.innerHTML = (k === 'ec' ? 'e<sub>c</sub>' : k) + (on ? ' = ' + f[k] : '');
      };
    });
    card.querySelector('.show').onclick = e => {
      const c = card.querySelector('.calc');
      c.innerHTML = c.innerHTML ? '' : calcDI(f);
      e.target.textContent = c.innerHTML ? 'ซ่อนวิธีคิด' : 'ดูวิธีคิด';
    };
  });
});

/* ---------- หลักการ: คาน ABC ---------- */
(() => {
  const L = 8, xB = 4, X = x => 80 + x * 67.5, Y = 130;
  const S = { P1: 40, a1: 2, P2: 30, a2: 6 };
  let mode = 0, grow = 1;
  const kBy = $('#kBy');
  function draw() {
    const loads = [[S.P1, S.a1], [S.P2, S.a2]], r = SM.twoSpan(L, xB, loads);
    const y0 = x => SM.ssPoint(L, S.P1, S.a1, x) + SM.ssPoint(L, S.P2, S.a2, x);
    const fu = x => SM.ssPoint(L, -1, xB, x);
    const scale = 62 / Math.max(120, ...[1, 2, 3, 4, 5, 6, 7].map(x => Math.abs(y0(x))));
    const k = +kBy.value;
    const hasLoad = mode === 0 || mode === 2 || mode === 4;
    const realB = mode === 0;
    let s = D.line(X(0), Y, X(L), Y) + D.support(X(0), Y, 'pin') + D.support(X(L), Y, 'roller');
    s += D.text(X(0) - 14, Y - 8, 'A') + D.text(X(xB) + 14, Y - 8, 'B') + D.text(X(L) + 14, Y - 8, 'C');
    if (realB) s += D.support(X(xB), Y, 'roller');
    if (hasLoad) loads.forEach(([P, a], i) => {
      const h = 34 + P * 0.5;
      if (P > 0) s += D.arrow(X(a), Y - h, X(a), Y - 3) + D.text(X(a), Y - h - 8, `P${'₁₂'[i]} = ${fmt(P, 0)} kN`, 't-l');
    });
    let out = '';
    const react = (x, v, name, dx = 0) => D.arrow(X(x) + dx, v >= 0 ? Y + 92 : Y + 40, X(x) + dx, v >= 0 ? Y + 40 : Y + 92, 'react') +
      D.text(X(x) + dx, Y + 110, `${name} = ${fmt(v)}`, 't-r');
    if (mode === 0) {
      s += D.curve(X, Y, L, x => (y0(x) + r.By * fu(x)) * grow, scale * 2.5);
      s += react(0, r.Ay, 'Ay') + react(xB, r.By, 'By') + react(L, r.Cy, 'Cy') + D.arrow(X(0) - 60, Y, X(0) - 6, Y, 'react') + D.text(X(0) - 12, Y + 24, 'Ax = 0', 't-r', 'end');
      out = `<b>(ก) คานจริง</b> DI = 4 − 3 = 1 มีแรงไม่ทราบค่า 4 ตัว (A<sub>x</sub>, A<sub>y</sub>, B<sub>y</sub>, C<sub>y</sub>) แต่สมการสมดุลมี 3 สมการ`;
    } else if (mode === 1) {
      s += `<circle class="ghost" cx="${X(xB)}" cy="${Y + 16}" r="15"/>` + D.text(X(xB), Y + 52, 'ถอดฐาน B', 't-s');
      out = `<b>(ข) Primary beam</b> ถอด B<sub>y</sub> ออก (redundant) เหลือคานช่วงเดียวที่ determinate`;
    } else if (mode === 2) {
      s += D.curve(X, Y, L, x => y0(x) * grow, scale) + D.arrow(X(xB), Y, X(xB), Y - r.d0 * scale * grow, 'load') + D.text(X(xB) + 40, Y - r.d0 * scale * grow / 2 + 6, '∆B0', 't-l');
      s += react(0, r.Ay0, 'Ay0') + react(L, r.Cy0, 'Cy0');
      out = `<b>(ง) แรงภายนอกบน primary</b> B โก่งลง <div class="big">∆<sub>B0</sub> = ${fmt(r.d0, 1)} / EI</div>ค่าลบคือโก่งลง`;
    } else if (mode === 3) {
      const sc = 55 / r.f;
      s += D.curve(X, Y, L, x => fu(x) * grow, sc) + D.arrow(X(xB), Y + 60, X(xB), Y + 4, 'unit') + D.text(X(xB) + 24, Y + 50, '1 kN', 't-u');
      s += D.text(X(xB) + 40, Y - 30, 'f<tspan dy="4" font-size="70%">BB</tspan>', 't-u') + react(0, r.AyB, 'AyB') + react(L, r.CyB, 'CyB');
      out = `<b>(จ) แรง 1 หน่วยที่ B</b> B โก่งขึ้น <div class="big">f<sub>BB</sub> = ${fmt(r.f, 3)} / EI ต่อ 1 kN</div>แรงจริงคือ B<sub>y</sub> จึงคูณผลนี้ด้วย B<sub>y</sub>`;
    } else {
      const By = k * r.By, dB = r.d0 + r.f * By, good = Math.abs(dB) <= Math.abs(r.d0) * 0.015;
      s += D.curve(X, Y, L, y0, scale, 'ghost') + D.curve(X, Y, L, x => y0(x) + By * fu(x), scale, good ? 'defl good' : 'defl');
      const tip = Y - dB * scale;
      if (By > 0.01) s += D.arrow(X(xB), tip + 24 + By * 0.6, X(xB), tip + 3, 'react') + D.text(X(xB) + 12, tip + 34, `By = ${fmt(By, 1)}`, 't-r', 'start');
      out = `∆<sub>B</sub> = ∆<sub>B0</sub> + f<sub>BB</sub>·B<sub>y</sub> = ${fmt(r.d0, 1)} + ${fmt(r.f, 3)} × ${fmt(By, 2)} = <b>${fmt(dB, 1)}</b> / EI` +
        (good ? `<div class="big ok">∆<sub>B</sub> ≈ 0 สอดคล้องกับของจริง → B<sub>y</sub> = ${fmt(r.By)} kN, A<sub>y</sub> = ${fmt(r.Ay)} kN, C<sub>y</sub> = ${fmt(r.Cy)} kN</div>`
          : `<div class="big bad">${dB < 0 ? 'ยังดันไม่พอ B ยังต่ำกว่าฐาน' : 'ดันเกินไป B ลอยสูงกว่าฐาน'}</div>`);
    }
    $('#cFig').innerHTML = D.svg(700, 250, s, 'คาน ABC และการโก่ง');
    $('#cText').innerHTML = out;
    $('#cBy output').textContent = fmt(k * r.By, 2) + ' kN';
  }
  const enter = () => animate('c', 900, t => { grow = t; draw(); });
  tabs($('#cTabs'), ['(ก) คานจริง', '(ข) Primary', '(ง) ∆B0', '(จ) f<sub>BB</sub>','(ค) ซ้อนผล ∆B = 0'], i => {
    mode = i; $('#cBy').hidden = i !== 4; kBy.value = 0; cancelAnimationFrame(timers.cp); enter();
  });
  sliders($('#cCtl'), [
    { k: 'P1', label: 'ขนาด P₁', unit: 'kN', min: 0, max: 100, step: 5 }, { k: 'a1', label: 'ตำแหน่ง P₁', unit: 'm', min: 0.2, max: 7.8, step: 0.1 },
    { k: 'P2', label: 'ขนาด P₂', unit: 'kN', min: 0, max: 100, step: 5 }, { k: 'a2', label: 'ตำแหน่ง P₂', unit: 'm', min: 0.2, max: 7.8, step: 0.1 },
  ], S, draw);
  kBy.oninput = () => { cancelAnimationFrame(timers.cp); draw(); };
  $('#cPlay').onclick = () => animate('cp', 2600, t => { kBy.value = t; draw(); });
  // ลากแรง
  const box = $('#cFig');
  let drag = null;
  const xOf = e => {
    const svg = box.querySelector('svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return Math.min(7.8, Math.max(0.2, Math.round((p.x - 80) / 67.5 * 10) / 10));
  };
  const move = e => {
    if (!drag) return;
    S[drag] = xOf(e);
    $('#cCtl').querySelectorAll('input').forEach(inp => {
      if (inp.dataset.k === drag) { inp.value = S[drag]; inp.previousElementSibling.textContent = fmt(S[drag]) + ' m'; }
    });
    draw();
  };
  box.onpointerdown = e => {
    if (mode === 1 || mode === 3) return;
    const x = xOf(e);
    drag = Math.abs(x - S.a1) <= Math.abs(x - S.a2) ? 'a1' : 'a2';
    box.setPointerCapture(e.pointerId);
    move(e);
  };
  box.onpointermove = move;
  box.onpointerup = box.onpointercancel = () => { drag = null; };
})();

/* ---------- DI = 3 ---------- */
(() => {
  const S = { l: 4, w: 10 };
  let mode = 0, grow = 1;
  function draw() {
    const r = SM.fourSpan(S.l, S.w), Lt = r.Lt, X = x => 60 + x / Lt * 580, Y = 90;
    const y0 = x => SM.ssUDL(Lt, S.w, x), unit = j => x => SM.ssPoint(Lt, -1, r.xs[j], x);
    const sum = k => x => y0(x) + k.reduce((a, v, j) => a + v * r.R[j] * unit(j)(x), 0);
    const sc = 80 / Math.abs(y0(Lt / 2));
    const loadOn = mode === 0 || mode >= 4;
    let s = D.line(X(0), Y, X(Lt), Y) + D.support(X(0), Y, 'pin') + D.support(X(Lt), Y, 'roller');
    'ABCDE'.split('').forEach((n, i) => { s += D.text(X(i * S.l) + 13, Y - 8, n); });
    if (mode === 0) r.xs.forEach(x => { s += D.support(X(x), Y, 'roller'); });
    if (loadOn) s += D.udl(X(0), X(Lt), Y - 12, `w = ${S.w} kN/m`);
    let out;
    if (mode === 0) {
      s += D.curve(X, Y, Lt, x => sum([1, 1, 1])(x) * grow, sc * 8);
      out = `<b>คานจริง</b> A<sub>y</sub> = ${fmt(r.Ay)}, B<sub>y</sub> = ${fmt(r.R[0])}, C<sub>y</sub> = ${fmt(r.R[1])}, D<sub>y</sub> = ${fmt(r.R[2])}, E<sub>y</sub> = ${fmt(r.Ey)} kN (รูปโก่งขยายพิเศษ)`;
    } else if (mode <= 3) {
      const j = mode - 1, m = Math.max(...r.xs.map((x, k) => r.F[k][j]));
      s += D.curve(X, Y, Lt, x => unit(j)(x) * grow, 55 / m) + D.arrow(X(r.xs[j]), Y + 70, X(r.xs[j]), Y + 4, 'unit') + D.text(X(r.xs[j]), Y + 86, `R${'₁₂₃'[j]} = 1`, 't-u');
      out = `<b>แรง 1 หน่วยที่ ${'BCD'[j]}</b> × R<sub>${j + 1}</sub><div class="big">${r.xs.map((x, k) => `f<sub>${k + 1}${j + 1}</sub> = ${fmt(r.F[k][j])}`).join(', ')} (/EI)</div>`;
    } else {
      const k = mode === 4 ? [0, 0, 0] : [grow, grow, grow];
      const done = mode === 5 && grow > 0.99;
      if (mode === 5) {
        s += D.curve(X, Y, Lt, y0, sc, 'ghost');
        r.xs.forEach((x, j) => { if (grow > 0.02) s += D.arrow(X(x), Y - sum(k)(x) * sc + 20 + r.R[j] * grow * 0.7, X(x), Y - sum(k)(x) * sc + 3, 'react') + D.text(X(x) + 4, 225, `R${'₁₂₃'[j]} = ${fmt(r.R[j] * grow, 1)}`, 't-r'); });
      }
      s += D.curve(X, Y, Lt, x => sum(k)(x) * (mode === 4 ? grow : 1), sc, done ? 'defl good' : 'defl');
      out = mode === 4 ? `<b>แรง w บน primary</b><div class="big">∆<sub>10</sub> = ${fmt(r.d0[0], 0)}, ∆<sub>20</sub> = ${fmt(r.d0[1], 0)}, ∆<sub>30</sub> = ${fmt(r.d0[2], 0)} (/EI)</div>`
        : `<b>ใส่ R₁ R₂ R₃ พร้อมกัน</b> แก้ 3 สมการ (2.11)-(2.13)<div class="big ${done ? 'ok' : ''}">R₁ = ${fmt(r.R[0])}, R₂ = ${fmt(r.R[1])}, R₃ = ${fmt(r.R[2])} kN${done ? ' → ∆₁ = ∆₂ = ∆₃ = 0' : ''}</div>`;
    }
    $('#mFig').innerHTML = D.svg(700, 235, s, 'คานต่อเนื่องสี่ช่วง');
    $('#mText').innerHTML = out;
  }
  const enter = () => animate('m', mode === 5 ? 2400 : 900, t => { grow = t; draw(); });
  tabs($('#mTabs'), ['คานจริง', 'w → ∆i0', 'R₁ = 1', 'R₂ = 1', 'R₃ = 1', '▶ ซ้อนผล'], i => { mode = [0, 4, 1, 2, 3, 5][i]; enter(); });
  sliders($('#mCtl'), [
    { k: 'w', label: 'น้ำหนักแผ่ w', unit: 'kN/m', min: 2, max: 30, step: 1 }, { k: 'l', label: 'ความยาวช่วงละ L', unit: 'm', min: 2, max: 8, step: 0.5 },
  ], S, () => { cancelAnimationFrame(timers.m); grow = 1; draw(); });
})();

/* ---------- 5 ขั้นตอน ---------- */
document.querySelectorAll('.steps li button').forEach(b => { b.onclick = () => b.parentElement.classList.toggle('open'); });

/* ---------- ตัวอย่าง 2.1 / 2.2 ---------- */
function player(id, titles, render) {
  const el = document.getElementById(id), S = { w: 0.5, L: 6 };
  el.innerHTML = `<h3></h3><div class="fig"></div><div class="readout" aria-live="polite"></div><div class="dots">${titles.map(() => '<i></i>').join('')}</div>
    <div class="player-nav"><button type="button" class="btn ghost prev">← ก่อนหน้า</button><button type="button" class="btn gold play">▶ เล่นทั้งหมด</button><button type="button" class="btn next">ถัดไป →</button></div>
    <p class="hint">ลองเปลี่ยนค่า (ค่าตั้งต้นตามสไลด์)</p><div class="ctl grid"></div><button type="button" class="btn ghost back">กลับค่าตามสไลด์</button>`;
  const q = s => el.querySelector(s);
  let i = 0, t = 1, auto = null;
  const draw = () => {
    const [svg, text] = render(i, t, S);
    q('h3').textContent = `ขั้นที่ ${i + 1}/${titles.length}: ${titles[i]}`;
    q('.fig').innerHTML = svg;
    q('.readout').innerHTML = text;
    el.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    q('.prev').disabled = i === 0;
    q('.next').disabled = i === titles.length - 1;
  };
  const go = n => { i = n; animate(id, i === 4 ? 2400 : 1000, v => { t = v; draw(); }); };
  const stop = () => { clearInterval(auto); auto = null; q('.play').textContent = '▶ เล่นทั้งหมด'; };
  q('.prev').onclick = () => { stop(); go(i - 1); };
  q('.next').onclick = () => { stop(); go(i + 1); };
  el.querySelectorAll('.dots i').forEach((d, k) => { d.onclick = () => { stop(); go(k); }; });
  q('.play').onclick = () => {
    if (auto) return stop();
    go(0);
    q('.play').textContent = '❚❚ หยุด';
    auto = setInterval(() => (i < titles.length - 1 ? go(i + 1) : stop()), 3800);
  };
  const sync = sliders(q('.ctl'), [
    { k: 'w', label: 'w', unit: 'T/m', min: 0.1, max: 2, step: 0.1 }, { k: 'L', label: 'L', unit: 'm', min: 3, max: 10, step: 0.5 },
  ], S, () => { t = 1; draw(); });
  q('.back').onclick = () => { S.w = 0.5; S.L = 6; sync(); t = 1; draw(); };
  draw();
}

player('p21', ['โจทย์', 'เลือก redundant', 'แรงภายนอกบน primary: ∆B0', 'แรง 1 T ที่ B: fBB', 'สมการความสอดคล้อง', 'แรงปฏิกิริยา'], (i, t, { w, L }) => {
  const X = x => 120 + x / L * 480, Y = 90;
  const d0 = w * L ** 4 / 8, f = L ** 3 / 3, By = d0 / f, MA0 = w * L * L / 2, MA = MA0 - By * L, Ay = w * L - By;
  let s = D.line(X(0), Y, X(L), Y) + D.hatch(X(0), Y, 'left') + D.text(X(0) + 12, Y + 22, 'A') + D.text(X(L) + 16, Y - 6, 'B');
  if (i !== 3) s += D.udl(X(0), X(L), Y, `w = ${fmt(w)} T/m`);
  let h = 250, text;
  if (i === 0) {
    s += D.support(X(L), Y, 'roller') + D.dim(X(0), X(L), Y + 60, `L = ${fmt(L)} m, EI คงที่`) +
      D.curve(X, Y, L, x => (SM.canUDL(L, w, x) + SM.canPoint(-By, L, x)) * t, 130 / d0);
    text = 'คานยึดแน่นที่ A มี roller ที่ B หาแรงปฏิกิริยาทั้งหมด';
  } else if (i === 1) {
    s += `<circle class="ghost" cx="${X(L)}" cy="${Y + 17}" r="16"/>` + D.arrow(X(L), Y + 40 + 40 * t, X(L), Y + 4, 'react') + D.text(X(L) - 26, Y + 66, 'By', 't-r') + D.dim(X(0), X(L), Y + 110, `${fmt(L)} m`);
    text = 'DI = 4 − 3 = <b>1</b> เลือก <b>B<sub>y</sub></b> เป็นแรงส่วนเกิน ถอด roller ออก เหลือ <b>คานยื่น</b> (primary beam)';
  } else if (i === 2) {
    s += D.curve(X, Y, L, x => SM.canUDL(L, w, x) * t, 60 / d0) + D.arrow(X(L), Y, X(L), Y + 60 * t, 'load') + D.text(X(L) + 34, Y + 40, '∆B0', 't-l');
    s += D.line(X(0), 200, X(L), 200, 'dim') + D.area(X, 200, L, x => -w * (L - x) ** 2 / 2 * t, 70 / MA0, 'area') + D.text(X(0) - 36, 275, `−${fmt(MA0)}/EI`, 't-l') + D.text(X(L / 2), 260, 'M/EI (พาราโบลาดีกรี 2)', 't-s');
    h = 290;
    text = `M<sub>A0</sub> = wL²/2 = ${fmt(MA0)} T·m, A<sub>y0</sub> = wL = ${fmt(w * L)} T<br>Moment area: โมเมนต์ของพื้นที่ M/EI ระหว่าง A ถึง B รอบจุด B<div class="big">∆<sub>B0</sub> = ⅓ × ${fmt(MA0)}/EI × ${fmt(L)} × (¾ × ${fmt(L)}) = ${fmt(d0)}/EI ↓</div>`;
  } else if (i === 3) {
    s += D.curve(X, Y, L, x => SM.canPoint(-1, L, x) * t, 55 / f) + D.arrow(X(L), Y + 55, X(L), Y + 4, 'unit') + D.text(X(L) - 26, Y + 50, '1 T', 't-u') + D.text(X(L) + 34, Y - 30, 'fBB', 't-u');
    s += D.line(X(0), 230, X(L), 230, 'dim') + D.area(X, 230, L, x => (L - x) * t, 65 / L, 'area pos') + D.text(X(0) - 34, 170, `+${fmt(L)}/EI`, 't-r') + D.text(X(L / 2), 252, 'M/EI (สามเหลี่ยม)', 't-s');
    h = 265;
    text = `ปฏิกิริยาจากแรง 1 T: M<sub>AB</sub> = ${fmt(L)} T·m, A<sub>yB</sub> = 1 T (ลง)<div class="big">f<sub>BB</sub> = ½ × ${fmt(L)}/EI × ${fmt(L)} × (⅔ × ${fmt(L)}) = ${fmt(f)}/EI ↑</div>เป็นระยะต่อแรง 1 T`;
  } else if (i === 4) {
    s += D.curve(X, Y, L, x => SM.canUDL(L, w, x), 100 / d0, 'ghost') + D.curve(X, Y, L, x => SM.canUDL(L, w, x) + SM.canPoint(-By * t, L, x), 100 / d0, t > 0.99 ? 'defl good' : 'defl');
    const tip = Y + 100 * (1 - t);
    if (t > 0.03) s += D.arrow(X(L), tip + 20 + 40 * t, X(L), tip + 3, 'react') + D.text(X(L) - 10, tip + 48, `By = ${fmt(By * t, 3)}`, 't-r', 'end');
    text = `กำหนดให้ขึ้นเป็นบวก: ∆<sub>B</sub> = ∆<sub>B0</sub> + f<sub>BB</sub>·B<sub>y</sub> = 0<br>−${fmt(d0)}/EI + (${fmt(f)}/EI)·B<sub>y</sub> = 0<div class="big ok">B<sub>y</sub> = ${fmt(By, 3)} T ↑</div>`;
  } else {
    s += D.support(X(L), Y, 'roller') + D.moment(X(0) - 8, Y, `MA = ${fmt(MA, 3)}`) + D.arrow(X(0) + 4, Y + 100, X(0) + 4, Y + 40, 'react') + D.text(X(0) + 14, Y + 90, `Ay = ${fmt(Ay, 3)}`, 't-r', 'start') + D.arrow(X(L), Y + 100, X(L), Y + 40, 'react') + D.text(X(L) - 10, Y + 90, `By = ${fmt(By, 3)}`, 't-r', 'end');
    const M = x => -MA + Ay * x - w * x * x / 2, mx = Math.max(MA, 9 * w * L * L / 128);
    s += D.line(X(0), 280, X(L), 280, 'dim') + D.area(X, 280, L, x => M(x) * t, 50 / mx, 'area') + D.text(X(L / 2), 345, `BMD: ปลาย A = −${fmt(MA, 3)}, บวกสูงสุด = ${fmt(9 * w * L * L / 128, 3)} T·m`, 't-s');
    h = 360;
    text = `M<sub>A</sub> = ${fmt(MA0)} − ${fmt(L)} × ${fmt(By, 3)} = <b>${fmt(MA, 3)} T·m</b> (ทวนเข็ม)<br>A<sub>y</sub> = ${fmt(w * L)} − 1 × ${fmt(By, 3)} = <b>${fmt(Ay, 3)} T</b> ↑<br>B<sub>y</sub> = <b>${fmt(By, 3)} T</b> ↑, A<sub>x</sub> = 0`;
  }
  return [D.svg(700, h, s, 'ตัวอย่างที่ 2.1'), text];
});

player('p22', ['โจทย์', 'เลือก redundant', 'แรงภายนอก: θA0 (conjugate beam)', 'โมเมนต์ 1 T·m ที่ A: fAA', 'สมการความสอดคล้อง', 'แรงปฏิกิริยา'], (i, t, { w, L }) => {
  const X = x => 120 + x / L * 480, Y = 90;
  const th = w * L ** 3 / 24, f = L / 3, MA = th / f, Mr = w * L * L / 2;
  let s = D.line(X(0), Y, X(L), Y) + D.support(X(L), Y, 'roller') + D.text(X(L) + 16, Y - 6, 'B');
  const fixedA = i === 0 || i === 5;
  s += fixedA ? D.text(X(0) + 12, Y + 22, 'A') : D.text(X(0) - 14, Y - 8, 'A');
  s += fixedA ? D.hatch(X(0), Y, 'left') : D.support(X(0), Y, 'pin');
  if (i !== 3) s += D.udl(X(0), X(L), Y, `w = ${fmt(w)} T/m`);
  const sag = x => SM.ssUDL(L, w, x), mmax = Math.abs(sag(L / 2));
  let h = 250, text;
  if (i === 0) {
    s += D.dim(X(0), X(L), Y + 65, `L = ${fmt(L)} m`) + D.curve(X, Y, L, x => (sag(x) + SM.ssMomentA(L, MA, x)) * t, 30 / mmax);
    text = 'คานเดียวกับตัวอย่าง 2.1';
  } else if (i === 1) {
    s += D.moment(X(0) - 6, Y, 'MA', 'unit') + D.text(X(L / 2), Y + 60, 'primary = คานช่วงเดียว (simply supported)', 't-s');
    text = 'DI = 1 เลือก <b>M<sub>A</sub></b> เป็น redundant: เปลี่ยนฐานยึดแน่นที่ A เป็น pin';
  } else if (i === 2) {
    s += D.curve(X, Y, L, x => sag(x) * t, 55 / mmax) + D.line(X(0), Y, X(L * 0.22), Y + 0.22 * L * th * 55 / mmax * t, 'dim') + D.text(X(L * 0.2), Y + 22, 'θA0', 't-l');
    s += D.line(X(0), 235, X(L), 235, 'dim') + D.area(X, 235, L, x => Mr / L * x * t, 55 / Mr, 'area pos') + D.area(X, 235, L, x => -w * x * x / 2 * t, 55 / Mr, 'area') +
      D.text(X(L) + 36, 185, `+${fmt(Mr)}/EI`, 't-r') + D.text(X(L) + 36, 288, `−${fmt(Mr)}/EI`, 't-l') + D.text(X(L / 2), 312, 'conjugate beam รับ M/EI (แยกส่วน)', 't-s');
    h = 325;
    text = `A<sub>y0</sub> = B<sub>y0</sub> = ${fmt(w * L / 2)} T<br>θ<sub>A0</sub> = V<sub>A</sub> ของ conjugate beam, ΣM<sub>B</sub> = 0:<br>−V<sub>A</sub>(${fmt(L)}) + ⅓·(${fmt(Mr)}/EI)·${fmt(L)}·(${fmt(L)}/4) − ½·(${fmt(Mr)}/EI)·${fmt(L)}·(${fmt(L)}/3) = 0<div class="big">V<sub>A</sub> = −${fmt(th)}/EI → θ<sub>A0</sub> = ${fmt(th)}/EI (ตามเข็ม)</div>`;
  } else if (i === 3) {
    s += D.moment(X(0) - 6, Y, '1 T·m', 'unit') + D.curve(X, Y, L, x => SM.ssMomentA(L, 1, x) * t, 40 / (L * L / 16));
    s += D.line(X(0), 185, X(L), 185, 'dim') + D.area(X, 185, L, x => -(1 - x / L) * t, 55, 'area') + D.text(X(0) - 34, 240, '−1/EI', 't-l') + D.text(X(L / 2), 255, 'conjugate beam รับ M/EI (สามเหลี่ยม)', 't-s');
    h = 265;
    text = `A<sub>yA</sub> = 1/${fmt(L)} T (ขึ้น), B<sub>yA</sub> = 1/${fmt(L)} T (ลง)<br>ΣM<sub>B</sub> = 0: −V<sub>A</sub>(${fmt(L)}) + ½·(1/EI)·${fmt(L)}·(⅔·${fmt(L)}) = 0<div class="big">f<sub>AA</sub> = ${fmt(f, 3)}/EI (ทวนเข็ม) ต่อ 1 T·m</div>`;
  } else if (i === 4) {
    const k = 55 / mmax, slope = (th - f * MA * t) * k * L / 480;
    s += D.curve(X, Y, L, sag, k, 'ghost') + D.curve(X, Y, L, x => sag(x) + SM.ssMomentA(L, MA * t, x), k, t > 0.99 ? 'defl good' : 'defl') +
      D.line(X(0), Y, X(0) + 110, Y + slope * 110, 'dim');
    if (t > 0.03) s += D.moment(X(0) - 6, Y, `MA = ${fmt(MA * t, 3)}`, 'unit');
    text = `กำหนดให้ทวนเข็มเป็นบวก: θ<sub>A</sub> = θ<sub>A0</sub> + f<sub>AA</sub>·M<sub>A</sub> = 0<br>−${fmt(th)}/EI + (${fmt(f, 3)}/EI)·M<sub>A</sub> = 0<div class="big ok">M<sub>A</sub> = ${fmt(MA, 3)} T·m (ทวนเข็ม)</div>`;
  } else {
    const Ay = w * L / 2 + MA / L, By = w * L / 2 - MA / L;
    s += D.moment(X(0) - 8, Y, `MA = ${fmt(MA, 3)}`) + D.arrow(X(0) + 4, Y + 100, X(0) + 4, Y + 40, 'react') + D.text(X(0) + 14, Y + 90, `Ay = ${fmt(Ay, 3)}`, 't-r', 'start') + D.arrow(X(L), Y + 100, X(L), Y + 40, 'react') + D.text(X(L) - 10, Y + 90, `By = ${fmt(By, 3)}`, 't-r', 'end');
    text = `A<sub>y</sub> = ${fmt(w * L / 2)} + ${fmt(MA, 3)} × 1/${fmt(L)} = <b>${fmt(Ay, 3)} T</b><br>B<sub>y</sub> = ${fmt(w * L / 2)} − ${fmt(MA, 3)} × 1/${fmt(L)} = <b>${fmt(By, 3)} T</b><br><span class="ok"><b>ตรงกับตัวอย่าง 2.1</b> เลือก redundant ต่างกันได้คำตอบเดียวกัน</span>`;
  }
  return [D.svg(700, h, s, 'ตัวอย่างที่ 2.2'), text];
});

/* ---------- เลื่อนหน้า ---------- */
const links = [...document.querySelectorAll('nav a')], secs = [...document.querySelectorAll('section')];
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (scrollY / max * 100) + '%';
  let cur = null;
  secs.forEach(s => { if (s.getBoundingClientRect().top < 120) cur = s.id; s.getBoundingClientRect().top < innerHeight && s.classList.remove('wait'); });
  links.forEach(a => a.classList.toggle('on', a.hash === '#' + cur));
}, { passive: true });
if (!still) secs.forEach(s => { if (s.getBoundingClientRect().top > innerHeight) s.classList.add('wait'); });
