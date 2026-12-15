# 素材來源與授權

## Poly Haven（CC0，公有領域，可商用、免標示）
https://polyhaven.com — 以 `tools/ph_fetch.py` 下載到 `art/ph/`（1k 解析度）。

- 材質：red_plaster_weathered、yellow_plaster、large_grey_tiles、granite_tile、grey_roof_tiles、marble_01、dark_wood、lacquered_cherry_wood、
  leafy_grass、withered_grass、forest_ground_04、gravel_floor、pebbles、worn_brick_wall、stone_pavers、old_wood_floor
- 模型：chinese_armchair、chinese_cabinet、chinese_chandelier、chinese_commode、chinese_console_table、chinese_screen_panels、chinese_sofa、
  chinese_stool、chinese_tea_table、antique_ceramic_vase_01、ceramic_vase_01、ceramic_vase_04、tea_set_01、brass_pot_01、ceramic_pot、
  potted_plant_01、planter_pot_clay、wooden_bucket_01、wooden_crate_01、wicker_basket_01、shrub_01、shrub_02、shrub_04、fern_02、
  grass_medium_01、celandine_01、periwinkle_plant、boulder_01、rock_moss_set_01、namaqualand_boulder_02、dead_tree_trunk、tree_stump_01、
  dry_branches_medium_01
- 天空 HDRI（先前已使用）

## Quaternius — Universal Animation Library（CC0，公有領域，可商用、免標示）
https://quaternius.com/packs/universalanimationlibrary.html （itch.io：https://quaternius.itch.io/universal-animation-library）

- 檔案：`art/chars/mannequin.glb`（人形 Mannequin＋53 根骨頭＋22 段動作：待機、交談、走、正步、慢跑、疾奔、揮擊、坐、跪、推、受擊、倒地、跳…）
- 取得：免費標準版 glTF，取自 GitHub 鏡像 J-Ponzo/gltf-universal-animation-library（原封不動轉存 itch.io 2025-06-10 版本），
  再用 `tools/chars.py` 去掉沒用到的動作與屬性、打包成 GLB。授權全文在 `art/chars/LICENSE-Quaternius-UAL.txt`。
- 袍服仍是本專案 `art/robe/` 的 Gemini 衣料貼圖；帽子、朝珠、長袍下襬是程式造型（幾何體），沒有程式畫的貼圖。

## 背景音樂：Pixabay（Pixabay Content License，可商用、免標示）
https://pixabay.com/service/license-summary/ — 都是 Pixabay 上沒有標「AI 生成」的真人作品；授權不允許把音樂檔單獨轉售或散布，只能放在作品裡使用。

| 檔案 | 用途 | 曲名 | 作者 | 來源 |
| --- | --- | --- | --- | --- |
| `audio/title.mp3` | 標題、沙盤 | Chinese ancient style music love（古风 抒情 · 识，丰富配器推高潮版） | ET11LX | https://pixabay.com/music/world-chinese-ancient-style-music-love-et%E5%8D%81%E4%B8%80lx-%E5%8F%A4%E9%A3%8E-%E6%8A%92%E6%83%85-%E8%AF%86%E4%B8%B0%E5%AF%8C%E9%85%8D%E5%99%A8%E6%8E%A8%E9%AB%98%E6%BD%AE%E7%89%88-247345/ |
| `audio/day.mp3` | 白晝室外 | A Peaceful Morning - Traditional Chinese Style Folk Music | kaazoom | https://pixabay.com/music/folk-a-peaceful-morning-traditional-chinese-style-folk-music-129024/ |
| `audio/interior.mp3` | 室內 | Chinese Dizi Flute | NourishedByMusic | https://pixabay.com/music/china-chinese-dizi-flute-120669/ |
| `audio/night.mp3` | 夜晚室外 | Asian Nightscape | VPRODMUSIC_Asia_BGM | https://pixabay.com/music/world-asian-nightscape-144768/ |
| `audio/battle.mp3` | 戰鬥 | Chinese Pipa with Japanese Taiko Drums | Prettysleepy | https://pixabay.com/music/china-chinese-pipa-with-japanese-taiko-drums-354290/ |

### 音效（同上 Pixabay Content License；已裁短、轉單聲道）
| 檔案 | 來源 |
| --- | --- |
| `audio/sfx/swing.mp3` | Sword Slash and Swing — DavidDumaisAudio — https://pixabay.com/sound-effects/film-special-effects-sword-slash-and-swing-185432/ |
| `audio/sfx/hit.mp3` | Sword Hit — freesound_community — https://pixabay.com/sound-effects/film-special-effects-sword-hit-7160/ |
| `audio/sfx/punch.mp3` | Punch 03 — Universfield — https://pixabay.com/sound-effects/film-special-effects-punch-03-352040/ |
| `audio/sfx/hurt.mp3` | Male Hurt Sound — freesound_community — https://pixabay.com/sound-effects/people-male-hurt-sound-95206/ |
| `audio/sfx/pickup.mp3` | Coin Pickup — freesound_community — https://pixabay.com/sound-effects/film-special-effects-coin-pickup-98269/ |
| `audio/sfx/page.mp3` | Book Page Turn — freesound_community — https://pixabay.com/sound-effects/film-special-effects-book-page-turn-104314/ |
| `audio/sfx/gong.mp3` | Gong — freesound_community — https://pixabay.com/sound-effects/film-special-effects-gong-79191/ |
| `audio/sfx/bell.mp3` | Bianzhong Bell Sound Effect — PROFESSIONALSFX — https://pixabay.com/sound-effects/musical-bianzhong-bell-sound-effect-526859/ |

App 圖示 `art/icon-*.png` 由 `art/ui/title_bg_mobile.jpg`（Gemini 產圖）裁切。

## ez-tree（MIT License）
Copyright (c) 2024 Daniel Greenheck — https://github.com/dgreenheck/ez-tree
程式庫與內附的樹皮／葉片貼圖在 `vendor/ez-tree/`（含 LICENSE）。MIT 授權可商用，需保留版權聲明。

## 其他
- three.js（MIT）
- `art/tex/`、`art/ui/`、人物立繪等：Gemini 生成（本專案自製）
