# Task 10：昼夜系统

## 任务内容

- 前端 `hooks/useDayNight.ts`：
  - 根据当前时间判断：白天(6-18)、黄昏(18-20)、夜晚(20-6)
  - 定时切换
- 场景视觉变化：
  - 白天：明亮天空、正常场景
  - 黄昏：暖色调、渐变天空
  - 夜晚：深蓝背景、树发光效果、星星
- 通过 CSS 变量或 Canvas 背景色切换实现
- UI 层根据时段调整整体色调

## 时段规则

| 时间 | 时段 | 场景表现 |
|---|---|---|
| 6:00~18:00 | 白天 | 明亮天空(#87CEEB)、正常场景 |
| 18:00~20:00 | 黄昏 | 暖色调(#E8956B)、渐变天空 |
| 20:00~6:00 | 夜晚 | 深蓝(#1A1A3E)、树发光、星星、萤火虫 |

## 夜晚特殊效果

- 深蓝天空
- 主树发光
- 星星闪烁
- 粒子变为蓝白色
- UI 柔光

## 涉及文件

- `/src/hooks/useDayNight.ts`
- `/src/utils/time.ts`
- `/src/scene/nodes/BackgroundNode.ts`
- `/src/scene/nodes/TreeNode.ts`
- `/src/styles/variables.scss`（昼夜色调变量）
