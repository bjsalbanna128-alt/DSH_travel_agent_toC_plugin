/** 规划等待页视图：宿主 React 的稳定子树。
 *  人物 innerHTML 用模块级常量 MASCOT_SVG，事件更新只改文字/列表/进度线，动画不重头播。
 *  动态文字（目的地、阶段副文案、后端展示名）一律走 React 文本节点，不拼 HTML。 */

import { ic } from '../shared/visual.js'
import { MASCOT_CSS, MASCOT_SVG } from './mascot.js'
import { failureCardHtml } from './failure.js'
import { initialSteps, rowView } from './steps.js'

const PLANNING_CSS = '' +
  '.tcp-stage{height:285px;background:linear-gradient(180deg,#FFFBEE,#FFF6DC);border-radius:16px;padding:18px 16px 20px;' +
  'display:flex;flex-direction:column;align-items:center;margin:2px 0 16px;overflow:hidden}' +
  '.tcp-mascot{height:179px;flex:none;display:flex;align-items:flex-end;justify-content:center}' +
  '.tcp-cap{display:flex;align-items:baseline;font-size:16px;font-weight:800;margin-top:2px}' +
  '.tcp-dots{display:inline-flex;gap:3px;margin-left:6px}' +
  '.tcp-dots i{width:5px;height:5px;border-radius:50%;background:var(--y3);animation:tcp-dot 1.2s infinite}' +
  '.tcp-dots i:nth-child(2){animation-delay:.2s}' +
  '.tcp-dots i:nth-child(3){animation-delay:.4s}' +
  '@keyframes tcp-dot{0%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-5px);opacity:1}}' +
  '.tcp-cap.off .tcp-dots i{animation:none}' +
  '.tcp-sub{height:20px;margin-top:6px;font-size:12.5px;color:var(--ink3);max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
  '.tcp-bar{width:320px;max-width:80%;height:6px;border-radius:3px;background:#EDEFF2;margin-top:12px;overflow:hidden;flex:none}' +
  '.tcp-bar b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--y1),var(--y3));transition:width .35s linear}' +
  '.tcp-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px dashed var(--line);font-size:13px;color:var(--ink3)}' +
  '.tcp-row:first-of-type{border-top:0}' +
  '.tcp-row .n{width:20px;height:20px;border-radius:50%;background:#F1F3F5;color:var(--ink3);font-size:11px;font-weight:800;' +
  'display:flex;align-items:center;justify-content:center;flex:none}' +
  '.tcp-row .n .tc-ic{font-size:11px}' +
  '.tcp-row .t{flex:1;min-width:0}' +
  '.tcp-row .r{margin-left:auto;font-size:11.5px;color:var(--ink4);font-weight:500;text-align:right}' +
  '.tcp-row.run{color:var(--ink);font-weight:700}' +
  '.tcp-row.run .n{background:#FFF2E8;color:#C9821A}' +
  '.tcp-row.done .n{background:#E8F7F0;color:var(--green)}' +
  '.tcp-row.halt{color:var(--ink2)}' +
  '.tcp-row.halt .n{background:#FDEDEC;color:var(--red)}' +
  '.tcp-row .pg{margin-left:auto;width:64px;height:4px;border-radius:2px;background:#EDEFF2;overflow:hidden;flex:none}' +
  '.tcp-row .pg b{display:block;height:100%;width:62%;border-radius:2px;background:linear-gradient(90deg,var(--y1),var(--y3));animation:tcp-pulse 1s ease-in-out infinite}' +
  '@keyframes tcp-pulse{0%,100%{opacity:.55}50%{opacity:1}}' +
  '.tcp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
  /* 中间宽度顶栏收敛只作用于规划等待页（根节点 tc-planning-active），其余页面保持原断点行为 */
  '@media (max-width:1080px){.tc-planning-active .tc-search{display:none}.tc-planning-active .tc-nav{gap:14px;font-size:12.5px}}' +
  '.tcp-root .tc-dock-note{flex:1;font-size:12.5px;color:var(--ink4)}' +
  '.tcp-stage-fail{background:transparent;padding:0}' +
  '.tcp-stage-fail .tc-fail{width:100%}' +
  '@media (prefers-reduced-motion:reduce){.tcp-dots i,.tcp-row .pg b{animation:none!important}}'

