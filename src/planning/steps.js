/** 规划等待页的五行步骤聚合与舞台副文案（纯函数，无 React、无请求）。
 *  节点名以 travel-agent backend/app/graph/travel_graph.py 为准。
 *  行编号是展示分组，与执行顺序、Agent 总数无关；界面不推算「第 N / M 个 Agent」。 */

const ROWS = [
  { title: '理解需求', members: ['parse_request'] },
  { title: '规划策略', members: ['supervisor'] },
  { title: '查景点', members: ['attraction_node'] },
  { title: '酒店与餐厅', members: ['hotel_node', 'restaurant_node'] },
  { title: '行程合成与校验', members: ['route_node', 'transport_node', 'itinerary_compiler_node', 'constraint_validator_node'] },
]

const ACTION = {
  parse_request: '正在理解需求',
  supervisor: '正在分析规划策略',
  attraction_node: '正在查景点',
  hotel_node: '正在查酒店',
  restaurant_node: '正在找餐厅',
  route_node: '正在规划路线',
  transport_node: '正在安排交通',
  itinerary_compiler_node: '正在生成行程',
  constraint_validator_node: '正在校验约束',
  human_approval_node: '等待方案确认',
}

const DONE_TEXT = {
  parse_request: '需求已理解',
  supervisor: '策略已定',
  attraction_node: '景点已推荐',
  hotel_node: '酒店已查',
  restaurant_node: '餐厅已找',
  route_node: '路线已排',
  transport_node: '交通已排',
  itinerary_compiler_node: '行程已生成',
  constraint_validator_node: '约束已校验',
}

function rowOf(agent) {
  return ROWS.findIndex((row) => row.members.indexOf(agent) >= 0)
}

function initialSteps() {
  return { members: {}, lastDone: {}, round: 0, supervisorStatus: null, caption: '', halted: false }
}

/** 返回 { state, accepted }：accepted 表示这条事件真的被消费了。
 *  「已完成且未再次开始的已知节点重复发完成」属于被忽略的重复，不消费它的 progress。 */
function applyStep(state, event, data) {
  const next = Object.assign({}, state, { members: Object.assign({}, state.members), lastDone: Object.assign({}, state.lastDone) })
  const agent = data && typeof data.agent === 'string' ? data.agent : ''
  if (agent === '') return { state: next, accepted: false }
  const at = rowOf(agent)

  if (event === 'agent_start') {
    if (agent === 'supervisor') {
      if (next.supervisorStatus === 'done') next.round += 1
      else if (next.round === 0) next.round = 1
      next.supervisorStatus = 'run'
    }
    if (at >= 0) next.members[agent] = 'run'
    next.caption = ACTION[agent] || (data.display || agent)
    return { state: next, accepted: true }
  }

  if (event === 'agent_done') {
    // 迟到的重复完成：节点已完成且未再次开始时忽略，既不动副文案也不吃它的进度
    if (at >= 0 && state.members[agent] === 'done') return { state: next, accepted: false }
    if (agent === 'supervisor') next.supervisorStatus = 'done'
    if (at >= 0) {
      next.members[agent] = 'done'
      next.lastDone[at] = DONE_TEXT[agent]
      next.caption = DONE_TEXT[agent] + '，等待下一步'
    } else {
      next.caption = ACTION[agent] || (data.display || agent)
    }
    return { state: next, accepted: true }
  }

  return { state: next, accepted: false }
}

function reduceSteps(state, event, data) {
  return applyStep(state, event, data).state
}

/** 取消 / 报错 / 断流：停止运行态，最后未完成的行标「已中断」，已收到的步骤保留。 */
function haltSteps(state) {
  return Object.assign({}, state, { halted: true })
}

/** 假进度条：不跟随后端 progress，纯按时间推进。
 *  0 → 80% 用满 1 分钟，之后卡在 80% 直到规划结束（终态由页面跳转决定）。
 *  这样长时间等待时游客能看到「还在动」，也不会出现后端估值抖动或倒退。 */
const FAKE_PROGRESS_MS = 60000
const FAKE_PROGRESS_MAX = 80

function fakeProgress(elapsedMs) {
  const ms = typeof elapsedMs === 'number' && Number.isFinite(elapsedMs) ? elapsedMs : 0
  if (ms <= 0) return 0
  const ratio = Math.min(1, ms / FAKE_PROGRESS_MS)
  return Math.round(ratio * FAKE_PROGRESS_MAX)
}

/** 进度只接受有限数值并夹到 0..1；无效值返回 null，由调用方保留上一值。 */
function clampProgress(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.max(0, Math.min(1, value))
}

/** 等待页的全部状态：步骤与进度放在同一份里，这样「是否消费这条事件」只判断一次，
 *  进度既不会被历史最高值锁住（真实重规划可以更低），也不会被迟到的重复事件拉回。 */
function initialPlanning() {
  return { steps: initialSteps(), progress: null }
}

function planningReduce(state, event, data) {
  const result = applyStep(state.steps, event, data)
  if (!result.accepted) return { steps: result.state, progress: state.progress }
  const clamped = clampProgress(data && data.progress)
  return { steps: result.state, progress: clamped === null ? state.progress : clamped }
}

/** 视图行：state ∈ wait | run | part | done | halt；right 为可读文本（run 时视图另画指示条）。 */
function rowView(state) {
  return ROWS.map((row, i) => {
    const statuses = row.members.map((node) => state.members[node] || '')
    const running = statuses.indexOf('run') >= 0
    const doneCount = statuses.filter((s) => s === 'done').length
    let kind = 'wait'
    if (running) kind = state.halted ? 'halt' : 'run'
    else if (doneCount === row.members.length) kind = 'done'
    else if (doneCount > 0) kind = 'part'

    let right = '等待'
    if (kind === 'halt') right = '已中断'
    else if (kind === 'run') right = '进行中'
    else if (kind === 'part') right = state.lastDone[i] || ''
    else if (kind === 'done') right = row.members.length === 1 ? row.members[0] : ''

    const title = i === 1 && state.round > 0 ? row.title + ' · 第 ' + state.round + ' 轮' : row.title
    return { n: i + 1, title, state: kind, right }
  })
}

export {
  ROWS, ACTION, DONE_TEXT, initialSteps, reduceSteps, haltSteps, rowView, applyStep, clampProgress, initialPlanning, planningReduce,
  fakeProgress, FAKE_PROGRESS_MS, FAKE_PROGRESS_MAX,
}