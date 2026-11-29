/** 侧栏视觉：模式开关样式、入口整行卡片、品牌位、模式读写。 */

import { CSS, P } from '../shared/visual.js'
import { MODE_KEY } from '../shared/ids.js'

    const MODE_CSS = `
.tc-mode{display:inline-flex;align-items:center;gap:8px;width:100%;height:42px;margin:0;padding:0 10px 0 8px;
 border:0;border-radius:12px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;
 line-height:20px;cursor:pointer;overflow:hidden;text-align:left;white-space:nowrap}
@media(hover:hover){.tc-mode:hover{background:var(--dsw-alias-interactive-bg-hover)}}
.tc-mode[aria-pressed='true']{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.tc-mode:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.tc-mode-glyph{flex:none;display:flex;align-items:center;justify-content:center;width:18px;height:18px}
.tc-mode-label{min-width:0;overflow:hidden;text-overflow:ellipsis}
.tc-mode-state{flex:none;margin-left:auto;font-size:12px;line-height:16px;color:var(--dsw-alias-brand-primary)}
.tc-mode-rail{width:36px;height:36px;padding:0;justify-content:center;border-radius:50%}
`

    /* 侧栏入口图标：与宿主 rail 风格一致的单色线性图标 */
    /* 旅游模式下的侧栏样式：把入口行改造成「图标块 + 标题 + 说明」的整行自绘卡片。
       宿主的选择器用 [class*="_xxx"] 后缀匹配，前缀（CSS Modules 哈希）变了也能命中。 */
    const SIDEBAR_CSS = `
html[data-tc-travel] .tc-entry{display:flex;align-items:center;gap:10px;width:100%;padding:5px 0}
html[data-tc-travel] .tc-entry-tile{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex:none}
html[data-tc-travel] .tc-entry-tile svg{width:18px;height:18px}
html[data-tc-travel] .tc-entry-tx{min-width:0;display:flex;flex-direction:column;gap:1px;text-align:left}
html[data-tc-travel] .tc-entry-t{font-size:13.5px;font-weight:650;line-height:1.35;color:var(--dsw-alias-label-primary,#171A1F)}
html[data-tc-travel] .tc-entry-s{font-size:11px;line-height:1.4;color:var(--dsw-alias-label-caption,#8A919B);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html[data-tc-travel] .tc-entry.on .tc-entry-t{color:#7A5A00}
html[data-tc-travel] .tc-tone-plan{background:#FFF3C8;color:#A67900}
html[data-tc-travel] .tc-tone-book{background:#E8F2FF;color:#2C6BE0}
html[data-tc-travel] .tc-tone-me{background:#E9F7F0;color:#0B7F4F}
html[data-tc-travel] [class*="_panelTitle"]{display:none!important}
html[data-tc-travel] [class*="_panelEntry"]{margin-bottom:2px}
html[data-tc-travel] [class*="_panelEntryActive"]{background:linear-gradient(135deg,#FFF9E4,#FFF1C4)!important;box-shadow:0 1px 3px rgba(245,168,0,.16)}
html[data-tc-travel] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelGlyph"]{flex:1 1 auto;min-width:0;display:block}
html[data-tc-travel] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelRow"]{height:auto;min-height:0;padding:4px 8px;align-items:center}
html[data-tc-travel] [class*="_collapsed"] .tc-entry{justify-content:center;gap:0;padding:0}
html[data-tc-travel] [class*="_collapsed"] .tc-entry-tx{display:none}
html[data-tc-travel] [class*="_collapsed"] .tc-entry-tile{width:26px;height:26px;border-radius:8px}
html[data-tc-travel] .tc-brand-mark{display:inline-flex;align-items:center;justify-content:center;
 background:linear-gradient(150deg,#FFD84D,#F5A800);color:#3A2A00;box-shadow:0 4px 10px rgba(245,168,0,.3);flex:none}
html[data-tc-travel] .tc-brand-name{display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden}
html[data-tc-travel] .tc-brand-word{font-size:17px;font-weight:800;letter-spacing:.4px;color:var(--dsw-alias-label-primary,#171A1F);white-space:nowrap}
html[data-tc-travel] .tc-brand-pill{font-size:9.5px;font-weight:700;color:#8A6A00;background:#FFF8E0;
 padding:2px 5px;border-radius:4px;letter-spacing:.2px;white-space:nowrap}
`

    /* 侧栏入口：整行自绘
       宿主只给「图标 + 一行文字」（图标组件渲染在 _panelGlyph 里，标签文字由宿主另渲染）。
       所以：图标组件直接画「图标块 + 标题 + 一句说明」，再用 SIDEBAR_CSS 把宿主的标签藏掉。 */
    /** 需要 React 的组件工厂；只在插件加载时创建一次。 */
    export function createSidebarUi(React) {
      const h = React.createElement
    function entryGlyph(name) {
      const paths = {
        plan: [
          h('circle', { key: 'c', cx: 18, cy: 18, r: 11.5, fill: 'none', stroke: 'currentColor', strokeWidth: 1.9 }),
          h('path', { key: 'p', d: 'm22.2 13.8-2.6 5.6-5.4 2.4 2.6-5.6z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round' }),
        ],
        book: [
          h('path', { key: 'p', d: 'M11 26.5c0-3 2-4 5-4s5-1 5-4-2-4-5-4-5-1-5-4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' }),
          h('circle', { key: 'a', cx: 11, cy: 7.5, r: 2.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 }),
          h('circle', { key: 'b', cx: 25, cy: 27.5, r: 2.6, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 }),
        ],
        me: [
          h('circle', { key: 'c', cx: 18, cy: 14, r: 5.2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.9 }),
          h('path', { key: 'p', d: 'M8.5 28.5c1.4-4.6 5-7 9.5-7s8.1 2.4 9.5 7', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' }),
        ],
      }
      return h('svg', {
        width: 18, height: 18, viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' },
      }, paths[name])
    }

    function entryCard(name, title, desc) {
      return function EntryRow(props) {
        const active = props.active === true
        return h('span', { className: 'tc-entry' + (active ? ' on' : ''), 'data-tc-card': '1' },
          h('span', { className: 'tc-entry-tile tc-tone-' + name }, entryGlyph(name)),
          h('span', { className: 'tc-entry-tx' },
            h('span', { className: 'tc-entry-t' }, title),
            h('span', { className: 'tc-entry-s' }, desc)))
      }
    }

    /* 侧栏品牌位：把 deepseek 换成「智游 · AI 定制旅行」 */
    function BrandMark(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 24
      const inner = Math.round(size * 0.56)
      return h('span', {
        className: 'tc-brand-mark',
        style: { width: size, height: size, borderRadius: Math.round(size * 0.34) },
        dangerouslySetInnerHTML: {
          __html: '<svg width="' + inner + '" height="' + inner + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + P.compass + '</svg>',
        },
      })
    }

    function BrandName() {
      return h('span', { className: 'tc-brand-name' },
        h('span', { className: 'tc-brand-word' }, '智游'),
        h('span', { className: 'tc-brand-pill' }, 'AI 定制旅行'))
    }

    /* 底部开关的手绘字形：一顶行李 + 一条航线 */
    function ModeGlyph(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false',
        style: { display: 'block' },
      },
      h('circle', { cx: 18, cy: 18, r: 13.6, fill: 'none', stroke: 'currentColor', strokeWidth: 2, opacity: 0.75 }),
      h('path', { d: 'M9.5 22.5c4.2-1.2 8-4.4 10.6-8.6', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }),
      h('circle', { cx: 21.6, cy: 12.4, r: 2.3, fill: 'currentColor' }))
    }
      return { entryGlyph, entryCard, BrandMark, BrandName, ModeGlyph }
    }

    /**
     * 游客端开关按「会话」记忆：每次进入 DSH 默认关闭，同一标签页内刷新保持，
     * 新开标签或重开应用回到宿主的默认界面。旧版把它存在 localStorage 里，
     * 会出现「侧栏是游客端、主面板是对话页」的错位，这里顺手迁移掉。
     */
    function readMode() {
      try {
        return window.sessionStorage.getItem(MODE_KEY) === 'on'
      } catch (error) {
        return false
      }
    }

    function writeMode(on) {
      try {
        window.sessionStorage.setItem(MODE_KEY, on ? 'on' : 'off')
      } catch (error) {
        /* 隐私模式下写入失败不影响本次会话 */
      }
      try {
        window.localStorage.removeItem(MODE_KEY)
      } catch (error) {
        /* 忽略 */
      }
    }

    /** 清掉旧版留在 localStorage 里的常开标记，避免下次进来又自动恢复游客端。 */
    function forgetLegacyMode() {
      try {
        window.localStorage.removeItem(MODE_KEY)
      } catch (error) {
        /* 忽略 */
      }
    }


export { MODE_CSS, SIDEBAR_CSS, readMode, writeMode, forgetLegacyMode }
