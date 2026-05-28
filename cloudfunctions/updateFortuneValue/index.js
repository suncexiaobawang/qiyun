// 云函数入口文件 - updateFortuneValue（更新气运值）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

const DECAY_INTERVAL = 20 * 60 * 1000 // 20 分钟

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
    const now = new Date()
    const nowStr = now.toISOString()

    // 获取当前气运值
    const { data: fortuneValues } = await db.collection('fortune_values')
      .where({ userId })
      .limit(1)
      .get()

    // 获取
    if (event.action === 'get') {
      if (fortuneValues.length === 0) {
        return {
          code: 0,
          data: { userId, value: 0, lastDecayAt: nowStr, updatedAt: nowStr }
        }
      }

      // 计算衰减
      const fv = fortuneValues[0]
      const lastDecay = new Date(fv.lastDecayAt).getTime()
      const elapsed = now.getTime() - lastDecay
      const decayCount = Math.floor(elapsed / DECAY_INTERVAL)

      let newValue = fv.value
      if (decayCount > 0 && newValue > 0) {
        newValue = Math.max(0, newValue - decayCount)
        const newLastDecay = new Date(lastDecay + decayCount * DECAY_INTERVAL).toISOString()

        await db.collection('fortune_values').doc(fv._id).update({
          data: {
            value: newValue,
            lastDecayAt: newLastDecay,
            updatedAt: nowStr
          }
        })
      }

      return {
        code: 0,
        data: { ...fv, value: newValue }
      }
    }

    // 更新（增加）
    if (event.delta !== undefined) {
      if (fortuneValues.length === 0) {
        const newData = {
          userId,
          value: Math.max(0, event.delta),
          lastDecayAt: nowStr,
          updatedAt: nowStr
        }
        const { _id } = await db.collection('fortune_values').add({ data: newData })
        return { code: 0, data: { _id, ...newData } }
      }

      const fv = fortuneValues[0]

      // 先计算衰减
      const lastDecay = new Date(fv.lastDecayAt).getTime()
      const elapsed = now.getTime() - lastDecay
      const decayCount = Math.floor(elapsed / DECAY_INTERVAL)

      let currentValue = fv.value
      let newLastDecay = fv.lastDecayAt

      if (decayCount > 0 && currentValue > 0) {
        currentValue = Math.max(0, currentValue - decayCount)
        newLastDecay = new Date(lastDecay + decayCount * DECAY_INTERVAL).toISOString()
      }

      // 再增加
      const newValue = Math.max(0, currentValue + (event.delta || 0))

      await db.collection('fortune_values').doc(fv._id).update({
        data: {
          value: newValue,
          lastDecayAt: newLastDecay,
          updatedAt: nowStr
        }
      })

      return {
        code: 0,
        data: { ...fv, value: newValue, lastDecayAt: newLastDecay, updatedAt: nowStr }
      }
    }

    return { code: -1, message: '参数错误' }
  } catch (err) {
    console.error('updateFortuneValue error:', err)
    return { code: -1, message: '更新气运值失败' }
  }
}
