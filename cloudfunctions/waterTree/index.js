// 云函数入口文件 - waterTree（浇水）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

const WATER_PER_ROUND = 5

// 运势类型和权重
const FORTUNE_TYPES = [
  { type: 'blessing', weight: 25 },
  { type: 'wealth', weight: 25 },
  { type: 'love', weight: 15 },
  { type: 'smooth', weight: 20 },
  { type: 'career', weight: 15 }
]

const FORTUNE_ICONS = {
  blessing: '🌺',
  wealth: '💰',
  love: '🌸',
  smooth: '🍀',
  career: '⭐'
}

const FORTUNE_TEXTS = {
  blessing: ['福气满满', '好运临门', '福气降临', '祥瑞之兆', '福运加持'],
  wealth: ['财气冲天', '进账不断', '财运亨通', '金玉满堂', '财源广进'],
  love: ['桃花朵朵', '姻缘将至', '心动时刻', '甜蜜满溢', '缘分来了'],
  smooth: ['万事顺遂', '一路畅通', '顺风顺水', '诸事皆顺', '水到渠成'],
  career: ['步步高升', '事业有成', '前程似锦', '大展宏图', '旗开得胜']
}

// 成长配置（14级，每级需要的累计轮次）
const GROWTH_CONFIG = [
  { level: 1, needRounds: 0 },
  { level: 2, needRounds: 2 },
  { level: 3, needRounds: 4 },
  { level: 4, needRounds: 7 },
  { level: 5, needRounds: 10 },
  { level: 6, needRounds: 14 },
  { level: 7, needRounds: 18 },
  { level: 8, needRounds: 23 },
  { level: 9, needRounds: 28 },
  { level: 10, needRounds: 35 },
  { level: 11, needRounds: 43 },
  { level: 12, needRounds: 52 },
  { level: 13, needRounds: 62 },
  { level: 14, needRounds: 75 }
]

// 加权随机选择运势
function randomFortune() {
  const totalWeight = FORTUNE_TYPES.reduce((sum, f) => sum + f.weight, 0)
  let random = Math.random() * totalWeight

  for (const f of FORTUNE_TYPES) {
    random -= f.weight
    if (random <= 0) {
      const texts = FORTUNE_TEXTS[f.type]
      const text = texts[Math.floor(Math.random() * texts.length)]
      const icon = FORTUNE_ICONS[f.type] || '🍀'
      return { type: f.type, text, icon }
    }
  }

  // fallback
  return { type: 'blessing', text: '福气满满', icon: '🌺' }
}

