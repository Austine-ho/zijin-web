// 室內：太和殿正殿（九龍金漆寶座）＋屏風後暗道
import * as THREE from 'three';
import { ramp, hangingLantern } from '../palace.js';
import { plaqueMesh } from '../materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export default {
  id: 'Room_TaiheHall',
  name: '太和殿 · 正殿',
  kind: 'interior',
  build(b, game) {
    const portals = [], interacts = [], hazards = [], anchors = {}, spawns = {};

    // 地面（金磚）、牆、天花
    b.box([0, -0.25, -1], [52, 0.5, 30], 'goldBrick');
    b.box([0, 7, -15.25], [52, 14, 0.5], 'red');
    b.box([26.25, 7, -1], [0.5, 14, 30], 'red');
    b.box([-26.25, 7, -1], [0.5, 14, 30], 'red');
    b.box([-14.375, 7, 14.25], [23.25, 14, 0.5], 'red');
    b.box([14.375, 7, 14.25], [23.25, 14, 0.5], 'red');
    b.box([0, 11, 14.25], [5.5, 6, 0.5], 'red');
    b.box([0, 14.3, -1], [52.5, 0.6, 30.5], 'ceiling');
    b.box([0, 13.5, -1], [52, 1, 30], 'band', { collide: false });
    b.add(new THREE.CylinderGeometry(3, 4.2, 1.4, 8), 'gold', [0, 13.2, -7]);   // 藻井
    // 門外天光、南牆窗
    b.box([0, 4, 14.7], [5.5, 8, 0.1], 'window', { collide: false });
    for (const x of [-21, -14, -7.5, 7.5, 14, 21]) b.box([x, 6, 13.95], [4.6, 6.5, 0.1], 'window', { collide: false });

    // 柱網：寶座四周六根瀝粉金漆蟠龍柱，其餘朱紅
    const colX = [-21, -14, -6.8, 6.8, 14, 21], colZ = [-11.5, -4, 3.5, 10];
    for (const x of colX) for (const z of colZ) {
      const gold = Math.abs(x) < 7 && z < 0;
      b.add(new THREE.CylinderGeometry(0.62, 0.66, 13.6, 14), gold ? 'gold' : 'column', [x, 6.8, z], undefined, true);
    }

    // 寶座台（三層）＋前階
    b.box([0, 0.3, -9.5], [11, 0.6, 6], 'wood');
    b.box([0, 0.9, -9.8], [9, 0.6, 5.2], 'wood');
    b.box([0, 1.5, -10.1], [7, 0.6, 4.4], 'gold');
    ramp(b, [0, 0, -4.1], [0, 1.8, -7.9], 2.4, 'wood', 0.3);
    // 寶座、屏風、匾額
    b.box([0, 2.25, -10.3], [2.4, 0.9, 1.6], 'gold');
    b.box([0, 3.4, -11.05], [2.6, 2.4, 0.3], 'gold');
    for (const s of [-1, 1]) b.box([s * 1.25, 2.95, -10.3], [0.25, 0.5, 1.4], 'gold', { collide: false });
    b.box([0, 3.9, -12.15], [8, 4.2, 0.35], 'gold');
    b.place(plaqueMesh('建極綏猷', false), [0, 10.2, -14.95]);
    // 寶座前陳設：銅鶴、香爐、甪端
    for (const s of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 6), 'bronze', [s * 4.2, 0.9, -3.6]);
      b.add(new THREE.SphereGeometry(0.42, 8, 6), 'bronze', [s * 4.2, 1.9, -3.6]);
      b.add(new THREE.CylinderGeometry(0.5, 0.4, 0.9, 10), 'bronze', [s * 2.6, 2.25, -8.2]);
    }
    // 宮燈與燈光
    for (const [x, z] of [[-10, -6], [10, -6], [-16, 6], [16, 6], [0, 2]]) hangingLantern(b, x, 8.5, z);
    const warm = (x, y, z, i) => { const l = new THREE.PointLight('#ffb36b', i, 34, 1.6); b.place(l, [x, y, z]); };
    warm(0, 7, -7, 90); warm(-14, 7.5, 4, 60); warm(14, 7.5, 4, 60);

    // 出入口
    portals.push({ box: b.zone([0, 2, 12.8], [5, 4, 2.8]), type: 'door', label: '出殿（太和殿廣場）', target: '02_Zone_ThreeHalls', spawn: 'taihe_door' });

    // 屏風後機關：從這一端打通暗道
    interacts.push({
      box: b.zone([0, 1, -13.7], [7, 2.4, 2.6]),
      label: () => game.state.isUnlocked('taihe_well') ? '鑽入暗道（通往午門枯井）' : '細看屏風後方',
      run: (g) => {
        g.quests.emit('interact', 'taihe_screen');
        if (g.state.isUnlocked('taihe_well')) { g.travel('01_Zone_Wumen', 'well', 'passage'); return; }
        g.state.unlock('taihe_well'); g.state.setFlag('found_taihe_well'); g.saveNow();
        g.ui.dialog('屏風後方', '寶座屏風後的金磚有一塊略微鬆動……撬開後，下方竟是一條狹窄的暗道，陣陣潮氣從午門方向吹來。\n\n【已打通密道：太和殿 ⇄ 午門枯井】');
      },
    });

    spawns.default = { pos: V(0, 0, 7.5), yaw: Math.PI };
    spawns.throne_back = { pos: V(0, 0, -14), yaw: 0 };

    const nav = {
      nodes: { door: [0, 11.5], aisle: [0, 2], front: [0, -3.4], top: [0, -8.6] },
      edges: [['door', 'aisle'], ['aisle', 'front'], ['front', 'top']],
    };
    const A = (id, x, y, z, yaw, node, entrance = false) => { anchors[id] = { pos: V(x, y, z), yaw, node, entrance }; };
    A('door', 0, 0, 12, Math.PI, 'door', true);
    A('throne', 0, 1.8, -10.1, 0, 'top');
    A('attend_l', -2.6, 1.8, -9.2, 0.3, 'top'); A('attend_r', 2.6, 1.8, -9.2, -0.3, 'top');
    A('kneel_front_e', 3, 0, -1.5, Math.PI, 'aisle'); A('kneel_front_w', -3, 0, -1.5, Math.PI, 'aisle');
    [[-6, 2], [-3, 2], [3, 2], [6, 2], [-4.5, 5], [4.5, 5]].forEach(([x, z], i) => A('kneel_' + (i + 1), x, 0, z, Math.PI, 'aisle'));
    A('post_l', -4, 0, 11.2, Math.PI, 'door'); A('post_r', 4, 0, 11.2, Math.PI, 'door');

    return { spawns, portals, interacts, hazards, anchors, nav };
  },
};
