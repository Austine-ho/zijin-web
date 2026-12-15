// 任務指引：主線目前這一步的目標在哪裡。
// 同場景 → 目標頭上浮一個任務圖示（art/ui/hud/quest.webp，穿牆可見）＋追蹤欄顯示距離；
// 不同場景 → 追蹤欄寫「目標在【某區】」，沙盤上該區閃爍。
import * as THREE from 'three';
import { NPCS, entryFor } from './npcData.js';
import { ZONES, PARENT_ZONE } from './zones/index.js';
import { ART } from './materials.js';

// 任務互動點在哪個場景（由 zones/*.js 查得）
const INTERACT_ZONE = {
  sundial: '02_Zone_ThreeHalls', lamp_a: '02_Zone_ThreeHalls', lamp_b: '02_Zone_ThreeHalls', lamp_c: '02_Zone_ThreeHalls',
  jingshi_tray: '05_Zone_Yangxin', junji_desk: '04_Zone_Qianqingmen', incense_box: '08_Zone_ImperialGarden',
  wenyuan_book: '03_Zone_WenhuaWuying', taihe_screen: 'Room_TaiheHall', tea_cup: 'Room_Chuxiu', secret_room_book: 'Room_Secret',
};
const DEF = Object.fromEntries(NPCS.map(d => [d.id, d]));
const zoneName = (id) => ZONES[id]?.name?.split(' · ')[0] ?? '';

export class Guide {
  constructor(game) {
    this.g = game; this.t = 0; this.target = null; this.hint = ''; this.mapZone = null;
    const tex = new THREE.TextureLoader().load(ART + 'ui/hud/quest.webp'); tex.colorSpace = THREE.SRGBColorSpace;
    this.marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true }));
    this.marker.renderOrder = 999; this.marker.visible = false;
    game.scene.add(this.marker);
  }

  /** 找出主線目前步驟的目標：{ pos（同場景時）, zone（目標場景） } */
  locate() {
    const g = this.g, Q = g.quests; if (!Q || !g.zone) return null;
    if (g.case) return g.case.locate();
    const act = Q.active(), q = act.find(q => q.route) ?? act[0]; if (!q) return null;
    const s = Q.step(q); if (!s) return null;
    const here = g.zone.id;
    if (s.type === 'talk') {
      const a = g.director?.actors.get(s.npc);
      if (a && a.mode !== 'leaving') return { pos: a.root.position, up: 2.7, zone: here };
      const e = DEF[s.npc] && entryFor(DEF[s.npc], g.clock.sc, g.clock.day);
      return { zone: e?.scene ?? s.zone ?? null, away: !e };
    }
    if (s.type === 'interact') {
      const got = g.state.data.quests[q.id]?.got ?? [];
      const ids = s.ids.filter(id => !got.includes(id));
      const it = g.data.interacts.find(i => ids.includes(i.id));
      if (it) return { pos: it.box.getCenter(new THREE.Vector3()), up: 1.4, zone: here };
      return { zone: INTERACT_ZONE[ids[0]] ?? null };
    }
    if (s.type === 'reach') return { zone: s.zone };
    if (s.zone) return { zone: s.zone };
    return null;
  }

  /** 點任務欄：同區就自動走過去；在別區就直接前往該區（密室、殿內則先到所屬大區） */
  go() {
    const g = this.g, t = this.target ?? this.locate();
    if (g.mode !== 'play' || g.busy || !t) return false;
    if (t.pos) { g.player.startAuto(() => (this.target ?? this.locate())?.pos ?? null); g.ui.toastQuick('自動前往目標……（動一下搖桿可取消）'); return true; }
    if (t.wait && t.zone === g.zone.id) return false;
    if (t.zone && t.zone !== g.zone.id) {
      const z = (PARENT_ZONE[t.zone] && PARENT_ZONE[t.zone] !== g.zone.id) ? PARENT_ZONE[t.zone] : t.zone;
      if (PARENT_ZONE[z]) return false;   // 目標在殿內而你已在大區：照提示走進去
      g.ui.toast(`前往【${zoneName(z)}】`, 1600); g.travel(z, 'default', 'map'); return true;
    }
    return false;
  }

  update(dt) {
    const g = this.g; this.t += dt;
    if (g.mode !== 'play') { this.marker.visible = false; return; }
    if ((this._acc = (this._acc ?? 0) + dt) > 0.25) {
      this._acc = 0;
      const t = this.locate(); this.target = t;
      let hint = '';
      if (t?.pos) hint = `相距 ${Math.round(t.pos.distanceTo(g.player.pos))} 步`;
      else if (t?.wait) hint = `${t.wait}時才有動靜（打坐可快進）${t.zone !== g.zone.id ? '·在【' + zoneName(t.zone) + '】' : ''}`;
      else if (t?.away) hint = '此人此刻不在宮中，換個時辰再來';
      else if (t?.zone && t.zone !== g.zone.id) {
        const z = t.zone, parent = PARENT_ZONE[z];
        hint = `目標在【${parent ? zoneName(parent) + '·' : ''}${zoneName(z)}】`;
      }
      this.mapZone = t?.zone ? (PARENT_ZONE[t.zone] ?? t.zone) : null;
      if (hint !== this.hint) { this.hint = hint; g.ui.setGuideHint?.(hint); }
    }
    const t = this.target;
    this.marker.visible = !!t?.pos;
    if (t?.pos) {
      const d = t.pos.distanceTo(g.camera.position), s = THREE.MathUtils.clamp(d * 0.07, 1.0, 3.2);
      this.marker.position.set(t.pos.x, t.pos.y + t.up + s * 0.3 + Math.sin(this.t * 3) * 0.12, t.pos.z);
      this.marker.scale.setScalar(s);
    }
  }
}
