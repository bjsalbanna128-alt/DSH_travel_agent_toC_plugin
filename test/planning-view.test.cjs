/**
 * 规划等待页视图渲染测试（源码模块公开入口 createPlanningView）。
 * 极简 React 替身驱动渲染；核对首帧、事件更新、取消/错误终态、mascot 字符串恒定、减少动效样式。
 * 运行：node test/planning-view.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const VIEW = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'view.js')).href
const STEPS = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'steps.js')).href
const MASCOT = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'mascot.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}

const FRAGMENT = Symbol('Fragment')
let hooks = []
let hookAt = 0
function createElement(type, props) {
  const children = Array.prototype.slice.call(arguments, 2)
  return { type, props: props || {}, children }
}
const ReactShim = {
  createElement,
  Fragment: FRAGMENT,
  useState(init) {
    const i = hookAt++
    if (!(i in hooks)) hooks[i] = typeof init === 'function' ? init() : init
    const set = (next) => { hooks[i] = typeof next === 'function' ? next(hooks[i]) : next }
    return [hooks[i], set]
  },
  useRef(init) { const i = hookAt++; if (!(i in hooks)) hooks[i] = { current: init }; return hooks[i] },
  useEffect(fn) { const i = hookAt++; if (!(i in hooks)) hooks[i] = true },
  useMemo(fn) { const i = hookAt++; if (!(i in hooks)) hooks[i] = fn(); return hooks[i] },
  useCallback(fn) { return fn },
}

function stripTags(html) { return String(html || '').replace(/<[^>]*>/g, ' ') }
function textOf(node) {
  if (node === null || node === undefined || node === false || node === true) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (node.type === FRAGMENT) return textOf(node.children)
  const inner = node.props && node.props.dangerouslySetInnerHTML
  return textOf(node.children) + (inner ? ' ' + stripTags(inner.__html) : '')
}
function walk(node, visit) {
  if (node === null || node === undefined || typeof node !== 'object') return
  if (Array.isArray(node)) { node.forEach((n) => walk(n, visit)); return }
  if (node.type === FRAGMENT) { walk(node.children, visit); return }
  visit(node)
  walk(node.children, visit)
}
function findAll(node, pred) {
  const out = []
  walk(node, (n) => { if (pred(n)) out.push(n) })
  return out
}
const byClass = (node, cls) => findAll(node, (n) => typeof n.type === 'string' && String(n.props.className || '').split(' ').indexOf(cls) >= 0)

;(async () => {
  const { createPlanningView } = await import(VIEW)
  const { initialSteps, reduceSteps, haltSteps, initialPlanning, planningReduce } = await import(STEPS)
  const { MASCOT_SVG, MASCOT_CSS } = await import(MASCOT)
  const PlanningView = createPlanningView({ React: ReactShim })

  const render = (props) => { hookAt = 0; return PlanningView(props) }
  const base = { ctx: { destination: '成都', days: 3, travelers: 2, question: '我想去成都玩三天' }, steps: initialSteps(), pct: 0, running: true, error: '', onCancel: () => {}, onReplan: () => {} }

  /* 首帧 */
  let tree = render(base)
  let text = textOf(tree)
  check('首帧有规划中与跳点容器', text.indexOf('规划中') >= 0 && byClass(tree, 'tcp-dots').length === 1)
  check('首帧连接副文案', text.indexOf('正在连接规划服务…') >= 0)
  check('首帧五行等待', byClass(tree, 'tcp-row').length === 5 && (text.match(/等待/g) || []).length >= 5)
  check('首帧实时标签', text.indexOf('实时') >= 0)
  check('首帧有取消按钮', findAll(tree, (n) => n.type === 'button' && textOf(n).indexOf('取消') >= 0).length === 1)
  check('首帧空进度线', byClass(tree, 'tcp-bar')[0].children[0].props.style.width === '0%')
  const mascotNodes = byClass(tree, 'tcp-mascot')
  check('首帧人物注入原稿 SVG', mascotNodes.length === 1 && mascotNodes[0].props.dangerouslySetInnerHTML.__html === MASCOT_SVG)

  /* 事件更新：mascot 字符串恒定（React 不会重置 innerHTML） */
  let steps = reduceSteps(initialSteps(), 'agent_start', { agent: 'attraction_node', display: '景点推荐' })
  tree = render(Object.assign({}, base, { steps, pct: 42 }))
  text = textOf(tree)
  const mascot2 = byClass(tree, 'tcp-mascot')[0]
  check('事件后人物字符串不变', mascot2.props.dangerouslySetInnerHTML.__html === MASCOT_SVG)
  check('副文案随事件更新', text.indexOf('正在查景点') >= 0)
  check('进度线取 pct', byClass(tree, 'tcp-bar')[0].children[0].props.style.width === '42%')
  check('运行行有进行中可读文本', text.indexOf('进行中') >= 0)
  check('运行行有指示条', byClass(tree, 'pg').length === 1)
  check('更新后仍五行', byClass(tree, 'tcp-row').length === 5)

  /* 越界进度夹到 0..1 */
  tree = render(Object.assign({}, base, { pct: 137 }))
  check('进度上限 100%', byClass(tree, 'tcp-bar')[0].children[0].props.style.width === '100%')
  tree = render(Object.assign({}, base, { pct: -3 }))
  check('进度下限 0%', byClass(tree, 'tcp-bar')[0].children[0].props.style.width === '0%')

  /* 取消 / 错误终态 */
  let doneThenRun = reduceSteps(initialSteps(), 'agent_done', { agent: 'parse_request', display: 'parse_request' })
  doneThenRun = reduceSteps(doneThenRun, 'agent_start', { agent: 'attraction_node', display: '景点推荐' })
  const halted = haltSteps(doneThenRun)
  tree = render(Object.assign({}, base, { steps: halted, running: false, end: 'cancel', error: '已取消这次规划' }))
  text = textOf(tree)
  check('终态无取消按钮', findAll(tree, (n) => n.type === 'button' && textOf(n).indexOf('取消') >= 0).length === 0)
  check('终态撤实时标签', text.indexOf('实时') === -1)
  check('终态显示错误信息', text.indexOf('已取消这次规划') >= 0)
  check('终态人物停动效类', findAll(tree, (n) => n.props.className === 'tcp-mascot off').length === 1)
  check('中断行可读文本', text.indexOf('已中断') >= 0)
  check('终态保留已完成步骤', text.indexOf('parse_request') >= 0)
  /* 返修 A：终态舞台文字与底部控件 */
  check('取消终态舞台标题已取消', text.indexOf('已取消') >= 0 && text.indexOf('规划中') === -1)
  check('取消终态收起输入提示', findAll(tree, (n) => n.type === 'input').length === 0)
  const subNode = findAll(tree, (n) => n.props && n.props.role === 'status')[0]
  check('读屏状态区反映取消结果', textOf(subNode) === '已取消这次规划', textOf(subNode))
  tree = render(Object.assign({}, base, { steps: halted, running: false, end: 'error', error: '模型服务超时' }))
  text = textOf(tree)
  check('错误终态舞台标题规划已中断', text.indexOf('规划已中断') >= 0 && text.indexOf('规划中') === -1)
  check('错误终态副文案保留原因', textOf(findAll(tree, (n) => n.props && n.props.role === 'status')[0]) === '模型服务超时')
  check('错误终态收起输入提示', findAll(tree, (n) => n.type === 'input').length === 0)
  tree = render(base)
  check('运行中仍有输入提示与取消', findAll(tree, (n) => n.type === 'input').length === 1 && textOf(tree).indexOf('规划中') >= 0)

  /* 动态文字走文本节点，不拼 HTML */
  const evil = '<img src=x onerror=alert(1)>'
  tree = render(Object.assign({}, base, { ctx: Object.assign({}, base.ctx, { destination: evil }), steps: reduceSteps(initialSteps(), 'agent_start', { agent: 'x_node', display: evil }) }))
  const htmlInjections = []
  walk(tree, (n) => { if (n.props && n.props.dangerouslySetInnerHTML) htmlInjections.push(n.props.dangerouslySetInnerHTML.__html) })
  check('恶意展示名不进 innerHTML', htmlInjections.every((html) => html.indexOf('<img src=x') === -1))
  check('恶意展示名按文本渲染', textOf(tree).indexOf(evil) >= 0)

  /* 取消动作接线 */
  let cancelled = 0
  tree = render(Object.assign({}, base, { onCancel: () => { cancelled += 1 } }))
  const btn = findAll(tree, (n) => n.type === 'button' && textOf(n).indexOf('取消') >= 0)[0]
  btn.props.onClick()
  check('取消按钮接 onCancel', cancelled === 1)

  /* 样式：scoped 前缀 + 减少动效 */
  const styleNode = findAll(tree, (n) => n.type === 'style')[0]
  const css = styleNode.children.join('')
  check('注入 mascot CSS', css.indexOf(MASCOT_CSS) >= 0)
  check('减少动效静止规则', css.indexOf('prefers-reduced-motion:reduce') >= 0)
  check('keyframes 限定 tcm/tcp 前缀', (css.match(/@keyframes\s+([a-z-]+)/g) || []).every((k) => /tcm-|tcp-/.test(k)))
  check('窄屏顶栏规则限定规划页', css.indexOf('.tc-planning-active .tc-search') >= 0)

  /* 假进度条：细线只看 pct，与后端 progress 无关 */
  {
    const width = (pct) => byClass(render(Object.assign({}, base, { pct })), 'tcp-bar')[0].children[0].props.style.width
    check('假进度 0%', width(0) === '0%', width(0))
    check('假进度 10%', width(10) === '10%', width(10))
    check('假进度 40%', width(40) === '40%', width(40))
    check('假进度 80%', width(80) === '80%', width(80))
    check('假进度非数字回落 0', width(undefined) === '0%', width(undefined))
    const withProgressOnly = byClass(render(Object.assign({}, base, { pct: 0, progress: 0.9 })), 'tcp-bar')[0].children[0].props.style.width
    check('旧 progress 入参不再影响细线', withProgressOnly === '0%', withProgressOnly)
  }

  console.log('PASS ' + pass + ' / FAIL ' + fail)
  process.exitCode = fail === 0 ? 0 : 1
})().catch((e) => { console.error('FATAL', e); process.exitCode = 1 })