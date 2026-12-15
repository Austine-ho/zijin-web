// 十二時辰時鐘。預設 1 現實分鐘 = 遊戲 1 刻（15 分鐘），一天 = 96 現實分鐘。
export const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const KE = ['初刻', '一刻', '二刻', '三刻', '正初刻', '正一刻', '正二刻', '正三刻'];
export const MIN_PER_DAY = 1440;

export const wrap = (m) => { m %= MIN_PER_DAY; return m < 0 ? m + MIN_PER_DAY : m; };
/** 子時 = 23:00–01:00 → 0；丑 = 1 … 亥 = 11 */
export const shichenOf = (m) => Math.floor((Math.floor(wrap(m) / 60) + 1) / 2) % 12;
export const keOf = (m) => Math.min(7, Math.floor((wrap(m + 60) % 120) / 15));
export const startMinute = (sc) => wrap(sc * 120 - 60);
export const inRange = (v, a, b) => (a <= b ? v >= a && v <= b : v >= a || v <= b);
export const scName = (sc) => SHICHEN[sc] + '時';
export const keName = (m) => KE[keOf(m)];
export const fmtTime = (m) => scName(shichenOf(m)) + keName(m);
export const clockText = (m) => {
  const h = Math.floor(wrap(m) / 60), mm = Math.floor(wrap(m) % 60);
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

export class GameClock {
  constructor() {
    this.day = 1;
    this.minute = 5 * 60;          // 卯時開局
    this.rate = 15 / 60;           // 遊戲分鐘 / 現實秒
    this.speed = 1;                // 除錯倍率（網址 ?speed=）
    this.paused = false;
    this.ff = null;                // 快進中 { remaining, rate, resolve }
    this._l = { shichen: [], ke: [], day: [], skip: [] };
    this._sync();
  }
  on(evt, fn) { this._l[evt].push(fn); return () => { this._l[evt] = this._l[evt].filter(f => f !== fn); }; }
  _emit(evt, ...a) { for (const f of this._l[evt]) f(...a); }
  _sync() { this.sc = shichenOf(this.minute); this.ke = keOf(this.minute); }

  get normalized() { return this.minute / MIN_PER_DAY; }
  get fastForwarding() { return !!this.ff; }

  set(minute, day = this.day) {
    this.minute = wrap(minute); this.day = Math.max(1, day | 0); this._sync();
    this._emit('shichen', this.sc); this._emit('ke', this.sc, this.ke); this._emit('skip');
  }

  update(dt) {
    if (this.ff) {
      const step = Math.min(this.ff.remaining, dt * this.ff.rate);
      this.ff.remaining -= step;
      this.advance(step);
      if (this.ff.remaining <= 1e-4) {
        const r = this.ff.resolve; this.ff = null;
        this._emit('skip'); r?.();
      }
      return;
    }
    if (!this.paused) this.advance(dt * this.rate * this.speed);
  }

  advance(min) {
    if (min <= 0) return;
    const oldSc = this.sc, oldKe = this.ke, oldDay = this.day;
    let m = this.minute + min;
    while (m >= MIN_PER_DAY) { m -= MIN_PER_DAY; this.day++; }
    this.minute = m; this._sync();
    if (this.day !== oldDay) this._emit('day', this.day);
    const scChanged = this.sc !== oldSc || min >= MIN_PER_DAY;
    if (scChanged) this._emit('shichen', this.sc);
    if (scChanged || this.ke !== oldKe) this._emit('ke', this.sc, this.ke);
  }

  /** 打坐快進：realSeconds 秒內推進 minutes，天色連續變化 */
  fastForward(minutes, realSeconds = 3) {
    if (this.ff || minutes <= 0) return Promise.resolve();
    return new Promise(resolve => { this.ff = { remaining: minutes, rate: minutes / realSeconds, resolve }; });
  }
  /** 快進到下一個指定時辰的開頭 */
  fastForwardTo(sc, realSeconds = 3) {
    let d = startMinute(sc) - this.minute;
    if (d <= 0.01) d += MIN_PER_DAY;
    return this.fastForward(d, realSeconds);
  }
}
