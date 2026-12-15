// 大區 10：太醫院（藥房、百子櫃、藥圃、煎藥爐）
import { compound, hall, wall, lanternPost, tree, flowerBed, borrowedScenery } from '../palace.js';
import { desk, shelf, incenseBurner } from '../rooms.js';
import { kit } from './kit.js';

export default {
  id: '10_Zone_Taiyiyuan',
  name: '太醫院',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(100, 100, 'pavingBrick');
    K.bounds(90, 90);
    const c = compound(b, { z: -4, w: 70, d: 64, gate: { name: '太醫院' }, ground: 'paving', roofMat: 'roofGreen',
      main: { w: 26, d: 11, terrace: [{ h: 0.8, pad: 1.2 }], bodyH: 5.5, roofH: 4.2, plaque: '御藥房', stairW: 5, roofMat: 'roofGreen' }, side: { w: 16, d: 6, z: 2 } });
    // 藥圃
    for (const [x, z] of [[-20, 4], [-20, 14], [20, 4], [20, 14]]) flowerBed(b, x, z, 8, 4);
    // 前廊下的百子櫃、煎藥爐、案
    for (const x of [-8, 0, 8]) shelf(b, x, -12, 0, 6, 2.8);
    desk(b, -4, -8, 0, 2.6); desk(b, 4, -8, 0, 2.6);
    incenseBurner(b, -12, 6); incenseBurner(b, 12, 6);
    K.interact('herb_cabinet', b.zone([0, 1.4, -11], [20, 2.8, 2.6]), '百子櫃', (g) => g.ui.dialog('太醫院', '一整面牆的小抽屜，上頭貼著「當歸」「川芎」「人參」……空氣裡全是苦味。', 'ginseng'));
    wall(b, -45, 45, -6, 45, { h: 7 }); wall(b, 6, 45, 45, 45, { h: 7 });
    hall(b, { z: 45, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '東華門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 41.5], [6, 3, 3]), '往東西六宮', '06_Zone_SixPalaces', 'default');
    K.spawn('default', 0, 0, 37, Math.PI);
    for (const s of [-1, 1]) { tree(b, s * 30, 0, 36, 1); lanternPost(b, s * 4, 0, 34); }
    borrowedScenery(b, { minR: 80, maxR: 180, count: 22, seed: 101 });
    K.nodes({ s: [0, 37], g: [0, 26], y: [0, 2], m: [0, -7] });
    K.chain('s', 'g', 'y', 'm');
    K.A('gate_s', 0, 0, 39, Math.PI, 's', true);
    K.A('physician_desk', -4, 0, -6.8, Math.PI, 'm'); K.A('physician2', 4, 0, -6.8, Math.PI, 'm');
    K.A('herb_a', -20, 0, 9, 0, 'y');
    K.A('meet_tya', 14, 0, 14, 0.93, 'y'); K.A('meet_tyb', 15.6, 0, 15.2, -2.21, 'y'); K.A('consult', -4, 0, -4.9, Math.PI, 'm');   // 案件：密談位置 K.A('herb_b', 20, 0, 9, 0, 'y');
    K.pickup('ty_med', 'medicine', 12, 0.5, -6);
    return K.out;
  },
};
