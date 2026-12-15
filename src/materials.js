// 共用材質：全部使用 art/tex/ 的貼圖（Gemini 產圖、Poly Haven）。UV 以公尺為單位，repeat = 1 / 每張貼圖代表的公尺數。
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';

export const ART = './art/';
const loader = new THREE.TextureLoader();
const texCache = {};
let maxAniso = 4;
export function setAnisotropy(n) { maxAniso = n; }

/** 依檔名載入貼圖（快取）；tile = 一張圖代表幾公尺，[u, v] 可不同 */
export function tex(file, tile = 1, { color = true } = {}) {
  const [tu, tv] = Array.isArray(tile) ? tile : [tile, tile];
  const key = `${file}|${tu}|${tv}`;
  if (texCache[key]) return texCache[key];
  const t = loader.load(ART + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tu, 1 / tv);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return (texCache[key] = t);
}

// key → 貼圖、每張公尺數、粗糙度、金屬度
const DEFS = {
  paving:     { ph: 'large_grey_tiles', tile: 3.2, color: '#e8e2d8' },
  pavingBrick:{ t: 'tex/paving_brick.jpg', tile: 3.2, r: .92 },
  marble:     { t: 'tex/marble.jpg', tile: 3, r: .55, color: '#e4ded2' },
  carved:     { t: 'tex/marble_carved.jpg', tile: [3, 1], r: .6 },
  dragonRamp: { t: 'tex/dragon_ramp.jpg', tile: [3, 5], r: .55 },
  balustrade: { t: 'tex/balustrade.jpg', tile: [1.8, 0.9], r: .6, color: '#e4ded2' },
  red:        { ph: 'red_plaster_weathered', tile: 3, color: '#e0584a' },
  yellowWall: { ph: 'yellow_plaster', tile: 3, color: '#ffe0a0' },
  brick:      { ph: 'worn_brick_wall', tile: 2.5, color: '#c8c4c0' },
  column:     { t: 'tex/column_red.jpg', tile: [2.5, 4], r: .45 },
  columnDragon:{ t: 'tex/column_dragon.jpg', tile: [4, 6], r: .3, m: .55 },
  roof:       { t: 'tex/roof_yellow.jpg', tile: 2.2, r: .28, m: .15 },
  roofGreen:  { t: 'tex/roof_green.jpg', tile: 2.2, r: .3, m: .12 },
  roofGrey:   { ph: 'grey_roof_tiles', tile: 2.4 },
  ridge:      { t: 'tex/ridge_tile.jpg', tile: [3, 1], r: .3, m: .15 },
  band:       { t: 'tex/caihua_xuanzi.jpg', tile: [4, 1.1], r: .7 },
  bandHexi:   { t: 'tex/caihua_hexi.jpg', tile: [4, 1.1], r: .6 },
  dougong:    { t: 'tex/dougong.jpg', tile: [3.5, 1.3], r: .7 },
  door:       { t: 'tex/door_red.jpg', tile: [3.2, 4.5], r: .45 },
  lattice:    { t: 'tex/lattice.jpg', tile: [2.4, 3.2], r: .7, emissive: '#ffb060' },
  window:     { t: 'tex/lattice.jpg', tile: [2.4, 3.2], r: .7, emissive: '#fff0d0' },
  ceiling:    { t: 'tex/ceiling.jpg', tile: 2.4, r: .8 },
  caisson:    { t: 'tex/caisson.jpg', tile: 1, r: .4, m: .4 },
  screen:     { t: 'tex/screen_dragon.jpg', tile: 1, r: .3, m: .6 },
  wood:       { ph: 'dark_wood', tile: 1.6 },
  bronze:     { t: 'tex/bronze.jpg', tile: 1.5, r: .4, m: .7 },
  gold:       { t: 'tex/gold_leaf.jpg', tile: 1.2, r: .28, m: .85 },
  goldBrick:  { ph: 'granite_tile', tile: 2.2, color: '#8a8580' },
  carpet:     { t: 'tex/carpet.jpg', tile: 4, r: .95 },
  silk:       { t: 'tex/silk_yellow.jpg', tile: 1.2, r: .6 },
  lantern:    { t: 'tex/lantern_silk.jpg', tile: [2.8, 1], r: .6, emissive: '#ff8a3a' },
  cloth:      { t: 'tex/cloth_flag.jpg', tile: 1.6, r: .9, side: THREE.DoubleSide },
  grass:      { ph: 'leafy_grass', tile: 2.5, color: '#c8d8a8' },
  pebble:     { t: 'tex/pebble_mosaic.jpg', tile: 2.2, r: .9 },
  rock:       { t: 'tex/taihu_rock.jpg', tile: 3, r: .95 },
  foliage:    { t: 'tex/foliage_pine.jpg', tile: 3, r: 1, side: THREE.DoubleSide },
  bark:       { t: 'tex/bark.jpg', tile: [1.5, 3], r: 1 },
  dirt:       { ph: 'forest_ground_04', tile: 3 },
  gravel:     { ph: 'gravel_floor', tile: 2.5 },
  withered:   { ph: 'withered_grass', tile: 3 },
  flowers:    { t: 'tex/flowers.jpg', tile: 2.5, r: 1 },
  dark:       { color: '#120b09', r: 1 },
  // 同一張貼圖換色調（仍是貼圖，不是程式畫圖）
  blossom:    { t: 'tex/flowers.jpg', tile: 1.6, r: 1, color: '#ffd3e2' },
  maple:      { t: 'tex/foliage_pine.jpg', tile: 2.4, r: 1, color: '#e8823e', side: THREE.DoubleSide },
  willow:     { t: 'tex/foliage_pine.jpg', tile: 2, r: 1, color: '#c4e07a', side: THREE.DoubleSide },
  hedge:      { t: 'tex/foliage_pine.jpg', tile: 1.5, r: 1, color: '#9cc27a' },
  lotusLeaf:  { t: 'tex/grass.jpg', tile: 1, r: .5, color: '#8fc47a' },
  bamboo:     { t: 'tex/bark.jpg', tile: [0.6, 2], r: .6, color: '#a9d27c' },
  porcelain:  { t: 'tex/marble.jpg', tile: 0.8, r: .18, color: '#e4ecff' },
  celadon:    { t: 'tex/marble.jpg', tile: 0.8, r: .2, color: '#a9d8c0' },
  lacquer:    { ph: 'lacquered_cherry_wood', tile: 1.2, color: '#ff9a8a' },
  paper:      { t: 'ui/paper.jpg', tile: 1.4, r: .9 },
  books:      { t: 'tex/cloth_flag.jpg', tile: 0.6, r: .9, color: '#8fa7c9' },
};
export const NO_SHADOW = new Set(['lantern', 'window', 'dark', 'cloth', 'grass', 'flowers']);

