// 大區 01：午門與金水橋廣場（-Z = 北）
import * as THREE from 'three';
import { hall, wall, ramp, railing, lanternPost, vat, lion, flag, borrowedScenery } from '../palace.js';
import { waterMesh } from '../materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export default {
  id: '01_Zone_Wumen',
  name: '午門與金水橋廣場',
  kind: 'exterior',
  build(b) {
    const portals = [], interacts = [], hazards = [], anchors = {}, spawns = {};

    // ── 地面與金水河 ──
    b.box([0, -1.5, 53], [160, 3, 94], 'paving');
    b.box([0, -1.5, -53], [160, 3, 94], 'paving');
    b.box([0, -2.3, 0], [160, 1.4, 12], 'marble');
    b.place(waterMesh(160, 12), [0, -0.7, 0]);
    hazards.push({ box: b.zone([0, -1.0, 0], [160, 1.3, 11.6]), kind: 'water' });

    // ── 內金水橋（五座）＋河岸欄杆 ──
    const bridges = [[0, 6.5], [-9, 4.5], [9, 4.5], [-17, 4], [17, 4]];
    for (const [x, w] of bridges) {
      b.box([x, 0.05, 0], [w, 0.5, 14], 'marble');
      railing(b, x - w / 2 + 0.12, -6.8, x - w / 2 + 0.12, 6.8, 0.3);
      railing(b, x + w / 2 - 0.12, -6.8, x + w / 2 - 0.12, 6.8, 0.3);
    }
    const gaps = bridges.map(([x, w]) => [x - w / 2, x + w / 2]).sort((a, c) => a[0] - c[0]);
    let cur = -80;
    for (const [a, c] of [...gaps, [80, 80]]) {
      for (const zz of [-6.15, 6.15]) railing(b, cur, zz, a, zz, 0);
      cur = c;
    }

    // ── 午門墩台（U 形）＋中門洞 ──
    b.box([-24, 6, 40], [42, 12, 22], 'red');
    b.box([24, 6, 40], [42, 12, 22], 'red');
    b.box([0, 9.5, 40], [6, 5, 22], 'red');
    for (const sx of [-14, 14]) for (const zz of [28.95, 51.05]) b.box([sx, 3, zz], [4, 6, 0.1], 'dark', { collide: false });
    b.box([-38, 6, 73], [14, 12, 44], 'red');
    b.box([38, 6, 73], [14, 12, 44], 'red');
    b.box([0, 12.1, 40], [90, 0.2, 22], 'paving');
    b.box([-38, 12.1, 73], [14, 0.2, 44], 'paving');
    b.box([38, 12.1, 73], [14, 0.2, 44], 'paving');
    // 雉堞（矮牆），北面留出馬道出口
    const parapet = (x1, z1, x2, z2) => { const len = Math.hypot(x2 - x1, z2 - z1); b.box([(x1 + x2) / 2, 12.8, (z1 + z2) / 2], [Math.abs(x2 - x1) || 0.6, 1.2, Math.abs(z2 - z1) || 0.6], 'red'); return len; };
    parapet(-45, 29.3, -25, 29.3); parapet(-17, 29.3, 17, 29.3); parapet(25, 29.3, 45, 29.3);
    parapet(-44.7, 29, -44.7, 95); parapet(44.7, 29, 44.7, 95);
    parapet(-45, 94.7, -31, 94.7); parapet(31, 94.7, 45, 94.7);
    parapet(-31.3, 51, -31.3, 95); parapet(31.3, 51, 31.3, 95);
    parapet(-31, 50.7, 31, 50.7);
    // 城樓與雁翅樓、闕亭
    hall(b, { x: 0, y: 12.2, z: 40, w: 44, d: 15, terrace: [{ h: 0.4, pad: 1.5 }], bodyH: 7, roofH: 5.5, double: true, plaque: '午門', stairW: 6 });
    hall(b, { x: -38, y: 12.2, z: 69, rot: 90, w: 28, d: 7, terrace: [], bodyH: 4.2, roofH: 3.2, columns: false, stairs: false, overhang: 1.6 });
    hall(b, { x: 38, y: 12.2, z: 69, rot: -90, w: 28, d: 7, terrace: [], bodyH: 4.2, roofH: 3.2, columns: false, stairs: false, overhang: 1.6 });
    for (const [px, pz] of [[-38, 46], [38, 46], [-38, 89], [38, 89]])
      hall(b, { x: px, y: 12.2, z: pz, w: 8, d: 8, terrace: [], bodyH: 4.5, roofH: 4, roofType: 'pyramid', columns: false, stairs: false, overhang: 1.5 });
    // 馬道（上城坡道）＋平台
    ramp(b, [-44, 0, 27], [-24, 12.2, 27], 4);
    b.box([-21, 6.1, 27], [6, 12.2, 4], 'red');
    ramp(b, [44, 0, 27], [24, 12.2, 27], 4);
    b.box([21, 6.1, 27], [6, 12.2, 4], 'red');

    // ── 太和門（北） ──
    const thm = hall(b, { x: 0, z: -82, w: 40, d: 16, terrace: [{ h: 1.6, pad: 3 }], bodyH: 7.5, roofH: 6, double: true, plaque: '太和門', stairW: 8 });
    portals.push({ box: thm.doorTrigger, type: 'door', label: '穿過太和門', target: '02_Zone_ThreeHalls', spawn: 'from_taihemen' });
    portals.push({ box: thm.roofZone, type: 'roof', label: '御風眺望 → 太和殿廣場', target: '02_Zone_ThreeHalls', spawn: 'roof_taihemen' });
    lion(b, -12, 0, -66, 0); lion(b, 12, 0, -66, 0);
    vat(b, -18, 0, -63); vat(b, 18, 0, -63);

    // ── 協和門（東）／熙和門（西）側門 ──
    hall(b, { x: 79, z: -40, rot: -90, w: 14, d: 8, terrace: [{ h: 0.4, pad: 1 }], bodyH: 6, roofH: 4, columns: false, stairs: false, plaque: '協和門', darkDoor: true });
    hall(b, { x: -79, z: -40, rot: 90, w: 14, d: 8, terrace: [{ h: 0.4, pad: 1 }], bodyH: 6, roofH: 4, columns: false, stairs: false, plaque: '熙和門', darkDoor: true });

    portals.push({ box: b.zone([75.5, 1.5, -40], [3, 3, 6]), type: 'door', label: '穿過協和門（往文華殿）', target: '03_Zone_WenhuaWuying', spawn: 'from_wumen' });
    portals.push({ box: b.zone([-75.5, 1.5, -40], [3, 3, 6]), type: 'door', label: '穿過熙和門（往內務府·御膳房）', target: '09_Zone_Neiwufu', spawn: 'from_wumen' });

    // ── 朝房（東西兩側） ──
    hall(b, { x: 58, z: -35, rot: -90, w: 40, d: 8, terrace: [{ h: 0.4, pad: 1 }], bodyH: 4.5, roofH: 3, stairs: false, overhang: 1.6 });
    hall(b, { x: -58, z: -35, rot: 90, w: 40, d: 8, terrace: [{ h: 0.4, pad: 1 }], bodyH: 4.5, roofH: 3, stairs: false, overhang: 1.6 });

    // ── 午門演武台 ──
    b.box([-32, 0.25, 17], [14, 0.5, 10], 'wood');
    b.box([-32, 1.2, 21.7], [8, 1.4, 0.35], 'wood');
    for (const fx of [-38.5, -25.5]) for (const fz of [12.5, 21.5]) flag(b, fx, 0.5, fz, 5.5);

    // ── 枯井（密道入口） ──
    b.add(new THREE.CylinderGeometry(1.15, 1.25, 0.9, 14), 'marble', [40, 0.45, 18], undefined, true);
    b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 14), 'dark', [40, 0.92, 18]);
    b.box([38.6, 1.4, 18], [0.2, 2.8, 0.2], 'wood'); b.box([41.4, 1.4, 18], [0.2, 2.8, 0.2], 'wood');
    b.box([40, 2.75, 18], [3.2, 0.18, 0.18], 'wood', { collide: false });
    portals.push({ box: b.zone([40, 1, 18], [4, 2.4, 4]), type: 'passage', label: '下井（密道）', target: 'Room_TaiheHall', spawn: 'throne_back',
      passage: 'taihe_well', lockedText: '井壁上有鐵環，下方卻被亂石堵死了……也許另一端有機關？' });

    // ── 燈柱 ──
    for (const zz of [20, -20, -35, -50]) { lanternPost(b, -6, 0, zz); lanternPost(b, 6, 0, zz); }
    for (const zz of [62, 82]) { lanternPost(b, -10, 0, zz); lanternPost(b, 10, 0, zz); }

    // ── 圍牆與空氣牆 ──
    wall(b, 45, 30, 79, 30, { h: 9 }); wall(b, -45, 30, -79, 30, { h: 9 });
    wall(b, 79, 30, 79, -33.5, { h: 9 }); wall(b, 79, -46.5, 79, -84, { h: 9 });
    wall(b, -79, 30, -79, -33.5, { h: 9 }); wall(b, -79, -46.5, -79, -84, { h: 9 });
    wall(b, 23, -84, 79, -84, { h: 8 }); wall(b, -23, -84, -79, -84, { h: 8 });
    wall(b, -45, 99, 45, 99, { h: 9 });
    b.collider([0, 30, -104], [180, 60, 2]); b.collider([0, 30, 104], [180, 60, 2]);
    b.collider([83, 30, 0], [2, 60, 210]); b.collider([-83, 30, 0], [2, 60, 210]);

    // ── 借景：北方三大殿剪影、兩側屋脊海 ──
    b.ghost(() => {
      hall(b, { x: 0, z: -190, w: 60, d: 30, terrace: [{ h: 3, pad: 8 }, { h: 3, pad: 5 }], bodyH: 11, roofH: 9, double: true, columns: false, stairs: false });
      hall(b, { x: 0, z: 140, w: 30, d: 14, terrace: [{ h: 9, pad: 2 }], bodyH: 6, roofH: 5, double: true, columns: false, stairs: false });
    });
    borrowedScenery(b, { minR: 125, maxR: 230, count: 34, seed: 11, exclude: (x, z) => Math.abs(x) < 50 && z < -120 });

    // ── 出生點 ──
    spawns.default = { pos: V(0, 0, 86), yaw: Math.PI };
    spawns.taihemen_south = { pos: thm.door, yaw: thm.doorYaw };
    spawns.roof_taihemen = { pos: thm.roofTop, yaw: Math.PI };
    spawns.well = { pos: V(36.8, 0, 18), yaw: -Math.PI / 2 };
    spawns.from_wenhua = { pos: V(71, 0, -40), yaw: -Math.PI / 2 };
    spawns.from_neiwufu = { pos: V(-71, 0, -40), yaw: Math.PI / 2 };

    // ── 人物路網（x,z）與活動點 ──
    const nav = {
      nodes: { u: [0, 76], tn: [0, 24], s0: [0, 13], bs: [0, 8.5], bn: [0, -8.5], pc: [0, -30], th0: [0, thm.stairsBottom.z - 0.5],
        th1: [0, thm.door.z], pe: [48, -35], pw: [-48, -35], ge: [72, -40], gw: [-72, -40], sw: [-22, 13], se: [30, 14] },
      edges: [['u', 'tn'], ['tn', 's0'], ['s0', 'bs'], ['bs', 'bn'], ['bn', 'pc'], ['pc', 'th0'], ['th0', 'th1'], ['pc', 'pe'], ['pc', 'pw'],
        ['pe', 'ge'], ['pw', 'gw'], ['s0', 'sw'], ['s0', 'se']],
    };
    const A = (id, x, y, z, yaw, node, entrance = false) => { anchors[id] = { pos: V(x, y, z), yaw, node, entrance }; };
    A('gate_s', 0, 0, 78, Math.PI, 'u', true);
    A('gate_e', 72, 0, -40, -Math.PI / 2, 'ge', true);
    A('gate_w', -72, 0, -40, Math.PI / 2, 'gw', true);
    A('thm_door', 0, thm.terraceTop, thm.door.z, 0, 'th1', true);
    A('post_tn_l', -4.6, 0, 25.6, Math.PI, 'tn'); A('post_tn_r', 4.6, 0, 25.6, Math.PI, 'tn');
    A('post_thm_l', -4.5, thm.terraceTop, thm.door.z + 0.6, 0, 'th1'); A('post_thm_r', 4.5, thm.terraceTop, thm.door.z + 0.6, 0, 'th1');
    A('chaofang_e', 48, 0, -35, -Math.PI / 2, 'pe');
    for (let i = 1; i <= 6; i++) A('chaofang_w' + i, -49 + (i % 2) * 2, 0, -27 - i * 3, Math.PI / 2, 'pw');
    A('drill_lead', -32, 0.5, 13.2, 0, 'sw');
    [[-36, 19], [-33.3, 19], [-30.7, 19], [-28, 19]].forEach(([x, z], i) => A('drill_' + (i + 1), x, 0.5, z, Math.PI, 'sw'));
    A('sweep_1', 12, 0, -18, 0, 'pc'); A('sweep_2', -10, 0, -28, 0, 'pc'); A('sweep_3', 8, 0, -46, 0, 'pc');
    A('pat_a', 30, 0, -20, 0, 'pc'); A('pat_b', -30, 0, -20, 0, 'pc'); A('pat_c', -30, 0, -56, 0, 'pc'); A('pat_d', 30, 0, -56, 0, 'pc');
    A('lamp_1', 6, 0, -21, 0, 'pc'); A('lamp_2', -6, 0, -36, 0, 'pc'); A('lamp_3', 6, 0, -51, 0, 'pc');

    return { spawns, portals, interacts, hazards, anchors, nav };
  },
};
