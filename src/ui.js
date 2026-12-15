// HTML 介面：標題選身分、紫禁城全景沙盤（Gemini 繪製的沙盤底圖＋熱區）、HUD、對話（立繪＋卷軸框）、行囊、任務、轉場。
// 所有圖示、底紋、立繪皆為 art/ 內的貼圖，不用程式畫。
import { ROUTES } from './state.js';
import { SHICHEN, keName, scName, fmtTime } from './time.js';
import { MAP_ZONES, PARENT_ZONE, ZONES } from './zones/index.js';
import { famousWhereabouts } from './npc.js';
import { ITEMS, ITEM_ORDER, itemIcon } from './items.js';
import { QUESTS } from './quests.js';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ART = './art/';

/** 人物外觀 → 立繪檔名 */
export const PORTRAIT = {
  emperor: 'emperor', heshen: 'heshen', general: 'agui', minister: 'official', guard: 'guard', eunuch: 'eunuch', chief: 'eunuch_chief',
  painter: 'painter', maid: 'maid', consort: 'consort', dowager: 'dowager', prince: 'prince', physician: 'physician', cook: 'cook',
  astronomer: 'astronomer', laborer: 'laborer', assassin: 'assassin',
};
const portraitSrc = (key) => {
  if (!key) return null;
  if (ITEMS[key]) return itemIcon(key);
  if (key === 'seal') return itemIcon('jade_token');
  const p = PORTRAIT[key] ?? key;
  return `${ART}portrait/${p}.webp`;
};

