// แบบฝึกหัด 5 ข้อ
const QUIZ = (() => {
  const X = (L) => x => 90 + x / L * 500;
  const cant = (L, extra, dims, label) => {
    const x = X(L);
    return D.svg(700, 190, D.line(x(0), 90, x(L), 90) + D.hatch(x(0), 90, 'left') + D.support(x(L), 90, 'roller') + D.text(x(0) + 12, 112, 'A') + extra(x) +
      dims.map(([a, b, t]) => D.dim(x(a), x(b), 155, t)).join(''), label);
  };
  const P = (x, t) => D.arrow(x, 30, x, 87) + D.text(x, 22, t, 't-l');
  const di = () => {
    const beam = D.line(60, 55, 560, 55) + D.hatch(60, 55, 'left') + D.support(360, 55, 'roller') + D.support(560, 55, 'roller') + '<circle class="hinge" cx="460" cy="55" r="7"/>' + D.text(460, 40, 'hinge', 't-s') + D.text(30, 62, '(ก)');
    let tr = D.text(30, 190, '(ข)');
    const n = [[90, 240], [200, 240], [310, 240], [90, 140], [200, 140], [310, 140]];
    [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [3, 1], [1, 5], [4, 2]].forEach(([a, b]) => { tr += D.line(...n[a], ...n[b]); });
    n.forEach(([x, y]) => { tr += `<circle class="joint" cx="${x}" cy="${y}" r="4"/>`; });
    tr += D.support(90, 240, 'pin') + D.support(310, 240, 'roller');
    const fr = D.text(400, 190, '(ค)') + D.line(450, 240, 450, 140) + D.line(450, 140, 610, 140) + D.line(610, 140, 610, 240) + D.hatch(450, 240, 'down') + D.hatch(610, 240, 'down');
    return D.svg(700, 280, beam + tr + fr, 'คาน โครงข้อหมุน และโครงข้อแข็ง');
  };
  return [
    {
      title: 'หา DI ของโครงสร้าง 3 แบบ',
      q: '(ก) คานยึดแน่นปลายซ้าย มี roller 2 จุด และ internal hinge 1 จุด (หา DI<sub>e</sub>) (ข) โครงข้อหมุน 2 ช่อง มีทแยงไขว้ทั้งสองช่อง (จุดไขว้ไม่ต่อกัน) (ค) โครงข้อแข็งฐานยึดแน่นทั้งสองข้าง',
      fig: di,
      a: [['(ก) DI<sub>e</sub>', 1, ''], ['(ข) DI', 2, ''], ['(ค) DI', 3, '']],
      hints: ['คาน: fixed ให้ r = 3, roller ให้ r = 1 และ hinge ให้ e<sub>c</sub> = 1', 'โครงข้อหมุนใช้ (m + r) − 2j ส่วนโครงข้อแข็งใช้ (3m + r) − (3j + e<sub>c</sub>)'],
      sol: ['(ก) r = 3 + 1 + 1 = 5, DI<sub>e</sub> = 5 − (3 + 1) = <b>1</b>', '(ข) m = 11, r = 3, j = 6: DI = (11 + 3) − 12 = <b>2</b>', '(ค) m = 3, r = 6, j = 4, e<sub>c</sub> = 0: DI = (9 + 6) − 12 = <b>3</b>'],
    },
    {
      title: 'คานยื่นมีค้ำ: แรงกระทำกลางช่วง',
      q: 'คาน AB ยาว 8 m ยึดแน่นที่ A มี roller ที่ B รับแรง 16 kN ลงที่กึ่งกลาง EI คงที่ เลือก B<sub>y</sub> เป็น redundant หา B<sub>y</sub>, A<sub>y</sub> (ขึ้นเป็นบวก) และขนาด M<sub>A</sub>',
      fig: () => cant(8, x => P(x(4), '16 kN') + D.text(x(8) + 18, 84, 'B'), [[0, 4, '4 m'], [4, 8, '4 m']], 'คานรับแรงกลางช่วง'),
      a: [['B<sub>y</sub>', 5, 'kN'], ['A<sub>y</sub>', 11, 'kN'], ['M<sub>A</sub>', 24, 'kN·m']],
      hints: ['primary คือคานยื่น หา ∆<sub>B0</sub> จากพื้นที่ M/EI สามเหลี่ยมฐาน 4 m สูง 64/EI', 'f<sub>BB</sub> = L³/(3EI) แล้วใช้ ∆<sub>B0</sub> + f<sub>BB</sub>B<sub>y</sub> = 0'],
      sol: ['∆<sub>B0</sub> = ½ × (64/EI) × 4 × (8 − 4/3) = 853.33/EI ↓', 'f<sub>BB</sub> = 8³/(3EI) = 170.67/EI ↑', '−853.33 + 170.67 B<sub>y</sub> = 0 → B<sub>y</sub> = <b>5 kN</b>', 'A<sub>y</sub> = 16 − 5 = <b>11 kN</b>, M<sub>A</sub> = 16×4 − 5×8 = <b>24 kN·m</b> (ทวนเข็ม)'],
    },
    {
      title: 'คานต่อเนื่อง 2 ช่วง',
      q: 'คาน ABC ช่วงละ 4 m รับน้ำหนักแผ่ 10 kN/m ตลอดคาน A เป็น pin, B และ C เป็น roller เลือก B<sub>y</sub> เป็น redundant',
      fig: () => {
        const x = X(8);
        return D.svg(700, 190, D.udl(x(0), x(8), 90, 'w = 10 kN/m') + D.line(x(0), 90, x(8), 90) + D.support(x(0), 90, 'pin') + D.support(x(4), 90, 'roller') + D.support(x(8), 90, 'roller') +
          D.text(x(0) - 16, 84, 'A') + D.text(x(4) + 16, 108, 'B') + D.text(x(8) + 18, 84, 'C') + D.dim(x(0), x(4), 155, '4 m') + D.dim(x(4), x(8), 155, '4 m'), 'คานต่อเนื่องสองช่วง');
      },
      a: [['B<sub>y</sub>', 50, 'kN'], ['A<sub>y</sub>', 15, 'kN'], ['C<sub>y</sub>', 15, 'kN']],
      hints: ['primary คือคานช่วงเดียวยาว 8 m', '∆<sub>B0</sub> = 5wL⁴/(384EI), f<sub>BB</sub> = L³/(48EI) โดย L = 8 m'],
      sol: ['∆<sub>B0</sub> = 5×10×8⁴/(384EI) = 533.33/EI ↓', 'f<sub>BB</sub> = 8³/(48EI) = 10.667/EI ↑', 'B<sub>y</sub> = 533.33 / 10.667 = <b>50 kN</b>', 'สมมาตร: A<sub>y</sub> = C<sub>y</sub> = (80 − 50)/2 = <b>15 kN</b>'],
    },
    {
      title: 'เลือกโมเมนต์เป็น redundant',
      q: 'คาน AB ยาว 4 m ยึดแน่นที่ A มี roller ที่ B รับน้ำหนักแผ่ 12 kN/m เลือก M<sub>A</sub> เป็น redundant หา EI·θ<sub>A0</sub> (ขนาด), M<sub>A</sub> (ขนาด) และ B<sub>y</sub>',
      fig: () => cant(4, x => D.udl(x(0), x(4), 90, 'w = 12 kN/m') + D.text(x(4) + 18, 84, 'B'), [[0, 4, '4 m']], 'คานรับน้ำหนักแผ่'),
      a: [['EI·θ<sub>A0</sub>', 32, 'kN·m²'], ['M<sub>A</sub>', 24, 'kN·m'], ['B<sub>y</sub>', 18, 'kN']],
      hints: ['primary คือคานช่วงเดียว: θ<sub>A0</sub> = wL³/(24EI)', 'f<sub>AA</sub> = L/(3EI) และ θ<sub>A0</sub> กับ f<sub>AA</sub>M<sub>A</sub> มีทิศตรงข้ามกัน'],
      sol: ['θ<sub>A0</sub> = 12×4³/(24EI) = <b>32</b>/EI (ตามเข็ม)', 'f<sub>AA</sub> = 4/(3EI) (ทวนเข็ม)', '−32 + (4/3) M<sub>A</sub> = 0 → M<sub>A</sub> = <b>24 kN·m</b>', 'ΣM<sub>A</sub> = 0: B<sub>y</sub> = (12×4×2 − 24)/4 = <b>18 kN</b>'],
    },
    {
      title: 'EXERCISE จากสไลด์: แรง 60 kN และ 100 kN',
      q: 'คานยึดแน่นที่ A มี roller ที่ D ยาว 9 m, E = 200 GPa, I = 3250×10⁶ mm⁴ เลือก D<sub>y</sub> เป็น redundant หา ∆<sub>D0</sub> (mm), f<sub>DD</sub> (mm ต่อ 1 kN), D<sub>y</sub>, A<sub>y</sub> และขนาด M<sub>A</sub>',
      fig: () => cant(9, x => P(x(3), '60 kN') + P(x(6), '100 kN') + D.text(x(3), 112, 'B') + D.text(x(6), 112, 'C') + D.text(x(9) + 18, 84, 'D'), [[0, 3, '3 m'], [3, 6, '3 m'], [6, 9, '3 m']], 'คานรับแรงสองจุด'),
      a: [['∆<sub>D0</sub> (ลง)', 22.708, 'mm'], ['f<sub>DD</sub>', 0.37385, 'mm/kN'], ['D<sub>y</sub>', 60.741, 'kN'], ['A<sub>y</sub>', 99.259, 'kN'], ['M<sub>A</sub>', 233.333, 'kN·m']],
      hints: ['EI = 200×10⁶ kN/m² × 3250×10⁻⁶ m⁴ = 650,000 kN·m²', 'คิดแรงทีละตัว: พื้นที่สามเหลี่ยม ½·(Pa/EI)·a มีแขนถึง D = L − a/3', 'f<sub>DD</sub> = L³/(3EI) และ D<sub>y</sub> = ∆<sub>D0</sub>/f<sub>DD</sub>'],
      sol: ['EI = 650,000 kN·m²', 'แรง 60 kN: ½×180×3×(9 − 1) = 2,160. แรง 100 kN: ½×600×6×(9 − 2) = 12,600', '∆<sub>D0</sub> = 14,760/EI = <b>22.71 mm</b> ↓', 'f<sub>DD</sub> = 9³/(3EI) = 243/EI = <b>0.374 mm/kN</b> ↑', 'D<sub>y</sub> = 14,760/243 = <b>60.74 kN</b>', 'A<sub>y</sub> = 160 − 60.74 = <b>99.26 kN</b>', 'M<sub>A</sub> = 60×3 + 100×6 − 60.74×9 = <b>233.33 kN·m</b> (ทวนเข็ม)'],
    },
  ];
})();

