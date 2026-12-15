// 大區 12：冷宮·辛者庫（荒院、枯樹、破瓦、晾衣繩、古井）＋通往密室的地窖
import { compound, hall, wall, tree, lanternPost, borrowedScenery } from '../palace.js';
import { cylGeo } from '../builder.js';
import { kit } from './kit.js';

export default {
  id: '12_Zone_ColdPalace',
  name: '冷宮 · 辛者庫',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(110, 100, 'dirt');
    K.bounds(100, 90);
    wall(b, -50, 45, -6, 45, { h: 7, roofMat: 'roofGrey' }); wall(b, 6, 45, 50, 45, { h: 7, roofMat: 'roofGrey' });
    hall(b, { z: 45, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '北五所', darkDoor: true, doorW: 4, roofMat: 'roofGrey' });
    K.portal(b.zone([0, 1.5, 41.5], [6, 3, 3]), '往東西六宮', '06_Zone_SixPalaces', 'from_garden');
    K.spawn('default', 0, 0, 37, Math.PI);
    // 冷宮院（荒廢：灰瓦、雜草、枯樹）
    const c = compound(b, { x: -18, z: -14, w: 50, d: 44, gate: { name: '冷宮' }, roofMat: 'roofGrey', ground: 'grass',
      main: { w: 18, d: 9, terrace: [{ h: 0.5, pad: 0.8 }], bodyH: 4.6, roofH: 3.4, plaque: '長門', stairW: 3, roofMat: 'roofGrey', ridgeBeasts: false } });
    for (const [x, z] of [[-34, -4], [-4, -26], [-30, -28]]) tree(b, x, 0, z, 0.7);
    // 古井（地窖入口在井旁）
    b.add(cylGeo(1.1, 1.1, 0.9, 14, true), 'brick', [-10, 0.45, -2], undefined, true);
    b.box([-14, 0.05, -2], [2.4, 0.1, 2.4], 'wood', { collide: false });
    K.portal(b.zone([-14, 1, -2], [2.6, 2, 2.6]), '掀開木板下地窖', 'Room_Secret', 'from_cold', 'passage');
    K.spawn('cellar', -14, 0, 1, 0);
    // 辛者庫（東）：浣衣、晾衣繩、木盆
    hall(b, { x: 30, z: -10, w: 22, d: 8, terrace: [{ h: 0.3, pad: 0.5 }], bodyH: 4, roofH: 2.8, roofMat: 'roofGrey', plaque: '辛者庫', stairs: false, ridgeBeasts: false, overhang: 1.2 });
    for (const z of [6, 12]) {
      for (const x of [18, 42]) b.add(cylGeo(0.08, 0.08, 2.6, 6), 'wood', [x, 1.3, z], undefined, true);
      b.box([30, 2.5, z], [24, 0.03, 0.03], 'dark', { collide: false });
      for (let i = 0; i < 6; i++) b.box([20 + i * 4, 1.9, z], [2.2, 1.2, 0.04], i % 2 ? 'cloth' : 'silk', { collide: false });
    }
    for (let i = 0; i < 4; i++) b.add(cylGeo(0.6, 0.45, 0.45, 12), 'wood', [22 + i * 4, 0.22, 0], undefined, true);
    for (const s of [-1, 1]) lanternPost(b, s * 4, 0, 32);
    borrowedScenery(b, { minR: 80, maxR: 180, count: 22, seed: 121 });

    K.nodes({ s: [0, 37], c: [0, 18], cg: [-18, 10], cy: [-18, c.main.door.z + 3], xz: [30, 3] });
    K.edges(['s', 'c'], ['c', 'cg'], ['cg', 'cy'], ['c', 'xz']);
    K.A('gate_s', 0, 0, 39, Math.PI, 's', true);
    K.A('laborer_wash', 26, 0, 1.4, Math.PI, 'xz'); K.A('laborer2', 34, 0, 1.4, Math.PI, 'xz');
    K.A('cold_yard', -18, 0, c.main.door.z + 2, 0, 'cy');
    K.A('meet_cpa', -21, 0, c.main.door.z + 6, 1.06, 'cy'); K.A('meet_cpb', -19.4, 0, c.main.door.z + 6.9, -2.08, 'cy');   // 案件：冷宮密會
    K.A('pat_a', 14, 0, 22, 0, 'c');
    K.pickup('cold_key', 'bronze_key', -32, 0.5, -30);
    return K.out;
  },
};
