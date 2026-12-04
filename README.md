# CK3 领地工作台

在《十字军之王 III》中规划领地时，用这份中文离线工作台查区划、建筑和商品供货。可以先看某栋建筑升一级能多得什么，也可以从想要的效果反查哪些建筑能提供它。

**[下载轻量离线版 HTML](https://github.com/apo-so/ck3-domain-workbench/releases/latest/download/CK3-Domain-Workbench.html)** · [下载完整版](https://github.com/apo-so/ck3-domain-workbench/releases/latest/download/CK3-Domain-Workbench-full.html) · [接手开发](BUILDING.md) · [发行记录](https://github.com/apo-so/ck3-domain-workbench/releases)

下载后双击 `CK3-Domain-Workbench.html`，用近期版本的 Edge 或 Chrome 打开即可。轻量版约 2.63 MB，数据和界面都在同一个文件里，断网也能使用。

![磨轮匠的建造条件、两档采矿税和石料供货](assets/grindstone.png)

## 可以怎样查

- **准备建造**　从常规或特建区划进入主建筑、附属建筑，切换等级，查看造价、工期、宿主门槛和生效条件。城堡地产区可以直接比较各宿主等级开放了哪些附属建筑。
- **想知道供货值不值得**　磨轮匠 I 的采矿税取决于伯爵领持有者政体。每供 10 单位石料，还可使此处地产的工匠税提高 2%。调整政体和供货份数，能分别看到两项收益如何变化。
- **在游戏里看到了一个名字**　搜“圣饰门楼”可以直接进入宗教圣迹 II 级，点“与上一级比较”查看升级增量。也可以点击带箭头的效果名称，查其他来源并返回建筑详情。

## 数据范围

首版收录 **352 个区划、906 条建筑链、3,594 个不同建筑等级**。同一栋建筑可从不同宿主进入。以 CK3 1.21.1（Florin）为资料范围，基础数据来自 Build 26928163；城堡、烧炭厂、香料货栈等已复核的条目和规则按 Build 27064095 更新，其余条目继续沿用基础数据。

页面按你选择的文化、教义、政体和供货量试算。它不会读取存档；剩余空槽等存档状态需在游戏里确认。原版未写明供货叠加上限的条目会说明试算口径。

## 反馈

如果某个数字与游戏里看到的不同，请在 [Issues](https://github.com/apo-so/ck3-domain-workbench/issues) 留下区划、建筑、等级和游戏 Build；涉及条件收益时，再附上所选政体、供货份数或截图。

## 从源码构建

在仓库根目录运行 `python build.py` 或双击 `build.cmd`，即可同时生成完整版和轻量版。[构建、数据入口与回归说明](BUILDING.md)

[游戏版本与数据更新](DATA-UPDATES.md)提供从原版定义追到界面试算的城堡毛皮禁令案例，以及升级到新 Build 时的核对顺序。
