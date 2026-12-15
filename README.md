# 紫禁長歌：宮闕密錄（網頁版）

three.js 手機／桌機網頁 3D 遊戲，不需要建置工具。**所有表面、圖示、介面都用貼圖**：
建築材質、人物衣料、立繪、道具與 HUD 圖示、標題圖、沙盤底圖由 Gemini 一次產出（81 張，`docs/art-v1/`），
天空用 Poly Haven HDRI（CC0）。程式只負責造型（殿宇、曲面屋頂、斗栱、欄杆）和擺放。

## 怎麼開

```bash
cd "dream for palace/web"
python3 -m http.server 8791
```

瀏覽器開 <http://127.0.0.1:8791/>（不能雙擊 index.html，`file://` 會擋模組載入）。
手機測試：同一個 Wi-Fi，server 改 `--bind 0.0.0.0`，手機開 `http://電腦區網IP:8791/`。

**目前主線玩法：十二時辰輪迴推理**（設計與理由見 `DESIGN.md`）。竊聽、搜查、問話、喬裝，湊齊五個詞推理後向阿桂或皇上揭發；期限到了沒破案就回到卯時，線索保留。

| 案件 | 期限 | 真相（開案隨機抽一種） |
| --- | --- | --- |
| 第一案「子時刺駕」`src/cases/zisha.js` | 卯時→子時 | `chief` 總管太監＋燕窩粥＋砒霜／`heshen` 和珅＋安神湯＋烏頭 |
| 第二案「快雪時晴」`src/cases/kuaixue.js` | 卯時→亥時 | `eunuch` 御前太監＋洗衣車＋戌時＋古董商／`scholar` 四庫館臣＋書箱＋酉時＋和珅 |

引擎在 `src/case.js`：讀案件資料、隨機抽真相、把該版本的人物日程放進 `npcData.js` 的 `OVERRIDE`（優先於平日作息）。
加新案：照 `cases/*.js` 的格式寫 `leads`（talk／listen／search／outfit／save）、`answer`、`schedule`、`endings`，再登記到 `case.js` 的 `CASES`。
新密談需要的站位用 `K.A()` 加在場景檔裡（例如 `meet_tya`、`bribe`）。
舊的三路線跑腿任務（`quests.js`）已停用（`game.quests.active = () => []`），資料保留。

線上版（手機直接開）：<https://austine-ho.github.io/zijin-web/>（GitHub Pages，`web/` 推到 Austine-ho/zijin-web 的 main 即更新）。

除錯參數：`?autostart&nocine&case=kuaixue&variant=scholar` 跳過片頭、指定案件與真相直接開局；`?debug`（fps／draw calls／座標）、`?hour=9.5`（開局時間，24 小時制）、`?speed=20`、`?autostart&route=maid`（跳過標題）。

## 內容

