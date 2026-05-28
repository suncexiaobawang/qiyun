// 云函数入口文件 - generateDailyFortune（生成/获取每日主运）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

function getTodayStr() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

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
    const today = getTodayStr()

    // 获取今日主运
    if (event.action === 'getToday') {
      const { data: fortunes } = await db.collection('daily_fortune')
        .where({ userId, date: today })
        .limit(1)
        .get()

      return {
        code: 0,
        data: fortunes.length > 0 ? fortunes[0] : null
      }
    }

    // 生成主运（由 waterTree 云函数在一轮完成时调用）
    if (event.fortuneResults) {
      const { data: fortunes } = await db.collection('daily_fortune')
        .where({ userId, date: today })
        .limit(1)
        .get()

      if (fortunes.length > 0) {
        return { code: 0, data: fortunes[0] }
      }

      // 不应直接到这里，主运生成逻辑在 waterTree 中
      return { code: 0, data: null }
    }

    return { code: -1, message: '参数错误' }
  } catch (err) {
    console.error('generateDailyFortune error:', err)
    return { code: -1, message: '生成主运失败' }
  }
}
