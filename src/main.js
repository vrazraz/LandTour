// Точка входа: размеры canvas, машина состояний, петля, рекорд.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const sprite = new Image();
  sprite.src = 'assets/character.png';

  // DOM
  const hud = document.getElementById('hud');
  const scoreEl = document.getElementById('score');
  const menu = document.getElementById('menu');
  const gameover = document.getElementById('gameover');
  const menuBest = document.getElementById('menu-best');
  const finalScore = document.getElementById('final-score');
  const finalBest = document.getElementById('final-best');
  const newRecordEl = document.getElementById('newrecord');

  const HS_KEY = 'pushjump_highscore';
  const getBest = () => parseInt(localStorage.getItem(HS_KEY) || '0', 10) || 0;
  const setBest = (v) => { try { localStorage.setItem(HS_KEY, String(v)); } catch (e) {} };

  let W = 0, H = 0;
  let state = 'menu';            // 'menu' | 'play' | 'over'

  const input = new Input(canvas);
  const game = new Game(canvas, sprite);
  window.__game = game;   // отладочный доступ (безвреден)

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    game.resize(W, H);
    input.setWidth(W);
  }

  function showMenu() {
    state = 'menu';
    menuBest.textContent = getBest();
    menu.classList.remove('hidden');
    gameover.classList.add('hidden');
    hud.classList.add('hidden');
  }

  function startGame() {
    game.init();
    input.reset();
    state = 'play';
    menu.classList.add('hidden');
    gameover.classList.add('hidden');
    hud.classList.remove('hidden');
    scoreEl.textContent = '0';
  }

  function endGame() {
    state = 'over';
    const final = Math.floor(game.score);
    const best = getBest();
    const isRecord = final > best;
    if (isRecord) setBest(final);
    finalScore.textContent = final;
    finalBest.textContent = Math.max(final, best);
    newRecordEl.classList.toggle('hidden', !isRecord);
    hud.classList.add('hidden');
    gameover.classList.remove('hidden');
  }

  // Петля с фиксированным шагом физики.
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;

  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;     // защита после потери фокуса

    if (state === 'play') {
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 60) {
        game.update(STEP, input);
        acc -= STEP;
        steps++;
        if (game.over) { endGame(); break; }
      }
      scoreEl.textContent = Math.floor(game.score);
    }

    game.draw();
    requestAnimationFrame(frame);
  }

  // События
  document.getElementById('play-btn').addEventListener('click', startGame);
  document.getElementById('retry-btn').addEventListener('click', startGame);
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { last = performance.now(); acc = 0; }
  });

  // Старт
  resize();
  showMenu();
  requestAnimationFrame(frame);
})();
