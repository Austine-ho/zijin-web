// 戰鬥：玩家氣血、出招（依路線不同兵器）、夜行刺客（亥～丑時在室外出沒，追擊、出刀、被擊退）。
import * as THREE from 'three';
import { Rig, locomotion } from './chars.js';

const STYLE = {
  eunuch: { name: '拂塵點穴', range: 2.3, dmg: 30, cd: 0.38, arc: 1.4 },
  maid:   { name: '絲帶軟鞭', range: 3.4, dmg: 24, cd: 0.45, arc: 1.0 },
  prince: { name: '尚方寶劍', range: 2.7, dmg: 44, cd: 0.5, arc: 1.6 },
};
const BLADE_GEO = new THREE.BoxGeometry(0.04, 0.05, 0.7).translate(0, 0, 0.3);
const BLADE_MAT = new THREE.MeshStandardMaterial({ color: '#cfd3da', metalness: .9, roughness: .25 });
const NIGHT = (sc) => sc === 11 || sc === 0 || sc === 1;

class Enemy {
  constructor(pos) {
    this.root = new THREE.Group();
    this.rig = new Rig('assassin'); this.root.add(this.rig.obj);
    // 短刀握在右手骨頭上（骨頭 +Y 指向手指）
    const blade = new THREE.Mesh(BLADE_GEO, BLADE_MAT);
    blade.position.set(0, 0.08, 0.03); blade.rotation.x = Math.PI / 2;
    (this.rig.bone('DEF-handR') ?? this.root).add(blade); this.blade = blade;
    this.root.position.copy(pos); this.hp = 60; this.cd = 1; this.hit = 0; this.state = 'lurk'; this.t = Math.random() * 5; this.dead = 0;
  }
}

export class Combat {
  constructor(game) {
    this.g = game; this.maxHp = 100; this.hp = 100; this.cd = 0; this.swing = 0;
    this.enemies = []; this.group = new THREE.Group(); game.scene.add(this.group);
    this.slash = new THREE.Mesh(new THREE.RingGeometry(0.6, 2.4, 24, 1, -0.8, 1.6),
      new THREE.MeshBasicMaterial({ color: '#ffe7a8', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    this.slash.rotation.x = -Math.PI / 2; game.scene.add(this.slash);
    game.clock.on('shichen', () => this.maybeSpawn());
  }
  get style() { return STYLE[this.g.state.data.route] ?? STYLE.eunuch; }
  heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }

  clear() { for (const e of this.enemies) e.rig.dispose(), e.root.removeFromParent(); this.enemies = []; }
  /** 進入場景或換時辰時：夜裡室外有機率出現刺客 */
  maybeSpawn(force = 0) {
    const g = this.g; if (g.mode !== 'play' || g.zone?.kind !== 'exterior') return;
    if (!force && (!NIGHT(g.clock.sc) || this.enemies.some(e => !e.dead))) return;
    const n = force || (2 + (g.clock.day + g.clock.sc) % 2);
    const sp = g.data.spawns.default.pos, anchors = Object.values(g.data.anchors).filter(a => !a.entrance);
    for (let i = 0; i < n; i++) {
      const a = anchors[(i * 7 + g.clock.day * 3) % Math.max(1, anchors.length)];
      const p = (a ? a.pos.clone() : sp.clone()).add(new THREE.Vector3((Math.random() - .5) * 6, 0, (Math.random() - .5) * 6));
      const e = new Enemy(p); this.enemies.push(e); this.group.add(e.root);
    }
    if (n) g.ui.toast('夜色裡有黑影掠過屋脊……小心刺客！', 2600);
  }

  attack() {
    if (this.cd > 0 || this.g.busy) return;
    const st = this.style, p = this.g.player;
    this.cd = st.cd; this.swing = 0.22; p.swing(st.cd); this.g.music.sfx('swing', 0.8);
    // 自動鎖定：出招時轉向最近的刺客
    let best = null, bd = st.range + 3.5;
    for (const e of this.enemies) if (!e.dead) { const d = Math.hypot(e.root.position.x - p.pos.x, e.root.position.z - p.pos.z); if (d < bd && Math.abs(e.root.position.y - p.pos.y) < 2.2) { bd = d; best = e; } }
    if (best) { p.yaw = Math.atan2(best.root.position.x - p.pos.x, best.root.position.z - p.pos.z); p.root.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw); }
    const fwd = new THREE.Vector3(Math.sin(p.yaw), 0, Math.cos(p.yaw));
    this.slash.position.set(p.pos.x, p.pos.y + 0.9, p.pos.z);
    this.slash.rotation.z = p.yaw - Math.PI / 2; this.slash.scale.setScalar(st.range / 2.4);
    let hits = 0;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = e.root.position.clone().sub(p.pos); const dist = Math.hypot(d.x, d.z);
      if (dist > st.range + 0.4 || Math.abs(d.y) > 2.2) continue;
      const ang = Math.acos(Math.max(-1, Math.min(1, (d.x * fwd.x + d.z * fwd.z) / Math.max(dist, 1e-3))));
      if (ang > st.arc && dist > 1) continue;
      const bonus = p.grounded ? 1 : 1.5;   // 凌空出招傷害加成
      const dmg = Math.round(st.dmg * bonus);
      e.hp -= dmg; e.hit = 0.25; hits++; e.rig.once('Hit_Chest', 1.6);
      this.g.ui.floatText?.(e.root.position.clone().setY(e.root.position.y + 2), (bonus > 1 ? '凌空 ' : '') + dmg, bonus > 1 ? 'crit' : '');
      p.shake = 0.12;
      this.g.music.sfx(this.g.state.data.route === 'prince' ? 'hit' : 'punch');
      e.root.position.addScaledVector(d.setY(0).normalize(), 0.7);
      if (e.hp <= 0) this.kill(e);
    }
    if (!hits) this.g.ui.toastQuick(st.name);
  }
  kill(e) {
    e.dead = 1.6; e.rig.once('Death01', 1.3, true); this.g.ui.toast('擊退刺客！', 1400);
    if (Math.random() < 0.5) { this.g.state.addItem('silver', 5); }
    this.g.quests.emit('defeat');
  }

