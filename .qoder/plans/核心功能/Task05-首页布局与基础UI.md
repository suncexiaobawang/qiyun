# Task 5：首页布局与基础 UI

## 任务内容

- 首页 `pages/home/index.vue` 基础布局：
  - 顶部信息栏（用户信息、气运值显示）
  - 中央场景区域（Canvas 占位，先显示树的静态图片）
  - 今日主运展示区域
  - 浇水操作按钮区域
  - 底部导航栏
- 全局样式：疗愈风格、低饱和度、柔和配色
- 通用组件：Button、Modal、Loading

## 页面结构

```
顶部信息栏
  ↓
动态森林场景（Canvas）
  ↓
主树区域
  ↓
今日主运区域
  ↓
浇水操作区
  ↓
底部导航
```

## 设计风格关键词

```
疗愈、柔和、低饱和、呼吸感、梦幻、轻像素
```

## 禁止风格

```
暗黑、高赛博、强科技感、高饱和刺眼色、压迫UI
```

## 涉及文件

- `/src/pages/home/index.vue`
- `/src/pages/home/index.config.ts`
- `/src/styles/variables.scss`
- `/src/styles/global.scss`
- `/src/styles/theme.scss`