const isRight = (input, ans) => {
  const v = Number(String(input).trim().replace(/,/g, ''));
  return String(input).trim() !== '' && Number.isFinite(v) && Math.abs(v - ans) <= Math.abs(ans) * 0.01 + 1e-9;
};
(() => {
  const box = document.getElementById('quiz'), passed = new Set();
  const score = () => { document.getElementById('score').textContent = `ทำถูกครบแล้ว ${passed.size} / ${QUIZ.length} ข้อ`; };
  box.innerHTML = QUIZ.map((q, n) => `<div class="q"><h3>ข้อ ${n + 1}. ${q.title}</h3><p>${q.q}</p><div class="fig">${q.fig()}</div>
    <form>${q.a.map(([l, , u]) => `<label><span>${l} =</span><input inputmode="decimal" autocomplete="off" aria-label="ข้อ ${n + 1} ${l.replace(/<[^>]+>/g, '')}"><span>${u}</span><span class="mark" aria-live="polite"></span></label>`).join('')}
    <div class="row"><button class="btn">ตรวจ</button><button type="button" class="btn ghost hb">คำใบ้</button><button type="button" class="btn ghost sb">เฉลยทีละขั้น</button></div></form>
    <div class="hints"></div><ol></ol></div>`).join('');
  box.querySelectorAll('.q').forEach((el, n) => {
    const q = QUIZ[n];
    el.querySelector('form').onsubmit = e => {
      e.preventDefault();
      let all = true;
      el.querySelectorAll('label').forEach((lab, i) => {
        const val = lab.querySelector('input').value, ok = isRight(val, q.a[i][1]), m = lab.querySelector('.mark');
        all = all && ok;
        m.textContent = ok ? '✓ ถูกต้อง' : val.trim() ? '✗ ลองอีกครั้ง' : 'ยังไม่ได้กรอก';
        m.className = 'mark ' + (ok ? 'ok' : 'bad');
      });
      el.classList.toggle('done', all);
      all ? passed.add(n) : passed.delete(n);
      score();
    };
    const step = (btn, list, target, tag) => {
      btn.onclick = () => {
        const i = target.children.length;
        if (i < list.length) target.insertAdjacentHTML('beforeend', `<${tag}>${list[i]}</${tag}>`);
        if (target.children.length === list.length) btn.disabled = true;
      };
    };
    step(el.querySelector('.hb'), q.hints, el.querySelector('.hints'), 'p');
    step(el.querySelector('.sb'), q.sol, el.querySelector('ol'), 'li');
  });
  score();
})();
