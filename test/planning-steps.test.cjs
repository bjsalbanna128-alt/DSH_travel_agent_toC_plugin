/**
 * 规划五行步骤聚合测试（源码模块公开入口）。
 * 回放规格 §5.1 序列：解析 → 策略 → 景点 → 再次策略 → 再次景点 → 酒店完成。
 * 运行：node test/planning-steps.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const STEPS = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'steps.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}

const start = (agent, display) => ({ event: 'agent_start', data: { agent, display: display || agent, progress: 0.1 } })
const done = (agent, summary) => ({ event: 'agent_done', data: { agent, display: agent, summary: summary || '完成', progress: 0.2 } })

;(async () => {
  const { initialSteps, reduceSteps, haltSteps, rowView, clampProgress, initialPlanning, planningReduce, fakeProgress, FAKE_PROGRESS_MS, FAKE_PROGRESS_MAX } = await import(STEPS)
  const apply = (state, frame) => reduceSteps(state, frame.event, frame.data)
  const kinds = (state) => rowView(state).map((r) => r.state)

  /* 首帧 */
  let s = initialSteps()
  let rows = rowView(s)
  check('首帧五行', rows.length === 5)
  check('首帧全等待', kinds(s).every((k) => k === 'wait'))
  check('首帧右文案等待', rows.every((r) => r.right === '等待'))
  check('首帧无副文案', s.caption === '')
  check('首帧策略无轮次', rows[1].title === '规划策略')

  /* 规格回放序列 */
  const seq = [
    start('parse_request'), done('parse_request'),
    start('supervisor'), done('supervisor'),
    start('attraction_node'), done('attraction_node'),
    start('supervisor'), done('supervisor'),
    start('attraction_node'), done('attraction_node'),
    done('hotel_node'),
  ]
  const snapshots = []
  for (const frame of seq) { s = apply(s, frame); snapshots.push(s) }
  rows = rowView(s)
  check('回放后仍五行', rows.length === 5)
  check('策略到第 2 轮', rows[1].title === '规划策略 · 第 2 轮', rows[1].title)
  check('回放后无残留运行态', kinds(s).indexOf('run') === -1, kinds(s).join(','))
  check('酒店完成不提前勾整组', rows[3].state === 'part', rows[3].state)
  check('部分完成显示最近动作', rows[3].right === '酒店已查', rows[3].right)
  check('单节点完成显示节点名', rows[0].right === 'parse_request' && rows[2].right === 'attraction_node')
  check('单节点完成为绿勾态', rows[0].state === 'done' && rows[2].state === 'done')

  /* 过程中的副文案与运行态 */
  check('景点开始副文案', snapshots[4].caption === '正在查景点', snapshots[4].caption)
  check('景点开始行运行', rowView(snapshots[4])[2].state === 'run')
  check('景点完成等下一步', snapshots[5].caption === '景点已推荐，等待下一步', snapshots[5].caption)
  check('策略首轮标题', rowView(snapshots[2])[1].title === '规划策略 · 第 1 轮')

  /* 重复完成幂等 */
  const twice = apply(s, done('hotel_node'))
  check('重复完成幂等', JSON.stringify(twice) === JSON.stringify(s))

  /* 迟到的重复完成不覆盖当前动作（返修 B） */
  let late = apply(initialSteps(), done('parse_request'))
  late = apply(late, start('hotel_node'))
  const lateBefore = JSON.stringify(late)
  late = apply(late, done('parse_request'))
  check('迟到重复完成被忽略', JSON.stringify(late) === lateBefore)
  check('酒店仍运行', rowView(late)[3].state === 'run')
  check('副文案仍指向酒店', late.caption === '正在查酒店', late.caption)
  check('解析行保持完成', rowView(late)[0].state === 'done')
  let rerun = apply(late, done('hotel_node'))
  rerun = apply(rerun, start('hotel_node'))
  rerun = apply(rerun, done('hotel_node'))
  const rerunDup = apply(rerun, done('hotel_node'))
  check('重跑后完成仍生效且重复忽略', rowView(rerun)[3].state === 'part' && rowView(rerun)[3].right === '酒店已查' && JSON.stringify(rerunDup) === JSON.stringify(rerun))

  /* 进度只收有限数值并夹到 0..1（无效值交给调用方保留上一值） */
  check('NaN 视为无效', clampProgress(NaN) === null)
  check('Infinity 视为无效', clampProgress(Infinity) === null)
  check('字符串视为无效', clampProgress('0.9') === null)
  check('缺失视为无效', clampProgress(undefined) === null)
  check('首帧有效 0', clampProgress(0) === 0)
  check('上限夹取', clampProgress(1.7) === 1)
  check('下限夹取', clampProgress(-1) === 0)
  check('正常接收', clampProgress(0.5) === 0.5)

  /* §8 返修：进度跟随「事件是否被消费」，不再锁历史最高值 */
  const frame = (event, agent, progress) => ({ event, data: { agent, display: agent, progress } })
  let p = initialPlanning()
  check('首帧无进度', p.progress === null)
  p = planningReduce(p, 'agent_done', frame('agent_done', 'parse_request', 0.05).data)
  check('解析完成 → 5%', p.progress === 0.05, p.progress)
  p = planningReduce(p, 'agent_start', frame('agent_start', 'hotel_node', 0.5).data)
  check('酒店开始 → 50%', p.progress === 0.5, p.progress)
  p = planningReduce(p, 'agent_done', frame('agent_done', 'parse_request', 0.05).data)
  check('迟到的重复完成不动进度', p.progress === 0.5, p.progress)
  check('迟到的重复完成不动副文案', p.steps.caption === '正在查酒店', p.steps.caption)
  check('酒店行仍在运行', rowView(p.steps)[3].state === 'run')
  p = planningReduce(p, 'agent_start', frame('agent_start', 'parse_request', 0.05).data)
  check('新一轮解析开始 → 5%', p.progress === 0.05, p.progress)
  check('新一轮解析行回到运行', rowView(p.steps)[0].state === 'run')
  p = planningReduce(p, 'agent_done', frame('agent_done', 'parse_request', 0.1).data)
  check('新一轮解析完成 → 10%', p.progress === 0.1, p.progress)

  /* 无效进度不覆盖上一值，但步骤照样更新 */
  let q = planningReduce(initialPlanning(), 'agent_start', { agent: 'hotel_node', progress: 0.4 })
  q = planningReduce(q, 'agent_start', { agent: 'restaurant_node', progress: 'x' })
  check('无效进度保留上一值', q.progress === 0.4, q.progress)
  check('无效进度仍推进步骤', q.steps.caption === '正在找餐厅', q.steps.caption)

  /* 后端回到更低的阶段也照单接收 */
  let r = planningReduce(initialPlanning(), 'agent_start', { agent: 'hotel_node', progress: 0.5 })
  r = planningReduce(r, 'agent_start', { agent: 'supervisor', progress: 0.1 })
  check('回到 supervisor 时进度降到 10%', r.progress === 0.1, r.progress)

  /* 新请求重置 */
  check('新请求重置进度', initialPlanning().progress === null)
  check('新请求重置步骤', rowView(initialPlanning().steps).every((x) => x.state === 'wait'))

  /* 假进度条曲线：0→80% 一分钟，之后卡住 */
  check('假进度上限常量', FAKE_PROGRESS_MAX === 80)
  check('假进度时长常量', FAKE_PROGRESS_MS === 60000)
  check('假进度 0 秒', fakeProgress(0) === 0)
  check('假进度 7.5 秒', fakeProgress(7500) === 10)
  check('假进度 15 秒', fakeProgress(15000) === 20)
  check('假进度 30 秒', fakeProgress(30000) === 40)
  check('假进度 45 秒', fakeProgress(45000) === 60)
  check('假进度 60 秒到顶', fakeProgress(60000) === 80)
  check('假进度 60 秒后卡住', fakeProgress(120000) === 80)
  check('假进度负数归零', fakeProgress(-1000) === 0)
  check('假进度非数字归零', fakeProgress(undefined) === 0)
  check('假进度永不超 80', [0, 1000, 59000, 60001, 999999].every((ms) => fakeProgress(ms) <= 80))

  /* 只有完成事件也能显示 */
  let only = apply(initialSteps(), done('hotel_node'))
  check('仅完成事件可见结果', rowView(only)[3].state === 'part' && rowView(only)[3].right === '酒店已查')

  /* 路线 / 交通 / 合成 / 校验 映射 */
  let g = initialSteps()
  const expectCaption = [
    ['route_node', '正在规划路线'],
    ['transport_node', '正在安排交通'],
    ['itinerary_compiler_node', '正在生成行程'],
    ['constraint_validator_node', '正在校验约束'],
  ]
  for (const [agent, text] of expectCaption) {
    g = apply(g, start(agent))
    check('副文案 ' + agent, g.caption === text, g.caption)
    check('第五行运行 ' + agent, rowView(g)[4].state === 'run')
  }
  g = apply(g, done('route_node'))
  check('有成员运行时行仍运行态', rowView(g)[4].state === 'run')
  let part = apply(initialSteps(), start('route_node'))
  part = apply(part, done('route_node'))
  check('组内部分完成文案', rowView(part)[4].state === 'part' && rowView(part)[4].right === '路线已排')
  g = apply(g, done('transport_node'))
  g = apply(g, done('itinerary_compiler_node'))
  g = apply(g, done('constraint_validator_node'))
  check('全组完成才绿勾', rowView(g)[4].state === 'done' && rowView(g)[4].right === '')

  /* 酒店 + 餐厅齐了才整组完成 */
  let h2 = apply(only, done('restaurant_node'))
  check('酒店餐厅齐整组完成', rowView(h2)[3].state === 'done')

  /* 未知节点：只更新舞台副文案，五行不动 */
  const before = JSON.stringify(rowView(s))
  const unk = apply(s, start('mystery_node', '神秘节点'))
  check('未知节点不动五行', JSON.stringify(rowView(unk)) === before)
  check('未知节点用展示名', unk.caption === '神秘节点', unk.caption)

  /* human_approval 不计成员 */
  let ap = apply(g, start('human_approval_node'))
  check('等待确认副文案', ap.caption === '等待方案确认')
  check('等待确认不计成员', JSON.stringify(rowView(ap)) === JSON.stringify(rowView(g)))

  /* 景点重跑：以最新一次为准 */
  let re = apply(s, start('attraction_node'))
  check('重跑回到运行态', rowView(re)[2].state === 'run')
  re = apply(re, done('attraction_node'))
  check('重跑完成覆盖', rowView(re)[2].state === 'done')

  /* supervisor 运行中重复开始不加轮次 */
  let sup = apply(initialSteps(), start('supervisor'))
  sup = apply(sup, start('supervisor'))
  check('运行中重复开始不加轮', sup.round === 1, sup.round)

  /* 中断：运行行标已中断，已完成保留 */
  const halted = haltSteps(apply(s, start('attraction_node')))
  const hrows = rowView(halted)
  check('中断行标已中断', hrows[2].state === 'halt' && hrows[2].right === '已中断')
  check('中断保留已完成', hrows[0].state === 'done')

  /* 新请求重置 */
  const fresh = initialSteps()
  check('重置回全等待', kinds(fresh).every((k) => k === 'wait') && fresh.round === 0 && fresh.caption === '')

  console.log('PASS ' + pass + ' / FAIL ' + fail)
  process.exitCode = fail === 0 ? 0 : 1
})().catch((e) => { console.error('FATAL', e); process.exitCode = 1 })