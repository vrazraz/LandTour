// Герой: красный монстр. Движение, гравитация, автопрыжок, отрисовка.
class Player {
  constructor(game) {
    this.game = game;
    this.w = CFG.PLAYER_W;
    this.h = CFG.PLAYER_H;
    this.reset();
  }

  reset() {
    const g = this.game;
    this.x = g.W / 2;
    this.y = g.H - 140;
    this.vx = 0;
    this.vy = 0;
    this.dir = 1;       // 1 — смотрит вправо, -1 — влево
    this.scaleY = 1;    // squash & stretch
  }

  // Хитбокс уже спрайта для приятных приземлений.
  get hbW() { return this.w * 0.62; }
  get box() { return [this.x - this.hbW / 2, this.y - this.h / 2, this.hbW, this.h]; }
  get feet() { return this.y + this.h / 2; }

  jump(v) { this.vy = -v; this.scaleY = 0.7; }

  update(dt, input) {
    const g = this.game;

    // Горизонталь
    const target = input.moveDir() * CFG.MOVE_SPEED;
    if (target !== 0) {
      this.vx += Math.sign(target - this.vx) * CFG.MOVE_ACCEL * dt;
      if (Math.abs(this.vx - target) < 40) this.vx = target;
      this.dir = target > 0 ? 1 : -1;
    } else {
      const f = CFG.FRICTION * dt;
      if (this.vx > 0) this.vx = Math.max(0, this.vx - f);
      else this.vx = Math.min(0, this.vx + f);
    }
    this.x += this.vx * dt;

    // Wrap-around по краям экрана
    if (this.x < -this.w / 2) this.x = g.W + this.w / 2;
    else if (this.x > g.W + this.w / 2) this.x = -this.w / 2;

    // Гравитация
    this.vy += CFG.GRAVITY * dt;
    this.y += this.vy * dt;

    // Восстановление squash
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 12);
  }

  draw(ctx, img) {
    const w = this.w;
    const h = this.h * this.scaleY;
    const yOff = (this.h - h);   // прижать «низ» при сжатии
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.dir, 1);
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, -w / 2, -h / 2 + yOff / 2, w, h);
    } else {
      // запасная отрисовка, пока спрайт не загрузился
      ctx.fillStyle = '#e8302a';
      ctx.beginPath();
      ctx.ellipse(0, yOff / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
