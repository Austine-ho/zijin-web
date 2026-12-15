// 大區 11：神武門（北門城樓）·欽天監觀象台（渾天儀、簡儀）
import { hall, wall, ramp, railing, lanternPost, tree, flag, borrowedScenery } from '../palace.js';
import { cylGeo } from '../builder.js';
import * as THREE from 'three';
import { kit } from './kit.js';

export default {
  id: '11_Zone_Shenwumen',
  name: '神武門 · 欽天監',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(160, 110, 'paving');
    K.bounds(150, 100);
    // 南：順貞門（回御花園）
    wall(b, -75, 46, -6, 46, { h: 7 }); wall(b, 6, 46, 75, 46, { h: 7 });
    hall(b, { z: 46, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '順貞門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 42.5], [6, 3, 3]), '往御花園', '08_Zone_ImperialGarden', 'from_north');
    K.spawn('default', 0, 0, 38, Math.PI); K.spawn('from_garden', 0, 0, 38, Math.PI);
    // 神武門城台＋城樓（重簷）
    b.box([0, 6, -30], [90, 12, 16], 'red');
    b.box([0, 1, -30], [90.4, 2, 16.4], 'brick', { collide: false });
    for (const s of [-1, 1]) b.box([s * 6, 2.8, -21.9], [3.4, 5.6, 0.2], 'dark', { collide: false });
    b.box([0, 2.8, -21.9], [3.4, 5.6, 0.2], 'dark', { collide: false });
    const sw = hall(b, { y: 12, z: -30, w: 40, d: 12, terrace: [{ h: 0.4, pad: 0.8 }], bodyH: 7, roofH: 5.5, double: true, plaque: '神武門', stairs: false, rails: true });
    ramp(b, [38, 0, -18], [38, 12, -21.6], 4, 'brick'); // 馬道（簡化：側面坡道）
    ramp(b, [-38, 0, -18], [-38, 12, -21.6], 4, 'brick');
    K.spawn('tower', 0, 12.4, -22.5, Math.PI);
    for (const x of [-30, -15, 15, 30]) flag(b, x, 12, -23);

    // 欽天監觀象台（東南）
    b.box([42, 3, 16], [18, 6, 18], 'brick');
    railing(b, 33.2, 7.2, 50.8, 7.2, 6); railing(b, 33.2, 24.8, 50.8, 24.8, 6);
    railing(b, 33.2, 7.2, 33.2, 24.8, 6); railing(b, 50.8, 7.2, 50.8, 21, 6);
    ramp(b, [56, 0, 22.5], [51, 6, 22.5], 2.6, 'brick');
    const ring = (r, tube) => new THREE.TorusGeometry(r, tube, 8, 40);
    b.push(42, 6, 14, 0);
    b.add(cylGeo(0.3, 0.5, 1.6, 10), 'bronze', [0, 0.8, 0]);
    b.add(ring(1.6, 0.07), 'bronze', [0, 2.6, 0], [90, 0, 0]);
    b.add(ring(1.6, 0.07), 'bronze', [0, 2.6, 0], [0, 0, 0]);
    b.add(ring(1.6, 0.07), 'bronze', [0, 2.6, 0], [0, 90, 23]);
    b.add(ring(1.2, 0.05), 'gold', [0, 2.6, 0], [66, 30, 0]);
    b.add(new THREE.SphereGeometry(0.22, 10, 8), 'gold', [0, 2.6, 0]);
    b.pop();
    b.push(42, 6, 20, 0);
    b.box([0, 0.3, 0], [3.4, 0.6, 2.2], 'marble');
    b.add(ring(1.1, 0.06), 'bronze', [0, 1.9, 0], [55, 0, 0]);
    b.add(ring(0.9, 0.05), 'bronze', [0, 1.9, 0], [0, 0, 0]);
    b.pop();
    K.spawn('observatory', 42, 6.2, 22, 0);
    K.interact('armillary', b.zone([42, 7.5, 14], [4, 3, 4]), '觀象台：渾天儀', (g) => g.ui.dialog('欽天監觀象台', '銅鑄的渾天儀，赤道環、黃道環、地平環交錯。欽天監據此推算節氣、日食，再寫成時憲書頒行天下。'));
    hall(b, { x: -42, z: 16, w: 20, d: 8, terrace: [{ h: 0.5, pad: 0.8 }], bodyH: 4.4, roofH: 3, roofMat: 'roofGreen', plaque: '欽天監', stairW: 4 });
    for (const [x, z] of [[-60, 36], [60, 36], [-20, 30], [20, 30]]) tree(b, x, 0, z, 1);
    for (const z of [32, 14]) { lanternPost(b, -4, 0, z); lanternPost(b, 4, 0, z); }
    borrowedScenery(b, { minR: 110, maxR: 220, count: 28, seed: 111, exclude: (x, z) => z < -60 && Math.abs(x) < 80 });

    K.A('bribe', -7.2, 0, -18.6, -2.21, 'gate');   // 案件：神武門塞銀子
    K.nodes({ s: [0, 38], c: [0, 10], gate: [0, -20], obs_b: [58, 22], obs: [44, 21], qt: [-42, 25] });
    K.edges(['s', 'c'], ['c', 'gate'], ['c', 'obs_b'], ['obs_b', 'obs'], ['c', 'qt']);
    K.A('gate_s', 0, 0, 40, Math.PI, 's', true);
    K.A('astro', 44.5, 6, 16, -Math.PI / 2, 'obs'); K.A('astro2', 40, 6, 21, 0, 'obs');
    K.A('qt_front', -42, 0, 24, Math.PI, 'qt');
    K.A('post_l', -9, 0, -20, 0, 'gate'); K.A('post_r', 9, 0, -20, 0, 'gate');
    K.A('pat_a', -40, 0, 0, 0, 'c'); K.A('pat_b', 20, 0, 0, 0, 'c');
    return K.out;
  },
};
