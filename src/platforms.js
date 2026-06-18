// Типы платформ.
const PLAT = { NORMAL: 0, MOVING: 1, BREAK: 2 };

class Platform {
  constructor(game, x, y, type, spring) {
    this.game = game;
    this.w = CFG.PLAT_W;
    this.h = CFG.PLAT_H;
    this.x = x;                 // центр по X
    this.y = y;                 // верхняя кромка по Y
    this.type = type;
    this.spring = !!spring;
    this.vx = type === PLAT.MOVING ? rand(55, 120) * (chance(0.5) ? 1 : -1) : 0;
    this.broken = false;        // запущена анимация падения (для ломающихся)
    this.alpha = 1;
    this.dead = false;
  }

  get left() { return this.x - this.w / 2; }

  update(dt) {
    if (this.type === PLAT.MOVING && !this.broken) {
      this.x += this.vx * dt;
      if (this.left < 0) { this.x = this.w / 2; this.vx *= -1; }
      else if (this.x + this.w / 2 > this.game.W) { this.x = this.game.W - this.w / 2; this.vx *= -1; }
    }
    if (this.broken) {
      this.y += 520 * dt;
      this.alpha -= dt * 1.8;
      if (this.alpha <= 0) this.dead = true;
    }
  }

  scroll(dy) { this.y += dy; }

  // Можно ли на неё приземлиться прямо сейчас.
  get solid() { return !this.broken; }

  // Вызывается при приземлении игрока. Возвращает импульс прыжка или 0 (ломается).
  onLand() {
    if (this.type === PLAT.BREAK) {
      this.broken = true;
      return 0;
    }
    return this.spring ? CFG.SPRING_V : CFG.JUMP_V;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    const x = this.left, y = this.y, w = this.w, h = this.h, r = 6;

    let top, bottom;
    if (this.type === PLAT.MOVING) { top = '#5fd3ff'; bottom = '#2b8fd6'; }
    else if (this.type === PLAT.BREAK) { top = '#caa27a'; bottom = '#8a5a32'; }
    else { top = '#7CFC9B'; bottom = '#27a35a'; }

    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    this._roundRect(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // трещина на ломающейся
    if (this.type === PLAT.BREAK) {
      ctx.strokeStyle = 'rgba(60,30,10,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.42, y + h);
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.6, y + h);
      ctx.stroke();
    }

    // пружина
    if (this.spring && !this.broken) {
      const sx = this.x, sy = y;
      ctx.strokeStyle = '#d7d7e6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx - 6, sy - 8);
      ctx.lineTo(sx + 6, sy - 11);
      ctx.lineTo(sx - 6, sy - 14);
      ctx.lineTo(sx + 6, sy - 17);
      ctx.stroke();
      ctx.fillStyle = '#ffd54a';
      this._roundRect(ctx, sx - 9, sy - 22, 18, 6, 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

// Фабрика: выбирает тип/пружину по текущей сложности (0..1).
function makePlatform(game, x, y, diff) {
  const movingChance = lerp(0.08, 0.40, diff);
  const breakChance = lerp(0.04, 0.28, diff);
  const springChance = lerp(0.10, 0.04, diff);

  let type = PLAT.NORMAL;
  const roll = Math.random();
  if (roll < breakChance) type = PLAT.BREAK;
  else if (roll < breakChance + movingChance) type = PLAT.MOVING;

  // пружина только на надёжных платформах
  const spring = (type !== PLAT.BREAK) && chance(springChance);
  return new Platform(game, x, y, type, spring);
}
