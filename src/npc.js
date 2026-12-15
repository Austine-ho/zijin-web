// 人物（chars.js：Quaternius Mannequin 骨架動畫＋art/robe 袍服貼圖）＋依十二時辰的日程導演。
import * as THREE from 'three';
import { NPCS, entryFor, GENERIC_LINES } from './npcData.js';
import { Rig, LOOKS, POSE_CLIP, locomotion, LOD_FAR } from './chars.js';
export { LOOKS };

function makeLabel(text, color = '#f1d58a') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = '700 30px "Noto Serif TC","Songti TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(250, g.measureText(text).width + 28);
  g.fillStyle = 'rgba(20,10,8,.62)'; g.beginPath(); g.roundRect((256 - w) / 2, 12, w, 40, 10); g.fill();
  g.fillStyle = color; g.fillText(text, 128, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(1.7, 0.425, 1); s.position.y = 2.2;
  return s;
}

const UP = new THREE.Vector3(0, 1, 0);

class Actor {
  constructor(def) {
    this.def = def;
    this.root = new THREE.Group();
    this.rig = new Rig(def.look);
    this.root.add(this.rig.obj);
    this.label = makeLabel(def.title ?? def.name, def.famous ? '#ffe39a' : '#e9dcc0');
    this.root.add(this.label);
    this.entry = null; this.node = null; this.anchorId = null;
    this.path = []; this.mode = 'idle'; this.wait = 0; this.patrolIdx = 0;
    this.yaw = 0; this.t = Math.random() * 10; this.speed = 1.35;
  }
  dispose() { this.rig.dispose(); this.label.material.map.dispose(); this.label.material.dispose(); this.root.removeFromParent(); }
}

export class NPCDirector {
  constructor(game, sceneId, data) {
    this.g = game; this.sceneId = sceneId; this.data = data;
    this.actors = new Map();
    this.group = new THREE.Group(); this.group.name = 'npcs';
    game.scene.add(this.group);
    this.ray = new THREE.Raycaster();
    this.offs = [
      game.clock.on('shichen', () => { if (!game.clock.fastForwarding) this.evaluate(false); }),
      game.clock.on('skip', () => this.evaluate(true)),
    ];
    this.frame = 0;
  }
  dispose() { this.offs.forEach(f => f()); for (const a of this.actors.values()) a.dispose(); this.group.removeFromParent(); }

