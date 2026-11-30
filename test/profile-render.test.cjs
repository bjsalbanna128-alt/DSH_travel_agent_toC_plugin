/**
 * 个人中心（原版 UI）：加载态、身份顶栏、行程/积分/占位、按 ID 打开、全部行程弹层、编辑资料 PATCH。
 * 运行：node test/profile-render.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const PANEL = pathToFileURL(path.join(__dirname, '..', 'src', 'profile', 'panel.js')).href
const API = pathToFileURL(path.join(__dirname, '..', 'src', 'shared', 'api.js')).href
const PLAN = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'panel.js')).href
const HANDOFF = pathToFileURL(path.join(__dirname, '..', 'src', 'shared', 'handoff.js')).href
const MODE = pathToFileURL(path.join(__dirname, '..', 'src', 'shell', 'mode.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}

const FRAGMENT = Symbol('Fragment')
let hooks = []
let hookAt = 0
let effects = []

function createElement(type, props) { return { type, props: props || {}, children: Array.prototype.slice.call(arguments, 2) } }
const ReactShim = {
  createElement, Fragment: FRAGMENT,
  useState(init) {
    const i = hookAt++
    const state = hooks
    if (!(i in state)) state[i] = typeof init === 'function' ? init() : init
    return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next }]
  },
  useRef(init) { const i = hookAt++; if (!(i in hooks)) hooks[i] = { current: init }; return hooks[i] },
  useEffect(fn) { const i = hookAt++; if (!(i in hooks)) { hooks[i] = true; effects.push(fn) } },
}

function textOf(node) {
  if (node === null || node === undefined || node === false || node === true) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (node.type === FRAGMENT) return textOf(node.children)
  const inner = node.props && node.props.dangerouslySetInnerHTML
  return textOf(node.children) + (inner ? ' ' + String(inner.__html).replace(/<[^>]*>/g, ' ') : '')
}
function walk(node, visit) {
  if (node === null || node === undefined || typeof node !== 'object') return
  if (Array.isArray(node)) { node.forEach((n) => walk(n, visit)); return }
  if (node.type === FRAGMENT) { walk(node.children, visit); return }
  visit(node)
  walk(node.children, visit)
}
const byClass = (tree, cls) => {
  const out = []
  walk(tree, (n) => {
    const value = n.props && n.props.className
    if (typeof value === 'string' && value.split(/\s+/).indexOf(cls) >= 0) out.push(n)
  })
  return out
}
const buttons = (tree) => { const out = []; walk(tree, (n) => { if (n.type === 'button') out.push(n) }); return out }
const clickText = (tree, text) => {
  const btn = buttons(tree).find((b) => textOf(b.children).indexOf(text) >= 0)
  return btn ? btn.props.onClick : null
}
const flush = () => new Promise(resolve => setImmediate(resolve))

const A = { user_id: 'u1', username: 'user2', role: 'tourist' }
const B = { user_id: 'u2', username: 'bob', role: 'tourist' }
const profiles = {
  a: { exists: true, nickname: '222', document_type: 'passport', document_filled: true, document_mask: '****0420', phone_mask: '000****5555' },
  b: { exists: false },
}
const calls = []
const delayed = new Map()
const rejectOnce = new Map()
const ok = (data, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data) })

function store() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  }
}

function eventTarget() {
  const events = new EventTarget()
  return {
    addEventListener: (...args) => events.addEventListener(...args),
    removeEventListener: (...args) => events.removeEventListener(...args),
    dispatchEvent: event => events.dispatchEvent(event),
  }
}

global.window = { ...eventTarget(), localStorage: store(), sessionStorage: store(), setTimeout, clearTimeout }
global.document = { ...eventTarget(), visibilityState: 'visible' }

function trip(token, index) {
  const id = token + index
  const title = (token === 'a' ? '甲行程' : '乙行程') + index
  return {
    id, title, thread_id: 'thread-' + id, status: index === 1 ? 'draft' : 'completed',
    version: 1, destination: '成都', budget_total: 2500, updated_at: '2026-11-29',
    travel_request: { travelers: { adults: 2 }, travel_time: index === 1 ? '2026-12-07' : '' },
    itinerary: { title, day_plans: [] },
  }
}

global.fetch = async (url, init) => {
  const { pathname, searchParams } = new URL(url)
  const token = init.headers.Authorization?.split(' ')[1]
  const entry = { pathname, token, searchParams, method: init.method, body: init.body && JSON.parse(init.body), signal: init.signal }
  calls.push(entry)
  const key = token + ':' + init.method + ':' + pathname
  if (delayed.has(key)) return delayed.get(key).promise
  if (rejectOnce.has(key)) {
    const status = rejectOnce.get(key)
    rejectOnce.delete(key)
    return ok({}, status)
  }
  if (pathname.endsWith('/auth/login')) {
    const account = entry.body.username === A.username ? A : B
    return ok({ ...account, access_token: account === A ? 'a' : 'b' })
  }
  if (pathname.endsWith('/auth/register')) {
    if (entry.body.username === A.username) return ok({ detail: '用户名已被注册' }, 409)
    return ok({ user_id: 'new-id', username: entry.body.username, role: 'tourist', access_token: 'register-response-token' })
  }
  if (pathname.endsWith('/auth/me')) return token ? ok(token === 'a' ? A : B) : ok({}, 401)
  if (pathname.endsWith('/chat/clarify')) return ok({
    action: 'ready', thread_id: entry.body.thread_id, turn: 1, segment_start_turn: 1,
    travel_request: { destination: '成都', days: 3, traveler_count: 2 },
    planning_summary: '甲行程需求已确认', message: '甲对话正文', missing_fields: [], pending: [],
  })
  if (pathname.endsWith('/members/profile')) {
    if (init.method === 'PATCH') {
      profiles[token] = { ...profiles[token], exists: true, ...entry.body }
      if (entry.body.phone === null) profiles[token].phone_mask = null
      if (entry.body.clear_document) {
        profiles[token].document_mask = null
        profiles[token].document_type = null
        profiles[token].document_filled = false
      }
    }
    if (entry.body?.nickname === '甲已提交但响应丢失') {
      return { ok: true, status: 200, text: async () => { throw new Error('lost') } }
    }
    return ok(profiles[token])
  }
  if (pathname.endsWith('/trips')) {
    const total = token === 'a' ? 4 : 1
    const all = Array.from({ length: total }, (_, index) => trip(token, index + 1))
    const offset = Number(searchParams.get('offset'))
    return ok({ total, trips: all.slice(offset, offset + Number(searchParams.get('limit'))) })
  }
  if (pathname.includes('/trips/')) return ok(trip(token, Number(pathname.at(-1))))
  if (pathname.endsWith('/points')) return ok({ effective_balance: token === 'a' ? 2860 : 177, expiring: [] })
  if (pathname.endsWith('/point-transactions')) return ok({ total: 1, items: [
    { id: token + '-point', kind: 'payment', delta: 2, order_id: token === 'a' ? '甲正式积分' : '乙正式积分' },
  ] })
  return ok({}, 404)
}

function mount(Component, props = {}) {
  let ownHooks = []
  const cleanups = []
  const render = () => {
    hooks = ownHooks
    hookAt = 0
    effects = []
    const frame = Component(props)
    ownHooks = hooks
    for (const effect of effects) cleanups.push(effect())
    return frame
  }
  return { frame: render(), render, unmount: () => cleanups.forEach(cleanup => cleanup?.()) }
}

function pause(key) {
  let finish
  const promise = new Promise(resolve => { finish = resolve })
  delayed.set(key, { promise })
  return (value) => { delayed.delete(key); finish(value) }
}

function storageChange(S, record) {
  window.localStorage.setItem(S.SESSION_KEY, JSON.stringify(record))
  const event = new Event('storage')
  Object.defineProperty(event, 'key', { value: S.SESSION_KEY })
  window.dispatchEvent(event)
}

;(async () => {
  const S = await import(API)
  const H = await import(HANDOFF)
  const { createProfilePanel } = await import(PANEL)
  const { createPlanningPanel } = await import(PLAN)
  const a = S.beginSession('a', A, S.currentSession())
  const opened = []
  let openedPlan = 0
  const profile = mount(createProfilePanel({ React: ReactShim }), {
    onOpenPlan: () => { openedPlan += 1 },
    onOpenTrip: (id, session) => { opened.push(id); H.requestTripOpen(id, session) },
  })
  check('首帧中性且不显示演示身份', textOf(profile.frame).includes('正在载入') && !textOf(profile.frame).includes('林知夏'))
  await flush()
  let tree = profile.render()
  const header = textOf(byClass(tree, 'tc-user')[0])
  check('顶栏显示账号首字、本人昵称和角色', header.trim() === 'U 222 tourist')
  check('昵称和掩码在本人资料卡', textOf(tree).includes('222') && textOf(tree).includes('****0420'))
  check('账号与安全仍显示登录账号', textOf(byClass(tree, 'tc-me-safe')[0]).includes(A.username))
  check('恢复原双栏与六张卡', byClass(tree, 'tc-me-body').length === 1 && byClass(tree, 'tc-me-card').length === 6)
  check('保留样例出行人、偏好、订单数说明', byClass(tree, 'tc-me-trav').length === 3 &&
    textOf(tree).includes('美食探店') && textOf(tree).includes('示例数据'))
  const initialCalls = calls.length
  clickText(tree, '我的订单')()
  clickText(tree, '新增出行人')()
  check('样例操作仍用原反馈且零请求', calls.length === initialCalls &&
    textOf(profile.render()).includes('新增出行人待接入'))
  check('首屏有效行程、人数、出发日期', byClass(tree, 'tc-me-trip').length === 3 &&
    textOf(tree).includes('全部 4 条') && textOf(tree).includes('2 位出行') && textOf(tree).includes('日期未知'))
  for (const button of buttons(tree).filter(node => /历史行程|全部 4 条/.test(textOf(node.children)))) {
    button.props.onClick()
    await flush()
    const page = profile.render()
    check('原行程入口共用分页', byClass(page, 'tc-pv-sheet').length === 1 && textOf(page).includes('1 / 2 · 共 4 条'))
    buttons(page).find(node => node.props['aria-label'] === '关闭').props.onClick()
  }

  byClass(tree, 'tc-me-trip')[0].props.onClick()
  check('传出具体行程 ID', opened[0] === 'a1')
  H.setPlanningBusy(a, 'planning', true)
  byClass(tree, 'tc-me-trip')[1].props.onClick()
  check('规划忙碌时只提示不跳转', opened.length === 1 && textOf(profile.render()).includes('请先完成或取消当前规划'))
  H.setPlanningBusy(a, 'planning', false)
  const planning = mount(createPlanningPanel({ React: ReactShim }))
  await flush()
  const draft = planning.render()
  check('交接草稿经详情回读且可调整', textOf(draft).includes('已打开待确认草稿') && textOf(draft).includes('甲行程1'))

  clickText(tree, '编辑资料')()
  tree = profile.render()
  const doc = byClass(tree, 'tc-sel').find(node => node.props['aria-label'] === '证件类型')
  check('中文证件选项映射后端枚举', doc.children.flat().some(node => node.props.value === 'id_card' && textOf(node) === '身份证'))
  clickText(tree, '取消')()
  check('取消不写数据库', !calls.some(call => call.method === 'PATCH'))
  clickText(profile.render(), '编辑资料')()
  tree = profile.render()
  byClass(tree, 'tc-input').find(node => node.props['aria-label'] === '昵称').props.onChange({ target: { value: '甲先改昵称' } })
  clickText(profile.render(), '保存')()
  await flush()
  check('只提交昵称且保留证件', calls.at(-1).method === 'PATCH' && JSON.stringify(calls.at(-1).body) === '{"nickname":"甲先改昵称"}' &&
    textOf(profile.render()).includes('****0420'))
  check('保存昵称后顶栏同步更新', textOf(byClass(profile.render(), 'tc-user')[0]).trim() === 'U 甲先改昵称 tourist')
  clickText(profile.render(), '编辑资料')()
  tree = profile.render()
  byClass(tree, 'tc-input')[0].props.onChange({ target: { value: '甲已提交但响应丢失' } })
  const beforeLost = calls.length
  clickText(profile.render(), '保存')()
  await flush()
  check('响应丢失只回读本人资料', calls.slice(beforeLost).map(call => call.method).join(',') === 'PATCH,GET' &&
    textOf(profile.render()).includes('甲已提交但响应丢失'))

  const releaseTrips = pause('a:GET:/api/v1/trips')
  const releaseLedger = pause('a:GET:/api/v1/members/point-transactions')
  tree = profile.render()
  clickText(tree, '全部 4 条')()
  clickText(tree, '全部明细')()
  clickText(tree, '编辑资料')()
  tree = profile.render()
  byClass(tree, 'tc-input')[0].props.onChange({ target: { value: '甲未保存' } })
  const oldSave = clickText(profile.render(), '保存')
  const releaseConfirm = pause('a:POST:/api/v1/trips/resume')
  const planningScroll = byClass(draft, 'tc-scroll')[0]
  const action = (node, kind) => node.props.onClick({ target: { closest: () => ({
    getAttribute: (name) => name === 'data-act' ? kind : null,
  }) } })
  action(planningScroll, 'approve')
  const oldConfirm = calls.at(-1)
  check('确认用打开草稿时的凭据', oldConfirm.method === 'POST' && oldConfirm.token === 'a')
  const pending = calls.filter(call => call.token === 'a' &&
    (call.pathname.endsWith('/resume') || call.pathname.endsWith('/point-transactions') || call.pathname.endsWith('/trips'))).slice(-3)
  storageChange(S, { token: 'b', user: B, generation: 'other-tab-b' })
  oldSave()
  action(planningScroll, 'approve')
  releaseTrips(ok({ total: 1, trips: [trip('a', 2)] }))
  releaseLedger(ok({}, 401))
  releaseConfirm(ok({}, 401))
  await flush()
  tree = profile.render()
  check('旧读请求和确认已取消', pending.every(call => call.signal.aborted))
  check('旧成功、401 和点击不影响新会话', S.currentSession().userId === B.user_id &&
    textOf(tree).includes('乙行程1') && textOf(tree).includes('乙正式积分') &&
    !textOf(tree).includes('甲') && byClass(tree, 'tc-pv-sheet').length === 0)
  check('新账号没有昵称时在顶栏显示自己的登录名', textOf(byClass(tree, 'tc-user')[0]).trim() === 'B bob tourist')
  check('旧表单没有发出跨账号写请求', !calls.some(call => call.body?.nickname === '甲未保存'))
  check('规划清空旧草稿与按钮', !textOf(planning.render()).includes('甲行程') && textOf(planning.render()).includes('bob'))
  check('未进入旧操作第二次', calls.filter(call => call.pathname.endsWith('/resume')).length === 1)

  const identityBefore = calls.length
  window.dispatchEvent(new Event('focus'))
  await flush()
  check('标签恢复焦点重新向后端验身份', calls.slice(identityBefore).some(call => call.pathname.endsWith('/auth/me') && call.token === 'b'))
  planning.unmount()
  rejectOnce.set('b:GET:/api/v1/members/points', 503)
  profile.unmount()
  const recovering = mount(createProfilePanel({ React: ReactShim }), { onOpenPlan: () => { openedPlan += 1 } })
  await flush()
  tree = recovering.render()
  check('积分失败仍展示有效行程', textOf(tree).includes('乙行程1') && !!clickText(tree, '重试积分余额'))
  clickText(tree, '重试积分余额')()
  await flush()
  check('失败区块可以独立回读', textOf(recovering.render()).includes('177'))
  clickText(recovering.render(), '退出登录')()
  check('正常退出清会话并导航', !S.currentSession().token && openedPlan === 1)
  clickText(recovering.render(), '去智能规划登录')()
  check('登录按钮走规划导航', openedPlan === 2)
  recovering.unmount()

  const loggedOut = mount(createPlanningPanel({ React: ReactShim }))
  const accessTree = () => {
    const panel = loggedOut.render()
    return panel.type(panel.props)
  }
  const submitAccess = (node, values = {}) => {
    let form
    walk(node, element => { if (element.type === 'form') form = element })
    return form.props.onSubmit({
      preventDefault() {},
      currentTarget: { elements: { namedItem: name => ({ value: values[name] || '', validity: {} }) } },
    })
  }
  clickText(accessTree(), '立即注册')()
  check('登录卡可进入注册卡', textOf(accessTree()).includes('注册旅游账号'))
  clickText(accessTree(), '立即登录')()
  check('注册卡可返回原登录卡', textOf(accessTree()).includes('连接旅游服务'))
  clickText(accessTree(), '立即注册')()
  const registerFields = { username: '新用户', email: 'example@example.net', password: 'fixture-only', confirmation: 'fixture-only' }
  const requestCount = calls.length
  await submitAccess(accessTree(), { ...registerFields, confirmation: '不同密码' })
  check('确认密码不匹配时不发请求', calls.length === requestCount && textOf(accessTree()).includes('两次输入的密码不一致'))
  await submitAccess(accessTree(), { ...registerFields, password: '界'.repeat(25), confirmation: '界'.repeat(25) })
  check('按 UTF-8 字节限制 bcrypt 密码长度', calls.length === requestCount && textOf(accessTree()).includes('密码过长'))
  await submitAccess(accessTree(), { ...registerFields, username: A.username })
  check('重复用户名留在注册卡并提示', textOf(accessTree()).includes('用户名已被注册') && textOf(accessTree()).includes('注册旅游账号'))
  const delayedRegistration = pause('undefined:POST:/api/v1/auth/register')
  const submitCount = calls.length
  const pendingRegistration = submitAccess(accessTree(), registerFields)
  submitAccess(accessTree(), registerFields)
  check('注册防连点且只发三个字段', calls.length === submitCount + 1 &&
    Object.keys(calls.at(-1).body).join(',') === 'username,email,password' && calls.at(-1).token === undefined)
  delayedRegistration(ok({ ...A, access_token: 'registration-only' }))
  await pendingRegistration
  const afterRegistration = accessTree()
  const inputNodes = byClass(afterRegistration, 'tc-input')
  check('注册成功回到登录卡并只预填用户名', textOf(afterRegistration).includes('注册成功，请登录') &&
    inputNodes[0].props.defaultValue === registerFields.username && inputNodes[1].props.defaultValue === undefined)
  check('注册响应中的 Token 不建立会话', S.currentSession().token === null)
  inputNodes[0].props.ref.current = { value: A.username }
  inputNodes[1].props.ref.current = { value: 'synthetic' }
  window.localStorage.setItem('dsh.travel-client.trip.v1', JSON.stringify({ id: 'unknown', title: '旧未知行程' }))
  submitAccess(accessTree())
  await flush()
  check('规划正常登录更新同页会话', S.currentSession().userId === A.user_id && S.currentSession().generation !== a.generation &&
    textOf(loggedOut.render()).includes(profiles.a.nickname) && !textOf(loggedOut.render()).includes('旧未知行程'))
  check('未读取无归属旧数据', !calls.some(call => call.pathname.endsWith('/unknown')))
  const root = byClass(loggedOut.render(), 'tc-root')[0]
  root.props.ref.current = { querySelector: selector => selector === '[data-ask]' ? { value: '甲正在规划' } : null }
  action(byClass(loggedOut.render(), 'tc-scroll')[0], 'start')
  await flush()
  check('发起规划前显示甲的专属对话', textOf(loggedOut.render()).includes('甲对话正文'))
  const releaseStream = pause('a:POST:/api/v1/trips/stream')
  action(byClass(loggedOut.render(), 'tc-scroll')[0], 'plan-from-dialog')
  const stream = calls.at(-1)
  check('正常生成绑定甲账号与对话版本', stream.token === 'a' && stream.body.dialog_ref.turn === 1 &&
    H.isPlanningBusy(S.currentSession()))
  storageChange(S, { token: 'b', user: B, generation: 'other-tab-during-stream' })
  releaseStream(ok({}, 401))
  await flush()
  check('切账号取消流并清除甲对话与恢复入口', stream.signal.aborted &&
    S.currentSession().userId === B.user_id && !H.isPlanningBusy() && !textOf(loggedOut.render()).includes('甲'))
  action(byClass(loggedOut.render(), 'tc-scroll')[0], 'logout')
  check('规划正常退出即失效', !S.currentSession().token)
  clickText(accessTree(), '立即注册')()
  const releaseOldRegistration = pause('undefined:POST:/api/v1/auth/register')
  const oldRegistration = submitAccess(accessTree(), registerFields)
  const oldRegistrationSignal = calls.at(-1).signal
  storageChange(S, { token: 'b', user: B, generation: 'other-tab-during-registration' })
  releaseOldRegistration(ok({ ...A, access_token: 'old-registration-token' }))
  await oldRegistration
  await flush()
  check('另一标签登录时作废旧注册等待和回调', oldRegistrationSignal.aborted &&
    S.currentSession().userId === B.user_id && textOf(loggedOut.render()).includes('bob'))
  S.endSession(S.currentSession())
  loggedOut.unmount()

  const releaseBoot = pause('a:GET:/api/v1/auth/me')
  const owner = S.beginSession('a', A, S.currentSession())
  H.saveRecentTrip(owner, { id: 'a1', threadId: 'thread-a1' })
  const restoring = mount(createPlanningPanel({ React: ReactShim }))
  const oldBoot = calls.at(-1)
  storageChange(S, { token: 'b', user: B, generation: 'other-tab-during-boot' })
  releaseBoot(ok({}, 401))
  await flush()
  check('启动旧 401 不登出别人或读取甲缓存', oldBoot.signal.aborted && S.currentSession().userId === B.user_id &&
    !textOf(restoring.render()).includes('甲行程'))
  storageChange(S, { token: 'a', user: A, generation: 'owner-returned' })
  await flush()
  check('账号回来时从服务端读本人最近行程', calls.at(-1).pathname.endsWith('/trips/a1') &&
    textOf(restoring.render()).includes('上次的行程还在') && textOf(restoring.render()).includes('甲行程1'))
  restoring.unmount()

  const { createClientMode } = await import(MODE)
  document.documentElement = { setAttribute() {}, removeAttribute() {} }
  document.querySelectorAll = () => []
  global.MutationObserver = class { observe() {} disconnect() {} }
  const registration = new Map()
  const entries = ['travel-plan', 'travel-book', 'travel-me'].map(id => ({ id }))
  let selected = null
  const mode = createClientMode({
    layout: { selectPanel(id) { selected = id } },
    slots: {
      inject(_name, register) { return register() },
      register(options) {
        if (options.name === 'main') registration.set(options.key, options.inject)
        return () => {}
      },
    },
  }, entries, {})
  mode.enable(false)
  const planningProps = registration.get('travel-plan')()
  const meProps = registration.get('travel-me')()
  const historyPlan = mount(createPlanningPanel({ React: ReactShim }), planningProps)
  await flush()
  const historyScroll = byClass(historyPlan.render(), 'tc-scroll')[0]
  const historySession = S.currentSession()
  H.setPlanningBusy(historySession, 'history-test', true)
  action(historyScroll, 'history')
  check('生成中点击历史行程提示且留在规划', selected === null && textOf(historyPlan.render()).includes('再查看历史行程'))
  H.setPlanningBusy(historySession, 'history-test', false)
  action(historyScroll, 'history')
  check('点击规划顶栏历史行程切到个人中心', selected === 'travel-me')
  const historyMe = mount(createProfilePanel({ React: ReactShim }), meProps)
  await flush()
  const chart = historyMe.render()
  check('跨面板直接显示已有全部行程弹层', byClass(chart, 'tc-pv-sheet').length === 1 &&
    textOf(chart).includes('全部行程') && textOf(chart).includes('1 / 2 · 共 4 条'))
  clickText(chart, '下一页')()
  await flush()
  check('跨面板打开的弹层仍可翻页', textOf(historyMe.render()).includes('2 / 2 · 共 4 条'))
  buttons(historyMe.render()).find(node => node.props['aria-label'] === '关闭').props.onClick()
  check('关闭后不重复打开', byClass(historyMe.render(), 'tc-pv-sheet').length === 0)
  historyMe.unmount()

  action(historyScroll, 'history')
  storageChange(S, { token: 'a', user: A, generation: 'new-login-before-profile' })
  const ordinaryMe = mount(createProfilePanel({ React: ReactShim }), meProps)
  await flush()
  check('同账号重新登录也不会消费上一次导航', textOf(ordinaryMe.render()).includes('甲行程1') &&
    byClass(ordinaryMe.render(), 'tc-pv-sheet').length === 0)
  ordinaryMe.unmount()
  historyPlan.unmount()
  mode.destroy()

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch(error => { console.error(error); process.exit(1) })
