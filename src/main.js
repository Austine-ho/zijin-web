// 紫禁長歌：宮闕密錄（網頁版）— 主程式：渲染、場景切換（對應 ScenePortalManager）、遊戲迴圈。
import * as THREE from 'three';
import { GameClock, scName } from './time.js';
import { state, ROUTES } from './state.js';
import { ZONES } from './zones/index.js';
import { DRESS } from './zones/dress.js';
import { Builder } from './builder.js';
import { Sky } from './sky.js';
import { Player } from './player.js';
import { Input } from './input.js';
import { NPCDirector } from './npc.js';
import { UI } from './ui.js';
import { Quests } from './quests.js';
import { Combat } from './combat.js';
import { ITEMS, itemIcon } from './items.js';
import { flowing, quality, waters } from './materials.js';
import { Post } from './post.js';
import { Grass } from './grass.js';
import { Forest } from './forest.js';
import { Props } from './props.js';
import { loadChars } from './chars.js';
import { Music } from './audio.js';
import { Guide } from './guide.js';
import { Tutorial } from './tutorial.js';
import { Case } from './case.js';

// 載入進度（貼圖）
THREE.DefaultLoadingManager.onProgress = (_u, n, total) => window.__ui?.loading(Math.min(0.99, n / total), `宮門開啟中…… ${n}/${total}`);
THREE.DefaultLoadingManager.onLoad = () => window.__ui?.loading(1);

const params = new URLSearchParams(location.search);
const mobile = matchMedia('(pointer: coarse)').matches;
const DEBUG = params.has('debug');

// 畫質：?q=high|mid|low，否則桌機 high、手機 mid
quality.level = ['high', 'mid', 'low'].includes(params.get('q')) ? params.get('q') : (localStorage.getItem('fq_quality') ?? (mobile ? 'mid' : 'high'));
quality.normals = quality.level !== 'low'; quality.water = quality.level === 'high';
// 手機畫質（mid／low）改讀 art/m/ 的半解析度貼圖（tools/mobile_tex.py 產生），下載量約為原本的十分之一
if (quality.level !== 'high') THREE.DefaultLoadingManager.setURLModifier(u => u.replace(/(^|\/)art\/(tex|ph|robe)\/(.+\.jpg)$/, '$1art/m/$2/$3'));
const renderer = new THREE.WebGLRenderer({ antialias: quality.level === 'low' && !mobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, quality.level === 'high' ? 1.5 : mobile ? 1.25 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1200);
const clock = new GameClock();
if (params.has('speed')) clock.speed = Math.max(0.1, +params.get('speed') || 1);

const game = {
  scene, camera, renderer, clock, state,
  mode: 'title', busy: false, pickups: [], colliders: [], zone: null, data: null, builder: null, director: null, inHazard: false,
};
// 使用者設定：音樂、音量、亮度（存在 localStorage，和存檔分開）
const settings = Object.assign({ music: true, sfx: true, volume: 0.6, bright: mobile ? 1.15 : 1.0 }, JSON.parse(localStorage.getItem('zj_settings') || '{}'));
game.settings = settings;
game.saveSettings = () => localStorage.setItem('zj_settings', JSON.stringify(settings));
game.applySettings = () => { renderer.toneMappingExposure = 0.92 * settings.bright; game.music.applyVolume(); };
game.music = new Music(settings);
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => game.music.unlock(), { passive: true });
game.sky = new Sky(scene, renderer, mobile);
game.post = new Post(renderer, scene, camera, quality.level);
game.input = new Input(renderer.domElement);
game.ui = new UI(game); window.__ui = game.ui;
game.player = new Player(game);
game.player.root.visible = false;
game.quests = new Quests(game);
game.combat = new Combat(game);
game.guide = new Guide(game);
game.tutorial = new Tutorial(game, mobile);
game.case = new Case(game);
game.quests.active = () => [];   // 舊的跑腿任務停用，主線改為「子時刺駕」
clock.rate = 0.8;                // 一輪（卯時→子時）約 21 分鐘

