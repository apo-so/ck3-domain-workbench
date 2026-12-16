# 从源码生成领地工作台

从仓库根目录双击 **build.cmd**，或运行 `python build.py`（Python 3.10+，仅标准库）。可以断网构建。指定其他输出目录使用 `python build.py --output <目录>`。

| 生成文件 | 用途 |
|---|---|
| dist/CK3-Domain-Workbench.html | 轻量离线版，浏览器用内置 gzip 解压；适用于近期 Edge、Chrome。 |
| dist/CK3-Domain-Workbench-full.html | 完整版，脚本和游戏 JSON 可直接查看。 |
| dist/build-manifest.json | 本次两份文件各自的 SHA-256 和字节数；两份 HTML 都完成后才写入。 |

**日常修改入口**

- 页面骨架和默认深链接在 `src/page.html`、`src/entry.js`。样式在 `src/css/`。目录、搜索、建筑概览、条件试算、反查和专用建筑模块在 `src/js/`。加载顺序由 `src/scripts.json` 定义；基础脚本的分文件保持在同一个经典脚本作用域中。
- `data/game.json` 描述运行数据的组成。目录、宿主、文化等在 `data/catalog/`；全量建筑链、成员与宿主关系在 `data/full/graph/`；逐级效果和条件分别在 `data/full/effects/common/buildings/`、`data/full/conditions/common/buildings/`，文件名对应原版脚本。图片源文件在 `data/images/`，打包时才内嵌。
- `data/rules/` 保存运行适配器用到的供货、作用域和效果解释等数据。`data/versions/27406151/` 保存已按该构建核对的专用数据。行会、城堡及训练场的补充核对范围见 DATA-UPDATES.md。修改同一机制前，核对通用数据和该建筑是否有版本专用规则；两个发行格式只改一次源文件。
- 游戏数据输入是带来源信息的工作台快照。这里负责从快照构建离线产品。更新到新 Steam Build 时，需要先按工程原版核对流程更新数据与作用域证据，再生成页面。
- `$file` 加载单个 JSON；`$merge` 按清单顺序合并等级映射并拒绝重复键；`$image` 内嵌 WebP。添加新分片时在 `data/game.json` 的相应列表登记。JS 声明里的 `/* @json compact 路径 */ null` 在构建时由对应 JSON 生成。不要直接编辑 dist，也不用在历史 HTML 中查找字符串叠补丁。
- 两版从**同一次编译得到的脚本与数据序列**生成。完整版内联，轻量版 gzip 内嵌并按同一顺序加载。源码仓库里不需要旧版 HTML、ZIP、游戏安装目录或 OneDrive。失败后重跑即可；在提交发行前，应按清单核对产物，避免使用中断输出。

**分栏查阅页**

- `src/js/split.js` 负责效果分类、应用与撤销、左侧条件定位、政体和规模对照。与概览共用已有的条件及供货状态。增加新条件时一起检查左侧可选项、右侧收益、互斥规则和反查返回。
- `src/js/training.js` 保留训练场的兵种合计和供货对照。`data/split-icons.json` 提供内嵌图标。`src/css/training.css` 和 `src/css/split.css` 分别处理训练场和共用分栏样式。
- 逐县试算在 `src/js/general-buildings.js` 按目标伯爵领求值。不要把当前地产的选择代入目标县。

**回归**

安装测试依赖示例：`python -m pip install playwright`。默认使用已安装的 Microsoft Edge；已有 Chrome 时可给检查脚本传 `--channel chrome`。

[游戏版本与数据更新说明](DATA-UPDATES.md)包含城堡毛皮的实际数据来源、维护入口和正反用例。

构建本身不需要浏览器或第三方包。浏览器回归使用 Python Playwright 和本机 Edge（可在检查脚本中指定 Chrome）。运行 `python tools/compare_pages.py` 将两份独立 HTML 复制到空目录，断网比对恢复的脚本、数据、样式、初始 DOM 和两个视图中的每个可达建筑等级。迁移验收时可以重复传入 `--reference <旧版.html>`。有意修改功能后，以更新后的预期和真实操作为准，只要求同一次构建的两版保持一致。

运行 `python tools/check_ui.py` 实点桌面与窄屏的目录、分级搜索、比较、供货、条件和反查返回。旧版仅用作可选对照。本地构建与在线 Release 独立；发布时再从已验证的 dist 选择附件。


在仓库根目录运行 `python tools/check_guilds.py --channel chrome`，逐一搜索漆匠行会、陶工行会和药师行会，检查五级工期、造价、区划门槛、用货和产量，进入反查并返回。两种宽度和两个单文件均须通过。
