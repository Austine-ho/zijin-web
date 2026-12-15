// 第二案「快雪時晴」：三希堂的王羲之《快雪時晴帖》被人用贗品換走，偷運出神武門。
// 你是三希堂當值的小太監：亥時皇上要看帖，發現是假的，當值的全部處死 → 輪迴。
// 兩種真相（開案時隨機抽）：
//   eunuch：御前太監換帖，辛者庫雜役用洗衣車戌時運出，賣給琉璃廠古董商
//   scholar：四庫館臣換帖，夾在《四庫》書箱酉時運出，送進和珅府
const NW = '09_Zone_Neiwufu', CP = '12_Zone_ColdPalace', RY = 'Room_Yangxin', SW = '11_Zone_Shenwumen', WY = '03_Zone_WenhuaWuying', QQ = '04_Zone_Qianqingmen', YX = '05_Zone_Yangxin';

const duty = { id: 'duty', type: 'talk', npc: 'chief', zone: QQ, known: true, title: '總管太監的叮囑', hint: '總管太監在乾清門前調度差事。',
  text: '你就是新調到三希堂的？聽好了：《快雪時晴帖》《中秋帖》《伯遠帖》——三件寶貝，少一根毛，咱們都得掉腦袋。\n\n今兒進出三希堂的人，你都給我記清楚。',
  clue: { title: '三希堂的差事', words: {} } };
const lang = { id: 'lang', type: 'talk', npc: 'castiglione', zone: WY, known: true, title: '郎世寧鑑畫', hint: '如意館的郎世寧是宮裡最懂筆墨的人。',
  text: '（你把昨夜那張假帖的樣子形容給他聽）……墨色發亮？王右軍死了一千四百年，墨不會亮。那是新墨。\n\n而且臨得這麼像、連印章都仿得出來的——整個宮裡只有一個人：我的畫童。我教得太好了。',
  clue: { title: '新墨', words: { forger: ['如意館畫童'] } } };
const langDesk = { id: 'lang_desk', type: 'search', zone: WY, at: [-45, 1.2, -27.6], r: 3, known: true, title: '郎世寧案上的臨本', label: '看看郎世寧案上的畫稿',
  hint: '如意館郎世寧的畫案上，總攤著各種畫稿。',
  text: '畫案上攤著一張《快雪時晴帖》的臨本，旁邊用洋文密密麻麻寫著筆記。\n\n（他也在臨這幅帖？）',
  clue: { title: '洋人的臨本', words: { forger: ['郎世寧'] } } };
const wenyuan = (guilty) => ({ id: 'wenyuan', type: 'talk', npc: 'o_wenyuan', zone: WY, known: true, title: '四庫館臣', hint: '文淵閣的四庫館臣，天天往宮外運書。',
  text: guilty ? '書？每天酉時，一車《四庫》底本從神武門運出去刻印，開箱？誰敢開《四庫全書》的箱子。\n\n（他擦了擦額頭的汗）你問這個做什麼？'
    : '每天酉時，一車《四庫》底本從神武門運出去刻印。三萬六千冊，一箱都不能錯。\n\n你要是識字，倒可以來幫忙校書。',
  clue: { title: '酉時的書箱車', words: { how: ['四庫書箱'], when: ['酉時'] } } });
const attendant = (guilty) => ({ id: 'attendant', type: 'talk', npc: 'e_yx_r', zone: YX, known: true, title: '御前太監', hint: '養心殿的御前太監，進出三希堂最方便。',
  text: guilty ? '申時？我在三希堂收拾，怎麼了？\n\n（他把手往袖子裡縮，袖口沾著一點沒洗乾淨的墨）'
    : '申時四庫館的大人來三希堂還書，我在門口候著——他一個人在裡頭待了半炷香。\n\n還書要那麼久嗎？',
  clue: { title: '申時的三希堂', words: { inside: [guilty ? '御前太監' : '四庫館臣'] } } });