const NORMALS = new Set(['roof_yellow', 'roof_green', 'roof_grey', 'ridge_tile', 'brick_grey', 'paving', 'paving_brick', 'taihu_rock', 'bark', 'marble_carved',
  'dragon_ramp', 'balustrade', 'column_dragon', 'dougong', 'pebble_mosaic', 'dirt_path', 'grass', 'foliage_pine', 'wood_dark', 'wall_red', 'wall_yellow', 'marble',
  'gold_brick', 'carpet', 'lattice', 'door_red', 'bronze', 'gold_leaf', 'ceiling', 'caisson']);
/** 畫質設定（main.js 依裝置／網址 ?q= 決定） */
export const quality = { level: 'high', normals: true, water: true };
const matCache = {};
export function getMat(key) {
  if (matCache[key]) return matCache[key];
  const d = DEFS[key] ?? DEFS.marble;
  if (d.ph) {   // Poly Haven PBR：顏色＋法線＋ARM（R=AO、G=粗糙、B=金屬）
    const dir = `ph/tex/${d.ph}/`, arm = tex(dir + 'arm.jpg', d.tile, { color: false });
    const pm = new THREE.MeshStandardMaterial({ color: d.color ?? '#ffffff', map: tex(dir + 'diff.jpg', d.tile), roughness: 1, metalness: 0,
      roughnessMap: arm, aoMap: arm, aoMapIntensity: 0.8, side: d.side ?? THREE.FrontSide });
    if (quality.normals) pm.normalMap = tex(dir + 'nor.jpg', d.tile, { color: false });
    return (matCache[key] = pm);
  }
  const map = d.t ? tex(d.t, d.tile) : null;
  const m = new THREE.MeshStandardMaterial({
    color: d.color ?? '#ffffff', roughness: d.r ?? .8, metalness: d.m ?? 0, map, side: d.side ?? THREE.FrontSide,
  });
  // 法線貼圖（tools/derive_maps.py 由同一張貼圖推導）：瓦壟、磚縫、木紋、石紋有真實受光起伏
  const base = d.t?.match(/^tex\/(.+)\.jpg$/)?.[1];
  if (base && NORMALS.has(base) && quality.normals) {
    m.normalMap = tex(`tex/n/${base}.jpg`, d.tile, { color: false });
    const k = d.ns ?? 1; m.normalScale.set(k, k);
  }
  if (d.emissive) { m.emissive = new THREE.Color(d.emissive); m.emissiveIntensity = 0; m.emissiveMap = map; }
  return (matCache[key] = m);
}

