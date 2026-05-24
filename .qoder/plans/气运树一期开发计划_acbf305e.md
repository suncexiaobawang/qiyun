# 气运树微信小程序 · 一期开发计划

## 技术栈
- 前端：Taro 4.x + Vue3 + TypeScript + Pinia
- 后端：微信云开发（云数据库 + 云函数 + 云存储）
- 渲染：单 Canvas + Scene 场景树 + Node 节点系统

---

## Task 1：项目初始化与基础配置

- 清理旧项目文件，使用 `taro init` 创建 Vue3 + TypeScript 模板项目
- 配置 `project.config.json`（AppID: `wx5de01dd0132af1b7`）
- 配置 Pinia 状态管理
- 配置 SCSS 全局样式、主题变量
- 建立项目目录结构（按框架文档的精简版）

产出：可运行的空白小程序项目

---

## Task 2：云开发环境搭建与数据库设计

- 开通微信云开发环境，记录环境 ID
- 创建云数据库集合：
  - `users` — 用户信息（openid, nickname, avatar, createdAt, lastLoginAt）
  - `user_trees` — 用户气运树（userId, treeType, level, exp, growthRounds, status, createdAt）
  - `tree_config` — 树种配置表（type, name, description, fortune, image, growthConfig）
  - `water_records` — 浇水记录（userId, treeId, count, round, date, fortuneResults）
  - `daily_fortune` — 每日主运（userId, date, mainFortune, fortuneCombination, description）
  - `fortune_values` — 气运值记录（userId, value, lastDecayAt）
- 编写 `config/env.ts` 环境配置

产出：云数据库集合创建完成，前端可连接云环境

---

## Task 3：用户系统与登录流程

- 云函数 `login`：获取 openid，创建/更新用户记录
- 前端 `services/userService.ts`：登录调用、用户信息获取
- 前端 `store/user.ts`：Pinia 用户状态管理
- 前端 `pages/index/index.vue`：登录页（简单欢迎页 + 登录按钮）
- 本地缓存 token/openid 管理

产出：用户可登录，云数据库有用户记录

---

## Task 4：树种配置与绿植获得系统

- 云数据库 `tree_config` 初始化 5 种树数据：
  - 福气树、财运树、桃花树、顺利树、事业树
  - 每种树含：名称、运势属性、10 级成长配置（所需轮次、缩放比例）
- 云函数 `getTreeConfig`：获取树种配置列表
- 云函数 `acquireTree`：新用户随机获得第一棵树（写入 user_trees）
- 前端 `services/treeService.ts`：获取树配置、获得树
- 前端 `store/tree.ts`：当前树状态管理
- 前端 `types/tree.ts`：树相关类型定义

产出：新用户登录后自动获得一棵随机树

---

## Task 5：首页布局与基础 UI

- 首页 `pages/home/index.vue` 基础布局：
  - 顶部信息栏（用户信息、气运值显示）
  - 中央场景区域（Canvas 占位，先显示树的静态图片）
  - 今日主运展示区域
  - 浇水操作按钮区域
  - 底部导航栏
- 全局样式：疗愈风格、低饱和度、柔和配色
- 通用组件：Button、Modal、Loading

产出：首页有完整 UI 框架，能显示当前树的状态

---

## Task 6：浇水系统核心逻辑

- 云函数 `waterTree`：
  - 记录单次浇水
  - 返回随机运势结果（福气/财运/桃花/顺利/事业，带权重）
  - 判断是否完成一轮（5次）
  - 完成一轮则增加成长值
- 前端浇水流程：
  - 点击浇水按钮 → 播放水滴动画 → 树弹性反馈 → 弹出运势 icon
  - 进度显示：当前轮次 第 X/5 次
  - 每日免费 1 轮，广告追加（一期先预留接口，暂不接入广告 SDK）
- 前端 `hooks/useWatering.ts`：浇水逻辑 Hook
- 前端 `store/tree.ts`：更新浇水状态和成长值

产出：用户可完成 5 次浇水，获得随机运势，树获得成长

---

## Task 7：生长系统

- 云函数 `getTreeGrowth`：获取树的成长状态
- 成长规则实现：
  - 10 级，每级需要不同成长轮次
  - 有效轮次 = 完成 5 次浇水
  - 枯萎规则：连续 3 天未浇水进入枯萎状态
  - 恢复：连续 3 轮浇水恢复（不计成长）
- 树的视觉表现：
  - 不同等级显示不同尺寸/阶段的树的图片
  - 枯萎状态：黄叶效果（CSS 滤镜或切换图片）
- 前端：树的状态根据 level 动态渲染

