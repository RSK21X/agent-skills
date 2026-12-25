# 建模词汇和模型工厂 API

适用：Three.js 原生 JS / WebGL。运行时在 assets/model-kit。输入尺寸用米，Y up，+Z front，地面中心为根原点。Shape 按局部 XY 平面绘制，挤出轴为 Z，Lathe 围绕 Y。工厂返回普通 THREE.Group，默认位置 (0,0,0)。材质、几何体共享；所有实例不再使用后才调用 kit.dispose()；不要单独 dispose 缓存的 geometry/material。移除 InstancedMesh 时调用自己的 dispose()。

## 现成工厂

| 导出 | 可选参数 | 主要用途 |
|---|---|---|
| storeShelf(kit, opts) | width=1.6,height=1.9,depth=.48,seed=12,accent | 超市货架、盒装/罐装货品（实例化）、层板及标签 |
| displayFridge(kit, opts) | width=1.15,height=2.08,depth=.65,seed=22,accent | 冰柜、玻璃门、饮料、灯带。门组 doorPivot 可绕 Y 旋转 |
| trainBench(kit, opts) | width=1.32,color | 火车、巴士、候车厅座椅，独立 backrest |
| poolLadder(kit, opts) | width=.58,height=1.25,depth=.85 | 泳池不锈钢爬梯；接合实际泳池深度调整位置 |
| streetLamp(kit, opts) | height=3.2,color,warm | 复古公园路灯；灯罩发光但不产生真实照明 |
| tree(kit, opts) | height=2.5,seed=4,leafColor | 低面数风格化园林树木 |
| bumperCar(kit, opts) | color | 碰碰车；有方向盘、扶杆及电杆 |
| offroadBike(kit, opts) | color | 风格化越野摩托；frontWheelPivot、rearWheelPivot 旋转 X |
| retroTicketKiosk(kit) | 无 | 复古售票亭、弧形屋顶、玻璃窗口、柜台、票槽及实例化 TICKETS 招牌 |
| tileFloor（kit 方法） | width,depth,tile,gap,colors,seed | 实例化瓷砖与底层灰缝，顶面 Y=0 |

参数保持合理物理比例。极小尺寸或极端缩放的对象必须复核零件关系。参数范围不是硬性真实工业规格。实际项目用 group.scale 统一缩放。工厂不附游戏控制、碰撞、轮胎物理或复杂骨骼。

## Primitives

调用 createArtKit({seed:42,segments:1}) 得到以下方法，均返回 Mesh（group/instances/tileFloor 除外）。后置 name 可为空。

- material(kind, overrides={})：painted, plastic, enamel, steel, rubber, wood（自带程序化木纹）, fabric, tile, asphalt, glass, glow, water。传入 color/roughness/metalness/emissive/opacity 等 MeshStandardMaterial 属性。默认使用可缓存材质。
- box(w,h,d,material,position=[0,0,0],radius=.02,name='')：圆角盒，半径自动限制至短边 49%。墙/大平面可指定 radius=0。
- cylinder(topRadius,bottomRadius,height,mat,position,radialSegments=20,name)：沿 Y 的圆柱/锥。
- sphere(radius,mat,position,scale=[1,1,1],name)：椭球；适量使用。
- rod(start,end,radius,mat,radialSegments=12,name)：两点之间的圆柱，适合框架、悬挂、支撑。
- tube(points,radius,mat,{radial,segments,closed,name})：沿 CatmullRomCurve3 曲线的管线。急弯要检查自相交。
- lathe(profile,mat,position,segments=24,name)：profile 为 [radius,y] 数组。闭合空心轮胎需末点回到首点；实体端面设 radius=0。
- profile(points,depth,mat,position,bevel=.015,name)：挤出轮廓，points 为 [x,y]，depth 包含 Z 倒角。XY 倒角会向轮廓外伸；应预留尺寸。
- instances(protoMesh, [{position,rotation,scale,color}], name)：原型须处于原点，不读取原型位置/旋转；用共享 geometry/material 和 per-instance color，避免重复 draw calls。若使用 color，请用白色基材。
- rock(radius,mat,position,seed,name)：低面数确定性自然石块。
- group(name,...children)：命名层级。
- tileFloor(opts)：瓷砖群组。

## 从结构选择几何

| 对象 | 先做的轮廓 | 可见次级结构 |
|---|---|---|
| 车辆 | 长/宽/高、轮距和轴距、一个挤出或分段曲面车身 | 轮胎、轮毂、内圈、车门或车架、车灯，运动部件 pivot |
| 建筑 | 墙、柱、门窗洞口、屋顶轮廓 | 窗框、墙裙、门槛、檐口、窗台、门把手、屋顶排水 |
| 火车 | 车厢宽度、圆弧车顶、窗带、底盘 | 车厢连接、通道、扶手、行李架；窗户不要被实体墙遮住 |
| 商店 | 功能区域和行走路线。实物尺度 | 货架层板、商品颜色分组、价签、冰柜门封、店招、收银台 |
| 游乐设施 | 能辨认的机械结构、承重支架、座位和轨道走向 | 安全杆、接合件、轮毂、售票亭；运动轴清晰 |
| 自然景观 | 地形轮廓和远处高低差 | 岩石不规则形体、植被簇、地面纹理，不逐棵独立复杂建模 |

用三层细节：整体体积 / 功能零件 / 近看微细节。每层都是视觉需要而非机械数量指标。要能在灰模截图中判断身份。玻璃窗使用薄透明面和框架，勿让不透明墙封住；需要穿窗看到室外时必须留洞。大面积地板避免逐砖单 Mesh。

## 小型自定义工厂示例

```js
function makeKiosk(k) {
  const body=k.material('painted',{color:0xe7d9bc});
  const roof=k.material('enamel',{color:0xbb7659});
  const trim=k.material('steel');
  const g=k.group('kiosk');
  g.add(k.box(1.5,.92,.9,body,[0,.46,0],.025));
  for(const x of [-.69,.69])for(const z of [-.39,.39])
    g.add(k.rod([x,.9,z],[x,2,z],.045,trim));
  g.add(k.box(1.72,.12,1.12,roof,[0,2.02,0],.035));
  g.add(k.box(1.64,.065,1.02,k.material('wood'),[0,.96,0],.018));
  return g;
}
```

遍历多个资产前，先在真实游戏相机下看一个。若轮廓不清晰，优先调整比例与结构而不是增大灯光或加后处理。
