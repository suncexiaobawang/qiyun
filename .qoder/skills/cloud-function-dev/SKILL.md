---
name: cloud-function-dev
description: 微信云开发云函数编写规范。在创建新云函数、操作云数据库、编写云函数业务逻辑、处理用户鉴权、设计数据结构等后端开发任务时使用。
---

# 微信云函数开发规范

## 项目结构

```
cloudfunctions/
├── <functionName>/
│   ├── index.js          # 云函数入口（业务逻辑）
│   ├── config.json        # 权限配置
│   └── package.json       # 依赖声明
```

### config.json

```json
{
  "permissions": {
    "openapi": []
  }
}
```

### package.json

```json
{
  "name": "<functionName>",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

## 云函数模板

```js
// 云函数入口文件 - <functionName>
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// ========== 常量/配置 ==========

// ========== 辅助函数 ==========

// ========== 入口 ==========
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: -1, message: '无法获取用户身份' }
  }

  try {
    // 1. 获取用户
    const { data: users } = await db.collection('users')
      .where({ openid })
      .limit(1)
      .get()

    if (users.length === 0) {
      return { code: -1, message: '用户不存在' }
    }

    const userId = users[0]._id

    // 2. 业务逻辑
    // ...

    // 3. 返回成功
    return {
      code: 0,
      data: {
        // 返回数据
      }
    }
  } catch (err) {
    console.error('<functionName> error:', err)
    return { code: -1, message: '操作失败' }
  }
}
```

## 返回值规范

所有云函数统一使用以下返回格式：

```js
// 成功
return { code: 0, data: { /* 业务数据 */ } }

// 失败
return { code: -1, message: '错误描述' }
```

前端 `callCloud` 封装会自动检查 `code`，`code !== 0` 时抛出 Error。

## 云数据库操作

### 查询

```js
// 单条查询
const { data } = await db.collection('xxx')
  .where({ userId })
  .limit(1)
  .get()

// 条件查询
const { data } = await db.collection('xxx')
  .where({ userId, date: today })
  .orderBy('createdAt', 'desc')
  .get()

// 计数
const { total } = await db.collection('xxx')
  .where({ userId, date: today })
  .count()
```

### 新增

```js
await db.collection('xxx').add({
  data: {
    userId,
    field1: value1,
    createdAt: new Date().toISOString()
  }
})
```

### 更新

```js
// 普通更新
await db.collection('xxx').doc(docId).update({
  data: {
    field1: newValue,
    updatedAt: new Date().toISOString()
  }
})

// 原子操作
await db.collection('xxx').doc(docId).update({
  data: {
    count: _.inc(1),           // 自增
    score: _.mul(2),           // 乘法
    tags: _.push('newTag'),    // 数组追加
    value: _.max(100)          // 取最大值
  }
})
```

### 日期处理

```js
// 日期字符串（用于按天查询）
function getTodayStr() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// ISO 时间戳（用于排序和记录时间）
const now = new Date().toISOString()
```

## 用户鉴权模式

每个需要鉴权的云函数开头统一获取用户：

```js
const wxContext = cloud.getWXContext()
const openid = wxContext.OPENID

// 通过 openid 查找用户记录
const { data: users } = await db.collection('users')
  .where({ openid })
  .limit(1)
  .get()

if (users.length === 0) {
  return { code: -1, message: '用户不存在' }
}

const userId = users[0]._id  // 后续使用 userId 关联数据
```

## 多 action 模式

当一个云函数需要支持多种操作时，使用 `event.action` 分发：

```js
exports.main = async (event, context) => {
  // ... 鉴权 ...

  // 按 action 分发
  if (event.action === 'getStatus') {
    return handleGetStatus(userId)
  }

  if (event.action === 'update') {
    return handleUpdate(userId, event.data)
  }

  // 默认操作
  return handleDefault(userId, event)
}
```

## 数据表设计约定

| 表名 | 说明 | 关键字段 |
|------|------|---------|
| `users` | 用户表 | `openid`, `nickName`, `createdAt` |
| `user_trees` | 用户的树 | `userId`, `treeType`, `level`, `status` |
| `water_records` | 浇水记录 | `userId`, `treeId`, `date`, `round`, `fortuneType` |
| `fortune_values` | 气运值 | `userId`, `value`, `lastDecayAt` |
| `daily_fortune` | 每日主运 | `userId`, `date`, `mainFortune`, `title` |

**通用规则**：
- 所有记录包含 `createdAt` 字段（ISO 字符串）
- 按用户隔离：所有业务表包含 `userId` 字段
- 按天查询：使用 `date: 'YYYY-MM-DD'` 字符串字段

## 注意事项

- 云函数运行在 Node.js 环境，可使用所有 Node.js 内置模块
- 单次执行超时默认 3 秒，复杂逻辑需考虑性能
- 数据库单次查询限制 100 条，需要分页时使用 `.skip()`
- 避免在循环中执行数据库操作，尽量批量处理
- 所有金额/计数操作使用 `_.inc()` 原子操作，避免并发问题
