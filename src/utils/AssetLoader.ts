// ==========================================
// 资源加载器 - 管理加载步骤与进度
// ==========================================

/** 单个加载步骤 */
export interface LoadStep {
  /** 步骤名称（显示给用户） */
  label: string
  /** 权重（决定该步骤占总进度的比例） */
  weight: number
  /** 实际执行函数 */
  execute: () => Promise<void>
}

/** 进度回调参数 */
export interface ProgressUpdate {
  /** 总进度 0-100 */
  percent: number
  /** 当前步骤名称 */
  label: string
  /** 当前步骤序号（从 1 开始） */
  current: number
  /** 总步骤数 */
  total: number
}

export class AssetLoader {
  private steps: LoadStep[] = []
  private onProgress: ((update: ProgressUpdate) => void) | null = null

  /** 添加一个加载步骤 */
  addStep(step: LoadStep): this {
    this.steps.push(step)
    return this
  }

  /** 设置进度回调 */
  setProgressCallback(callback: (update: ProgressUpdate) => void): this {
    this.onProgress = callback
    return this
  }

  /** 获取总权重 */
  private getTotalWeight(): number {
    return this.steps.reduce((sum, step) => sum + step.weight, 0)
  }

  /** 通知进度 */
  private notifyProgress(completedWeight: number, currentLabel: string, currentIndex: number): void {
    if (!this.onProgress) return
    const total = this.getTotalWeight()
    const percent = total > 0 ? Math.round((completedWeight / total) * 100) : 0
    this.onProgress({
      percent: Math.min(percent, 100),
      label: currentLabel,
      current: currentIndex + 1,
      total: this.steps.length
    })
  }

  /** 依次执行所有加载步骤 */
  async run(): Promise<void> {
    let completedWeight = 0
    const total = this.getTotalWeight()

    for (let i = 0; i < this.steps.length; i++) {
      const step = this.steps[i]

      // 开始步骤时先报告一次（基于前序完成权重）
      this.notifyProgress(completedWeight, step.label, i)

      try {
        await step.execute()
      } catch (err) {
        console.warn(`[AssetLoader] 步骤 "${step.label}" 加载失败:`, err)
        // 单个步骤失败不中断整体流程，继续下一步
      }

      // 步骤完成后累加权重
      completedWeight += step.weight
      this.notifyProgress(completedWeight, step.label, i)
    }

    // 确保最终进度到 100%
    if (this.onProgress) {
      this.onProgress({
        percent: 100,
        label: '加载完成',
        current: this.steps.length,
        total: this.steps.length
      })
    }
  }

  /** 重置（可复用实例） */
  reset(): this {
    this.steps = []
    this.onProgress = null
    return this
  }
}
