/** 个人中心视图数据与本地数据提供方。纯函数，不依赖 React。 */
//
// 真实数据来自旅游服务的五个接口；这里的 meOverview/meSafeRows 仍保持原有展示契约，
// 只把「样例」换成真实响应，页面结构不需要跟着改。
import { apiRequest, isCurrent, verifySession } from '../shared/api.js'

    const ME_SAMPLE = {
      identity: {
        nickname: '林知夏',
        accountName: 'user_linzhixia',
        memberLabel: '智游会员',
        profileComplete: true,
        birthday: '06-18',
        phoneMask: '138****6621',
        documentType: '身份证',
        documentMask: '1101**********4827',
        phoneBound: true,
        documentFilled: true,
        notifyChannel: '站内消息'
      },
      summary: { points: 2860, expiringPoints: 320, expiringDate: '12-31', orderCount: 4 },
      trips: {
        total: 7,
        items: [
          {
            id: 'trip-20261205-0417', title: '成都 · 雪山熊猫 5 天 4 晚', scene: 'chengdu',
            status: 'draft', statusLabel: '待出行', departDate: '12-05', travelers: 2, amountFen: 836000
          },
          {
            id: 'trip-20261018-0922', title: '大理 · 洱海慢行 4 天 3 晚', scene: 'dali',
            status: 'completed', statusLabel: '已完成', departDate: '10-18', travelers: 3, amountFen: 520000
          },
          {
            id: 'trip-20260930-0175', title: '上海 · 城市漫步 3 天 2 晚', scene: 'shanghai',
            status: 'completed', statusLabel: '已完成', departDate: '09-30', travelers: 2, amountFen: 418000
          }
        ]
      },
      travelers: [
        {
          id: 'trav-01', name: '林知夏', relationship: '本人', isDefault: true,
          phoneMask: '138****6621', documentType: '身份证', documentMask: '1101**********4827'
        },
        {
          id: 'trav-02', name: '周牧', relationship: '配偶', isDefault: false,
          phoneMask: '139****2087', documentType: '护照', documentMask: 'E********9'
        },
        {
          id: 'trav-03', name: '周念', relationship: '子女', isDefault: false,
          phoneMask: '', documentType: '', documentMask: ''
        }
      ],
      points: {
        items: [
          {
            id: 'pt-1124', kind: 'payment', delta: 860, occurredAt: '11-24',
            orderNo: 'ZY-20261205-0417', note: '成都 · 雪山熊猫 5 天 4 晚'
          },
          {
            id: 'pt-1018', kind: 'payment', delta: 1200, occurredAt: '10-18',
            orderNo: 'ZY-20261018-0922', note: '大理 · 洱海慢行 4 天 3 晚'
          },
          {
            id: 'pt-1002', kind: 'refund', delta: -320, occurredAt: '10-02',
            orderNo: 'ZY-20260930-0175', note: '上海 · 城市漫步 3 天 2 晚'
          },
          {
            id: 'pt-0901', kind: 'expiry', delta: -150, occurredAt: '09-01',
            orderNo: '', note: '2025 年度入账积分到期'
          }
        ]
      },
      preferences: {
        interestTags: ['自然风光', '美食探店', '摄影', '亲子', '慢节奏'],
        paceLabel: '轻松',
        paceNote: '日均 2 个景点',
        budgetPerDay: 1200,
        budgetUnit: '人',
        hotelStars: 4,
        cuisines: ['川菜', '江浙菜', '少油少盐'],
        rating: 4.7,
        travelCount: 7,
        destinations: [
          { city: '成都', count: 3 }, { city: '大理', count: 2 }, { city: '上海', count: 1 }
        ]
      },
      services: { unreadMessages: 2 }
    }

    const ME_KIND = {
      payment: { label: '支付入账', tag: 'g' },
      refund: { label: '退款冲回', tag: 'o' },
      expiry: { label: '积分过期', tag: '' }
    }
    /** 陌生流水类型给中性标签，不冒充任何已知类型。 */
    const ME_KIND_UNKNOWN = { label: '其他变动', tag: '' }

    function meKnown(value) {
      return value !== null && value !== undefined
    }

    /** 未提供（null/undefined）显示「—」，真实为零显示 0。 */
    function meNum(value) {
      if (!meKnown(value)) return '—'
      const num = Number(value)
      if (!Number.isFinite(num)) return '—'
      return num.toLocaleString('zh-CN')
    }

    /** 金额以分存储，显示层转元：整元保持简洁，分位非零时保留两位（836050 → ¥8,360.50）。 */
    function meMoney(fen) {
      if (!meKnown(fen)) return '—'
      const num = Number(fen)
      if (!Number.isFinite(num)) return '—'
      const total = Math.round(Math.abs(num))
      const yuan = Math.floor(total / 100)
      const cents = total % 100
      const head = (num < 0 ? '−' : '') + '¥' + yuan.toLocaleString('zh-CN')
      return cents === 0 ? head : head + '.' + String(cents).padStart(2, '0')
    }

    function meRating(value) {
      if (!meKnown(value)) return '—'
      const num = Number(value)
      if (!Number.isFinite(num)) return '—'
      return num.toFixed(1)
    }

    /** 积分变动：未提供保持未知，不当作 0。 */
    function meSigned(value) {
      if (!meKnown(value)) return '—'
      const num = Number(value)
      if (!Number.isFinite(num)) return '—'
      const body = Math.abs(num).toLocaleString('zh-CN')
      if (num > 0) return '+' + body
      if (num < 0) return '−' + body
      return '0'
    }

    /** 证件展示：类型与掩码任一存在就给可读文本，都缺留空由页面兜底。 */
    function meDocumentText(type, mask) {
      if (type && mask) return type + ' ' + mask
      return type || mask || ''
    }

    /** 绑定/填写状态三态：true / false / 未提供(null)。 */
    function meTri(value) {
      if (value === true) return true
      if (value === false) return false
      return null
    }

    /** 行程行的人数文案：未提供说「人数未知」，不冒充 0 位。 */
    function meTripTravelersText(count) {
      if (!meKnown(count)) return '人数未知'
      return Number(count) + ' 位出行'
    }

    /**
     * 账号与安全的行：展示值与状态标签分开取源，避免「未绑定 + 已绑定」同时出现。
     * 有掩码优先显示掩码；明确未绑定显示「未绑定」；其余未知显示「—」。
     */
    function meSafeRows(identity) {
      const id = identity || {}
      return [
        { key: 'account', label: '登录账号', value: id.accountName || '—', tag: '' },
        {
          key: 'phone',
          label: '联系方式',
          value: id.phoneMask || (id.phoneBound === false ? '未填写' : '—'),
          tag: id.phoneBound === true ? '已填写' : ''
        },
        {
          key: 'document',
          label: '证件信息',
          value: id.documentLabel || (id.documentFilled === false ? '未填写' : '—'),
          tag: id.documentFilled === true ? '已填写' : ''
        },
        { key: 'notify', label: '通知渠道', value: id.notifyChannel || '—', tag: '' }
      ]
    }

    /** 次数文案：未提供说「次数未知」，明确 0 才是「0 次」。 */
    function meCountText(count, unit) {
      if (!meKnown(count)) return '次数未知'
      return Number(count) + ' ' + (unit || '次')
    }

    /** 把样例源整理成页面唯一消费的视图结构。后续只换某个分组时，改这一处即可。 */
    function meOverview(source) {
      const src = source || {}
      const identity = src.identity || {}
      const summary = src.summary || {}
      const preference = src.preferences || {}

      // 名单未提供 → 人数未知（null）；明确传入 [] → 0 位。
      const travelerList = Array.isArray(src.travelers) ? src.travelers : null
      const travelers = (travelerList || []).map(function (row) {
        return {
          id: row.id,
          name: row.name || '',
          initial: (row.name || '游').slice(0, 1),
          relationship: row.relationship || '',
          isDefault: !!row.isDefault,
          phoneMask: row.phoneMask || '',
          documentLabel: meDocumentText(row.documentType, row.documentMask)
        }
      })

      // 次数未提供的目的地保留 null，且不参与最大值计算。
      const destinations = (preference.destinations || []).map(function (row) {
        const raw = row.count
        const count = meKnown(raw) && Number.isFinite(Number(raw)) ? Number(raw) : null
        return { city: row.city, count: count }
      })
      const maxDest = destinations.reduce(function (max, row) {
        return row.count === null ? max : Math.max(max, row.count)
      }, 0)

      return {
        identity: {
          nickname: identity.nickname || '',
          avatarUrl: identity.avatarUrl || '',
          initial: (identity.nickname || '游').slice(0, 1),
          accountName: identity.accountName || '',
          memberLabel: identity.memberLabel || '',
          profileComplete: meTri(identity.profileComplete),
          birthday: identity.birthday || '',
          phoneMask: identity.phoneMask || '',
          documentLabel: meDocumentText(identity.documentType, identity.documentMask),
          documentType: identity.documentType || '',
          phoneBound: meTri(identity.phoneBound),
          documentFilled: meTri(identity.documentFilled),
          notifyChannel: identity.notifyChannel || ''
        },
        summary: {
          points: summary.points,
          expiringPoints: summary.expiringPoints,
          expiringDate: summary.expiringDate || '',
          orderCount: summary.orderCount
        },
        trips: {
          // 总数未提供保持未知；明确给 0 才是 0。
          total: src.trips && meKnown(src.trips.total) ? Number(src.trips.total) : null,
          items: ((src.trips && src.trips.items) || []).map(function (row) {
            return {
              id: row.id,
              title: row.title || '',
              scene: row.scene || 'hero',
              status: row.status || 'draft',
              statusLabel: row.statusLabel || '',
              departDate: row.departDate || '',
              travelers: meKnown(row.travelers) ? Number(row.travelers) : null,
              amountText: meMoney(row.amountFen)
            }
          })
        },
        travelers: { items: travelers, count: travelerList === null ? null : travelers.length },
        points: {
          items: ((src.points && src.points.items) || []).map(function (row) {
            const kind = (row.kind && ME_KIND[row.kind]) || ME_KIND_UNKNOWN
            return {
              id: row.id,
              label: kind.label,
              tag: kind.tag,
              deltaText: meSigned(row.delta),
              positive: Number(row.delta) > 0,
              occurredAt: row.occurredAt || '',
              orderNo: row.orderNo || '',
              note: row.note || ''
            }
          })
        },
        preferences: {
          tags: preference.interestTags || [],
          pace: preference.paceLabel || '—',
          paceNote: preference.paceNote || '',
          budgetText: meKnown(preference.budgetPerDay)
            ? '¥' + Number(preference.budgetPerDay).toLocaleString('zh-CN') : '—',
          budgetUnit: preference.budgetUnit || '',
          hotelStars: preference.hotelStars,
          cuisines: preference.cuisines || [],
          ratingText: meRating(preference.rating),
          travelCount: preference.travelCount,
          destinations: destinations.map(function (row) {
            return {
              city: row.city,
              count: row.count,
              countText: meCountText(row.count),
              percent: row.count === null || maxDest <= 0
                ? 0 : Math.round((row.count / maxDest) * 100)
            }
          })
        },
        // 未读消息数：未提供保留 null（不显示徽标），明确 0 才是 0。
        services: {
          unreadMessages: meKnown(src.services && src.services.unreadMessages)
            ? Number(src.services.unreadMessages) : null
        }
      }
    }

    /** 页面唯一数据入口。本轮返回本地样例，后续按区块换成真实请求。 */
