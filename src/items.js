// 道具：圖示來自 art/ui/items/<id>.png（由 Gemini 4×3 道具格子圖切出）。
export const ITEMS = {
  jade_token: { name: '羊脂玉腰牌', desc: '出入宮禁的憑證。侍衛見了會放行。' },
  bronze_key: { name: '銅鑰匙', desc: '冷宮後院一扇小門的鑰匙，鏽跡斑斑。' },
  medicine:   { name: '金創藥', desc: '太醫院秘製。使用後回復 50 點氣血。', use: (g) => { if (g.combat.hp >= g.combat.maxHp) return '氣血已滿。'; g.combat.heal(50); return '敷上金創藥，傷口不再作痛。'; } },
  edict:      { name: '明黃聖旨', desc: '一卷封好的聖旨，不可私拆。' },
  food_box:   { name: '御膳食盒', desc: '御膳房剛出爐的點心與熱茶。' },
  sword:      { name: '短劍', desc: '從刺客身上搜出的短劍，劍柄刻著奇怪的記號。' },
  letter:     { name: '密錄殘頁', desc: '泛黃的紙頁，記著宮中一樁塵封舊案。' },
  lantern:    { name: '宮燈', desc: '掌燈太監的燈籠，夜裡照路用。' },
  incense:    { name: '檀香', desc: '慈寧宮佛堂常用的上等檀香。' },
  ginseng:    { name: '老山參', desc: '長白山百年老參。使用後真氣全滿。', use: (g) => { g.player.qi = 100; return '一股暖流湧上丹田，真氣充盈。'; } },
  silver:     { name: '銀兩', desc: '宮裡辦事，少不了打點。' },
  painting:   { name: '畫卷', desc: '郎世寧的寫生小品，畫著太和殿的屋脊。' },
};
export const ITEM_ORDER = Object.keys(ITEMS);
export const itemIcon = (id) => `./art/ui/items/${id}.webp`;
