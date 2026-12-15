// 鍵盤＋觸控搖桿＋拖曳轉視角＋按鈕。
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.stick = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
    this.look = { id: null, lx: 0, ly: 0, dx: 0, dy: 0 };
    this.jumpHeld = false; this.jumpPressed = false; this.actPressed = false; this.attackPressed = false; this.zoom = 0;
    this.enabled = true;
    const stickEl = document.getElementById('stick'), knobEl = document.getElementById('knob');

    addEventListener('keydown', e => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Space') { e.preventDefault(); this.jumpHeld = true; this.jumpPressed = true; }
      if (e.code === 'KeyE' || e.code === 'Enter') this.actPressed = true;
      if (e.code === 'KeyF') this.attackPressed = true;
    });
    addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'Space') this.jumpHeld = false; });
    addEventListener('blur', () => { this.keys.clear(); this.jumpHeld = false; });

    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && !this.stick.active) {
        Object.assign(this.stick, { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
        stickEl.style.display = 'block'; stickEl.style.left = (e.clientX - 60) + 'px'; stickEl.style.top = (e.clientY - 60) + 'px';
      } else if (this.look.id === null) Object.assign(this.look, { id: e.pointerId, lx: e.clientX, ly: e.clientY });
    });
    addEventListener('pointermove', e => {
      if (e.pointerId === this.stick.id) {
        const dx = e.clientX - this.stick.ox, dy = e.clientY - this.stick.oy, len = Math.min(48, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
        this.stick.x = Math.cos(a) * len / 48; this.stick.y = Math.sin(a) * len / 48;
        knobEl.style.left = (38 + this.stick.x * 48) + 'px'; knobEl.style.top = (38 + this.stick.y * 48) + 'px';
      } else if (e.pointerId === this.look.id) {
        this.look.dx += e.clientX - this.look.lx; this.look.dy += e.clientY - this.look.ly;
        this.look.lx = e.clientX; this.look.ly = e.clientY;
      }
    });
    const end = e => {
      if (e.pointerId === this.stick.id) { Object.assign(this.stick, { active: false, id: null, x: 0, y: 0 }); stickEl.style.display = 'none'; knobEl.style.left = knobEl.style.top = '38px'; }
      if (e.pointerId === this.look.id) this.look.id = null;
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    addEventListener('wheel', e => { this.zoom += e.deltaY * 0.005; }, { passive: true });

    const jb = document.getElementById('btnJump');
    jb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.jumpHeld = true; this.jumpPressed = true; jb.setPointerCapture(e.pointerId); });
    const jEnd = () => { this.jumpHeld = false; };
    jb.addEventListener('pointerup', jEnd); jb.addEventListener('pointercancel', jEnd); jb.addEventListener('lostpointercapture', jEnd);
    document.getElementById('btnAttack').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.attackPressed = true; });
    document.getElementById('btnAct').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.actPressed = true; });
  }

  /** 移動向量（x 右、z 後；搖桿推到底 = 奔跑） */
  move() {
    let x = 0, z = 0;
    if (!this.enabled) return { x, z, run: false };
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) z -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) z += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    x += this.stick.x; z += this.stick.y;
    const mag = Math.min(1, Math.hypot(x, z));
    const run = k.has('ShiftLeft') || k.has('ShiftRight') || (this.stick.active && mag > 0.85);
    return { x, z, mag, run };
  }
  consumeLook() { const d = { x: this.look.dx, y: this.look.dy }; this.look.dx = this.look.dy = 0; return d; }
  consumeJump() { const j = this.jumpPressed; this.jumpPressed = false; return j && this.enabled; }
  consumeAct() { const a = this.actPressed; this.actPressed = false; return a; }
  consumeAttack() { const a = this.attackPressed; this.attackPressed = false; return a && this.enabled; }
  consumeZoom() { const z = this.zoom; this.zoom = 0; return z; }
}
