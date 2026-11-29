/** 侧栏皮肤（只留本插件入口）与两个旅游模式的互斥协议。 */

import { SIDEBAR_CSS } from './ui.js'

    const SIDEBAR_OWNER_KEY = 'dsh.travel.sidebar-owner.v1'
    const SIDEBAR_OWNER_EVENT = 'dsh-travel-sidebar-owner'
    const OWNER_ID = 'client'

    function readSidebarOwner() {
      try {
        return window.localStorage.getItem(SIDEBAR_OWNER_KEY) || ''
      } catch (error) {
        return ''
      }
    }

    function claimSidebarOwner(owner) {
      try {
        window.localStorage.setItem(SIDEBAR_OWNER_KEY, owner)
      } catch (error) {
        /* 隐私模式忽略 */
      }
      window.dispatchEvent(new CustomEvent(SIDEBAR_OWNER_EVENT, { detail: owner }))
    }

    function releaseSidebarOwner(owner) {
      if (readSidebarOwner() !== owner) return
      try {
        window.localStorage.setItem(SIDEBAR_OWNER_KEY, '')
      } catch (error) {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent(SIDEBAR_OWNER_EVENT, { detail: '' }))
    }

    function onSidebarOwner(handler) {
      const listener = (event) => {
        const detail = event instanceof CustomEvent && typeof event.detail === 'string' ? event.detail : readSidebarOwner()
        handler(detail)
      }
      window.addEventListener(SIDEBAR_OWNER_EVENT, listener)
      return () => window.removeEventListener(SIDEBAR_OWNER_EVENT, listener)
    }

    /* ---------- 侧栏皮肤：只留三个入口 ---------- */
    const OWN_LABELS = ['智能规划', '行程路书', '个人中心', 'Plan with AI', 'Roadbook', 'Account']
    const FOREIGN_MODE_LABELS = ['经营总览', 'Operations overview']
    const HIDE_SELECTORS = ['[class*="_newSessionRow"]', '[class*="_regionArea"]', '[class*="_moreAnchor"]']
    const PANEL_LIST_SELECTOR = '[class*="_panelList"]'

    function createSidebarSkin() {
      let observer = null
      let frame = 0
      let styleTag = null

      const hide = (el) => {
        if (el.dataset.tcHidden === '1') return
        el.dataset.tcHidden = '1'
        el.style.setProperty('display', 'none', 'important')
      }

      const rowLabel = (row) => {
        const button = row.querySelector('button[aria-label]')
        return button === null ? null : button.getAttribute('aria-label')
      }

      const sync = () => {
        let active = false
        if (readSidebarOwner() === 'workbench') return
        for (const list of document.querySelectorAll(PANEL_LIST_SELECTOR)) {
          const rows = [...list.children]
          const labels = rows.map(rowLabel)
          if (labels.some((label) => FOREIGN_MODE_LABELS.indexOf(label) >= 0)) continue
          if (!labels.some((label) => OWN_LABELS.indexOf(label) >= 0)) continue
          active = true
          for (const row of rows) {
            if (OWN_LABELS.indexOf(rowLabel(row)) < 0) hide(row)
          }
        }
        if (!active) return
        for (const selector of HIDE_SELECTORS) {
          for (const el of document.querySelectorAll(selector)) hide(el)
        }
      }

      const schedule = () => {
        if (frame !== 0) return
        frame = window.requestAnimationFrame(() => {
          frame = 0
          sync()
        })
      }

      const apply = () => {
        document.documentElement.setAttribute('data-tc-travel', 'on')
        if (styleTag === null && document.head !== undefined) {
          styleTag = document.createElement('style')
          styleTag.setAttribute('data-tc-sidebar', '')
          styleTag.textContent = SIDEBAR_CSS
          document.head.appendChild(styleTag)
        }
        sync()
        if (observer !== null) return
        observer = new MutationObserver(schedule)
        observer.observe(document.body, { childList: true, subtree: true })
      }

      const release = () => {
        document.documentElement.removeAttribute('data-tc-travel')
        if (styleTag !== null) {
          if (typeof styleTag.remove === 'function') styleTag.remove()
          else if (styleTag.parentNode !== null && styleTag.parentNode !== undefined) styleTag.parentNode.removeChild(styleTag)
          styleTag = null
        }
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
        if (frame !== 0) {
          window.cancelAnimationFrame(frame)
          frame = 0
        }
        for (const el of document.querySelectorAll('[data-tc-hidden="1"]')) {
          el.style.removeProperty('display')
          delete el.dataset.tcHidden
        }
      }

      return { apply, release }
    }

    /* ---------- 开关：控制侧栏入口与面板的注册 ---------- */

export { OWNER_ID, SIDEBAR_OWNER_KEY, readSidebarOwner, claimSidebarOwner, releaseSidebarOwner, onSidebarOwner, createSidebarSkin }
