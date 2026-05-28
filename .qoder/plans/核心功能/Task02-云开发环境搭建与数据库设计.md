# Task 2：云开发环境搭建与数据库设计

## 环境信息
- 云环境 ID：`cloudbase-6gfkuetlc28fe82a`
- 配置文件：`/src/config/env.ts`

## 数据库集合

| 集合名 | 用途 | 主要字段 |
|---|---|---|
| `users` | 用户信息 | openid, nickname, avatar, createdAt, lastLoginAt |
| `user_trees` | 用户气运树 | userId, treeType, level, exp, growthRounds, status, createdAt |
| `tree_config` | 树种配置表 | type, name, description, fortune, image, growthConfig |
| `water_records` | 浇水记录 | userId, treeId, count, round, date, fortuneResults |
| `daily_fortune` | 每日主运 | userId, date, mainFortune, fortuneCombination, description |
| `fortune_values` | 气运值记录 | userId, value, lastDecayAt |

## 权限类型

| 集合 | 权限类型 | 说明 |
|---|---|---|
| `users` | 仅创建者可读写 | 用户只能读写自己的数据 |
| `user_trees` | 仅创建者可读写 | 用户只能操作自己的树 |
| `tree_config` | 仅管理端可写，所有人可读 | 配置表由管理端维护，客户端只读 |
| `water_records` | 仅创建者可读写 | 用户只能看自己的浇水记录 |
| `daily_fortune` | 仅创建者可读写 | 用户只能看自己的主运 |
| `fortune_values` | 仅创建者可读写 | 用户只能操作自己的气运值 |

## 涉及文件

- `/src/config/env.ts`
