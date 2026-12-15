// 大區 02：太和殿、中和殿、保和殿（三大殿中軸線）
import * as THREE from 'three';
import { hall, wall, ramp, railing, lanternPost, vat, borrowedScenery } from '../palace.js';
import { clockText, fmtTime } from '../time.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export default {
  id: '02_Zone_ThreeHalls',
  name: '太和殿廣場 · 三大殿',
  kind: 'exterior',
  build(b, game) {
    const portals = [], interacts = [], hazards = [], anchors = {}, spawns = {};

    b.box([0, -1.5, 0], [172, 3, 250], 'paving');

    // ── 太和門（南，背面朝北） ──
    const thm = hall(b, { x: 0, z: 100, rot: 180, w: 40, d: 16, terrace: [{ h: 1.6, pad: 3 }], bodyH: 7.5, roofH: 6, double: true, plaque: '太和門', stairW: 8 });
    portals.push({ box: thm.doorTrigger, type: 'door', label: '穿過太和門（往午門）', target: '01_Zone_Wumen', spawn: 'taihemen_south' });
    portals.push({ box: thm.roofZone, type: 'roof', label: '御風眺望 → 午門廣場', target: '01_Zone_Wumen', spawn: 'roof_taihemen' });
    wall(b, 23, 102, 86, 102, { h: 8 }); wall(b, -23, 102, -86, 102, { h: 8 });

    // ── 東西廡房與體仁閣、弘義閣 ──
    for (const s of [1, -1]) {
      const rot = s > 0 ? -90 : 90;
      hall(b, { x: 77 * s, z: 70, rot, w: 50, d: 7, terrace: [{ h: 0.4, pad: 0.8 }], bodyH: 4.2, roofH: 3, stairs: false, overhang: 1.5 });
      hall(b, { x: 77 * s, z: -5, rot, w: 50, d: 7, terrace: [{ h: 0.4, pad: 0.8 }], bodyH: 4.2, roofH: 3, stairs: false, overhang: 1.5 });
      hall(b, { x: 76 * s, z: 32.5, rot, w: 22, d: 12, terrace: [{ h: 1, pad: 1.5 }], bodyH: 7, roofH: 4.5, double: true, plaque: s > 0 ? '體仁閣' : '弘義閣', stairW: 5 });
    }

    // ── 三台（三層漢白玉須彌座）＋御路 ──
    const tiers = [[84, 100], [76, 94], [68, 88]];
    tiers.forEach(([w, d], i) => b.box([0, 1 + i * 2, -62], [w, 2, d], 'marble'));
    ramp(b, [0, 0, -3.5], [0, 6, -18], 10);
    // 台邊欄杆（裝飾）
    tiers.forEach(([w, d], i) => {
      const y = 2 + i * 2, zf = -62 + d / 2, zb = -62 - d / 2;
      railing(b, -w / 2 + 0.3, zf - 0.3, -5.5, zf - 0.3, y, { collide: false });
      railing(b, 5.5, zf - 0.3, w / 2 - 0.3, zf - 0.3, y, { collide: false });
      railing(b, -w / 2 + 0.3, zf - 0.3, -w / 2 + 0.3, zb + 0.3, y, { collide: false });
      railing(b, w / 2 - 0.3, zf - 0.3, w / 2 - 0.3, zb + 0.3, y, { collide: false });
    });

    const taihe = hall(b, { x: 0, y: 6, z: -38, w: 56, d: 26, terrace: [{ h: 1.2, pad: 2 }], bodyH: 10, roofH: 8, double: true, plaque: '太和殿', stairW: 8 });
    portals.push({ box: taihe.doorTrigger, type: 'door', label: '推門進入太和殿', target: 'Room_TaiheHall', spawn: 'default' });
    hall(b, { x: 0, y: 6, z: -68, w: 18, d: 18, terrace: [{ h: 0.8, pad: 1.5 }], bodyH: 6, roofH: 6, roofType: 'pyramid', plaque: '中和殿', stairW: 4 });
    hall(b, { x: 0, y: 6, z: -94, w: 44, d: 20, terrace: [{ h: 1, pad: 1.5 }], bodyH: 8, roofH: 6.5, double: true, plaque: '保和殿', stairW: 6 });

    // ── 丹陛陳設：日晷、嘉量、銅龜、銅鶴、吉祥缸 ──
    // 日晷（東）
    b.box([20, 6.5, -20.6], [1.6, 1, 1.6], 'marble');
    b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 20), 'marble', [20, 7.35, -20.6], [40, 0, 0], true);
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), 'bronze', [20, 7.35, -20.6], [40, 0, 0]);
    interacts.push({ id: 'sundial', box: b.zone([20, 7, -20.6], [4, 3, 4]), label: '查看日晷', run: (game) => {
      game.quests.emit('interact', 'sundial');
      const m = game.clock.minute;
      game.ui.dialog('日晷', game.clock.minute >= 360 && game.clock.minute < 1080
        ? `晷影指向 ${fmtTime(m)}（約 ${clockText(m)}）。漢白玉晷面南高北低，與天赤道平行。`
        : `夜色沉沉，晷面上沒有影子。按更漏推算，此刻是 ${fmtTime(m)}。`);
    } });
    // 嘉量（西）
    b.box([-20, 6.5, -20.6], [1.6, 1, 1.6], 'marble');
    b.box([-20, 7.5, -20.6], [1.1, 1, 1.1], 'bronze');
    interacts.push({ box: b.zone([-20, 7, -20.6], [4, 3, 4]), label: '查看嘉量', run: (game) =>
      game.ui.dialog('嘉量', '乾隆九年仿古制鑄造的銅嘉量，集斛、斗、升、合、龠五量於一器，象徵度量衡統一、天下太平。') });
    for (const s of [-1, 1]) {
      b.box([12 * s, 6.4, -21], [1.2, 0.8, 1.6], 'bronze');                       // 銅龜
      b.add(new THREE.SphereGeometry(0.35, 8, 6), 'bronze', [12 * s, 6.9, -20.1]);
      b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 6), 'bronze', [15.5 * s, 6.8, -21]); // 銅鶴
      b.add(new THREE.SphereGeometry(0.4, 8, 6), 'bronze', [15.5 * s, 7.7, -21]);
      for (const zz of [-28, -42, -52]) vat(b, 31 * s, 6, zz);
    }

    // ── 品級山（文武百官列班的位置） ──
    for (const s of [-1, 1]) for (let zz = 12; zz <= 72; zz += 6)
      b.add(new THREE.ConeGeometry(0.32, 0.55, 4), 'marble', [7 * s, 0.27, zz]);

    for (const zz of [20, 50, 80]) { lanternPost(b, -12, 0, zz); lanternPost(b, 12, 0, zz); }

    // ── 北牆、空氣牆、借景 ──
    wall(b, -86, -116, 54, -116, { h: 9 }); wall(b, 66, -116, 86, -116, { h: 9 });
    hall(b, { x: 60, z: -116, rot: 180, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '後左門', darkDoor: true, doorW: 4 });
    portals.push({ box: b.zone([60, 1.5, -112.5], [6, 3, 3]), type: 'door', label: '出後左門（往乾清門廣場）', target: '04_Zone_Qianqingmen', spawn: 'south' });
    spawns.from_north = { pos: V(60, 0, -109), yaw: 0 };
    // 太和殿廣場三座石燈（掌燈差事）
    [['lamp_a', 12, 20], ['lamp_b', -12, 50], ['lamp_c', 12, 80]].forEach(([id, x, z]) => interacts.push({ id, box: b.zone([x, 1.5, z], [3.4, 3, 3.4]),
      label: () => game.state.hasFlag(id) ? '石燈（已點亮）' : '點亮石燈',
      run: (g) => {
        if (g.state.hasFlag(id)) { g.ui.toast('這盞燈已經點亮了'); return; }
        const hit = g.quests.emit('interact', id);
        if (!hit) { g.ui.toast('現在不是點燈的時候（向掌燈太監領差事）'); return; }
        g.state.setFlag(id); g.ui.toast('燈火亮起，映紅了漢白玉欄杆');
      } }));
    b.collider([0, 30, -120], [190, 60, 2]); b.collider([0, 30, 106], [190, 60, 2]);
    b.collider([86, 30, 0], [2, 60, 240]); b.collider([-86, 30, 0], [2, 60, 240]);
    b.ghost(() => hall(b, { x: 0, z: -175, w: 50, d: 24, terrace: [{ h: 3, pad: 4 }], bodyH: 9, roofH: 8, double: true, columns: false, stairs: false }));
    borrowedScenery(b, { minR: 130, maxR: 240, count: 36, seed: 23, exclude: (x, z) => Math.abs(x) < 45 && z < -140 });

    // ── 出生點 ──
    spawns.default = { pos: thm.door, yaw: thm.doorYaw };
    spawns.from_taihemen = { pos: thm.door, yaw: thm.doorYaw };
    spawns.roof_taihemen = { pos: thm.roofTop, yaw: Math.PI };
    spawns.taihe_door = { pos: taihe.door, yaw: taihe.doorYaw };

    // ── 人物路網與活動點 ──
    const nav = {
      nodes: { th1: [0, thm.door.z], th0: [0, thm.stairsBottom.z + 0.5], c1: [0, 50], c2: [0, 15], rb: [0, -2], rt: [0, -19.4],
        td: [0, taihe.door.z], ne: [14, -19.4], nw: [-14, -19.4], ce: [40, 32], cw: [-40, 32], ge: [66, 32.5], gw: [-66, 32.5] },
      edges: [['th1', 'th0'], ['th0', 'c1'], ['c1', 'c2'], ['c2', 'rb'], ['rb', 'rt'], ['rt', 'td'], ['rt', 'ne'], ['rt', 'nw'],
        ['c1', 'ce'], ['c1', 'cw'], ['c2', 'ce'], ['c2', 'cw'], ['ce', 'ge'], ['cw', 'gw']],
    };
    const A = (id, x, y, z, yaw, node, entrance = false) => { anchors[id] = { pos: V(x, y, z), yaw, node, entrance }; };
    A('thm_door', 0, thm.terraceTop, thm.door.z, Math.PI, 'th1', true);
    A('gal_e', 66, 0, 32.5, -Math.PI / 2, 'ge', true);
    A('gal_w', -66, 0, 32.5, Math.PI / 2, 'gw', true);
    A('taihe_door', 0, taihe.terraceTop, taihe.door.z, 0, 'td', true);
    A('rank_e0', 7, 0, 9, Math.PI, 'c2');
    for (let i = 1; i <= 3; i++) { A('rank_e' + i, 7, 0, 9 + i * 6, Math.PI, 'c2'); A('rank_w' + i, -7, 0, 9 + i * 6, Math.PI, 'c2'); }
    A('sundial', 20, 6, -19.2, Math.PI, 'ne');
    A('sketch', -30, 0, 8, Math.PI * 0.92, 'cw');
    A('pat_a', 30, 0, 62, 0, 'c1'); A('pat_b', -30, 0, 62, 0, 'c1'); A('pat_c', -30, 0, 6, 0, 'c2'); A('pat_d', 30, 0, 6, 0, 'c2');
    A('sweep_a', 16, 0, 40, 0, 'c1'); A('sweep_b', -14, 0, 26, 0, 'c2');
    A('post_th_l', -5, taihe.terraceTop, taihe.door.z + 0.5, 0, 'td'); A('post_th_r', 5, taihe.terraceTop, taihe.door.z + 0.5, 0, 'td');

    return { spawns, portals, interacts, hazards, anchors, nav };
  },
};
