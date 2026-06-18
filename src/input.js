// Управление: тач (половины экрана + свайп вверх) и клавиатура.
class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.W = canvas.clientWidth;
    this.keyLeft = false;
    this.keyRight = false;
    this.shootQueued = false;       // одноразовый запрос выстрела
    this.touches = new Map();        // id -> { startX, startY, startT, side, kind }

    this._bindTouch();
    this._bindKeyboard();
  }

  setWidth(w) { this.W = w; }

  // Направление движения: -1 влево, +1 вправо, 0 нет.
  moveDir() {
    let dir = 0;
    if (this.keyLeft) dir -= 1;
    if (this.keyRight) dir += 1;
    for (const t of this.touches.values()) {
      if (t.kind === 'shoot') continue;     // свайп вверх не двигает
      dir += t.side;
    }
    return dir > 0 ? 1 : (dir < 0 ? -1 : 0);
  }

  // Забрать одноразовый запрос выстрела.
  pollShoot() {
    if (this.shootQueued) { this.shootQueued = false; return true; }
    return false;
  }

  reset() {
    this.touches.clear();
    this.keyLeft = this.keyRight = false;
    this.shootQueued = false;
  }

  _bindTouch() {
    const c = this.canvas;
    const opt = { passive: false };

    c.addEventListener('touchstart', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const x = t.clientX;
        this.touches.set(t.identifier, {
          startX: x, startY: t.clientY, startT: performance.now(),
          side: x < this.W / 2 ? -1 : 1, kind: 'move',
        });
      }
    }, opt);

    c.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const rec = this.touches.get(t.identifier);
        if (!rec || rec.kind === 'shoot') continue;
        const dy = rec.startY - t.clientY;          // вверх — положительно
        const dx = Math.abs(t.clientX - rec.startX);
        if (dy > 34 && dy > dx) {                    // быстрый свайп вверх
          rec.kind = 'shoot';
          this.shootQueued = true;
        }
      }
    }, opt);

    const end = (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) this.touches.delete(t.identifier);
    };
    c.addEventListener('touchend', end, opt);
    c.addEventListener('touchcancel', end, opt);
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'ArrowLeft': case 'KeyA': this.keyLeft = true; break;
        case 'ArrowRight': case 'KeyD': this.keyRight = true; break;
        case 'Space': case 'ArrowUp': case 'KeyW':
          if (!e.repeat) this.shootQueued = true;
          e.preventDefault();
          break;
      }
    });
    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'ArrowLeft': case 'KeyA': this.keyLeft = false; break;
        case 'ArrowRight': case 'KeyD': this.keyRight = false; break;
      }
    });
  }
}
