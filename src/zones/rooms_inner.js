// 室內場景：養心殿（三希堂）、乾清宮（正大光明）、儲秀宮寢殿、冷宮密室
import { hallInterior, throne, desk, shelf, bed, lanterns, warmLight, incenseBurner } from '../rooms.js';
import { hangingLantern } from '../palace.js';
import { picturePlane, plaqueMesh } from '../materials.js';
import { kit } from './kit.js';

const door = (K, hd, label, target, spawn) => {
  K.portal(K.b.zone([0, 2, hd - 0.6], [4.6, 4, 2.4]), label, target, spawn);
  K.spawn('default', 0, 0, Math.max(0, hd - 7.5), Math.PI);
};

export const RoomYangxin = {
  id: 'Room_Yangxin', name: '養心殿 · 三希堂', kind: 'interior',
  build(b) {
    const K = kit(b); K.b = b;
    const w = 26, d = 18, hd = d / 2;
    hallInterior(b, { w, d, h: 8, plaque: '中正仁和', caisson: 6, caissonZ: -2, cols: [-8, 8], colZ: [-4, 3], carpet: 4 });
    const y = throne(b, 0, -6.6, { tiers: 1, width: 6 });
    // 西暖閣：三希堂（書案、多寶格）
    desk(b, -9, -5.5, 0, 2.6); shelf(b, -12.4, -2, Math.PI / 2, 5, 3.2); shelf(b, -12.4, 4, Math.PI / 2, 5, 3.2);
    b.place(plaqueMesh('三希堂', false), [-9, 5.6, -8.95]);
    // 東暖閣：寢宮床榻
    bed(b, 10, -6, 0); incenseBurner(b, 6.6, -3.6); incenseBurner(b, -6.6, -3.6);
    lanterns(b, [[-6, -1], [6, -1], [0, 4]], 6);
    warmLight(b, 0, 5.5, -3, 55, 26); warmLight(b, -9, 5, -4, 30, 16); warmLight(b, 9, 5, -4, 30, 16);
    door(K, hd, '出殿（養心殿院）', '05_Zone_Yangxin', 'yx_door');
    K.interact('sanxi', b.zone([-9, 1, -5.5], [3.4, 2.4, 2.4]), '三希堂：御案', (g) => g.ui.dialog('三希堂', '案上擺著王羲之〈快雪時晴帖〉、王獻之〈中秋帖〉、王珣〈伯遠帖〉——皇上最珍愛的「三希」。', 'painting'));
    K.nodes({ door: [0, hd - 2], mid: [0, 0], front: [0, -3.6], w: [-8, -3], e: [8, -3] });
    K.edges(['door', 'mid'], ['mid', 'front'], ['mid', 'w'], ['mid', 'e']);
    K.A('door', 0, 0, hd - 1.5, Math.PI, 'door', true);
    K.A('throne', 0, y, -6.9, 0, 'front'); K.A('desk', -9, 0, -4.3, Math.PI, 'w');
    K.A('attend_l', -2.6, 0, -3.8, 0.3, 'front'); K.A('attend_r', 2.6, 0, -3.8, -0.3, 'front');
    K.A('bed', 10, 0.8, -6, 0, 'e'); K.A('soup', 8.2, 0, -4.6, 2.23, 'e'); K.A('kneel', 0, 0, -1.5, Math.PI, 'mid');
    return K.out;
  },
};

export const RoomQianqing = {
  id: 'Room_Qianqing', name: '乾清宮 · 正大光明', kind: 'interior',
  build(b) {
    const K = kit(b); K.b = b;
    const w = 36, d = 22, hd = d / 2;
    hallInterior(b, { w, d, h: 11, plaque: '正大光明', caisson: 7, caissonZ: -3, cols: [-12, -5, 5, 12], colZ: [-6, 2], dragonCols: (x) => Math.abs(x) < 6, carpet: 5 });
    const y = throne(b, 0, -7.6, { tiers: 2, width: 8 });
    for (const s of [-1, 1]) { incenseBurner(b, s * 4.5, -4); shelf(b, s * 16.5, -4, s * -Math.PI / 2, 6, 3.4); }
    lanterns(b, [[-8, -2], [8, -2], [-8, 6], [8, 6]], 8);
    warmLight(b, 0, 8, -4, 80, 30); warmLight(b, 0, 7, 5, 40, 24);
    door(K, hd, '出殿（乾清宮院）', '04_Zone_Qianqingmen', 'qq_door');
    K.interact('zhengda', b.zone([0, 8, -10.5], [6, 3, 1.4]), '「正大光明」匾', (g) => g.ui.dialog('正大光明匾', '傳說匾後藏著密立儲君的鐵匣。你伸長了脖子……只看見厚厚的灰。'));
    K.nodes({ door: [0, hd - 2], mid: [0, 1], front: [0, -4.2] });
    K.chain('door', 'mid', 'front');
    K.A('door', 0, 0, hd - 1.5, Math.PI, 'door', true);
    K.A('throne', 0, y, -7.9, 0, 'front');
    K.A('attend_l', -2.8, 0, -4.6, 0.3, 'front'); K.A('attend_r', 2.8, 0, -4.6, -0.3, 'front');
    [[-4, 0], [-1.5, 0], [1.5, 0], [4, 0]].forEach(([x, z], i) => K.A('kneel_' + (i + 1), x, 0, z, Math.PI, 'mid'));
    K.A('post_l', -4, 0, hd - 1.5, Math.PI, 'door'); K.A('post_r', 4, 0, hd - 1.5, Math.PI, 'door');
    return K.out;
  },
};

