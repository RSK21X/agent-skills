# JS 库选型

按需选用。以下链接用于查示例和对应版本的文档，不代表项目已安装这些库。先看项目依赖、导入方式、平台和包体限制。已有能力够用就不加库。

## 从任务选工具

|需求|候选与入口|使用边界|
|---|---|---|
|简单接物、拼图、几何交互|原生 Canvas 2D|数个对象直接绘制，测出瓶颈再换渲染器|
|大量精灵、网格变形、滤镜|[PixiJS](https://pixijs.com/8.x/playground/)|复用纹理、图集和网格。检查滤镜与主版本兼容性，限定滤镜区域|
|平台跳跃、关卡、动画状态|[Phaser](https://phaser.io/oss/examples)|先查现有场景、补间、物理插件，示例版本要匹配|
|小体积新项目|[Kontra](https://github.com/straker/kontra)、[LittleJS](https://github.com/KilledByAPixel/LittleJS)|择一试做核心循环，与原生实现比较构建后大小|
|三维探索、材质、模型|[Three.js](https://threejs.org/examples/)|沿用本技能的模型工厂。伪立体插画另看 [Zdog](https://zzz.dog/)|
|主要玩法是单个着色效果|[OGL](https://github.com/oframe/ogl) 或原生 WebGL|已有 Three.js 优先用其材质，避免第二个上下文|
|生成艺术与快速实验|[p5.js](https://p5js.org/examples/)|可提炼算法回现有渲染器，避免重复 draw 循环|
|二维刚体堆叠、弹射、关节|[Matter.js](https://brm.io/matter-js/)|简单圆碰撞先手写。已用 Phaser Matter 时复用现有世界|
|三维刚体和传感器|[Rapier](https://rapier.rs/) 或 [cannon-es](https://github.com/pmndrs/cannon-es)|使用 Rapier 前先实测 WebAssembly 初始化及离线封装。简单移动可用射线与包围盒|
|绳索、软体轮廓|[Verlet.js](https://github.com/subprotocol/verlet-js) 算法示例|先判断是否需要局部受力，纯回弹用弹簧|
|多段奖励、镜头时间轴|[GSAP](https://gsap.com/docs/v3/) 或 [Anime.js](https://animejs.com/)|择一。单次按钮回弹用原生动画，跟随游戏暂停与销毁|
|地图拖拽、缩放|[pixi-viewport](https://github.com/pixijs-userland/pixi-viewport)|校验屏幕到世界坐标转换。手势和物体拖拽分配优先级|
|三维聚焦、环绕过渡|[camera-controls](https://github.com/yomotsu/camera-controls)|镜头控制权在玩家与脚本间切换，禁止同时写相机|
|涂鸦、手写、路径切割|[Rough.js](https://roughjs.com/)、[Perfect Freehand](https://github.com/steveruizok/perfect-freehand)、[Paper.js](https://paperjs.org/)|分别处理手绘轮廓、笔触、矢量运算。固定线条预绘缓存|
|关系图、几何构图|[D3](https://d3js.org/)、[Two.js](https://two.js.org/)|仅在布局或路径是主要玩法时考虑|
|装饰粒子、三维拖尾|[tsParticles](https://particles.js.org/)、[three.quarks](https://github.com/Alchemist0823/three.quarks)|少量粒子先复用精灵，移动端限制透明叠加|
|连续地形和风场|[simplex-noise](https://github.com/jwagner/simplex-noise.js)|固定种子，预计算静态场|
|短促程序音效、音频资源管理|[ZzFX](https://github.com/KilledByAPixel/ZzFX)、[Howler.js](https://howlerjs.com/)|分别用于生成和管理。首次手势解锁音频，限制同一事件并发，静音后保留视觉反馈|

## 组合示例

- 团子可捏可揉：单个团子先用 Canvas 路径与轮廓约束。贴图要随局部形变再选 PixiJS Mesh。只有多个团子要堆叠才考虑刚体代理，避免两套碰撞重复施力。
- 搭楼：Matter.js 算楼块姿态，Canvas 画楼，落地尘土单独播放。结算读取物理状态，禁止用视觉缩放改碰撞体。
- 课堂 PK：两侧独立输入和判分。仅对角色、进度槽做反馈，题干位置固定。短反馈用现有补间即可。
- 庭院探索：Three.js 负责场景，交互物用射线拾取。近看物品时暂停角色移动，退出恢复视角。先用静态碰撞体。
- 小体积创意参考看 [js13kGames](https://js13kgames.com/)。提取输入方式、核心规则和资源复用思路，独立实现。

## 接入检查

1. 先跑一个最小例子。检查目标平台的模块、图形上下文、音频和资源路径。核对具体版本的许可证、署名与分发要求。示例可浏览不代表其素材可复制。
2. 一次输入只提交一次动作。主循环按输入、物理、事件、表现、绘制顺序推进。使用手动更新时关闭库的自动推进。暂停和重玩时清除旧监听、计时器及动画。
3. 比较引入前后的成品字节、首局可操作时间和最忙场景帧耗时。离线单 HTML 禁止运行时外链，断网检查动态导入、字体、纹理、音频与 WASM。未实测不承诺兼容。
