/** 五步导航规则（纯函数，无 React、无请求）。
 *
 *  1 首页/澄清 → 2 规划中 → 3 方案确认 → 4 行程路书 ⇄ 5 分享页。
 *  顶部步骤条默认只做进度指示；只有「本轮已确认」的 4 与 5 之间可以互切。
 *  其余目标一律锁定：用静态元素呈现，既没有 data-act，也不进入键盘焦点顺序。 */

const STEPS = ['home', 'planning', 'proposal', 'book', 'share']

/** 4 与 5 是同一份已确认行程的两种阅读方式，只在这两者之间放行。 */
const PAIRS = { book: ['share'], share: ['book'] }

/**
 * @param {string} step 当前阶段（'home' | 'planning' | 'proposal' | 'book' | 'share'）
 * @param {boolean} confirmed 本轮是否已持有确认后的行程
 * @returns {string[]} 允许点击的目标
 */
function allowedTargets(step, confirmed) {
  if (confirmed !== true) return []
  const list = PAIRS[step]
  return list === undefined ? [] : list.slice()
}

/** 顶部/正文里的导航动作统一在这里校验：不允许的目标直接忽略，不触发任何请求。 */
function canNavigate(step, to, confirmed) {
  if (typeof to !== 'string' || to === '') return false
  if (to === step) return false
  if (STEPS.indexOf(to) < 0) return false
  return allowedTargets(step, confirmed).indexOf(to) >= 0
}

/** 本轮是否处于「已定稿」：只有确认成功后的行程才算，草稿只能停在 3。 */
function isConfirmedTrip(trip) {
  return trip !== null && trip !== undefined && trip.status === 'completed'
}

export { STEPS, allowedTargets, canNavigate, isConfirmedTrip }
