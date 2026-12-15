// 歷史人物與宮人日程表（十二時辰索引：子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11）
// entries 由上往下比對，第一筆符合「時辰＋當日機率」者為當下行程。scene 不是已建場景時，人物只出現在沙盤動向中。
const Z01 = '01_Zone_Wumen', Z02 = '02_Zone_ThreeHalls', RT = 'Room_TaiheHall';
const YX = '05_Zone_Yangxin', QQ = '04_Zone_Qianqingmen', WY = '03_Zone_WenhuaWuying', GD = '08_Zone_ImperialGarden', NW = '09_Zone_Neiwufu';
const CN = '07_Zone_Cining', SP = '06_Zone_SixPalaces', TY = '10_Zone_Taiyiyuan', SW = '11_Zone_Shenwumen', CP = '12_Zone_ColdPalace';
const RY = 'Room_Yangxin', RQ = 'Room_Qianqing', RC = 'Room_Chuxiu';
const ALWAYS = { from: 0, to: 11 };

export const NPCS = [
  {
    id: 'qianlong', name: '愛新覺羅·弘曆', title: '乾隆帝', look: 'emperor', famous: true, short: '乾', color: '#d9a62b',
    entries: [
      { from: 3, to: 3, scene: YX, anchor: 'yx_front', label: '養心殿起床更衣、敬天法祖、閱讀《實錄》', line: '天未亮便起，祖宗家法如此。你也早。' },
      { from: 4, to: 4, scene: QQ, anchor: 'yumen', label: '乾清門御門聽政，召見軍機大臣', line: '軍機處的摺子都遞上來了？念。' },
      { from: 5, to: 5, scene: RT, anchor: 'throne', pose: 'sit', label: '太和殿大朝會', line: '眾卿平身。今日所奏何事？' },
      { from: 6, to: 7, scene: YX, anchor: 'yx_front', label: '用午膳、批閱奏摺', line: '（放下硃筆，揉了揉眉心）今日的摺子特別多。' },
      { from: 8, to: 8, scene: Z02, anchor: 'sundial', label: '巡視三大殿、觀日晷', chance: 0.6, line: '日晷影移，光陰不待人。爾等當勤勉辦差。' },
      { from: 8, to: 8, scene: RY, anchor: 'desk', label: '三希堂鑑賞字畫', line: '快雪時晴，佳想安善……王右軍這幾個字，朕看了一輩子。' },
      { from: 9, to: 9, scene: GD, anchor: 'poem', label: '御花園散步作詩', line: '（踱步吟哦）「萬春亭外柳初黃」……下一句呢？' },
      { from: 10, to: 10, scene: YX, anchor: 'yx_front', label: '敬事房遞綠頭牌', line: '綠頭牌呢？磨磨蹭蹭的。' },
      { from: 11, to: 2, scene: RY, anchor: 'bed', label: '就寢', line: '（鼾聲）……' },
    ],
  },
  {
    id: 'heshen', name: '鈕祜祿·和珅', title: '和珅', look: 'heshen', famous: true, short: '和', color: '#3b4a7a',
    entries: [
      { from: 3, to: 3, scene: Z01, anchor: 'chaofang_e', label: '在朝房與各部官員打點關係', line: '這位面生得很。往後在宮裡有什麼難處，儘管來找我和某。' },
      { from: 4, to: 4, scene: Z02, anchor: 'rank_e0', label: '依品級山列班候朝', line: '（整了整朝珠）今日聖上心情如何，你可聽到什麼風聲？' },
      { from: 5, to: 5, scene: RT, anchor: 'kneel_front_e', pose: 'kneel', label: '大朝會奏事' },
      { from: 6, to: 8, scene: Z02, patrol: ['gal_e', 'gal_w'], label: '往返軍機處與內務府庫房', line: '（神色匆匆，袖口露出一角帳冊）讓開讓開，耽誤了公事你擔待得起嗎？' },
      { from: 9, to: 10, scene: NW, anchor: 'ledger', label: '內務府清點庫銀', line: '（啪地闔上帳冊）這是內務府的帳，不歸你管。' },
    ],
  },
  {
    id: 'agui', name: '章佳·阿桂', title: '阿桂', look: 'general', famous: true, short: '阿', color: '#6b3a2a',
    entries: [
      { from: 4, to: 4, scene: QQ, anchor: 'junji', label: '軍機處值房', line: '西北的軍報一日三遞，片刻耽誤不得。' },
      { from: 5, to: 5, scene: RT, anchor: 'kneel_front_w', pose: 'kneel', label: '大朝會奏事', line: '臣阿桂，有西北軍報上奏。' },
      { from: 6, to: 7, scene: QQ, anchor: 'junji2', label: '軍機處商討邊疆軍務', line: '刺客的事我聽說了。入夜後各處廣場都不太平。' },
      { from: 8, to: 8, scene: Z01, anchor: 'drill_lead', label: '午門演武台檢閱大內侍衛', chance: 0.7, line: '腳下要穩、出手要狠！大內侍衛，不可丟了八旗的臉面。' },
      { from: 8, to: 8, scene: QQ, anchor: 'junji', label: '軍機處擬旨' },
    ],
  },
  {
    id: 'castiglione', name: '郎世寧', title: '郎世寧', look: 'painter', famous: true, short: '郎', color: '#5b6b4a',
    entries: [
      { from: 4, to: 6, scene: WY, anchor: 'studio', label: '如意館作畫', line: '光從左邊來，影子就落在右邊——你們的畫家偏不畫影子，真有意思。' },
      { from: 7, to: 7, scene: Z02, anchor: 'sketch', label: '在太和殿廣場寫生', chance: 0.5, line: '陛下要我畫〈萬樹園賜宴圖〉……先練練這屋脊的透視。中國的屋頂，真是天下最難畫的線條。' },
      { from: 7, to: 7, scene: WY, anchor: 'studio', label: '如意館作畫' },
      { from: 8, to: 9, scene: GD, anchor: 'sketch_g', label: '御花園寫生', line: '這棵古柏少說也有三百歲了。' },
    ],
  },
  // ── 侍衛 ──
  { id: 'g_tn_l', title: '大內侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z01, anchor: 'post_tn_l', label: '把守午門' }] },
  { id: 'g_tn_r', title: '大內侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z01, anchor: 'post_tn_r', label: '把守午門' }] },
  { id: 'g_thm_l', title: '大內侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z01, anchor: 'post_thm_l', label: '把守太和門' }] },
  { id: 'g_thm_r', title: '大內侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z01, anchor: 'post_thm_r', label: '把守太和門' }] },
  { id: 'g_pat1', title: '巡邏侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z01, patrol: ['pat_a', 'pat_b', 'pat_c', 'pat_d'], label: '巡邏廣場' }] },
  { id: 'g_z2_1', title: '巡邏侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z02, patrol: ['pat_a', 'pat_b', 'pat_c', 'pat_d'], label: '巡邏廣場' }] },
  { id: 'g_z2_2', title: '巡邏侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z02, patrol: ['pat_c', 'pat_d', 'pat_a', 'pat_b'], label: '巡邏廣場' }] },
  { id: 'g_th_l', title: '御前侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z02, anchor: 'post_th_l', label: '把守太和殿' }] },
  { id: 'g_th_r', title: '御前侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: Z02, anchor: 'post_th_r', label: '把守太和殿' }] },
  { id: 'g_rt_l', title: '御前侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: RT, anchor: 'post_l', label: '殿內值守' }] },
  { id: 'g_rt_r', title: '御前侍衛', look: 'guard', entries: [{ ...ALWAYS, scene: RT, anchor: 'post_r', label: '殿內值守' }] },
  ...[1, 2, 3, 4].map(i => ({ id: 'g_drill' + i, title: '大內侍衛', look: 'guard',
    entries: [{ from: 8, to: 8, scene: Z01, anchor: 'drill_' + i, pose: 'drill', label: '演武台操練', line: '（喘著氣）阿桂大人今日又要我們練到酉時了……' }] })),
  // ── 太監 ──
  { id: 'e_sweep', title: '灑掃太監', look: 'eunuch', entries: [
    { from: 3, to: 4, scene: Z01, patrol: ['sweep_1', 'sweep_2', 'sweep_3'], pose: 'sweep', label: '灑掃御道', line: '（小聲）新來的？趕緊幫手，聖駕經過前得把御道掃乾淨。' },
    { from: 6, to: 7, scene: Z02, patrol: ['sweep_a', 'sweep_b'], pose: 'sweep', label: '灑掃廣場', line: '這廣場一眼望不到頭，掃完都要天黑了。' },
  ] },
  { id: 'e_lamp', title: '掌燈太監', look: 'eunuch', entries: [
    { from: 9, to: 10, scene: Z01, patrol: ['lamp_1', 'lamp_2', 'lamp_3'], label: '點燈', line: '酉時點燈、戌時巡夜，一盞都不能少。' },
  ] },
  { id: 'e_att_l', title: '御前太監', look: 'eunuch', entries: [{ from: 5, to: 5, scene: RT, anchor: 'attend_l', label: '御前侍立' }] },
  { id: 'e_att_r', title: '御前太監', look: 'eunuch', entries: [{ from: 5, to: 5, scene: RT, anchor: 'attend_r', label: '御前侍立' }] },
  // ── 文武百官（以官職稱呼） ──
  ...['戶部尚書', '禮部侍郎', '兵部侍郎', '刑部郎中', '工部侍郎', '吏部郎中'].map((t, k) => {
    const i = k + 1;
    return { id: 'official' + i, title: t, look: 'minister', entries: [
      { from: 3, to: 3, scene: Z01, anchor: 'chaofang_w' + i, label: '朝房候朝', line: '天還沒亮就得進宮候著，這差事不好當啊。' },
      { from: 4, to: 4, scene: Z02, anchor: (i <= 3 ? 'rank_e' : 'rank_w') + ((i - 1) % 3 + 1), label: '依品級山列班' },
      { from: 5, to: 5, scene: RT, anchor: 'kneel_' + i, pose: 'kneel', label: '大朝會跪班' },
    ] };
  }),
  {
    id: 'consort', name: '魏佳氏', title: '令妃', look: 'consort', famous: true, short: '令', color: '#c76b8a',
    entries: [
      { from: 8, to: 8, scene: TY, anchor: 'consult', label: '悄悄來太醫院請脈', line: '本宮只是路過。你沒見過本宮，明白嗎？' },
      { from: 4, to: 10, scene: SP, anchor: 'chuxiu_front', label: '在儲秀宮門前賞花', line: '這宮裡的花開得再好，也沒人來看。' },
      { from: 11, to: 3, scene: RC, anchor: 'seat', label: '儲秀宮寢殿歇息' },
    ],
  },
  {
    id: 'dowager', name: '鈕祜祿氏', title: '崇慶皇太后', look: 'dowager', famous: true, short: '太', color: '#b8862e',
    entries: [
      { from: 3, to: 9, scene: CN, anchor: 'dowager_seat', label: '慈寧宮受各宮請安', line: '皇帝孝順，哀家就盼著這宮裡太平。' },
      { from: 10, to: 10, scene: CN, anchor: 'xr_pray', label: '咸若館禮佛', line: '（撥著佛珠）南無阿彌陀佛……' },
    ],
  },
  { id: 'chief', title: '總管太監', look: 'chief', entries: [{ from: 9, to: 9, scene: CP, anchor: 'meet_cpa', label: '在冷宮院裡與人低語', line: '（回頭瞪你）看什麼看？滾。' }, { from: 3, to: 11, scene: QQ, anchor: 'chief_post', label: '乾清門前調度差事', line: '有差事就說，沒差事別在這兒杵著。' }] },
  { id: 'cook', title: '御廚', look: 'cook', entries: [{ from: 2, to: 10, scene: NW, anchor: 'cook_stove', label: '御膳房掌勺', line: '火候差一分，皇上就嚐得出來。' }] },
  { id: 'cook2', title: '御膳房幫廚', look: 'cook', entries: [{ from: 6, to: 6, scene: TY, anchor: 'meet_tyb', label: '溜到太醫院藥圃' }, { from: 9, to: 9, scene: CP, anchor: 'meet_cpb', label: '溜到冷宮' },
    { from: 11, to: 11, scene: RY, anchor: 'soup', label: '捧著燕窩粥候在御榻旁', line: '（手在發抖）萬歲爺的宵夜……奴才、奴才這就端過去。' }, { from: 3, to: 10, scene: NW, anchor: 'cook2', label: '御膳房備菜', line: '（切菜的手停了一下）……沒事，沒事。' }] },
  { id: 'laborer', title: '辛者庫老嬤嬤', look: 'laborer', entries: [{ ...ALWAYS, scene: CP, anchor: 'laborer_wash', pose: 'sweep', label: '辛者庫浣衣', line: '（搓著衣裳，頭也不抬）我在這宮裡待了四十年，什麼沒見過。' }] },
  { id: 'laborer2', title: '辛者庫雜役', look: 'laborer', entries: [{ from: 3, to: 10, scene: CP, anchor: 'laborer2', label: '晾曬衣物' }] },
  { id: 'physician', title: '御醫', look: 'physician', entries: [{ ...ALWAYS, scene: TY, anchor: 'physician_desk', label: '太醫院值房', line: '望聞問切，一樣都不能省。哪兒不舒服？' }] },
  { id: 'physician2', title: '吏目', look: 'physician', entries: [{ from: 6, to: 6, scene: TY, anchor: 'meet_tya', label: '在藥圃角落等人' }, { from: 3, to: 10, scene: TY, anchor: 'herb_a', label: '照看藥圃' }] },
  { id: 'astronomer', title: '欽天監監正', look: 'astronomer', entries: [
    { from: 9, to: 2, scene: SW, anchor: 'astro', label: '觀象台夜觀天象', line: '紫微垣今夜有客星犯帝座……此事，不可外傳。' },
    { from: 3, to: 8, scene: SW, anchor: 'qt_front', label: '欽天監推算曆法', line: '明年的時憲書，得趕在冬至前進呈。' }] },
  { id: 'm_cn1', title: '慈寧宮宮女', look: 'maid', entries: [{ from: 3, to: 10, scene: CN, anchor: 'dowager_maid1', label: '侍奉太后' }] },
  { id: 'm_cn2', title: '慈寧宮宮女', look: 'maid', entries: [{ from: 3, to: 10, scene: CN, anchor: 'dowager_maid2', label: '侍奉太后' }] },
  { id: 'm_cx1', title: '儲秀宮宮女', look: 'maid', entries: [{ from: 4, to: 10, scene: SP, anchor: 'chuxiu_maid1', label: '侍奉令妃' }, { from: 11, to: 3, scene: RC, anchor: 'maid', label: '值夜' }] },
  { id: 'm_cx2', title: '儲秀宮宮女', look: 'maid', entries: [{ from: 4, to: 10, scene: SP, anchor: 'chuxiu_maid2', label: '侍奉令妃' }] },
  { id: 'm_gd', title: '御花園宮女', look: 'maid', entries: [{ from: 4, to: 9, scene: GD, anchor: 'garden_maid', label: '修剪花木', line: '牡丹開了，皇上酉時要來，可得收拾乾淨。' }] },
  { id: 'e_yx_l', title: '御前太監', look: 'eunuch', entries: [{ from: 3, to: 10, scene: YX, anchor: 'yx_att_l', label: '養心殿伺候' }, { from: 11, to: 2, scene: RY, anchor: 'attend_l', label: '值夜' }] },
  { id: 'e_yx_r', title: '御前太監', look: 'eunuch', entries: [{ from: 3, to: 10, scene: YX, anchor: 'yx_att_r', label: '養心殿伺候' }] },
  { id: 'e_gd', title: '隨侍太監', look: 'eunuch', entries: [{ from: 9, to: 9, scene: GD, anchor: 'poem_att', label: '隨駕' }] },
  { id: 'e_ledger', title: '廣儲司筆帖式', look: 'minister', entries: [{ from: 3, to: 10, scene: NW, anchor: 'ledger2', label: '核帳' }] },
  { id: 'e_studio', title: '如意館畫童', look: 'eunuch', entries: [{ from: 4, to: 7, scene: WY, anchor: 'studio2', label: '研墨' }] },
  { id: 'o_wenyuan', title: '四庫館臣', look: 'minister', entries: [{ from: 3, to: 9, scene: WY, anchor: 'wenyuan', label: '文淵閣校書', line: '三萬六千冊，一字一字校過來，眼睛都要瞎了。' }] },
  ...[['g_qq_l', QQ, 'post_l'], ['g_qq_r', QQ, 'post_r'], ['g_yx_l', YX, 'post_l'], ['g_yx_r', YX, 'post_r'], ['g_sw_l', SW, 'post_l'], ['g_sw_r', SW, 'post_r'],
    ['g_rq_l', RQ, 'post_l'], ['g_rq_r', RQ, 'post_r']].map(([id, scene, anchor]) => ({ id, title: '大內侍衛', look: 'guard', entries: [{ ...ALWAYS, scene, anchor, label: '值守' }] })),
  ...[[QQ, ['pat_a', 'pat_b', 'pat_c', 'pat_d']], [YX, ['pat_a', 'pat_b']], [SP, ['pat_a', 'lane_1', 'lane_2', 'pat_b']], [GD, ['pat_a', 'pat_c', 'pat_b', 'pat_d']],
    [WY, ['pat_a', 'pat_b', 'pat_c', 'pat_d']], [CN, ['pat_a', 'pat_b']], [NW, ['pat_a', 'pat_b']], [SW, ['pat_a', 'pat_b']], [CP, ['pat_a', 'cold_yard']]]
    .map(([scene, patrol], i) => ({ id: 'g_pat_n' + i, title: '巡邏侍衛', look: 'guard', entries: [{ ...ALWAYS, scene, patrol, label: '巡邏' }] })),
];

export const GENERIC_LINES = {
  maid: ['（福了福身）主子吉祥。', '宮裡的規矩，說錯一句話都要挨板子的。'],
  cook: ['別碰那鍋！那是給皇上的。', '御膳房一天要做上百道菜，忙都忙死了。'],
  laborer: ['（埋頭幹活）……', '辛者庫的人，命比草還賤。'],
  physician: ['氣色不太好啊，回去多睡些。'],
  chief: ['手腳麻利點！'],
  astronomer: ['天有異象，人間必有應。'],
  painter: ['這光影真好。'],
  consort: ['妳是哪個宮裡的？'],
  dowager: ['好孩子。'],
  guard: ['站住！此處乃禁地，閒雜人等不得逗留。', '（目不斜視）……', '天黑後別在廣場亂走，夜巡的可不認人。'],
  eunuch: ['公公我忙著呢，別擋道。', '在這宮裡啊，少說話、多做事，命才長。'],
  minister: ['（拱手）有禮了。', '聽說最近軍機處又有大動靜……'],
};

function hash(str, day, k) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ day, 16777619); h = Math.imul(h ^ k, 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return ((h >>> 0) & 0xffffff) / 0x1000000;
}
const inRange = (v, a, b) => (a <= b ? v >= a && v <= b : v >= a || v <= b);

/** 某天某時辰的行程（同一天結果固定） */
export function entryFor(def, sc, day) {
  for (let i = 0; i < def.entries.length; i++) {
    const e = def.entries[i];
    if (!inRange(sc, e.from, e.to)) continue;
    if (e.chance != null && e.chance < 1 && hash(def.id, day, i) >= e.chance) continue;
    return e;
  }
  return null;
}
