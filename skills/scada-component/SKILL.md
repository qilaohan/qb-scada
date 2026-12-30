---
name: scada-component
description: 为 qb-scada 组态设计器生成可直接导入的 SCADA 设备组件 JSON。适用于用户描述设备、提供设备外观参考或修改组件，需要同时支持 2D 和 2.5D 视图、模拟数据及属性联动的任务。
---

# SCADA 设备组件

只输出一个 UTF-8 JSON 对象。用户需要文件时保存为 *.scada-component.json。不要输出 Markdown、图片、SVG、HTML、代码、URL、连接配置或真实凭据。

画一个独立的设备本体。读数、单位、卡片、管道连线和名称由设计器单独处理。用轮廓、接口、检修面、叶轮等结构表达设备特征。选取接近设备行为的 profile，它决定字段、专属动效和模拟数据。所有类型可再配置主题色、显隐、旋转、呼吸和事件。导入后在设计器内将默认路径换成现场字段。

## 格式

严格使用以下六个字段。format 固定为 scada-component/v1，name 为 1 至 40 字的中文设备名，profile 取下表中的一个，width 和 height 是 80 至 480 的整数像素。layers 按从后向前的绘制顺序排列，最多 64 层。每层是 [形状, x, y, 宽, 高, 材质]，坐标以左上角为原点，横纵轴独立归一化到 0 至 100，允许小数。宽高至少 1，右边和下边不超过 100。主体四周留 5 至 10 个单位用于轴测投影。上下左右接口中心分别对齐轴中点。圆形图层的宽高需补偿画布比例。

材质限定 theme、steel、dark、light、accent。theme 跟随主题色，至少使用一次。静态形状可用 box（箱体）、cylinder（竖向圆筒）、disc（圆盘）、vent（百叶）。设计器自动从一套图层绘制正视和轴测两种效果。至少加入一层以下与 profile 匹配的动态形状，其他动态形状不要混入。

| profile | 动态形状 | 默认属性 |
| --- | --- | --- |
| loopPump、refillPump、wastePump、supplyBlower | rotor | running 启停、frequency 转速 |
| refillTank、sumpPit、artesian | level | level 液位，running 波动 |
| pipePressure | dial | pressure 压力表针 |
| waterActuator | valve | opening 阀门开度 |
| preScreen、fineScreen、pipeStrainer | alarm | blocked 堵塞灯 |
| solenoid、outsideDamper | switch | opened 开关反馈 |
| plateHX | heat | running 换热状态 |

## 示例

{"format":"scada-component/v1","name":"双叶轮增压泵","profile":"loopPump","width":200,"height":150,"layers":[["box",11,79,77,10,"dark"],["box",18,55,57,25,"steel"],["box",4,42,90,12,"steel"],["cylinder",8,20,34,51,"theme"],["cylinder",54,20,34,51,"theme"],["box",8,18,80,12,"theme"],["rotor",12,34,26,32,"light"],["rotor",58,34,26,32,"light"],["box",43,36,10,24,"dark"],["box",46,40,4,6,"light"]]}

生成后检查字段数量、动态层与 profile 对应关系、主题材质和边界。参照结构重新绘制用户指定设备，不要无条件复用示例外形。
