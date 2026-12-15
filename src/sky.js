// 天色與光照：四張 Poly Haven 天空全景（黎明／白晝／黃昏／夜晚）依時間交叉淡入，
// 同時切換對應的環境反射（PMREM）；日月光、半球光、燈火依關鍵影格插值。室外／室內兩種模式。
import * as THREE from 'three';
import { setLamps, ART, quality } from './materials.js';

const SKIES = ['night', 'dawn', 'day', 'sunset'];
// 關鍵影格（分鐘）：sky = [A, B, mix]、日光強度與顏色、半球光、環境反射、燈火、霧色
const K = [
  { m: 0,    a: 0, b: 0, sun: 0,   sunC: '#ffd9a8', hemi: .75, hs: '#5a6ca8', hg: '#2a2018', env: .62, lamp: 1, fog: '#27314f' },
  { m: 300,  a: 0, b: 1, sun: 0,   sunC: '#ffb070', hemi: .8,  hs: '#6a6fa0', hg: '#2c2218', env: .65, lamp: 1, fog: '#3a3a58' },
  { m: 370,  a: 1, b: 1, sun: 1.3, sunC: '#ffb27a', hemi: .75, hs: '#c9b7c4', hg: '#4c3a2c', env: .8,  lamp: .35, fog: '#c7a993' },
  { m: 480,  a: 2, b: 2, sun: 2.7, sunC: '#fff0d8', hemi: 1.0, hs: '#dfe9ff', hg: '#6b5a48', env: 1,   lamp: 0, fog: '#c9d8e6' },
  { m: 990,  a: 2, b: 2, sun: 2.6, sunC: '#ffe8c8', hemi: 1.0, hs: '#e8e0d8', hg: '#6b5444', env: 1,   lamp: 0, fog: '#cfd6dc' },
  { m: 1075, a: 3, b: 3, sun: 1.3, sunC: '#ff9a5a', hemi: .65, hs: '#d6a58e', hg: '#4c3428', env: .8,  lamp: .55, fog: '#b9a2a0' },
  { m: 1170, a: 0, b: 0, sun: 0,   sunC: '#ff9358', hemi: .75, hs: '#5c64a0', hg: '#2a2018', env: .6,  lamp: 1, fog: '#29304e' },
  { m: 1440, a: 0, b: 0, sun: 0,   sunC: '#ffd9a8', hemi: .75, hs: '#5a6ca8', hg: '#2a2018', env: .62, lamp: 1, fog: '#27314f' },
];
const COLS = ['sunC', 'hs', 'hg', 'fog'], NUMS = ['sun', 'hemi', 'env', 'lamp'];
const KC = K.map(k => Object.fromEntries(COLS.map(c => [c, new THREE.Color(k[c])])));

function sample(minute) {
  let i = 0; while (i < K.length - 2 && K[i + 1].m <= minute) i++;
  const a = K[i], b = K[i + 1], t = (minute - a.m) / (b.m - a.m);
  const out = {};
  for (const c of COLS) out[c] = new THREE.Color().lerpColors(KC[i][c], KC[i + 1][c], t);
  for (const n of NUMS) out[n] = a[n] + (b[n] - a[n]) * t;
  // 天空：從影格 i 的天空（a 欄）淡入到影格 i+1 的天空
  out.skyA = a.a; out.skyB = b.a; out.skyT = a.a === b.a ? 0 : t;
  return out;
}

export class Sky {
  constructor(scene, renderer, mobile) {
    this.scene = scene; this.renderer = renderer; this.mode = 'exterior';
    this.pm = new THREE.PMREMGenerator(renderer);
    this.envs = []; this.texs = [];
    const loader = new THREE.TextureLoader();
    SKIES.forEach((name, i) => {
      const t = loader.load(ART + `sky/${name}.jpg`, () => {
        t.mapping = THREE.EquirectangularReflectionMapping;
        this.envs[i] = this.pm.fromEquirectangular(t).texture;
      });
      t.colorSpace = THREE.SRGBColorSpace;
      this.texs[i] = t;
    });

    this.hemi = new THREE.HemisphereLight('#dfe9ff', '#6b5a48', 1);
    this.sun = new THREE.DirectionalLight('#fff', 3);
    this.sun.castShadow = true;
    const s = quality.level === 'high' ? 4096 : mobile ? 1024 : 2048;
    this.sun.shadow.mapSize.set(s, s);
    Object.assign(this.sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 340 });
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04; this.sun.shadow.radius = 3;
    scene.add(this.hemi, this.sun, this.sun.target);

