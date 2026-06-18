// Враг: парит и дрейфует по горизонтали, отскакивая от краёв.
// Убивается только выстрелом; контакт с игроком — смерть.
class Enemy {
  constructor(game, x, y) {
    this.game = game;
    this.w = CFG.ENEMY_W;
    this.h = CFG.ENEMY_H;
    this.x = x;
    this.y = y;
    this.vx = rand(40, 95) * (chance(0.5) ? 1 : -1);
    this.dead = false;
    this.dying = 0;       // таймер анимации смерти
    this.t = rand(0, 10);
  }

  update(dt) {
    if (this.dying > 0) {
      this.dying -= dt;
      if (this.dying <= 0) this.dead = true;
      return;
    }
    this.t += dt;
    this.x += this.vx * dt;
    if (this.x < this.w / 2) { this.x = this.w / 2; this.vx *= -1; }
    else if (this.x > this.game.W - this.w / 2) { this.x = this.game.W - this.w / 2; this.vx *= -1; }
  }

  scroll(dy) { this.y += dy; }

  kill() { if (this.dying <= 0) this.dying = 0.25; }

  get box() { return [this.x - this.w / 2, this.y - this.h / 2, this.w, this.h]; }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y + Math.sin(this.t * 3) * 3);
    if (this.dying > 0) {
      const k = 1 - this.dying / 0.25;
      ctx.globalAlpha = 1 - k;
      ctx.scale(1 + k * 0.6, 1 + k * 0.6);
    }
    const w = this.w, h = this.h;
    // тело
    ctx.fillStyle = '#8b5cf6';
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // глаза
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-9, -3, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -3, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1030';
    ctx.beginPath(); ctx.arc(-9, -2, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -2, 3.5, 0, Math.PI * 2); ctx.fill();
    // рот
    ctx.strokeStyle = '#3b1d6e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, 9); ctx.lineTo(-3, 12); ctx.lineTo(3, 9); ctx.lineTo(8, 12);
    ctx.stroke();
    ctx.restore();
  }
}
