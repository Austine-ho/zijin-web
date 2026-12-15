import wumen from './wumen.js';
import threehalls from './threehalls.js';
import taihehall from './taihehall.js';
import wenhua from './wenhua.js';
import qianqingmen from './qianqingmen.js';
import yangxin from './yangxin.js';
import sixpalaces from './sixpalaces.js';
import cining from './cining.js';
import garden from './garden.js';
import neiwufu from './neiwufu.js';
import taiyiyuan from './taiyiyuan.js';
import shenwumen from './shenwumen.js';
import coldpalace from './coldpalace.js';
import { RoomYangxin, RoomQianqing, RoomChuxiu, RoomSecret } from './rooms_inner.js';

export const ZONES = Object.fromEntries([wumen, threehalls, taihehall, wenhua, qianqingmen, yangxin, sixpalaces, cining, garden, neiwufu, taiyiyuan, shenwumen, coldpalace,
  RoomYangxin, RoomQianqing, RoomChuxiu, RoomSecret].map(z => [z.id, z]));

/** 室內場景屬於哪個大區（沙盤顯示用） */
export const PARENT_ZONE = { Room_TaiheHall: '02_Zone_ThreeHalls', Room_Yangxin: '05_Zone_Yangxin', Room_Qianqing: '04_Zone_Qianqingmen', Room_Chuxiu: '06_Zone_SixPalaces', Room_Secret: '12_Zone_ColdPalace' };

/** 沙盤上的 12 大區（x,y,w,h：對齊 art/ui/map_board.jpg 的 100×150 座標，北在上） */
export const MAP_ZONES = [
  { id: '11_Zone_Shenwumen', name: '神武門·欽天監', rects: [[40, 20, 20, 7]] },
  { id: '08_Zone_ImperialGarden', name: '御花園', rects: [[42, 28, 16, 10]] },
  { id: '12_Zone_ColdPalace', name: '冷宮', rects: [[74, 29, 11, 17]] },
  { id: '06_Zone_SixPalaces', name: '東西六宮', rects: [[27, 38, 16, 15], [57, 38, 16, 15]] },
  { id: '04_Zone_Qianqingmen', name: '乾清門', rects: [[44, 39, 12, 24]] },
  { id: '10_Zone_Taiyiyuan', name: '太醫院', rects: [[74, 48, 11, 23]] },
  { id: '05_Zone_Yangxin', name: '養心殿', rects: [[34, 54, 9, 9]] },
  { id: '07_Zone_Cining', name: '慈寧宮', rects: [[19, 54, 14, 32]] },
  { id: '02_Zone_ThreeHalls', name: '三大殿', rects: [[40, 67, 20, 38]] },
  { id: '09_Zone_Neiwufu', name: '內務府', rects: [[14, 88, 20, 22]] },
  { id: '03_Zone_WenhuaWuying', name: '文華·武英', rects: [[63, 95, 13, 15], [14, 111, 20, 10]] },
  { id: '01_Zone_Wumen', name: '午門', rects: [[38, 106, 24, 26]] },
];
