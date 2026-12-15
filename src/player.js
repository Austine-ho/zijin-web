// 第三人稱角色＋輕功：二段躍、飛簷走壁（貼牆按住躍）、御風滑翔（下落時按住躍）。消耗「真氣」。
import * as THREE from 'three';
import { Rig, locomotion } from './chars.js';

const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
const C = { walk: 3.4, run: 7, jump: 6.2, gravity: 18, step: 0.45, doubleJump: 7.4, wallRun: 4.6, glideFall: -2.2 };
const COST = { double: 22, wall: 32, glide: 9 };   // 每次／每秒

export class Player {
  constructor(game) {
    this.g = game;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = Math.PI; this.grounded = false; this.radius = 0.35; this.height = 1.8;
    this.qi = 100; this.usedDouble = false; this.mode = 'ground';
    this.lastSafe = new THREE.Vector3(); this.safeT = 0;
    this.root = new THREE.Group(); game.scene.add(this.root);
    this.fig = null; this.rig = null; this.look = null; this.airT = 0;
    this.camYaw = 0; this.camPitch = 0.3; this.camDist = 6; this.camTarget = new THREE.Vector3();
    this.ray = new THREE.Raycaster(); this.tmp = new THREE.Vector3(); this.t = 0;
  }
  get talentCost() { return this.g.state.data.route === 'eunuch' ? 0.5 : 1; }
  get runSpeed() { return this.g.state.data.route === 'prince' ? C.run * 1.1 : C.run; }

  setLook(look) {
    if (this.look === look) return;
    this.rig?.dispose();
    this.rig = new Rig(look); this.fig = this.rig.obj; this.root.add(this.fig); this.look = look;
  }

  ground(p, above = C.step + 0.5) {
    this.ray.set(this.tmp.set(p.x, p.y + above, p.z), DOWN); this.ray.far = 60;
    const hit = this.ray.intersectObjects(this.g.colliders, false)[0];
    return hit ? hit.point.y : null;
  }

  spawn(pos, yaw) {
    this.pos.copy(pos);
    const y = this.ground(pos, 1.2); if (y !== null) this.pos.y = y;
    this.vel.set(0, 0, 0); this.yaw = yaw; this.grounded = true; this.usedDouble = false;
    this.root.position.copy(this.pos); this.root.quaternion.setFromAxisAngle(UP, yaw);
    this.camYaw = yaw + Math.PI; this.camPitch = 0.3;
    this.camTarget.copy(this.pos).add(new THREE.Vector3(0, 1.5, 0));
    this.lastSafe.copy(this.pos);
  }
  respawnSafe() { this.pos.copy(this.lastSafe); this.vel.set(0, 0, 0); }

  /** 水平移動遇牆時沿牆滑動；回傳是否撞牆 */
  block(move) {
    const len = move.length(); if (len < 1e-6) return false;
    const dir = move.clone().divideScalar(len); let hitWall = false;
    for (const h of [C.step + 0.05, this.height * 0.5, this.height * 0.92]) {
      this.ray.set(this.tmp.set(this.pos.x, this.pos.y + h, this.pos.z), dir); this.ray.far = len + this.radius;
      const hit = this.ray.intersectObjects(this.g.colliders, false)[0];
      if (!hit || !hit.face) continue;
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      if (Math.abs(n.y) > 0.6) continue;
      n.y = 0; n.normalize();
      const into = move.dot(n);
      if (into < 0) { move.addScaledVector(n, -into); hitWall = true; }
    }
    return hitWall;
  }

  update(dt) {
    const inp = this.g.input; this.t += dt;
    const lk = inp.consumeLook();
    this.camYaw -= lk.x * 0.006;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + lk.y * 0.004, -0.25, 1.25);
    const maxDist = this.g.zone?.kind === 'interior' ? 5.5 : 14;
    this.camDist = THREE.MathUtils.clamp(this.camDist + inp.consumeZoom(), 2.5, maxDist);

