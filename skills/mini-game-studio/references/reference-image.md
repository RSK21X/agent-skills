# 参考图重建（轻量化）

借鉴 img2threejs 的结构优先、分阶段、证据验收方法；这里不启动外部 img2threejs CLI，不要求每个模型运行完整雕刻流程。复杂人物或高写实精确模型超出默认工厂能力时，说明限制。单图不能恢复不可见面和精确尺度，明确合理推断。

## 小型资产规格

给定可观察图像或文字需求，在编码前写短规格（JSON 或.md），只记录必要信息：
```json
{
  "asset":"retro-shop-fridge",
  "style":"stylized-realistic",
  "boundsMeters":[1.15,2.08,0.65],
  "origin":"bottom-center,+Z front",
  "camera":"game front 3/4",
  "critical":["tall cream cabinet","angular glass door","five shelves","cold white light strips","beige-green bottle rows"],
  "parts":[["cabinet","box",0],["doorPivot","group",1],["bottles","instances",2]],
  "materials":["enamel","steel","glass","glow","plastic"],
  "unknown":["rear face assumed plain"],
  "budget":"mobile"
}
```

只给主视角尺寸估计；若参考图有多角度，优先对照正/侧/三分之四。不要给低成本模型一个超长图像说明。

## 逐步生成

1. 判断目标是物件、建筑、场景还是角色。提取尺寸比例、轮廓和 5–8 个可区别身份的特征，标明必须可见的功能零件。
2. 建主形，灰模从主视角审查宽高比例、外轮廓及地面接合；不通过先改体积。
3. 添加名称明确的结构和运动 pivots。用 kit 工厂/几何原语；缺失部分做一次专门工厂。不要反复重写相同组件。
4. 材质、倒角、纹理/标签。先在一致灯光下对比轮廓和材质，再调最终游戏场景。标出低置信度区域。
5. 最终截两张：运行中的目标相机、单体三分之四或侧面；逐条核对 critical 特征。任一必须特征失败即未通过，不能用总体评分掩盖。
6. 只修改最差的 1–3 项。默认最多两轮。预算内仍不够时明确哪些部分需更强视觉模型、多视角图或外部模型辅助。

如果参考图模型在局部非常复杂但实际游戏占屏很小，则主动以主要剪影和颜色区分细节，节省面数。仅当用户要求或批准时使用联网/付费外部生成服务。
