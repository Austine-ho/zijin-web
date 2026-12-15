// 大區 06：東西六宮（西二長街兩側的嬪妃宮院：儲秀宮、翊坤宮、永和宮、景仁宮）
import { compound, wall, hall, lanternPost, tree, vat, flowerBed, borrowedScenery } from '../palace.js';
import { kit } from './kit.js';

export default {
  id: '06_Zone_SixPalaces',
  name: '東西六宮',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(120, 150, 'paving');
    K.bounds(110, 140);
    // 長街兩端的門
    wall(b, -55, 68, -6, 68, { h: 7 }); wall(b, 6, 68, 55, 68, { h: 7 });
    wall(b, -55, -68, -6, -68, { h: 7 }); wall(b, 6, -68, 55, -68, { h: 7 });
    hall(b, { z: 68, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '長康門', darkDoor: true, doorW: 4 });
    hall(b, { z: -68, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '百子門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 64.5], [6, 3, 3]), '往乾清門廣場', '04_Zone_Qianqingmen', 'from_six');
    K.portal(b.zone([0, 1.5, -64.5], [6, 3, 3]), '往御花園', '08_Zone_ImperialGarden', 'from_six');
    K.spawn('default', 0, 0, 60, Math.PI); K.spawn('from_qq', 0, 0, 60, Math.PI); K.spawn('from_garden', 0, 0, -60, 0);
    for (let z = -55; z <= 55; z += 18) { lanternPost(b, -7, 0, z); lanternPost(b, 7, 0, z); }

    const P = [
      { name: '儲秀宮', x: -32, z: 32, rot: 90, room: 'Room_Chuxiu' },
      { name: '翊坤宮', x: -32, z: -32, rot: 90 },
      { name: '永和宮', x: 32, z: 32, rot: -90 },
      { name: '景仁宮', x: 32, z: -32, rot: -90 },
    ];
    const res = {};
    for (const p of P) {
      const c = compound(b, { x: p.x, z: p.z, rot: p.rot, w: 46, d: 42, gate: { name: p.name.slice(0, 2) + '門' }, ground: 'pavingBrick', gateGap: 6,
        main: { w: 22, d: 11, terrace: [{ h: 0.8, pad: 1.4 }], bodyH: 5.5, roofH: 4.2, plaque: p.name, stairW: 4 }, side: { w: 12, d: 6, z: 3 } });
      res[p.name] = c;
      b.push(p.x, 0, p.z, p.rot);
      vat(b, -6, 0, 4); vat(b, 6, 0, 4); flowerBed(b, -12, 10, 4, 3); flowerBed(b, 12, 10, 4, 3); tree(b, -15, 0, -4, 0.8); tree(b, 15, 0, -4, 0.8);
      b.pop();
      if (p.room) {
        K.portal(c.main.doorTrigger, `進入${p.name}`, p.room, 'default');
        K.spawn('chuxiu_door', c.main.door.x, c.main.door.y, c.main.door.z, c.main.doorYaw);
      } else {
        K.interact('door_' + p.name, c.main.doorTrigger, `叩門：${p.name}`, (g) => g.ui.dialog(p.name, '門內傳來宮女的聲音：「主子正歇著，有事明兒再來吧。」'));
      }
    }
    const cx = res['儲秀宮'].main;
    borrowedScenery(b, { minR: 100, maxR: 210, count: 30, seed: 61 });

    K.nodes({ s: [0, 60], m: [0, 0], n: [0, -60], w1: [-9, 32], e1: [9, 32], w2: [-9, -32], e2: [9, -32], cx: [cx.door.x + 2, cx.door.z] });
    K.edges(['s', 'm'], ['m', 'n'], ['s', 'w1'], ['s', 'e1'], ['n', 'w2'], ['n', 'e2'], ['w1', 'm'], ['e1', 'm'], ['w2', 'm'], ['e2', 'm'], ['w1', 'cx']);
    K.A('gate_s', 0, 0, 62, Math.PI, 's', true); K.A('gate_n', 0, 0, -62, 0, 'n', true);
    K.A('chuxiu_front', cx.door.x + 1.5, 0, cx.door.z, Math.PI / 2, 'cx');
    K.A('chuxiu_maid1', cx.door.x + 2.5, 0, cx.door.z - 2, Math.PI / 2, 'cx'); K.A('chuxiu_maid2', cx.door.x + 2.5, 0, cx.door.z + 2, Math.PI / 2, 'cx');
    K.A('lane_1', -3, 0, 20, 0, 'm'); K.A('lane_2', 3, 0, -20, Math.PI, 'm');
    K.A('pat_a', 0, 0, 45, 0, 's'); K.A('pat_b', 0, 0, -45, 0, 'n');
    K.pickup('six_med', 'medicine', 40, 0.5, 30);
    return K.out;
  },
};
