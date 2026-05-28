// ==========================================
// 运势相关常量
// ==========================================

import type { TreeType } from '@/types/tree'
import type { FortuneCombination } from '@/types/fortune'

// 运势权重（随机抽取概率权重）
export const FORTUNE_WEIGHTS: Record<TreeType, number> = {
  blessing: 25,
  wealth: 25,
  love: 15,
  smooth: 20,
  career: 15
}

// 运势显示文本
export const FORTUNE_TEXT: Record<TreeType, string[]> = {
  blessing: ['福气满满', '好运临门', '福气降临', '祥瑞之兆', '福运加持'],
  wealth: ['财气冲天', '进账不断', '财运亨通', '金玉满堂', '财源广进'],
  love: ['桃花朵朵', '姻缘将至', '心动时刻', '甜蜜满溢', '缘分来了'],
  smooth: ['万事顺遂', '一路畅通', '顺风顺水', '诸事皆顺', '水到渠成'],
  career: ['步步高升', '事业有成', '前程似锦', '大展宏图', '旗开得胜']
}

// 运势组合等级判定规则
export const COMBINATION_RULES: {
  type: FortuneCombination
  label: string
  check: (counts: Record<string, number>) => boolean
}[] = [
  {
    type: 'extreme',
    label: '极盛',
    check: (counts) => Object.values(counts).some(c => c >= 5)
  },
  {
    type: 'big_luck',
    label: '大旺',
    check: (counts) => Object.values(counts).some(c => c >= 4)
  },
  {
    type: 'double_joy',
    label: '双喜',
    check: (counts) => Object.values(counts).filter(c => c >= 2).length >= 2
  },
  {
    type: 'small_luck',
    label: '小旺',
    check: (counts) => Object.values(counts).some(c => c >= 3)
  },
  {
    type: 'normal',
    label: '平顺',
    check: () => true // 默认
  }
]

// 主运文案模板
export const FORTUNE_TEMPLATES: Record<FortuneCombination, { titles: string[]; descriptions: string[] }> = {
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

// 气运值获取规则
export const FORTUNE_VALUE_RULES = {
  selfWater: { min: 1, max: 3 },       // 自己浇水
  adWater: { min: 3, max: 5 },         // 广告浇水
  friendWater: { min: 1, max: 3 },     // 给好友浇水
  receivedWater: { min: 1, max: 3 }    // 收到好友浇水
}

// 气运值衰减
export const FORTUNE_DECAY_INTERVAL = 20 * 60 * 1000  // 20 分钟（毫秒）
export const FORTUNE_DECAY_AMOUNT = 1                   // 每次衰减量
