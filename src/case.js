// 案件引擎：十二時辰輪迴推理（設計見 DESIGN.md；案件資料在 src/cases/）。
// 一天＝案件的 start 到 end。時間到就失敗 → 回到開頭；線索（知識）保留，衣裳、被發現的密談歸零。
// 動詞：竊聽（listen）、搜查（search）、問話（talk）、喬裝（outfit）、攔截（save）、推理（五格填空）。
// 每個案件有數種「真相」（variants），開案時隨機抽一種，人物日程（OVERRIDE）跟著換。
import * as THREE from 'three';
import { NPCS, entryFor, OVERRIDE } from './npcData.js';
import { ZONES } from './zones/index.js';
import zisha from './cases/zisha.js';
import kuaixue from './cases/kuaixue.js';

export const CASES = [zisha, kuaixue];
const BY_ID = Object.fromEntries(CASES.map(c => [c.id, c]));
const SC = '子丑寅卯辰巳午未申酉戌亥';
const DEF = Object.fromEntries(NPCS.map(d => [d.id, d]));
const nameOf = (id) => DEF[id]?.title ?? id;
const zoneName = (id) => ZONES[id]?.name?.split(' · ')[0] ?? '';
const OUTFIT_NAME = { guard: '侍衛號衣', physician: '御醫官服' };
const SOLVED_KEY = 'zj_solved';
const solved = () => { try { return JSON.parse(localStorage.getItem(SOLVED_KEY) || '[]'); } catch { return []; } };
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
    return (s.case ??= { caseId: 'zisha', variant: 'chief', loop: 1, clues: [], burned: [], outfit: null, track: null, slots: {}, ending: null, hours: 0, started: false });
  }
  /** 目前案件＋真相版本合併後的資料（快取） */
  get C() {
    const d = this.d, key = d.caseId + '/' + d.variant;
    if (this._ck === key) return this._c;
    const c = BY_ID[d.caseId] ?? zisha, v = c.variants[d.variant] ?? Object.values(c.variants)[0];
    this._ck = key;
    return (this._c = { ...c, ...v, restrict: [...(c.restrict ?? []), ...(v.restrict ?? [])], clueLeads: v.leads.filter(l => l.clue), L: Object.fromEntries(v.leads.map(l => [l.id, l])) });
  }
  sent(s, blank = (k) => `【${s[k] || '？'}】`) { return this.C.sentence(blank); }
  /** 把這個真相版本的人物日程套上（main.js 讀檔時、開案時呼叫） */
  applySchedule() {
    for (const k of Object.keys(OVERRIDE)) delete OVERRIDE[k];
    Object.assign(OVERRIDE, this.C.schedule ?? {});
  }
  get look() { return this.d.outfit ?? 'eunuch'; }
  has(id) { return this.d.clues.includes(id); }
  known(l) { return l.known || (l.after ?? []).some(c => this.has(c)); }
  words(slot) {
    const out = [];
    for (const l of this.C.clueLeads) if (this.has(l.id)) for (const w of l.clue.words[slot] ?? []) if (!out.includes(w)) out.push(w);
    return out;
  }

  // ── 開局／輪迴 ──
  /** 開新案：先選案件（沒指定時），再隨機抽一種真相 */
  async newGame(caseId, variant) {
    const g = this.g;
    if (!caseId) {
      const done = solved();
      const i = await this.choose('選擇案件', CASES.map(c => `${c.no}「${c.title}」${done.includes(c.id) ? '（已破）' : ''}\n${c.blurb}`).join('\n\n') + '\n\n每次開案，真相都可能不同。',
        CASES.map(c => `${c.no}「${c.title}」`));
      caseId = CASES[i].id;
    }
    const c = BY_ID[caseId], keys = Object.keys(c.variants);
    g.state.data.case = null;
    Object.assign(this.d, { caseId, variant: keys.includes(variant) ? variant : keys[Math.floor(Math.random() * keys.length)], started: true });
    this.applySchedule();
    g.clock.set(this.C.start, 1);
    await this.cinematic(this.C.intro, { red: this.C.introRed });
    await g.travel('01_Zone_Wumen', 'default', 'map');
    for (const t of this.C.help) g.ui.dialog('密錄', t, 'seal');
  }
  async die(reason = 'poison') {
    if (this.busy) return; this.busy = true;
    const g = this.g; g.input.enabled = false;
    const framed = reason === 'framed';
    const lines = framed ? ['「大膽奴才，竟敢誣陷！」', '你被拖到午門外，杖責八十。', '……', '卯時的鐘聲，又響了。'] : this.C.death;
    await this.cinematic([...lines, `第 ${this.d.loop + 1} 次輪迴`], { red: framed ? [1] : this.C.deathRed });
    this.resetLoop();
    g.input.enabled = true; this.busy = false;
  }
  resetLoop() {
    const g = this.g, d = this.d;
    d.loop++; d.burned = []; d.outfit = null; this.sus = 0; this.listen = null;
    g.clock.set(this.C.start, 1);
    g.combat.hp = g.combat.maxHp;
    g.travel('01_Zone_Wumen', 'default', 'map');
    g.ui.toast(`第 ${d.loop} 次輪迴 · 已知線索 ${d.clues.length}/${this.C.clueLeads.length}`, 3200);
  }

  // ── 每幀 ──
  update(dt) {
    const g = this.g, d = this.d;
    if (!d.started || g.mode !== 'play' || g.busy || this.busy || d.ending) { this.hideBars(); return; }
    d.hours += dt * g.clock.rate / 60;
    const m = g.clock.minute;
    if (m >= this.C.end || m < this.C.start - 90) { this.die(); return; }
    this.updateCountdown(m);
    this.updateListen(dt);
    this.updateSuspicion(dt);
    this.updateBarks(dt);
    this.drawBubbles();
  }
  updateCountdown(m) {   // 時辰牌第三行改成倒數（第幾輪寫在任務欄）
    const left = this.C.end - m, el = $('dayName'), dl = SC[Math.floor((this.C.end / 60 + 1) / 2) % 12];
    const txt = left > 120 ? `距${dl}時${Math.floor(left / 120)}時辰` : `距${dl}時${Math.ceil(left / 15)}刻`;
    if (this._cd !== txt) { el.textContent = txt; this._cd = txt; }
    $('clockBox').classList.toggle('urgent', left <= 120);
  }
  hideBars() { for (const id of ['listenBar', 'susBar']) $(id)?.classList.add('hidden'); this.clearBubbles(); }

  /** 竊聽：兩人都到定點、時辰對了才會開口；2.4～9 公尺內才聽得清 */
  activeTalks() {
    const g = this.g, dir = g.director; if (!dir) return [];
    const out = [];
    for (const l of this.C.leads) {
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
    const rule = this.C.restrict.find(r => r.zone === g.zone.id && (!r.sc || inSc(g.clock.sc, r.sc)) && (!r.area || r.area(p)));
    const bad = rule && !rule.allow.includes(this.look);
    if (rule && rule !== this._rule) { if (bad) g.ui.toast(`【${rule.name}】只有穿${rule.allow.map(k => OUTFIT_NAME[k]).join('或')}的人能進出——別被人看見`, 2800); }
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
    g.clock.set(Math.min(this.C.end - 5, g.clock.minute + 60), g.clock.day);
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
    const fresh = this.C.leads.filter(x => !x.known && x.after?.includes(l.id) && x.after.filter(c => this.has(c)).length === 1);
    g.ui.toast(`密錄新增【${l.clue.title}】 ${d.clues.length}/${this.C.clueLeads.length}`, 3000);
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
    for (const l of this.C.leads) {
      if (!['search', 'outfit', 'save'].includes(l.type) || l.zone !== g.zone.id) continue;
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
      g.ui.toast(`換上了${OUTFIT_NAME[l.look]}（被侍衛拿下就會被扒走）`, 2800); g.saveNow(); return;
    }
    if (l.type === 'save') this.ending('save');
  }
  /** 交談：線報人物說關鍵台詞；湊齊推理後找皇上／阿桂揭發 */
  onTalk(a) {
    const id = a.def.id, d = this.d; if (!d.started || d.ending) return null;
    if (this.C.accusers.includes(id) && this.C.slots.every(([k]) => d.slots[k])) { this.accuse(a); return { handled: true }; }
    const l = this.C.leads.find(x => x.type === 'talk' && x.npc === id && this.known(x));
    if (id === 'laborer' && !l) return { text: '各宮送洗的衣裳都在我這兒晾著：御醫的官服、侍衛的號衣……\n\n（瞇眼看你）你要「借」？別讓人瞧見就成。' };
    if (!l) return null;
    setTimeout(() => this.gain(l), 50);
    return { text: l.text };
  }

  wantsTalk(a) {
    const id = a.def.id, d = this.d; if (!d.started || d.ending) return false;
    if (this.C.accusers.includes(id) && this.C.slots.every(([k]) => d.slots[k])) return 'accuse';
    return this.C.leads.some(x => x.type === 'talk' && x.npc === id && this.known(x) && !this.has(x.id));
  }
  // ── 推理與結局 ──
  wrongCount(s = this.d.slots) { return this.C.slots.filter(([k]) => s[k] !== this.C.answer[k]).length; }
  async accuse(a) {
    const g = this.g, s = this.d.slots;
    const ok = await this.choose(`向${a.def.title}揭發？`, this.sent(s) + '\n\n說錯了，就是誣告——', ['揭發！', '再想想']);
    if (ok !== 0) return;
    if (this.wrongCount() === 0) this.ending('truth');
    else this.die('framed');
  }
  ending(kind) {
    const g = this.g, d = this.d, C = this.C;
    const E = kind === 'truth'
      ? { title: '真相大白', seal: '破案', text: `${C.sentence(k => `「${C.answer[k]}」`)}\n\n${C.endings.truth}` }
      : { title: '半解', seal: '未竟', text: C.endings.save };
    d.ending = kind; g.saveNow(); g.music.sfx('gong');
    if (kind === 'truth') { const s = solved(); if (!s.includes(C.id)) { s.push(C.id); localStorage.setItem(SOLVED_KEY, JSON.stringify(s)); } }
    const next = CASES[CASES.findIndex(c => c.id === C.id) + 1];
    const grade = kind !== 'truth' ? '' : d.loop <= 1 ? '神探（一輪破案）' : d.loop <= 3 ? '明察秋毫' : '水落石出';
    $('ending').innerHTML = `<div class="endCard"><div class="endSeal">${E.seal}</div><h2>${C.no}「${C.title}」· ${E.title}</h2><p>${esc(E.text).replace(/\n/g, '<br>')}</p>
      <div class="endStats"><span>輪迴 <b>${d.loop}</b> 次</span><span>線索 <b>${d.clues.length}/${C.clueLeads.length}</b></span><span>歷時 <b>${Math.max(1, Math.round(d.hours / 2))}</b> 個時辰</span>${grade ? `<span>評價 <b>${grade}</b></span>` : ''}</div>
      <div class="endBtns">${kind === 'save' ? '<button data-k="again">回到開頭，揪出真兇</button>' : ''}${kind === 'truth' && next ? `<button data-k="next">下一案：${next.title}</button>` : ''}<button data-k="new">選案重玩（真相會變）</button><button data-k="stay">留在紫禁城閒逛</button></div></div>`;
    $('ending').classList.remove('hidden');
    $('ending').querySelectorAll('button').forEach(b => b.onclick = () => {
      $('ending').classList.add('hidden');
      const k = b.dataset.k;
      if (k === 'again') { d.ending = null; this.resetLoop(); }
      else if (k === 'next') this.newGame(next.id);
      else if (k === 'new') this.newGame();
      else g.ui.toast('時間照常流逝。想再開案，打開「密錄」按「換一案」。', 3500);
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
    if (d.track && !this.has(d.track) && this.C.L[d.track] && this.known(this.C.L[d.track])) return this.C.L[d.track];
    if (this.C.slots.every(([k]) => d.slots[k])) return { id: 'accuse', type: 'accuse', title: '揭發', hint: `推理已填好：去找${this.C.accusers.map(nameOf).join('或')}揭發` };
    return this.C.clueLeads.find(l => this.known(l) && !this.has(l.id) && !d.burned.includes(l.id))
      ?? (this.C.clueLeads.every(l => this.has(l.id)) ? { id: 'deduce', type: 'deduce', title: '推理', hint: '打開密錄，把五個詞填進去' } : null);
  }
  locate() {
    const g = this.g, l = this.current(); if (!l || !g.zone) return null;
    const here = g.zone.id, sc = g.clock.sc;
    if (l.type === 'accuse') {
      for (const id of this.C.accusers) { const a = g.director?.actors.get(id); if (a && a.mode !== 'leaving') return { pos: a.root.position, up: 2.7, zone: here }; }
      const e = entryFor(DEF[this.C.accusers[0]], sc, g.clock.day); return { zone: e?.scene ?? '04_Zone_Qianqingmen', away: !e };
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
    return `<div><b>${this.C.title} · 第 ${d.loop} 輪 · 線索 ${d.clues.length}/${this.C.clueLeads.length}</b><span>${l ? `${l.title}${when}：${l.hint}` : '密錄已齊，去揭發吧'}</span>${hint ? `<em>${hint}</em>` : ''}</div>`;
  }

  // ── 密錄面板 ──
  renderNotebook(msg = '') {
    const g = this.g, d = this.d, cur = this.current();
    const rows = this.C.leads.filter(l => this.known(l)).map(l => {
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
    const sent = this.sent(d.slots, k => sel(k, this.C.slots.find(s => s[0] === k)[1]));
    const html = `<div class="notebook">
      <p class="nbHead">第 <b>${d.loop}</b> 次輪迴 · 線索 <b>${d.clues.length}/${this.C.clueLeads.length}</b> · 你現在穿著<b>${OUTFIT_NAME[this.look] ?? '小太監的衣裳'}</b></p>
      <h4>推理</h4><div class="deduce">${sent}</div>
      <div class="deduceBtns"><button id="nbCheck">推斷</button><span id="nbMsg">${msg}</span></div>
      <h4>線報</h4>${rows}
      <p class="nbFoot">填好推理後，去找${this.C.accusers.map(nameOf).join('或')}「揭發」。錯了就是誣告。每次開案，真相都可能不同。<button id="nbRestart">換一案／重新開始</button></p></div>`;
    g.ui.openPanel(`密錄 · ${this.C.no}「${this.C.title}」`, html, 'case');
    const body = $('panelBody');
    body.querySelectorAll('select').forEach(s => s.onchange = () => { d.slots[s.dataset.slot] = s.value || undefined; g.saveNow(); g.ui.updateQuestTracker(); });
    body.querySelectorAll('[data-track]').forEach(b => b.onclick = () => { d.track = b.dataset.track; g.ui.updateQuestTracker(); this.renderNotebook(); });
    $('nbCheck').onclick = () => {
      if (!this.C.slots.every(([k]) => d.slots[k])) return this.renderNotebook('還有空格沒填。');
      const w = this.wrongCount();
      this.renderNotebook(w === 0 ? '每一環都扣上了。去揭發吧！' : w <= 2 ? `有 ${w} 格不對。` : '跟真相還差得遠……');
    };
    $('nbRestart').onclick = () => { g.ui.closePanel(); this.newGame(); };
  }
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
