# 来源、集成方式及许可

本技能不是第三方仓库的完整镜像。保留经审阅的可执行代码，结合精简原创工厂、预览与验收流程，减少重叠上下文与依赖。上游精确版本：
- Amon20044/threejs-skills (MIT), commit 62a308ab61b77c56de471c58d1bbdb9b6144cc76. https://github.com/Amon20044/threejs-skills 。实际原样引入 kit/core/rng.js 为 assets/model-kit/vendor/rng.mjs；保留 Amon/mshumer MIT 许可证。几何工具的倒角限制、倒角厚度、旋转体方法参考其 hard-surface-kit；原创组合工厂和预算。保留 runtime vendor 的 LICENSE-amon.txt。
- majidmanzarpour/threejs-game-skills (MIT), commit 8286774b22a2566bf894dbc825825c16921866af. https://github.com/majidmanzarpour/threejs-game-skills 。整合 AAA Graphics 的轮廓、功能组件、材质灯光与实际游戏截图得分方法，改写为快速可执行工作流；没有复制全套 director 和生成 API。
- CloudAI-X/threejs-skills (MIT), commit 0e181866f095b5f06d005133876e926515390d95. https://github.com/CloudAI-X/threejs-skills 。核对几何、材质、纹理、灯光、渲染规范，适配原生 Three.js 项目；不复制整套文档。
- img2threejs/img2threejs (Apache-2.0), commit 0c0c49bc168e648dbaf9c8c080474de0b3a941b6. https://github.com/img2threejs/img2threejs 。抽取参考图→短规格→主形/结构/材质→截图对比的思想；未捆绑完整脚本、插件或付费 API。
- mrdoob/three.js (MIT). https://github.com/mrdoob/three.js 。直接调用项目已安装的官方 RoundedBoxGeometry 和 RoomEnvironment，包括标准几何与材质；不复制 Three.js 本体。保留项目对应 npm 包许可证。测试版本 0.186.1。

上游许可证见 licenses/。许可证保留并非对整个新工具包质量的背书。生成内容是原创模型；不复制上游示例游戏中的美术、关卡和品牌资产。接入真实资产须记录各自许可、来源及商用/再分发条件，并在交付时保留声明。
