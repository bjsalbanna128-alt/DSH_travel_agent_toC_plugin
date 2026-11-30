/** 游客端模式：注册三个面板、开关按钮、与侧栏皮肤联动。 */

import { OWNER_ID, claimSidebarOwner, createSidebarSkin, onSidebarOwner, readSidebarOwner, releaseSidebarOwner } from './sidebar.js'
import { NS } from '../shared/ids.js'
import { isCurrent } from '../shared/api.js'
import { readRememberedPanel, requestTripOpen } from '../shared/handoff.js'
import { MODE_CSS, forgetLegacyMode, readMode, writeMode } from './ui.js'

    function createClientMode(ctx, TRAVEL_ENTRIES, ui) {
      forgetLegacyMode()
      let on = readMode()
      // 上一轮会话开着游客端时会把侧栏所有权记在 localStorage；本轮默认关闭，要交还，
      // 否则旅游经营模式（另一个插件）会一直让位。
      if (!on && readSidebarOwner() === OWNER_ID) releaseSidebarOwner(OWNER_ID)
      let disposers = []
      let tripListIntent = null
      const skin = createSidebarSkin()
      const listeners = new Set()
      const notify = () => {
        for (const listener of [...listeners]) listener()
      }
      const subscribe = (listener) => {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      }
      const get = () => on
      // 另一个旅游插件接管侧栏时，本模式自动让位
      const stopOwnerWatch = onSidebarOwner((owner) => {
        if (owner !== '' && owner !== OWNER_ID && on) disable()
      })
      const open = (panelId, attempt) => {
        try {
          ctx.layout.selectPanel(panelId)
        } catch (error) {
          if (attempt >= 6) {
            console.error(`travel-client: cannot open main panel "${panelId}"`, error)
            return
          }
          window.setTimeout(() => { open(panelId, attempt + 1) }, 40)
        }
      }
      const takeTripList = (session) => {
        const intent = tripListIntent
        tripListIntent = null
        return Boolean(intent && isCurrent(session) &&
          intent.userId === session.userId && intent.generation === session.generation)
      }
      const install = () => {
        if (disposers.length > 0) return
        const next = []
        try {
          // 品牌位：把左上角的 deepseek 换成「智游 · AI 定制旅行」。
          // rc.5 起官方品牌包（dsh-client-ui-brand-official）已占住这两个单占位，
          // 注册会抛 "already has a registration at priority 0"。品牌位只是视觉装饰，
          // 抢不到时保持宿主 logo，不能因此让三个入口整体注册失败。
          const claimBrand = (slot, Component) => ctx.slots.inject(slot, () => {
            try {
              return ctx.slots.register({ name: slot, priority: -1, locale: NS }, Component)
            } catch (error) {
              console.warn('travel-client: brand slot "' + slot + '" is taken, keep the host brand', error)
              return function () {}
            }
          })
          next.push(claimBrand('sidebar.brand.mark', ui.BrandMark))
          next.push(claimBrand('sidebar.brand.name', ui.BrandName))
          for (const entry of TRAVEL_ENTRIES) {
            next.push(ctx.slots.inject('main', () => ctx.slots.register({
              name: 'main',
              key: entry.id,
              locale: NS,
              inject: () => ({
                go: (id) => { open(id, 0) },
                // 个人中心只交出 trip_id：先登记交接，再切到智能规划由它恢复。
                onOpenTrip: (tripId, session) => {
                  if (requestTripOpen(tripId, session)) open(TRAVEL_ENTRIES[0].id, 0)
                },
                onOpenPlan: () => open(TRAVEL_ENTRIES[0].id, 0),
                // 顶栏用户区：切到个人中心。
                onOpenMe: () => {
                  tripListIntent = null
                  open(TRAVEL_ENTRIES[2].id, 0)
                },
                onOpenHistory: (session) => {
                  if (!session?.userId || !isCurrent(session)) return
                  tripListIntent = { userId: session.userId, generation: session.generation }
                  open(TRAVEL_ENTRIES[2].id, 0)
                },
                takeTripList,
              }),
            }, entry.Component)))
            next.push(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
              name: 'sidebar.panellist',
              id: entry.id,
              order: entry.order,
              locale: NS,
              label: () => ctx.locale.bind(NS)(entry.labelKey),
            }, entry.Icon)))
          }
        } catch (error) {
          for (let index = next.length - 1; index >= 0; index -= 1) next[index]()
          throw error
        }
        disposers = next
      }
      const uninstall = () => {
        tripListIntent = null
        const current = disposers
        disposers = []
        for (let index = current.length - 1; index >= 0; index -= 1) {
          try {
            current[index]()
          } catch (error) {
            console.error('travel-client: failed to remove an entry', error)
          }
        }
      }
      const enable = (focus) => {
        claimSidebarOwner(OWNER_ID)
        install()
        on = true
        writeMode(true)
        notify()
        skin.apply()
        if (focus) open(TRAVEL_ENTRIES[0].id, 0)
      }
      const disable = () => {
        try {
          ctx.layout.selectPanel(null)
        } catch (error) {
          console.error('travel-client: cannot return to the conversation', error)
        }
        skin.release()
        uninstall()
        on = false
        writeMode(false)
        releaseSidebarOwner(OWNER_ID)
        notify()
      }
      const toggle = () => {
        if (on) disable()
        else enable(true)
      }
      const destroy = () => {
        skin.release()
        releaseSidebarOwner(OWNER_ID)
        stopOwnerWatch()
        uninstall()
        listeners.clear()
      }
      // 刷新后宿主回到空白会话：只要游客端仍开着，就自动回到上次的面板。
      if (on) {
        const remembered = readRememberedPanel()
        const known = TRAVEL_ENTRIES.some((entry) => entry.id === remembered)
        window.setTimeout(() => {
          open(known ? remembered : TRAVEL_ENTRIES[0].id, 0)
        }, 120)
      }

      return { subscribe, get, toggle, enable, disable, destroy }
    }

    export function createClientModeButton(React, ui) {
  const h = React.createElement
  const ModeGlyph = ui.ModeGlyph
  return function ClientModeButton(props) {
      const { wide, t, clientMode } = props
      const on = React.useSyncExternalStore(clientMode.subscribe, clientMode.get)
      return h(React.Fragment, null,
        h('style', { key: 'mode-css' }, MODE_CSS),
        h('button', {
          type: 'button',
          className: `tc-mode${wide ? '' : ' tc-mode-rail'}`,
          'aria-pressed': on,
          'aria-label': t('mode.label'),
          title: t('mode.hint'),
          onClick: () => { clientMode.toggle() },
        },
        h('span', { className: 'tc-mode-glyph', 'aria-hidden': 'true' }, h(ModeGlyph, { size: wide ? 16 : 18 })),
        wide ? h('span', { className: 'tc-mode-label' }, t('mode.label')) : null,
        wide && on ? h('span', { className: 'tc-mode-state' }, t('mode.on')) : null))
    }
  }

export { createClientMode }
