// 後製：環境光遮蔽（GTAO，牆角與簷下的接觸陰影）→ 泛光（燈籠、金箔、水面反光）→ 色調映射
// → 電影調色（暗部偏青、亮部偏暖、飽和、暗角、底片顆粒、輕微色散）→ 抗鋸齒（SMAA）。
// 三檔畫質：high（桌機全開）、mid（手機：泛光＋調色）、low（直接繪製）。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(1, 1) },
    saturation: { value: 1.12 }, contrast: { value: 1.08 }, vignette: { value: 0.32 }, grain: { value: 0.035 },
    shadowTint: { value: new THREE.Color('#1d3a46') }, highTint: { value: new THREE.Color('#ffe2b8') }, split: { value: 0.16 },
    aberration: { value: 0.0004 }, interior: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, saturation, contrast, vignette, grain, split, aberration, interior;
    uniform vec3 shadowTint, highTint; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d, d);
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + d * aberration * 4.).r;
      c.g = texture2D(tDiffuse, vUv).g;
      c.b = texture2D(tDiffuse, vUv - d * aberration * 4.).b;
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, saturation);                         // 飽和
      c = (c - 0.5) * contrast + 0.5;                          // 對比
      vec3 tint = mix(shadowTint, highTint, smoothstep(.05, .85, l));
      c = mix(c, c * (tint * 1.6 + 0.2), split);               // 分離色調：暗青亮暖
      c *= mix(1., 1. - vignette * (1. + interior * .6), smoothstep(.08, .55, r2)); // 暗角
      c += (hash(vUv * res) - .5) * grain;                     // 底片顆粒
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
    }`,
};

export class Post {
  constructor(renderer, scene, camera, level) {
    this.level = level; this.renderer = renderer; this.scene = scene; this.camera = camera;
    if (level === 'low') return;
    const w = innerWidth, h = innerHeight;
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 });
    const c = this.composer = new EffectComposer(renderer, rt);
    c.addPass(new RenderPass(scene, camera));
    if (level === 'high') {
      const ao = this.ao = new GTAOPass(scene, camera, w, h);
      ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.6, thickness: 1.2, scale: 1.2, samples: 12 });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
      ao.blendIntensity = 0.9;
      c.addPass(ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.32, 0.55, 0.86);
    c.addPass(this.bloom);
    c.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    c.addPass(this.grade);
    if (level === 'high') { this.smaa = new SMAAPass(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()); c.addPass(this.smaa); }
    this.resize();
  }
  /** 室內：泛光強一點（燈籠）、暗角重一點、暗部偏暖 */
  setMode(kind) {
    if (!this.composer) return;
    const inside = kind !== 'exterior';
    this.bloom.strength = inside ? 0.55 : 0.32; this.bloom.threshold = inside ? 0.7 : 0.86;
    const u = this.grade.uniforms;
    u.interior.value = inside ? 1 : 0;
    u.shadowTint.value.set(inside ? '#3a1d12' : '#1d3a46');
    u.split.value = inside ? 0.12 : 0.16;
    if (this.ao) this.ao.blendIntensity = inside ? 1.0 : 0.9;
  }
  resize() {
    if (!this.composer) return;
    const w = innerWidth, h = innerHeight, pr = this.renderer.getPixelRatio();
    this.composer.setPixelRatio(pr); this.composer.setSize(w, h);
    this.grade.uniforms.res.value.set(w * pr, h * pr);
  }
  render(dt) {
    if (!this.composer) { this.renderer.render(this.scene, this.camera); return; }
    this.grade.uniforms.time.value = (this.grade.uniforms.time.value + dt) % 100;
    this.composer.render(dt);
  }
}
