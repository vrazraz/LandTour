// Ядро игры: мир, физика, генерация, счёт, отрисовка.
class Game {
  constructor(canvas, sprite) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprite = sprite;
    this.W = canvas.clientWidth;
    this.H = canvas.clientHeight;
    this.player = new Player(this);
    this.stars = [];
    this._initStars();
    this.init();
  }

  // Сложность 0..1 по набранной высоте.
  difficulty() { return clamp(this.score / 22000, 0, 1); }

  // Полный сброс мира для новой партии.
  init() {
    this.platforms = [];
    this.enemies = [];
    this.bullets = [];
    this.score = 0;
    this.over = false;
    this.shootTimer = 0;
    this._prevBreak = false;

    this.player.reset();

    // стартовая платформа прямо под героем
    const base = new Platform(this, this.W / 2, this.H - 60, PLAT.NORMAL, false);
    this.platforms.push(base);
    this.topY = base.y;

    this.ensurePlatforms();
  }

  resize(w, h) {
    this.W = w;
    this.H = h;
    this._initStars();
  }

  _initStars() {
    const count = Math.round((this.W * this.H) / 4200);
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.W,
        y: Math.random() * this.H,
        r: rand(0.4, 1.8),
        a: rand(0.25, 0.9),
        p: rand(0.18, 0.5),         // параллакс
      });
    }
  }

  // Гарантируем платформы выше верхней кромки экрана.
  ensurePlatforms() {
    while (this.topY > -CFG.GAP_MAX) {
      const diff = this.difficulty();
      const gap = rand(CFG.GAP_MIN, lerp(CFG.GAP_MIN + 28, CFG.GAP_MAX, diff));
      const y = this.topY - gap;
      const x = rand(CFG.PLAT_W / 2, this.W - CFG.PLAT_W / 2);

      const p = makePlatform(this, x, y, diff);
      // не допускаем две ломающихся подряд (иначе недостижимо)
      if (p.type === PLAT.BREAK && this._prevBreak) { p.type = PLAT.NORMAL; p.vx = 0; }
      this._prevBreak = (p.type === PLAT.BREAK);

      this.platforms.push(p);
      this.topY = y;

      // изредка враг над платформой
      if (this.score > 1600 && this.enemies.length < 2 && chance(lerp(0, 0.14, diff))) {
        this.enemies.push(new Enemy(this, rand(CFG.ENEMY_W, this.W - CFG.ENEMY_W), y - rand(24, 56)));
      }
    }
  }

  // Скролл мира вниз на dy: всё смещается, копится счёт.
  scroll(dy) {
    for (const p of this.platforms) p.scroll(dy);
    for (const e of this.enemies) e.scroll(dy);
    for (const b of this.bullets) b.scroll(dy);
    for (const s of this.stars) {
      s.y += dy * s.p;
      if (s.y > this.H) s.y -= this.H;
    }
    this.topY += dy;
    this.score += dy;
    this.ensurePlatforms();
  }

  update(dt, input) {
    const p = this.player;

    // Стрельба
    this.shootTimer -= dt;
    if (input.pollShoot() && this.shootTimer <= 0) {
      this.bullets.push(new Bullet(p.x, p.y - p.h / 2));
      this.shootTimer = CFG.SHOOT_COOLDOWN;
    }

    // Герой
    p.update(dt, input);

    // Приземление на платформы (только при падении)
    if (p.vy > 0) {
      const prevFeet = p.feet - p.vy * dt;
      const halfW = p.hbW / 2;
      for (const plat of this.platforms) {
        if (!plat.solid) continue;
        if (prevFeet <= plat.y + plat.h && p.feet >= plat.y &&
            p.x + halfW > plat.left && p.x - halfW < plat.left + plat.w) {
          const v = plat.onLand();
          if (v > 0) {
            p.y = plat.y - p.h / 2;
            p.jump(v);
          }
          break;
        }
      }
    }

    // Платформы
    for (const plat of this.platforms) plat.update(dt);

    // Враги
    for (const e of this.enemies) {
      e.update(dt);
      if (e.dying <= 0 && aabb(...p.box, ...e.box)) { this.over = true; }
    }

    // Снаряды + попадания
    for (const b of this.bullets) {
      b.update(dt);
      for (const e of this.enemies) {
        if (e.dying <= 0 && aabb(...b.box, ...e.box)) { b.dead = true; e.kill(); }
      }
    }

    // Камера: герой фиксируется на линии, а мир уезжает вниз
    const camLine = this.H * CFG.CAM_LINE;
    if (p.y < camLine) {
      const dy = camLine - p.y;
      p.y = camLine;
      this.scroll(dy);
    }

    // Уборка
    this.platforms = this.platforms.filter(o => !o.dead && o.y < this.H + 60);
    this.enemies = this.enemies.filter(o => !o.dead && o.y < this.H + 80);
    this.bullets = this.bullets.filter(o => !o.dead);

    // Падение ниже экрана — конец игры
    if (p.feet > this.H + 10) this.over = true;
  }

  draw() {
    const ctx = this.ctx, W = this.W, H = this.H;

    // Фон: космос
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#10081f');
    g.addColorStop(0.55, '#0b0a26');
    g.addColorStop(1, '#05060f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Звёзды
    for (const s of this.stars) {
      ctx.globalAlpha = s.a;
      ctx.fillStyle = '#cdd6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Объекты
    for (const plat of this.platforms) plat.draw(ctx);
    for (const e of this.enemies) e.draw(ctx);
    for (const b of this.bullets) b.draw(ctx);
    this.player.draw(ctx, this.sprite);
  }
}