    this.domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { tA: { value: this.texs[2] }, tB: { value: this.texs[2] }, mixT: { value: 0 }, gain: { value: 1 } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tA, tB; uniform float mixT, gain; varying vec3 vW;
        void main(){ vec3 d = normalize(vW - cameraPosition);
          vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1., 1.)) * 0.31830989 + 0.5);
          vec3 c = mix(texture2D(tA, uv).rgb, texture2D(tB, uv).rgb, mixT) * gain;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(560, 48, 24), this.domeMat);
    this.dome.renderOrder = -10; this.dome.frustumCulled = false;
    scene.add(this.dome);

    this.fog = new THREE.Fog('#cfe0ee', 60, 460);   // 近一點開始起霧：遠處宮殿有空氣透視
    this.dir = new THREE.Vector3();
    this.interiorBg = new THREE.Color('#0d0806');
  }

  setMode(kind) {
    this.mode = kind;
    const ext = kind === 'exterior';
    this.dome.visible = ext; this.sun.visible = ext;
    this.scene.fog = ext ? this.fog : null;
    this.scene.background = ext ? null : this.interiorBg;
  }

  /** daylight 0–1（室內窗光用） */
  update(minute, focus, cam) {
    const k = sample(minute);
    // 太陽：06:00 東方升起、正午偏南高掛、18:00 西落（+X 東、+Z 南）
    const e = (minute / 1440) * Math.PI * 2 - Math.PI / 2;
    const sunDir = this.dir.set(Math.cos(e), Math.sin(e) * 0.88, Math.max(0.15, Math.abs(Math.sin(e))) * 0.55).normalize();
    const sunUp = sunDir.y > 0.02;
    const daylight = THREE.MathUtils.clamp(k.sun / 2.7, 0, 1);
    const env = this.envs[k.skyT > 0.5 ? k.skyB : k.skyA] ?? this.envs[2] ?? null;
    if (env && this.scene.environment !== env) this.scene.environment = env;
    if (this.mode === 'exterior') {
      // 月光固定從高處斜照；太陽剛升起時光線方向至少抬到 25°，不然整片廣場都在宮牆長影裡
      const lightDir = sunUp ? sunDir.clone() : new THREE.Vector3(-0.35, 0.85, 0.4);
      lightDir.y = Math.max(lightDir.y, 0.42); lightDir.normalize();
      this.sun.position.copy(focus).addScaledVector(lightDir, 150);
      this.sun.target.position.copy(focus);
      this.sun.color.copy(sunUp ? k.sunC : new THREE.Color('#a9bcff'));
      this.sun.intensity = sunUp ? Math.max(k.sun, 0.05) : 1.15;   // 月光：夜裡也要看得清路
      this.hemi.color.copy(k.hs); this.hemi.groundColor.copy(k.hg); this.hemi.intensity = k.hemi;
      this.scene.environmentIntensity = k.env;
      const u = this.domeMat.uniforms;
      u.tA.value = this.texs[k.skyA]; u.tB.value = this.texs[k.skyB]; u.mixT.value = k.skyT;
      this.fog.color.copy(k.fog);
      this.dome.position.copy(cam.position);
      setLamps(k.lamp);
    } else {
      this.hemi.color.set('#ffe2c0'); this.hemi.groundColor.set('#2a1a12');
      this.hemi.intensity = 0.4 + daylight * 0.55;
      this.scene.environmentIntensity = 0.22 + daylight * 0.25;
      setLamps(1, daylight);
    }
    return daylight;
  }
}
