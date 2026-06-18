// Снаряд: летит строго вверх.
class Bullet {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 6;
    this.vy = -CFG.BULLET_V;
    this.dead = false;
    this.trail = 0;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.trail = clamp(this.trail + dt * 60, 0, 18);
    if (this.y < -30) this.dead = true;
  }

  scroll(dy) { this.y += dy; }

  // Прямоугольник для коллизий.
  get box() { return [this.x - this.r, this.y - this.r, this.r * 2, this.r * 2]; }

  draw(ctx) {
    ctx.save();
    // хвост
    const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.trail);
    grad.addColorStop(0, 'rgba(255, 230, 120, 0.9)');
    grad.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = this.r * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x, this.y + this.trail);
    ctx.stroke();
    // ядро
    ctx.fillStyle = '#fff3b0';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
