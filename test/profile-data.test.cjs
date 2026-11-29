/**
 * 个人中心数据层（原版契约）：展示口径、source→view 映射、脏字段、真实请求组合。
 * 运行：node test/profile-data.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const DATA = pathToFileURL(path.join(__dirname, '..', 'src', 'profile', 'data.js')).href
const API = pathToFileURL(path.join(__dirname, '..', 'src', 'shared', 'api.js')).href
const HANDOFF = pathToFileURL(path.join(__dirname, '..', 'src', 'shared', 'handoff.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + JSON.stringify(extra))) }
}

const store = {}
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  sessionStorage: { getItem: (key) => store[key] ?? null, setItem: (key, val) => { store[key] = val }, removeItem: (key) => { delete store[key] } },
  localStorage: {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v) },
    removeItem: (k) => { delete store[k] },
  },
}

global.document = { addEventListener: () => {}, removeEventListener: () => {} }

const ACCOUNT = { user_id: 'u1', username: 'user1', role: 'tourist' }
const PROFILE = {
  exists: true, nickname: '小游', real_name: '张三', gender: 'male', birthday: '1990-01-01',
  phone_mask: '138****6621', document_type: 'id_card', document_mask: '1101**********0011',
  document_filled: true,
}
const TRIPS = {
  total: 4,
  trips: [
    { id: 't1', title: '成都 3 日', destination: '成都', duration_days: 3, budget_total: 2560, status: 'draft', updated_at: '2026-11-29T09:00:00', travel_request: { travelers: { adults: 2, children: 1, elderly: 1 }, travel_time: '2026-12-05' } },
    { id: 't2', title: '大理 4 日', destination: '大理', duration_days: 4, budget_total: 3200, status: 'completed', updated_at: '2026-11-20T09:00:00', travel_request: { travelers: { adults: 2 } } },
    { id: 't3', title: '北京 5 日', destination: '北京', duration_days: 5, budget_total: 5000, status: 'archived', updated_at: '2026-11-01T09:00:00', travel_request: {} },
  ],
}
const POINTS = { effective_balance: 2860, expiring: [{ remaining_points: 300, expires_at: '2026-12-05T00:00:00' }, { remaining_points: 120, expires_at: '2026-12-28T00:00:00' }] }
const LEDGER = { items: [{ id: 'p1', kind: 'payment', delta: 860, order_id: 'ORD-1', occurred_at: '2026-11-24T09:00:00' }], total: 1 }

function mockFetch() {
  const calls = []
  global.fetch = async (url, init) => {
    calls.push({ url: url, method: (init && init.method) || 'GET', body: init && init.body })
    const { pathname: path, searchParams } = new URL(url)
    const ok = (data) => ({ ok: true, status: 200, text: async () => JSON.stringify(data) })
    if (path === '/api/v1/auth/me') return ok(ACCOUNT)
    if (path === '/api/v1/trips') {
      const active = [...TRIPS.trips.slice(0, 2), { ...TRIPS.trips[1], id: 't4' }, { ...TRIPS.trips[1], id: 't5' }]
      const candidates = searchParams.has('status') ? [...active, TRIPS.trips[2]] : active
      const offset = Number(searchParams.get('offset'))
      return ok({ total: candidates.length, trips: candidates.slice(offset, offset + Number(searchParams.get('limit'))) })
    }
    if (path.indexOf('/api/v1/members/points') === 0) return ok(POINTS)
    if (path === '/api/v1/members/point-transactions') {
      const all = Array.from({ length: 7 }, (_, index) => ({ ...LEDGER.items[0], id: 'p' + (index + 1) }))
      const size = Number(searchParams.get('page_size') || 20)
      const offset = (Number(searchParams.get('page') || 1) - 1) * size
      return ok({ total: all.length, items: all.slice(offset, offset + size) })
    }
    if (path.indexOf('/api/v1/members/profile') === 0) return ok(PROFILE)
    return { ok: false, status: 404, text: async () => '{}' }
  }
  return calls
}

;(async () => {
  const D = await import(DATA)

  /* ===== 1. 口径 ===== */
  check('千分位', D.meNum(2860) === '2,860')
  check('零显示 0', D.meNum(0) === '0')
  check('缺值显示 —', D.meNum(null) === '—')
  check('分→元', D.meMoney(836000) === '¥8,360')
  check('正负号', D.meSigned(860) === '+860' && D.meSigned(-320) === '−320')
  check('人数未知', D.meTripTravelersText(null) === '人数未知')
  check('人数文本', D.meTripTravelersText(3) === '3 位出行')
  check('证件拼接', D.meDocumentText('身份证', '1101****') === '身份证 1101****')
  check('三态', D.meTri(true) === true && D.meTri(false) === false && D.meTri(undefined) === null)

  /* ===== 2. source → view 映射 ===== */
  const view = D.meOverview({
    identity: {
      nickname: '小游', accountName: 'user1', profileComplete: true,
      phoneMask: '138****6621', phoneBound: true,
      documentType: '身份证', documentMask: '1101**********0011', documentFilled: true,
    },
    summary: { points: 2860, expiringPoints: 420, expiringDate: '12-05', orderCount: null },
    // meOverview 吃的是已映射的行（加载器先用 tripSource 映射接口原文）
    trips: { total: TRIPS.total, items: TRIPS.trips.map(D.tripSource) },
    points: { items: LEDGER.items.map((row) => ({ id: row.id, kind: row.kind, delta: row.delta, occurredAt: '2026-11-24', orderNo: 'ORD-1' })) },
    travelers: [],
    preferences: {},
  })
  check('身份昵称', view.identity.nickname === '小游')
  check('首字母', view.identity.initial === '小')
  check('账号名', view.identity.accountName === 'user1')
  check('档案完整三态', view.identity.profileComplete === true)
  check('行程总数', view.trips.total === 4)
  check('三条行程', view.trips.items.length === 3)
  check('草稿标签', view.trips.items[0].statusLabel === '待确认')
  check('归档标签', view.trips.items[2].statusLabel === '已归档')
  check('金额按分渲染成元', view.trips.items[0].amountText === '¥2,560')
  check('出行人空名单为 0 位', view.travelers.count === 0)
  check('偏好未接入为空标签', view.preferences.tags.length === 0)
  check('服务未读未知', view.services.unreadMessages === null)

  /* ===== 3. 安全行 ===== */
  const rows = D.meSafeRows(view.identity)
  check('安全行含账号', rows.some((row) => row.label === '登录账号' && row.value === 'user1'))
  check('联系方式只标为已填写', rows.some((row) => row.label === '联系方式' && row.tag === '已填写'))
  check('证件已填写', rows.some((row) => row.label.indexOf('证件') >= 0))

  /* ===== 4. 脏字段 ===== */
  const original = { nickname: '小游', real_name: '张三', gender: 'male', birthday: '1990-01-01', phone: '', document_type: '' }
  check('只提交昵称', Object.keys(D.meProfilePatch({ nickname: '新名' }, original)).join(',') === 'nickname')
  check('无改动为空', Object.keys(D.meProfilePatch({ nickname: '小游', phone: '', gender: '' }, original)).length === 0)
  check('留空不改生日', Object.keys(D.meProfilePatch({ birthday: '' }, original)).length === 0)
  check('替换手机', D.meProfilePatch({ phone: '13900000000' }, original).phone === '13900000000')
  check('清除手机', D.meProfilePatch({ clear_phone: true }, original).phone === null)
  check('证件成对', (() => { const p = D.meProfilePatch({ document_type: 'id_card', document_number: '110' }, original); return p.document_type === 'id_card' && p.document_number === '110' })())
  require('node:assert/strict').throws(() => D.meProfilePatch({ document_type: 'id_card' }, original), /完整/)
  require('node:assert/strict').throws(() => D.meProfilePatch({ phone: '000****1111' }, original), /完整/)
  check('清空证件', D.meProfilePatch({ clear_document: true }, original).clear_document === true)

  const S = await import(API)
  const H = await import(HANDOFF)
  let calls = mockFetch()
  const seen = []
  const stop = S.onSessionChange(snapshot => seen.push(snapshot.userId))
  const snap = S.beginSession('tok-1', ACCOUNT, S.currentSession())
  const loaded = await D.loadProfileOverview(snap)
  const urls = calls.map((c) => c.url)
  check('先验身份再读数据', urls[0].endsWith('/api/v1/auth/me'))
  check('预览只含有效行程', loaded.trips.total === 4 && loaded.trips.items.length === 3 &&
    !loaded.trips.items.some(row => row.status === 'archived'))
  check('人数从嵌套对象合计', loaded.trips.items[0].travelers === 4)
  check('出发日期来自请求', loaded.trips.items[0].departDate === '2026-12-05')
  check('缺失日期不读更新时间', loaded.trips.items[1].departDate === '')
  check('不把季节或无效日期格式化', !D.tripSource({ travel_request: { travel_time: '春季' } }).departDate &&
    !D.tripSource({ travel_request: { travel_time: '2026-02-30' } }).departDate)
  check('流水预览使用真实契约', urls.some((url) => url.endsWith('point-transactions?page=1&page_size=6')))
  check('从接口区分登录名和昵称', loaded.identity.nickname === '小游' && loaded.identity.accountName === 'user1')
  check('余额与到期', loaded.summary.points === 2860 && loaded.summary.expiringPoints === 420)
  check('最早到期日标注', loaded.summary.expiringDate === '最早 2026-12-05')
  check('还原本地出行人、订单数和偏好', loaded.travelers.count === 3 && loaded.summary.orderCount === 4 &&
    loaded.preferences.tags.includes('美食探店'))

  const tripsSecond = await D.fetchTripsPage(3, 3, snap)
  check('行程第二页排除归档仍使用真实总数', tripsSecond.total === 4 &&
    tripsSecond.items.length === 1 && tripsSecond.items[0].id === 't5')
  const pointsFirst = await D.fetchLedgerPage(0, 6, snap)
  const pointsSecond = await D.fetchLedgerPage(6, 6, snap)
  check('流水第二页数据不同', pointsFirst.items[0].id === 'p1' && pointsSecond.items[0].id === 'p7' &&
    pointsSecond.total === 7 && pointsSecond.items.length === 1)

  window.localStorage.setItem('dsh.travel-client.trip.v1', JSON.stringify({ id: 'legacy', title: 'Unknown' }))
  check('不恢复没有可证归属的旧缓存', H.readRecentTrip(snap) === null)
  H.saveRecentTrip(snap, { id: 'trip-of-A' })
  H.requestTripOpen('trip-of-A', snap)
  H.setPlanningBusy(snap, 'first', true)
  H.setPlanningBusy(snap, 'second', true)
  H.setPlanningBusy(snap, 'first', false)
  check('旧任务不能清理新任务的忙碌标记', H.isPlanningBusy(snap))

  await D.saveProfile({ nickname: 'x' }, snap)
  check('PATCH 使用脏字段', calls.find((call) => call.method === 'PATCH').body === '{"nickname":"x"}')
  const b = S.beginSession('tok-b', { user_id: 'u2', username: 'user2', role: 'tourist' }, snap)
  check('本页立即收到账号变化', seen.join(',') === 'u1,u2')
  check('拒绝旧表单与旧401', !S.endSession(snap))
  check('B 无法恢复 A 的缓存、交接、忙碌状态', H.readRecentTrip(b) === null && H.takeTripOpen(b) === null && !H.isPlanningBusy(b))
  await require('node:assert/strict').rejects(D.saveProfile({ nickname: 'from-A' }, snap), { stale: true })
  check('旧表单未发送第二次 PATCH', calls.filter((c) => c.method === 'PATCH').length === 1)
  S.endSession(b)
  const aAgain = S.beginSession('tok-1', ACCOUNT, S.currentSession())
  check('相同 token 再登录也使旧快照失效', aAgain.generation !== snap.generation && !S.isCurrent(snap))
  check('返回本人后恢复本人最近行程', H.readRecentTrip(aAgain).id === 'trip-of-A')
  check('新代次不继承旧忙碌标记', !H.isPlanningBusy(aAgain))
  H.requestTripOpen('trip-of-A', aAgain)
  check('一次性交接', H.takeTripOpen(aAgain) === 'trip-of-A' && H.takeTripOpen(aAgain) === null)
  S.endSession(aAgain)
  check('退出后无 token', S.currentSession().token === null)
  stop()

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => { console.error(e); process.exit(1) })
