// 大區 07：慈寧宮（皇太后居所）＋慈寧花園（臨溪亭、咸若館佛堂）
import { compound, hall, wall, pavilion, tree, rockery, flowerBed, lanternPost, railing, ramp, borrowedScenery } from '../palace.js';
import { incenseBurner } from '../rooms.js';
import { kit } from './kit.js';

export default {
  id: '07_Zone_Cining',
  name: '慈寧宮 · 慈寧花園',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(110, 160, 'paving');
    K.bounds(100, 150);
    // 北：慈寧宮院落
    const c = compound(b, { z: -40, w: 80, d: 56, gate: { name: '慈寧門' }, ground: 'pavingBrick',
      main: { w: 32, d: 14, terrace: [{ h: 1.2, pad: 2 }], bodyH: 7, roofH: 5.5, double: true, plaque: '慈寧宮', hexi: true, stairW: 6, rails: true }, side: { w: 18, d: 6, z: 0 } });
    for (const s of [-1, 1]) { tree(b, s * 26, 0, -24, 1); incenseBurner(b, s * 6, -26); }
    // 南：慈寧花園
    b.box([0, 0.02, 40], [90, 0.04, 60], 'grass', { collide: false });
    b.box([0, 0.03, 40], [5, 0.06, 60], 'pebble', { collide: false });
    K.pond(0, 42, 21, 11);
    b.box([0, 0.35, 42], [4, 0.7, 13.4], 'marble');
    railing(b, -1.9, 36, -1.9, 39, 0.7); railing(b, 1.9, 36, 1.9, 39, 0.7); railing(b, -1.9, 45, -1.9, 48, 0.7); railing(b, 1.9, 45, 1.9, 48, 0.7);
    pavilion(b, 0, 0.1, 42, { size: 4.5, h: 3.2 });
    ramp(b, [0, 0, 33], [0, 0.7, 35.4], 4, 'marble'); ramp(b, [0, 0, 51], [0, 0.7, 48.6], 4, 'marble');   // 臨溪亭
    const xr = hall(b, { z: 62, rot: 180, w: 20, d: 10, terrace: [{ h: 0.9, pad: 1.4 }], bodyH: 5.6, roofH: 4.2, wallMat: 'yellowWall', plaque: '咸若館', stairW: 4 });
    for (const [x, z] of [[-30, 24], [30, 24], [-34, 56], [34, 56], [-18, 60], [18, 60]]) tree(b, x, 0, z, 0.9);
    rockery(b, -32, 0, 40, 1.1, 5); rockery(b, 32, 0, 40, 1.1, 9);
    flowerBed(b, -16, 26, 6, 3); flowerBed(b, 16, 26, 6, 3);
    wall(b, -50, 70, 50, 70, { h: 7 }); wall(b, -50, -70, -50, 70, { h: 7 }); wall(b, 50, -70, 50, 4, { h: 7 }); wall(b, 50, 14, 50, 70, { h: 7 });
    hall(b, { x: 50, z: 9, rot: -90, w: 9, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 4.6, roofH: 2.8, columns: false, stairs: false, lattice: false, plaque: '永康左門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([46.5, 1.5, 9], [3, 3, 6]), '往養心殿', '05_Zone_Yangxin', 'default');
    K.spawn('default', 40, 0, 9, -Math.PI / 2);
    for (const z of [10, 26]) { lanternPost(b, -4, 0, z); lanternPost(b, 4, 0, z); }
    K.interact('buddha_hall', xr.doorTrigger, '咸若館佛堂：上香', (g) => {
      if (g.state.itemCount('incense') > 0) g.ui.dialog('咸若館', '佛前的檀香快燒盡了。皇太后最愛這裡的清靜——這束香，該親手呈給她老人家。');
      else g.ui.dialog('咸若館', '佛堂裡供著無量壽佛，香爐裡只剩一點餘燼。');
    });
    borrowedScenery(b, { minR: 110, maxR: 210, count: 24, seed: 71 });

    K.nodes({ e: [40, 9], g: [0, 9], yard: [0, -16], door: [0, c.main.door.z], pond: [0, 30], xr: [0, xr.stairsBottom.z] });
    K.edges(['e', 'g'], ['g', 'yard'], ['yard', 'door'], ['g', 'pond'], ['pond', 'xr']);
    K.A('gate_e', 44, 0, 9, -Math.PI / 2, 'e', true);
    K.A('dowager_seat', 0, c.main.terraceTop, c.main.door.z - 0.4, 0, 'door');
    K.A('dowager_maid1', -2.6, c.main.terraceTop, c.main.door.z + 0.2, 0.3, 'door'); K.A('dowager_maid2', 2.6, c.main.terraceTop, c.main.door.z + 0.2, -0.3, 'door');
    K.A('pond_walk', 0, 0, 31, Math.PI, 'pond');
    K.A('xr_pray', 0, xr.terraceTop, xr.door.z - 1.6, Math.PI, 'xr');
    K.A('pat_a', -20, 0, -16, 0, 'yard'); K.A('pat_b', 20, 0, -16, 0, 'yard');
    return K.out;
  },
};
