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

## ez-tree（MIT License）
Copyright (c) 2024 Daniel Greenheck — https://github.com/dgreenheck/ez-tree
程式庫與內附的樹皮／葉片貼圖在 `vendor/ez-tree/`（含 LICENSE）。MIT 授權可商用，需保留版權聲明。

## 其他
- three.js（MIT）
- `art/tex/`、`art/ui/`、人物立繪等：Gemini 生成（本專案自製）
