// 云函数入口文件 - getTreeGrowth（获取树的成长状态）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

const GROWTH_CONFIG = [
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

const WITHER_DAYS_THRESHOLD = 3

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: -1, message: '无法获取用户身份' }
  }

  try {
    // 获取用户
    const { data: users } = await db.collection('users')
      .where({ openid })
      .limit(1)
      .get()

    if (users.length === 0) {
      return { code: -1, message: '用户不存在' }
    }

    const userId = users[0]._id

    // 获取树
    const { data: trees } = await db.collection('user_trees')
      .where({ userId })
      .limit(1)
      .get()

    if (trees.length === 0) {
      return { code: -1, message: 'not found' }
    }

    const tree = trees[0]

    // 检查枯萎状态
    if (tree.lastWateredAt && tree.status === 'normal') {
      const lastWatered = new Date(tree.lastWateredAt)
      const now = new Date()
      const daysSinceWater = Math.floor(
        (now.getTime() - lastWatered.getTime()) / (1000 * 60 * 60 * 24)
      )

      if (daysSinceWater >= WITHER_DAYS_THRESHOLD) {
        await db.collection('user_trees').doc(tree._id).update({
          data: {
            status: 'withering',
            witherDays: daysSinceWater
          }
        })
        tree.status = 'withering'
        tree.witherDays = daysSinceWater
      }
    }

    // 计算当前等级对应的成长配置
    let currentLevelConfig = GROWTH_CONFIG[0]
    let nextLevelConfig = GROWTH_CONFIG[1]
    for (let i = 0; i < GROWTH_CONFIG.length; i++) {
      if (tree.growthRounds >= GROWTH_CONFIG[i].needRounds) {
        currentLevelConfig = GROWTH_CONFIG[i]
        nextLevelConfig = GROWTH_CONFIG[i + 1] || null
      }
    }

    return {
      code: 0,
      data: {
        ...tree,
        currentLevelConfig,
        nextLevelConfig,
        progressToNext: nextLevelConfig
          ? (tree.growthRounds - currentLevelConfig.needRounds) /
            (nextLevelConfig.needRounds - currentLevelConfig.needRounds)
          : 1 // 已满级
      }
    }
  } catch (err) {
    console.error('getTreeGrowth error:', err)
    return { code: -1, message: '获取树状态失败' }
  }
}