export function createPlanningView(deps) {
  const React = deps.React
  const h = React.createElement
  const iconNode = (name) => h('span', {
    className: 'tc-ic',
    'aria-hidden': 'true',
    dangerouslySetInnerHTML: { __html: ic(name) },
  })

  function PlanningView(props) {
    const ctx = props.ctx || {}
    const steps = props.steps || initialSteps()
    const rows = rowView(steps)
    const running = props.running === true
    const end = props.end === 'cancel' ? 'cancel' : (props.end === 'error' ? 'error' : '')
    const error = props.error || ''
    // 失败卡由 panel 统一下发；有它时舞台、进度线和底部入口都让位给同一张卡。
    const failure = props.failure === undefined ? null : props.failure
    const failed = failure !== null
    // 进度条是时间驱动的假进度（0→80% 一分钟，之后卡住），不再读后端 progress。
    const pct = typeof props.pct === 'number' && Number.isFinite(props.pct)
      ? Math.max(0, Math.min(100, Math.round(props.pct)))
      : 0
    const caption = steps.caption || '正在连接规划服务…'
    const stageTitle = running ? '规划中' : (end === 'cancel' ? '已取消' : '规划已中断')
    const stageSub = running ? caption : (end === 'cancel' ? '已取消这次规划' : (error || '规划流意外结束，请重试'))

    return h('div', { className: 'tc-frame tcp-root' },
      h('style', null, PLANNING_CSS + MASCOT_CSS),
      h('div', { className: 'tc-crumb' },
        h('span', null, '智能规划'), h('i'),
        h('span', null, (ctx.destination || '') + ' ' + (ctx.days || '') + ' 天'), h('i'),
        h('span', { className: 'k' }, failed ? '已中断' : (error !== '' ? '已中断' : (running ? 'AI 正在规划' : '已结束')))),
      h('div', { className: 'tc-plan' },
        h('div', null,
          h('div', { className: 'tc-chat' },
            ctx.question
              ? h('div', { className: 'tc-msg me' }, h('div', { className: 'av2' }, '游'), h('div', { className: 'bub' }, ctx.question))
              : null,
            h('div', { className: 'tc-msg ai' },
              h('div', { className: 'av2' }, iconNode('sparkle')),
              h('div', { className: 'bub' },
                '收到。正在按 ' + (ctx.days || '') + ' 天 ' + (ctx.travelers || '') + ' 人规划，' +
                '依次查景点、酒店、餐厅和城际交通。大概需要 1–2 分钟，可以先去做别的，回来我用行程 ID 接着查。')),
            !failed && error !== '' ? h('div', { className: 'tc-err' }, iconNode('alert'), h('div', null, error)) : null,
            failed
              ? h('div', { className: 'tcp-stage tcp-stage-fail', dangerouslySetInnerHTML: { __html: failureCardHtml(failure) } })
              : h('div', { className: 'tcp-stage' },
                h('div', { className: 'tcp-mascot' + (running ? '' : ' off'), dangerouslySetInnerHTML: { __html: MASCOT_SVG } }),
                h('div', { className: 'tcp-cap' + (running ? '' : ' off') },
                  stageTitle,
                  running ? h('span', { className: 'tcp-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) : null),
                h('div', { className: 'tcp-sub', role: 'status' }, stageSub),
                h('div', { className: 'tcp-bar', 'aria-hidden': 'true' }, h('b', { style: { width: pct + '%' } }))),
            failed
              ? null
              : h('div', { className: 'tc-dock' }, h('div', { className: 'bx' },
                running
                  ? [
                    h('input', { key: 'q', placeholder: '规划中也可以补充条件……', disabled: true }),
                    h('button', { key: 'c', type: 'button', className: 'tc-btn line', onClick: props.onCancel }, iconNode('close'), '取消'),
                  ]
                  : [
                    h('span', { key: 'n', className: 'tc-dock-note' }, '这次没有生成行程，需求还在。'),
                    h('button', { key: 'r', type: 'button', className: 'tc-btn primary', 'data-act': 'replan', 'aria-label': '重新规划', onClick: props.onReplan }, iconNode('sparkle'), '重新规划'),
                  ])))),
        h('aside', { className: 'tc-aside' },
          h('div', { className: 'tc-vcard' },
            h('div', { className: 'hd' },
              iconNode('route'), h('span', { className: 't' }, 'Agent 步骤'),
              running ? h('span', { className: 'tc-tag y' }, '实时') : null),
            rows.map((row) => h('div', { className: 'tcp-row ' + row.state, key: row.n },
              h('span', { className: 'n', 'aria-hidden': 'true' }, row.state === 'done' ? iconNode('check') : String(row.n)),
              h('span', { className: 't' }, row.title),
              row.state === 'run' ? h('span', { className: 'pg', 'aria-hidden': 'true' }, h('b')) : null,
              h('span', { className: 'r' },
                row.right,
                row.state === 'done' ? h('span', { className: 'tcp-sr' }, '已完成') : null)))),
          h('div', { className: 'tc-hint' }, iconNode('alert'),
            h('div', null, '规划会占用真实算力，一次大约 1 分钟。中途取消不会保存草稿。')))))
  }

  return PlanningView
}