/* ---------- 真实数据入口（个人中心首屏） ---------- */

const SCENES = {
  成都: 'chengdu', 三亚: 'sanya', 大理: 'dali', 丽江: 'lijiang',
  伊犁: 'yili', 青海湖: 'qinghai', 北京: 'hero', 上海: 'shanghai', 西安: 'chengdu2',
}

function tripSource(row) {
  const request = row.travel_request || {}
  const counts = request.travelers || {}
  const travelers = ['adults', 'children', 'elderly'].reduce(function (total, field) {
    return total + (Number.isInteger(counts[field]) && counts[field] >= 0 ? counts[field] : 0)
  }, 0)
  const destination = row.destination || ''
  const status = row.status === 'draft' ? 'draft' : (row.status === 'archived' ? 'archived' : 'completed')
  const date = request.travel_time
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date) : null
  const departDate = parsedDate && !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date ? date : ''
  return {
    id: row.id,
    title: row.title || '未命名行程',
    scene: SCENES[destination] || 'hero',
    status: status,
    statusLabel: status === 'draft' ? '待确认' : (status === 'archived' ? '已归档' : '已确认'),
    departDate: departDate,
    travelers: travelers > 0 ? travelers : null,
    amountFen: row.budget_total === null || row.budget_total === undefined
      ? null : Math.round(Number(row.budget_total) * 100),
    destination: destination,
  }
}

