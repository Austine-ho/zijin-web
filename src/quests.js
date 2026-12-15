// 任務與晉升：資料驅動。事件 talk / reach / interact / defeat / item 推進步驟；完成給獎勵（晉升、道具、密道、旗標）。
// step.sc = [from,to] 時辰限制；step.zone 限定場景；say = 對話時的台詞（覆蓋人物原本台詞）。
import { ITEMS } from './items.js';

const SC = '子丑寅卯辰巳午未申酉戌亥';
export const QUESTS = [
  // ── 共通序章 ──
  { id: 'intro', title: '初入宮闈', route: null,
    steps: [
      { type: 'talk', npc: 'e_sweep', text: '卯時～辰時，到午門廣場找灑掃太監問路', say: '新來的吧？宮裡規矩多：先去太和殿廣場看看日晷，記住時辰，往後辦差全看它。' },
      { type: 'interact', ids: ['sundial'], text: '到太和殿廣場查看日晷' },
      { type: 'talk', npc: 'chief', text: '到乾清門廣場向總管太監報到', say: '日晷都看過了？好。這塊腰牌你收著，往後內廷各處都得憑它進出。' },
    ],
    reward: { items: { jade_token: 1, silver: 20 }, text: '取得【羊脂玉腰牌】。總管太監交代：「各宮都有差事，看你造化。」' } },

  // ── 太監路線 ──
  { id: 'e1', title: '掌燈夜巡', route: 'eunuch', after: ['intro'],
    steps: [
      { type: 'talk', npc: 'e_lamp', sc: [9, 10], text: '酉時～戌時，在午門廣場找掌燈太監', say: '今兒我腰傷犯了，後頭三盞燈你替我點上，一盞都不能漏。', give: { lantern: 1 } },
      { type: 'interact', ids: ['lamp_a', 'lamp_b', 'lamp_c'], need: 3, text: '點亮太和殿廣場的三座石燈（{n}/3）' },
      { type: 'talk', npc: 'chief', text: '回乾清門向總管太監覆命' },
    ],
    reward: { promote: true, items: { silver: 30 }, text: '總管太監：「機靈。往後你就到敬事房記事。」' } },
  { id: 'e2', title: '敬事房綠頭牌', route: 'eunuch', after: ['e1'],
    steps: [
      { type: 'interact', ids: ['jingshi_tray'], text: '到養心殿院內，從敬事房案上取綠頭牌托盤' },
      { type: 'talk', npc: 'qianlong', sc: [10, 10], zone: '05_Zone_Yangxin', text: '戌時到養心殿，把綠頭牌呈給皇上', say: '（皇上隨手翻了一塊）……今夜就她吧。你這小太監倒是手腳俐落。' },
    ],
    reward: { promote: true, items: { silver: 50 }, text: '晉升【御前奉茶】。從此可以近身伺候皇上。' } },
  { id: 'e3', title: '御前奉茶', route: 'eunuch', after: ['e2'],
    steps: [
      { type: 'talk', npc: 'cook', text: '到內務府·御膳房找御廚取茶點食盒', say: '皇上午後愛喝這口龍井，點心是新做的豌豆黃。捧穩了！', give: { food_box: 1 } },
      { type: 'item', item: 'food_box', text: '帶著食盒（別在路上被刺客搶了）' },
      { type: 'talk', npc: 'qianlong', sc: [6, 7], zone: '05_Zone_Yangxin', text: '午時～未時，到養心殿奉茶給皇上', say: '嗯，茶溫恰好。和珅說你是個人才，朕看也是。', take: { food_box: 1 } },
    ],
    reward: { promote: true, items: { silver: 120 }, text: '晉升【內務府總管太監】！整座紫禁城的大小差事，從此都要經你的手。' } },

  // ── 宮女路線 ──
  { id: 'm1', title: '辛者庫的老嬤嬤', route: 'maid', after: ['intro'],
    steps: [
      { type: 'talk', npc: 'laborer', text: '到冷宮·辛者庫找老嬤嬤', say: '想往上爬？先學會看人。慈寧宮佛堂缺檀香，你去御花園東北角的香房取一束來。' },
      { type: 'interact', ids: ['incense_box'], text: '到御花園香房取檀香' },
      { type: 'talk', npc: 'dowager', text: '到慈寧宮把檀香獻給皇太后', say: '這孩子心細。往後你就在儲秀宮伺候，封個答應吧。', take: { incense: 1 } },
    ],
    reward: { promote: true, text: '冊封【答應】。' } },
  { id: 'm2', title: '儲秀宮的毒茶', route: 'maid', after: ['m1'],
    steps: [
      { type: 'interact', ids: ['tea_cup'], text: '進儲秀宮殿內，細看案上的茶盞' },
      { type: 'talk', npc: 'physician', text: '帶著茶渣到太醫院請御醫驗毒', say: '這是……斷腸草的粉末！幸好妳沒喝。此事我會稟報皇太后。', give: { medicine: 2 } },
      { type: 'talk', npc: 'consort', text: '回到東西六宮，向令妃稟報', say: '有人想害我們。妳救了我一命，這份情我記下了。' },
    ],
    reward: { promote: true, items: { silver: 60 }, text: '晉封【常在】。' } },
  { id: 'm3', title: '御花園獻畫', route: 'maid', after: ['m2'],
    steps: [
      { type: 'talk', npc: 'castiglione', text: '到文華·武英殿畫坊（辰～午時）向郎世寧求畫', say: '要獻給陛下？那就這幅太和殿屋脊的小品吧——中國的線條，我畫了一輩子。', give: { painting: 1 } },
      { type: 'talk', npc: 'qianlong', sc: [9, 9], zone: '08_Zone_ImperialGarden', text: '酉時到御花園，趁皇上散步作詩時獻畫', say: '好！西洋筆法畫我大清宮闕，妙。妳很懂朕的心思。', take: { painting: 1 } },
    ],
    reward: { promote: true, items: { silver: 150 }, text: '晉封【貴人】！後宮之路，才剛開始。' } },

  // ── 王爺路線 ──
  { id: 'p1', title: '演武台比武', route: 'prince', after: ['intro'],
    steps: [
      { type: 'talk', npc: 'agui', sc: [8, 8], text: '申時到午門演武台找阿桂（或白天到乾清門軍機處）', say: '貝勒爺要練手？好，大內刺客近來猖獗，入夜後你在廣場擒下兩個，我便奏請皇上晉你為郡王。' },
      { type: 'defeat', n: 2, text: '亥時～丑時，在任一廣場擊退夜行刺客（{n}/2）' },
      { type: 'talk', npc: 'agui', text: '向阿桂覆命' },
    ],
    reward: { promote: true, items: { sword: 1 }, text: '晉封【郡王】。阿桂把刺客的短劍交給你：「劍柄的記號，你自己查。」' } },
  { id: 'p2', title: '軍機密報', route: 'prince', after: ['p1'],
    steps: [
      { type: 'interact', ids: ['junji_desk'], text: '到乾清門軍機處值房，查看案上的密摺' },
      { type: 'talk', npc: 'heshen', text: '拿著密摺上的疑點去試探和珅', say: '（臉色一變，隨即堆起笑）王爺說笑了，這帳冊上的銀子，都是給太上……咳，給皇上修園子用的。', give: { letter: 1 } },
      { type: 'talk', npc: 'qianlong', sc: [4, 4], text: '辰時到乾清門，把密錄殘頁呈給皇上', say: '……此事朕心中有數，你不必再查。不過，朕記下你了。', take: { letter: 1 } },
    ],
    reward: { promote: true, items: { edict: 1, silver: 200 }, text: '晉封【親王】，入值軍機處。' } },
  { id: 'p3', title: '御花園夜捕', route: 'prince', after: ['p2'],
    steps: [
      { type: 'reach', zone: '08_Zone_ImperialGarden', sc: [0, 1], text: '子時～丑時，埋伏在御花園' },
      { type: 'defeat', n: 3, zone: '08_Zone_ImperialGarden', text: '擊退闖入御花園的刺客（{n}/3）' },
      { type: 'interact', ids: ['secret_room_book'], text: '刺客是從冷宮的密室來的——找到密室' },
    ],
    reward: { promote: true, items: { silver: 400 }, text: '奉旨【監國攝政】。宮闕之中，再無你不能去的地方。' } },

  // ── 主線：宮闕密錄 ──
  { id: 'secret', title: '宮闕密錄', route: null, after: ['intro'],
    steps: [
      { type: 'interact', ids: ['taihe_screen'], text: '傳說太和殿寶座屏風後有暗道……' },
      { type: 'interact', ids: ['wenyuan_book', 'junji_desk', 'secret_room_book'], need: 3, text: '蒐集三頁密錄（文淵閣書架、軍機處值房、冷宮密室）（{n}/3）' },
    ],
    reward: { items: { silver: 300 }, text: '三頁密錄拼在一起：乾隆四十年，有人在冷宮與御花園之間挖了一條暗道……宮闕之下，另有一座看不見的紫禁城。' } },
];

