// 第一案「子時刺駕」：十二時辰輪迴推理（設計見 DESIGN.md）。
// 一天＝卯時到子時。子時一到皇上駕崩 → 回到卯時；線索（知識）保留，衣裳、被發現的密談歸零。
// 動詞：竊聽（listen）、搜查（search）、問話（talk）、喬裝（outfit）、推理（五格填空）。
import * as THREE from 'three';
import { NPCS, entryFor } from './npcData.js';
import { ZONES } from './zones/index.js';

const SC = '子丑寅卯辰巳午未申酉戌亥';
export const START_MIN = 6 * 60, END_MIN = 23 * 60;
const DEF = Object.fromEntries(NPCS.map(d => [d.id, d]));
const nameOf = (id) => DEF[id]?.title ?? id;
const zoneName = (id) => ZONES[id]?.name?.split(' · ')[0] ?? '';
const NW = '09_Zone_Neiwufu', TY = '10_Zone_Taiyiyuan', CP = '12_Zone_ColdPalace', RY = 'Room_Yangxin', SW = '11_Zone_Shenwumen', QQ = '04_Zone_Qianqingmen';

// ── 推理：五格填空 ──
const SLOTS = [['who', '主使'], ['why', '動機'], ['hand', '下手者'], ['via', '下毒的載體'], ['poison', '毒物']];
const ANSWER = { who: '總管太監', why: '替兄報文字獄之仇', hand: '御膳房幫廚', via: '燕窩粥', poison: '砒霜' };
const sentence = (s, blank = (k) => `【${s[k] || '？'}】`) =>
  `${blank('who')}為了${blank('why')}，指使${blank('hand')}，在子時的${blank('via')}裡下了${blank('poison')}。`;