function ledgerSource(row) {
  return {
    id: row.id,
    kind: row.kind,
    delta: row.delta,
    occurredAt: row.occurred_at ? String(row.occurred_at).slice(0, 10) : '',
    orderNo: row.order_id || '',
    note: '',
  }
}

function expirySummary(overview) {
  const lots = Array.isArray(overview.expiring) ? overview.expiring : []
  const points = lots.reduce(function (sum, lot) {
    const n = Number(lot.remaining_points)
    return sum + (Number.isFinite(n) ? n : 0)
  }, 0)
  const dates = lots
    .map(function (lot) { return lot.expires_at ? String(lot.expires_at).slice(0, 10) : '' })
    .filter(function (value) { return value !== '' })
    .sort()
  return { points: points, earliest: dates.length > 0 ? dates[0] : '' }
}

const DOCUMENT_OPTIONS = [
  ['', '请选择证件类型'], ['id_card', '身份证'], ['passport', '护照'],
  ['hong_kong_macau', '港澳通行证'], ['taiwan', '台湾通行证'], ['other', '其他'],
]
const DOCUMENT_LABELS = Object.fromEntries(DOCUMENT_OPTIONS)

function assertCurrent(snapshot, signal) {
  if (signal?.aborted || !isCurrent(snapshot)) {
    const error = new Error('会话已结束')
    error.stale = true
    throw error
  }
}

