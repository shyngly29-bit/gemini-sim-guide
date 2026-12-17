// Интерактивная демонстрация пути: идея учителя → промпт в ChatGPT → код в Gemini Canvas → готовый симулятор
const TOPICS = {
  colors: {
    name: 'Түстерді араластыру', cls: '6-сынып',
    idea: 'Оқушы екі түсті араластырып, жаңа түс алуды үйренсін.',
    ask: '6-сыныпқа «Түстерді араластыру» тақырыбына симулятор керек. Gemini Canvas үшін толық промпт жаз: оқушы екі түс таңдайды, палитрада араластырады, нәтижені тапсырмамен салыстырады. Бағалау — 4 дескриптор.',
    prompt: 'Canvas-та бір index.html симулятор жаса. Тақырып: «Түстерді араластыру», 6-сынып. Кезеңдер: түс таңдау → араластыру → түсті анықтау → түсіндіру → нәтиже. Қате болса — неге қате екенін көрсет. Бағалау: 4 дескриптор × 2 ұпай. Мәтін қазақша, телефонға бейім.',
    code: ['<!doctype html>', '<html lang="kk">', '<title>Түстерді араластыру</title>', "const PAINTS = ['қызыл','сары','көк','ақ','қара'];", 'function mix(a, b) { return TABLE[a + b]; }', "well.addEventListener('pointermove', stir);", 'function check(result, target) { … }', 'showScore(descriptors);', '</html>'],
    href: '#sim', label: 'Симуляторды ашу ↓',
  },
  ornek: {
    name: 'Симметриялы өрнек', cls: '5-сынып',
    idea: 'Оқушы ою-өрнектің екінші жартысын айнадай құрастырсын.',
    ask: '5-сыныпқа «Симметриялы өрнек» тақырыбына симулятор керек. Gemini Canvas үшін промпт жаз: өрнектің сол жағы берілген, оқушы оң жағын айнадай құрастырады, «Тексеру» қателерді көрсетеді.',
    prompt: 'Canvas-та бір index.html симулятор жаса. Тақырып: «Симметриялы өрнек құрастыр», 5-сынып. 6×4 тор, ортада симметрия осі. Мотивтер: қошқар мүйіз, сыңар мүйіз, тұмарша, ромб. «Тексеру» дұрыс емес жұптарды белгілесін. Өрнекті PNG етіп сақтау. Мәтін қазақша.',
    code: ['<!doctype html>', '<html lang="kk">', '<title>Симметриялы өрнек</title>', "const MOTIFS = ['қошқар мүйіз','сыңар мүйіз','тұмарша'];", 'const grid = createGrid(6, 4);', 'function mirror(cell) { return 5 - cell.col; }', 'function check() { markWrongPairs(); }', 'savePNG(board);', '</html>'],
    href: '#ornek', label: 'Симуляторды ашу ↓',
  },
  safety: {
    name: 'Қауіпсіз жұмыс', cls: '5–7-сынып',
    idea: 'Оқушы құралмен жұмыс істемес бұрын қауіпсіздік ережесін әрекет арқылы меңгерсін.',
    ask: '«Құрал-жабдықпен қауіпсіз жұмыс» симуляторы керек. Gemini Canvas үшін промпт жаз: 13 құрал, қорғаныс құралдарын таңдау, қате әрекетте «Сен жарақаттандың!», жағдаяттық тапсырма, қорытынды тест.',
    prompt: 'Canvas-та бір index.html симулятор жаса. Тақырып: «Құрал-жабдықпен қауіпсіз жұмыс». Әр құрал: ережелер → ЖҚҚ таңдау → әрекет (қате болса «Сен жарақаттандың!») → қауіпсіз/қауіпті → жағдаят. Соңында 10 сұрақтық тест. Мәтін қазақша.',
    code: ['<!doctype html>', '<html lang="kk">', '<title>Қауіпсіз жұмыс</title>', "const TOOLS = ['токарлық білдек','ара','балға', …];", "const PPE = ['көзілдірік','алжапқыш','бас киім'];", "function act(step) { if (!step.ok) injury(); }", 'startExam(10);', '</html>'],
    href: 'https://shyngly29-bit.github.io/qauipsizdik-sim/', label: 'Симуляторды ашу ↗', ext: true,
  },
};

