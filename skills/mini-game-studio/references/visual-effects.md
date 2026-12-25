# 视觉与交互

先描述一次操作的起点、峰值和结束画面。选一个主要反馈，按需加辅助反馈。只查当前效果，保留原有美术风格。优先在实际游玩尺寸判断。

## 界面与引导

在 [Interface In Game](https://interfaceingame.com/) 或 [Game UI Database](https://www.gameuidatabase.com/) 查看同方向、同输入方式的案例。观察视线落点、手指遮挡、操作层级和状态变化。用自己的构图与素材实现。图标选择见 [交互与反馈](play.md)。

|玩家问题|检索词|实现与检查|
|---|---|---|
|第一步点哪里|Game Onboarding / Diegetic UI|把线索放到可操作物上，如门缝透光。首次操作后取消提示|
|怎么边玩边看进度|Mobile Game HUD|用轮廓槽显示收集状态，保留精确计数需要的数字|
|去哪里继续|Level Selection Map|用路标、脚印和未开启的门区别状态，检查灰度下仍可辨认|
|双人抢答谁得分|Split Screen Game UI|反馈出现在对应一侧，中央题目不抖动。并发输入不得串区|
|奖励怎么到账|Game Reward Popup / Victory Screen|奖励从来源飞向目标槽，再显示重玩入口。跳过动画不能漏发或重复发奖|

## 手感

看 [缓动曲线](https://easings.net/) 选固定时长的动作，看 [弹簧参数演示](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/) 调连续受力。以下为试调起点。

|需要的感觉|检索词|先做什么|
|---|---|---|
|按下有阻力|Squash and Stretch|以接触点为支点压缩，横向略扩。保持命中区域稳定|
|松开有弹性|Overshoot / Spring Dynamics|固定动画从 0.94 回到 1.04 再归 1。可连续拖动时保留松手速度，阻尼控制余震|
|起跳有力|Anticipation|输入立即响应，视觉蓄力放在按住阶段，不能推迟判定|
|尾巴有重量|Follow Through / Secondary Motion|末端滞后根部，停下逐节收敛|
|命中明确|Hit Stop / Screen Shake|单人可试 40 毫秒局部停顿。竞技计时照常，仅震动场景层，减少动态效果时关闭|
|连击升级|Game Juice|逐级增强亮度、粒子或音高，设上限，避免遮住下一目标|

例：团子落地时底边贴住地面，先压扁再拉长，最后回到原形。五官跟随表面，影子随离地距离变淡。用慢放检查穿地、五官漂移、连续点击缩放累积。若只在捏住的位置变形，转查 [软体轮廓](game-algorithms.md)。

## 镜头与着色器

- 横向移动用 Camera Dead Zone 与 Look Ahead。主角在小范围内移动时镜头保持稳定，持续前进时给前方更多视野。掉头时平滑过渡。
- 第三人称镜头先确定观察点，再检查观察点到相机之间的遮挡。遇墙缩短距离，离墙逐渐恢复。检查窄门、急转弯和贴墙。
- 第一人称先用环境尺度、前景遮挡、声源与移动视差表达空间。默认弱化晃动。列车经过时可先让光带扫过车厢，再露出窗外地标。

|效果|检索词|低成本起点|
|---|---|---|
|水波、折射|Ripple Shader / Refraction|局部偏移纹理采样坐标，波环按距离衰减|
|水滴融合|Metaballs / Marching Squares|少量圆形场叠加，阈值生成轮廓，限制计算区域|
|果冻、风吹草地|Vertex Displacement / Vertex Animation|用网格顶点权重固定底部，顶部位移|
|林间光、雾|God Rays / Volumetric Fog|先试渐变光片和距离雾，移动端测透明叠加|
|霓虹、残影|Bloom / Motion Trails|预绘光晕，缓存少量历史位置|
|消散、旧电视|Dissolve / CRT / Pixelation|噪声阈值或降低场景采样分辨率，排除题目和控件|

从 [PixiJS Filters](https://pixijs.io/filters/examples/)、[Three.js 示例](https://threejs.org/examples/)、[The Book of Shaders](https://thebookofshaders.com/)、[Shadertoy](https://www.shadertoy.com/) 查原理。先在单个对象验证，再测满屏。关掉特效后，目标、碰撞与成败仍须清晰。