export class UI {
  constructor(game) {
    this.g = game;
    this.actCandidate = null;
    this.dialogQueue = [];
    $('dialog').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.closeDialog(); });
    $('btnMap').addEventListener('click', () => game.mode === 'play' && game.travel('map', null, 'map'));
    $('btnMeditate').addEventListener('click', () => game.meditate());
    $('btnBag').addEventListener('click', () => this.toggleBag());
    $('btnQuest').addEventListener('click', () => this.toggleQuests());
    $('btnSettings').addEventListener('click', () => this.panelOpen === 'settings' ? this.closePanel() : this.renderSettings());
    $('panelClose').addEventListener('click', () => this.closePanel());
    $('panel').addEventListener('pointerdown', (e) => { if (e.target.id === 'panel') this.closePanel(); });
    $('tracker').addEventListener('click', () => { if (!this.g.guide?.go()) this.toggleQuests(); });
    this.initMapZoom();
    addEventListener('keydown', e => {
      if (e.repeat) return;
      if (e.code === 'KeyM' && game.mode === 'play') game.travel('map', null, 'map');
      if (e.code === 'KeyT' && game.mode === 'play') game.meditate();
      if (e.code === 'KeyB' && game.mode === 'play') this.toggleBag();
      if (e.code === 'KeyJ' && game.mode === 'play') this.toggleQuests();
      if (e.code === 'Escape') { this.closeDialog(); this.closePanel(); }
    });
    const portrait = matchMedia('(orientation: portrait)');
    const setBg = () => $('title').style.backgroundImage = `linear-gradient(180deg, rgba(20,8,6,.15), rgba(20,8,6,.25) 40%, rgba(18,10,8,.88)), url(${ART}ui/${portrait.matches ? 'title_bg_mobile' : 'title_bg'}.jpg)`;
    setBg(); portrait.addEventListener('change', setBg);
  }

  // ── 載入 ──
  loading(p, text) {
    const el = $('loading'); if (!el) return;
    el.querySelector('i').style.width = Math.round(p * 100) + '%';
    if (text) $('loadText').textContent = text;
    if (p >= 1) { el.classList.add('done'); setTimeout(() => el.remove(), 700); }
  }

  // ── 標題 ──
  showTitle(hasSave, onContinue, onNew) {
    $('title').classList.remove('hidden');
    $('btnContinue').classList.toggle('hidden', !hasSave);
    $('btnContinue').onclick = onContinue;
    $('btnNew').onclick = () => onNew('eunuch');
    const routePick = () => {   // 舊版三路線選擇（第一案固定小太監，保留備用）
      $('titleBtns').classList.add('hidden');
      const box = $('routePick'); box.classList.remove('hidden');
      box.innerHTML = ROUTES.map(r => `
        <div class="route" data-id="${r.id}">
          <img class="routeImg" src="${portraitSrc(r.look)}" alt="">
          <div class="routeText">
            <h3>${r.name}</h3>
            <div class="ladder">${r.ranks.join(' → ')}</div>
            <div class="talent">天賦【${r.talent}】</div>
            <p>${r.talentDesc}</p>
            <p class="dim">開局：${r.start}<br>${r.style}</p>
          </div>
        </div>`).join('');
      box.querySelectorAll('.route').forEach(el => el.onclick = () => onNew(el.dataset.id));
    };
  }
  hideTitle() { $('title').classList.add('hidden'); }

  // ── 轉場 ──
  async fade(on, { color = '#000', text = '' } = {}) {
    const f = $('fade'); f.style.background = color; $('fadeText').textContent = text;
    $('fadeText').style.color = color === '#000' || color.startsWith('#1') ? '#f1d58a' : '#5a3b22';
    f.classList.toggle('on', on);
    await sleep(470);
  }

  // ── HUD ──
  setPlaying(on) {
    for (const id of ['hud', 'topBtns', 'zoneName', 'btnJump', 'btnAttack', 'tracker']) $(id).classList.toggle('hidden', !on);
    if (!on) { $('btnAct').classList.add('hidden'); this.closeDialog(); this.closePanel(); }
    const help = $('help');
    help.classList.toggle('hidden', !on || matchMedia('(pointer: coarse)').matches);
    help.textContent = 'WASD 移動 · Shift 奔跑 · Space 躍（空中再按：二段躍；貼牆按住：飛簷走壁；下落按住：御風）· F 出招 · E 互動 · B 行囊 · J 任務 · T 打坐 · M 沙盤';
    if (on) { $('whoPortrait').src = portraitSrc(this.g.state.route.look); this.updateQuestTracker(); }
  }
  setZoneName(n) { $('zoneName').textContent = n; }
  updateHud() {
    const c = this.g.clock, s = this.g.state;
    const sc = scName(c.sc);
    if (this._sc !== sc) { $('scName').textContent = sc; this._sc = sc; }
    const k = keName(c.minute); if (this._k !== k) { $('keName').textContent = k; this._k = k; }
    if (!this.g.case?.d.started) { const d = `第 ${c.day} 日`; if (this._d !== d) { $('dayName').textContent = d; this._d = d; } }
    const r = `【${s.route.name}】${s.rankName}`; if (this._r !== r) { $('rankName').textContent = r; this._r = r; }
    $('qiBar').firstElementChild.style.width = this.g.player.qi.toFixed(0) + '%';
    const cb = this.g.combat; if (cb) $('hpBar').firstElementChild.style.width = (cb.hp / cb.maxHp * 100).toFixed(0) + '%';
  }
  setAction(cand) {
    const btn = $('btnAct');
    if (!cand) { if (this.actCandidate) btn.classList.add('hidden'); this.actCandidate = null; return; }
    const label = typeof cand.label === 'function' ? cand.label() : cand.label;
    if ($('actLabel').textContent !== label) $('actLabel').textContent = label;
    btn.classList.remove('hidden');
    this.actCandidate = cand;
  }
  /** 飄字（傷害數字等）：世界座標投影到螢幕 */
  floatText(world, text, cls = '') {
    const v = world.project(this.g.camera); if (v.z > 1) return;
    const el = document.createElement('div'); el.className = 'floatText ' + cls; el.textContent = text;
    el.style.left = (v.x * .5 + .5) * innerWidth + 'px'; el.style.top = (-v.y * .5 + .5) * innerHeight + 'px';
    document.body.appendChild(el); setTimeout(() => el.remove(), 900);
  }
  flashHurt() { const h = $('hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); }

  // ── 對話／提示 ──
  dialog(name, text, portrait = null) {
    if (this.dialogOpen) { this.dialogQueue.push([name, text, portrait]); return; }
    $('dlgName').textContent = name; $('dlgText').innerText = text;
    const src = portraitSrc(portrait), img = $('dlgPortrait');
    img.classList.toggle('hidden', !src); img.classList.toggle('item', !!portrait && (!!ITEMS[portrait] || portrait === 'seal'));
    $('dialog').classList.toggle('noPortrait', !src);
    if (src) img.src = src;
    $('dialog').classList.remove('hidden'); this.dialogOpen = true;
  }
  closeDialog() {
    $('dialog').classList.add('hidden'); this.dialogOpen = false;
    const next = this.dialogQueue.shift(); if (next) setTimeout(() => this.dialog(...next), 60);
  }
  toast(text, ms = 2200) {
    const t = $('toast'); t.textContent = text; t.classList.add('on');
    clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('on'), ms);
  }
  toastQuick(text) { this.toast(text, 700); }
  setMeditating(on) { $('meditate').classList.toggle('hidden', !on); }

  // ── 行囊／任務面板 ──
  openPanel(title, html, kind) {
    $('panelTitle').textContent = title; $('panelBody').innerHTML = html; $('panel').dataset.kind = kind;
    if (this.panelOpen !== kind) this.g.music?.sfx('page', 0.9);
    $('panel').classList.remove('hidden'); this.panelOpen = kind;
  }
  closePanel() { $('panel').classList.add('hidden'); this.panelOpen = null; }
  toggleBag() { if (this.panelOpen === 'bag') this.closePanel(); else this.renderBag(); }
  renderBag(msg = '') {
    const S = this.g.state, list = ITEM_ORDER.filter(id => S.itemCount(id) > 0);
    const html = (list.length ? `<div class="bag">${list.map(id => `
      <div class="slot${ITEMS[id].use ? ' usable' : ''}" data-id="${id}">
        <img src="${itemIcon(id)}" alt=""><b>${ITEMS[id].name}</b><span>×${S.itemCount(id)}</span>
      </div>`).join('')}</div>` : '<p class="empty">行囊空空如也。</p>')
      + `<div id="bagInfo">${msg || '點選道具查看說明；可使用的道具再點一次使用。'}</div>`;
    this.openPanel('行囊', html, 'bag');
    let sel = null;
    $('panelBody').querySelectorAll('.slot').forEach(el => el.onclick = () => {
      const id = el.dataset.id, it = ITEMS[id];
      if (sel === id && it.use) {
        const r = it.use(this.g); if (r && !r.endsWith('已滿。')) S.addItem(id, -1);
        this.g.saveNow(); this.renderBag(`【${it.name}】${r}`); return;
      }
      sel = id;
      $('panelBody').querySelectorAll('.slot').forEach(s => s.classList.toggle('sel', s === el));
      $('bagInfo').textContent = `【${it.name}】${it.desc}${it.use ? '（再點一次使用）' : ''}`;
    });
  }
  renderSettings() {
    const st = this.g.settings, q = localStorage.getItem('fq_quality') ?? 'auto';
    const opt = (v, t) => `<option value="${v}"${q === v ? ' selected' : ''}>${t}</option>`;
    this.openPanel('設定', `<div class="settings">
      <label><span>背景音樂</span><input type="checkbox" id="setMusic"${st.music ? ' checked' : ''}></label>
      <label><span>音效</span><input type="checkbox" id="setSfx"${st.sfx ? ' checked' : ''}></label>
      <label><span>音量</span><input type="range" id="setVol" min="0" max="1" step="0.05" value="${st.volume}"></label>
      <label><span>畫面亮度</span><input type="range" id="setBright" min="0.8" max="1.8" step="0.05" value="${st.bright}"></label>
      <label><span>全螢幕＋橫向</span><input type="checkbox" id="setFull"${document.fullscreenElement ? ' checked' : ''}></label>
      <label><span>畫質（重新載入）</span><select id="setQ">${opt('auto', '自動')}${opt('high', '高')}${opt('mid', '中（手機）')}${opt('low', '低（省電）')}</select></label>
      <p class="note">iPhone：Safari 分享 →「加入主畫面」即可全螢幕遊玩。Android：選單 →「安裝應用程式」。音樂：Pixabay 古風配樂。</p></div>`, 'settings');
    const save = () => { this.g.saveSettings(); this.g.applySettings(); };
    $('setMusic').onchange = e => { st.music = e.target.checked; this.g.music.unlock(); save(); };
    $('setSfx').onchange = e => { st.sfx = e.target.checked; save(); };
    $('setVol').oninput = e => { st.volume = +e.target.value; save(); };
    $('setBright').oninput = e => { st.bright = +e.target.value; save(); };
    $('setFull').onchange = e => { st.fullscreen = e.target.checked; save(); this.g.fullscreen(e.target.checked); };
    $('setQ').onchange = e => { const v = e.target.value; if (v === 'auto') localStorage.removeItem('fq_quality'); else localStorage.setItem('fq_quality', v); this.g.saveNow(); location.reload(); };
  }
  toggleQuests() { if (this.panelOpen === 'case') this.closePanel(); else this.g.case.renderNotebook(); }
  renderQuests() {
    const Q = this.g.quests, d = this.g.state.data.quests ?? {};
    const act = Q.active(), done = QUESTS.filter(q => d[q.id]?.done);
    const html = `<div class="quests">${act.map(q => `<div class="q"><b>${q.title}</b><p>${Q.stepText(q)}</p></div>`).join('') || '<p class="empty">目前沒有任務。</p>'}
      ${done.length ? `<h4>已完成</h4>${done.map(q => `<div class="q done"><b>${q.title}</b></div>`).join('')}` : ''}</div>`;
    this.openPanel(`任務 · ${this.g.state.route.name} ${this.g.state.rankName}`, html, 'quest');
  }
  setGuideHint(h) { this.guideHint = h; this.updateQuestTracker(); }
  updateQuestTracker() {
    if (this.g.case) { $('tracker').innerHTML = `<img src="${ART}ui/hud/quest.webp" alt="">` + this.g.case.trackerHtml(this.guideHint); $('tracker').classList.remove('empty'); return; }
    const Q = this.g.quests; if (!Q) return;
    const act = Q.active();
    const main = act.find(q => q.route) ?? act[0];
    const hint = this.guideHint ? `<em>${this.guideHint}</em>` : '';
    $('tracker').innerHTML = main ? `<img src="${ART}ui/hud/quest.webp" alt=""><div><b>${main.title}</b><span>${Q.stepText(main)}</span>${hint}</div>` : '';
    $('tracker').classList.toggle('empty', !main);
  }

  // ── 第一層：全景沙盤（Gemini 繪製的紫禁城鳥瞰圖，疊上可點的區域） ──
  showMap() {
    $('mapView').classList.remove('hidden'); this.resetMapZoom?.();
    const zones = MAP_ZONES.map(z => {
      const open = !!ZONES[z.id];
      const [x0, y0, w0, h0] = z.rects[0];
      const tgt = this.g.guide?.mapZone === z.id ? ' target' : '';
      return `<g class="zone ${open ? 'open' : 'locked'}${tgt}" data-id="${z.id}">
        ${z.rects.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`).join('')}
        <g class="tag" transform="translate(${x0 + w0 / 2} ${y0 + Math.min(h0 / 2, 6)})">
          <rect x="${-z.name.length * 1.35 - 1.2}" y="-2.2" width="${z.name.length * 2.7 + 2.4}" height="4.2" rx="0.8"/>
          <text y="1.05" text-anchor="middle">${z.name}</text>
        </g>
      </g>`;
    }).join('');
    $('mapTilt').innerHTML = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg">
      <image href="${ART}ui/map_board.jpg" x="0" y="0" width="100" height="150" preserveAspectRatio="none"/>
      ${zones}
      <g id="tokens"></g>
    </svg>`;
    $('mapTilt').querySelectorAll('.zone.open').forEach(el => el.addEventListener('click', () => this.g.travel(el.dataset.id, 'default', 'map')));
    this.updateMap(true);
  }
  hideMap() { $('mapView').classList.add('hidden'); }
  /** 沙盤：雙指縮放、拖曳平移、滾輪、＋－鈕；拖曳過就不算點選區域 */
  initMapZoom() {
    const stage = $('mapStage'), tilt = $('mapTilt'), pts = new Map();
    let s = 1, x = 0, y = 0, moved = 0, pinch = 0;
    const apply = () => {
      s = Math.min(4, Math.max(1, s));
      const w = tilt.offsetWidth * (s - 1) / 2 + 40, h = tilt.offsetHeight * (s - 1) / 2 + 40;
      if (s === 1) x = y = 0; else { x = Math.max(-w, Math.min(w, x)); y = Math.max(-h, Math.min(h, y)); }
      tilt.style.setProperty('--ms', s); tilt.style.setProperty('--mx', x + 'px'); tilt.style.setProperty('--my', y + 'px');
    };
    this.resetMapZoom = () => { s = 1; apply(); };
    const zoomBy = (f) => { s *= f; x *= f; y *= f; apply(); };
    $('mapIn').onclick = (e) => { e.stopPropagation(); zoomBy(1.5); };
    $('mapOut').onclick = (e) => { e.stopPropagation(); zoomBy(1 / 1.5); };
    stage.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    stage.addEventListener('pointerdown', (e) => { if (e.target.closest('#mapZoom')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (pts.size === 2) pinch = dist(); });
    stage.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 2) { const d = dist(); if (pinch) zoomBy(d / pinch); pinch = d; moved += 10; }
      else if (s > 1) { x += dx; y += dy; moved += Math.abs(dx) + Math.abs(dy); apply(); }
      else moved += Math.abs(dx) + Math.abs(dy);
    });
    const up = (e) => { pts.delete(e.pointerId); pinch = 0; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('click', (e) => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  updateMap(force = false) {
    const c = this.g.clock;
    const key = c.sc + '/' + c.day;
    $('mapTime').textContent = `${fmtTime(c.minute)} · 第 ${c.day} 日`;
    if (!force && key === this._mapKey) return;
    this._mapKey = key;
    const people = famousWhereabouts(c);
    const centers = Object.fromEntries(MAP_ZONES.map(z => { const [x, y, w, h] = z.rects[0]; return [z.id, [x + w / 2, y + h / 2, z.name]]; }));
    const count = {};
    $('tokens').innerHTML = people.map(({ def, entry }) => {
      if (!entry) return '';
      const zid = PARENT_ZONE[entry.scene] ?? entry.scene, p = centers[zid]; if (!p) return '';
      const n = (count[zid] = (count[zid] ?? 0) + 1) - 1;
      const x = p[0] - 3 + n * 5.2, y = p[1] + 5;
      return `<g class="token" transform="translate(${x} ${y})"><clipPath id="cp_${def.id}"><circle r="2.3"/></clipPath>
        <circle r="2.6" fill="${def.color}"/><image href="${portraitSrc(def.look)}" x="-2.3" y="-1.6" width="4.6" height="6.9" clip-path="url(#cp_${def.id})" preserveAspectRatio="xMidYMin slice"/></g>`;
    }).join('');
    $('mapPeople').innerHTML = `<div><b>${SHICHEN[c.sc]}時 · 人物動向</b></div>` + people.map(({ def, entry }) => {
      const zid = entry ? (PARENT_ZONE[entry.scene] ?? entry.scene) : null;
      const where = zid ? centers[zid]?.[2] ?? '' : '宮外';
      return `<div class="who"><img src="${portraitSrc(def.look)}" alt=""><span><b>${def.title}</b>：${where}${entry ? ' · ' + entry.label : ' · 出宮回府'}</span></div>`;
    }).join('');
  }
}