const FADE = {
  door: { color: '#000', text: '' },
  roof: { color: '#efeadf', text: '御風而行……' },
  passage: { color: '#000', text: '潛入暗道……' },
  map: { color: '#1f1712', text: '' },
};

const texLoader = new THREE.TextureLoader();
const iconTex = {};
function pickupSprite(item) {
  const t = iconTex[item] ??= Object.assign(texLoader.load(itemIcon(item)), { colorSpace: THREE.SRGBColorSpace });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.setScalar(0.9);
  return s;
}
function spawnPickups() {
  game.pickups = [];
  for (const pk of game.data.pickups ?? []) {
    if (state.hasFlag('pick_' + pk.id)) continue;
    const s = pickupSprite(pk.item); s.position.copy(pk.pos); scene.add(s);
    const glow = new THREE.PointLight('#ffd88a', 6, 4, 2); glow.position.copy(pk.pos); scene.add(glow);
    game.pickups.push({ ...pk, sprite: s, glow, y0: pk.pos.y });
  }
}
function clearPickups() { for (const p of game.pickups ?? []) { p.sprite.removeFromParent(); p.sprite.material.dispose(); p.glow.removeFromParent(); } game.pickups = []; }

function unloadZone() {
  game.combat.clear(); clearPickups(); flowing.length = 0; waters.length = 0;
  game.director?.dispose(); game.director = null;
  game.builder?.dispose(); game.builder = null; game.grass?.dispose(); game.grass = null;
  game.forest?.dispose(); game.forest = null; game.props?.dispose(); game.props = null;
  game.colliders = []; game.data = null; game.zone = null;
}

function loadZone(id) {
  const Z = ZONES[id];
  const b = new Builder(scene);
  const data = Z.build(b, game);
  DRESS[id]?.(b, data);
  b.finish();
  game.grass = new Grass(scene, b.footprints, quality.level, { dry: id === '12_Zone_ColdPalace' }); b.footprints = [];
  game.forest = new Forest(scene, b.trees);
  game.props = new Props(scene); game.propsReady = game.props.build(b.props);
  game.builder = b; game.colliders = b.colliders; game.data = data; game.zone = Z;
  game.sky.setMode(Z.kind); game.post.setMode(Z.kind);
  game.director = new NPCDirector(game, Z.id, data);
  game.director.evaluate(true);
  game.ui.setZoneName(Z.name);
  spawnPickups();
}

/** 所有場景切換都走這裡：沙盤→大區、推門、屋頂御風、地下密道 */
game.travel = async (id, spawnId, type = 'door') => {
  if (game.busy) return;
  if (id !== 'map' && !ZONES[id]) { game.ui.toast('此區域尚在興建中'); return; }
  game.busy = true;
  await loadChars();
  game.ui.closeDialog();
  await game.ui.fade(true, FADE[type] ?? FADE.door);
  unloadZone();
  if (id === 'map') {
    game.mode = 'map';
    game.player.root.visible = false;
    game.ui.setPlaying(false);
    game.ui.showMap();
  } else {
    game.ui.hideMap();
    loadZone(id);
    await Promise.race([game.propsReady, new Promise(r => setTimeout(r, 1500))]);   // 家具盆景最多等 1.5 秒，其餘進場後陸續出現
    const sp = game.data.spawns[spawnId] ?? game.data.spawns.default;
    game.player.setLook(game.case.look);
    game.player.spawn(sp.pos, sp.yaw);
    game.player.root.visible = true;
    game.mode = 'play';
    game.ui.setPlaying(true);
    state.data.scene = id; state.data.spawn = spawnId ?? 'default';
    game.quests.emit('reach', id);
    game.combat.maybeSpawn();
  }
  game.saveNow();
  if (type === 'roof' || type === 'passage') await new Promise(r => setTimeout(r, 450));
  await game.ui.fade(false);
  game.busy = false;
};

