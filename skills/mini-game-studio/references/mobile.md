# 性能和交付

默认 WebGLRenderer / WebGL2 + Three.js 项目现有版本。库在 r186.1 上验证，主要使用长期存在的 Three.js API；旧版须实际测试 addon 路径、PMREM、colorSpace、environmentIntensity、RoundedBoxGeometry 构造参数。不要声明任何未实际验证的版本通过。不因技能而升级用户项目。如过老版本没有该 API，适配或保留已有等效逻辑。

建议起始预算（可按游戏需求变动；包含 renderer.info 计数中的渲染遍数）：

| 档位 | DPR cap | 阴影贴图 | 阴影 | draw calls | triangles |
|---|---:|---:|---|---:|---:|
| economy | 1.15 | 512 | 关 | 100 | 110k |
| mobile | 1.5 | 1024 | 开 | 160 | 180k |
| showcase | 2 | 2048 | 开 | 260 | 350k |

实际测试 390×844 竖屏及游戏目标分辨率；预算只是起点，不代表 FPS。使用真实手机（iOS WKWebView / Android WebView 或目标应用宿主）验证 GPU、纹理限制、触屏和帧时间。WebGL2 不可用时按项目要求提供降级/提示；不得以 WebGPU 自动顶替。小红书内嵌环境有平台约束，由具体交付平台核实。

优化顺序：
1. 用共享几何体/材质、InstancedMesh、批量重复实例，避免每商品/瓷砖一个独立 Mesh。
2. 优先降低阴影投射对象数、阴影图分辨率、内部 DPR；保留关键接触阴影，如无动态阴影可用低成本接触贴片。减少高开销透明层。
3. 近处真实结构、远处低细节模型；不用游戏镜头看不到的高细面数。
4. 不在 render loop 中 new 物体、纹理、几何体或频繁改变材质定义。不逐帧重建 PMREM。纹理保持小且复用。
5. 仅在移除所有使用这些共享资源的组后调用 kit.dispose()。InstancedMesh 自身 instance buffer 单独 dispose；灯光 rig 返回的 dispose() 回收生成环境，不能清理项目原有资源。
6. renderer.info 在渲染后读取。测试 FPS、p95 帧长、掉帧及首次 shader 编译。性能报告要区分软件渲染和真机，不能把截图通过当性能通过。

## 交付限制

默认模型代码不含大型二进制纹理，木纹使用程序化 DataTexture。预览依赖本地 node_modules/three，不能双击文件 URL 离线直接运行。现有 Vite 等项目采用原有构建产物部署。单 HTML 离线需求：用现有构建器或 esbuild/rollup 把 Three.js 与 kit 打包为内联脚本（保留第三方许可证），内嵌所有需要的资产，不留 CDN、外部素材、import map 到 node_modules。实际用断网浏览器打开 HTML 测试。没有用户要求单 HTML 时，不强行改变项目架构。
