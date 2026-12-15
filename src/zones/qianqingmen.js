// 大區 04：乾清門廣場（御門聽政）·軍機處值房·乾清宮院落（-Z = 北）
import { hall, wall, vat, lanternPost, railing, lion, borrowedScenery, tree } from '../palace.js';
import { kit } from './kit.js';

export default {
  id: '04_Zone_Qianqingmen',
  name: '乾清門 · 軍機處',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(150, 140, 'paving');
    K.bounds(140, 130);

    // ── 南：從三大殿過來的後左門 ──
    wall(b, -70, 64, -5, 64, { h: 8 }); wall(b, 5, 64, 70, 64, { h: 8 });
    const back = hall(b, { z: 64, w: 12, d: 5, terrace: [{ h: 0.4, pad: 0.6 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '後左門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, 60.5], [6, 3, 3]), '往三大殿（保和殿後）', '02_Zone_ThreeHalls', 'from_north');
    K.spawn('default', 0, 0, 56, Math.PI);
    K.spawn('south', 0, 0, 56, Math.PI);

    // ── 乾清門（御門聽政之處）＋兩側宮牆 ──
    const qqm = hall(b, { z: 0, w: 26, d: 10, terrace: [{ h: 1.5, pad: 2 }], bodyH: 6.5, roofH: 5, plaque: '乾清門', hexi: true, stairW: 7, rails: true });
    wall(b, -70, 0, -15, 0, { h: 9 }); wall(b, 15, 0, 70, 0, { h: 9 });
    b.collider([0, 4, -3.5], [26, 8, 1]);   // 門後封住，走門洞傳送
    for (const s of [-1, 1]) { vat(b, s * 18, 0, 10); vat(b, s * 22, 0, 10); lion(b, s * 9, 0, 13, 0); }
    // 影壁式照壁
    for (const s of [-1, 1]) b.box([s * 21, 4, 2], [8, 8, 1.2], 'yellowWall');

    // ── 軍機處（西側低矮值房，灰瓦） ──
    const jj = hall(b, { x: -44, z: 7, w: 18, d: 6, terrace: [{ h: 0.4, pad: 0.6 }], bodyH: 3.6, roofH: 2.4, stairs: false, roofMat: 'roofGrey', plaque: '軍機處', overhang: 1.2, ridgeBeasts: false });
    K.interact('junji_desk', b.zone([-44, 1.5, 12.5], [5, 3, 3]), '翻閱軍機處案上的密摺', (g, hit) => {
      if (hit) g.ui.dialog('軍機處值房', '案上壓著一份未封的密摺，字跡潦草：「……內務府帳冊與廣儲司銀數不符，差銀四十萬兩……」\n\n底下夾著一張殘頁，墨色極舊，寫著「冷宮」二字。\n\n【取得密錄殘頁】', 'letter');
      else g.ui.dialog('軍機處值房', '一屋子的奏摺與地圖。值班章京瞪了你一眼：「看什麼看？」');
    });
    // 九卿值房（東側）
    hall(b, { x: 44, z: 7, w: 18, d: 6, terrace: [{ h: 0.4, pad: 0.6 }], bodyH: 3.6, roofH: 2.4, stairs: false, roofMat: 'roofGrey', plaque: '九卿值房', overhang: 1.2, ridgeBeasts: false });

    // ── 景運門（東 → 東西六宮）、隆宗門（西 → 養心殿） ──
    for (const [sx, name, target, spawn] of [[1, '景運門', '06_Zone_SixPalaces', 'from_qq'], [-1, '隆宗門', '05_Zone_Yangxin', 'from_qq']]) {
      wall(b, sx * 70, 0, sx * 70, 25, { h: 8 }); wall(b, sx * 70, 37, sx * 70, 64, { h: 8 });
      hall(b, { x: sx * 70, z: 31, rot: -sx * 90, w: 12, d: 5, terrace: [{ h: 0.4, pad: 0.6 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: name, darkDoor: true, doorW: 4 });
      K.portal(b.zone([sx * 66.5, 1.5, 31], [3, 3, 6]), `穿過${name}`, target, spawn);
    }
    K.spawn('from_yangxin', -62, 0, 31, Math.PI / 2);
    K.spawn('from_six', 62, 0, 31, -Math.PI / 2);

    // ── 門後：乾清宮院落 ──
    b.box([0, 0.6, -14], [9, 1.2, 22], 'marble');   // 高起的甬道
    railing(b, -4.5, -3, -4.5, -25, 1.2); railing(b, 4.5, -3, 4.5, -25, 1.2);
    const qq = hall(b, { z: -42, w: 40, d: 18, terrace: [{ h: 1.4, pad: 4 }, { h: 1.2, pad: 2 }], bodyH: 8, roofH: 6.5, double: true, plaque: '乾清宮', hexi: true, stairW: 8, rails: true });
    K.portal(qq.doorTrigger, '進入乾清宮', 'Room_Qianqing', 'default');
    K.spawn('qq_door', qq.door.x, qq.door.y, qq.door.z, 0);
    wall(b, -40, -3, -40, -64, { h: 8 }); wall(b, 40, -3, 40, -64, { h: 8 });
    wall(b, -40, -64, -6, -64, { h: 8 }); wall(b, 6, -64, 40, -64, { h: 8 });
    hall(b, { z: -64, w: 12, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '坤寧門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, -60.5], [6, 3, 3]), '往御花園', '08_Zone_ImperialGarden', 'from_south');
    K.spawn('from_garden', 0, 0, -57, Math.PI);
    for (const s of [-1, 1]) { lanternPost(b, s * 6, 0, -28); tree(b, s * 30, 0, -20, 1.1); tree(b, s * 32, 0, -50, 1); }
    // 乾清門後到甬道的入口：從門洞走過去
    K.portal(qqm.doorTrigger, '穿過乾清門（內廷）', '04_Zone_Qianqingmen', 'inner', 'door');
    K.spawn('inner', 0, 1.2, -7, Math.PI);
    K.portal(b.zone([0, 2.4, -5], [7, 3, 2.4]), '出乾清門（回廣場）', '04_Zone_Qianqingmen', 'outer', 'door');
    K.spawn('outer', qqm.door.x, qqm.door.y, qqm.door.z, 0);

    for (const z of [22, 40]) for (const x of [-8, 8]) lanternPost(b, x, 0, z);
    b.ghost(() => hall(b, { z: 108, w: 50, d: 24, terrace: [{ h: 3, pad: 6 }, { h: 3, pad: 4 }], bodyH: 9, roofH: 8, double: true, columns: false, stairs: false }));
    borrowedScenery(b, { minR: 110, maxR: 220, count: 26, seed: 41, exclude: (x, z) => Math.abs(x) < 40 && z > 80 });

    // ── 人物路網 ──
    K.nodes({ s: [0, 54], p: [0, 24], g: [0, back.door.z - 3], gate: [0, qqm.door.z], jw: [-44, 16], je: [44, 16], ew: [-62, 31], ee: [62, 31], yu: [0, 12] });
    K.edges(['s', 'p'], ['p', 'yu'], ['yu', 'gate'], ['p', 'jw'], ['p', 'je'], ['jw', 'ew'], ['je', 'ee'], ['s', 'g']);
    K.A('gate_s', 0, 0, 58, Math.PI, 's', true);
    K.A('gate_e', 62, 0, 31, -Math.PI / 2, 'ee', true); K.A('gate_w', -62, 0, 31, Math.PI / 2, 'ew', true);
    K.A('gate_qq', 0, qqm.terraceTop, qqm.door.z - 1.5, 0, 'gate', true);
    K.A('yumen', 0, qqm.terraceTop, qqm.door.z - 0.5, 0, 'gate');
    K.A('chief_post', 8, 0, 16, Math.PI, 'yu');
    K.A('junji', -44, 0.4, 11.5, 0, 'jw'); K.A('junji2', -40, 0.4, 11.8, 0, 'jw'); K.A('jiuqing', 44, 0.4, 11.5, 0, 'je');
    [[-7, 18], [-3.5, 18], [3.5, 18], [7, 18], [-5, 21.5], [5, 21.5]].forEach(([x, z], i) => K.A('ting_' + (i + 1), x, 0, z, Math.PI, 'yu'));
    K.A('post_l', -5, qqm.terraceTop, 4.5, 0, 'gate'); K.A('post_r', 5, qqm.terraceTop, 4.5, 0, 'gate');
    K.A('pat_a', -30, 0, 30, 0, 'p'); K.A('pat_b', 30, 0, 30, 0, 'p'); K.A('pat_c', 30, 0, 50, 0, 'p'); K.A('pat_d', -30, 0, 50, 0, 'p');
    K.pickup('qq_ginseng', 'ginseng', -52, 0.5, 3);
    return K.out;
  },
};
