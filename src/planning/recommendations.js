/** 智能规划首页右侧轮播，共用游客推荐接口及投放顺序。 */
import { API_BASE, apiCall } from './http.js'
import { isCurrent } from '../shared/api.js'
import { art } from '../shared/visual.js'

const PATH = '/api/v1/recommendations'
const ROTATE_MS = 6000
const TIMEOUT_MS = 12000
const COVER_CACHE_SIZE = 4
const COVER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export async function loadRecommendations(token, signal) {
  const items = await apiCall('GET', PATH, { token, signal, timeoutMs: TIMEOUT_MS })
  if (!Array.isArray(items)) throw new Error('推荐列表格式无效')
  return items.filter(item => item && typeof item.id === 'string' &&
    typeof item.title === 'string' && item.title.trim() &&
    typeof item.place === 'string' && typeof item.short_text === 'string' && typeof item.cover_url === 'string' &&
    expectedCoverPath(item) === item.cover_url)
}

function expectedCoverPath(item) {
  if (!/^[a-zA-Z0-9-]+$/.test(item.id) || !Number.isSafeInteger(item.version) || item.version < 1) return null
  return PATH + '/' + item.id + '/versions/' + item.version + '/cover'
}

export async function loadRecommendationCover(item, token, signal) {
  const path = expectedCoverPath(item)
  if (!path || item.cover_url !== path) throw new Error('推荐封面地址无效')
  const response = await fetch(API_BASE + path, {
    headers: { Authorization: 'Bearer ' + token },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })
  if (!response.ok) {
    const error = new Error('推荐封面读取失败')
    error.status = response.status
    throw error
  }
  const blob = await response.blob()
  if (!COVER_TYPES.has(blob.type) || !blob.size) throw new Error('推荐封面格式无效')
  return blob
}

const RECOMMENDATIONS_CSS = `
.tc-rec .tc-art img{width:100%;height:100%;object-fit:cover;display:block}
.tc-rec .tc-scrim.t{background:linear-gradient(180deg,rgba(10,19,33,.87),rgba(10,19,33,.72) 33%,rgba(10,19,33,.35) 76%,rgba(10,19,33,.12))}
.tc-rec .tc-scrim.b{background:linear-gradient(0deg,rgba(10,19,33,.88),transparent 35%)}
.tc-rec .tc-side-txt{bottom:56px;overflow:auto;overflow-wrap:anywhere}
.tc-rec .tc-side-txt .k{letter-spacing:1px}
.tc-rec .tc-side-txt .big{margin:7px 0 0;font-size:26px}
.tc-rec .tc-side-txt .sm{font-size:13px;line-height:1.55}
.tc-rec .tc-side-btm{bottom:12px}
.tc-rec .tc-dots{min-width:0;overflow-x:auto;padding:3px 2px}
.tc-rec .tc-rec-dot{flex:none;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;background:none;cursor:pointer;border-radius:6px}
.tc-rec .tc-rec-dot::after{content:'';width:6px;height:6px;border-radius:50%;background:#fff8}
.tc-rec .tc-rec-dot[aria-current=true]::after{width:14px;border-radius:3px;background:#fff}
.tc-rec .tc-rec-control{flex:none;min-height:28px;padding:2px 8px;background:#172a43;border:1px solid #ffffff65;color:white;border-radius:7px;cursor:pointer;font:inherit}
.tc-rec button:focus-visible{outline:2px solid #ffd64a;outline-offset:1px}
.tc-rec .tc-art img{animation:tc-rec-enter .25s ease-out}
@keyframes tc-rec-enter{from{opacity:.55}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.tc-rec .tc-art img{animation:none}}
`

