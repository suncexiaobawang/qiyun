# Task 4：树种配置与绿植获得系统

## 任务内容

- 云数据库 `tree_config` 初始化 5 种树数据：
  - 福气树、财运树、桃花树、顺利树、事业树
  - 每种树含：名称、运势属性、10 级成长配置（所需轮次、缩放比例）
- 云函数 `getTreeConfig`：获取树种配置列表
- 云函数 `acquireTree`：新用户随机获得第一棵树（写入 user_trees）
- 前端 `api/modules/tree.ts`：获取树配置、获得树
- 前端 `store/tree.ts`：当前树状态管理
- 前端 `types/tree.ts`：树相关类型定义

## 5 种树种

| 树种 | 运势属性 | Emoji |
|---|---|---|
| 福气树 | 福运 | 🌺 |
| 财运树 | 财运 | 🌻 |
| 桃花树 | 桃花运 | 🌸 |
| 顺利树 | 顺运 | 🍀 |
| 事业树 | 事业运 | 🌲 |

## 成长配置（10级）

| 等级 | 需要轮次 | 缩放比例 |
|---|---|---|
| 1 | 0 | 0.6 |
| 2 | 2 | 0.7 |
| 3 | 4 | 0.8 |
| 4 | 7 | 0.85 |
| 5 | 10 | 0.9 |
| 6 | 14 | 0.95 |
| 7 | 18 | 1.0 |
| 8 | 23 | 1.05 |
| 9 | 28 | 1.1 |
| 10 | 35 | 1.2 |

## 涉及文件

- `/cloudfunctions/getTreeConfig/index.js`
- `/cloudfunctions/acquireTree/index.js`
- `/src/api/modules/tree.ts`
- `/src/store/tree.ts`
- `/src/types/tree.ts`
- `/src/constants/tree.ts`