    const m = inp.move();
    if (m.mag > 0.05) this.auto = null;   // 自己動搖桿就取消自動尋路
    let speed = (m.run ? this.runSpeed : C.walk) * (m.mag ?? 0);
    const move = new THREE.Vector3(m.x, 0, m.z);
    if (m.mag > 0) move.normalize().applyAxisAngle(UP, this.camYaw).multiplyScalar(speed * dt);
    else if (this.auto) speed = this.autoStep(move, dt);
    if (move.lengthSq() > 1e-10 && (m.mag > 0.05 || this.auto)) this.yaw = Math.atan2(move.x, move.z);
    const wall = this.block(move);
    this.pos.add(move);

    // ── 跳躍與輕功 ──
    const cost = this.talentCost;
    const jump = inp.consumeJump();
    this.mode = this.grounded ? 'ground' : 'air';
    // 貼牆按住躍（地面上）→ 直接蹬牆起跳，接飛簷走壁
    const kickOff = this.grounded && wall && inp.jumpHeld && m.mag > 0.3 && this.qi > 5;
    if ((jump || kickOff) && this.grounded) { this.vel.y = C.jump; this.grounded = false; }
    else if (jump && !this.usedDouble && this.qi >= COST.double * cost) {
      this.vel.y = C.doubleJump; this.usedDouble = true; this.qi -= COST.double * cost; this.g.ui.toastQuick?.('輕功・凌空');
    }
    if (!this.grounded && inp.jumpHeld && this.qi > 0) {
      if (wall && m.mag > 0.3) {
        this.vel.y = Math.max(this.vel.y, C.wallRun); this.qi -= COST.wall * cost * dt; this.mode = 'wall'; this.usedDouble = false;
      } else if (this.vel.y < C.glideFall) {
        this.vel.y = C.glideFall; this.qi -= COST.glide * cost * dt; this.mode = 'glide';
      }
    }
    this.qi = Math.max(0, this.qi);
    this.vel.y -= C.gravity * dt;
    this.pos.y += this.vel.y * dt;

    // 頭頂撞到東西：飛簷走壁時遇到屋簷 → 翻簷而上，否則停止上升
    if (this.vel.y > 0) {
      this.ray.set(this.tmp.set(this.pos.x, this.pos.y + 1, this.pos.z), UP); this.ray.far = this.height - 1 + 0.05;
      if (this.ray.intersectObjects(this.g.colliders, false)[0]) {
        if (!(this.mode === 'wall' && this.vault())) this.vel.y = 0;
      }
    }

    const gy = this.ground(this.pos);
    if (gy !== null && this.vel.y <= 0 && this.pos.y <= gy + 0.05) {
      this.pos.y = gy; this.vel.y = 0; this.grounded = true; this.usedDouble = false;
    } else if (gy !== null && this.grounded && this.pos.y - gy < C.step && this.vel.y <= 0) {
      this.pos.y = gy;
    } else this.grounded = false;
    if (this.grounded) this.qi = Math.min(100, this.qi + 22 * dt);

    // 記住安全位置（落水、掉出界時回到這裡）
    this.safeT += dt;
    if (this.grounded && this.safeT > 0.5 && !this.g.inHazard) { this.lastSafe.copy(this.pos); this.safeT = 0; }
    if (this.pos.y < -40) { this.respawnSafe(); this.g.ui.toast('一個踉蹌……回到了安全處'); }