  // ── 路網 ──
  nodePos(id) { const n = this.data.nav.nodes[id]; return new THREE.Vector3(n[0], 0, n[1]); }
  findPath(from, to) {
    if (!from || !to || from === to) return [];
    const nodes = this.data.nav.nodes, adj = {};
    for (const [a, b] of this.data.nav.edges) { (adj[a] ??= []).push(b); (adj[b] ??= []).push(a); }
    const dist = { [from]: 0 }, prev = {}, open = new Set([from]);
    while (open.size) {
      let u = null; for (const n of open) if (u === null || dist[n] < dist[u]) u = n;
      open.delete(u); if (u === to) break;
      for (const v of adj[u] ?? []) {
        const d = dist[u] + Math.hypot(nodes[u][0] - nodes[v][0], nodes[u][1] - nodes[v][1]);
        if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; open.add(v); }
      }
    }
    if (dist[to] === undefined) return [];
    const out = []; for (let n = to; n !== from; n = prev[n]) out.unshift(n);
    return out;
  }
  nearestEntrance(pos) {
    let best = null, bd = Infinity;
    for (const [id, a] of Object.entries(this.data.anchors)) if (a.entrance) {
      const d = a.pos.distanceToSquared(pos); if (d < bd) { bd = d; best = id; }
    }
    return best;
  }

  groundY(x, z, fromY) {
    this.ray.set(new THREE.Vector3(x, fromY + 1.3, z), new THREE.Vector3(0, -1, 0)); this.ray.far = 30;
    const hit = this.ray.intersectObjects(this.g.colliders, false)[0];
    return hit ? hit.point.y : fromY;
  }

  // ── 依時辰決定誰在場 ──
  evaluate(instant) {
    const { sc, day } = this.g.clock;
    for (const def of NPCS) {
      const e = entryFor(def, sc, day);
      const targetId = e && e.scene === this.sceneId ? (e.anchor ?? e.patrol?.[0]) : null;
      const here = targetId && this.data.anchors[targetId];
      let a = this.actors.get(def.id);
      if (a && a.mode === 'leaving' && here) { a.mode = 'idle'; }
      if (here) {
        if (!a) {
          a = new Actor(def); this.actors.set(def.id, a); this.group.add(a.root);
          a.entry = e; a.patrolIdx = 0;
          const ent = instant ? null : this.nearestEntrance(here.pos);
          if (ent) { this.placeAt(a, ent); a.anchorId = null; this.goTo(a, targetId); }
          else { this.placeAt(a, targetId); this.arrive(a); }
        } else if (a.entry !== e) {
          a.entry = e; a.patrolIdx = 0;
          if (instant) { this.placeAt(a, targetId); this.arrive(a); } else this.goTo(a, targetId);
        }
      } else if (a && a.mode !== 'leaving') {
        if (instant) this.remove(a);
        else {
          const ent = this.nearestEntrance(a.root.position);
          if (!ent) this.remove(a);
          else { a.entry = null; this.goTo(a, ent); a.mode = 'leaving'; }
        }
      }
    }
  }
  remove(a) { a.dispose(); this.actors.delete(a.def.id); }

  placeAt(a, anchorId) {
    const an = this.data.anchors[anchorId];
    a.root.position.copy(an.pos);
    a.root.position.y = this.groundY(an.pos.x, an.pos.z, an.pos.y);
    a.yaw = an.yaw; a.root.quaternion.setFromAxisAngle(UP, a.yaw);
    a.node = an.node; a.anchorId = anchorId;
  }
  goTo(a, anchorId) {
    const an = this.data.anchors[anchorId];
    const nodes = this.findPath(a.node, an.node);
    a.path = [...nodes.map(n => this.nodePos(n)), an.pos.clone()];
    a.targetAnchor = anchorId; a.mode = 'walk';
  }
  arrive(a) {
    const an = this.data.anchors[a.targetAnchor ?? a.anchorId];
    if (an) { a.node = an.node; a.anchorId = a.targetAnchor ?? a.anchorId; }
    if (a.mode === 'leaving') { this.remove(a); return; }
    a.path = [];
    if (a.entry?.patrol) { a.mode = 'wait'; a.wait = 2.5 + Math.random() * 2; }
    else { a.mode = 'perform'; if (an) a.yaw = an.yaw; }
  }

  update(dt, playerPos) {
    this.frame++;
    for (const a of [...this.actors.values()]) {
      a.t += dt;
      const pose = a.mode === 'perform' || a.mode === 'wait' ? (a.entry?.pose ?? 'stand') : 'walk';
      if (a.mode === 'walk' || a.mode === 'leaving') {
        const tgt = a.path[0];
        if (!tgt) { this.arrive(a); continue; }
        const p = a.root.position, dx = tgt.x - p.x, dz = tgt.z - p.z, d = Math.hypot(dx, dz);
        const step = a.speed * dt;
        if (d <= step + 0.02) { p.x = tgt.x; p.z = tgt.z; a.path.shift(); if (!a.path.length) this.arrive(a); }
        else { p.x += dx / d * step; p.z += dz / d * step; a.yaw = Math.atan2(dx, dz); }
        if ((this.frame + a.def.id.length) % 2 === 0) p.y = this.groundY(p.x, p.z, p.y);
      } else if (a.mode === 'wait') {
        a.wait -= dt;
        if (a.wait <= 0 && a.entry?.patrol) {
          a.patrolIdx = (a.patrolIdx + 1) % a.entry.patrol.length;
          this.goTo(a, a.entry.patrol[a.patrolIdx]);
        }
      }
      // 轉向與動作（近處每幀更新骨架，遠處換低面數網格、每 3 幀更新一次）
      const q = new THREE.Quaternion().setFromAxisAngle(UP, a.yaw);
      a.root.quaternion.slerp(q, 1 - Math.exp(-8 * dt));
      const d2 = playerPos ? a.root.position.distanceToSquared(playerPos) : 0, far = d2 > LOD_FAR * LOD_FAR;
      if (pose === 'walk') locomotion(a.rig, a.speed);
      else if (pose === 'stand' && a.mode === 'perform' && a.def.famous) a.rig.loop('Idle_Talking_Loop');
      else if (pose === 'sit') a.rig.loop(LOOKS[a.def.look]?.sit ?? POSE_CLIP.sit);
      else a.rig.loop(POSE_CLIP[pose] ?? POSE_CLIP.stand, pose === 'sweep' ? 0.7 : pose === 'drill' ? 0.8 : 1);
      a.rig.setLod(far);
      a.rig.update(dt, far ? 3 : 1);
      a.label.position.y = pose === 'kneel' ? 1.55 : 2.2;
      a.label.visible = playerPos ? a.root.position.distanceToSquared(playerPos) < 22 * 22 : true;
    }
  }

  /** 玩家附近可交談的人物 */
  nearest(pos, r = 2.6) {
    let best = null, bd = r * r;
    for (const a of this.actors.values()) {
      if (a.mode === 'leaving') continue;
      const d = a.root.position.distanceToSquared(pos);
      if (d < bd && Math.abs(a.root.position.y - pos.y) < 2.5) { bd = d; best = a; }
    }
    return best;
  }
  talk(a) {
    const e = a.entry, def = a.def;
    let line = e?.line;
    if (!line) { const pool = GENERIC_LINES[def.look] ?? ['……']; line = pool[Math.floor(Math.random() * pool.length)]; }
    const who = def.name ? `${def.title}（${def.name}）` : def.title;
    return { name: who + (e?.label ? ` · ${e.label}` : ''), text: line };
  }
}

/** 給沙盤：名人此刻在哪、做什麼 */
export function famousWhereabouts(clock) {
  return NPCS.filter(d => d.famous).map(d => ({ def: d, entry: entryFor(d, clock.sc, clock.day) }));
}
