// 云函数入口文件 - login
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: -1, message: '无法获取用户身份' }
  }

  const now = new Date().toISOString()

  try {
    // 查询用户是否存在
    const { data: users } = await db.collection('users')
      .where({ openid })
      .limit(1)
      .get()

    if (users.length > 0) {
      // 已存在，更新最后登录时间
      const user = users[0]
      await db.collection('users').doc(user._id).update({
        data: { lastLoginAt: now }
      })
      return {
        code: 0,
        data: { ...user, lastLoginAt: now }
      }
    }

    // 新用户，创建记录
    const newUser = {
      openid,
      nickname: '',
      avatar: '',
      createdAt: now,
      lastLoginAt: now
    }

    const { _id } = await db.collection('users').add({ data: newUser })

    return {
      code: 0,
      data: { _id, ...newUser }
    }
  } catch (err) {
    console.error('login error:', err)
    return { code: -1, message: '登录失败' }
  }
}