    // 模型
    this.root.position.copy(this.pos);
    this.root.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(UP, this.yaw), 1 - Math.exp(-12 * dt));
    if (this.rig) {
      const f = this.fig, r = this.rig; f.rotation.set(0, 0, 0);
      this.airT = this.grounded ? 0 : this.airT + dt;
      if (this.mode === 'glide') { f.rotation.x = 0.5; r.loop('Jump_Loop', 0.6); }
      else if (this.mode === 'wall') { f.rotation.x = -0.35; r.loop('Sprint_Loop', 1.2); }
      else if (!this.grounded && this.airT > 0.08) r.loop(this.vel.y > 1 ? 'Jump_Start' : 'Jump_Loop', this.vel.y > 1 ? 1.4 : 1);
      else locomotion(r, speed);
      r.update(dt);
    }
  }

  /** 自動走向目標（target() 每幀回傳目前位置，人物會移動也跟得上） */
  startAuto(target) { this.auto = target; this.autoChk = 0; this.autoFrom = this.pos.clone(); this.detour = 0; this.detourT = 0; this.fails = 0; }
  autoStep(move, dt) {
    const tp = this.auto?.(); if (!tp) { this.auto = null; return 0; }
    const dx = tp.x - this.pos.x, dz = tp.z - this.pos.z, d = Math.hypot(dx, dz);
    if (d < 2.2) { this.auto = null; this.g.ui.toastQuick?.('到了'); return 0; }
    // 被牆擋住時往側邊繞（左右交替、角度越來越大），繞一陣子再回到直線
    const a = Math.atan2(dx, dz) + this.detour, sp = this.runSpeed;
    move.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(sp * dt);
    let dy = (this.yaw + Math.PI) - this.camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.camYaw += dy * Math.min(1, dt * 1.5);
    if (this.detour && (this.detourT -= dt) <= 0) this.detour = 0;
    if ((this.autoChk += dt) > 0.6) {
      if (this.autoFrom.distanceTo(this.pos) < 0.8) {
        if (++this.fails > 8) { this.auto = null; this.g.ui.toast('前方有阻擋，請手動繞過去'); return 0; }
        const side = this.fails % 2 ? 1 : -1;
        this.detour = side * Math.min(1.9, 0.9 + this.fails * 0.15); this.detourT = 1.2 + this.fails * 0.3;
      } else if (!this.detour) this.fails = Math.max(0, this.fails - 1);
      this.autoFrom.copy(this.pos); this.autoChk = 0;
    }
    return sp;
  }

  /** 出招：播揮擊動作（依出招冷卻調整速度） */
  swing(cd) { this.rig?.once('Sword_Attack', THREE.MathUtils.clamp(1.5 / Math.max(cd * 1.6, 0.3), 1.4, 3)); }

  /** 往面向方向探測屋頂表面，找到就翻上去 */
  vault() {
    const dir = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    for (const d of [1.2, 2.0, 2.8, 3.8, 5]) {
      const px = this.pos.x + dir.x * d, pz = this.pos.z + dir.z * d;
      this.ray.set(this.tmp.set(px, this.pos.y + 9, pz), DOWN); this.ray.far = 9;
      const hit = this.ray.intersectObjects(this.g.colliders, false)[0];
      if (hit && hit.point.y > this.pos.y + 0.6 && hit.face) {
        const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        if (n.y < 0.45) continue;
        this.pos.set(px, hit.point.y + 0.05, pz); this.vel.set(0, 0, 0);
        this.grounded = true; this.usedDouble = false; this.mode = 'ground';
        this.g.ui.toastQuick?.('翻簷而上');
        return true;
      }
    }
    return false;
  }

  updateCamera(dt, camera) {
    const want = this.tmp.copy(this.pos).add(new THREE.Vector3(0, this.height * 0.85, 0));
    this.camTarget.lerp(want, 1 - Math.exp(-10 * dt));
    const off = new THREE.Vector3(Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), Math.cos(this.camYaw) * Math.cos(this.camPitch));
    this.ray.set(this.camTarget, off); this.ray.far = this.camDist;
    const hit = this.ray.intersectObjects(this.g.colliders, false)[0];
    const d = hit ? Math.max(1.0, hit.distance - 0.3) : this.camDist;
    camera.position.copy(this.camTarget).addScaledVector(off, d);
    camera.lookAt(this.camTarget);
    if (this.shake > 0) {   // 受擊／打中時的鏡頭震動
      this.shake = Math.max(0, this.shake - dt);
      const k = this.shake * 0.35; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k;
    }
  }
}
