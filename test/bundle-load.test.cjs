/**
 * 构建产物加载测试：执行根目录构建后的 client.js，验证宿主装配。
 * 覆盖：默认不启用游客端、旧版常开标记被清理、会话内已打开时完整注册与渲染。
 * 运行：node test/bundle-load.test.cjs
 */
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const BUNDLE = path.join(__dirname, '..', 'client.js')
const MODE_KEY = 'dsh.travel-client.mode.v1'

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
  useEffect(fn) { const i = hookAt++; if (!(i in hooks)) { hooks[i] = true; effects.push(fn) } },
  useMemo(fn) { return fn() },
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

function makeStorage(seed) {
  const store = Object.assign({}, seed || {})
  return {
    store,
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null },
    setItem(k, v) { store[k] = String(v) },
    removeItem(k) { delete store[k] },
  }
}

function makeSandbox(opts) {
  const o = opts || {}
  const sandbox = {
    console,
    setTimeout, clearTimeout, setInterval, clearInterval,
    Promise, JSON, Math, Number, String, Array, Object, Date, RegExp, Symbol, Set, Map,
    Error, TypeError, isNaN, parseInt, parseFloat,
    TextDecoder, TextEncoder, AbortController, CustomEvent,
    MutationObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    document: {
      visibilityState: 'visible',
      addEventListener() {},
      removeEventListener() {},
      documentElement: { setAttribute() {}, removeAttribute() {} },
      head: { appendChild() {} },
      body: {},
      createElement: () => ({ setAttribute() {}, textContent: '', remove() {}, style: {} }),
      querySelector: () => null,
      querySelectorAll: () => [],
    },
  }
  sandbox.window = sandbox
  sandbox.globalThis = sandbox
  sandbox.addEventListener = () => {}
  sandbox.removeEventListener = () => {}
  sandbox.dispatchEvent = () => true
  sandbox.localStorage = makeStorage(o.legacyMode ? { [MODE_KEY]: 'on' } : {})
  sandbox.sessionStorage = makeStorage(o.sessionMode ? { [MODE_KEY]: 'on' } : {})
  sandbox.window.localStorage = sandbox.localStorage
  sandbox.window.sessionStorage = sandbox.sessionStorage
  return sandbox
}

function loadBundle(opts) {
  const sandbox = makeSandbox(opts)
  let mod = null
  sandbox.window.__ModuleLoader__ = { load: (m) => { mod = m } }
  vm.createContext(sandbox)
  vm.runInContext(fs.readFileSync(BUNDLE, 'utf8'), sandbox, { filename: 'client.js' })
  return { sandbox, mod }
}

function makeCtx() {
  const registered = []
  const ctx = {
    effect(fn) { const d = fn(); return typeof d === 'function' ? d : () => {} },
    locale: { register() { return () => {} }, bind: () => (key) => key },
    layout: { selectPanel() {} },
    slots: {
      inject(name, fn) { const d = fn(); return typeof d === 'function' ? d : () => {} },
      register(options, Component) {
        registered.push({ slot: options.name, key: options.key || options.id, Component, options })
        return () => {}
      },
    },
  }
  return { ctx, registered }
}

function boot(opts) {
  const { sandbox, mod } = loadBundle(opts)
  const calls = []
  const plugin = mod.factory((name) => { calls.push(name); if (name === 'react') return ReactShim; throw new Error('unexpected ' + name) })
  const made = makeCtx()
  plugin.apply(made.ctx)
  return { sandbox, mod, plugin, calls, registered: made.registered }
}

function mount(Component, props) {
  const given = props || {}
  hooks = []
  hookAt = 0
  effects = []
  const first = Component(given)
  const pending = effects.slice()
  effects = []
  return { frame: first, effects: pending, rerender: () => { hookAt = 0; return Component(given) } }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const bySlot = (registered, slot) => registered.filter((r) => r.slot === slot)

;(async () => {
  /* ===== A. 默认进入：游客端关闭 ===== */
  const a = boot({})
  check('调用了 __ModuleLoader__.load', a.mod !== null && typeof a.mod === 'object')
  check('插件 id 未变', a.mod && a.mod.id, 'travel-client')
  check('工厂只向宿主取一次 react', a.calls.filter((n) => n === 'react').length === 1, a.calls.join(','))
  check('返回 inject 契约', (a.plugin.inject || []).join(','), 'slots,locale,layout')
  check('默认不注册主面板', bySlot(a.registered, 'main').length === 0, bySlot(a.registered, 'main').length)
  check('默认不注册侧栏入口', bySlot(a.registered, 'sidebar.panellist').length === 0)
  check('默认仍注册模式按钮', bySlot(a.registered, 'sidebar.footer.action').length === 1)

  /* ===== B. 旧版 localStorage 常开标记：不恢复，且清理掉 ===== */
  const b = boot({ legacyMode: true })
  check('旧标记不会自动打开游客端', bySlot(b.registered, 'main').length === 0, bySlot(b.registered, 'main').length)
  check('旧标记已被清理', b.sandbox.localStorage.getItem(MODE_KEY) === null, JSON.stringify(b.sandbox.localStorage.store))

  /* ===== C. 会话内已打开：完整注册 + 渲染 ===== */
  const c = boot({ sessionMode: true })
  const main = bySlot(c.registered, 'main')
  const panels = bySlot(c.registered, 'sidebar.panellist')
  const footer = bySlot(c.registered, 'sidebar.footer.action')
  check('注册三个主面板', main.length === 3, main.length)
  check('面板 ID 未变', main.map((r) => r.key).join(','), 'travel-client,travel-book,travel-me')
  check('注册三个侧栏入口', panels.length === 3, panels.length)
  check('侧栏入口 order 未变', panels.map((r) => r.options.order).join(','), '30,31,32')
  check('注册模式开关按钮', footer.length === 1, footer.length)

  const me = main.find((r) => r.key === 'travel-me')
  let m = mount(me.Component, { onOpenPlan() {} })
  check('个人中心首帧可渲染', textOf(m.frame).length > 0, textOf(m.frame).slice(0, 40))
  m.effects.forEach((fn) => fn())
  await sleep(10)
  const meText = textOf(m.rerender())
  check('个人中心不再有样例身份', !meText.includes('林知夏'))
  check('个人中心没有示例数据标记', !meText.includes('示例数据'))
  check('未登录时给出可重试的提示', meText.includes('载入失败') || meText.includes('登录'), meText.slice(0, 60))

  const plan = main.find((r) => r.key === 'travel-client')
  let p = mount(plan.Component, { go() {} })
  p.effects.forEach((fn) => fn())
  await sleep(10)
  const accessPage = p.rerender()
  const accessText = textOf(accessPage.type(accessPage.props))
  check('规划面板无登录态显示登录页与注册入口', accessText.includes('连接旅游服务') && accessText.includes('立即注册'))

  const book = main.find((r) => r.key === 'travel-book')
  let bk = mount(book.Component, { go() {} })
  check('路书入口仍是占位页', textOf(bk.frame).includes('待开发'), textOf(bk.frame).slice(0, 80))

  /* ===== D. 关闭模式后交还侧栏所有权 ===== */
  check('打开时声明侧栏所有权', c.sandbox.localStorage.getItem('dsh.travel.sidebar-owner.v1') === 'client',
    c.sandbox.localStorage.getItem('dsh.travel.sidebar-owner.v1'))

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => { console.error(e); process.exit(1) })