| 項目 | 現況 |
| --- | --- |
| 全景沙盤 | Gemini 繪製的紫禁城鳥瞰圖＋12 區熱區、名人頭像即時動向，12 區全部可進 |
| 室外 12 大區 | 午門、三大殿、文華·武英、乾清門·軍機處、養心殿、東西六宮、慈寧宮、御花園、內務府·御膳房、太醫院、神武門·欽天監、冷宮·辛者庫 |
| 室內 5 處 | 太和殿、乾清宮（正大光明）、養心殿（三希堂）、儲秀宮寢殿、冷宮密室 |
| 跨區 | 推門、宮門相連（午門東西側門、後左門、景運門、隆宗門、坤寧門、順貞門…）、屋頂御風、兩條地下密道 |
| 任務／晉升 | 序章＋三路線各 3 章（太監 4 階、宮女晉到貴人、王爺晉到監國攝政）＋主線「宮闕密錄」 |
| 戰鬥 | 亥～丑時室外出現夜行刺客；F／出招鈕，三路線兵器不同，凌空出招 1.5 倍；氣血歸零昏厥、掉一半銀兩 |
| 道具 | 12 種（腰牌、金創藥、老山參、食盒、檀香…），場景中可拾取，行囊可使用 |
| 人物 | Quaternius Mannequin 骨架動畫（CC0）穿上 Gemini 袍服貼圖：走／跑速度對應步伐，出招播揮擊，寶座坐姿、朝會跪姿、灑掃、操練；刺客會埋伏、追擊、揮刀、受擊、倒地。67 位：乾隆、和珅、阿桂、郎世寧、令妃、崇慶皇太后、總管太監、御廚、御醫、欽天監監正、辛者庫嬤嬤＋侍衛宮女太監官員，依十二時辰作息 |
| 十二時辰 | 4 張 HDRI 天空依時辰交叉淡入、燈火窗光；打坐快進；夜裡有月光（手機上也看得清路），新遊戲從卯時末天剛亮開始 |
| 配樂 | 5 首 Pixabay 真人古風配樂：標題沙盤／白晝／室內／夜晚／戰鬥，依情境交叉淡入，響度已對齊 |
| 任務指引 | 目標頭上浮任務圖示＋追蹤欄顯示「相距 N 步」；目標在別區時寫「目標在【某區】」，沙盤上該區閃爍；人物不在宮中時提示換時辰 |
| 設定 | 右上「設定」：背景音樂、音效、音量、畫面亮度、全螢幕＋橫向、畫質（自動／高／中／低） |
| 音效 | 8 個 Pixabay 真人錄音（出招、刀中、拳中、受傷、拾取、翻頁、任務推進鐘聲、完成鑼聲），已裁短成單聲道 64 kbps |
| 新手教學 | 新遊戲第一次進場，畫面下方 6 步提示（做到才換下一句，可略過），完成記旗標 `tutorial_done` |
| 自動尋路 | 點左上任務欄：同區就自動跑向目標（被牆擋會左右繞，仍不行就提示手動）；目標在別區直接前往；動搖桿取消 |
| 戰鬥回饋 | 出招自動轉向最近刺客、傷害飄字（凌空一擊金色）、打中／受擊鏡頭震動 |
| 手機載入 | 畫質 mid／low 改讀 `art/m/` 半解析度貼圖（`python3 tools/mobile_tex.py` 產生，原檔不動），首次下載 53 MB → 約 20 MB（gzip 後約 12 MB）；家具盆景最多等 1.5 秒，其餘進場後陸續出現；人物袍服貼圖進場前先載好 |
| PWA | `manifest.webmanifest`＋`sw.js`：可「加入主畫面」全螢幕橫向遊玩，美術／音樂快取後第二次開幾乎不用下載（改美術要把 sw.js 的 VERSION 加一）。Android 進遊戲自動全螢幕並鎖橫向 |
| 輕功 | 二段躍、飛簷走壁、翻簷、御風滑翔（御花園堆秀山是輕功試煉） |

沙盤：雙指縮放、拖曳平移（桌機滾輪），右下＋－鈕；手機橫拿時人物動向收在右側。

操作：WASD 移動、Shift 跑、Space 躍（空中再按＝二段躍、貼牆按住＝飛簷走壁、下落按住＝御風）、F 出招、E 互動、B 行囊、J 任務、T 打坐、M 沙盤、拖曳轉視角。
手機：左半邊搖桿、右半邊轉視角、右下燕子＝躍、雙劍＝出招。

### 太監路線攻略（測過整條）

1. 卯～辰時午門找灑掃太監 → 太和殿廣場東側日晷 → 乾清門找總管太監（得腰牌）
2. 酉～戌時午門找掌燈太監 → 點亮太和殿廣場三座石燈 → 回報總管 → 晉【敬事房記事】
3. 養心殿院內敬事房案取綠頭牌 → 戌時呈給乾隆 → 晉【御前奉茶】
4. 御膳房找御廚拿食盒 → 午～未時養心殿奉茶 → 晉【內務府總管太監】

時辰對照：子 23–1、丑 1–3、寅 3–5、卯 5–7、辰 7–9、巳 9–11、午 11–13、未 13–15、申 15–17、酉 17–19、戌 19–21、亥 21–23。

## 程式結構

