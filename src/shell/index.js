/** 宿主装配层：把智能规划与个人中心装成一个 DSH 插件。只有这里持有 ctx。 */
import { markSvg } from '../shared/html.js'
import { CSS, ic } from '../shared/visual.js'
import { NS, PANEL_ID } from '../shared/ids.js'
import { createSidebarUi } from './ui.js'
import { createClientMode, createClientModeButton } from './mode.js'
import { createPlanningPanel } from '../planning/panel.js'
import { createProfilePanel } from '../profile/panel.js'

    const DICTIONARIES = {
      zh: {
        'panel.label': '智能规划',
        'book.label': '行程路书',
        'me.label': '个人中心',
        'mode.label': '游客端',
        'mode.hint': '打开游客端：智能规划 / 行程路书 / 个人中心',
        'mode.on': '已打开'
      },
      en: {
        'panel.label': 'Plan with AI',
        'book.label': 'Roadbook',
        'me.label': 'Account',
        'mode.label': 'Traveler app',
        'mode.hint': 'Open the traveler app: plan, roadbook, account',
        'mode.on': 'on'
      }
    }

/**
 * 组装插件。React 由宿主工厂取一次后传入，两个面板共用同一个实例；
 * 组件只在插件加载时组装一次，避免渲染期重建组件类型而丢状态。
 */
export function createPlugin(React) {
  const h = React.createElement
  const ENTRY_PLAN = PANEL_ID
  const ENTRY_BOOK = 'travel-book'
  const ENTRY_ME = 'travel-me'

    function placeholder(title, hint, iconName) {
      return function PlaceholderPage(props) {
        const go = typeof props.go === 'function' ? props.go : function () {}
        const head = h('div', { className: 'tc-frame tc-slim' },
          h('div', { className: 'tc-brand' },
            h('div', { className: 'tc-mark', dangerouslySetInnerHTML: { __html: markSvg() } }),
            h('div', { className: 'tc-name' }, '智游')),
          h('span', { className: 'tc-crumb2' }, '游客端 / '),
          h('span', { className: 'tc-crumb2' }, h('b', null, title)))
        const card = h('div', { className: 'tc-empty' },
          h('div', { className: 'tc-empty-art', dangerouslySetInnerHTML: { __html: ic(iconName) } }),
          h('h1', { className: 't-h1' }, title),
          h('p', { className: 'tc-lead' }, hint),
          h('div', null, h('span', { className: 'tc-tag y' }, '待开发')),
          h('div', { className: 'tc-empty-acts' },
            h('button', {
              type: 'button',
              className: 'tc-btn primary',
              onClick: () => { go(ENTRY_PLAN) },
            }, '去智能规划')))
        return h('section', { className: 'tc-root', 'aria-label': title },
          h('style', null, CSS),
          h('div', { className: 'tc-scroll tc-scroll-center' },
            head,
            h('div', { className: 'tc-empty-wrap' }, card)))
      }
    }

    /* ==================================================================
     * 个人中心（travel-me）：独立面板 + 本地样例，与智能规划完全解耦。
     * 数据契约见 codex开发文档/2026-11-28-游客端个人中心UI实现规格.md §3。
     * 本轮不发任何旅游 API 请求；除「按我的偏好规划」外，所有入口只给待接入提示。
     * ================================================================== */


  const ui = createSidebarUi(React)
  const ClientModeButton = createClientModeButton(React, ui)
  const entryCard = ui.entryCard
  const TravelClientPage = createPlanningPanel({ React })
  const TravelMePage = createProfilePanel({ React })

      const TRAVEL_ENTRIES = [
      {
        id: ENTRY_PLAN,
        order: 30,
        labelKey: 'panel.label',
        Component: TravelClientPage,
        Icon: entryCard('plan', '智能规划', '告诉我目的地与预算，出三档方案'),
      },
      {
        id: ENTRY_BOOK,
        order: 31,
        labelKey: 'book.label',
        Component: placeholder('行程路书', '这里放你的行程：每日时间轴、司导车辆、费用明细与 AI 调整。', 'route'),
        Icon: entryCard('book', '行程路书', '每天的路线、司导车辆与费用'),
      },
      {
        id: ENTRY_ME,
        order: 32,
        labelKey: 'me.label',
        Component: TravelMePage,
        Icon: entryCard('me', '个人中心', '出行人信息、会员资产与消息'),
      },
    ]


      function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'travel-client: dictionaries')
      const clientMode = createClientMode(ctx, TRAVEL_ENTRIES, ui)
      if (clientMode.get()) clientMode.enable(false)
      ctx.effect(() => () => clientMode.destroy(), 'travel-client: client mode')
      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'travel-client-mode',
        order: 1,
        locale: NS,
        inject: () => ({ clientMode }),
      }, ClientModeButton))
    }

  return { inject: ['slots', 'locale', 'layout'], apply }
}