const laborer = (deal) => ({ id: 'laborer', type: 'talk', npc: 'laborer', zone: CP, known: true, title: '老嬤嬤的閒話', hint: '辛者庫的老嬤嬤在宮裡四十年，誰的底細她都知道。',
  text: deal ? '雜役小劉？他常替琉璃廠的古董商跑腿，宮裡流出去的碗啊畫的，十件有八件經他的手。\n\n這兩天他走路都帶風，說是接了筆「千兩的大買賣」。'
    : '雜役小劉？他從前替琉璃廠的古董商跑過腿，去年挨了一頓板子，老實多了。\n\n各宮送洗的衣裳倒都在我這兒晾著——侍衛的號衣也有。你要借？別讓人瞧見。',
  clue: { title: '琉璃廠的生意', words: { buyer: ['琉璃廠古董商'], how: ['辛者庫洗衣車'] } } });
const robeGuard = { id: 'robe_guard', type: 'outfit', look: 'guard', zone: CP, at: [36, 1.2, -0.6], r: 2.6, known: true, title: '借一套侍衛號衣', label: '取走晾著的侍衛號衣',
  hint: '辛者庫晾著侍衛號衣。只有侍衛能在神武門搜車。' };
const scroll = { id: 'scroll', type: 'search', zone: RY, anchor: 'desk', up: 1.2, r: 3, sc: [9, 11], known: true, title: '匣中的帖', label: '打開《快雪時晴帖》的匣子',
  hint: '三希堂案上的匣子裡，就是《快雪時晴帖》。申時以後再看看。',
  text: '帖上「快雪時晴」四個字，筆鋒乾淨得過分；紙邊還有一點沒乾透的墨。\n\n是贗品。真跡在申時被人換走了。',
  clue: { title: '申時被調包', words: {} } };
const studio = { e_studio: [{ from: 5, to: 5, scene: WY, anchor: 'meet_wyb', label: '在如意館後頭與人說話', line: '（慌忙把一捲紙藏到身後）師父叫我去研墨！' }] };