const root = document.getElementById('flowDemo');
if (root) init();

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = [...root.querySelectorAll('.flow-steps li')], win = root.querySelector('.flow-win'), btn = root.querySelector('.flow-next');
  let topic = 'colors', stage = 0, timer = null;
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // Печать текста по буквам (при reduced-motion — сразу)
  function type(el, text, speed, done) {
    clearInterval(timer);
    if (reduce) { el.textContent = text; done && done(); return; }
    let i = 0; el.textContent = '';
    timer = setInterval(() => { i += Math.max(1, Math.round(text.length / 90)); el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(timer); el.textContent = text; done && done(); } }, speed);
  }
  function setStage(n) {
    stage = n; steps.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); });
    const T = TOPICS[topic];
    btn.disabled = false;
    if (n === 0) {
      win.className = 'flow-win idea';
      win.innerHTML = `<div class="fw-bar"><i></i><i></i><i></i><span>Мұғалімнің идеясы</span></div><div class="fw-body"><p class="fw-meta">${T.name} · ${T.cls}</p><p class="fw-idea">«${T.idea}»</p><p class="fw-hint">Мазмұнды мұғалім ойлайды. Енді ChatGPT-ға жазамыз.</p></div>`;
      btn.textContent = 'ChatGPT-ға жазу →';
    } else if (n === 1) {
      win.className = 'flow-win gpt';
      win.innerHTML = `<div class="fw-bar"><i></i><i></i><i></i><span>ChatGPT</span></div><div class="fw-body"><div class="bubble me"></div><div class="bubble ai" hidden><b>Gemini үшін промпт:</b><span></span></div></div>`;
      btn.disabled = true; btn.textContent = 'ChatGPT жазып жатыр…';
      const me = win.querySelector('.bubble.me'), ai = win.querySelector('.bubble.ai');
      type(me, T.ask, 14, () => { ai.hidden = false; type(ai.querySelector('span'), T.prompt, 16, () => { btn.disabled = false; btn.textContent = 'Промптты Gemini-ге жіберу →'; }); });
    } else if (n === 2) {
      win.className = 'flow-win gem';
      win.innerHTML = `<div class="fw-bar"><i></i><i></i><i></i><span>Gemini · Canvas</span><em>Код</em></div><div class="fw-body"><pre class="fw-code"></pre><p class="fw-status">Код жазылып жатыр…</p></div>`;
      btn.disabled = true; btn.textContent = 'Gemini код жазып жатыр…';
      const pre = win.querySelector('.fw-code'); let i = 0;
      const add = () => { pre.innerHTML += `<span>${esc(T.code[i])}</span>\n`; i++; if (i < T.code.length) timer = setTimeout(add, reduce ? 0 : 260); else { win.querySelector('.fw-status').textContent = '✓ index.html дайын. Мұғалім тексереді.'; btn.disabled = false; btn.textContent = 'Алдын ала қарау →'; } };
      clearTimeout(timer); add();
    } else {
      win.className = 'flow-win done';
      win.innerHTML = `<div class="fw-bar"><i></i><i></i><i></i><span>Алдын ала қарау</span></div><div class="fw-body"><p class="fw-ok">✓ Симулятор дайын</p><p class="fw-meta">${T.name} · ${T.cls}</p><p class="fw-hint">Мұғалім өзі өтіп тексереді, содан кейін оқушыларға сілтеме немесе QR-код береді.</p><a class="btn sm" href="${T.href}"${T.ext ? ' target="_blank" rel="noopener"' : ''}>${T.label}</a></div>`;
      btn.textContent = '↺ Басқа тақырып';
    }
  }
  btn.addEventListener('click', () => setStage(stage >= 3 ? 0 : stage + 1));
  root.querySelectorAll('.flow-topics button').forEach(b => b.addEventListener('click', () => {
    topic = b.dataset.t; root.querySelectorAll('.flow-topics button').forEach(x => x.setAttribute('aria-pressed', x === b)); clearInterval(timer); clearTimeout(timer); setStage(0);
  }));
  setStage(0);
}