export class Quests {
  constructor(game) { this.g = game; }
  get s() { return this.g.state.data; }
  /** 依路線與前置任務，自動接下可接的任務 */
  refresh(silent = false) {
    const d = this.s; d.quests ??= {};
    for (const q of QUESTS) {
      if (d.quests[q.id]) continue;
      if (q.route && q.route !== d.route) continue;
      if ((q.after ?? []).some(a => d.quests[a]?.done !== true)) continue;
      d.quests[q.id] = { step: 0, count: 0, got: [], done: false };
      if (!silent) this.g.ui.toast(`新任務：${q.title}`, 2600);
    }
  }
  active() { return QUESTS.filter(q => this.s.quests?.[q.id] && !this.s.quests[q.id].done); }
  step(q) { const st = this.s.quests[q.id]; return q.steps[st.step]; }
  stepText(q) {
    const st = this.s.quests[q.id], s = q.steps[st.step]; if (!s) return '';
    const n = s.type === 'interact' ? st.got.length : st.count;
    return s.text.replace('{n}', n) + (s.sc ? `（${SC[s.sc[0]]}${s.sc[1] !== s.sc[0] ? '～' + SC[s.sc[1]] : ''}時）` : '');
  }
  okNow(s) {
    const c = this.g.clock, z = this.g.zone?.id;
    if (s.zone && s.zone !== z) return false;
    if (s.sc) { const [a, b] = s.sc; const v = c.sc; if (!(a <= b ? v >= a && v <= b : v >= a || v <= b)) return false; }
    return true;
  }

