// 全域狀態（對應企劃書 WorldStateManager）：三路線官階、密道、道具、劇情旗標、續玩位置。存在 localStorage。
const KEY = 'zijin_save_v1';

export const ROUTES = [
  {
    id: 'eunuch', name: '小太監', look: 'eunuch',
    ranks: ['灑掃太監', '敬事房記事', '御前奉茶', '內務府總管太監'],
    start: '辛者庫／內務府灑掃太監',
    talent: '鬼影迷蹤', talentDesc: '輕功消耗減半；穿太監服在多數區域不會引起懷疑。',
    style: '敏捷暗殺流：拂塵、袖箭、點穴、屋頂游擊。',
  },
  {
    id: 'maid', name: '卑微宮女', look: 'maid',
    ranks: ['三等宮女', '答應', '常在', '貴人', '嬪', '妃', '貴妃', '皇貴妃', '皇后'],
    start: '辛者庫／儲秀宮三等宮女',
    talent: '蕙質蘭心', talentDesc: '看穿茶水與食物中的毒；對話時能看出人物真正的心思。',
    style: '智謀護衛流：短匕、絲帶軟鞭、召喚侍衛、舌戰氣場。',
  },
  {
    id: 'prince', name: '閒散王爺', look: 'prince',
    ranks: ['貝勒', '郡王', '親王（入值軍機）', '監國攝政', '登基大寶'],
    start: '宗人府／午門演武場貝勒',
    talent: '天潢貴胄', talentDesc: '憑腰牌出入前朝禁區；自帶武學根基，奔跑更快。',
    style: '正面硬剛流：尚方寶劍、長槍、大內擒拿。',
  },
];

function fresh(routeId = 'eunuch') {
  return {
    v: 1, day: 1, minute: 6 * 60 + 30,
    route: routeId, ranks: { eunuch: 0, maid: 0, prince: 0 },
    passages: [], items: {}, flags: [],
    scene: 'map', spawn: 'default',
  };
}

export const state = {
  data: fresh(),
  get route() { return ROUTES.find(r => r.id === this.data.route) ?? ROUTES[0]; },
  get rankName() { const r = this.route; return r.ranks[Math.min(this.data.ranks[r.id] ?? 0, r.ranks.length - 1)]; },

  hasSave() { try { return !!localStorage.getItem(KEY); } catch { return false; } },
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return false;
      this.data = Object.assign(fresh(), JSON.parse(raw));
      return true;
    } catch { return false; }
  },
  save(clock) {
    if (clock) { this.data.day = clock.day; this.data.minute = clock.minute; }
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* 隱私模式等 */ }
  },
  newGame(routeId) { this.data = fresh(routeId); },

  promote() { const r = this.route; this.data.ranks[r.id] = Math.min((this.data.ranks[r.id] ?? 0) + 1, r.ranks.length - 1); },

  isUnlocked(p) { return !p || this.data.passages.includes(p); },
  unlock(p) { if (p && !this.data.passages.includes(p)) { this.data.passages.push(p); return true; } return false; },

  hasFlag(f) { return this.data.flags.includes(f); },
  setFlag(f) { if (!this.hasFlag(f)) this.data.flags.push(f); },

  itemCount(id) { return this.data.items[id] ?? 0; },
  addItem(id, n = 1) { this.data.items[id] = Math.max(0, this.itemCount(id) + n); if (!this.data.items[id]) delete this.data.items[id]; },
};
