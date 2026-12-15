// 大區 08：御花園（欽安殿、堆秀山御景亭、萬春亭／千秋亭、浮碧亭、古柏、花石子甬路）
import { hall, wall, pavilion, tree, rockery, flowerBed, lanternPost, ramp, railing, borrowedScenery } from '../palace.js';
import { kit } from './kit.js';

export default {
  id: '08_Zone_ImperialGarden',
  name: '御花園',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(150, 110, 'grass');
    K.bounds(140, 100);
    // 花石子甬路
    b.box([0, 0.03, 10], [6, 0.06, 90], 'pebble', { collide: false });
    for (const z of [30, -24]) b.box([0, 0.031, z], [120, 0.06, 4], 'pebble', { collide: false });
    for (const x of [-35, 35]) b.box([x, 0.032, 3], [4, 0.06, 56], 'pebble', { collide: false });

    // 四面宮牆與門
    wall(b, -70, 50, -6, 50, { h: 7 }); wall(b, 6, 50, 70, 50, { h: 7 });
    wall(b, -70, -50, -6, -50, { h: 7 }); wall(b, 6, -50, 70, -50, { h: 7 });
    wall(b, -70, -50, -70, 50, { h: 7 }); wall(b, 70, -50, 70, 8, { h: 7 }); wall(b, 70, 16, 70, 50, { h: 7 });
    for (const [z, name] of [[50, '坤寧門'], [-50, '順貞門']]) hall(b, { z, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: name, darkDoor: true, doorW: 4, rot: z < 0 ? 180 : 0 });
    hall(b, { x: 70, z: 12, rot: -90, w: 9, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 4.6, roofH: 2.8, columns: false, stairs: false, lattice: false, plaque: '瓊苑東門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 46.5], [6, 3, 3]), '往乾清宮（坤寧門）', '04_Zone_Qianqingmen', 'from_garden');
    K.portal(b.zone([0, 1.5, -46.5], [6, 3, 3]), '往神武門·欽天監', '11_Zone_Shenwumen', 'from_garden');
    K.portal(b.zone([66.5, 1.5, 12], [3, 3, 6]), '往東西六宮', '06_Zone_SixPalaces', 'from_garden');
    K.spawn('default', 0, 0, 42, Math.PI); K.spawn('from_south', 0, 0, 42, Math.PI);
    K.spawn('from_north', 0, 0, -42, 0); K.spawn('from_six', 60, 0, 12, -Math.PI / 2);

    // 欽安殿（中軸，四周欄杆）
    const qa = hall(b, { z: 4, w: 22, d: 13, terrace: [{ h: 1.4, pad: 3 }], bodyH: 6.5, roofH: 5, plaque: '欽安殿', stairW: 5, rails: true });
    // 堆秀山＋御景亭（輕功或石階可上）
    for (let i = 0; i < 4; i++) b.box([0, 1 + i * 2, -38 + i * 0.6], [24 - i * 4.5, 2, 12 - i * 2.2], 'rock');
    rockery(b, -9, 0, -36, 1.2, 3); rockery(b, 9, 0, -36, 1.2, 7);
    // 每層 2 公尺：要用二段躍／飛簷走壁才上得去（輕功試煉）
    pavilion(b, 0, 8, -38.5, { size: 4.2, h: 3 });
    K.spawn('rockery_top', 0, 8.6, -38, Math.PI);
    // 假山石洞：通往冷宮密室的暗道
    b.box([-16, 1.4, -40], [3, 2.8, 0.3], 'dark', { collide: false });
    K.portal(b.zone([-16, 1.4, -38.6], [3.4, 2.8, 2.4]), '鑽進假山石洞', 'Room_Secret', 'from_garden', 'passage',
      { passage: 'garden_tunnel', lockedLabel: '查看假山石洞', lockedTitle: '假山石洞', lockedText: '石洞深處被一扇鏽死的鐵柵擋住，柵上掛著舊鎖。另一頭似乎通往冷宮方向……' });
    K.spawn('cave', -16, 0, -36, Math.PI);

    // 萬春亭、千秋亭、浮碧亭＋池
    pavilion(b, 35, 0, -2, { size: 6, h: 4, roofMat: 'roofGreen' });
    pavilion(b, -35, 0, -2, { size: 6, h: 4, roofMat: 'roofGreen' });
    K.pond(32, 30, 15, 9);
    railing(b, 24, 25, 40, 25, 0); railing(b, 24, 35, 40, 35, 0);
    pavilion(b, 32, 0.2, 30, { size: 4, h: 3.2 });
    ramp(b, [32, 0, 22.5], [32, 0.8, 26.6], 2.4, 'marble');

    // 古柏、花圃、燈
    const trees = [[-20, 20], [20, 20], [-50, 30], [50, 34], [-50, -10], [52, -12], [-22, -18], [22, -18], [-58, -38], [58, -38], [-45, 42], [12, 40], [-12, 40], [-60, 10]];
    trees.forEach(([x, z], i) => tree(b, x, 0, z, 0.9 + (i % 3) * 0.2));
    for (const [x, z] of [[-14, 28], [14, 28], [-48, 18], [48, 18], [-20, -8], [20, -8]]) flowerBed(b, x, z, 5, 3);
    for (const z of [36, 18, -14]) { lanternPost(b, -4.5, 0, z); lanternPost(b, 4.5, 0, z); }
    // 香房（東北角）
    hall(b, { x: 52, z: -36, w: 12, d: 6, terrace: [{ h: 0.4, pad: 0.6 }], bodyH: 3.8, roofH: 2.6, stairs: false, plaque: '香房', overhang: 1.2, ridgeBeasts: false });
    K.interact('incense_box', b.zone([52, 1.5, -31], [5, 3, 3]), '香房：取檀香', (g, hit) => {
      if (hit) { g.state.addItem('incense', 1); g.ui.dialog('香房', '香案上整齊碼著一束束檀香。你取了一束收進袖中。\n\n【獲得 檀香】', 'incense'); }
      else g.ui.dialog('香房', '滿屋子的檀香味，熏得人昏昏欲睡。');
    });

    borrowedScenery(b, { minR: 110, maxR: 220, count: 28, seed: 81 });
    b.ghost(() => hall(b, { z: -120, w: 30, d: 14, terrace: [{ h: 10, pad: 2 }], bodyH: 6, roofH: 5, double: true, columns: false, stairs: false }));

    K.nodes({ s: [0, 42], c: [0, 30], qa: [0, qa.stairsBottom.z], w: [-35, 12], e: [35, 12], n: [0, -24], nw: [-35, -24], ne: [35, -24], pond: [32, 21], hx: [52, -29], gn: [0, -42], ge: [60, 12] });
    K.edges(['s', 'c'], ['c', 'qa'], ['c', 'w'], ['c', 'e'], ['w', 'nw'], ['e', 'ne'], ['nw', 'n'], ['ne', 'n'], ['n', 'gn'], ['e', 'pond'], ['ne', 'hx'], ['e', 'ge']);
    K.A('gate_s', 0, 0, 44, Math.PI, 's', true); K.A('gate_n', 0, 0, -44, 0, 'gn', true); K.A('gate_e', 62, 0, 12, -Math.PI / 2, 'ge', true);
    K.A('poem', 33, 0.6, 0, -Math.PI / 2, 'e');            // 萬春亭內作詩
    K.A('poem_att', 30.5, 0.6, 2.5, -Math.PI / 2, 'e');
    K.A('sketch_g', -30, 0, 14, Math.PI * 0.8, 'w');
    K.A('pond', 32, 0, 21, 0, 'pond');
    K.A('qa_front', 0, 0, qa.stairsBottom.z + 1, 0, 'qa');
    K.A('pat_a', -35, 0, 20, 0, 'w'); K.A('pat_b', 35, 0, -20, 0, 'ne'); K.A('pat_c', -35, 0, -20, 0, 'nw'); K.A('pat_d', 20, 0, 30, 0, 'c');
    K.A('garden_maid', -12, 0, 26, Math.PI / 2, 'c');
    K.pickup('garden_ginseng', 'ginseng', -58, 0.5, -44);
    return K.out;
  },
};
