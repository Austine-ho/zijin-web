// 大區 05：養心殿（皇帝日常起居理政之處）＋西長街
import { compound, wall, hall, lanternPost, vat, tree, borrowedScenery } from '../palace.js';
import { desk } from '../rooms.js';
import { kit } from './kit.js';

export default {
  id: '05_Zone_Yangxin',
  name: '養心殿',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(130, 120, 'paving');
    K.bounds(120, 110);

    // 南側東西向長街，東端通往乾清門廣場
    wall(b, -60, 54, 60, 54, { h: 8 });
    wall(b, 60, 34, 60, 54, { h: 8 });
    hall(b, { x: 60, z: 44, rot: -90, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '內右門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([56.5, 1.5, 44], [3, 3, 6]), '往乾清門廣場', '04_Zone_Qianqingmen', 'from_yangxin');
    K.spawn('from_qq', 52, 0, 44, -Math.PI / 2);
    K.spawn('default', 40, 0, 44, -Math.PI / 2);
    for (const x of [-40, -20, 0, 20, 40]) lanternPost(b, x, 0, 50);

    // 養心殿院落
    const c = compound(b, { z: 4, w: 76, d: 56, gate: { name: '遵義門' }, ground: 'pavingBrick',
      main: { w: 30, d: 14, terrace: [{ h: 0.9, pad: 1.6 }], bodyH: 6.5, roofH: 5, plaque: '養心殿', hexi: true, stairW: 5 },
      side: { w: 16, d: 6, z: 2 } });
    K.portal(c.main.doorTrigger, '進入養心殿（三希堂）', 'Room_Yangxin', 'default');
    K.spawn('yx_door', c.main.door.x, c.main.door.y, c.main.door.z, 0);
    for (const s of [-1, 1]) { vat(b, s * 10, 0, 0); tree(b, s * 26, 0, 20, 0.9); }
    // 敬事房的案子（綠頭牌托盤）
    desk(b, -20, 12, 90, 2.4);
    K.interact('jingshi_tray', b.zone([-20, 1, 12], [3.4, 2.4, 3.4]), '敬事房案：綠頭牌托盤', (g, hit) => {
      g.ui.dialog('敬事房', hit ? '托盤上整整齊齊排著嬪妃們的綠頭牌。你小心捧起——今夜誰能侍寢，就看皇上翻哪一塊了。' : '托盤上整整齊齊排著綠頭牌。敬事房的規矩：戌時才遞進去。');
    });

    b.ghost(() => { hall(b, { x: 0, z: -70, w: 40, d: 16, terrace: [{ h: 1.5, pad: 3 }], bodyH: 7, roofH: 6, double: true, columns: false, stairs: false }); });
    borrowedScenery(b, { minR: 95, maxR: 200, count: 26, seed: 51 });

    K.nodes({ e: [52, 44], st: [0, 44], gate: [0, 33], yard: [0, 14], door: [0, c.main.door.z], tray: [-17, 12] });
    K.chain('e', 'st', 'gate', 'yard', 'door'); K.edges(['yard', 'tray']);
    K.A('gate_e', 54, 0, 44, -Math.PI / 2, 'e', true);
    K.A('yx_door', 0, c.main.terraceTop, c.main.door.z - 1.2, 0, 'door', true);
    K.A('yx_front', 0, c.main.terraceTop, c.main.door.z - 0.2, 0, 'door');
    K.A('yx_att_l', -3, c.main.terraceTop, c.main.door.z + 0.3, 0.3, 'door'); K.A('yx_att_r', 3, c.main.terraceTop, c.main.door.z + 0.3, -0.3, 'door');
    K.A('tray', -17.5, 0, 12, -Math.PI / 2, 'tray');
    K.A('post_l', -4.5, 0, 35, Math.PI, 'gate'); K.A('post_r', 4.5, 0, 35, Math.PI, 'gate');
    K.A('pat_a', -30, 0, 44, 0, 'st'); K.A('pat_b', 30, 0, 44, 0, 'st');
    K.A('yard_1', -8, 0, 16, Math.PI, 'yard'); K.A('yard_2', 8, 0, 16, Math.PI, 'yard');
    return K.out;
  },
};