// 随机气运值
function randomFortuneValue(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 判断今天的日期字符串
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

    // 获取今日状态
    if (event.action === 'getTodayState') {
      const today = getTodayStr()

      // 获取今日浇水记录
      const { data: todayRecords } = await db.collection('water_records')
        .where({ userId, date: today })
        .get()

      const waterCount = todayRecords.length

      // 获取气运值
      const { data: fortuneValues } = await db.collection('fortune_values')
        .where({ userId })
        .limit(1)
        .get()

      const fortuneValue = fortuneValues.length > 0 ? fortuneValues[0].value : 0

      // 获取今日主运
      const { data: dailyFortunes } = await db.collection('daily_fortune')
        .where({ userId, date: today })
        .limit(1)
        .get()

      const dailyFortune = dailyFortunes.length > 0
        ? { title: dailyFortunes[0].title, description: dailyFortunes[0].description }
        : null

      // 获取今日轮次数
      const roundsToday = todayRecords.filter(r => r.isRoundComplete).length

      return {
        code: 0,
        data: {
          waterCount,
          fortuneValue,
          dailyFortune,
          roundsToday
        }
      }
    }

    // === 浇水逻辑 ===

    // 获取用户的树
    const { data: trees } = await db.collection('user_trees')
      .where({ userId })
      .limit(1)
      .get()

    if (trees.length === 0) {
      return { code: -1, message: '还没有树，请先获得一棵树' }
    }

    const tree = trees[0]
    const treeId = tree._id
    const today = getTodayStr()
    const now = new Date().toISOString()

    // 检查今日已浇水次数
    const { total: todayWaterCount } = await db.collection('water_records')
      .where({ userId, date: today })
      .count()

    const maxWaterToday = WATER_PER_ROUND * 4 // 1免费轮 + 3广告轮 = 最多20次
    if (todayWaterCount >= maxWaterToday) {
      return { code: -1, message: '今日浇水次数已达上限' }
    }

    // 生成随机运势
    const fortune = randomFortune()
    const fortuneValueGain = randomFortuneValue(1, 3)
    const currentCount = (todayWaterCount % WATER_PER_ROUND) + 1
    const isRoundComplete = currentCount === WATER_PER_ROUND

    // 记录浇水
    const waterRecord = {
      userId,
      treeId,
      date: today,
      count: currentCount,
      round: Math.floor(todayWaterCount / WATER_PER_ROUND) + 1,
      fortuneType: fortune.type,
      fortuneText: fortune.text,
      fortuneIcon: fortune.icon,
      isRoundComplete,
      fortuneValueGain,
      createdAt: now
    }

    await db.collection('water_records').add({ data: waterRecord })

    // 更新树状态
    const updateData = {
      lastWateredAt: now,
      currentRoundCount: currentCount,
      witherDays: 0 // 浇水了重置枯萎天数
    }

    // 如果枯萎状态，检查恢复
    if (tree.status === 'withering' || tree.status === 'withered') {
      updateData.recoveryRounds = _.inc(1)
      // 恢复需要连续3轮
      const newRecoveryRounds = (tree.recoveryRounds || 0) + 1
      if (newRecoveryRounds >= 3) {
        updateData.status = 'normal'
        updateData.recoveryRounds = 0
      }
    }

    // 如果一轮完成，增加成长
    let treeLevelUp = false
    let newLevel = tree.level

    if (isRoundComplete) {
      // 只有非恢复轮次才计成长
      const isRecovery = (tree.status === 'withering' || tree.status === 'withered')

      if (!isRecovery) {
        const newGrowthRounds = tree.growthRounds + 1
        updateData.growthRounds = newGrowthRounds

        // 检查是否升级
        for (let i = GROWTH_CONFIG.length - 1; i >= 0; i--) {
          if (newGrowthRounds >= GROWTH_CONFIG[i].needRounds) {
            if (GROWTH_CONFIG[i].level > tree.level) {
              newLevel = GROWTH_CONFIG[i].level
              updateData.level = newLevel
              treeLevelUp = true
            }
            break
          }
        }
      }

      updateData.currentRoundCount = 0 // 重置当前轮次计数
    }

    await db.collection('user_trees').doc(treeId).update({ data: updateData })

    // 更新气运值
    const { data: fortuneValues } = await db.collection('fortune_values')
      .where({ userId })
      .limit(1)
      .get()

    let newFortuneValue
    if (fortuneValues.length > 0) {
      newFortuneValue = fortuneValues[0].value + fortuneValueGain
      await db.collection('fortune_values').doc(fortuneValues[0]._id).update({
        data: {
          value: newFortuneValue,
          lastDecayAt: now,
          updatedAt: now
        }
      })
    } else {
      newFortuneValue = fortuneValueGain
      await db.collection('fortune_values').add({
        data: {
          userId,
          value: newFortuneValue,
          lastDecayAt: now,
          updatedAt: now
        }
      })
    }

    // 如果一轮完成，生成主运
    let dailyFortune = null
    if (isRoundComplete) {
      // 获取本轮5次运势结果
      const { data: roundRecords } = await db.collection('water_records')
        .where({
          userId,
          date: today,
          round: Math.floor(todayWaterCount / WATER_PER_ROUND) + 1
        })
        .orderBy('createdAt', 'asc')
        .get()

      const fortuneResults = roundRecords.map(r => r.fortuneType)

      // 调用主运生成逻辑
      const fortuneResult = await generateMainFortune(fortuneResults, userId, today)
      dailyFortune = fortuneResult
    }

    return {
      code: 0,
      data: {
        success: true,
        currentRoundCount: currentCount,
        fortuneText: fortune.text,
        fortuneType: fortune.type,
        fortuneIcon: fortune.icon,
        fortuneValueGain,
        roundComplete: isRoundComplete,
        fortuneValue: newFortuneValue,
        treeLevelUp,
        newLevel: treeLevelUp ? newLevel : undefined,
        dailyFortune
      }
    }
  } catch (err) {
    console.error('waterTree error:', err)
    return { code: -1, message: '浇水失败' }
  }
}