/** 夜間燈火：lamp 0–1 */
export function setLamps(lamp, interiorDaylight = null) {
  getMat('lantern').emissiveIntensity = 0.3 + lamp * 2.6;
  getMat('lattice').emissiveIntensity = lamp * 0.5;
  if (interiorDaylight !== null) getMat('window').emissiveIntensity = 0.25 + interiorDaylight * 1.3;
}

export const HIDDEN = new THREE.MeshBasicMaterial({ visible: false });

// ── 匾額：Gemini 畫的九龍匾底板＋疊上殿名（文字寫在貼圖上） ──
let boardImg = null; const boardWaiters = [];
function withBoard(fn) {
  if (boardImg?.complete && boardImg.naturalWidth) return fn(boardImg);
  boardWaiters.push(fn);
  if (!boardImg) {
    boardImg = new Image(); boardImg.src = ART + 'tex/plaque_board.jpg';
    boardImg.onload = () => boardWaiters.splice(0).forEach(f => f(boardImg));
  }
}
export function plaqueMesh(text, vertical = true) {
  const n = [...text].length, cell = 120;
  const w = vertical ? 230 : cell * n + 150, h = vertical ? cell * n + 150 : 230;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  withBoard(img => {
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    g.fillStyle = '#f4d27a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
    g.font = `900 ${cell * .74}px "Noto Serif TC","Songti TC","STSong","PMingLiU",serif`;
    [...text].forEach((ch, i) => vertical ? g.fillText(ch, w / 2, 75 + cell * (i + .5)) : g.fillText(ch, 75 + cell * (i + .5), h / 2));
    t.needsUpdate = true;
  });
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: .45, metalness: .2, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .18 });
  mat.userData.own = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w * 0.0085, h * 0.0085), mat);
}

/** 單張圖平面（藻井、屏風等不重複的貼圖） */
export function picturePlane(file, w, h, { emissive = 0, metal = 0, rough = .5 } = {}) {
  const t = loader.load(ART + file); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: rough, metalness: metal });
  if (file.endsWith('.png') || file.endsWith('.webp')) { mat.transparent = true; mat.alphaTest = 0.35; mat.side = THREE.DoubleSide; }
  if (emissive) { mat.emissive = new THREE.Color('#ffffff'); mat.emissiveMap = t; mat.emissiveIntensity = emissive; }
  mat.userData.own = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

export const flowing = [];
/** 高畫質水面（即時倒影＋法線漣漪＋日光閃爍），main.js 每幀推進 time、太陽方向 */
export const waters = [];
let waterNormals = null;
export function waterMesh(w, d) {
  if (quality.water) {
    if (!waterNormals) { waterNormals = loader.load(ART + 'tex/n/water.jpg'); waterNormals.wrapS = waterNormals.wrapT = THREE.RepeatWrapping; }
    const m = new Water(new THREE.PlaneGeometry(w, d), {
      textureWidth: 512, textureHeight: 512, waterNormals, sunDirection: new THREE.Vector3(0.3, 0.8, 0.4).normalize(),
      sunColor: '#fff3dc', waterColor: '#1f4a44', distortionScale: 2.2, fog: true, alpha: 1,
    });
    m.material.uniforms.size.value = 3.5;
    m.material.userData.own = true;
    m.rotation.x = -Math.PI / 2; m.name = 'water';
    waters.push(m);
    return m;
  }
  const t = loader.load(ART + 'tex/water.jpg'); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 8, d / 8);
  const mat = new THREE.MeshStandardMaterial({ map: t, color: '#a9cfc6', roughness: .06, metalness: .45, transparent: true, opacity: .93 });
  mat.userData.own = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.name = 'water';
  flowing.push(t);
  return m;
}
