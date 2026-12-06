# Cabin 77

<p align="center">
  <img src="docs/media/hero.jpg" alt="组装完成的小屋：暖橙与蓝绿色墙、窗边夕阳、床、书桌与书架。" width="100%">
</p>

<p align="center">
  <b>一间夕阳小屋，重新拼好。十二个组合，77 个可编辑源文件。</b><br>
  12 个组合 · 77 个源文件 · 41,542 三角面 · 302 张参考渲染 · 382 条提示词 · GLB + Blender + PBR 贴图
</p>

<p align="center">
  <a href="https://mushan-bit.github.io/cabin/"><b>进入小屋 ↗</b></a> ·
  <a href="https://mushan-bit.github.io/cabin-77/">素材库</a> ·
  <a href="https://mushan-bit.github.io/cabin-77/docs/gallery.html">全部源文件</a> ·
  <a href="docs/catalog.md">资产目录</a> ·
  <a href="docs/prompts-modeling.md">建模提示词</a> ·
  <a href="docs/prompts-imagegen.md">生图提示词</a> ·
  <a href="https://github.com/MuShan-bit/cabin-77/releases">完整素材包</a>
</p>

<p align="center">
  <img alt="77 个资产" src="https://img.shields.io/badge/assets-77-c4622d?style=flat-square">
  <img alt="41,542 三角面" src="https://img.shields.io/badge/triangles-41%2C542-2e6b64?style=flat-square">
  <img alt="382 条提示词" src="https://img.shields.io/badge/prompts-382-dfae58?style=flat-square">
  <img alt="glTF 2.0" src="https://img.shields.io/badge/glTF-2.0-87b7a2?style=flat-square">
  <img alt="Blender 5.2" src="https://img.shields.io/badge/Blender-5.2-241c16?style=flat-square">
  <img alt="CC BY 4.0" src="https://img.shields.io/badge/license-CC%20BY%204.0-6b7f6a?style=flat-square">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a>
</p>

---

## 这是什么

把一间暖色小屋，重新拼好。

先看组合，而不是清单。参考插画里的每一样东西——橙色墙、百叶帘、深蓝被子、电竞椅、每一本书、灯带、薄玻璃——都先用严格正交的多视图参考图提取，再依据写明的建模提示词在 Blender 里重建。每份提示词都规定了三角面上限、部件拆分、必须补出的隐藏结构、排除项与验收要求。

最终是 **一间组合完成的小屋，按十二个可拆解的组合呈现**：完整的床、完整的书架、椅子、完整的壁画、完整的窗、洞洞板、桌子、门、床上的小书台、闹钟、地毯与小屋外壳。**77 个文件是零件架，不是标题**：25 本书归入同一类替换，6 段灯带分成两组灯带，素材库按这个口径诚实计数。

素材库可以：

- 任意组合都可**拆开 / 拼合**；左侧看模型，右侧看零件清单。
- 在 3D 视图或零件列表中**选中部件**，再换成同类的原始模型——书、植物与花盆、收纳盒或文件夹。
- 完整的窗可以**开合百叶帘**，窗台与窗外城市保持不变。
- 十二个组合都能单独打开，逐件查看 77 个原始模型。

