// 云函数入口文件 - acquireTree（获得初始树）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 默认成长配置（14级）
const DEFAULT_GROWTH_CONFIG = [
  { level: 1, needRounds: 0, treeScale: 0.5 },
  { level: 2, needRounds: 2, treeScale: 0.55 },
  { level: 3, needRounds: 4, treeScale: 0.6 },
  { level: 4, needRounds: 7, treeScale: 0.65 },
  { level: 5, needRounds: 10, treeScale: 0.7 },
  { level: 6, needRounds: 14, treeScale: 0.75 },
  { level: 7, needRounds: 18, treeScale: 0.8 },
  { level: 8, needRounds: 23, treeScale: 0.85 },
  { level: 9, needRounds: 28, treeScale: 0.9 },
  { level: 10, needRounds: 35, treeScale: 0.95 },
  { level: 11, needRounds: 43, treeScale: 1.0 },
  { level: 12, needRounds: 52, treeScale: 1.05 },
  { level: 13, needRounds: 62, treeScale: 1.1 },
  { level: 14, needRounds: 75, treeScale: 1.2 }
]

const TREE_TYPES = [
  { type: 'fuyun', name: '福运树', emoji: '🌳', fortune: '福运' },
  { type: 'blessing', name: '福气树', emoji: '🌲', fortune: '福运' },
  { type: 'wealth', name: '财运树', emoji: '🌴', fortune: '财运' },
  { type: 'love', name: '桃花树', emoji: '🌸', fortune: '桃花运' },
  { type: 'smooth', name: '顺利树', emoji: '🎋', fortune: '顺运' },
  { type: 'career', name: '事业树', emoji: '🎄', fortune: '事业运' }
]

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: -1, message: '无法获取用户身份' }
  }

  try {
    // 获取用户 ID
    const { data: users } = await db.collection('users')
      .where({ openid })
      .limit(1)
      .get()

    if (users.length === 0) {
      return { code: -1, message: '用户不存在，请先登录' }
    }

    const userId = users[0]._id

    // 检查是否已有树
    const { data: existingTrees } = await db.collection('user_trees')
      .where({ userId })
      .limit(1)
      .get()

    if (existingTrees.length > 0) {
      return { code: 0, data: existingTrees[0] }
    }

    // 随机获得一棵树
    const randomIndex = Math.floor(Math.random() * TREE_TYPES.length)
    const treeTypeInfo = TREE_TYPES[randomIndex]
    const now = new Date().toISOString()

    const newTree = {
      userId,
      treeType: treeTypeInfo.type,
      typeName: treeTypeInfo.name,
      level: 1,
      exp: 0,
      growthRounds: 0,
      currentRoundCount: 0,
      status: 'normal',
      witherDays: 0,
      recoveryRounds: 0,
      lastWateredAt: now,
      createdAt: now
    }

    const { _id } = await db.collection('user_trees').add({ data: newTree })

    return {
      code: 0,
      data: { _id, ...newTree }
    }
  } catch (err) {
    console.error('acquireTree error:', err)
    return { code: -1, message: '获得树失败' }
  }
}
