# Task 9：气运值系统

## 任务内容

- 云函数 `updateFortuneValue`：更新气运值
- 规则实现：
  - 自己浇水 +1~3
  - 气运值衰减：每 20 分钟 -1，直到归零
- 前端 `store/fortune.ts`：气运值状态
- 前端 `hooks/useFortuneDecay.ts`：定时器衰减逻辑
- 首页顶部显示当前气运值（带动态效果）

## 气运值获取规则

| 来源 | 数值 |
|---|---|
| 自己浇水 | +1~3 |
| 广告浇水 | +3~5 |
| 给好友浇水 | +1~3 |
| 好友给自己浇水 | +1~3 |

## 衰减规则

- 每 20 分钟 -1 气运值
- 直到归零
- 服务端计算衰减（基于 lastDecayAt 时间戳）
- 客户端本地也有定时器做乐观更新

## 涉及文件

- `/cloudfunctions/updateFortuneValue/index.js`
- `/src/api/modules/fortune.ts`
- `/src/store/fortune.ts`
- `/src/hooks/useFortuneDecay.ts`
- `/src/constants/fortune.ts`
- `/src/types/fortune.ts`
