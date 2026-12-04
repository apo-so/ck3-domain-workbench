# 游戏版本与数据更新

## 当前发行范围

| 工作台版本 | 可以复现的内容 | 游戏资料范围 |
|---|---|---|
| v0.1.0 | 历史轻量单文件，保留作玩家使用和回归对照 | CK3 1.21.1 Florin，基础 Build 26928163，部分机制已核至 27064095 |
| v0.1.1 | 从本标签源码运行一次构建，生成完整版、轻量版及 SHA-256 清单 | 沿用已经验收的修订 2 数据和玩法口径；这次发布补齐可重建源码与维护工具 |

游戏版本号、Steam Build ID 和工作台标签要分别记录。两个游戏构建都显示 1.21.1，规则仍可能改变。基础目录在 [data/game.json](data/game.json)，专项新版数据在 [data/versions/27064095](data/versions/27064095)。缺少原版明确上限时，工作台会注明试算假设。

## 一个实际例子：城堡的毛皮供货

**玩家判断。** 城堡 I，按文化名载入“法兰西”。无饮食禁令时，一份毛皮用 5 单位，给持有者 +0.02 每月威望。开启“禁止杀生”后，这项用料和威望应退出当前试算，市场的毛皮售价 +0.5% 仍独立生效。

**查原版。** 在所核游戏 Build 的 `game/common/buildings/holding_buildings/00_castle_buildings.txt` 中，分别定位城堡 I–IV 的毛皮供货块。27064095 的四个等级在 `trade_good_furs` 和文化条件 `fur_trimmed_finery` 之外增加了 `not_rite_parameter = leather_forbidden`。再查 `game/common/religion/doctrine_types/40_doctrines_special.txt`，`special_doctrine_nothing_of_the_slain`（禁止杀生）提供该参数。市场售价写在独立文化修正中，作用范围与毛皮供货不同。以键和外层规则定位，行号会随 Build 变化。

**找工作台入口。** [城堡基础快照](data/catalog/castle.json) 保留 26928163 的四级记录。城堡专用页从这里读各等级的 `extra` 和条件。当前版本在 [castle-requirements.js](src/js/castle-requirements.js) 给“毛皮”供货行增加排除测试，同时更新条件文字，并在必要时重建效果反查索引。全量适配器使用 [建筑效果分片](data/full/effects/common/buildings/holding_buildings/00_castle_buildings.json) 与 [建筑条件分片](data/full/conditions/common/buildings/holding_buildings/00_castle_buildings.json)。接手时先确认目标页面实际走哪个入口。以后遇到新的教义提供相同参数，也要核对提供者集合。

**验证反例。** 下表是城堡 I、法兰西、首次满配时的页面预期。威望合计还包含葡萄酒 +0.02／月。

| 饮食教义 | 当前毛皮用货 | 毛皮贡献的威望 | 当前威望合计 | 毛皮售价 |
|---|---:|---:|---:|---:|
| 无相关限制 | 5 | +0.02／月 | +0.04／月 | +0.5% |
| 禁止杀生 | 0 | 0 | +0.02／月 | +0.5% |
| 允许鱼类 | 5 | +0.02／月 | +0.04／月 | +0.5% |
| 清除限制 | 5 | +0.02／月 | +0.04／月 | +0.5% |

运行 [交互回归](tools/check_ui.py) 会在生成的两种 HTML 上执行这个例子。若后续 Build 真正改变结算规则，先保存对应原版定义，再据此更新期望值。网页试算和真实存档结算分别验证。

## 更新到下一个 Steam Build

1. **确定输入。** 从安装清单确认游戏 Build 和分支，保存所比较的两版文件路径、键和散列。检查区划与宿主、建筑链及等级、引用的脚本数值、教义／文化参数提供者和简中名称。
2. **按变化修改。** 新区划或等级要补图谱、效果、条件和分级名；复用同一条链的多个宿主也要检查。数值要沿别名、`@` 常量和表达式追到最终值；记录单位、收益归属、每份用量和上限。维持旧版本来源信息，新版仅覆盖已核实的字段。新增分片在数据清单登记。
3. **一次构建，两版试用。** 在仓库根目录运行 `python build.py` 或双击 `build.cmd`。先点改变的场景，再验证一个应保持原样的相邻分支。运行 `python tools/check_ui.py` 和 `python tools/compare_pages.py`。全部命令和环境见 [构建说明](BUILDING.md)。正常维护无需历史 HTML。
4. **发布留证。** 新 Git 标签指向已验收源码提交；把同一次构建的两份 HTML 与 `dist/build-manifest.json` 上传到新 Release。核对清单中的字节数和 SHA-256，保留之前的标签及附件。发行说明写清已核对的游戏 Build、范围和尚缺的来源。
