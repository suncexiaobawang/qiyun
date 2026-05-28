---
description: 
---
# 微信小程序发布前检查

## 概述
微信小程序上线前的完整检查清单，确保功能、性能、安全和用户体验都达到发布标准。

## 检查阶段

### 阶段一：功能完整性检查

#### 1. 核心功能测试
- [ ] 所有页面正常渲染
- [ ] 页面跳转逻辑正确
- [ ] 数据加载和显示正常
- [ ] 表单提交和验证完整
- [ ] 支付流程完整（如适用）
- [ ] 登录和授权流程正常
- [ ] 分享功能正常
- [ ] 订阅消息正常（如适用）

#### 2. 边界条件测试
- [ ] 空数据状态处理
- [ ] 网络异常处理
- [ ] 权限拒绝处理
- [ ] 数据加载失败处理
- [ ] 超时处理
- [ ] 并发操作处理
- [ ] 快速点击处理

#### 3. 用户体验测试
- [ ] Loading 状态合理
- [ ] 错误提示友好
- [ ] 空状态有引导
- [ ] 操作有反馈
- [ ] 按钮状态正确（loading、disabled）
- [ ] 页面刷新机制合理

### 阶段二：性能检查

#### 1. 启动性能
- [ ] 首屏加载时间 < 1.5s
- [ ] 主包体积 < 2MB
- [ ] 分包策略合理
- [ ] 预加载配置正确

#### 2. 运行性能
- [ ] 页面切换流畅（60fps）
- [ ] 列表滚动流畅
- [ ] 无明显卡顿
- [ ] 内存占用 < 200MB
- [ ] setData 频率合理

#### 3. 网络性能
- [ ] 请求数量合理
- [ ] 请求有缓存策略
- [ ] 图片使用 CDN
- [ ] 图片已压缩
- [ ] 使用 WebP 格式

### 阶段三：兼容性检查

#### 1. 设备兼容
- [ ] iOS 测试通过（iPhone 12-15）
- [ ] Android 测试通过（主流品牌）
- [ ] iPad 适配（如支持）
- [ ] 不同屏幕尺寸适配
- [ ] 安全区域适配（刘海屏、底部横条）

#### 2. 系统版本
- [ ] 基础库版本要求明确
- [ ] 兼容微信最新版本
- [ ] 兼容旧版微信（最近 3 个版本）
- [ ] iOS 系统版本兼容
- [ ] Android 系统版本兼容

#### 3. 功能降级
- [ ] 不支持的特性有降级方案
- [ ] 新 API 有兼容处理
- [ ] 低版本基础库提示升级

```typescript
// 检查基础库版本
const { SDKVersion } = Taro.getSystemInfoSync()

function isSupportAPI(minVersion: string): boolean {
  return compareVersion(SDKVersion, minVersion) >= 0
}

if (!isSupportAPI('2.20.0')) {
  Taro.showModal({
    title: '提示',
    content: '当前微信版本过低，部分功能可能无法正常使用'
  })
}
```

### 阶段四：安全检查

#### 1. 数据安全
- [ ] Token 安全存储
- [ ] 敏感数据加密传输
- [ ] 请求签名验证
- [ ] 防重放攻击
- [ ] SQL 注入防护（后端）
- [ ] XSS 防护

#### 2. 接口安全
- [ ] HTTPS 强制
- [ ] 接口权限验证
- [ ] 参数校验完整
- [ ] 频率限制
- [ ] 敏感信息不暴露在 URL

#### 3. 业务安全
- [ ] 支付金额校验
- [ ] 订单防重提交
- [ ] 库存并发控制
- [ ] 防刷机制
- [ ] 异常行为监控

#### 4. 代码安全
- [ ] 无敏感信息硬编码
- [ ] 无 console.log（生产环境）
- [ ] 无调试代码
- [ ] 混淆压缩
- [ ] 源码保护

```typescript
// 生产环境禁用 console
if (process.env.NODE_ENV === 'production') {
  console.log = () => {}
  console.warn = () => {}
  console.debug = () => {}
}
```

### 阶段五：配置检查

#### 1. app.json 配置
- [ ] 页面路径完整
- [ ] 权限声明完整（scope）
- [ ] 导航栏配置正确
- [ ] tabBar 配置正确
- [ ] 网络超时设置合理
- [ ] 调试模式关闭

```json
{
  "pages": [
    "pages/index/index",
    "pages/user/index"
  ],
  "permission": {
    "scope.userLocation": {
      "desc": "你的位置信息将用于小程序位置接口的效果展示"
    }
  },
  "requiredPrivateInfos": [
    "getLocation",
    "chooseLocation"
  ],
  "networkTimeout": {
    "request": 10000,
    "downloadFile": 10000
  },
  "debug": false
}
```

#### 2. 项目配置
- [ ] 环境变量正确
- [ ] API 地址正确（生产环境）
- [ ] CDN 地址正确
- [ ] 版本号设置
- [ ] 描述信息完整

#### 3. 隐私合规
- [ ] 隐私政策完整
- [ ] 用户协议完整
- [ ] 权限申请有说明
- [ ] 数据收集合规
- [ ] 用户信息保护

### 阶段六：代码质量检查

#### 1. 代码规范
- [ ] ESLint 检查通过
- [ ] TypeScript 类型检查通过
- [ ] Prettier 格式化
- [ ] 无未使用的导入
- [ ] 无未使用的变量