// ── 線報：每一條是一個「何時、何地、做什麼」的機會（像《Hitman》的 Opportunity、《穆修拉的假面》的手冊）──
// known：開局就知道的傳聞；after：得到其中任一線索後才出現。
export const LEADS = [
  { id: 'astro', type: 'talk', npc: 'astronomer', zone: SW, known: true, title: '欽天監的預言',
    hint: '欽天監監正今早說了句「帝星有厄」，臉色很難看。',
    text: '（監正盯著你，臉色發白）……你身上有股不屬於今日的氣。你見過子時了，是不是？\n\n熒惑守心，帝星有厄——禍從口入。去問問給皇上做吃的、配藥的人。',
    clue: { title: '禍從口入', words: {} } },
  { id: 'kitchen', type: 'talk', npc: 'cook', zone: NW, known: true, title: '御廚的抱怨',
    hint: '御膳房的御廚掌管皇上每一口吃的。',
    text: '皇上子時的宵夜？向來是一碗冰糖燕窩粥，我親手燉。\n\n可今兒怪了——總管公公特意交代，粥由幫廚小順子送進養心殿，不許我插手。',
    clue: { title: '子時的燕窩粥換人送', words: { hand: ['御膳房幫廚'], via: ['燕窩粥'] } } },
  { id: 'ty_deal', type: 'listen', npcs: ['physician2', 'cook2'], zone: TY, sc: [6, 6], after: ['kitchen', 'astro'], title: '藥圃角落的交易',
    hint: '午時，有人看見幫廚小順子溜去太醫院藥圃。',
    lines: [['physician2', '東西在這兒。一錢，多一分都沒有。'], ['cook2', '孫爺放心，銀子事成之後，總管公公一文不少。'],
      ['physician2', '這可是砒霜！要是驗出來，咱倆都得凌遲。'], ['cook2', '驗不出來——御膳房那塊試毒的銀牌，早讓人換了。'], ['physician2', '……我什麼都沒說，你什麼都沒拿。走吧。']],
    clue: { title: '一錢砒霜', words: { poison: ['砒霜'], hand: ['太醫院吏目'], who: ['總管太監'] } } },
  { id: 'cabinet', type: 'search', zone: TY, at: [0, 1.2, -9.4], r: 3.2, after: ['astro', 'ty_deal'], title: '百子櫃的取藥簿', label: '翻查百子櫃取藥簿',
    hint: '太醫院正堂百子櫃旁擺著取藥簿——閒雜人等進不了正堂。',
    text: '百子櫃最下層「砒石」一格，少了一錢。\n\n取藥簿上今天的簽名：孫吏目。用途一欄寫著——「滅鼠」。',
    clue: { title: '取藥簿上的簽名', words: { poison: ['砒霜'], hand: ['太醫院吏目'] } } },
  { id: 'silver', type: 'search', zone: NW, at: [30, 1.2, 6.4], r: 3.4, sc: [7, 11], after: ['ty_deal'], title: '試毒銀牌', label: '拿起灶邊的試毒銀牌',
    hint: '御膳房灶邊掛著試毒的銀牌，未時以後沒人看著。',
    text: '你拿起試毒銀牌，輕得不對勁。用指甲一刮，露出灰白的錫色。\n\n真的銀牌被調了包——今晚的粥就算有毒，也驗不出來。',
    clue: { title: '銀牌是錫做的', words: { via: ['燕窩粥'] } } },
  { id: 'cold_meet', type: 'listen', npcs: ['chief', 'cook2'], zone: CP, sc: [9, 9], after: ['ty_deal', 'silver'], title: '冷宮的密會',
    hint: '酉時天黑以後，冷宮院裡有人碰頭。',
    lines: [['chief', '亥時正刻，粥送進養心殿，親手端到御榻前。'], ['cook2', '公公，事成之後……真能放我出宮？'], ['chief', '出宮、置地、娶媳婦，都依你。'],
      ['cook2', '可那是皇上啊……'], ['chief', '皇上？三年前我哥哥人頭落地的時候，皇上眼睛都沒眨一下。']],
    clue: { title: '總管太監的私仇', words: { who: ['總管太監'] } } },
  { id: 'laborer', type: 'talk', npc: 'laborer', zone: CP, after: ['cold_meet'], title: '老嬤嬤的往事',
    hint: '辛者庫的老嬤嬤在宮裡四十年，誰的底細她都知道。',
    text: '總管公公？他原姓王，江西人。三年前他哥哥寫了本字書，叫什麼《字貫》，說是犯了聖諱……一家子都沒了。\n\n（壓低聲音）他每到夜裡，就來冷宮燒紙。',
    clue: { title: '《字貫》案', words: { why: ['替兄報文字獄之仇'] } } },
  { id: 'letter', type: 'search', zone: CP, anchor: 'cold_yard', up: 0.8, r: 3, sc: [9, 11], after: ['laborer', 'cold_meet'], title: '火盆裡的殘信', label: '撥開火盆裡的紙灰',
    hint: '冷宮院角的火盆，入夜後有人來燒紙。',
    text: '半張燒焦的信：\n「……兄錫侯以《字貫》一案伏誅，闔門十餘口……弟忍辱侍君三十年，今當以血還血……」',
    clue: { title: '燒剩的半封信', words: { why: ['替兄報文字獄之仇'] } } },
  { id: 'heshen', type: 'listen', npcs: ['heshen', 'e_ledger'], zone: NW, sc: [9, 10], known: true, title: '和珅的帳',
    hint: '灑掃太監說：和大人傍晚常在內務府關起門來算帳。',
    lines: [['heshen', '這筆三萬兩，記到河工上。'], ['e_ledger', '大人，河工去年才撥過……要是皇上問起……'],
      ['heshen', '皇上要知道的只有一件事：萬壽無疆。其他的，有我。'], ['e_ledger', '嗻……']],
    clue: { title: '三萬兩的去向', words: { who: ['和珅'], why: ['掩蓋貪墨庫銀'] } } },
  { id: 'consort', type: 'listen', npcs: ['consort', 'physician'], zone: TY, sc: [8, 8], known: true, title: '令妃的秘密',
    hint: '儲秀宮的宮女說：令妃娘娘申時常獨自出門，不讓人跟。',
    lines: [['consort', '這脈……你照實說。'], ['physician', '恭喜娘娘，是喜脈，已兩月有餘。'],
      ['consort', '先別聲張。這宮裡，有了孩子的人最招人恨。'], ['physician', '臣明白。安胎藥臣親自煎，不經旁人之手。']],
    clue: { title: '令妃的喜脈', words: { who: ['令妃'], why: ['爭寵'], via: ['安胎藥'] } } },
  { id: 'agui', type: 'talk', npc: 'agui', zone: QQ, known: true, title: '阿桂的疑心',
    hint: '軍機大臣阿桂兼管宮禁防務，辰時、未時在軍機處。',
    text: '夜裡的刺客？幾隻耗子罷了。\n\n怪的是，每回刺客一鬧，養心殿的侍衛就被調去追——誰調的？總管太監的手令。',
    clue: { title: '被調走的侍衛', words: { hand: ['夜襲刺客'], poison: ['刀劍'] } } },
  // 衣裳（每一輪都要重新拿）
  { id: 'robe_doc', type: 'outfit', look: 'physician', zone: CP, at: [24, 1.2, -0.6], r: 2.6, known: true, title: '借一套御醫官服', label: '取走晾著的御醫官服',
    hint: '辛者庫晾著各宮送洗的衣裳。穿上御醫官服，就能進太醫院正堂。' },
  { id: 'robe_guard', type: 'outfit', look: 'guard', zone: CP, at: [36, 1.2, -0.6], r: 2.6, known: true, title: '借一套侍衛號衣', label: '取走晾著的侍衛號衣',
    hint: '穿上侍衛號衣，入夜後就能進養心殿。' },
  // 最後一搏：亥時打翻燕窩粥（保駕結局）
  { id: 'soup', type: 'soup', zone: RY, anchor: 'soup', up: 1, r: 2.6, sc: [11, 11], after: ['silver', 'cold_meet', 'kitchen'], title: '打翻燕窩粥', label: '「不小心」打翻燕窩粥',
    hint: '亥時，燕窩粥會送到養心殿御榻前。來得及的話……' },
];
const CLUE_LEADS = LEADS.filter(l => l.clue);
const L = Object.fromEntries(LEADS.map(l => [l.id, l]));