  /** 交談時：若有任務步驟指向這個人物，回傳任務台詞並推進 */
  onTalk(npcId) {
    for (const q of this.active()) {
      const s = this.step(q);
      if (s?.type === 'talk' && s.npc === npcId && this.okNow(s)) {
        if (s.take) for (const [id, n] of Object.entries(s.take)) {
          if (this.g.state.itemCount(id) < n) return { text: `（你身上沒有${ITEMS[id].name}……）`, quest: q.title };
        }
        if (s.take) for (const [id, n] of Object.entries(s.take)) this.g.state.addItem(id, -n);
        if (s.give) for (const [id, n] of Object.entries(s.give)) { this.g.state.addItem(id, n); this.g.ui.toast(`獲得【${ITEMS[id].name}】`); }
        const text = s.say ?? null;
        this.advance(q);
        return text ? { text, quest: q.title } : null;
      }
    }
    return null;
  }
  emit(type, arg) {
    let hit = false;
    for (const q of this.active()) {
      const st = this.s.quests[q.id], s = this.step(q);
      if (!s || s.type !== type || !this.okNow(s)) continue;
      if (type === 'interact' && s.ids.includes(arg) && !st.got.includes(arg)) {
        st.got.push(arg); hit = true;
        if (st.got.length >= (s.need ?? 1)) this.advance(q); else this.g.ui.toast(`${q.title}：${this.stepText(q)}`);
      } else if (type === 'defeat') {
        st.count++; hit = true;
        if (st.count >= s.n) this.advance(q); else this.g.ui.toast(`${q.title}：${this.stepText(q)}`);
      } else if (type === 'reach' && s.zone === arg) { hit = true; this.advance(q); }
    }
    this.checkItems();
    return hit;
  }
  checkItems() {
    for (const q of this.active()) { const s = this.step(q); if (s?.type === 'item' && this.g.state.itemCount(s.item) > 0) this.advance(q); }
  }
  advance(q) {
    const st = this.s.quests[q.id];
    st.step++; st.count = 0; st.got = [];
    if (st.step >= q.steps.length) { st.done = true; this.complete(q); }
    else { this.g.ui.toast(`${q.title}：${this.stepText(q)}`, 3000); this.checkItems(); this.g.music?.sfx('bell', 0.8); }
    this.g.ui.updateQuestTracker();
    this.g.saveNow();
  }
  complete(q) {
    const r = q.reward ?? {}, S = this.g.state;
    if (r.items) for (const [id, n] of Object.entries(r.items)) S.addItem(id, n);
    let text = r.text ?? '';
    if (r.promote) { S.promote(); text += `\n\n【晉升】${S.route.name} · ${S.rankName}`; }
    setTimeout(() => { this.g.ui.dialog(`任務完成 · ${q.title}`, text, 'seal'); this.g.music?.sfx('gong'); }, 400);
    this.refresh();
  }
}
