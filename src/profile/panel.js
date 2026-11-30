/** 个人中心面板组件。只通过 onOpenPlan 回调与规划交互，不导入规划模块。 */

import { DOCUMENT_OPTIONS, TRIP_PAGE_SIZE, loadProfileOverview, loadSection, profileView, meNum, meSafeRows, meSigned, meTripTravelersText } from './data.js'
import { currentSession, endSession, isCurrent, onSessionChange, patchUser, verifySession } from '../shared/api.js'
import { isPlanningBusy, rememberPanel } from '../shared/handoff.js'
import { fetchLedgerPage, fetchTripsPage, meMoney, meProfilePatch, saveProfile } from './data.js'
import { DIALOG_CSS, ME_CSS } from './style.js'
import { CSS, P, art, ic } from '../shared/visual.js'

const LEDGER_PAGE_SIZE = 6

export function createProfilePanel(deps) {
  const React = deps.React
  const h = React.createElement
  const { useEffect, useRef, useState } = React
    const ME_HINTS = {
      avatar: '更换头像待接入',
      profile: '编辑资料待接入',
      preference: '偏好编辑待接入',
      'traveler-add': '新增出行人待接入',
      orders: '我的订单待接入',
      messages: '我的消息待接入',
      tickets: '我的工单待接入',
      trips: '历史行程待接入',
      ledger: '积分全部明细待接入',
      search: '搜索待接入',
      support: '客服与协议待接入',
      logout: '示例页面，退出登录待接入'
    }

    /** 文案集中在分发处生成；涉及记录的动作带上其展示名。 */
    function meHint(kind, payload) {
      const item = payload || {}
      if (kind === 'traveler-edit') return '编辑出行人「' + item.name + '」待接入'
      if (kind === 'traveler-remove') return '删除出行人「' + item.name + '」待接入'
      if (kind === 'trip') return '打开行程「' + item.title + '」待接入'
      if (kind === 'link') return (item.label || '该页面') + '待接入'
      return ME_HINTS[kind] || '该功能待接入'
    }

    function TravelMePage(props) {
      const openPlan = props.onOpenPlan
      const [session, setSession] = useState(currentSession)
      const [view, setView] = useState(null)
      const [loadError, setLoadError] = useState('')
      const [notice, setNotice] = useState('')
      const [allTrips, setAllTrips] = useState(null)
      const [allTx, setAllTx] = useState(null)
      const [editing, setEditing] = useState(null)
      const [editError, setEditError] = useState('')
      const [saving, setSaving] = useState(false)
      const requests = useRef(new Map())
      const timer = useRef(null)
      const alive = useRef(false)
      const tripListSession = useRef(null)

      function active(snapshot) { return alive.current && isCurrent(snapshot) }

      function cancel(key) {
        requests.current.get(key)?.abort()
        requests.current.delete(key)
      }

      function clearRequests() {
        for (const controller of requests.current.values()) controller.abort()
        requests.current.clear()
        clearTimeout(timer.current)
      }

      function start(key, snapshot, task, success, failed) {
        if (!active(snapshot)) return
        cancel(key)
        const controller = new AbortController()
        requests.current.set(key, controller)
        const valid = () => active(snapshot) && !controller.signal.aborted
        return task(controller.signal).then(function (value) {
          if (valid()) success(value)
        }).catch(function (error) {
          if (!valid()) return
          if (error.status === 401) endSession(snapshot)
          else failed(error)
        }).finally(function () {
          if (requests.current.get(key) === controller) requests.current.delete(key)
        })
      }

      function load(snapshot) {
        setLoadError('')
        if (!snapshot.token) return
        return start('overview', snapshot, signal => loadProfileOverview(snapshot, signal), function (next) {
          if (!next) return
          setView(next)
          if (isCurrent(tripListSession.current)) {
            tripListSession.current = null
            setAllTrips(next.data.trips || { offset: 0, items: [], failed: true })
          }
          if (next.raw?.profile) patchUser(snapshot, next.raw.profile.nickname || '')
        }, function () {
          setView(null)
          setLoadError('暂时无法验证登录身份')
        })
      }

      useEffect(function () {
        alive.current = true
        rememberPanel('travel-me')
        const initial = currentSession()
        if (props.takeTripList?.(initial)) tripListSession.current = initial
        const activate = function (snapshot) {
          if (!isCurrent(tripListSession.current)) tripListSession.current = null
          clearRequests()
          setSession(snapshot)
          setView(null)
          setAllTrips(null)
          setAllTx(null)
          setEditing(null)
          setEditError('')
          setSaving(false)
          setNotice('')
          load(snapshot)
        }
        const stop = onSessionChange(activate, function (snapshot) {
          if (snapshot.token && !requests.current.has('overview') && !requests.current.has('identity')) {
            start('identity', snapshot, signal => verifySession(snapshot, signal), function (account) { if (account) setLoadError('') }, function () {
              setLoadError('暂时无法验证登录身份')
            })
          }
        })
        activate(initial)
        return function () {
          alive.current = false
          stop()
          clearRequests()
        }
      }, [])

      function notify(text, snapshot) {
        if (!active(snapshot)) return
        setNotice(text)
        clearTimeout(timer.current)
        timer.current = window.setTimeout(function () { if (active(snapshot)) setNotice('') }, 2600)
      }

      function retrySection(key, snapshot) {
        return start(key, snapshot, signal => loadSection(key, snapshot, signal), function (value) {
          setView(function (current) {
            if (!current || !active(snapshot)) return current
            const failures = { ...current.failures }
            delete failures[key]
            return profileView(snapshot, current.raw.account, { ...current.data, [key]: value }, failures)
          })
          if (key === 'profile') patchUser(snapshot, value.nickname || '')
        }, function (error) {
          setView(function (current) {
            if (!current || !active(snapshot)) return current
            const data = { ...current.data }
            delete data[key]
            return profileView(snapshot, current.raw.account, data, { ...current.failures, [key]: error })
          })
        })
      }

      function dispatch(kind, payload) {
        if (!active(session)) return
        const item = payload || {}
        if (kind === 'plan') { openPlan(); return }
        if (kind === 'trip') {
          if (isPlanningBusy(session)) notify('请先完成或取消当前规划', session)
          else if (typeof props.onOpenTrip === 'function') props.onOpenTrip(item.tripId, session)
          return
        }
        if (kind === 'trips') { openAllTrips(0); return }
        if (kind === 'ledger') { openAllTx(0); return }
        if (kind === 'profile') { beginEdit(); return }
        if (kind === 'logout') {
          if (endSession(session)) openPlan()
          return
        }
        notify(meHint(kind, payload), session)
      }

      function requestPage(key, offset, limit, fetchPage, setPage) {
        if (!active(session)) return
        setPage({ offset, items: [], loading: true })
        start(key, session, signal => fetchPage(offset, limit, session, signal), setPage, function () {
          setPage({ offset, items: [], failed: true })
        })
      }

      function openAllTrips(offset) { requestPage('tripsPage', offset, TRIP_PAGE_SIZE, fetchTripsPage, setAllTrips) }
      function openAllTx(offset) { requestPage('ledgerPage', offset, LEDGER_PAGE_SIZE, fetchLedgerPage, setAllTx) }

      function beginEdit() {
        if (!view?.raw?.profile || !active(view.session)) return
        const raw = view.raw.profile
        setEditError('')
        setEditing({
          session: view.session,
          firstTime: raw.exists !== true,
          nickname: raw.nickname || '',
          real_name: raw.real_name || '',
          gender: raw.gender || '',
          birthday: raw.birthday || '',
          phone: '',
          document_type: raw.document_type || '',
          document_number: '',
          clearDocument: false,
          clearPhone: false,
          original: raw,
        })
      }

      function submitEdit() {
        if (editing === null || requests.current.has('save')) return
        const snapshot = editing.session
        if (!active(snapshot)) return
        let patch
        try {
          patch = meProfilePatch({
            nickname: editing.nickname.trim(),
            real_name: editing.real_name.trim(),
            gender: editing.gender,
            birthday: editing.birthday,
            phone: editing.phone.trim(),
            document_type: editing.document_type,
            document_number: editing.document_number.trim(),
            clear_document: editing.clearDocument,
            clear_phone: editing.clearPhone,
          }, editing.original)
        } catch (error) {
          setEditError(error.message)
          return
        }
        if (Object.keys(patch).length === 0) { setEditing(null); notify('没有改动', snapshot); return }
        cancel('profile')
        setEditError('')
        setSaving(true)
        start('save', snapshot, signal => saveProfile(patch, snapshot, signal), function (profile) {
          setSaving(false)
          setEditing(null)
          setView(function (current) {
            if (!current || !active(snapshot)) return current
            return profileView(snapshot, current.raw.account, { ...current.data, profile }, current.failures)
          })
          patchUser(snapshot, profile.nickname || '')
          notify('资料已保存', snapshot)
        }, function (error) {
          setSaving(false)
          if (error.network || !error.status || error.status >= 500) {
            setEditing(null)
            notify('未收到保存结果，正在重新读取资料', snapshot)
            retrySection('profile', snapshot)
            return
          }
          setEditError(error.status === 403 ? '当前账号无法编辑游客资料' : '资料保存失败，请检查填写内容后重试')
        })
      }

      const v = active(session) && isCurrent(view?.session) && !loadError ? view : null
      if (v === null) {
        // 中性加载态：不出现任何身份、行程或积分数据。
        return h('section', { className: 'tc-root tc-me', 'aria-label': '个人中心' },
          h('style', null, CSS + ME_CSS + DIALOG_CSS),
          h('div', { className: 'tc-scroll' },
            h('header', { className: 'tc-me-bar' },
              h('div', { className: 'tc-frame' },
                h('div', { className: 'tc-brand' },
                  h('div', {
                    className: 'tc-mark',
                    'aria-hidden': 'true',
                    dangerouslySetInnerHTML: { __html: ic('compass') }
                  }),
                  h('div', { className: 'tc-name' }, '智游'),
                  h('span', { className: 'tc-sub2' }, 'AI 定制旅行')),
                h('span', { className: 'tc-me-loadhint' }, '个人中心'))),
            h('div', { className: 'tc-frame' },
              h('div', { className: 'tc-me-loading', role: 'status', 'aria-live': 'polite', 'aria-busy': 'true' },
                !session.token
                  ? h(React.Fragment, null,
                    h('p', { className: 'tc-me-loadtxt' }, '请登录旅游账号后查看个人中心'),
                    h('button', { type: 'button', className: 'tc-btn line sm', onClick: openPlan }, '去智能规划登录'))
                  : loadError === ''
                    ? h(React.Fragment, null,
                      h('div', { className: 'tc-me-sk tall' }),
                      h('div', { className: 'tc-me-sk' }),
                      h('div', { className: 'tc-me-sk short' }),
                      h('p', { className: 'tc-me-loadtxt' }, '正在载入个人中心…'))
                    : h(React.Fragment, null,
                      h('p', { className: 'tc-me-loadtxt' }, loadError),
                      h('button', {
                        type: 'button', className: 'tc-btn line sm',
                        onClick: function () { if (active(session)) load(session) },
                      }, '重试身份验证'))))))
      }

      const id = v.identity
      const prefs = v.preferences

      const iconEl = function (name) {
        return h('span', {
          className: 'tc-ic',
          'aria-hidden': 'true',
          dangerouslySetInnerHTML: { __html: '<svg viewBox="0 0 24 24">' + (P[name] || '') + '</svg>' }
        })
      }

      const navBtn = function (label, kind) {
        return h('button', { key: kind, type: 'button', onClick: function () { dispatch(kind) } }, label)
      }

      const stat = function (glyph, label, value, unit, hot, tip) {
        return h('div', { className: 'tc-me-stat' + (hot ? ' hot' : '') },
          h('div', { className: 'ti', 'aria-hidden': 'true' }, iconEl(glyph)),
          h('div', { style: { minWidth: 0 } },
            h('div', { className: 'k' }, label),
            h('div', { className: 'v' }, value, h('small', null, unit))),
          tip ? h('span', { className: 'tip' }, tip) : null)
      }

      const attr = function (glyph, label, valueNode) {
        return h('div', { className: 'tc-me-attr' },
          h('span', { className: 'k' }, iconEl(glyph), label),
          h('span', { className: 'v' }, valueNode))
      }

      const safeRow = function (label, value, state) {
        return h('div', { className: 'it', key: label },
          h('span', { className: 'k' }, label),
          h('span', { className: 'v' }, value,
            state ? h('span', { className: 'tc-me-ok' }, iconEl('check'), state) : null))
      }

      const serviceBtn = function (kind, glyph, label, badge) {
        // 未读数未知（null）与明确 0 都不显示徽标，只有正数才提示未读。
        const unread = typeof badge === 'number' && badge > 0 ? badge : 0
        return h('button', {
          key: kind,
          type: 'button',
          className: 'tc-me-q',
          'aria-label': unread > 0 ? label + '，' + unread + ' 条未读' : label,
          onClick: function () { dispatch(kind) }
        },
          iconEl(glyph),
          h('span', null, label),
          unread > 0 ? h('span', { className: 'bd' }, String(unread)) : null)
      }

      const stars = function (count) {
        const num = Number(count)
        if (!num || num < 1) return '—'
        return '★'.repeat(Math.min(5, Math.round(num)))
      }

      const retry = function (key, label) {
        const reason = v.failures?.[key]
        if (!reason) return null
        return h('div', { className: 'tc-me-empty', role: 'status' },
          reason.status === 403 ? '当前账号无法访问' + label : label + '暂时无法加载',
          ' ', h('button', {
            type: 'button', className: 'tc-btn line sm', onClick: () => retrySection(key, session),
          }, '重试' + label))
      }

      const tripList = retry('trips', '行程') || (v.trips.items.length === 0
        ? h('div', { className: 'tc-me-empty' }, '还没有行程，去智能规划开一单吧')
        : v.trips.items.map(function (trip) {
          return h('button', {
            key: trip.id,
            type: 'button',
            className: 'tc-me-trip',
            onClick: function () { dispatch('trip', { tripId: trip.id, title: trip.title }) }
          },
            h('div', {
              className: 'pic',
              'aria-hidden': 'true',
              dangerouslySetInnerHTML: { __html: art(trip.scene, 96, 64) }
            }),
            h('div', { className: 'bd' },
              h('div', { className: 'tt' }, trip.title,
                h('span', { className: 'tc-tag ' + (trip.status === 'completed' ? 'g' : 'b') }, trip.statusLabel)),
              h('div', { className: 'mt' },
                h('span', null, trip.departDate ? trip.departDate + ' 出发' : '日期未知'),
                h('span', null, meTripTravelersText(trip.travelers)),
                h('span', null, trip.amountText))),
            h('span', { className: 'go', 'aria-hidden': 'true' }, iconEl('chevright')))
        }))

      const pointRows = retry('ledger', '积分明细') || (v.points.items.length === 0
        ? h('div', { className: 'tc-me-empty' }, '还没有积分记录')
        : h('div', { className: 'tc-me-ledger' }, v.points.items.map(function (row) {
          return h('div', { className: 'tc-me-row', key: row.id },
            h('span', { className: 'kd' },
              h('span', { className: 'tc-tag' + (row.tag ? ' ' + row.tag : '') }, row.label)),
            h('span', { className: 'ds' }, row.note,
              row.orderNo ? h('span', { className: 'no' }, row.orderNo) : null),
            h('span', { className: 'tm' }, row.occurredAt),
            h('span', { className: 'dv' + (row.positive ? ' up' : ' dn') }, row.deltaText))
        })))

      const travelerRows = v.travelers.items.length === 0
        ? h('div', { className: 'tc-me-empty' }, '还没有常用出行人')
        : v.travelers.items.map(function (row, index) {
          return h('div', { className: 'tc-me-trav', key: row.id },
            h('div', { className: 'tc-me-tav ' + ['a', 'b', 'c'][index % 3], 'aria-hidden': 'true' }, row.initial),
            h('div', { className: 'bd' },
              h('div', { className: 'nm' }, row.name,
                h('span', { className: 'rel' }, row.relationship),
                row.isDefault ? h('span', { className: 'tc-tag y' }, '默认') : null),
              h('div', { className: 'sb' },
                h('span', null, iconEl('phone'), row.phoneMask || '未填写电话'),
                h('span', null, iconEl('idcard'), row.documentLabel || '证件未填写'))),
            h('div', { className: 'ops' },
              h('button', {
                type: 'button',
                className: 'tc-me-op',
                'aria-label': '编辑出行人 ' + row.name,
                onClick: function () { dispatch('traveler-edit', { travelerId: row.id, name: row.name }) }
              }, iconEl('edit')),
              h('button', {
                type: 'button',
                className: 'tc-me-op danger',
                'aria-label': '删除出行人 ' + row.name,
                onClick: function () { dispatch('traveler-remove', { travelerId: row.id, name: row.name }) }
              }, iconEl('close'))))
        })

      const tagList = prefs.tags.length === 0
        ? h('div', { className: 'tc-me-empty' }, '暂无兴趣标签')
        : h('div', { className: 'tc-me-tags' }, prefs.tags.map(function (tag) {
          return h('span', { className: 'tc-tag y', key: tag }, tag)
        }))

      const destList = prefs.destinations.length === 0
        ? h('div', { className: 'tc-me-empty' }, '暂无目的地记录')
        : prefs.destinations.map(function (dest) {
          return h('div', { className: 'tc-me-dest', key: dest.city },
            h('span', { className: 'nm' }, dest.city),
            h('span', { className: 'bar' }, h('i', { style: { width: dest.percent + '%' } })),
            h('span', { className: 'n' + (dest.count === null ? ' unknown' : '') }, dest.countText))
        })

      const sheet = function (title, subtitle, body, footer, onClose, busy) {
        return h('div', { className: 'tc-pv-layer tc-me-layer', key: title },
          h('div', {
            className: 'tc-pv-mask',
            onClick: function (event) { if (event.target === event.currentTarget && !busy) onClose() },
          }),
          h('div', { className: 'tc-pv-sheet tc-me-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
            h('div', { className: 'tc-dlg-hd' },
              h('div', { className: 'tc-dlg-tt' }, title),
              h('button', {
                type: 'button', className: 'tc-dlg-x', disabled: busy, onClick: onClose, 'aria-label': '关闭',
              }, iconEl('close'))),
            subtitle ? h('p', { className: 'tc-dlg-sub' }, subtitle) : null,
            h('div', { className: 'tc-dlg-bd' }, body),
            footer ? h('div', { className: 'tc-dlg-ft' }, footer) : null))
      }

      const pager = function (state, go, size) {
        const pages = Math.max(1, Math.ceil(state.total / size))
        const current = Math.floor(state.offset / size) + 1
        return h('div', { className: 'tc-btnrow', style: { marginTop: '12px' } },
          h('button', {
            type: 'button', className: 'tc-btn line sm', disabled: state.offset === 0,
            onClick: function () { go(Math.max(0, state.offset - size)) },
          }, '上一页'),
          h('span', { className: 'tc-meta' }, current + ' / ' + pages + ' · 共 ' + meNum(state.total) + ' 条'),
          h('button', {
            type: 'button', className: 'tc-btn line sm', disabled: state.offset + size >= state.total,
            onClick: function () { go(state.offset + size) },
          }, '下一页'))
      }

      const modalTrip = function (row) {
        const tagKind = row.status === 'completed' ? 'g' : (row.status === 'archived' ? '' : 'y')
        return h('button', {
          type: 'button', className: 'tc-me-trip', key: row.id,
          onClick: function () {
            if (!active(session)) return
            setAllTrips(null)
            dispatch('trip', { tripId: row.id, title: row.title })
          },
        },
          h('div', { className: 'pic', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: art(row.scene, 96, 64) } }),
          h('div', { className: 'bd' },
            h('div', { className: 'tt' }, row.title,
              h('span', { className: 'tc-tag ' + tagKind }, row.statusLabel)),
            h('div', { className: 'mt' },
              h('span', null, row.departDate ? row.departDate + ' 出发' : '日期未知'),
              h('span', null, meTripTravelersText(row.travelers)),
              h('span', null, meMoney(row.amountFen)))),
          h('span', { className: 'go', 'aria-hidden': 'true' }, iconEl('chevright')))
      }

      const modalTx = function (row) {
        return h('div', { className: 'tc-me-row', key: row.id },
          h('span', { className: 'kd' }, h('span', { className: 'tc-tag ' + (row.delta > 0 ? 'g' : '') },
            row.kind === 'payment' ? '支付入账' : row.kind === 'refund' ? '退款冲回' : row.kind === 'expiry' ? '积分过期' : '其他变动')),
          h('span', { className: 'ds' }, row.orderNo || ''),
          h('span', { className: 'tm' }, row.occurredAt),
          h('span', { className: 'dv' + (row.delta > 0 ? ' up' : ' dn') },
            meSigned(row.delta)))
      }

      const pageSheet = function (title, subtitle, state, go, size, row, empty, key, setPage) {
        const content = state.loading ? h('p', { role: 'status' }, '正在加载…')
          : state.failed ? h('div', { role: 'status' }, '加载失败 ', h('button', {
            className: 'tc-btn line sm', type: 'button', onClick: () => go(state.offset),
          }, '重试'))
            : state.items.length ? state.items.map(row) : h('div', { className: 'tc-me-empty' }, empty)
        return sheet(title, subtitle, content, !state.loading && !state.failed ? pager(state, go, size) : null,
          function () { if (active(session)) { cancel(key); setPage(null) } }, false)
      }

      const modals = []
      if (allTrips !== null) {
        modals.push(pageSheet('全部行程', '', allTrips, openAllTrips, TRIP_PAGE_SIZE,
          modalTrip, '没有有效行程', 'tripsPage', setAllTrips))
      }
      if (allTx !== null) {
        modals.push(pageSheet('积分明细', '支付入账 / 退款冲回 / 过期', allTx, openAllTx, LEDGER_PAGE_SIZE,
          modalTx, '暂无积分流水', 'ledgerPage', setAllTx))
      }
      if (editing !== null) {
        const field = function (key, label, type, placeholder) {
          const change = function (event) {
            if (!active(editing.session) || saving) return
            setEditing({ ...editing, [key]: event.target.value })
          }
          return h('div', { className: 'tc-cond', key: key },
            h('div', { className: 'k' }, label),
            h('div', { className: 'v' },
              h('input', {
                className: 'tc-input', type: type || 'text', value: editing[key], 'aria-label': label,
                placeholder: placeholder || '',
                disabled: saving || (key === 'phone' && editing.clearPhone) || (key === 'document_number' && editing.clearDocument),
                [type === 'date' ? 'onInput' : 'onChange']: change,
              })))
        }
        const pick = function (key, label, options) {
          return h('div', { className: 'tc-cond', key: key },
            h('div', { className: 'k' }, label),
            h('div', { className: 'v' },
              h('select', {
                className: 'tc-sel', value: editing[key], 'aria-label': label,
                disabled: saving || (key === 'document_type' && editing.clearDocument),
                onChange: function (event) {
                  if (!active(editing.session) || saving) return
                  const next = Object.assign({}, editing)
                  next[key] = event.target.value
                  setEditing(next)
                },
              }, options.map(function (item) {
                return h('option', { value: item[0], key: item[0] }, item[1])
              }))))
        }
        const toggle = function (key, onText, offText) {
          return h('button', {
            type: 'button', className: 'tc-btn line sm', disabled: saving,
            onClick: function () {
              if (!active(editing.session) || saving) return
              const next = Object.assign({}, editing)
              next[key] = !editing[key]
              if (next.clearPhone && key === 'clearPhone') next.phone = ''
              if (next.clearDocument && key === 'clearDocument') {
                next.document_type = next.original.document_type || ''
                next.document_number = ''
              }
              setEditing(next)
            },
          }, editing[key] ? onText : offText)
        }
        modals.push(sheet(
          editing.firstTime ? '填写本人资料' : '编辑本人资料',
          '手机与证件只展示掩码；替换请输入完整新值，留空表示不修改',
          h('div', { className: 'tc-dlg-grid' },
            field('nickname', '昵称', 'text', '展示在个人中心'),
            field('real_name', '真实姓名'),
            pick('gender', '性别', [['', '不填写'], ['male', '男'], ['female', '女'], ['other', '其他'], ['undisclosed', '不透露']]),
            field('birthday', '生日', 'date'),
            field('phone', '联系电话', 'tel', id.phoneMask ? '当前 ' + id.phoneMask + '，输入完整新号码' : '输入手机号'),
            pick('document_type', '证件类型', DOCUMENT_OPTIONS),
            field('document_number', '证件号码', 'text', id.documentLabel ? '当前 ' + id.documentLabel + '，输入完整新号码' : '输入完整号码'),
            h('div', { className: 'tc-dlg-full' },
              id.phoneMask ? h('div', { className: 'tc-dlg-switch', key: 'clear-phone' },
                h('span', null, '清除已绑定的手机号'),
                toggle('clearPhone', '将清除（点此撤销）', '清除手机号')) : null,
              id.documentLabel ? h('div', { className: 'tc-dlg-switch', key: 'clear-doc' },
                h('span', null, '清除已填写的证件'),
                toggle('clearDocument', '将清除（点此撤销）', '清除证件')) : null)),
          h(React.Fragment, null, editError ? h('p', { role: 'alert', className: 'tc-err' }, editError) : null,
          h('div', { className: 'tc-dlg-acts' },
            h('button', { type: 'button', className: 'tc-btn line', disabled: saving, onClick: function () { if (active(editing.session)) setEditing(null) } }, '取消'),
            h('button', { type: 'button', className: 'tc-btn primary', disabled: saving, onClick: submitEdit }, saving ? '保存中…' : '保存'))),
          function () { if (!saving && active(editing.session)) setEditing(null) },
          saving))
      }

      return h('section', { className: 'tc-root tc-me', 'aria-label': '个人中心' },
        // 个人中心与智能规划是两个独立面板，宿主不会共享样式：基础类 + 本页样式都要注入。
        h('style', null, CSS + ME_CSS + DIALOG_CSS),

        h('div', { className: 'tc-scroll' },

          h('header', { className: 'tc-me-bar' },
            h('div', { className: 'tc-frame' },
              h('div', { className: 'tc-brand' },
                h('div', {
                  className: 'tc-mark',
                  'aria-hidden': 'true',
                  dangerouslySetInnerHTML: { __html: ic('compass') }
                }),
                h('div', { className: 'tc-name' }, '智游'),
                h('span', { className: 'tc-sub2' }, 'AI 定制旅行')),
              h('button', {
                type: 'button',
                className: 'tc-search',
                'aria-label': '搜索目的地、玩法或线路',
                onClick: function () { dispatch('search') }
              }, iconEl('search'), h('span', null, '搜目的地、玩法或线路')),
              h('nav', { className: 'tc-nav', 'aria-label': '个人中心导航' },
                navBtn('历史行程', 'trips'),
                navBtn('我的消息', 'messages'),
                navBtn('我的订单', 'orders'),
                navBtn('我的工单', 'tickets'),
                h('span', { className: 'tc-user' },
                  h('span', { className: 'tc-av', 'aria-hidden': 'true' }, Array.from(id.accountName)[0]?.toUpperCase()),
                  h('span', null, id.nickname),
                  h('span', { className: 'tc-role' }, id.memberLabel))))),

          h('div', { className: 'tc-me-cover' },
            h('div', {
              className: 'wrap',
              'aria-hidden': 'true',
              dangerouslySetInnerHTML: { __html: art('me', 1200, 200) }
            }),
            h('div', { className: 'veil' }),
            h('div', { className: 'tc-frame' },
              h('span', { className: 'tc-me-crumb' }, iconEl('user'), '游客端 · 个人中心'))),

          h('div', { className: 'tc-frame tc-me-wrap' },

            h('section', { className: 'tc-me-id' },
              h('div', { className: 'tc-me-av' }, id.avatarUrl
                ? h('img', { src: id.avatarUrl, alt: '', className: 'tc-me-avatar-image' }) : id.initial,
                h('button', {
                  type: 'button',
                  className: 'tc-me-cam',
                  'aria-label': '更换头像',
                  onClick: function () { dispatch('avatar') }
                }, iconEl('camera'))),
              h('div', { className: 'who' },
                h('div', { className: 'tc-me-nm' },
                  h('h1', null, id.nickname),
                  id.memberLabel ? h('span', { className: 'tc-me-member' }, iconEl('star'), id.memberLabel) : null,
                  id.profileComplete === null
                    ? null
                    : h('span', { className: id.profileComplete ? 'tc-tag g' : 'tc-tag' },
                      id.profileComplete ? '档案已完善' : '档案待完善'),
                  null),
                h('div', { className: 'tc-me-meta' },
                  h('span', { className: 'it' }, iconEl('phone'), id.phoneMask || '—'),
                  h('span', { className: 'it' }, iconEl('calendar'),
                    id.birthday ? '生日 ' + id.birthday : '生日未填写'),
                  h('span', { className: 'it' }, iconEl('idcard'), id.documentFilled === null ? '证件状态未知'
                    : id.documentLabel ? '证件已填写 · ' + id.documentLabel : '证件未填写')),
                retry('profile', '资料')),
              h('div', { className: 'tc-me-acts' },
                h('button', {
                  type: 'button',
                  className: 'tc-btn line',
                  disabled: !v.raw?.profile,
                  onClick: function () { dispatch('profile') },
                }, iconEl('edit'), '编辑资料'),
                h('button', {
                  type: 'button',
                  className: 'tc-btn primary',
                  onClick: function () { dispatch('plan') }
                }, iconEl('wand'), '按我的偏好规划'))),

            h('div', { className: 'tc-me-stats' },
              stat('gift', '可用积分', meNum(v.summary.points), '分', true, ''),
              stat('clock', '即将过期', meNum(v.summary.expiringPoints), '分', false,
                v.summary.expiringDate ? v.summary.expiringDate + ' 到期' : ''),
              stat('ticket', '我的订单', meNum(v.summary.orderCount), '笔', false, '示例数据'),
              stat('users', '常用出行人', meNum(v.travelers.count), '位', false, '')),

            h('div', { className: 'tc-me-body' },

              h('div', { className: 'tc-me-col' },

                h('section', { className: 'tc-me-card' },
                  h('div', { className: 'hd' },
                    iconEl('map'),
                    h('span', { className: 't' }, '我的行程'),
                    h('button', {
                      type: 'button',
                      className: 'tc-me-more',
                      onClick: function () { dispatch('trips') }
                    }, '全部 ' + meNum(v.trips.total) + ' 条', iconEl('chevright'))),
                  tripList),

                h('section', { className: 'tc-me-card' },
                  h('div', { className: 'hd' },
                    iconEl('gift'),
                    h('span', { className: 't' }, '积分明细'),
                    h('button', {
                      type: 'button',
                      className: 'tc-me-more',
                      onClick: function () { dispatch('ledger') }
                    }, '全部明细', iconEl('chevright'))),
                  h('p', { className: 'tc-me-sub' },
                    '支付按实付金额入账，退款按原单冲回；积分有效期为入账后 12 个月。'),
                  retry('points', '积分余额'),
                  pointRows),

                h('section', { className: 'tc-me-card' },
                  h('div', { className: 'hd' },
                    iconEl('users'),
                    h('span', { className: 't' }, '常用出行人'),
                    h('span', { className: 'cnt' }, meNum(v.travelers.count)),
                    h('button', {
                      type: 'button',
                      className: 'tc-btn sm',
                      style: { marginLeft: 'auto' },
                      onClick: function () { dispatch('traveler-add') }
                    }, iconEl('plus'), '新增出行人')),
                  h('p', { className: 'tc-me-sub' },
                    '本地示例 · 下单时直接选用，证件与手机号只在下单环节完整展示。'),
                  travelerRows)),

              h('aside', { className: 'tc-me-side' },

                h('section', { className: 'tc-me-card' },
                  h('div', { className: 'hd' },
                    iconEl('sparkle'),
                    h('span', { className: 't' }, '旅行偏好画像'),
                    h('button', {
                      type: 'button',
                      className: 'tc-me-more',
                      onClick: function () { dispatch('preference') }
                    }, '编辑', iconEl('chevright'))),
                  h('p', { className: 'tc-me-sub' },
                    'AI 从 ' + meNum(prefs.travelCount) + ' 次行程与评分里总结，规划时会自动带上（示例语境，未接入真实画像）。'),
                  tagList,
                  attr('route', '旅行节奏',
                    h('span', null, prefs.pace,
                      prefs.paceNote ? h('small', null, prefs.paceNote) : null)),
                  attr('wallet', '日均预算',
                    h('span', null, prefs.budgetText,
                      prefs.budgetUnit ? h('small', null, '/ ' + prefs.budgetUnit) : null)),
                  attr('bed', '偏好酒店', h('span', { className: 'tc-me-stars' }, stars(prefs.hotelStars))),
                  attr('utensils', '饮食偏好',
                    h('span', null, prefs.cuisines.length ? prefs.cuisines.join(' · ') : '—')),
                  attr('star', '平均评分',
                    h('span', null, prefs.ratingText, h('small', null, '/ 5'))),
                  h('div', { style: { marginTop: '14px' } },
                    h('div', {
                      style: { marginBottom: '4px', fontWeight: 650, fontSize: '11.5px', color: 'var(--ink3)' }
                    }, '常去目的地'),
                    destList),
                  h('div', { className: 'tc-me-note' },
                    iconEl('sparkle'),
                    h('div', null, '画像随每次规划的确认与评分自动更新，不需要手动维护。'))),

                h('section', { className: 'tc-me-card' },
                  h('div', { className: 'hd' },
                    iconEl('link'),
                    h('span', { className: 't' }, '我的服务')),
                  h('div', { className: 'tc-me-qgrid' },
                    serviceBtn('orders', 'ticket', '我的订单', 0),
                    serviceBtn('messages', 'message', '我的消息', v.services.unreadMessages),
                    serviceBtn('tickets', 'file', '我的工单', 0),
                    serviceBtn('trips', 'map', '历史行程', 0))),

                h('section', { className: 'tc-me-card tc-me-safe' },
                  h('div', { className: 'hd' },
                    iconEl('shield'),
                    h('span', { className: 't' }, '账号与安全')),
                  // 状态标签与展示值分别取「明确绑定/填写」与「有掩码」，不再同时出现未绑定/已绑定。
                  meSafeRows(id).map(function (row) {
                    return safeRow(row.label, row.value, row.tag)
                  }),
                  h('button', {
                    type: 'button',
                    className: 'tc-me-out',
                    onClick: function () { dispatch('logout') }
                  }, iconEl('logout'), '退出登录'))))),

          h('footer', { className: 'tc-me-foot' },
            h('div', { className: 'tc-frame' },
              h('div', {
                className: 'mark',
                'aria-hidden': 'true',
                dangerouslySetInnerHTML: { __html: ic('compass') }
              }),
              h('span', { className: 'nm' }, '智游'),
              h('span', null, '常用出行人、偏好与服务占位内容为本地示例'),
              h('div', { className: 'tc-me-links' },
                ['隐私政策', '服务条款', '联系客服'].map(function (label) {
                  return h('button', {
                    key: label,
                    type: 'button',
                    onClick: function () { dispatch('link', { label: label }) }
                  }, label)
                }))))),

        notice ? h('div', { className: 'tc-me-toast', role: 'status', 'aria-live': 'polite' }, notice) : null,
        modals)
    }


    /* ---------- 三个入口：智能规划（已接后端）+ 行程路书（待开发）/ 个人中心 ---------- */

  return TravelMePage
}