  update(dt) {
    const g = this.g, p = g.player;
    this.cd = Math.max(0, this.cd - dt);
    if (this.swing > 0) { this.swing -= dt; this.slash.material.opacity = Math.max(0, this.swing / 0.22) * 0.7; }
    else this.slash.material.opacity = 0;
    if (this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + dt * 1.5);
    for (const e of [...this.enemies]) {
      e.t += dt;
      if (e.dead) {
        e.dead -= dt; e.rig.update(dt); if (e.dead < 0.4) e.root.position.y -= dt * 0.6;
        if (e.dead <= 0) { e.rig.dispose(); e.root.removeFromParent(); this.enemies.splice(this.enemies.indexOf(e), 1); }
        continue;
      }
      const d = p.pos.clone().sub(e.root.position), dist = Math.hypot(d.x, d.z);
      if (dist < 16 && Math.abs(d.y) < 6) e.state = 'chase';
      if (e.state === 'chase') {
        e.root.rotation.y = Math.atan2(d.x, d.z);
        const run = dist > 1.3 && e.hit <= 0;
        if (run) { const sp = 3.6 * dt; e.root.position.x += d.x / dist * sp; e.root.position.z += d.z / dist * sp; }
        locomotion(e.rig, run ? 3.6 : 0);
        e.root.position.y += (p.pos.y - e.root.position.y) * Math.min(1, dt * 3);
        e.cd -= dt;
        if (dist < 1.6 && e.cd <= 0) {
          e.cd = 1.3; e.rig.once('Sword_Attack', 2.2);
          this.hp -= 12; g.ui.flashHurt(); p.shake = 0.25; g.ui.floatText?.(p.pos.clone().setY(p.pos.y + 2), '-12', 'hurt'); g.music.sfx('hurt'); g.music.sfx('swing', 0.5);
          if (this.hp <= 0) this.faint();
        }
      } else {
        e.rig.loop('Crouch_Idle_Loop');   // 埋伏
      }
      e.hit -= dt;
      e.rig.update(dt);
    }
  }
  faint() {
    this.hp = this.maxHp * 0.6;
    const lost = Math.floor(this.g.state.itemCount('silver') / 2);
    this.g.state.addItem('silver', -lost);
    this.clear();
    const s = this.g.data.spawns.default; this.g.player.spawn(s.pos, s.yaw);
    this.g.ui.dialog('昏厥', `眼前一黑……醒來時已被巡夜侍衛抬回原處。${lost ? `身上的 ${lost} 兩銀子不翼而飛。` : ''}`);
  }
}