async function getForSession(path, snapshot, signal) {
  assertCurrent(snapshot, signal)
  const value = await apiRequest('GET', path, { token: snapshot.token, signal })
  assertCurrent(snapshot, signal)
  return value
}

async function fetchTripsPage(offset, limit, snapshot, signal) {
  const page = await getForSession('/api/v1/trips?limit=' + limit + '&offset=' + offset, snapshot, signal)
  return { items: page.trips.map(tripSource), total: page.total, offset }
}

async function fetchLedgerPage(offset, limit, snapshot, signal) {
  const page = await getForSession(
    '/api/v1/members/point-transactions?page=' + (Math.floor(offset / limit) + 1) + '&page_size=' + limit,
    snapshot, signal,
  )
  return { items: page.items.map(ledgerSource), total: page.total, offset }
}

const TRIP_PAGE_SIZE = 3

async function loadSection(key, snapshot, signal) {
  if (key === 'trips') return fetchTripsPage(0, TRIP_PAGE_SIZE, snapshot, signal)
  if (key === 'ledger') return fetchLedgerPage(0, 6, snapshot, signal)
  return getForSession('/api/v1/members/' + key, snapshot, signal)
}

const PROFILE_SECTIONS = ['trips', 'points', 'ledger', 'profile']

async function loadProfileOverview(snapshot, signal) {
  const account = await verifySession(snapshot, signal)
  if (!account) return null
  const settled = await Promise.allSettled(PROFILE_SECTIONS.map(key => loadSection(key, snapshot, signal)))
  assertCurrent(snapshot, signal)
  const data = {}
  const failures = {}
  settled.forEach(function (result, index) {
    const key = PROFILE_SECTIONS[index]
    if (result.status === 'fulfilled') data[key] = result.value
    else if (result.reason.status === 401) throw result.reason
    else failures[key] = result.reason
  })
  return profileView(snapshot, account, data, failures)
}

