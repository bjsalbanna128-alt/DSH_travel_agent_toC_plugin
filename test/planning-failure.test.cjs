/**
 * 规划失败卡与超时的回归测试（纯函数 + 视图片段）。
 * 覆盖：错误分类、文案与去重、卡片 HTML（一次播报、纯文本、无原始报错）、
 * 澄清/规划/方案确认三个入口的接线、超时判定与取消区分。
 * 运行：node test/planning-failure.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const PLANNING = path.join(__dirname, '..', 'src', 'planning')
const FAILURE = pathToFileURL(path.join(PLANNING, 'failure.js')).href
const PAGES = pathToFileURL(path.join(PLANNING, 'pages.js')).href
const MASCOT = pathToFileURL(path.join(PLANNING, 'mascot.js')).href
const VIEW = pathToFileURL(path.join(PLANNING, 'view.js')).href
const HTTP = pathToFileURL(path.join(PLANNING, 'http.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}
const count = (text, needle) => String(text).split(needle).length - 1

;(async () => {
  const F = await import(FAILURE)
  const { pageHome, pageClarify, pageProposal } = await import(PAGES)
  const { MASCOT_FAIL_SVG, MASCOT_FAIL_CSS } = await import(MASCOT)
  const http = await import(HTTP)

  /* ===== 1. 分类 ===== */
  const netError = new TypeError('Failed to fetch')
  check('网络失败 → 连不上', F.classifyFailure(netError, 'clarify').kind === 'offline')
  check('网络失败标题', F.classifyFailure(netError, 'plan').title === '暂时连不上规划服务')
  const timeout = new Error('请求超时'); timeout.name = 'TimeoutError'
  check('超时 → 超时卡', F.classifyFailure(timeout, 'clarify').kind === 'timeout')
  check('超时标题', F.classifyFailure(timeout, 'plan').title === '等待规划服务响应超时')
  check('HTTP 408 视为超时', F.classifyFailure({ status: 408, message: 'x' }, 'clarify').kind === 'timeout')
  check('HTTP 504 视为超时', F.classifyFailure({ status: 504, message: 'x' }, 'clarify').kind === 'timeout')
  check('澄清业务失败不换失败页', F.classifyFailure({ status: 500, message: 'boom' }, 'clarify') === null)
  check('澄清 4xx 同样不换失败页', F.classifyFailure({ status: 422, message: 'x' }, 'clarify') === null)
  check('业务错误判定', F.isBusinessError({ status: 409 }) === true)
  check('网络错误不算业务错误', F.isBusinessError(netError) === false)
  check('澄清无状态异常仍给失败页', F.classifyFailure(new Error('协议不一致'), 'clarify').kind === 'clarify')
  check('规划其它失败 → 未能完成', F.classifyFailure({ status: 500, message: 'boom' }, 'plan').title === '这次行程规划未能完成')
  check('调整失败 → 未收到调整结果', F.classifyFailure({ status: 500 }, 'adjust').title === '暂未收到调整结果')
  check('确认失败 → 未收到确认结果', F.classifyFailure({ status: 500 }, 'confirm').title === '暂未收到确认结果')
  check('流中断卡片', F.buildFailure(F.FAIL_INTERRUPTED).title === '规划连接已中断')
  check('网络类判定', F.isNetworkError(netError) === true)
  check('超时不算网络类', F.isNetworkError(timeout) === false)
  check('每种分类都有标题与说明', ['offline', 'timeout', 'interrupted', 'clarify', 'plan', 'adjust', 'confirm']
    .every((k) => { const f = F.buildFailure(k); return f.title !== '' && f.detail !== '' }))

  /* ===== 2. 卡片 HTML ===== */
  const card = F.failureCardHtml(F.buildFailure('offline'))
  check('卡片带失败kind', card.indexOf('data-kind="offline"') >= 0)
  check('卡片含吉祥物', card.indexOf(MASCOT_FAIL_SVG) >= 0)
  check('卡片标题', card.indexOf('暂时连不上规划服务') >= 0)
  check('卡片说明', card.indexOf('请检查网络，或稍后重新规划。') >= 0)
  check('卡片只有一个返回首页', count(card, 'data-act="replan"') === 1)
  check('卡片只有一处读屏播报', count(card, 'role="status"') === 1)
  check('吉祥物对读屏隐藏', card.indexOf('aria-hidden="true"') >= 0)
  check('不出现原始报错', card.indexOf('Failed to fetch') < 0 && card.indexOf('TypeError') < 0)
  check('不出现接口地址', card.indexOf('127.0.0.1') < 0 && card.indexOf('/api/') < 0)
  const confirmCard = F.failureCardHtml(F.buildFailure('confirm'))
  check('确认未知多一个查看状态', count(confirmCard, 'data-act="refresh-trip"') === 1)
  check('其它卡片没有查看状态', count(card, 'data-act="refresh-trip"') === 0)

  /* ===== 3. 吉祥物失败姿态 ===== */
  check('失败 SVG 含叉眼', MASCOT_FAIL_SVG.indexOf('m44 60 8 8') >= 0)
  check('失败 SVG 含汗滴', MASCOT_FAIL_SVG.indexOf('tcf-sweat') >= 0)
  check('失败 CSS 有摇晃', MASCOT_FAIL_CSS.indexOf('tcf-wobble 2.4s') >= 0)
  check('失败 CSS 有汗滴循环', MASCOT_FAIL_CSS.indexOf('tcf-sweat 1.6s') >= 0)
  check('失败 CSS 减少动效静止', MASCOT_FAIL_CSS.indexOf('prefers-reduced-motion:reduce') >= 0)

  /* ===== 4. 澄清入口 ===== */
  const clarifyFailed = pageClarify({
    chat: [{ role: 'user', text: '我想去成都，3 天，2 人' }],
    ready: true, request: { destination: '成都', days: 3 }, failure: F.buildFailure('offline'),
  })
  check('澄清失败有卡片', count(clarifyFailed, 'class="tc-fail"') === 1)
  check('澄清失败保留原消息', clarifyFailed.indexOf('我想去成都，3 天，2 人') >= 0)
  check('澄清失败收起发送框', clarifyFailed.indexOf('data-clarify') < 0)
  check('澄清失败收起开始规划', clarifyFailed.indexOf('data-act="plan-from-dialog"') < 0)
  check('澄清失败不再有旧红条', clarifyFailed.indexOf('class="tc-err"') < 0)
  check('澄清失败面包屑说明', clarifyFailed.indexOf('这次没问成') >= 0)

  const clarifyOk = pageClarify({ chat: [], dialog: { action: 'ready', thread_id: 'chat', turn: 3,
    planning_summary: '从北京到成都，2026年12月1日出发，三天，两人，整趟八千元' }, failure: null })
  check('无失败时仍可发送', clarifyOk.indexOf('data-clarify') >= 0)
  check('无失败时仍有开始规划', clarifyOk.indexOf('data-act="plan-from-dialog"') >= 0)
  check('无失败时无卡片', clarifyOk.indexOf('class="tc-fail"') < 0)

  const clarifyAmbiguous = pageClarify({
    chat: [{ role: 'agent', text: '请重新说一下从哪儿出发、到哪儿玩。' }],
    dialog: {
      action: 'ask', turn: 1, travel_request: { days: 4 }, missing_fields: ['departure_city', 'destination'],
      pending: [{ field: 'city_role', reason: 'city_role_ambiguous', city: '上海' }],
    },
  })
  check('歧义待确认显示中文且可以继续回答', clarifyAmbiguous.includes('待确认：城市是出发地还是目的地')
    && clarifyAmbiguous.includes('请重新说一下') && clarifyAmbiguous.includes('data-clarify')
    && !clarifyAmbiguous.includes('data-act="plan-from-dialog"'))
  const home = pageHome()
  check('首页上海快捷示例明确目的地', home.planner.includes('data-fill="和闺蜜去上海逛街 4 天"'))
  check('地点卡填入明确的目的地短语', home.sections.includes('data-fill="想去成都"'))

  /* ===== 5. 方案确认入口 ===== */
  const draft = {
    id: 'abcdef123456', title: '成都 3 天', destination: '成都', days: 3, travelers: 2,
    budget: 2560, version: 2, status: 'draft', question: '想要轻松一点',
    dayList: [{ n: 1, label: '', tag: '', date: '', nodes: [{ title: '宽窄巷子', sub: '', tag: '第1站' }] }],
    costs: [], tips: '',
  }
  const proposalFailed = pageProposal(draft, '第 2 天少一个景点', F.buildFailure('adjust'))
  check('方案确认失败有卡片', count(proposalFailed, 'class="tc-fail"') === 1)
  check('方案确认失败保留草稿标题', proposalFailed.indexOf('成都 3 天') >= 0)
  check('方案确认失败保留版本', proposalFailed.indexOf('v2') >= 0)
  check('方案确认失败保留调整意见', proposalFailed.indexOf('第 2 天少一个景点') >= 0)
  check('方案确认失败保留确认按钮', proposalFailed.indexOf('data-act="approve"') >= 0)
  check('方案确认失败保留调整按钮', proposalFailed.indexOf('data-act="adjust"') >= 0)
  check('方案确认失败有返回首页', proposalFailed.indexOf('data-act="replan"') >= 0)
  check('方案确认无失败无卡片', pageProposal(draft, '', null).indexOf('class="tc-fail"') < 0)

  /* ===== 6. 超时工具与取消区分 ===== */
  check('澄清超时 120 秒', http.CLARIFY_TIMEOUT_MS === 120000)
  check('流超时 180 秒', http.STREAM_TIMEOUT_MS === 180000)
  const ac = new AbortController()
  const wait = http.armWait(ac.signal, 20)
  check('计时器初始未超时', wait.timedOut() === false)
  await new Promise((r) => setTimeout(r, 45))
  check('到点标记超时', wait.timedOut() === true)
  check('超时会让 signal abort', wait.signal.aborted === true)
  wait.stop()
  const ac2 = new AbortController()
  const wait2 = http.armWait(ac2.signal, 1000)
  ac2.abort()
  await new Promise((r) => setTimeout(r, 5))
  check('游客取消不算超时', wait2.timedOut() === false && wait2.signal.aborted === true)
  wait2.stop()
  const ac3 = new AbortController()
  const wait3 = http.armWait(ac3.signal, 40)
  await new Promise((r) => setTimeout(r, 25))
  wait3.arm()
  await new Promise((r) => setTimeout(r, 25))
  check('续期后未超时', wait3.timedOut() === false)
  wait3.stop()
  check('超时错误可识别', http.timeoutError().name === 'TimeoutError')

  /* ===== 7. 等待视图的失败态（React 渲染） ===== */
  const FRAGMENT = Symbol('Fragment')
  let hooks = []
  let hookAt = 0
  function createElement(type, props) { return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) } }
  const ReactShim = {
    createElement, Fragment: FRAGMENT,
    useState(init) { const i = hookAt++; if (!(i in hooks)) hooks[i] = typeof init === 'function' ? init() : init; return [hooks[i], () => {}] },
    useRef(init) { const i = hookAt++; if (!(i in hooks)) hooks[i] = { current: init }; return hooks[i] },
    useEffect() {}, useMemo: (fn) => fn(), useCallback: (fn) => fn,
  }
  const { createPlanningView } = await import(VIEW)
  const View = createPlanningView({ React: ReactShim })
  const walk = (node, visit) => {
    if (node === null || node === undefined || typeof node !== 'object') return
    if (Array.isArray(node)) { node.forEach((n) => walk(n, visit)); return }
    visit(node)
    walk(node.children, visit)
  }
  const html = (tree) => {
    let out = ''
    walk(tree, (n) => { const d = n.props && n.props.dangerouslySetInnerHTML; if (d && d.__html) out += d.__html })
    return out
  }
  const buttons = (tree) => {
    const list = []
    walk(tree, (n) => { if (n.type === 'button') list.push(n) })
    return list
  }
  const baseProps = {
    ctx: { destination: '成都', days: 3, travelers: 2, question: '想去成都' },
    steps: { members: {}, lastDone: {}, round: 0, supervisorStatus: null, caption: '', halted: true },
    pct: 40, running: false, end: 'error', error: '', onCancel: () => {}, onReplan: () => {},
  }
  const render = (extra) => { hookAt = 0; return View(Object.assign({}, baseProps, extra)) }

  const failedTree = render({ failure: F.buildFailure('interrupted') })
  const failedHtml = html(failedTree)
  check('失败舞台渲染卡片', failedHtml.indexOf('规划连接已中断') >= 0)
  check('失败舞台没有进度条', failedHtml.indexOf('tcp-bar') < 0 && html(failedTree).indexOf('tc-dock') < 0)
  check('失败舞台没有取消按钮', buttons(failedTree).every((b) => String(b.props.className || '').indexOf('tc-btn line') < 0))
  check('失败舞台只有一个返回首页', count(failedHtml, 'data-act="replan"') === 1, count(failedHtml, 'data-act="replan"'))
  check('失败舞台无内联红条', failedHtml.indexOf('class="tc-err"') < 0)

  const okTree = render({ failure: null, running: true, end: '' })
  check('无失败时仍是进度舞台', html(okTree).indexOf('tcp-bar') >= 0 || JSON.stringify(okTree).indexOf('tcp-bar') >= 0)
  check('无失败时没有失败卡', html(okTree).indexOf('class="tc-fail"') < 0)

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => { console.error(e); process.exit(1) })
