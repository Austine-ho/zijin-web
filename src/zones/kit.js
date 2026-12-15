// 場景共用小工具：出生點、活動點、傳送點、機關（會通知任務）、可拾取道具、外圍空氣牆。
import * as THREE from 'three';
import { waterMesh } from '../materials.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function kit(b) {
  const out = { spawns: {}, portals: [], interacts: [], hazards: [], anchors: {}, nav: { nodes: {}, edges: [] }, pickups: [] };
  return {
    out,
    spawn(id, x, y, z, yaw = Math.PI) { out.spawns[id] = { pos: V(x, y, z), yaw }; },
    /** 活動點：node = 路網節點；entrance = 人物從這裡進出 */
    A(id, x, y, z, yaw, node, entrance = false) { out.anchors[id] = { pos: V(x, y, z), yaw, node, entrance }; },
    nodes(obj) { Object.assign(out.nav.nodes, obj); },
    edges(...list) { out.nav.edges.push(...list); },
    chain(...ids) { for (let i = 1; i < ids.length; i++) out.nav.edges.push([ids[i - 1], ids[i]]); },
    portal(box, label, target, spawn, type = 'door', extra = {}) { out.portals.push({ box, label, target, spawn, type, ...extra }); },
    /** id 會送進任務系統（interact 事件）；run 可選 */
    interact(id, box, label, run, show = null) {
      out.interacts.push({ id, box, label, show, run: (g) => { const hit = g.quests.emit('interact', id); run?.(g, hit); } });
    },
    pickup(id, item, x, y, z, n = 1) { out.pickups.push({ id, item, n, pos: V(x, y, z) }); },
    /** 地面上的水池：漢白玉池沿＋水面（掉進去算落水） */
    pond(x, z, w, d, rim = 0.6) {
      for (const [px, pz, sx, sz] of [[0, -d / 2 - 0.3, w + 1.2, 0.6], [0, d / 2 + 0.3, w + 1.2, 0.6], [-w / 2 - 0.3, 0, 0.6, d], [w / 2 + 0.3, 0, 0.6, d]])
        b.box([x + px, rim / 2, z + pz], [sx, rim, sz], 'marble');
      b.place(waterMesh(w, d), [x, rim - 0.2, z]);
      out.hazards.push({ box: b.zone([x, 0.2, z], [w, 0.6, d]), kind: 'water' });
    },
    ground(w, d, mat = 'paving', x = 0, z = 0) { b.box([x, -1.5, z], [w, 3, d], mat); },
    bounds(w, d, cx = 0, cz = 0) {
      b.collider([cx, 30, cz - d / 2 - 1], [w + 4, 60, 2]); b.collider([cx, 30, cz + d / 2 + 1], [w + 4, 60, 2]);
      b.collider([cx - w / 2 - 1, 30, cz], [2, 60, d + 4]); b.collider([cx + w / 2 + 1, 30, cz], [2, 60, d + 4]);
    },
  };
}