game.saveNow = () => state.save(clock);

game.meditate = async () => {
  if (clock.fastForwarding || game.mode !== 'play') return;
  const next = (clock.sc + 1) % 12;
  game.ui.setMeditating(true); game.input.enabled = false;
  await clock.fastForwardTo(next, 3);
  game.ui.setMeditating(false); game.input.enabled = true;
  game.ui.toast(`調息完畢，已至${scName(next)}`);
  game.saveNow();
};

// ── 互動判定：傳送點 > 機關 > 人物 ──
const center = new THREE.Vector3();
function findAction() {
  const d = game.data, p = game.player.pos;
  center.set(p.x, p.y + 0.9, p.z);
  for (const po of d.portals) if (po.box.containsPoint(center)) {
    return { label: po.passage && !state.isUnlocked(po.passage) ? (po.lockedLabel ?? '查看枯井') : po.label, run: () => {
      if (po.passage && !state.isUnlocked(po.passage)) { game.ui.dialog(po.lockedTitle ?? '枯井', po.lockedText ?? '此路不通。'); return; }
      game.travel(po.target, po.spawn, po.type);
    } };
  }
  const cs = game.case.findAction(center); if (cs) return cs;
  const a0 = game.director.nearest(p);
  if (a0 && game.case.wantsTalk(a0)) return talkAction(a0);   // 有線索的人物優先於旁邊的機關
  for (const it of d.interacts) if (it.box.containsPoint(center)) return { label: it.label, run: () => it.run(game) };
  for (const pk of game.pickups) if (pk.sprite.position.distanceTo(center) < 1.8) return { label: '拾取：' + ITEMS[pk.item].name, run: () => {
    state.addItem(pk.item, pk.n); state.setFlag('pick_' + pk.id); game.music.sfx('pickup');
    pk.sprite.removeFromParent(); pk.glow.removeFromParent(); game.pickups.splice(game.pickups.indexOf(pk), 1);
    game.ui.toast(`獲得【${ITEMS[pk.item].name}】${pk.n > 1 ? ' ×' + pk.n : ''}`); game.quests.checkItems(); game.saveNow();
  } };
  const a = game.director.nearest(p);
  if (a) return talkAction(a);
  return null;
}
function talkAction(a) {
  return { label: (game.case.wantsTalk(a) === 'accuse' ? '揭發：' : '交談：') + (a.def.title ?? a.def.name), run: () => {
    const t = game.director.talk(a), c = game.case.onTalk(a);
    if (c?.handled) return;
    game.ui.dialog(t.name, c?.text ?? t.text, a.def.look);
  } };
}

function checkHazards() {
  game.inHazard = false;
  const p = game.player.pos; center.set(p.x, p.y + 0.1, p.z);
  for (const h of game.data.hazards) if (h.box.containsPoint(center)) {
    game.inHazard = true;
    if (h.kind === 'water') { game.player.respawnSafe(); game.ui.toast('撲通！落水了……狼狽地爬回岸上'); }
  }
}