// 生成主运
async function generateMainFortune(fortuneResults, userId, today) {
  // 统计运势出现次数
  const counts = {}
  fortuneResults.forEach(f => {
    counts[f] = (counts[f] || 0) + 1
  })

  // 判定组合等级
  let combination = 'normal'
  let label = '平顺'
  const maxCount = Math.max(...Object.values(counts))
  const pairsCount = Object.values(counts).filter(c => c >= 2).length

  if (maxCount >= 5) {
    combination = 'extreme'
    label = '极盛'
  } else if (maxCount >= 4) {
    combination = 'big_luck'
    label = '大旺'
  } else if (pairsCount >= 2) {
    combination = 'double_joy'
    label = '双喜'
  } else if (maxCount >= 3) {
    combination = 'small_luck'
    label = '小旺'
  }

  // 主运类型 = 出现最多的运势
  let mainFortune = 'blessing'
  let maxVal = 0
  for (const [type, count] of Object.entries(counts)) {
    if (count > maxVal) {
      maxVal = count
      mainFortune = type
    }
  }

  // 文案模板
  const templates = {
    extreme: {
      titles: ['天降鸿运', '五星高照', '运势爆棚'],
      descriptions: [
        '今天的你简直是宇宙宠儿！好事连连，惊喜不断，好好享受这份好运吧！',
        '极盛之运！今天的每一步都踩在幸运点上，大胆去做想做的事吧！',
        '今日运势满分！所有美好都在向你奔赴，记得把好运分享给朋友哦～'
      ]
    },
    big_luck: {
      titles: ['好运当头', '吉星闪耀', '运势大涨'],
      descriptions: [
        '今天的运气超棒！适合尝试新事物，说不定会有意外的收获哦～',
        '好运正在加持中！今天做什么都会比较顺利，把握机会吧！',
        '大旺之日！你的努力今天会得到加倍的回报，继续加油！'
      ]
    },
    double_joy: {
      titles: ['双喜临门', '好事成双', '双重好运'],
      descriptions: [
        '双重好运降临！今天会有两件让你开心的事情发生，期待一下吧～',
        '好事成双的一天！左右逢源，处处都有小惊喜等着你！',
        '双喜之日！两种好运同时眷顾你，今天的收获会是双倍的！'
      ]
    },
    small_luck: {
      titles: ['小确幸', '微光时刻', '幸运萌芽'],
      descriptions: [
        '今天有小小的幸运在等你，留意身边的小美好，你会发现生活很温柔～',
        '微运加持中～虽然不是什么大事，但今天会有让你会心一笑的瞬间！',
        '小旺之日！适合做一些让自己开心的小事，犒劳一下自己吧！'
      ]
    },
    normal: {
      titles: ['平平安安', '岁月静好', '温柔日常'],
      descriptions: [
        '平淡也是一种幸福。今天的你，适合放慢脚步，感受生活的温柔～',
        '平稳的一天，没有大风大浪，但每个小瞬间都值得珍惜！',
        '平顺之日～适合沉淀自己，给树浇浇水，享受这份安静的幸福！'
      ]
    }
  }

  const t = templates[combination]
  const title = t.titles[Math.floor(Math.random() * t.titles.length)]
  const description = t.descriptions[Math.floor(Math.random() * t.descriptions.length)]

  const now = new Date().toISOString()

  // 检查今天是否已有主运
  const { data: existing } = await db.collection('daily_fortune')
    .where({ userId, date: today })
    .limit(1)
    .get()

  if (existing.length > 0) {
    // 已有主运记录，直接返回，不再重新生成
    return { title: existing[0].title, description: existing[0].description }
  }

  // 不存在则新建
  await db.collection('daily_fortune').add({
    data: {
      userId,
      date: today,
      mainFortune,
      combination,
      title,
      description,
      createdAt: now
    }
  })

  return { title, description }
}