export function createHomeRecommendations(React) {
  const { createElement: h, useEffect, useRef, useState } = React
  const illustration = art('banner', 400, 460)

  return function HomeRecommendations({ session, onUnauthorized }) {
    const [items, setItems] = useState([])
    const [status, setStatus] = useState('loading')
    const [attempt, setAttempt] = useState(0)
    const [position, setPosition] = useState(0)
    const [cover, setCover] = useState(null)
    const [paused, setPaused] = useState(false)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
    const [visible, setVisible] = useState(() => !document.hidden)
    const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const coverCache = useRef(new Map())
    const unauthorized = useRef(onUnauthorized)
    unauthorized.current = onUnauthorized
    const index = position < items.length ? position : 0
    const item = items[index]

    useEffect(() => {
      const controller = new AbortController()
      const { signal } = controller
      const active = () => !signal.aborted && isCurrent(session)
      setStatus('loading')
      loadRecommendations(session.token, signal).then(list => {
        if (!active()) return
        setPosition(0)
        setItems(list)
        setStatus('ready')
      }).catch(error => {
        if (!active()) return
        if (error.status === 401) unauthorized.current(error)
        else setStatus('failed')
      })
      return () => controller.abort()
    }, [session, attempt])

    useEffect(() => {
      if (!item) return undefined
      const cache = coverCache.current
      const cached = cache.get(item)
      if (cached) {
        cache.delete(item)
        cache.set(item, cached)
        setCover({ item, url: cached })
        return undefined
      }
      const controller = new AbortController()
      const { signal } = controller
      const active = () => !signal.aborted && isCurrent(session)
      loadRecommendationCover(item, session.token, signal).then(blob => {
        if (!active()) return
        const url = URL.createObjectURL(blob)
        cache.set(item, url)
        if (cache.size > COVER_CACHE_SIZE) {
          const oldest = cache.keys().next().value
          URL.revokeObjectURL(cache.get(oldest))
          cache.delete(oldest)
        }
        setCover({ item, url })
      }).catch(error => {
        if (!active()) return
        if (error.status === 401) unauthorized.current(error)
        if (error.status === 404) setItems(list => list.filter(entry => entry !== item))
      })
      return () => controller.abort()
    }, [item, session])

    useEffect(() => {
      const cache = coverCache.current
      return () => {
        for (const url of cache.values()) URL.revokeObjectURL(url)
        cache.clear()
      }
    }, [session])

    useEffect(() => {
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const syncMotion = () => setReducedMotion(motion.matches)
      const syncVisibility = () => setVisible(!document.hidden)
      motion.addEventListener('change', syncMotion)
      document.addEventListener('visibilitychange', syncVisibility)
      return () => {
        motion.removeEventListener('change', syncMotion)
        document.removeEventListener('visibilitychange', syncVisibility)
      }
    }, [])

    useEffect(() => {
      if (items.length < 2 || paused || hovered || focused || !visible || reducedMotion) return undefined
      const next = setTimeout(() => { if (isCurrent(session)) setPosition((index + 1) % items.length) }, ROTATE_MS)
      return () => clearTimeout(next)
    }, [index, items.length, paused, hovered, focused, visible, reducedMotion, session])

    const background = item && cover?.item === item
      ? h('div', { className: 'tc-art', 'aria-hidden': 'true' }, h('img', {
        key: cover.url, src: cover.url, alt: '', onError: () => {
          const cache = coverCache.current
          if (cache.get(item) === cover.url) cache.delete(item)
          URL.revokeObjectURL(cover.url)
          setCover(current => current?.url === cover.url ? null : current)
        },
      }))
      : h('div', { className: 'tc-art', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: illustration } })

    return h('aside', {
      className: 'tc-hero-side tc-rec', 'aria-label': '运营推荐',
      onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) },
    },
    h('style', null, RECOMMENDATIONS_CSS),
    background,
    h('div', { className: 'tc-scrim t' }),
    h('div', { className: 'tc-scrim b' }),
    h('div', { className: 'tc-side-txt' },
      h('div', { className: 'k' }, item ? item.place : '旅行灵感'),
      h('h2', { className: 'big' }, item ? item.title : '5 天能去哪？'),
      h('div', { className: 'sm', role: item ? undefined : 'status' }, item ? item.short_text
        : status === 'loading' ? '正在加载推荐…' : status === 'failed' ? '推荐暂时加载失败' : '暂无推荐')),
    status === 'failed' || items.length > 1 ? h('div', { className: 'tc-side-btm' },
      status === 'failed' ? h('button', { type: 'button', className: 'tc-rec-control', onClick: () => setAttempt(value => value + 1) }, '重试推荐')
        : h(React.Fragment, null,
          h('div', { className: 'tc-dots', role: 'group', 'aria-label': '选择推荐' },
            items.map((entry, number) => h('button', {
              key: entry.id, type: 'button', className: 'tc-rec-dot', 'aria-label': '显示推荐 ' + (number + 1) + '：' + entry.title,
              'aria-current': number === index ? 'true' : undefined, onClick: () => setPosition(number),
            }))),
          reducedMotion ? null : h('button', { type: 'button', className: 'tc-rec-control', onClick: () => setPaused(value => !value) },
            paused ? '继续轮播' : '暂停轮播'))) : null)
  }
}
