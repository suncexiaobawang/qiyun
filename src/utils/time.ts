// ==========================================
// 时间工具
// ==========================================

/**
 * 获取今天的日期字符串 YYYY-MM-DD
 */
export function getTodayStr(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 获取当前小时
 */
export function getCurrentHour(): number {
  return new Date().getHours()
}

/**
 * 判断时段：day / dusk / night
 */
export function getTimePeriod(): 'day' | 'dusk' | 'night' {
  const hour = getCurrentHour()
  if (hour >= 6 && hour < 18) return 'day'
  if (hour >= 18 && hour < 20) return 'dusk'
  return 'night'
}

/**
 * 计算两个日期之间的天数差
 */
export function daysBetween(dateStr1: string, dateStr2: string): number {
  const d1 = new Date(dateStr1).getTime()
  const d2 = new Date(dateStr2).getTime()
  return Math.floor(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24))
}

/**
 * 获取当前 ISO 时间字符串
 */
export function nowISO(): string {
  return new Date().toISOString()
}