// ── 迴圈 ──
const timer = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, fps = 0, autosave = 0;
const statsEl = document.getElementById('stats');
renderer.setAnimationLoop(() => {
  const realDt = timer.getDelta(), dt = Math.min(realDt, 1 / 30);
  clock.update(realDt);
  autosave += realDt; if (autosave > 30 && game.mode !== 'title') { autosave = 0; game.saveNow(); }

  game.music.update(game);
  if (game.mode === 'map') { game.ui.updateMap(); return; }
  if (game.mode !== 'play') { renderer.render(scene, camera); return; }

  const pl = game.player;
  if (!game.busy) {
    pl.update(dt);
    checkHazards();
    const act = game.ui.dialogOpen ? null : findAction();
    game.ui.setAction(act);
    if (game.input.consumeAttack() && !game.ui.dialogOpen && !game.ui.panelOpen) game.combat.attack();
    if (game.input.consumeAct()) {
      if (game.ui.dialogOpen) game.ui.closeDialog();
      else if (act) act.run();
    }
  }
  game.director?.update(dt, pl.pos);
  game.combat.update(dt);
  game.guide.update(dt);
  game.tutorial.update(dt);
  game.case.update(dt);
  for (const wm of waters) { wm.material.uniforms.time.value += dt * 0.6; wm.material.uniforms.sunDirection.value.copy(game.sky.dir); }
  for (const tx of flowing) { tx.offset.x = (performance.now() * 0.00002) % 1; tx.offset.y = (performance.now() * 0.000035) % 1; }
  for (const pk of game.pickups) { pk.sprite.position.y = pk.y0 + 0.4 + Math.sin(performance.now() * 0.003) * 0.12; }
  pl.updateCamera(dt, camera);
  game.grass?.update(dt, camera.position); game.forest?.update(dt);
  game.sky.update(clock.minute, pl.pos, camera);
  game.post.render(realDt);
  game.ui.updateHud();

  if (DEBUG) {
    fpsAcc += realDt; fpsN++;
    if (fpsAcc > 0.5) {
      fps = Math.round(fpsN / fpsAcc); fpsAcc = fpsN = 0;
      const i = renderer.info.render;
      statsEl.textContent = `${fps} fps · ${i.calls} calls · ${(i.triangles / 1000).toFixed(1)}k tris · npc ${game.director?.actors.size ?? 0}\npos ${pl.pos.toArray().map(v => v.toFixed(1)).join(', ')} ${pl.mode}`;
    }
  }
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); game.post.resize();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && game.mode !== 'title') game.saveNow(); });

// ── 開始 ──
function applyDebugTime() {
  if (params.has('hour')) clock.set(Math.round(parseFloat(params.get('hour')) * 60), clock.day);
}
function start(loaded) {
  if (mobile && settings.fullscreen !== false) game.fullscreen(true);
  game.ui.hideTitle();
  clock.day = state.data.day; clock.minute = state.data.minute; clock._sync();
  applyDebugTime();
  game.quests.refresh(true);
  if (!loaded || !state.data.case?.started) { game.case.newGame(params.get('case') || (params.has('autostart') ? 'zisha' : undefined), params.get('variant')); return; }
  game.case.applySchedule();
  const z = state.data.scene;
  game.travel(ZONES[z] ? z : 'map', state.data.spawn, 'map');
}
game.ui.showTitle(state.hasSave(),
  () => { state.load(); start(true); },
  (routeId) => { state.newGame(routeId); start(false); });

// 背景：標題畫面後方先放午門（人物模型載入、減面完才蓋場景）
loadChars().then(() => { if (game.mode === 'title' && !game.zone) loadZone('01_Zone_Wumen'); })
  .catch(err => { console.error(err); game.ui.toast('人物模型載入失敗：' + err.message, 6000); });
camera.position.set(28, 9, 120); camera.lookAt(0, 14, 40);
game.sky.update(clock.minute = 7.5 * 60, new THREE.Vector3(0, 0, 60), camera); clock._sync();

window.__game = game;
// PWA：離線快取（本機 ?debug 測試時不註冊，免得快取住舊程式）
if ('serviceWorker' in navigator && !DEBUG && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
/** 手機：進遊戲時切全螢幕並鎖橫向（Android Chrome 支援；iPhone 不支援就略過，改用「加入主畫面」） */
game.fullscreen = async (on = true) => {
  try {
    if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
    if (!on && document.fullscreenElement) await document.exitFullscreen();
    if (on) await screen.orientation?.lock?.('landscape');
  } catch { /* 不支援就算了 */ }
};
game.applySettings();
setTimeout(() => game.ui.loading(1), 15000);
if (params.has('autostart')) { state.newGame(params.get('route') || 'eunuch'); if (params.has('nocine')) game.case.cinematic = async () => {}; start(false); }
export { ROUTES };