产出：树能根据浇水轮次升级，有枯萎和恢复机制

---

## Task 8：主运系统

- 云函数 `generateDailyFortune`：
  - 输入：5 次运势结果
  - 运势组合判定（平顺/小旺/双喜/大旺/极盛）
  - 生成主运标题 + 文案（积极心理暗示，非算命）
  - 存入 daily_fortune 集合
- 主运文案库：按运势类型和组合等级准备文案模板
- 前端展示：
  - 完成一轮浇水后弹出主运卡片
  - 主运标题 + 文案 + 场景光效变化
  - 卡片可关闭，当天再次进入仍可见

产出：每完成一轮浇水生成今日主运，给予积极情绪反馈

---

## Task 9：气运值系统

- 云函数 `updateFortuneValue`：更新气运值
- 规则实现：
  - 自己浇水 +1~3
  - 气运值衰减：每 20 分钟 -1，直到归零
- 前端 `store/fortune.ts`：气运值状态
- 前端 `hooks/useFortuneDecay.ts`：定时器衰减逻辑
- 首页顶部显示当前气运值（带动态效果）

产出：气运值可积累、可衰减，首页实时显示

---

## Task 10：昼夜系统

- 前端 `hooks/useDayNight.ts`：
  - 根据当前时间判断：白天(6-18)、黄昏(18-20)、夜晚(20-6)
  - 定时切换
- 场景视觉变化：
  - 白天：明亮天空、正常场景
  - 黄昏：暖色调、渐变天空
  - 夜晚：深蓝背景、树发光效果、星星
- 通过 CSS 变量或 Canvas 背景色切换实现
- UI 层根据时段调整整体色调

产出：首页场景根据真实时间自动切换昼夜状态

---

## Task 11：单 Canvas 场景系统基础

- 实现 `scene/core/` 基础模块：
  - `SceneManager.ts` — 场景管理器（初始化、销毁）
  - `SceneRenderer.ts` — 单 Canvas 渲染器
  - `SceneTicker.ts` — 帧循环调度（requestAnimationFrame）
- 实现基础节点：
  - `BaseNode.ts` — 节点基类（update/render/destroy）
  - `BackgroundNode.ts` — 背景节点（昼夜天空）
  - `TreeNode.ts` — 树节点（树的图片渲染、缩放动画）
  - `ParticleNode.ts` — 简单粒子（光点漂浮）
- 场景层级：背景 → 树 → 粒子/特效

产出：首页使用单 Canvas 渲染动态场景，树在场景中展示

---

## Task 12：浇水动效与交互反馈

- 水滴下落动画（Canvas 粒子或 CSS 动画）
- 树果冻弹性反馈（scale 动画）
- 运势 icon 飘出动画
- 主运卡片出现动画
- 浇水按钮状态管理（冷却、禁用、可点击）

产出：浇水操作有完整视觉反馈链路

---

## Task 13：联调测试与收尾

- 完整流程测试：登录 → 获得树 → 浇水 → 运势 → 主运 → 树生长
- 气运值衰减验证
- 昼夜切换验证
- 枯萎/恢复机制验证
- 小程序真机适配测试
- 性能检查（FPS >= 50，首屏 <= 2s）

---

## 目录结构（一期精简版）

```
src/
├── app.ts
├── app.config.ts
├── app.scss
├── api/
│   ├── modules/          (user.ts, tree.ts, fortune.ts)
│   └── request.ts
├── assets/images/        (trees, ui, effects)
├── components/common/    (Button, Modal, Loading)
├── config/               (env.ts, tree.ts)
├── constants/            (tree.ts, fortune.ts)
├── hooks/                (useWatering, useFortuneDecay, useDayNight)
├── pages/
│   ├── index/            (登录页)
│   └── home/             (首页)
├── scene/
│   ├── core/             (SceneManager, Renderer, Ticker)
│   └── nodes/            (BaseNode, BackgroundNode, TreeNode, ParticleNode)
├── services/             (userService, treeService, fortuneService)
├── store/                (user, tree, fortune)
├── types/                (tree.ts, fortune.ts, user.ts)
├── utils/                (storage, auth, time)
└── styles/               (global.scss, variables.scss, theme.scss)

cloudfunctions/
├── login/
├── acquireTree/
├── waterTree/
├── getTreeConfig/
├── getTreeGrowth/
├── generateDailyFortune/
└── updateFortuneValue/
```

## 开发顺序建议

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13

先打通数据链路（登录 → 获得树 → 浇水 → 成长），再逐步叠加主运、气运值、昼夜、Canvas 场景等系统。