#### 2. 代码审查
- [ ] 核心逻辑有注释
- [ ] 复杂算法有说明
- [ ] 代码可维护性好
- [ ] 无重复代码
- [ ] 命名规范统一

#### 3. 测试覆盖
- [ ] 单元测试覆盖核心逻辑
- [ ] 集成测试通过
- [ ] E2E 测试关键流程
- [ ] 测试覆盖率 > 70%

```bash
# 运行测试
npm run test

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

### 阶段七：文档检查

#### 1. 技术文档
- [ ] README 完整
- [ ] 部署文档完整
- [ ] API 文档更新
- [ ] 数据库变更文档
- [ ] 环境变量说明

#### 2. 用户文档
- [ ] 使用手册
- [ ] 常见问题 FAQ
- [ ] 客服话术
- [ ] 操作指南

#### 3. 版本记录
- [ ] CHANGELOG 更新
- [ ] 版本号递增
- [ ] 更新说明清晰
- [ ] 已知问题记录

### 阶段八：发布准备

#### 1. 代码准备
- [ ] 代码已提交
- [ ] 代码已审查
- [ ] 分支合并完成
- [ ] Tag 标记版本

```bash
git add .
git commit -m "release: v1.0.0"
git tag v1.0.0
git push origin main --tags
```

#### 2. 构建准备
- [ ] 依赖安装完整
- [ ] 环境变量配置
- [ ] 构建脚本正确
- [ ] 产物检查

```bash
# 清理构建
npm run clean

# 安装依赖
npm ci

# 构建生产版本
npm run build:prod
```

#### 3. 上传准备
- [ ] 开发者工具最新版本
- [ ] 开发者权限
- [ ] AppID 正确
- [ ] 上传说明填写

## 自动化检查脚本

### package.json scripts
```json
{
  "scripts": {
    "pre-release": "npm run lint && npm run type-check && npm run test",
    "build:prod": "taro build --type weapp --mode production",
    "check:size": "bundlesize",
    "check:deps": "npm audit",
    "release": "npm run pre-release && npm run build:prod"
  }
}
```

### 发布前检查脚本
```bash
#!/bin/bash
# scripts/pre-release-check.sh

echo "🔍 开始发布前检查..."

# 1. 代码检查
echo "📝 代码检查..."
npm run lint
if [ $? -ne 0 ]; then
  echo "❌ 代码检查失败"
  exit 1
fi

# 2. 类型检查
echo "🔤 类型检查..."
npm run type-check
if [ $? -ne 0 ]; then
  echo "❌ 类型检查失败"
  exit 1
fi

# 3. 测试
echo "🧪 运行测试..."
npm run test
if [ $? -ne 0 ]; then
  echo "❌ 测试失败"
  exit 1
fi

# 4. 构建
echo "🏗️ 构建生产版本..."
npm run build:prod
if [ $? -ne 0 ]; then
  echo "❌ 构建失败"
  exit 1
fi

# 5. 包体积检查
echo "📦 检查包体积..."
dist_size=$(du -sk dist | cut -f1)
if [ $dist_size -gt 2048 ]; then
  echo "❌ 主包体积超过 2MB: ${dist_size}KB"
  exit 1
fi

echo "✅ 所有检查通过！"
echo "📊 包体积: ${dist_size}KB"
```

## 发布清单

### 提交审核前
- [ ] 所有检查项通过
- [ ] 截图和说明准备
- [ ] 测试账号准备（如需要）
- [ ] 类目选择正确
- [ ] 标签设置合理

### 审核中
- [ ] 关注审核状态
- [ ] 及时响应审核反馈
- [ ] 准备回滚方案

### 审核通过后
- [ ] 选择发布时间
- [ ] 灰度发布（可选）
- [ ] 全量发布
- [ ] 监控线上表现

### 发布后
- [ ] 监控错误日志
- [ ] 收集用户反馈
- [ ] 性能数据监控
- [ ] 准备热修复方案

## 回滚方案

### 快速回滚步骤
```bash
# 1. 切换回上一版本
git checkout v0.9.0

# 2. 重新构建
npm run build:prod

# 3. 上传审核
# 在微信开发者工具中上传
```

### 热修复流程
```bash
# 1. 创建热修复分支
git checkout -b hotfix/fix-issue

# 2. 修复问题
# ... 修改代码 ...

# 3. 测试
npm run test

# 4. 合并到主分支
git checkout main
git merge hotfix/fix-issue

# 5. 发布
npm run release
```

## 输出要求

发布检查完成后，输出：

1. **检查报告**（各项检查结果）
2. **问题清单**（需要修复的问题）
3. **性能数据**（关键性能指标）
4. **安全评分**（安全性评估）
5. **发布建议**（是否可以发布）
6. **回滚方案**（如出现问题如何处理）

## 发布模板

### 版本说明模板
```markdown
## v{version} - {date}

### ✨ 新增功能
- 功能 1
- 功能 2

### 🐛 问题修复
- 修复问题 1
- 修复问题 2

### ⚡ 性能优化
- 优化 1
- 优化 2

### 📝 其他更新
- 更新 1
```

### 审核说明模板
```
本次更新主要内容：
1. 新增 XXX 功能
2. 优化 XXX 体验
3. 修复 XXX 问题

测试账号：test_user / test_pass
特殊说明：XXX
```