export default {
  id: 'kuaixue', no: '第二案', title: '快雪時晴', start: 6 * 60, end: 21 * 60,
  blurb: '三希堂的《快雪時晴帖》被人用贗品換走。亥時之前，找回真跡、揪出內應。',
  intro: ['乾隆四十五年，臘月。', '你剛調到三希堂當值，看守王羲之的《快雪時晴帖》。', '亥時，皇上要看帖——', '匣子裡，是一張贗品。', '「三希堂當值的，一個不留！」', '……',
    '卯時的鐘聲又響了。', '真跡就在今天的某個時辰被換走。', '找到它。找出是誰。'], introRed: [3, 4],
  death: ['亥時。', '皇上忽然想再看一眼《快雪時晴帖》。', '匣子裡——是一張贗品。', '「三希堂當值的，全拖出去！」', '……', '卯時的鐘聲，又響了。'], deathRed: [2, 3],
  help: ['帖子會在今天的某個時辰被換走，從神武門運出宮。\n\n亥時一到，事情敗露，一切重來；但你查到的線索會留下。',
    '・要搜運出去的車，得穿侍衛號衣\n・湊齊五個詞，在「密錄」裡推理，向阿桂或皇上揭發\n・每次開案，真相都可能不同'],
  slots: [['inside', '內應'], ['forger', '仿造者'], ['how', '夾帶'], ['when', '運出時辰'], ['buyer', '買主']],
  sentence: (b) => `${b('inside')}從三希堂換出真跡，用${b('forger')}臨摹的贗品頂替，藏在${b('how')}裡，${b('when')}運出神武門，賣給${b('buyer')}。`,
  accusers: ['agui', 'qianlong'],
  variants: {
    // ── 真相一：御前太監＋洗衣車 ──
    eunuch: {
      answer: { inside: '御前太監', forger: '如意館畫童', how: '辛者庫洗衣車', when: '戌時', buyer: '琉璃廠古董商' },
      restrict: [{ zone: SW, sc: [10, 10], area: (p) => p.z < -8, allow: ['guard'], name: '神武門（出車時）', who: '神武門侍衛', text: '出宮的車在查驗，閒人退後！' }],
      schedule: { ...studio,
        e_yx_r: [{ from: 5, to: 5, scene: WY, anchor: 'meet_wya', label: '溜到如意館' }, { from: 8, to: 8, scene: RY, anchor: 'desk', label: '在三希堂「收拾」' }],
        laborer2: [{ from: 6, to: 6, scene: SW, anchor: 'bribe', label: '往神武門送衣裳' }, { from: 10, to: 10, scene: SW, anchor: 'bribe', label: '推著洗衣車候在神武門', line: '（緊緊按著車上的衣裳堆）都是髒衣裳，臭得很，軍爺別翻。' }],
      },
      leads: [duty, scroll, lang, langDesk,
        { id: 'copy_meet', type: 'listen', npcs: ['e_studio', 'e_yx_r'], zone: WY, sc: [5, 5], after: ['lang', 'scroll', 'duty'], title: '如意館後的交接',
          hint: '巳時，如意館後頭有人說悄悄話。',
          lines: [['e_studio', '臨好了。連乾隆爺蓋的那幾方章，我都刻得一模一樣。'], ['e_yx_r', '申時萬歲爺出去，三希堂沒人，我就換。'],
            ['e_studio', '真跡呢？你可別留在宮裡。'], ['e_yx_r', '放心，自有人運出去。你拿你的銀子，別的別問。']],
          clue: { title: '巳時的交接', words: { inside: ['御前太監'], forger: ['如意館畫童'] } } },
        attendant(true), wenyuan(false), laborer(true),
        { id: 'gate_bribe', type: 'listen', npcs: ['laborer2', 'g_sw_l'], zone: SW, sc: [6, 6], after: ['laborer', 'copy_meet'], known: true, title: '神武門的銀子',
          hint: '午時，辛者庫的雜役在神武門跟侍衛套交情。',
          lines: [['laborer2', '軍爺，戌時那趟洗衣車，您就別翻了。'], ['g_sw_l', '又夾帶什麼？宮裡的瓷碗？'],
            ['laborer2', '（塞過去一錠銀子）就幾件舊衣裳。'], ['g_sw_l', '……戌時是吧。我眼睛不好。']],
          clue: { title: '戌時的洗衣車', words: { how: ['辛者庫洗衣車'], when: ['戌時'] } } },
        { id: 'heshen', type: 'listen', npcs: ['heshen', 'e_ledger'], zone: NW, sc: [9, 10], known: true, title: '和珅的嘆息', hint: '和珅傍晚在內務府算帳。',
          lines: [['heshen', '皇上的《快雪時晴》……要是能借來臨一臨，此生無憾。'], ['e_ledger', '大人，那是三希之首，誰敢借？'], ['heshen', '說說罷了。說說都不行？']],
          clue: { title: '和珅的心願', words: { buyer: ['和珅'] } } },
        robeGuard,
        { id: 'cart', type: 'save', zone: SW, at: [-6, 1.2, -17.4], r: 3, sc: [10, 10], after: ['gate_bribe', 'laborer'], title: '搜洗衣車', label: '翻開洗衣車的衣裳堆',
          hint: '戌時，洗衣車會在神武門出宮。只有侍衛能搜車。' },
      ],
      endings: {
        truth: '戌時，神武門。阿桂親自掀開洗衣車，《快雪時晴帖》裹在一件舊號衣裡。御前太監還在三希堂裝模作樣地撣灰，如意館的畫童一見侍衛，手裡的刻刀就掉了。\n\n琉璃廠那位古董商，連夜被鎖進了順天府。\n\n亥時，皇上捧著真跡看了很久，在帖後題了四個字：「神乎技矣」。\n——他說的是那張贗品。',
        save: '你掀開洗衣車，《快雪時晴帖》就裹在一件舊號衣裡。雜役小劉腿一軟，跪在地上，一個字也不肯說。\n\n真跡回到了三希堂。可是誰換的？誰臨的？誰要買？\n\n……下次，它還會不見。',
      },
    },
    // ── 真相二：四庫館臣＋書箱 ──
    scholar: {
      answer: { inside: '四庫館臣', forger: '如意館畫童', how: '四庫書箱', when: '酉時', buyer: '和珅' },
      restrict: [{ zone: SW, sc: [9, 9], area: (p) => p.z < -8, allow: ['guard'], name: '神武門（出車時）', who: '神武門侍衛', text: '出宮的車在查驗，閒人退後！' }],
      schedule: { ...studio,
        o_wenyuan: [{ from: 5, to: 5, scene: WY, anchor: 'meet_wya', label: '到如意館「借畫譜」' }, { from: 6, to: 6, scene: SW, anchor: 'bribe', label: '到神武門打點' },
          { from: 8, to: 8, scene: RY, anchor: 'desk', label: '到三希堂還書' }, { from: 9, to: 9, scene: SW, anchor: 'bribe', label: '押著書箱車候在神武門', line: '《四庫》底本，奉旨刻印，誰敢耽擱？' }],
      },
      leads: [duty, scroll, lang, langDesk,
        { id: 'copy_meet', type: 'listen', npcs: ['e_studio', 'o_wenyuan'], zone: WY, sc: [5, 5], after: ['lang', 'scroll', 'duty'], title: '如意館後的交接',
          hint: '巳時，如意館後頭有人說悄悄話。',
          lines: [['e_studio', '臨好了。連乾隆爺蓋的那幾方章，我都刻得一模一樣。'], ['o_wenyuan', '申時我進三希堂還書，順手就換。'],
            ['e_studio', '真跡呢？'], ['o_wenyuan', '夾在《四庫》底本裡。那種箱子，神武門沒人敢開。']],
          clue: { title: '巳時的交接', words: { inside: ['四庫館臣'], forger: ['如意館畫童'], how: ['四庫書箱'] } } },
        attendant(false), wenyuan(true), laborer(false),
        { id: 'gate_bribe', type: 'listen', npcs: ['o_wenyuan', 'g_sw_l'], zone: SW, sc: [6, 6], after: ['wenyuan', 'copy_meet'], known: true, title: '神武門的打點',
          hint: '午時，有位穿官服的大人在神武門跟侍衛說話。',
          lines: [['o_wenyuan', '今兒酉時的書箱車，照舊不必開箱。'], ['g_sw_l', '大人，上頭最近查得緊……'],
            ['o_wenyuan', '查？這是要送進和中堂府上校勘的本子，你去問和中堂？'], ['g_sw_l', '……不敢，不敢。酉時放行。']],
          clue: { title: '酉時放行', words: { how: ['四庫書箱'], when: ['酉時'], buyer: ['和珅'] } } },
        { id: 'heshen', type: 'listen', npcs: ['heshen', 'e_ledger'], zone: NW, sc: [9, 10], known: true, title: '和珅的嘉樂堂', hint: '和珅傍晚在內務府算帳。',
          lines: [['heshen', '今晚書箱一到，那件東西直接收進嘉樂堂，不許經第二人的手。'], ['e_ledger', '大人，那可是三希之一……'],
            ['heshen', '皇上有三希，我有一希。不過分吧？']],
          clue: { title: '和珅的嘉樂堂', words: { buyer: ['和珅'] } } },
        robeGuard,
        { id: 'cart', type: 'save', zone: SW, at: [-6, 1.2, -17.4], r: 3, sc: [9, 9], after: ['gate_bribe', 'wenyuan'], title: '搜書箱車', label: '撬開《四庫》書箱',
          hint: '酉時，書箱車會在神武門出宮。只有侍衛能搜車。' },
      ],
      endings: {
        truth: '酉時，神武門。阿桂撬開第三口書箱，《快雪時晴帖》夾在《永樂大典》的殘本裡。四庫館臣當場癱倒，如意館的畫童供出了一切。\n\n和中堂說他什麼都不知道。可那晚，嘉樂堂的燈亮到天明。\n\n亥時，皇上捧著真跡看了很久，只說：「和珅喜歡，就讓他喜歡吧。」\n——卯時的鐘聲響起，是新的一天。',
        save: '你撬開書箱，《快雪時晴帖》就夾在一疊《四庫》底本中間。押車的大人說他毫不知情。\n\n真跡回到了三希堂。可是誰換的？要送去哪裡？\n\n……下次，它還會不見。',
      },
    },
  },
};