// 禁地：身分不對，被人看見就累積可疑度
const RESTRICT = [
  { zone: TY, area: (p) => p.z < -1, allow: ['physician'], name: '太醫院正堂', who: '御醫', text: '太醫院正堂，閒雜人等不得入內！' },
  { zone: RY, sc: [9, 0], allow: ['guard'], name: '養心殿（入夜）', who: '御前太監', text: '入夜了，萬歲爺歇著，誰准你進來的？' },
];
const inSc = (sc, [a, b]) => a <= b ? sc >= a && sc <= b : sc >= a || sc <= b;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Case {
  constructor(game) {
    this.g = game; this.bubbles = new Map(); this.barkCd = {}; this.listen = null; this.sus = 0; this.busy = false;
    for (const id of ['cine', 'ending', 'choice', 'listenBar', 'susBar']) if (!$(id)) document.body.insertAdjacentHTML('beforeend', `<div id="${id}" class="hidden"></div>`);
    $('cine').addEventListener('pointerdown', () => { this._skip = true; });
  }
  get d() {
    const s = this.g.state.data;
    return (s.case ??= { loop: 1, clues: [], burned: [], outfit: null, track: null, slots: {}, ending: null, hours: 0, started: false });
  }
  get look() { return this.d.outfit ?? 'eunuch'; }
  has(id) { return this.d.clues.includes(id); }
  known(l) { return l.known || (l.after ?? []).some(c => this.has(c)); }
  words(slot) {
    const out = [];
    for (const l of CLUE_LEADS) if (this.has(l.id)) for (const w of l.clue.words[slot] ?? []) if (!out.includes(w)) out.push(w);
    return out;
  }

  // ── 開局／輪迴 ──
  async newGame() {
    const g = this.g; g.state.data.case = null; this.d.started = true;
    g.clock.set(START_MIN, 1);
    await this.cinematic([
      '乾隆四十五年，臘月。', '你是剛進宮三天的小太監，小福子。', '那一夜，子時——', '養心殿傳出一聲驚呼。', '皇上駕崩了。', '……',
      '然後，你在卯時的鐘聲裡醒來。', '又是同一天。', '這一次，找出兇手。'], { red: [3, 4] });
    await g.travel('01_Zone_Wumen', 'default', 'map');
    g.ui.dialog('密錄', '你記得昨夜發生的一切——而別人都不記得。\n\n子時一到，一切重來；但你查到的線索會留下。', 'seal');
    g.ui.dialog('密錄', '・左上角是正在追的「線報」，點一下自動前往\n・密談要靠近才聽得清，太近會被發現\n・打坐可快進到下一個時辰\n・湊齊五個詞，在「密錄」裡推理、揭發', 'seal');
  }
  async die(reason = 'poison') {
    if (this.busy) return; this.busy = true;
    const g = this.g; g.input.enabled = false;
    const lines = reason === 'framed'
      ? ['「大膽奴才，竟敢誣陷！」', '你被拖到午門外，杖責八十。', '……', '卯時的鐘聲，又響了。']
      : ['子時。', '養心殿傳出一聲驚呼——', '皇上駕崩。', '……', '卯時的鐘聲，又響了。'];
    await this.cinematic([...lines, `第 ${this.d.loop + 1} 次輪迴`], { red: reason === 'framed' ? [1] : [1, 2] });
    this.resetLoop();
    g.input.enabled = true; this.busy = false;
  }
  resetLoop() {
    const g = this.g, d = this.d;
    d.loop++; d.burned = []; d.outfit = null; this.sus = 0; this.listen = null;
    g.clock.set(START_MIN, 1);
    g.combat.hp = g.combat.maxHp;
    g.travel('01_Zone_Wumen', 'default', 'map');
    g.ui.toast(`第 ${d.loop} 次輪迴 · 已知線索 ${d.clues.length}/${CLUE_LEADS.length}`, 3200);
  }

  // ── 每幀 ──
  update(dt) {
    const g = this.g, d = this.d;
    if (!d.started || g.mode !== 'play' || g.busy || this.busy || d.ending) { this.hideBars(); return; }
    d.hours += dt * g.clock.rate / 60;
    const m = g.clock.minute;
    if (m >= END_MIN || m < START_MIN - 90) { this.die(); return; }
    this.updateCountdown(m);
    this.updateListen(dt);
    this.updateSuspicion(dt);
    this.updateBarks(dt);
    this.drawBubbles();
  }
  updateCountdown(m) {   // 時辰牌第三行改成倒數（第幾輪寫在任務欄）
    const left = END_MIN - m, el = $('dayName');
    const txt = left > 120 ? `距子時${Math.floor(left / 120)}時辰` : `距子時${Math.ceil(left / 15)}刻`;
    if (this._cd !== txt) { el.textContent = txt; this._cd = txt; }
    $('clockBox').classList.toggle('urgent', left <= 120);
  }
  hideBars() { for (const id of ['listenBar', 'susBar']) $(id)?.classList.add('hidden'); this.clearBubbles(); }

  /** 竊聽：兩人都到定點、時辰對了才會開口；2.4～9 公尺內才聽得清 */
  activeTalks() {
    const g = this.g, dir = g.director; if (!dir) return [];
    const out = [];
    for (const l of LEADS) {
      if (l.type !== 'listen' || l.zone !== g.zone.id || this.has(l.id) || this.d.burned.includes(l.id) || !inSc(g.clock.sc, l.sc)) continue;
      const as = l.npcs.map(id => dir.actors.get(id));
      if (as.some(a => !a || a.mode === 'walk' || a.mode === 'leaving')) continue;
      out.push({ l, as });
    }
    return out;
  }
  updateListen(dt) {
    const g = this.g, p = g.player.pos, bar = $('listenBar');
    let shown = false;
    for (const { l, as } of this.activeTalks()) {
      const mid = as[0].root.position.clone().add(as[1].root.position).multiplyScalar(0.5);
      const dist = Math.hypot(mid.x - p.x, mid.z - p.z);
      const L0 = this.listen?.id === l.id ? this.listen : (this.listen = { id: l.id, t: 0 });
      const idx = Math.min(l.lines.length - 1, Math.floor(L0.t / 3.6));
      const [who] = l.lines[idx], speaker = as[l.npcs.indexOf(who)] ?? as[0];
      if (dist < 2.3) {   // 太近：被發現
        this.d.burned.push(l.id); this.listen = null; this.sus = Math.min(99, this.sus + 35);
        this.bubble(speaker.def.id, speaker, '……！你在這兒做什麼？'); g.music.sfx('hurt', 0.6);
        g.ui.toast('他們發現了你，各自散去——這一輪聽不到了', 3200);
        continue;
      }
      if (dist <= 9) {
        L0.t += dt;
        this.bubble(speaker.def.id, speaker, l.lines[idx][1], 0.25);
        const pct = Math.min(100, L0.t / (l.lines.length * 3.6) * 100);
        bar.innerHTML = `<b>竊聽中</b><i><s style="width:${pct.toFixed(0)}%"></s></i>`; shown = true;
        if (L0.t >= l.lines.length * 3.6) { this.listen = null; this.gain(l); }
      } else if (dist <= 18) {
        this.bubble(speaker.def.id, speaker, '（……竊竊私語……）', 0.25);
        bar.innerHTML = '<b>有人在密談</b><span>再靠近些（別太近）</span>'; shown = true;
      }
    }
    bar.classList.toggle('hidden', !shown);
  }

  /** 禁地可疑度 */
  updateSuspicion(dt) {
    const g = this.g, p = g.player.pos, bar = $('susBar');
    const rule = RESTRICT.find(r => r.zone === g.zone.id && (!r.sc || inSc(g.clock.sc, r.sc)) && (!r.area || r.area(p)));
    const bad = rule && !rule.allow.includes(this.look);
    if (rule && rule !== this._rule) { if (bad) g.ui.toast(`【${rule.name}】${rule.allow.includes('guard') ? '只有侍衛能進出' : '只有御醫能進出'}——別被人看見`, 2800); }
    this._rule = rule;
    let seen = 0, seer = null;
    if (bad) for (const a of g.director?.actors.values() ?? []) {
      if (a.mode === 'leaving' || a.entry?.anchor === 'bed') continue;
      const dx = p.x - a.root.position.x, dz = p.z - a.root.position.z, d = Math.hypot(dx, dz);
      if (d > 11 || Math.abs(p.y - a.root.position.y) > 3) continue;
      const face = (Math.sin(a.yaw) * dx + Math.cos(a.yaw) * dz) / (d || 1);
      if (d < 4 || face > 0.3) { seen++; seer = a; }
    }
    this.sus = THREE.MathUtils.clamp(this.sus + (seen ? 38 * Math.min(2, seen) : -16) * dt, 0, 100);
    if (seer && (!this._warned || performance.now() - this._warned > 5000)) { this._warned = performance.now(); this.bubble(seer.def.id, seer, rule.text); }
    if (this.sus > 0.5) bar.innerHTML = `<b>${seen ? '有人盯著你' : '可疑'}</b><i><s style="width:${this.sus.toFixed(0)}%"></s></i>`;
    bar.classList.toggle('hidden', this.sus <= 0.5); bar.classList.toggle('seen', !!seen);
    if (this.sus >= 100) this.caught(rule);
  }
  async caught(rule) {
    const g = this.g; this.sus = 0; this.busy = true;
    g.ui.dialog(rule.who, `「站住！${rule.text}」\n\n你被扭送出去，挨了二十板子，在午門外趴了一個時辰。身上的衣裳也被扒走了。`, 'guard');
    this.d.outfit = null;
    g.clock.set(Math.min(END_MIN - 5, g.clock.minute + 60), g.clock.day);
    await g.travel('01_Zone_Wumen', 'default', 'door');
    this.busy = false;
  }

  /** 路人閒聊：走近有台詞的人物，頭上冒一句（宮裡才像活的） */
  updateBarks(dt) {
    const g = this.g, p = g.player.pos;
    if ((this._bk = (this._bk ?? 0) + dt) < 0.8) return; this._bk = 0;
    const talking = new Set(this.activeTalks().flatMap(t => t.l.npcs));
    for (const a of g.director?.actors.values() ?? []) {
      const id = a.def.id; if (talking.has(id) || !a.entry?.line) continue;
      const d = a.root.position.distanceTo(p); if (d > 6) continue;
      if ((this.barkCd[id] ?? 0) > performance.now()) continue;
      this.barkCd[id] = performance.now() + 30000;
      this.bubble(id, a, a.entry.line.length > 26 ? a.entry.line.slice(0, 25) + '……' : a.entry.line, 4);
      break;
    }
  }

  // ── 頭上對話氣泡（DOM，投影到螢幕）──
  bubble(key, actor, text, secs = 3.5) {
    let b = this.bubbles.get(key);
    if (!b) { const el = document.createElement('div'); el.className = 'bubble'; document.body.appendChild(el); b = { el }; this.bubbles.set(key, b); }
    if (b.text !== text) { b.el.textContent = text; b.text = text; }
    b.actor = actor; b.until = performance.now() + secs * 1000;
  }
  drawBubbles() {
    const cam = this.g.camera, v = new THREE.Vector3(), now = performance.now();
    for (const [k, b] of this.bubbles) {
      if (now > b.until || !b.actor.root.parent) { b.el.remove(); this.bubbles.delete(k); continue; }
      v.copy(b.actor.root.position); v.y += 2.55; v.project(cam);
      const off = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1;
      b.el.style.display = off ? 'none' : '';
      if (!off) b.el.style.transform = `translate(${((v.x * .5 + .5) * innerWidth).toFixed(0)}px, ${((-v.y * .5 + .5) * innerHeight).toFixed(0)}px) translate(-50%, -100%)`;
    }
  }
  clearBubbles() { for (const b of this.bubbles.values()) b.el.remove(); this.bubbles.clear(); }

  // ── 線索入手 ──
  gain(l) {
    const g = this.g, d = this.d;
    if (this.has(l.id)) return;
    d.clues.push(l.id);
    if (d.track === l.id) d.track = null;
    g.music.sfx('gong', 0.8);
    const ws = Object.values(l.clue.words).flat();
    const fresh = LEADS.filter(x => !x.known && x.after?.includes(l.id) && x.after.filter(c => this.has(c)).length === 1);
    g.ui.toast(`密錄新增【${l.clue.title}】 ${d.clues.length}/${CLUE_LEADS.length}`, 3000);
    if (l.type === 'listen') g.ui.dialog('竊聽所得 · ' + l.clue.title, l.lines.map(([w, t]) => `${nameOf(w)}：「${t}」`).join('\n') +
      (ws.length ? `\n\n【新詞】${ws.join('、')}` : '') + (fresh.length ? `\n【新線報】${fresh.map(f => f.title).join('、')}` : ''), 'seal');
    else if (ws.length || fresh.length) g.ui.dialog('密錄', (ws.length ? `【新詞】${ws.join('、')}` : '') + (fresh.length ? `\n【新線報】${fresh.map(f => f.title).join('、')}` : ''), 'seal');
    g.ui.updateQuestTracker(); g.saveNow();
  }

  // ── 互動（main.js findAction 先問這裡）──
  spotPos(l) {
    const a = l.anchor && this.g.data?.anchors?.[l.anchor];
    if (a) return a.pos.clone().setY(a.pos.y + (l.up ?? 1));
    return l.at ? new THREE.Vector3(...l.at) : null;
  }
  findAction(center) {
    const g = this.g; if (!this.d.started || this.d.ending) return null;
    for (const l of LEADS) {
      if (!['search', 'outfit', 'soup'].includes(l.type) || l.zone !== g.zone.id) continue;
      if (l.sc && !inSc(g.clock.sc, l.sc)) continue;
      if (l.type === 'search' && this.has(l.id)) continue;
      if (l.type === 'outfit' && this.look === l.look) continue;
      const p = this.spotPos(l); if (!p || p.distanceTo(center) > l.r) continue;
      return { label: l.label, run: () => this.runSpot(l) };
    }
    return null;
  }
  runSpot(l) {
    const g = this.g;
    if (l.type === 'search') { g.ui.dialog(l.title, l.text, 'letter'); this.gain(l); return; }
    if (l.type === 'outfit') {
      this.d.outfit = l.look; g.player.setLook(l.look); g.music.sfx('pickup');
      g.ui.toast(`換上了${l.look === 'guard' ? '侍衛號衣' : '御醫官服'}（被侍衛拿下就會被扒走）`, 2800); g.saveNow(); return;
    }
    if (l.type === 'soup') this.ending('save');
  }
  /** 交談：線報人物說關鍵台詞；湊齊推理後找皇上／阿桂揭發 */
  onTalk(a) {
    const id = a.def.id, d = this.d; if (!d.started || d.ending) return null;
    if ((id === 'qianlong' || id === 'agui') && SLOTS.every(([k]) => d.slots[k])) { this.accuse(a); return { handled: true }; }
    const l = LEADS.find(x => x.type === 'talk' && x.npc === id && this.known(x));
    if (id === 'laborer' && !l) return { text: '各宮送洗的衣裳都在我這兒晾著：御醫的官服、侍衛的號衣……\n\n（瞇眼看你）你要「借」？別讓人瞧見就成。' };
    if (!l) return null;
    setTimeout(() => this.gain(l), 50);
    return { text: l.text };
  }

  wantsTalk(a) {
    const id = a.def.id, d = this.d; if (!d.started || d.ending) return false;
    if ((id === 'qianlong' || id === 'agui') && SLOTS.every(([k]) => d.slots[k])) return 'accuse';
    return LEADS.some(x => x.type === 'talk' && x.npc === id && this.known(x) && !this.has(x.id));
  }
  // ── 推理與結局 ──
  wrongCount(s = this.d.slots) { return SLOTS.filter(([k]) => s[k] !== ANSWER[k]).length; }
  async accuse(a) {
    const g = this.g, s = this.d.slots;
    const ok = await this.choose(`向${a.def.title}揭發？`, sentence(s) + '\n\n說錯了，就是誣告——', ['揭發！', '再想想']);
    if (ok !== 0) return;
    if (this.wrongCount() === 0) this.ending('truth');
    else this.die('framed');
  }
  ending(kind) {
    const g = this.g, d = this.d;
    const E = {
      truth: { title: '真相大白', seal: '破案',
        text: `${sentence(ANSWER, k => `「${ANSWER[k]}」`)}\n\n亥時未到，阿桂帶人圍了御膳房。幫廚小順子當場招供，孫吏目跪在百子櫃前磕頭；總管太監站在冷宮的火盆邊，把最後一張紙燒完，才讓人綁走。\n\n子時。養心殿很安靜。\n皇上看完你的密錄，沉默良久，只說了一句：「《字貫》那案子……朕再看看。」\n\n卯時的鐘聲響起——這一次，是新的一天。` },
      save: { title: '保駕', seal: '半解',
        text: '你一個踉蹌撞翻了托盤，燕窩粥潑了一地。銀筷子插進去——沒變色，可旁邊的貓舔了兩口，就再也沒起來。\n\n皇上活下來了。可幫廚小順子趁亂跑了，主使是誰，沒人說得清。\n\n……你知道，真兇還在這座紫禁城裡。' },
    }[kind];
    d.ending = kind; g.saveNow(); g.music.sfx('gong');
    const grade = kind !== 'truth' ? '' : d.loop <= 1 ? '神探（一輪破案）' : d.loop <= 3 ? '明察秋毫' : '水落石出';
    $('ending').innerHTML = `<div class="endCard"><div class="endSeal">${E.seal}</div><h2>${E.title}</h2><p>${esc(E.text).replace(/\n/g, '<br>')}</p>
      <div class="endStats"><span>輪迴 <b>${d.loop}</b> 次</span><span>線索 <b>${d.clues.length}/${CLUE_LEADS.length}</b></span><span>歷時 <b>${Math.max(1, Math.round(d.hours / 2))}</b> 個時辰</span>${grade ? `<span>評價 <b>${grade}</b></span>` : ''}</div>
      <div class="endBtns">${kind === 'save' ? '<button data-k="again">回到卯時，揪出主使</button>' : ''}<button data-k="new">重新開始</button><button data-k="stay">留在紫禁城閒逛</button></div></div>`;
    $('ending').classList.remove('hidden');
    $('ending').querySelectorAll('button').forEach(b => b.onclick = () => {
      $('ending').classList.add('hidden');
      if (b.dataset.k === 'again') { d.ending = null; this.resetLoop(); }
      else if (b.dataset.k === 'new') this.newGame();
      else g.ui.toast('時間照常流逝。想再挑戰，到「設定」旁的密錄按「重新開始」。', 3500);
    });
  }

  // ── 選擇對話框 ──
  choose(title, text, opts) {
    return new Promise(res => {
      const el = $('choice'); this.g.input.enabled = false;
      el.innerHTML = `<div class="choiceCard"><h3>${esc(title)}</h3><p>${esc(text).replace(/\n/g, '<br>')}</p><div>${opts.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`;
      el.classList.remove('hidden');
      el.querySelectorAll('button').forEach(b => b.onclick = (e) => { e.stopPropagation(); el.classList.add('hidden'); this.g.input.enabled = true; res(+b.dataset.i); });
    });
  }
  // ── 黑底字幕過場（點一下加速）──
  async cinematic(lines, { red = [] } = {}) {
    const el = $('cine'); el.classList.remove('hidden', 'red'); el.innerHTML = '<p></p><small>點一下加速</small>';
    const p = el.firstElementChild; this._skip = false;
    for (let i = 0; i < lines.length; i++) {
      el.classList.toggle('red', red.includes(i));
      if (red.includes(i)) this.g.music.sfx(i === red[0] ? 'gong' : 'hurt', 0.9);
      if (i === lines.length - 1) this.g.music.sfx('bell');
      p.classList.remove('on'); await wait(120); p.textContent = lines[i]; p.classList.add('on');
      await wait(this._skip ? 350 : 1900);
    }
    el.classList.add('hidden');
  }

  // ── 導引（guide.js 用）：追蹤中的線報在哪 ──
  current() {
    const d = this.d;
    if (d.track && !this.has(d.track) && L[d.track] && this.known(L[d.track])) return L[d.track];
    if (SLOTS.every(([k]) => d.slots[k])) return { id: 'accuse', type: 'accuse', title: '揭發主使', hint: '推理已填好：去找阿桂或皇上揭發' };
    return CLUE_LEADS.find(l => this.known(l) && !this.has(l.id) && !d.burned.includes(l.id))
      ?? (CLUE_LEADS.every(l => this.has(l.id)) ? { id: 'deduce', type: 'deduce', title: '推理', hint: '打開密錄，把五個詞填進去' } : null);
  }
  locate() {
    const g = this.g, l = this.current(); if (!l || !g.zone) return null;
    const here = g.zone.id, sc = g.clock.sc;
    if (l.type === 'accuse') {
      for (const id of ['agui', 'qianlong']) { const a = g.director?.actors.get(id); if (a && a.mode !== 'leaving') return { pos: a.root.position, up: 2.7, zone: here }; }
      const e = entryFor(DEF.agui, sc, g.clock.day); return { zone: e?.scene ?? QQ, away: !e };
    }
    if (l.type === 'deduce') return null;
    if (l.sc && !inSc(sc, l.sc)) return { zone: l.zone, wait: SC[l.sc[0]] };
    if (l.type === 'talk' || l.type === 'listen') {
      const npc = l.npc ?? l.npcs[0], a = g.director?.actors.get(npc);
      if (a && a.mode !== 'leaving' && (l.type === 'talk' || l.zone === here)) return { pos: a.root.position, up: 2.7, zone: here };
      if (l.type === 'listen') return { zone: l.zone };
      const e = entryFor(DEF[npc], sc, g.clock.day); return { zone: e?.scene ?? l.zone, away: !e };
    }
    if (l.zone === here) { const p = this.spotPos(l); if (p) return { pos: p, up: 0.6, zone: here }; }
    return { zone: l.zone };
  }
  trackerHtml(hint) {
    const l = this.current(), d = this.d;
    const when = l?.sc ? `（${SC[l.sc[0]]}${l.sc[1] !== l.sc[0] ? '～' + SC[l.sc[1]] : ''}時）` : '';
    return `<div><b>子時刺駕 · 第 ${d.loop} 輪 · 線索 ${d.clues.length}/${CLUE_LEADS.length}</b><span>${l ? `${l.title}${when}：${l.hint}` : '密錄已齊，去揭發吧'}</span>${hint ? `<em>${hint}</em>` : ''}</div>`;
  }

  // ── 密錄面板 ──
  renderNotebook(msg = '') {
    const g = this.g, d = this.d, cur = this.current();
    const rows = LEADS.filter(l => this.known(l) && l.type !== 'soup' || (l.type === 'soup' && this.known(l))).map(l => {
      const done = this.has(l.id), burned = d.burned.includes(l.id);
      const when = l.sc ? `${SC[l.sc[0]]}${l.sc[1] !== l.sc[0] ? '～' + SC[l.sc[1]] : ''}時 · ` : '';
      const st = done ? '<i class="st ok">✓</i>' : burned ? '<i class="st no">✗</i>' : '<i class="st">•</i>';
      const body = done ? (l.clue ? `<p class="got">${esc(l.clue.title)}：${esc((l.text ?? l.lines.map(([w, t]) => `${nameOf(w)}「${t}」`).join(' ')).replace(/\n/g, ' '))}</p>` : '')
        : `<p>${esc(l.hint)}${burned ? '（本輪已被發現）' : ''}</p>`;
      return `<div class="lead${done ? ' done' : ''}${cur?.id === l.id ? ' cur' : ''}">${st}<div><b>${esc(l.title)}</b><small>${when}${zoneName(l.zone)}</small>${body}</div>${done ? '' : `<button data-track="${l.id}">${cur?.id === l.id ? '追蹤中' : '追蹤'}</button>`}</div>`;
    }).join('');
    const sel = (k, label) => {
      const ws = this.words(k);
      return `<select data-slot="${k}" aria-label="${label}"><option value="">${label}？</option>${ws.map(w => `<option${d.slots[k] === w ? ' selected' : ''}>${esc(w)}</option>`).join('')}</select>`;
    };
    const sent = sentence(d.slots, k => sel(k, SLOTS.find(s => s[0] === k)[1]));
    const html = `<div class="notebook">
      <p class="nbHead">第 <b>${d.loop}</b> 次輪迴 · 線索 <b>${d.clues.length}/${CLUE_LEADS.length}</b> · 你現在穿著<b>${this.look === 'guard' ? '侍衛號衣' : this.look === 'physician' ? '御醫官服' : '小太監的衣裳'}</b></p>
      <h4>推理</h4><div class="deduce">${sent}</div>
      <div class="deduceBtns"><button id="nbCheck">推斷</button><span id="nbMsg">${msg}</span></div>
      <h4>線報</h4>${rows}
      <p class="nbFoot">填好推理後，去找阿桂或皇上「揭發」。錯了就是誣告。<button id="nbRestart">重新開始整個案子</button></p></div>`;
    g.ui.openPanel('密錄 · 子時刺駕', html, 'case');
    const body = $('panelBody');
    body.querySelectorAll('select').forEach(s => s.onchange = () => { d.slots[s.dataset.slot] = s.value || undefined; g.saveNow(); g.ui.updateQuestTracker(); });
    body.querySelectorAll('[data-track]').forEach(b => b.onclick = () => { d.track = b.dataset.track; g.ui.updateQuestTracker(); this.renderNotebook(); });
    $('nbCheck').onclick = () => {
      if (!SLOTS.every(([k]) => d.slots[k])) return this.renderNotebook('還有空格沒填。');
      const w = this.wrongCount();
      this.renderNotebook(w === 0 ? '每一環都扣上了。去揭發吧！' : w <= 2 ? `有 ${w} 格不對。` : '跟真相還差得遠……');
    };
    $('nbRestart').onclick = async () => { if (await this.choose('重新開始？', '所有線索都會忘記，從第一輪重來。', ['重新開始', '取消']) === 0) { g.ui.closePanel(); this.newGame(); } };
  }
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
