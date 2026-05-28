// 云函数入口文件 - getTreeConfig（获取树种配置）
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 默认树种配置
const DEFAULT_TREE_CONFIGS = [
  {
    type: 'blessing',
    name: '福气树',
    description: '象征福运满满，给你带来好福气',
    fortune: '福运',
    image: '',
    growthConfig: [
      { level: 1, needRounds: 0, treeScale: 0.6 },
      { level: 2, needRounds: 2, treeScale: 0.7 },
      { level: 3, needRounds: 4, treeScale: 0.8 },
      { level: 4, needRounds: 7, treeScale: 0.85 },
      { level: 5, needRounds: 10, treeScale: 0.9 },
      { level: 6, needRounds: 14, treeScale: 0.95 },
      { level: 7, needRounds: 18, treeScale: 1.0 },
      { level: 8, needRounds: 23, treeScale: 1.05 },
      { level: 9, needRounds: 28, treeScale: 1.1 },
      { level: 10, needRounds: 35, treeScale: 1.2 }
    ]
  },
  {
    type: 'wealth',
    name: '财运树',
    description: '象征财源广进，让财运亨通',
    fortune: '财运',
    image: '',
    growthConfig: [
      { level: 1, needRounds: 0, treeScale: 0.6 },
      { level: 2, needRounds: 2, treeScale: 0.7 },
      { level: 3, needRounds: 4, treeScale: 0.8 },
      { level: 4, needRounds: 7, treeScale: 0.85 },
      { level: 5, needRounds: 10, treeScale: 0.9 },
      { level: 6, needRounds: 14, treeScale: 0.95 },
      { level: 7, needRounds: 18, treeScale: 1.0 },
      { level: 8, needRounds: 23, treeScale: 1.05 },
      { level: 9, needRounds: 28, treeScale: 1.1 },
      { level: 10, needRounds: 35, treeScale: 1.2 }
    ]
  },
  {
    type: 'love',
    name: '桃花树',
    description: '象征桃花朵朵，让缘分悄然降临',
    fortune: '桃花运',
    image: '',
    growthConfig: [
      { level: 1, needRounds: 0, treeScale: 0.6 },
      { level: 2, needRounds: 2, treeScale: 0.7 },
      { level: 3, needRounds: 4, treeScale: 0.8 },
      { level: 4, needRounds: 7, treeScale: 0.85 },
      { level: 5, needRounds: 10, treeScale: 0.9 },
      { level: 6, needRounds: 14, treeScale: 0.95 },
      { level: 7, needRounds: 18, treeScale: 1.0 },
      { level: 8, needRounds: 23, treeScale: 1.05 },
      { level: 9, needRounds: 28, treeScale: 1.1 },
      { level: 10, needRounds: 35, treeScale: 1.2 }
    ]
  },
  {
    type: 'smooth',
    name: '顺利树',
    description: '象征万事顺遂，让生活一帆风顺',
    fortune: '顺运',
    image: '',
    growthConfig: [
      { level: 1, needRounds: 0, treeScale: 0.6 },
      { level: 2, needRounds: 2, treeScale: 0.7 },
      { level: 3, needRounds: 4, treeScale: 0.8 },
      { level: 4, needRounds: 7, treeScale: 0.85 },
      { level: 5, needRounds: 10, treeScale: 0.9 },
      { level: 6, needRounds: 14, treeScale: 0.95 },
      { level: 7, needRounds: 18, treeScale: 1.0 },
      { level: 8, needRounds: 23, treeScale: 1.05 },
      { level: 9, needRounds: 28, treeScale: 1.1 },
      { level: 10, needRounds: 35, treeScale: 1.2 }
    ]
  },
  {
    type: 'career',
    name: '事业树',
    description: '象征步步高升，让事业蒸蒸日上',
    fortune: '事业运',
    image: '',
    growthConfig: [
      { level: 1, needRounds: 0, treeScale: 0.6 },
      { level: 2, needRounds: 2, treeScale: 0.7 },
      { level: 3, needRounds: 4, treeScale: 0.8 },
      { level: 4, needRounds: 7, treeScale: 0.85 },
      { level: 5, needRounds: 10, treeScale: 0.9 },
      { level: 6, needRounds: 14, treeScale: 0.95 },
      { level: 7, needRounds: 18, treeScale: 1.0 },
      { level: 8, needRounds: 23, treeScale: 1.05 },
      { level: 9, needRounds: 28, treeScale: 1.1 },
      { level: 10, needRounds: 35, treeScale: 1.2 }
    ]
  }
]

exports.main = async (event, context) => {
  try {
    // 先查数据库是否有配置
    const { data } = await db.collection('tree_config').get()

    if (data.length > 0) {
      return { code: 0, data }
    }

    // 数据库为空，初始化默认配置并返回
    for (const config of DEFAULT_TREE_CONFIGS) {
      await db.collection('tree_config').add({ data: config })
    }

    return { code: 0, data: DEFAULT_TREE_CONFIGS }
  } catch (err) {
    console.error('getTreeConfig error:', err)
    // 如果数据库不可用，直接返回默认配置
    return { code: 0, data: DEFAULT_TREE_CONFIGS }
  }
}