```
web/
├── index.html / style.css      介面全部用 art/ui 貼圖（卷軸框、紙、紅緞、圖示）
├── art/                        tex（40 張材質）、robe（16 種衣料）、portrait（17 張立繪）、ui、sky、chars（人物骨架與動作 GLB）
├── audio/                      背景音樂 mp3（Pixabay，見 CREDITS.md）
├── tools/chars.py              Quaternius UAL glTF → art/chars/mannequin.glb（只留用到的動作）
├── tools/art.py                Gemini 交件 → art/（去白底、切圖示格、壓縮）
├── tools/hdr2jpg.py            Poly Haven HDR → 天空 JPG
└── src/
    ├── main.js      渲染、travel()、互動（傳送 > 機關 > 拾取 > 人物）、迴圈、使用者設定
    ├── audio.js     背景音樂（WebAudio 增益對齊響度、依情境交叉淡入；第一次點擊才解鎖聲音）
    ├── guide.js     任務指引（目標標記、距離、目標所在區、點任務欄自動前往）
    ├── tutorial.js  新手教學提示
    ├── case.js      案件引擎：竊聽、禁地可疑度、喬裝、輪迴、推理、結局、選案、密錄面板
    ├── cases/       案件資料（zisha 子時刺駕、kuaixue 快雪時晴）
    ├── quests.js    任務資料與引擎（talk / interact / reach / defeat / item）
    ├── combat.js    氣血、出招、夜行刺客
    ├── items.js     道具
    ├── npcData.js   人物日程表（scene + anchor 一定要對得上場景的活動點）
    ├── chars.js     人物：載入 art/chars/mannequin.glb → SimplifyModifier 減面（近遠兩級）→ 依身分套袍服、長袍下襬、帽飾 → Rig（AnimationMixer 交叉淡化）
    ├── npc.js       日程導演（姿勢 → 動作、遠處換低面數並降頻更新骨架）
    ├── palace.js    零件庫：hall()、gatehouse()、compound() 院落、wall()、pavilion()、tree()、rockery()…
    ├── rooms.js     室內：hallInterior()、throne()、desk()、bed()…
    ├── forest.js    樹：ez-tree 依樹種（古柏、油松、國槐、梅、楓、垂柳、灌木、盆景松、枯樹）生成，InstancedMesh＋風吹擺動
    ├── props.js     Poly Haven 模型（中式家具、瓷器、灌木、石頭…）載入、減面、合批
    ├── ph_meta.js   模型尺寸表（tools/ph_meta.py 產生，碰撞體用）
    ├── grass.js     會隨風擺動的草葉（只長在草地上）
    ├── post.js      後製：AO、泛光、調色、底片顆粒、SMAA；三檔畫質 ?q=high|mid|low
    ├── deco.js      佈景與陳設：盆景、梅樹、垂柳、竹叢、石燈、銅鶴、荷葉、兵器架、推車；屏風、圓桌、圈椅、條案、多寶格、掛軸、宮燈、炕、書架
    ├── materials.js 材質表（全部讀 art/tex）、匾額、水面
    ├── sky.js       HDRI 天空與光照
    └── zones/       每區一檔；kit.js 是共用工具（spawn、portal、interact、pickup、pond…）；dress.js 是每區的花園佈景與室內家具清單（場景蓋好後自動擺上）
```

新增大區：照 `zones/yangxin.js` 用 `kit()`＋`compound()` 寫，登記到 `zones/index.js`（`ZONES`、`MAP_ZONES`），
人物在 `npcData.js` 指到新場景的 anchor。改完可用 headless 檢查所有傳送點、出生點、人物活動點是否對得上。

## 已知限制

- 人物共用一副 Mannequin 身形（女性只縮小比例），臉沒有五官貼圖；長袍下襬用骨架權重跟著兩腿，跪姿時下襬會張開。
- 人物三角面：`?q=mid` 每人近景約 2.5–3k、遠景（22 m 外）約 1.1k；headless 量到太和殿內 13 人＋玩家共 3.5 萬面。減面在載入時做一次，所有身分共用。
- 真手機 fps 尚未量；headless 量到每區 22–50 draw calls、3–12 萬三角面。
- 宮女、王爺路線的任務程式與太監路線共用同一套引擎，但只有太監路線在瀏覽器裡從頭走到尾測過。

## 素材管線
- `python3 tools/ph_fetch.py`：下載 Poly Haven 材質與模型（CC0）到 `art/ph/`；`python3 tools/ph_meta.py`：更新模型尺寸表。
- `python3 tools/derive_maps.py`：由 Gemini 貼圖推導法線貼圖到 `art/tex/n/`。
- 授權與來源見 `CREDITS.md`。