**[进入完整小屋体验 ↗](https://mushan-bit.github.io/cabin/)** —— 配套 Three.js 网站；源码在 **[MuShan-bit/cabin](https://github.com/MuShan-bit/cabin)**。

过程仍然全部公开：**382 条提示词**、**302 张提取参考图**、77 条建模提示词、可机读目录，以及逐件的五视图 QC 接触表。

**语言说明：** 提示词保留中文原文（这套素材的生产语言）。网站支持 EN / 中文切换；资产名为中英双语；几何、面数预算与交付要求不受语言影响。

## 包含什么

| 内容 | 说明 |
|---|---|
| **12 个组合** | 完整的床 · 完整的书架 · 椅子 · 完整的壁画 · 完整的窗 · 洞洞板 · 桌子 · 门 · 床上的小书台 · 闹钟 · 地毯 · 小屋外壳。 |
| **77 个源文件** | E001–E077 室内道具。每个文件均提供 **GLB**（贴图内嵌）与 **Blender 5.2 .blend**；书与灯带按设计拆成独立文件。 |
| **302 张参考渲染** | 长边 720 px 的 WebP；原始分辨率 PNG 在 Release 素材包中。含原角度提取与正交正/右/顶视图。 |
| **382 条提示词** | **77** 条建模提示词 + **305** 条生图提示词，一条请求一个文件，可直接复制。 |
| **93 个贴图文件** | 有独立贴图的资产提供散图；GLB 内部已嵌入所用贴图。 |
| **五视图接触表** | 每件一张 QC 图，例如 <code>assets/models/E025/E025_views.jpg</code>。 |
| **组合小屋** | 完整 GLB（41.2 MB）+ Blender 源文件（39.6 MB）+ 3.7 MB Web 版，77 个文件合为一个场景；素材库会把十二个组合拆成各自的原始零件。 |
| **catalog.json** | 全部资产、面数、预算、文件路径、参考图与提示词路径。 |

总计：**交付 41,542 三角面，上限 43,792（94.9%）**；房间约 **5.8 × 5.8 × 3.3 米**。

## 快速开始

### Blender

直接打开任意 <code>.blend</code>，或导入 GLB：

    import bpy
    bpy.ops.import_scene.gltf(filepath="assets/models/E025/E025.glb")

Blender 文件为 Z 轴向上，单位是米；GLB 按 glTF 规范转为 Y 轴向上。原点位于落地接触点并在平面内居中，因此大多数资产在 Three.js 里直接放在 Y = 0 即可。

### Three.js

    import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

    const gltf = await new GLTFLoader().loadAsync("assets/models/E025/E025.glb");
    gltf.scene.position.y = 0;
    scene.add(gltf.scene);

### 任意 Web 页面

    <script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer/dist/model-viewer.min.js"></script>
    <model-viewer src="assets/models/E025/E025.glb" camera-controls auto-rotate></model-viewer>

### 房间，而不是清单

<p align="center">
  <img src="docs/media/assembled-window.jpg" alt="组合完成的 Cabin 77 小屋：床、夕阳窗、书桌、搁板与灯带在同一场景中。" width="100%">
</p>

完整体验在 **[mushan-bit.github.io/cabin](https://mushan-bit.github.io/cabin/)**：一个可交互的 Three.js 小屋，能查看道具、打开窗帘、看不同时间的窗景。这个仓库保留源文件与组合场景：

- <code>assets/scene/cabin-assembled.glb</code>：41.2 MB 完整模型，443 节点、359 个网格、214 个材质，贴图内嵌。
- <code>assets/scene/cabin-assembled.blend</code>：39.6 MB Blender 5.2 场景，保留相机与灯光；贴图已打包。
- <code>assets/scene/cabin-web.glb</code>：3.7 MB Web 版，用于素材库与配套小屋网站。

**[素材库](https://mushan-bit.github.io/cabin-77/)** · **[全部源文件](https://mushan-bit.github.io/cabin-77/docs/gallery.html)** · **[完整小屋](https://mushan-bit.github.io/cabin/)** · **[小屋源码](https://github.com/MuShan-bit/cabin)** · [GLB](assets/scene/cabin-assembled.glb) · [Blender](assets/scene/cabin-assembled.blend)

需要干净原点、逐件材质与可编辑拓扑时，使用单件资产；想看完整组合而不是零件清单时，从素材库开始。

## 浏览素材

**[素材库](https://mushan-bit.github.io/cabin-77/)** 展示十二个完整组合：可拆开、选中部件并换成同类原始模型；完整的窗还能开合百叶帘。**[源文件浏览器](https://mushan-bit.github.io/cabin-77/docs/gallery.html)** 则是零件架：搜索、分类筛选、逐件 3D 预览、参考图与提示词复制。

| 分类 | 数量 | 三角面 |
|---|---:|---:|
| 建筑与环境 | 15 | 2,480 |
| 家具与床品 | 10 | 13,714 |
| 电子与装饰 | 11 | 11,226 |
| 植物与容器 | 6 | 8,930 |
| 收纳与文件 | 4 | 872 |
| 灯带 | 6 | 720 |
| 独立书籍 | 25 | 3,600 |
| **合计** | **77** | **41,542** |

逐件明细（预算、实际面数、GLB / BLEND / 接触表 / 提示词链接）见 **[docs/catalog.md](docs/catalog.md)**。

<p align="center">
  <img src="docs/media/sheet-example.jpg" alt="E025 电竞椅的五视图接触表。" width="760">
</p>

<p align="center"><sub>每件资产都有一张五视图 QC 接触表。图为面数最高的道具 E025。</sub></p>


## 提示词怎么用

整套素材分两轮完成，两轮提示词都按请求公开。

### 1 · 提取：305 条，302 张成图

77 件室内资产各自请求一张原角度提取图，加三张严格正交视图：**正视**（相机在 −Y）、**右侧视**（相机在 +X）、**顶视**（相机在 +Z）。每条提示词固定物体的 W:D:H 比例，禁止透视，要求真实 RGBA 背景，并列出必须移除的遮挡物。E015（地面）只有一张平面贴图，不生成三视图。

    任务：E001「房间灰色承重底座」；只输出这个目标的一张独立图。
    本次只输出 1 张正视图：相机位于局部 -Y 轴，沿 +Y 方向水平看向物体……
    必须使用严格正交投影（orthographic projection），绝对没有透视或近大远小……
    必须排除：木地板图案、墙、踢脚线、床、地毯、家具、发光灯带……

完整文本见 **[docs/prompts-imagegen.md](docs/prompts-imagegen.md)**；单条请求在 <code>prompts/imagegen/</code>。

### 2 · 建模：77 条

每条建模提示词都是一份生产任务书，而不是一句话描述。包含任务目标、参考输入、明确的部件拆分、必须存在的隐藏/承重结构、**LOD0 三角面上限**、UV 与材质规则、编号执行步骤、排除项，以及交付与验收清单。

预算从 **48 面**（踢脚线）到 **5,500 面**（电竞椅）；实际总量 **41,542 面**。

    ### 任务目标
    只建模 E025「黑色电竞椅」，交付可用于 Blender 制作及 Three.js 游戏场景的独立资产，支持 360° 观察。
    ……
    4. 最终 LOD0 硬上限为 **5,500 tris**。按导出后三角形统计，包含脚轮、扶手、升降柱……

完整文本见 **[docs/prompts-modeling.md](docs/prompts-modeling.md)**；单件任务在 <code>prompts/modeling/E025.md</code>。

### 参考集里的已知缺口

- **E011：** 只渲染了正视图；原角度、右视、顶视三条提示词已写好但未出图，仍在仓库内并标注为未渲染。
- **E015：** 按设计只有一张完整木地板平面贴图，没有四视图。
- 多数生图结果落在**白底**而非要求的透明通道；这里按实际交付原样发布，不做抠图修饰。

## 制作流程

1. **读房间。** 一张 1536 × 1024 参考插画，拆成 77 件（建筑 15、家具 10、电子 11、植物 6、收纳 4、灯带 6、书 25）。
2. **四视图提取。** 305 条生图提示词，得到 302 张图；严格正交、每件固定 W:D:H。
3. **按任务书建模。** 77 条提示词，一件一个 Blender 资产，各自有面数上限与明确排除项。
4. **QC。** 每件五视图接触表；从导出 GLB 统计实际三角面，与预算对照；检查材质与贴图。
5. **组装。** 合成 Blender 场景；导出 3.7 MB 整屋 Web 版用于在线查看。

更完整的技术说明（坐标约定、提示词结构、QC 流程）见 **[docs/pipeline.md](docs/pipeline.md)**。

## 仓库结构

    cabin-77/
    ├─ assets/
    │  ├─ models/E001 … E077/     GLB、BLEND、贴图、五视图接触表
    │  ├─ imagegen-web/E001 …/    302 张 Web 参考渲染
    │  ├─ thumbs/                 画廊方形缩略图
    │  ├─ scene/cabin-assembled.glb   41.2 MB 组合模型
    │  ├─ scene/cabin-assembled.blend 39.6 MB Blender 源场景
    │  └─ scene/cabin-web.glb         3.7 MB Web 版
    ├─ prompts/
    │  ├─ modeling/E001.md …      逐件建模提示词
    │  └─ imagegen/E001/…         逐张生图提示词
    ├─ docs/
    │  ├─ overview.html           组合小屋：拆解、植物、书籍、中英切换
    │  ├─ gallery.html            全部 77 个源文件
    │  ├─ imagegen.html           参考图墙
    │  ├─ assets/i18n.js          EN / 中文界面切换
    │  ├─ catalog.md              自动生成的逐件目录
    │  ├─ pipeline.md             技术说明
    │  ├─ prompts-modeling.md     77 条建模提示词合集
    │  └─ prompts-imagegen.md     305 条生图提示词合集
    ├─ tools/                     构建与校验脚本
    ├─ catalog.json               机读清单
    ├─ reference_scene.png        原始参考图
    ├─ README.md / README.zh-CN.md
    └─ LICENSE / LICENSE-MIT / NOTICE.md

## 数据与脚本

<code>catalog.json</code> 是画廊与目录页的唯一数据源。每条记录包含中英文名、分类、难度、面数预算与实际面数、GLB 统计、文件路径、可用参考图与提示词路径。

在仓库根目录重新生成：

    python3 tools/build_data.py    # catalog.json、docs/catalog.md、拆分提示词、缩略图
    python3 tools/build_site.py    # docs/assets/catalog.js
    python3 tools/verify.py        # 文件、链接与计数校验

需要 Python 3.10+ 与 Pillow。<code>build_data.py</code> 以发布后的资产树为输入；<code>tools/build_web_previews.py</code> 另外需要原始全分辨率生图 PNG（见 Release 素材包）。

## 已知限制

- **不是开箱即用的完整游戏内容。** 这些是静态、未绑定骨骼的道具。不提供碰撞体、LOD、光照贴图或引擎导入配置。
- **尺度是近似值。** 尺寸来自参考图与设计比例，不是实测。房间是约 5.8 米的风格化微缩场景，不是真实公寓。
- **来源与生成方式。** <code>reference_scene.png</code> 作为视觉任务书提供，其上游来源未在本仓库记录。模型与渲染由生成式图像模型在人工指导下配合 Blender 完成，详见 [NOTICE.md](NOTICE.md)。
- **隐藏结构是推断的。** 底部结构、被挡书边、墙体固定件均为设计假设，已写入提示词。若从原相机看不到的角度拆卸，可能发现缺口。
- **提示词是中文原文。** 未做全文翻译；资产名中英双语以便检索。

## 许可

- **模型、贴图、渲染、参考图、提示词与文档：** [CC BY 4.0](LICENSE)。
- **脚本与画廊代码：** [MIT](LICENSE-MIT)。

允许使用、修改与再分发，包括商业用途，但需署名。可直接使用：

> “Cabin 77” by MuShan — https://github.com/MuShan-bit/cabin-77 — CC BY 4.0。

再分发资产时请保留署名，不要暗示原作者背书。AI 生成内容按现状提供，不承诺不侵权。来源与披露见 [NOTICE.md](NOTICE.md)。

## 制作说明

- **概念、提示词、建模、QC 与组装：** MuShan（[@MuShan-bit](https://github.com/MuShan-bit)）。
- **工具：** Blender 5.2 LTS、Khronos glTF I/O、Cycles、Apple silicon；生图按原始生产记录使用 gpt-image-2.5。
- **网页：** 画廊使用 [model-viewer](https://modelviewer.dev/)；无需构建、无追踪。
- **这间屋子：** 一面暖橙墙、一面蓝绿色墙，以及一扇永远停在日落前五分钟的窗。

如果你用它做了什么，欢迎开 issue 给我看。
