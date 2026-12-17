// Остановка на текстах: когда прокрутка замерла между блоками, плавно доводим до ближайшего текста.
// Внутри длинных блоков (симулятор, орнамент, идея) листать можно свободно.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEADER = 72;
const targets = () => [...document.querySelectorAll('#hero, .enter, .sec .panel, #ornek, #apta, #idea, #author, .foot')];
let timer = 0, touching = false, auto = false, lastY = scrollY, dir = 1;

function snapPoint(el) {
  const r = el.getBoundingClientRect(), top = r.top + scrollY, h = r.height, vh = innerHeight;
  // Короткий блок — по центру экрана; длинный — от верхней кромки, внутри него свободная зона
  if (h <= vh - HEADER - 40) { const y = top - (vh - h) / 2 + HEADER / 2; return { y, from: y, to: y }; }
  return { y: top - HEADER, from: top - HEADER, to: top + h - vh };
}

function settle() {
  if (touching || auto || document.querySelector('.modal:not([hidden])') || document.querySelector('.menu.open')) return;
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  let best = null, bestD = Infinity;
  for (const el of targets()) {
    const p = snapPoint(el);
    if (y >= p.from - 4 && y <= p.to + 4) return; // уже читаем этот блок
    // Только в сторону, куда листали: вниз — следующий блок, вверх — предыдущий
    if (dir > 0 && p.from <= y) continue;
    if (dir < 0 && p.to >= y) continue;
    const d = dir > 0 ? p.from - y : y - p.to;
    if (d < bestD) { bestD = d; best = dir > 0 ? p.from : p.to; }
  }
  if (best === null || bestD < 6 || bestD > innerHeight * 1.1) return;
  auto = true;
  scrollTo({ top: Math.max(0, Math.min(max, best)), behavior: reduce ? 'auto' : 'smooth' });
  setTimeout(() => (auto = false), 700);
}

addEventListener('scroll', () => { if (!auto && scrollY !== lastY) dir = scrollY > lastY ? 1 : -1; lastY = scrollY; clearTimeout(timer); timer = setTimeout(settle, 180); }, { passive: true });
addEventListener('touchstart', () => (touching = true), { passive: true });
addEventListener('touchend', () => { touching = false; clearTimeout(timer); timer = setTimeout(settle, 260); }, { passive: true });
