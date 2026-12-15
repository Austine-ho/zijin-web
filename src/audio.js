// 背景音樂：Pixabay 真人創作的古風配樂（Pixabay Content License，可商用、免標示；來源見 CREDITS.md）。
// 依情境（標題／沙盤、白晝、室內、夜晚、戰鬥）交叉淡入；各曲響度用 WebAudio 增益對齊（ffmpeg ebur128 量測）。
const TRACKS = {
  title:    { src: 'audio/title.mp3',    gain: 0.47 },   // -13.4 LUFS
  day:      { src: 'audio/day.mp3',      gain: 0.68 },   // -16.6 LUFS
  interior: { src: 'audio/interior.mp3', gain: 2.0 },    // -26.0 LUFS
  night:    { src: 'audio/night.mp3',    gain: 0.49 },   // -13.8 LUFS
  battle:   { src: 'audio/battle.mp3',   gain: 0.70 },   // -16.9 LUFS
};
const FADE = 2.2;
// 音效（Pixabay 真人錄音，已裁短、單聲道、響度對齊；tools 見 README）
const SFX = ['swing', 'hit', 'punch', 'hurt', 'pickup', 'page', 'gong', 'bell'];

export class Music {
  constructor(settings) {
    this.settings = settings; this.ctx = null; this.master = null;
    this.chans = {}; this.want = null; this.cur = null; this.buf = {};
  }
  /** 播音效：rate 會隨機微調，連打不會像機器 */
  sfx(name, vol = 1) {
    if (!this.ctx || !this.settings.sfx || !this.buf[name]) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = this.buf[name]; s.playbackRate.value = 0.94 + Math.random() * 0.12;
    g.gain.value = vol * this.settings.volume * 1.4;
    s.connect(g).connect(this.ctx.destination); s.start();
  }
  loadSfx() {
    for (const n of SFX) fetch(`audio/sfx/${n}.mp3`).then(r => r.arrayBuffer()).then(a => this.ctx.decodeAudioData(a)).then(b => { this.buf[n] = b; }).catch(() => {});
  }
  /** 瀏覽器規定要有使用者手勢才能出聲：第一次點擊／按鍵時呼叫 */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.applyVolume(); this.loadSfx();
    if (this.want) { const w = this.want; this.want = null; this.play(w); }
  }
  applyVolume() {
    if (!this.master) return;
    const v = this.settings.music ? this.settings.volume : 0;
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15);
  }
  chan(name) {
    if (this.chans[name]) return this.chans[name];
    const el = new Audio(TRACKS[name].src); el.loop = true; el.preload = 'none'; el.crossOrigin = 'anonymous';
    const src = this.ctx.createMediaElementSource(el), g = this.ctx.createGain();
    g.gain.value = 0; src.connect(g).connect(this.master);
    return (this.chans[name] = { el, g });
  }
  /** 切到某首曲子（同一首就不動） */
  play(name) {
    if (!TRACKS[name] || this.want === name) return;
    this.want = name;
    if (!this.ctx) return;   // 等 unlock
    const t = this.ctx.currentTime;
    for (const [n, c] of Object.entries(this.chans)) if (n !== name) {
      c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + FADE);
      clearTimeout(c.stop); c.stop = setTimeout(() => { if (this.want !== n) c.el.pause(); }, FADE * 1000 + 200);
    }
    const c = this.chan(name);
    clearTimeout(c.stop);
    c.el.play().catch(() => {});
    c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(TRACKS[name].gain, t + FADE);
    this.cur = name;
  }
  /** 依遊戲狀態挑曲子（每幀呼叫，很便宜） */
  update(game) {
    let name = 'title';
    if (game.mode === 'play') {
      const fighting = game.combat?.enemies.some(e => !e.dead && e.state === 'chase');
      const m = game.clock.minute;
      name = fighting ? 'battle' : game.zone?.kind === 'interior' ? 'interior' : (m < 330 || m >= 1170) ? 'night' : 'day';
    }
    this.play(name);
  }
}
