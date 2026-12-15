// 大區 03：文華殿·文淵閣（東）／武英殿·畫坊·斷虹橋（西）。兩院之間以內金水河與甬道相連。
import { compound, hall, wall, railing, tree, lanternPost, borrowedScenery } from '../palace.js';
import { shelf, desk } from '../rooms.js';
import { waterMesh } from '../materials.js';
import { kit } from './kit.js';

export default {
  id: '03_Zone_WenhuaWuying',
  name: '文華殿 · 武英殿',
  kind: 'exterior',
  build(b) {
    const K = kit(b);
    K.ground(170, 47, 'paving', 0, -31.5); K.ground(170, 55, 'paving', 0, 27.5);
    K.bounds(160, 100);
    // 中央南北甬道＋內金水河（東西向）＋斷虹橋
    b.box([0, -2.3, -4], [170, 1.4, 8], 'marble');
    b.place(waterMesh(160, 8), [0, -0.7, -4]);
    K.out.hazards.push({ box: b.zone([0, -1, -4], [160, 1.3, 7.6]), kind: 'water' });
    for (const x of [-48, 48, 0]) { b.box([x, 0.05, -4], [6, 0.5, 9.4], 'marble'); railing(b, x - 2.9, -8.6, x - 2.9, 0.6, 0.3); railing(b, x + 2.9, -8.6, x + 2.9, 0.6, 0.3); }
    let cur = -80;
    for (const [a, c] of [[-51, -45], [-3, 3], [45, 51], [80, 80]]) { for (const zz of [-8.2, 0.2]) railing(b, cur, zz, a, zz, 0); cur = c; }

    // 武英殿（西）
    const wy = compound(b, { x: -48, z: 26, w: 60, d: 40, gate: { name: '武英門' }, ground: 'pavingBrick',
      main: { w: 26, d: 12, terrace: [{ h: 1.1, pad: 1.6 }], bodyH: 6, roofH: 4.6, plaque: '武英殿', stairW: 5 }, side: { w: 14, d: 6, z: 3 }, rot: 180 });
    // 文華殿（東）＋文淵閣（綠剪邊黑瓦，藏《四庫全書》）
    const wh = compound(b, { x: 48, z: 26, w: 60, d: 40, gate: { name: '文華門' }, ground: 'pavingBrick',
      main: { w: 26, d: 12, terrace: [{ h: 1.1, pad: 1.6 }], bodyH: 6, roofH: 4.6, plaque: '文華殿', stairW: 5 }, rot: 180 });
    const wyg = hall(b, { x: 48, z: -36, rot: 0, w: 24, d: 10, terrace: [{ h: 0.8, pad: 1.2 }], bodyH: 8, roofH: 4.4, double: true, roofMat: 'roofGreen', plaque: '文淵閣', stairW: 4 });
    // 畫坊（武英殿北側小院，郎世寧作畫處）
    hall(b, { x: -48, z: -36, w: 20, d: 8, terrace: [{ h: 0.5, pad: 0.8 }], bodyH: 4.6, roofH: 3, roofMat: 'roofGrey', plaque: '如意館', stairs: false, ridgeBeasts: false });
    desk(b, -44, -27.5, 0, 2.6);
    shelf(b, 54, -28.5, 0, 4, 2.6); shelf(b, 42, -28.5, 0, 4, 2.6);
    K.interact('wenyuan_book', b.zone([48, 1.5, -28], [12, 3, 3]), '文淵閣書架：翻閱《四庫全書》', (g, hit) => {
      g.ui.dialog('文淵閣', hit ? '一函《欽定四庫全書》的夾層裡，竟藏著一張泛黃殘頁：「……太和殿下、午門井中、冷宮之北，三處相通……」\n\n【取得密錄殘頁】'
        : '書架上整整齊齊的《四庫全書》，經史子集，按綠紅藍灰四色書衣分部。', 'letter');
    });
    K.interact('studio_easel', b.zone([-44, 1.5, -27.5], [4, 3, 3]), '如意館：看畫', (g) => g.ui.dialog('如意館', '畫案上攤著半幅〈平安春信圖〉，用的是西洋透視法，卻畫著中國的竹子與梅花。'));

    // 東西兩端：協和門（往午門）、熙和門
    wall(b, -80, -50, -80, 50, { h: 7 }); wall(b, 80, -50, 80, 50, { h: 7 });
    wall(b, -80, 50, 80, 50, { h: 7 }); wall(b, -80, -50, -5, -50, { h: 7 }); wall(b, 5, -50, 80, -50, { h: 7 });
    hall(b, { z: -50, rot: 180, w: 10, d: 4, terrace: [{ h: 0.3, pad: 0.4 }], bodyH: 5, roofH: 3, columns: false, stairs: false, lattice: false, plaque: '左順門', darkDoor: true, doorW: 4 });
    K.portal(b.zone([0, 1.5, -46.5], [6, 3, 3]), '往午門廣場', '01_Zone_Wumen', 'from_wenhua');
    K.spawn('default', 0, 0, -42, 0); K.spawn('from_wumen', 0, 0, -42, 0);
    for (const x of [-20, 20]) for (const z of [-30, 20]) { tree(b, x, 0, z, 1); }
    for (const z of [-22, 14, 34]) { lanternPost(b, -4, 0, z); lanternPost(b, 4, 0, z); }
    borrowedScenery(b, { minR: 115, maxR: 220, count: 26, seed: 31 });

    K.nodes({ s: [0, -42], c: [0, 10], wb: [-48, 4], eb: [48, 4], wg: [-48, 2], eg: [48, 2], wy: [-48, wy.main.door.z], wh: [48, wh.main.door.z], hf: [-48, -26], wyg: [48, -26] });
    K.edges(['s', 'c'], ['c', 'wb'], ['c', 'eb'], ['wb', 'wy'], ['eb', 'wh'], ['s', 'hf'], ['s', 'wyg']);
    K.A('gate_s', 0, 0, -44, 0, 's', true);
    K.A('studio', -45, 0, -26, Math.PI, 'hf'); K.A('meet_wya', -47, 0, -21, 1.11, 'hf'); K.A('meet_wyb', -45.4, 0, -20.2, -2.03, 'hf');   // 案件：如意館密談
    K.A('studio2', -51, 0, -26.5, Math.PI, 'hf');
    K.A('wenyuan', 48, 0, -27, Math.PI, 'wyg');
    K.A('wy_front', -48, wy.main.terraceTop, wy.main.door.z + 0.6, Math.PI, 'wy');
    K.A('wh_front', 48, wh.main.terraceTop, wh.main.door.z + 0.6, Math.PI, 'wh');
    K.A('pat_a', -20, 0, 12, 0, 'c'); K.A('pat_b', 20, 0, 12, 0, 'c'); K.A('pat_c', 20, 0, -30, 0, 's'); K.A('pat_d', -20, 0, -30, 0, 's');
    K.pickup('wh_med', 'medicine', 60, 0.5, 34);
    return K.out;
  },
};
