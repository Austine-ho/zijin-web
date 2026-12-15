// 大區 09：內務府（廣儲司銀庫）·御膳房（灶房、蒸籠、水井）
import { compound, hall, wall, lanternPost, tree, vat, borrowedScenery } from '../palace.js';
import { desk, shelf, incenseBurner } from '../rooms.js';
import { cylGeo } from '../builder.js';
import { kit } from './kit.js';

export default {
  id: '09_Zone_Neiwufu',
  name: '內務府 · 御膳房',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(140, 110, 'pavingBrick');
    K.bounds(130, 100);
    wall(b, -65, -50, 65, -50, { h: 7, roofMat: 'roofGrey' }); wall(b, -65, 50, -6, 50, { h: 7, roofMat: 'roofGrey' }); wall(b, 6, 50, 65, 50, { h: 7, roofMat: 'roofGrey' });
    wall(b, -65, -50, -65, 50, { h: 7, roofMat: 'roofGrey' }); wall(b, 65, -50, 65, 50, { h: 7, roofMat: 'roofGrey' });
    hall(b, { z: 50, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '熙和門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 46.5], [6, 3, 3]), '往午門廣場', '01_Zone_Wumen', 'from_neiwufu');
    K.spawn('default', 0, 0, 42, Math.PI); K.spawn('from_wumen', 0, 0, 42, Math.PI);

    // 內務府（西）
    const nw = compound(b, { x: -32, z: -10, w: 50, d: 60, gate: { name: '內務府' }, roofMat: 'roofGrey', ground: 'paving',
      main: { w: 24, d: 10, terrace: [{ h: 0.6, pad: 1 }], bodyH: 5, roofH: 3.8, plaque: '廣儲司', stairW: 4, roofMat: 'roofGrey', ridgeBeasts: false }, side: { w: 14, d: 6, z: 4 } });
    for (const x of [-42, -22]) shelf(b, x, -2, Math.PI / 2, 4, 2.6);
    for (let i = 0; i < 6; i++) b.box([-38 + (i % 3) * 3, 0.4 + Math.floor(i / 3) * 0.8, 6], [2.4, 0.8, 1.4], 'wood');   // 銀箱
    desk(b, -32, 10, 0, 2.6);
    K.interact('ledger', b.zone([-32, 1, 10], [3.4, 2.4, 2.4]), '翻看廣儲司帳冊', (g) => g.ui.dialog('廣儲司帳冊', '「乾隆五十一年，廣儲司銀庫實存……」數字被人用硃筆改過兩次，墨色深淺不一。', 'silver'));

    // 御膳房（東）：灶台、蒸籠、水井、柴堆
    const yc = compound(b, { x: 32, z: -10, w: 50, d: 60, gate: { name: '御膳房' }, roofMat: 'roofGrey', ground: 'paving',
      main: { w: 26, d: 10, terrace: [{ h: 0.4, pad: 0.8 }], bodyH: 5, roofH: 3.6, plaque: '御茶膳房', stairW: 5, roofMat: 'roofGrey', ridgeBeasts: false }, side: { w: 14, d: 6, z: 4 } });
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 6;
      b.box([x, 0.5, 4], [3.6, 1, 2], 'brick');
      b.add(cylGeo(0.9, 0.9, 0.5, 14), 'wood', [x, 1.25, 4]); b.add(cylGeo(0.9, 0.9, 0.5, 14), 'wood', [x, 1.75, 4]);
    }
    b.add(cylGeo(1.1, 1.1, 0.9, 14, true), 'brick', [44, 0.45, 12], undefined, true);   // 水井
    b.box([44, 2, 12], [2.6, 0.2, 0.2], 'wood', { collide: false });
    for (let i = 0; i < 5; i++) b.add(cylGeo(0.18, 0.18, 2.4, 6), 'bark', [20 + (i % 3) * 0.4, 0.2 + Math.floor(i / 3) * 0.36, 14], [0, 0, 90]);
    incenseBurner(b, 32, 18);
    K.interact('kitchen', b.zone([28, 1.2, 4], [16, 2.4, 3]), '灶台', (g) => g.ui.dialog('御膳房', '灶上蒸著豌豆黃、芸豆卷，旁邊一鍋燕窩燉得正好。御膳房一日要備兩膳，每膳上百道菜。'));
    for (const s of [-1, 1]) { tree(b, s * 56, 0, 30, 0.9); vat(b, s * 10, 0, 30); }
    for (const z of [36, 20]) { lanternPost(b, -4, 0, z); lanternPost(b, 4, 0, z); }
    borrowedScenery(b, { minR: 100, maxR: 200, count: 24, seed: 91 });

    K.nodes({ s: [0, 42], c: [0, 26], nwg: [-32, 22], ycg: [32, 22], nwy: [-32, 12], ycy: [32, 12], kit: [30, 7] });
    K.edges(['s', 'c'], ['c', 'nwg'], ['c', 'ycg'], ['nwg', 'nwy'], ['ycg', 'ycy'], ['ycy', 'kit']);
    K.A('gate_s', 0, 0, 44, Math.PI, 's', true);
    K.A('cook_stove', 28, 0, 6.6, Math.PI, 'kit'); K.A('cook2', 36, 0, 6.6, Math.PI, 'kit');
    K.A('ledger', -32, 0, 11.6, Math.PI, 'nwy'); K.A('ledger2', -29, 0, 12, Math.PI, 'nwy');
    K.A('pat_a', -12, 0, 30, 0, 'c'); K.A('pat_b', 12, 0, 30, 0, 'c');
    K.pickup('nw_silver', 'silver', -38, 1.4, 6, 15);
    return K.out;
  },
};