export const RoomChuxiu = {
  id: 'Room_Chuxiu', name: '儲秀宮 · 寢殿', kind: 'interior',
  build(b) {
    const K = kit(b); K.b = b;
    const w = 20, d = 14, hd = d / 2;
    hallInterior(b, { w, d, h: 7, floor: 'goldBrick', plaque: '大圓寶鏡', cols: [-5, 5], colZ: [-2], carpet: 3.6 });
    bed(b, 6.5, -4.6, 0);
    desk(b, -5.5, -4.4, 0, 2.4);
    b.box([-5.3, 0.9, -4.3], [0.3, 0.12, 0.3], 'bronze', { collide: false });   // 茶盞
    shelf(b, -9.4, 0, Math.PI / 2, 4, 2.8);
    const scr = picturePlane('tex/screen_dragon.png', 4.4, 2.6, { metal: .5, rough: .35, emissive: .06 });
    b.place(scr, [0, 1.4, -6.7]);
    lanterns(b, [[-4, 0], [4, 0]], 5); warmLight(b, 0, 4.5, -2, 40, 18);
    door(K, hd, '出殿（東西六宮）', '06_Zone_SixPalaces', 'chuxiu_door');
    K.interact('tea_cup', b.zone([-5.5, 1, -4.4], [3, 2.4, 2.4]), '細看案上的茶盞', (g, hit) => {
      g.ui.dialog('儲秀宮', hit ? '茶已半涼，盞底沉著一層細細的灰綠粉末，聞起來有股苦杏味……你用帕子包起一點茶渣。\n\n快送去太醫院！' : '案上的茶盞已經收走了，只剩一圈淡淡的水痕。', 'medicine');
    });
    K.nodes({ door: [0, hd - 2], mid: [0, 0], desk: [-4, -2.5], bed: [4.5, -2.5] });
    K.edges(['door', 'mid'], ['mid', 'desk'], ['mid', 'bed']);
    K.A('door', 0, 0, hd - 1.5, Math.PI, 'door', true);
    K.A('seat', -5.5, 0, -3.2, Math.PI, 'desk'); K.A('maid', -3, 0, -2.6, Math.PI * 0.8, 'desk'); K.A('bed', 4.5, 0, -2.8, 0, 'bed');
    return K.out;
  },
};

export const RoomSecret = {
  id: 'Room_Secret', name: '冷宮密室', kind: 'interior',
  build(b, game) {
    const K = kit(b); K.b = b;
    const w = 16, d = 20;
    // 石砌地窖：粗磚牆、低天花、油燈
    b.box([0, -0.25, 0], [w + 1, 0.5, d + 1], 'brick');
    for (const [p, s] of [[[0, 2.2, -d / 2 - 0.3], [w + 1, 4.4, 0.6]], [[0, 2.2, d / 2 + 0.3], [w + 1, 4.4, 0.6]], [[-w / 2 - 0.3, 2.2, 0], [0.6, 4.4, d]], [[w / 2 + 0.3, 2.2, 0], [0.6, 4.4, d]]]) b.box(p, s, 'brick');
    b.box([0, 4.6, 0], [w + 1, 0.4, d + 1], 'wood');
    for (const z of [-6, 0, 6]) b.box([0, 4.3, z], [w, 0.3, 0.4], 'wood', { collide: false });
    shelf(b, -6.9, -4, Math.PI / 2, 5, 3); shelf(b, 6.9, -4, -Math.PI / 2, 5, 3);
    desk(b, 0, -7, 0, 2.8);
    for (let i = 0; i < 3; i++) b.box([-3 + i * 1.2, 0.35, 7.5], [1, 0.7, 0.8], 'wood');
    hangingLantern(b, 0, 3.4, -5); hangingLantern(b, 0, 3.4, 4);
    warmLight(b, 0, 3, -5, 30, 16); warmLight(b, 0, 3, 4, 20, 14);
    // 南：往冷宮井口（梯子）；北：往御花園石洞
    b.box([0, 2, d / 2 - 0.1], [1.6, 4, 0.2], 'wood', { collide: false });
    K.portal(b.zone([0, 1.5, d / 2 - 1], [2.4, 3, 2]), '攀梯回冷宮', '12_Zone_ColdPalace', 'cellar', 'passage');
    b.box([0, 1.3, -d / 2 + 0.05], [2.4, 2.6, 0.1], 'dark', { collide: false });
    K.portal(b.zone([0, 1.3, -d / 2 + 1], [2.6, 2.6, 2]), '沿暗道往御花園', '08_Zone_ImperialGarden', 'cave', 'passage');
    K.spawn('default', 0, 0, d / 2 - 2.5, Math.PI); K.spawn('from_cold', 0, 0, d / 2 - 2.5, Math.PI); K.spawn('from_garden', 0, 0, -d / 2 + 2.5, 0);
    K.interact('secret_room_book', b.zone([0, 1, -7], [3.4, 2.4, 2.4]), '翻開案上的《宮闕密錄》', (g, hit) => {
      if (!g.state.isUnlocked('garden_tunnel')) { g.state.unlock('garden_tunnel'); }
      g.ui.dialog('宮闕密錄', (hit ? '【密錄全卷】\n' : '') + '「太和殿下、午門井中、冷宮之北，三處相通。」\n\n書末記著一份名單——內務府、軍機處、御膳房，都有人在。刺客的主使，就在這座紫禁城裡。\n\n【已打通暗道：冷宮密室 ⇄ 御花園假山】', 'letter');
      g.saveNow();
    });
    K.nodes({ s: [0, 7], n: [0, -5] }); K.chain('s', 'n');
    K.A('door', 0, 0, 8, Math.PI, 's', true); K.A('book', 1.8, 0, -6.2, 0, 'n');
    return K.out;
  },
};
