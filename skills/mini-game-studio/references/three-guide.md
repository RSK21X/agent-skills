# Three.js 建模指南

目标：用较少的上下文生成轮廓准确、细节清楚、风格统一且移动端可运行的原创模型。优先复用已验证的代码。在已有游戏中只改用户指定的模型、场景或画质，不擅改玩法和 UI。

## 1. 选择范围（只读需要的资料）

- 建模/外观升级：先看 [建模词汇和工厂 API](modeling.md)，选择现有工厂或组合几何体。执行 [建模验收](visual-qa.md)。
- 全场景：再看 [场景和材质规范](art-direction.md) 的对应风格和环境。
- 参考图建模：再看 [参考图重建流程](reference-image.md)。如果没有图，用简短规格，不要求用户先提供图。
- 移动端/性能/离线：读 [性能和交付](mobile.md)。
- 仅需来源或兼容问题：读 [来源与许可证](sources.md)。不必读完整上游仓库。

## 2. 快速启动

先检查现有 Three.js 版本、加载方式、项目路径及目标设备。沿用现有栈。默认 WebGLRenderer / WebGL2，不将现有项目升级成 WebGPU。默认不使用外部模型、付费 API、网络纹理或大型后处理；用户允许时才选其它资产路径。

设 SKILL_DIR 为本文件上一级的技能根目录。在项目中放入工具包（已有 model-kit 则直接复用或按差异合并）：

```sh
python3 "$SKILL_DIR/scripts/copy-kit.py" /path/to/game
```

复制后的模块仅依赖项目当前的 `three` 和其 addons（验过的版本见 mobile.md）。不要另外复制一个 Three.js 实例。项目用 Vite 等构建器时直接 import；无构建器时用现有版本对应的 import map，确保 `three` 与 `three/addons/` 同源同版本。

```js
import { createArtKit, storeShelf, displayFridge } from './model-kit/index.mjs';
const kit = createArtKit({seed: 42});
const shelf = storeShelf(kit, {seed: 11, width: 1.6});
const fridge = displayFridge(kit, {accent: 0x85b9b6});
fridge.position.x = 1.8;
scene.add(shelf, fridge);
// group names and moving children are stable: fridge.getObjectByName('doorPivot')
```

使用 `--preview` 在临时或空项目生成可旋转的六场景样板，安装匹配的 three 依赖并启动本地 HTTP 服务即可查看：
```sh
python3 "$SKILL_DIR/scripts/copy-kit.py" /path/to/demo --preview
cd /path/to/demo
npm install three@0.186.1
python3 -m http.server 8000
# http://localhost:8000/model-kit-preview.html
```
预览不是游戏模板；把合适的工厂放入实际游戏现有场景。

## 3. 执行顺序（节省 Token）

1. **观察**：现有游戏先截图；新游戏先确定实际游戏相机、主物体和风格。记录 5–8 条必要结构特征，不写长篇策划。指定世界单位与朝向（默认米、Y 向上、地面中心原点、+Z 正面）。
2. **选择**：查工厂 API。重复部件用实例化或复用模型；先做一个代表性资产，再复用种子、缩放、颜色构建同类变体。没有现成模型才新增工厂。
3. **建形**：正确轮廓和体积 > 功能结构（框架、支撑、轮胎、把手、玻璃、接缝）> 倒角和可见细节。禁止把主体用一个方块或圆柱糊弄完成；但墙、地面、结构简单的物件可使用基础几何体。轮廓以实际游戏画面大小为准，不为不可见面堆细节。
4. **着色**：同风格统一材质色板，区分金属、橡胶、木材、塑料、玻璃；先调主光和环境反射，再处理雾、发光、水面。避免用大量 Bloom 代替真实结构。使用 kit 材质和几何缓存；动态材质若需变更则 clone。
5. **组装**：根 Group 在地面中心；运动部件独立命名 pivot（车轮、门、转轴）。模型渲染与物理碰撞分离，复用现有游戏控制。用固定 seed 生成装饰变体。
6. **验收**：渲染实际玩法画面和近景，检查轮廓、比例、身份特征、接触、灯光、移动端以及性能预算。自动检查不是视觉判断。没有浏览器或视觉能力时明确缺少哪项验证，不宣称达标。
7. **收敛**：只修影响最大的问题；默认最多两次视觉修正迭代。达不到要求时记录具体缺陷，而不是继续无限生成。批量复用只需复查变化部分。

## 4. 默认风格与约束

- 适配既有小游戏；没有指定风格时用清晰的风格化 3D（非简单低模占位）、有限配色、材质真实区分。不要硬套微缩风到写实游戏。
- 主体优先、前中远景层次清楚，手机竖屏 390×844 也能辨认。现有 UI、安全区、真实交互不变。
- 默认 mobile 预算只是起始值（160 draw calls / 180k triangles，含渲染统计中各遍绘制）。按设备实测调整；不承诺所有手机 60 FPS。
- 避免大面积高开销透明叠加、动态点光群和每帧分配几何体。真实玻璃/水效果按需升级；默认廉价玻璃水面是近似。
- 禁止在每个项目里重复重新实现工具库。尽可能直接使用工厂和参数。如果现有项目已经有等价 helper，以现有代码为准。
- 避免集中加载所有参考文件。保持外部资产授权和代码许可证；复制 kit 时保留 vendor/LICENSE-amon.txt。

## 5. 验收和交付

使用已有浏览器、截图能力及项目测试。可选脚本（项目须已有 playwright 或明确安装它）：

```sh
node "$SKILL_DIR/scripts/capture.mjs" http://localhost:8000/model-kit-preview.html ./artifacts/qa --ready
node "$SKILL_DIR/scripts/verify-models.mjs" /path/to/game/model-kit
```

对于任意已有游戏不要传 `--ready`，除非已有 `window.__modelKitReady`。需要等待加载或进入游戏状态时用项目自身的测试钩子替代固定延时。记录截图、控制台、实际相机、渲染统计、通过/未通过项；无视觉证据不能判定画质优良。最终告诉用户修改范围、模型与风格、验收结论、性能风险，不冗述过程。
