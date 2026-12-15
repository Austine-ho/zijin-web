// 新手教學：新遊戲第一次進場時，一步一步提示操作（做到了才換下一句），做完記旗標不再出現。
const STEPS = [
  { pc: '用 W A S D 走路，按住 Shift 奔跑', mobile: '用左手在螢幕左半邊拖曳＝搖桿走路', done: (g, s) => s.moved > 4 },
  { pc: '按住滑鼠拖曳可以轉動視角，滾輪拉遠拉近', mobile: '右手在螢幕右半邊拖曳＝轉動視角', done: (g, s) => s.t > 5 },
  { pc: '點左上角的線報，會自動走向目標（J 打開密錄）', mobile: '點左上角的線報，會自動走向目標', done: (g, s) => g.player.auto || s.t > 10 },
  { pc: '頭上有標記的就是線索。走近按 E 交談；有人密談時，站在幾步外偷聽', mobile: '頭上有標記的就是線索。走近點「交談」；有人密談時，站在幾步外偷聽', done: (g, s) => g.case?.d.clues.length > 0 || s.t > 25 },
  { pc: '空白鍵＝躍，空中再按＝二段躍；貼牆按住＝飛簷走壁', mobile: '點燕子＝躍，空中再點＝二段躍；貼牆按住＝飛簷走壁', done: (g, s) => s.jumps > 1 || s.t > 12 },
  { pc: '入夜後會有刺客，按 F 出招（會自動轉向最近的敵人）', mobile: '入夜後會有刺客，點雙劍出招（會自動轉向最近的敵人）', done: (g, s) => s.t > 7 },
  { pc: '時間不夠？按 T 打坐快進到下一個時辰。期限前沒破案，一切重來', mobile: '時間不夠？點「打坐」快進到下一個時辰。期限前沒破案，一切重來', done: (g, s) => s.t > 8 },
];
const FLAG = 'tutorial_done';

export class Tutorial {
  constructor(game, mobile) {
    this.g = game; this.mobile = mobile; this.i = -1; this.s = null;
    this.el = document.getElementById('tip');
  }
  update(dt) {
    const g = this.g;
    if (g.mode !== 'play' || g.busy || g.state.hasFlag(FLAG)) { this.show(null); return; }
    if (this.i < 0) this.next();
    const s = this.s; s.t += dt;
    const p = g.player.pos; if (this.last) s.moved += Math.hypot(p.x - this.last.x, p.z - this.last.z); this.last = p.clone();
    if (!g.player.grounded && !s.air) { s.jumps++; s.air = true; } if (g.player.grounded) s.air = false;
    if (s.t > 0.8 && STEPS[this.i].done(g, s)) this.next();
  }
  next() {
    this.i++; this.s = { t: 0, moved: 0, jumps: 0, air: false }; this.last = null;
    if (this.i >= STEPS.length) { this.g.state.setFlag(FLAG); this.g.saveNow(); this.show(null); return; }
    this.show(`<b>指點 ${this.i + 1}/${STEPS.length}</b>${STEPS[this.i][this.mobile ? 'mobile' : 'pc']}<button id="tipSkip">略過教學</button>`);
    document.getElementById('tipSkip').onclick = (e) => { e.stopPropagation(); this.g.state.setFlag(FLAG); this.g.saveNow(); this.show(null); };
  }
  show(html) {
    if (html === this._html) return; this._html = html;
    this.el.classList.toggle('hidden', !html);
    if (html) this.el.innerHTML = html;
  }
}
