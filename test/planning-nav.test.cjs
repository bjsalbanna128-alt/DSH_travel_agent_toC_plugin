/**
 * 五步导航与页面动作回归（纯函数 / 字符串视图，无浏览器）。
 * 覆盖：可点目标矩阵、步骤条的当前/锁定呈现、正文入口收口、重新规划入口位置。
 * 运行：node test/planning-nav.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const PLANNING = path.join(__dirname, '..', 'src', 'planning')
const NAV = pathToFileURL(path.join(PLANNING, 'nav.js')).href
const PAGES = pathToFileURL(path.join(PLANNING, 'pages.js')).href
const VIEW = pathToFileURL(path.join(PLANNING, 'view.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}

const count = (html, needle) => String(html).split(needle).length - 1

;(async () => {
  const { allowedTargets, canNavigate, isConfirmedTrip, STEPS } = await import(NAV)
  const { flowBar, pageProposal, pageBook, pagePlanPreview, pageShare } = await import(PAGES)

  /* ===== 1. 可点目标矩阵 ===== */
  check('步骤集合未变', STEPS.join(','), 'home,planning,proposal,book,share')
  check('首页无目标', allowedTargets('home', true).length === 0)
  check('澄清中无目标', canNavigate('home', 'share', true) === false)
  check('规划中无目标', allowedTargets('planning', true).length === 0)
  check('方案确认无目标', allowedTargets('proposal', true).length === 0)
  check('路书只能去分享', allowedTargets('book', true).join(','), 'share')
  check('分享只能回路书', allowedTargets('share', true).join(','), 'book')
  check('未确认时路书也不可切', allowedTargets('book', false).length === 0)
  check('未确认时分享也不可切', allowedTargets('share', false).length === 0)
  check('点当前项无效', canNavigate('book', 'book', true) === false)
  check('跳到未定义阶段无效', canNavigate('book', 'wat', true) === false)
  check('空目标无效', canNavigate('book', '', true) === false)
  check('路书→分享放行', canNavigate('book', 'share', true) === true)
  check('分享→路书放行', canNavigate('share', 'book', true) === true)
  check('路书→首页被拒', canNavigate('book', 'home', true) === false)
  check('路书→方案确认被拒', canNavigate('book', 'proposal', true) === false)
  check('定稿判定：completed', isConfirmedTrip({ status: 'completed' }) === true)
  check('定稿判定：draft', isConfirmedTrip({ status: 'draft' }) === false)
  check('定稿判定：null', isConfirmedTrip(null) === false)

  /* ===== 2. 步骤条呈现 ===== */
  const bar = (step, confirmed) => flowBar(step, { confirmed })
  const labels = ['首页', '规划中', '方案确认', '行程路书', '分享页']
  for (const step of ['home', 'planning', 'proposal', 'book']) {
    const html = bar(step, true)
    check('五项都在（' + step + '）', labels.every((l) => html.indexOf(l) >= 0))
  }
  const atHome = bar('home', false)
  check('首页：无任何可点项', count(atHome, 'data-act="go"') === 0)
  check('首页：当前项标记 aria-current', atHome.indexOf('aria-current="step"') >= 0)
  check('首页：四个锁定项', count(atHome, 'aria-disabled="true"') === 4)
  check('锁定项不是按钮', count(atHome, '<button') === 0)

  const atProposal = bar('proposal', false)
  check('方案确认：无可点项', count(atProposal, 'data-act="go"') === 0)
  check('方案确认：两个完成项', count(atProposal, 'tc-fstep done') === 2, count(atProposal, 'tc-fstep done'))

  const atBook = bar('book', true)
  check('路书：只有一个可点目标', count(atBook, 'data-act="go"') === 1, count(atBook, 'data-act="go"'))
  check('路书：目标指向分享', atBook.indexOf('data-to="share"') >= 0)
  check('路书：不提供回首页', atBook.indexOf('data-to="home"') < 0)
  check('路书：不提供回方案确认', atBook.indexOf('data-to="proposal"') < 0)
  check('路书：当前项是行程路书', (atBook.match(/aria-current="step">[\s\S]*?行程路书/) || []).length === 1)

  const atShare = bar('share', true)
  check('分享：只有一个可点目标', count(atShare, 'data-act="go"') === 1)
  check('分享：目标指向路书', atShare.indexOf('data-to="book"') >= 0)

  check('未确认的路书不给分享按钮', count(bar('book', false), 'data-act="go"') === 0)

  /* ===== 3. 正文入口 ===== */
  const draft = {
    id: 'abcdef123456', title: '成都 3 天', destination: '成都', days: 3, travelers: 2,
    budget: 2560, version: 1, status: 'draft', question: '想要轻松一点',
    dayList: [{ n: 1, label: '', tag: '人文', date: '', nodes: [{ title: '宽窄巷子', sub: '', tag: '第1站' }] }],
    costs: [], tips: '',
  }
  const confirmed = Object.assign({}, draft, { status: 'completed' })

  const proposal = pageProposal(draft, '')
  check('方案确认：有「重新规划」', proposal.indexOf('data-act="replan"') >= 0)
  check('方案确认：没有回首页链接', proposal.indexOf('data-to="home"') < 0)
  check('方案确认：保留确认按钮', proposal.indexOf('data-act="approve"') >= 0)
  check('方案确认：保留调整按钮', proposal.indexOf('data-act="adjust"') >= 0)
  check('方案确认：提示指向重新规划', proposal.indexOf('整条重排请点「重新规划」') >= 0)

  const book = pageBook(confirmed, 1)
  check('路书：没有「AI 调整」', book.indexOf('AI 调整') < 0)
  check('路书：没有正文调整输入', book.indexOf('data-act="adjust-from-book"') < 0)
  check('路书：没有调整输入框', book.indexOf('data-feedback') < 0)
  check('路书：保留分享入口', book.indexOf('data-to="share"') >= 0)
  check('路书：提供重新规划', book.indexOf('data-act="replan"') >= 0)
  check('路书：不提供回方案确认', book.indexOf('data-to="proposal"') < 0)
  check('路书：保留切日', book.indexOf('data-act="day"') >= 0)

  const share = pageShare(confirmed)
  check('分享：同款按钮是重新规划', share.indexOf('data-act="replan"') >= 0)
  check('分享：没有回首页链接', share.indexOf('data-to="home"') < 0)

  /* ===== 3b. 方案确认：完整行程预览 ===== */
  check('方案确认：有查看完整行程按钮', proposal.indexOf('data-act="preview-plan"') >= 0)
  check('方案确认：按钮文案', proposal.indexOf('查看完整行程') >= 0)

  const preview = pageBook(confirmed, 1, { preview: true })
  check('预览：有返回确认', preview.indexOf('data-act="close-preview"') >= 0)
  check('预览：没有分享入口', preview.indexOf('data-to="share"') < 0)
  check('预览：没有重新规划', preview.indexOf('data-act="replan"') < 0)
  check('预览：没有网页版', preview.indexOf('data-act="open-web"') < 0)
  check('预览：保留逐日时间轴', preview.indexOf('第 1 天') >= 0 && preview.indexOf('宽窄巷子') >= 0)
  check('预览：保留费用明细', preview.indexOf('费用明细') >= 0)
  check('预览：保留切日', preview.indexOf('data-act="day"') >= 0)
  check('预览：标注只读', preview.indexOf('只读预览 · 不影响草稿') >= 0)

  const twoDays = Object.assign({}, confirmed, {
    dayList: confirmed.dayList.concat([{ n: 2, label: '', tag: '', date: '', nodes: [{ title: '武侯祠', sub: '', tag: '第1站' }] }]),
  })
  const layer = pagePlanPreview(twoDays, 2)
  check('浮层：遮罩', layer.indexOf('tc-pv-mask') >= 0)
  check('浮层：面板', layer.indexOf('tc-pv-sheet') >= 0)
  check('浮层：含行程编号', layer.indexOf('行程编号') >= 0)
  check('浮层：按传入天渲染', layer.indexOf('第 2 天') >= 0)

  /* ===== 4. 等待页结束态给出重新规划（React 视图） ===== */
  const FRAGMENT = Symbol('Fragment')
  let hooks = []
  let hookAt = 0
  function createElement(type, props) {
    return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) }
  }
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
  const buttons = (tree) => {
    const out = []
    walk(tree, (n) => { if (n.type === 'button') out.push(n) })
    return out
  }
  const renderView = (props) => { hookAt = 0; return View(Object.assign({
    ctx: { destination: '成都', days: 3, travelers: 2, question: '想去成都' },
    steps: { members: {}, lastDone: {}, round: 0, supervisorStatus: null, caption: '', halted: false },
    progress: null, running: true, end: '', error: '', onCancel: () => {}, onReplan: () => {},
  }, props)) }
  const textOf = (node) => {
    if (node === null || node === undefined) return ''
    if (typeof node === 'string' || typeof node === 'number') return String(node)
    if (Array.isArray(node)) return node.map(textOf).join(' ')
    return textOf(node.children)
  }

  let calls = 0
  const running = renderView({ running: true })
  const runningBtns = buttons(running).map((b) => textOf(b.children).trim())
  check('运行中有取消', runningBtns.some((t) => t.indexOf('取消') >= 0), runningBtns.join('|'))
  check('运行中无重新规划', !runningBtns.some((t) => t.indexOf('重新规划') >= 0))

  const ended = renderView({ running: false, end: 'cancel', error: '已取消这次规划', onReplan: () => { calls += 1 } })
  const endedBtns = buttons(ended)
  const replanBtn = endedBtns.find((b) => textOf(b.children).indexOf('重新规划') >= 0)
  check('取消后出现重新规划', replanBtn !== undefined)
  check('取消后没有取消按钮', !endedBtns.some((b) => textOf(b.children).indexOf('取消') >= 0))
  if (replanBtn) { replanBtn.props.onClick(); check('重新规划回调触发一次', calls === 1, calls) }
  check('取消后不显示规划中', textOf(ended).indexOf('规划中') < 0)

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => { console.error(e); process.exit(1) })