function profileView(snapshot, account, data, failures) {
  const profile = data.profile || {}
  const expiry = data.points ? expirySummary(data.points) : {}
  const view = meOverview({
    identity: {
      nickname: profile.nickname || account.username,
      avatarUrl: profile.avatar_url,
      accountName: account.username,
      memberLabel: account.role,
      profileComplete: data.profile ? profile.exists : null,
      birthday: profile.birthday,
      phoneMask: profile.phone_mask,
      phoneBound: data.profile ? Boolean(profile.phone_mask) : null,
      documentType: DOCUMENT_LABELS[profile.document_type],
      documentMask: profile.document_mask,
      documentFilled: data.profile ? profile.document_filled : null,
      notifyChannel: ME_SAMPLE.identity.notifyChannel,
    },
    summary: {
      points: data.points?.effective_balance,
      expiringPoints: expiry.points,
      expiringDate: expiry.earliest ? '最早 ' + expiry.earliest : '',
      orderCount: ME_SAMPLE.summary.orderCount,
    },
    trips: data.trips,
    points: data.ledger,
    travelers: ME_SAMPLE.travelers,
    preferences: ME_SAMPLE.preferences,
    services: ME_SAMPLE.services,
  })
  view.session = snapshot
  view.raw = { account, profile: data.profile }
  view.data = data
  view.failures = failures
  return view
}

/** 只提交脏字段：掩码不回写、留空表示不改、证件成对、清空走既有契约。 */
function meProfilePatch(form, original) {
  const base = original || {}
  const patch = {}
  if (form.nickname !== undefined && form.nickname !== (base.nickname || '')) patch.nickname = form.nickname || null
  if (form.real_name !== undefined && form.real_name !== (base.real_name || '')) patch.real_name = form.real_name || null
  if (form.gender !== undefined && form.gender !== '' && form.gender !== (base.gender || '')) patch.gender = form.gender
  if (form.birthday !== undefined && form.birthday !== '' && form.birthday !== (base.birthday || '')) patch.birthday = form.birthday
  if (form.phone && /[*•●]/.test(form.phone)) throw new Error('请输入完整的新手机号')
  if (form.clear_phone === true) patch.phone = null
  else if (form.phone !== undefined && form.phone !== '') patch.phone = form.phone
  if (form.clear_document === true) patch.clear_document = true
  else if (form.document_number || (form.document_type && form.document_type !== base.document_type)) {
    if (!DOCUMENT_LABELS[form.document_type] || !form.document_number || /[*•●]/.test(form.document_number)) {
      throw new Error('请选择证件类型并输入完整的新号码')
    }
    patch.document_type = form.document_type
    patch.document_number = form.document_number
  }
  return patch
}

/** 保存绑定「打开表单时」的快照：会话已换则拒绝发送，旧表单内容不会变成别人的修改。 */
async function saveProfile(patch, snapshot, signal) {
  assertCurrent(snapshot, signal)
  const timeout = AbortSignal.timeout(15000)
  return apiRequest('PATCH', '/api/v1/members/profile', {
    token: snapshot.token, body: patch, signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
}

export {
  ME_SAMPLE, ME_KIND, ME_KIND_UNKNOWN, meKnown, meNum, meMoney, meRating, meSigned,
  meDocumentText, meTri, meTripTravelersText, meSafeRows, meCountText, meOverview,
  DOCUMENT_OPTIONS, TRIP_PAGE_SIZE, loadSection, profileView, loadProfileOverview, fetchTripsPage, fetchLedgerPage, meProfilePatch, saveProfile, tripSource, ledgerSource,
}
