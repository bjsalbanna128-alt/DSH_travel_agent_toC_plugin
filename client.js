/*
 * 由 build.mjs 从 src/ 生成，不要直接改本文件。
 * 源码模块 25 个；改完跑 node build.mjs 重新生成。
 * 宿主加载格式：window.__ModuleLoader__.load({ id, factory(hostRequire) })
 */
window.__ModuleLoader__.load({
  id: 'travel-client',
  factory(hostRequire) {
    const __modules = Object.create(null)
    const __cache = Object.create(null)
    function __define(id, body) { __modules[id] = body }
    function __require(id) {
      if (__cache[id]) return __cache[id].exports
      if (!__modules[id]) throw new Error('travel-client: 模块未定义 ' + id)
      const module = { exports: {} }
      __cache[id] = module
      __modules[id](module, module.exports, __require)
      return module.exports
    }

    __define("entry.js", function (module, exports, __require) {
/** 插件入口：宿主工厂取一次 React，交给 shell 组装。 */
const { createPlugin } = __require('shell/index.js')

function factory(hostRequire) {
  return createPlugin(hostRequire('react'))
}


module.exports = { factory }
    })

    __define("planning/access.js", function (module, exports, __require) {
/** 智能规划的登录和注册卡片，由面板负责请求和会话。 */
const { markSvg } = __require('shared/html.js')
const { CSS, ic } = __require('shared/visual.js')

const ACCESS_CSS = `
.tc-access .tc-empty-wrap{flex:1 0 auto}
.tc-access .tc-login{width:100%;box-sizing:border-box}
.tc-access .tc-access-register{max-width:448px;text-align:left}
.tc-access-register .tc-empty-art{width:52px;height:52px;border-radius:16px;font-size:27px;margin:0 0 15px}
.tc-access-register .tc-lead{margin:4px 0 16px}
.tc-access-field{display:block;margin-bottom:8px}
.tc-access-field>span{display:block;margin:0 0 5px;color:var(--ink2);font-size:12px;font-weight:700}
.tc-access-register .tc-input{margin:0}
.tc-access-switch{margin:14px 0 0;text-align:center;font-size:12.5px;color:var(--ink3)}
.tc-access-link{padding:2px 3px;border:0;background:none;color:#6e5000;font:inherit;font-weight:750;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.tc-access-link:disabled{opacity:.6;cursor:default}
.tc-access-status{margin:0 0 12px;padding:8px 10px;border-radius:9px;background:#eaf6ef;color:#1e6845;font-size:12.5px}
.tc-access-register .tc-err{text-align:left;margin:10px 0}
@media(max-width:520px){.tc-access .tc-login{padding:22px 18px}.tc-access-register .tc-empty-art{margin-bottom:10px}}
`

function registrationError(fields) {
  const { username, email, emailInvalid, password, confirmation } = fields
  if (Array.from(username).length < 2 || Array.from(username).length > 50) return '用户名需为 2–50 个字符'
  if (!email || emailInvalid) return '请输入有效的邮箱地址'
  if (Array.from(password).length < 6) return '密码至少 6 个字符'
  if (new TextEncoder().encode(password).length > 72) return '密码过长，请减少字符后再试'
  if (password !== confirmation) return '两次输入的密码不一致'
  return ''
}

function createAccessPage(React) {
  const h = React.createElement

  function registerField(label, name, options) {
    return h('label', { className: 'tc-access-field' },
      h('span', null, label),
      h('input', { className: 'tc-input', name, required: true, ...options }))
  }

  return function AccessPage(props) {
    const {
      apiBase, register, busy, error, success, loginUsername, userInput, passInput,
      onLogin, onRegister, onSwitch,
    } = props
    return h('section', { className: 'tc-root tc-access', 'aria-label': '游客端' },
      h('style', null, CSS + ACCESS_CSS),
      h('div', { className: 'tc-scroll tc-scroll-center' },
        h('div', { className: 'tc-frame tc-slim' },
          h('div', { className: 'tc-brand' },
            h('div', { className: 'tc-mark', dangerouslySetInnerHTML: { __html: markSvg() } }),
            h('div', { className: 'tc-name' }, '智游'),
            h('span', { className: 'tc-sub2' }, 'AI 定制旅行'))),
        h('div', { className: 'tc-empty-wrap' },
          h('div', { className: register ? 'tc-login tc-access-register' : 'tc-login' },
            h('div', { className: 'tc-empty-art', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: ic('compass') } }),
            h('h1', { className: 't-h1' }, register ? '注册旅游账号' : '连接旅游服务'),
            h('p', { className: 'tc-lead' }, register ? '创建游客账号，开始规划你的旅行。' : '面板要调用后端的真实规划服务，先登录。'),
            success && !register ? h('p', { className: 'tc-access-status', role: 'status' }, success) : null,
            h('form', {
              key: register ? 'register' : 'login',
              noValidate: true,
              'aria-busy': busy,
              onSubmit: register ? onRegister : (event) => { event.preventDefault(); onLogin() },
            },
            register
              ? h(React.Fragment, null,
                registerField('用户名', 'username', { autoComplete: 'username', placeholder: '2–50 个字符', autoFocus: true }),
                registerField('邮箱', 'email', { type: 'email', autoComplete: 'email', placeholder: 'name@example.com' }),
                registerField('密码', 'password', { type: 'password', autoComplete: 'new-password', placeholder: '至少 6 个字符' }),
                registerField('确认密码', 'confirmation', { type: 'password', autoComplete: 'new-password', placeholder: '再次输入密码' }))
              : h(React.Fragment, null,
                h('input', { className: 'tc-input', ref: userInput, name: 'username', defaultValue: loginUsername,
                  placeholder: '用户名', 'aria-label': '用户名', autoComplete: 'username' }),
                h('input', { className: 'tc-input', ref: passInput, name: 'password', type: 'password',
                  placeholder: '密码', 'aria-label': '密码', autoComplete: 'current-password' })),
            error ? h('div', { className: 'tc-err', role: 'alert' }, error) : null,
            h('button', { type: 'submit', className: 'tc-btn primary lg', disabled: busy },
              register ? (busy ? '注册中…' : '注册') : (busy ? '登录中…' : '登录'))),
            h('p', { className: 'tc-access-switch' },
              register ? '已有账号？' : '还没有账号？',
              h('button', { type: 'button', className: 'tc-access-link', disabled: busy, onClick: onSwitch },
                register ? '立即登录' : '立即注册')),
            register ? null : h('p', { className: 'tc-meta' }, '服务地址 ' + apiBase)))))
  }
}


module.exports = { createAccessPage, registrationError }
    })

    __define("planning/dialog.js", function (module, exports, __require) {
/** Adopt the server's dialog snapshot and use its exact version when starting. */

function acceptDialogReply(current, reply, threadId) {
  const expectedTurn = (current?.turn || 0) + 1
  // 没听清的轮次不占用 turn，服务端会回上一次的轮次；其余情况必须正好加一。
  const settled = !reply?.clarify || reply.clarify.settled !== false
  const turnMatches = reply?.turn === expectedTurn || (!settled && reply?.turn === expectedTurn - 1)
  if (!reply || reply.thread_id !== threadId || !turnMatches
      || !['ready', 'ask'].includes(reply.action) || typeof reply.message !== 'string'
      || !reply.travel_request || !Array.isArray(reply.missing_fields) || !Array.isArray(reply.pending)
      || !Number.isInteger(reply.segment_start_turn)) {
    throw new Error('旅游服务的对话版本不匹配，请更新前后端')
  }
  if (reply.action === 'ready' && (typeof reply.planning_summary !== 'string' || !reply.planning_summary.trim()
      || reply.pending.length || reply.missing_fields.length)) {
    throw new Error('规划条件尚未确认')
  }
  return { ...reply, candidates: Array.isArray(reply.candidates) ? reply.candidates : [] }
}

function dialogStart(dialog, busy) {
  if (busy || !dialog || dialog.action !== 'ready' || !dialog.planning_summary) return null
  return { thread_id: dialog.thread_id, turn: dialog.turn }
}

function draftReplacementConflict(error) {
  const detail = error?.detail
  if (error?.status !== 409 || !['draft_exists', 'draft_changed'].includes(detail?.code)) return null
  const { draft } = detail
  if (detail.code === 'draft_changed' && draft === null) return detail
  if (typeof draft?.id !== 'string' || !draft.id || !Number.isInteger(draft.version) || draft.version < 1) return null
  return detail
}

function renderFormMessage(form) {
  const parts = []
  if (form.departure_city) parts.push('从' + form.departure_city + '出发')
  if (form.destination) parts.push('去' + form.destination)
  if (form.travel_time) parts.push(form.travel_time + '出发')
  if (form.days) parts.push('玩' + form.days + '天')
  if (form.adults) parts.push('共' + form.adults + '人')
  if (form.budget_total) parts.push(form.budget_total === 'unlimited' ? '预算不限' : '整趟预算' + form.budget_total + '元')
  return parts.join('，')
}


module.exports = { acceptDialogReply, dialogStart, draftReplacementConflict, renderFormMessage }
    })

    __define("planning/failure.js", function (module, exports, __require) {
/** 规划链路的失败卡：分类、文案与同一份视图（HTML 字符串，React 和纯字符串入口共用）。
 *
 *  只有「请求失败」才用这张卡。表单校验（空输入、缺目的地）、主动取消、登录检查
 *  仍然走各自的既有提示，不在这里出现。
 */

const { MASCOT_FAIL_SVG } = __require('planning/mascot.js')

const FAIL_OFFLINE = 'offline'
const FAIL_TIMEOUT = 'timeout'
const FAIL_INTERRUPTED = 'interrupted'
const FAIL_CLARIFY = 'clarify'
const FAIL_PLAN = 'plan'
const FAIL_ADJUST = 'adjust'
const FAIL_CONFIRM = 'confirm'

const FAIL_TITLE = {
  [FAIL_OFFLINE]: '暂时连不上规划服务',
  [FAIL_TIMEOUT]: '等待规划服务响应超时',
  [FAIL_INTERRUPTED]: '规划连接已中断',
  [FAIL_CLARIFY]: '暂时无法完成这条回复',
  [FAIL_PLAN]: '这次行程规划未能完成',
  [FAIL_ADJUST]: '暂未收到调整结果',
  [FAIL_CONFIRM]: '暂未收到确认结果',
}

const FAIL_DETAIL = {
  [FAIL_OFFLINE]: '请检查网络，或稍后重新规划。',
  [FAIL_TIMEOUT]: '服务响应有点慢，请稍后重新规划。',
  [FAIL_INTERRUPTED]: '已经收到的步骤保留在这里，可以稍后重新规划。',
  [FAIL_CLARIFY]: '刚发的消息还留着，可以稍后重新发送。',
  [FAIL_PLAN]: '可以回到首页重新规划一次，已保存的行程不受影响。',
  [FAIL_ADJUST]: '草稿和调整意见都还在，可以再次提交调整。',
  [FAIL_CONFIRM]: '还不确定是否已经确认，建议先查看这份行程的最新状态。',
}

/** 网络层失败：浏览器把 DNS/断网/跨域/服务器停机都报成同一种 TypeError。 */
function isNetworkError(error) {
  if (error === null || error === undefined) return false
  if (error.name === 'TimeoutError') return false
  const message = String(error.message || '')
  if (error.name === 'TypeError') return /fetch|network|load failed|failed to fetch/i.test(message) || message === ''
  return /failed to fetch|networkerror|err_network|load failed|network error/i.test(message)
}

/** 服务端已给出明确原因的业务失败：留在对话里原地说清楚，不换失败页。 */
function isBusinessError(error) {
  if (error === null || error === undefined) return false
  const status = error.status
  if (typeof status !== 'number' || status === 408 || status === 504) return false
  return status >= 400 && status <= 599
}

/**
 * @param {Error} error 抛出的异常
 * @param {'clarify'|'plan'|'adjust'|'confirm'} op 失败发生在哪个动作
 * @returns {{kind:string,title:string,detail:string}|null} null 表示不该用失败卡
 */
function classifyFailure(error, op) {
  if (error !== null && error !== undefined) {
    if (error.name === 'TimeoutError' || error.status === 408 || error.status === 504) return buildFailure(FAIL_TIMEOUT)
    if (isNetworkError(error)) return buildFailure(FAIL_OFFLINE)
  }
  // 对话阶段只有「连不上/超时」才是故障；带原因的业务错误留在原地继续问。
  if (op === 'clarify' && isBusinessError(error)) return null
  if (op === 'clarify') return buildFailure(FAIL_CLARIFY)
  if (op === 'adjust') return buildFailure(FAIL_ADJUST)
  if (op === 'confirm') return buildFailure(FAIL_CONFIRM)
  return buildFailure(FAIL_PLAN)
}

function buildFailure(kind) {
  return { kind, title: FAIL_TITLE[kind] || FAIL_TITLE[FAIL_PLAN], detail: FAIL_DETAIL[kind] || FAIL_DETAIL[FAIL_PLAN] }
}

/** 同一张卡片的 HTML。三个入口共用，按钮走既有的 data-act 委托。 */
function failureCardHtml(failure) {
  if (failure === null || failure === undefined) return ''
  const f = failure.kind === undefined ? buildFailure(FAIL_PLAN) : failure
  const extra = f.kind === FAIL_CONFIRM
    ? '<button type="button" class="tc-btn line" data-act="refresh-trip">查看最新状态</button>'
    : ''
  return '<div class="tc-fail" data-kind="' + f.kind + '">' +
    '<div class="tc-fail-art">' + MASCOT_FAIL_SVG + '</div>' +
    '<h3 class="tc-fail-title">' + f.title + '</h3>' +
    '<p class="tc-fail-detail">' + f.detail + '</p>' +
    '<div class="tc-fail-acts">' +
    '<button type="button" class="tc-btn primary" data-act="replan">返回首页</button>' + extra +
    '</div>' +
    '<p class="tc-fail-sr" role="status">' + f.title + '。' + f.detail + '</p>' +
    '</div>'
}



module.exports = { FAIL_ADJUST, FAIL_CLARIFY, FAIL_CONFIRM, FAIL_DETAIL, FAIL_INTERRUPTED, FAIL_OFFLINE, FAIL_PLAN, FAIL_TIMEOUT, FAIL_TITLE, buildFailure, classifyFailure, failureCardHtml, isBusinessError, isNetworkError }
    })

    __define("planning/http.js", function (module, exports, __require) {
/** 旅游服务 HTTP/SSE 客户端与本机存储。 */

const { API_BASE } = __require('shared/api.js')

    const WEB_BASE = 'http://localhost:5173'

    function httpError(data, status) {
      const detail = data === null || data === undefined
        ? ''
        : (typeof data === 'string' ? data : (data.detail || data.message || data.error || ''))
      const text = typeof detail === 'string' ? detail : detail?.message
      const message = typeof text === 'string' && text !== '' ? text : '请求失败（HTTP ' + status + '）'
      const error = new Error(message)
      error.status = status
      error.detail = detail
      return error
    }

    /** 客户端等待上限：澄清 120 秒；生成/决定请求从发起到首批数据、以及之后每段
     *  连续无数据 180 秒。页面上的动画与耗时提示不参与判定。 */
    const CLARIFY_TIMEOUT_MS = 120000
    const STREAM_TIMEOUT_MS = 180000

    function timeoutError() {
      const error = new Error('请求超时')
      error.name = 'TimeoutError'
      return error
    }

    /** 可续期的等待计时器：超时与游客取消都表现为 abort，但原因分开记录。
     *  调用方取消 -> AbortError 原样抛出；自己超时 -> TimeoutError。 */
    function armWait(signal, ms) {
      const controller = new AbortController()
      let timedOut = false
      let timer = null
      const onAbort = () => { if (timer !== null) clearTimeout(timer); controller.abort() }
      if (signal) {
        if (signal.aborted) controller.abort()
        else signal.addEventListener('abort', onAbort, { once: true })
      }
      const arm = () => {
        if (timer !== null) clearTimeout(timer)
        timer = setTimeout(() => { timedOut = true; controller.abort() }, ms)
      }
      const stop = () => {
        if (timer !== null) { clearTimeout(timer); timer = null }
        if (signal) signal.removeEventListener('abort', onAbort)
      }
      arm()
      return { signal: controller.signal, arm, stop, timedOut: () => timedOut }
    }

    async function apiCall(method, path, options) {
      const opts = options || {}
      const headers = { 'Content-Type': 'application/json' }
      if (opts.token) headers.Authorization = 'Bearer ' + opts.token
      const wait = opts.timeoutMs ? armWait(opts.signal, opts.timeoutMs) : null
      try {
        const res = await fetch(API_BASE + path, {
          method,
          headers,
          cache: 'no-store',
          body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
          signal: wait === null ? opts.signal : wait.signal,
        })
        const text = await res.text()
        let data = null
        try { data = text === '' ? null : JSON.parse(text) } catch (error) { data = { raw: text } }
        if (!res.ok) throw httpError(data, res.status)
        return data
      } catch (error) {
        if (wait !== null && wait.timedOut()) throw timeoutError()
        throw error
      } finally {
        if (wait !== null) wait.stop()
      }
    }

    function apiLogin(username, password, signal) {
      return apiCall('POST', '/api/v1/auth/login', { body: { username, password }, signal })
    }

    function apiRegister(username, email, password, signal) {
      return apiCall('POST', '/api/v1/auth/register', { body: { username, email, password }, signal, timeoutMs: 15000 })
    }

    function apiGetTrip(token, tripId, signal) {
      return apiCall('GET', '/api/v1/trips/' + encodeURIComponent(tripId), { token, signal })
    }

    /** 后端 SSE 格式为 "event: x\ndata: {...}\n\n"；逐帧解析并在终止事件处返回。
     *  timeoutMs 是「等首批数据」的上限，收到数据后按同一时长续期——只要还在出数据就不算超时。 */
    async function apiStream(path, body, token, onEvent, signal, timeoutMs) {
      const wait = armWait(signal, timeoutMs || STREAM_TIMEOUT_MS)
      try {
        const res = await fetch(API_BASE + path, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
            Accept: 'text/event-stream',
          },
          body: JSON.stringify(body),
          signal: wait.signal,
        })
        if (!res.ok) {
          const text = await res.text()
          let data = null
          try { data = JSON.parse(text) } catch (error) { data = text }
          throw httpError(data, res.status)
        }
        if (res.body === null || typeof res.body.getReader !== 'function') {
          throw new Error('当前浏览器不支持流式响应')
        }
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let terminal = null
        while (true) {
          const chunk = await reader.read()
          if (chunk.done) break
          wait.arm()
          buffer += decoder.decode(chunk.value, { stream: true })
          let cut = buffer.indexOf('\n\n')
          while (cut >= 0) {
            const frame = buffer.slice(0, cut)
            buffer = buffer.slice(cut + 2)
            cut = buffer.indexOf('\n\n')
            if (frame.trim() === '') continue
            let event = 'message'
            const dataLines = []
            for (const raw of frame.split('\n')) {
              if (raw.startsWith(':')) continue
              const colon = raw.indexOf(':')
              const field = colon < 0 ? raw : raw.slice(0, colon)
              let value = colon < 0 ? '' : raw.slice(colon + 1)
              if (value.startsWith(' ')) value = value.slice(1)
              if (field === 'event') event = value
              else if (field === 'data') dataLines.push(value)
            }
            let data = null
            const joined = dataLines.join('\n')
            try { data = joined === '' ? null : JSON.parse(joined) } catch (error) { data = { raw: joined } }
            if (onEvent) onEvent(event, data)
            if (event === 'approval_required' || event === 'done' || event === 'error') {
              terminal = { event, data }
              break
            }
          }
          if (terminal !== null) break
        }
        if (terminal !== null) {
          try { await reader.cancel() } catch (error) { /* ignore */ }
        }
        return terminal
      } catch (error) {
        if (wait.timedOut()) throw timeoutError()
        throw error
      } finally {
        wait.stop()
      }
    }

    function apiPlan(payload, token, onEvent, signal) {
      return apiStream('/api/v1/trips/stream', payload, token, onEvent, signal, STREAM_TIMEOUT_MS)
    }

    function apiClarify(payload, token, signal) {
      return apiCall('POST', '/api/v1/chat/clarify', {
        token, body: payload, signal, timeoutMs: CLARIFY_TIMEOUT_MS,
      })
    }

    function apiDecide(payload, token, onEvent, signal) {
      return apiStream('/api/v1/trips/resume', payload, token, onEvent, signal, STREAM_TIMEOUT_MS)
    }

    /* ===================== 行程数据 → 页面数据 ===================== */



module.exports = { API_BASE, CLARIFY_TIMEOUT_MS, STREAM_TIMEOUT_MS, WEB_BASE, apiCall, apiClarify, apiDecide, apiGetTrip, apiLogin, apiPlan, apiRegister, apiStream, armWait, timeoutError }
    })

    __define("planning/mascot.js", function (module, exports, __require) {
/** 规划舞台吉祥物：概念稿 assets/mascot.js 的 plan 姿态移植（仅此一态）。
 *  SVG 与 keyframes 全部限定 .tcm- 前缀；构建后随插件分发，不依赖设计稿目录或外网。
 *  MASCOT_SVG 是模块级常量：一次规划内字符串不变，React 不会重置 innerHTML，动画连贯。 */

const MASCOT_SVG =
  '<svg class="tcm-svg" viewBox="0 -36 120 168" width="128" height="179" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="tcm-grad" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#FFD84D"/><stop offset=".55" stop-color="#FFC300"/><stop offset="1" stop-color="#F5A800"/></linearGradient></defs>' +
  '<ellipse class="tcm-shadow" cx="60" cy="124" rx="24" ry="5" fill="#171A1F" opacity=".18"/>' +
  '<g class="tcm-jump"><g class="tcm-squash">' +
  '<g class="tcm-armL"><rect x="16" y="62" width="10" height="20" rx="5" fill="#F5A800"/></g>' +
  '<g class="tcm-armR"><rect x="94" y="62" width="10" height="20" rx="5" fill="#F5A800"/></g>' +
  '<rect x="42" y="102" width="12" height="11" rx="5.5" fill="#E8940A"/>' +
  '<rect x="66" y="102" width="12" height="11" rx="5.5" fill="#E8940A"/>' +
  '<rect x="28" y="36" width="64" height="68" rx="22" fill="url(#tcm-grad)"/>' +
  '<g class="tcm-ant"><path d="M60 36V24" stroke="#3A2A00" stroke-width="2.6" stroke-linecap="round"/>' +
  '<g class="tcm-needle"><path d="M60 8l5 10-5 10-5-10z" fill="#3A2A00"/><circle cx="60" cy="18" r="1.7" fill="#FFD84D"/></g></g>' +
  '<ellipse cx="48" cy="64" rx="4.2" ry="5" fill="#3A2A00"/><ellipse cx="72" cy="64" rx="4.2" ry="5" fill="#3A2A00"/>' +
  '<circle cx="40" cy="74" r="4" fill="#FF9F45" opacity=".45"/><circle cx="80" cy="74" r="4" fill="#FF9F45" opacity=".45"/>' +
  '<path d="M54 76q6 5 12 0" fill="none" stroke="#3A2A00" stroke-width="2.4" stroke-linecap="round"/>' +
  '<g opacity=".9"><circle cx="60" cy="90" r="8" fill="none" stroke="#3A2A00" stroke-width="2"/><path d="m63.4 86.6-1.5 3.3-3.3 1.5 1.5-3.3z" fill="#3A2A00"/></g>' +
  '</g></g></svg>'

const MASCOT_CSS = '' +
  '.tcm-svg{display:block;overflow:visible}' +
  '.tcm-jump,.tcm-squash,.tcm-shadow,.tcm-armL,.tcm-armR,.tcm-ant,.tcm-needle{transform-box:fill-box}' +
  '.tcm-squash,.tcm-jump{transform-origin:50% 100%}' +
  '.tcm-shadow{transform-origin:50% 50%}' +
  '.tcm-armL,.tcm-armR{transform-origin:50% 0%}' +
  '.tcm-ant{transform-origin:50% 100%}' +
  '.tcm-needle{transform-origin:50% 50%}' +
  '.tcm-jump{animation:tcm-jump 1.15s cubic-bezier(.36,.07,.19,.97) infinite}' +
  '.tcm-squash{animation:tcm-squash 1.15s infinite}' +
  '.tcm-shadow{animation:tcm-shadow 1.15s infinite}' +
  '.tcm-armL{animation:tcm-flapL 1.15s infinite}' +
  '.tcm-armR{animation:tcm-flapR 1.15s infinite}' +
  '.tcm-needle{animation:tcm-spin 1s linear infinite}' +
  '@keyframes tcm-jump{0%,100%{transform:translateY(0)}12%{transform:translateY(2px)}40%,55%{transform:translateY(-30px)}82%{transform:translateY(0)}}' +
  '@keyframes tcm-squash{0%,100%{transform:scale(1.1,.86)}12%{transform:scale(1.12,.84)}26%{transform:scale(.9,1.12)}40%,55%{transform:scale(1,1)}70%{transform:scale(.94,1.06)}84%{transform:scale(1.14,.82)}92%{transform:scale(1.04,.94)}}' +
  '@keyframes tcm-shadow{0%,100%{transform:scale(1);opacity:.18}40%,55%{transform:scale(.55);opacity:.08}84%{transform:scale(1.12);opacity:.22}}' +
  '@keyframes tcm-flapL{0%,100%{transform:rotate(8deg)}40%,55%{transform:rotate(150deg)}84%{transform:rotate(24deg)}}' +
  '@keyframes tcm-flapR{0%,100%{transform:rotate(-8deg)}40%,55%{transform:rotate(-150deg)}84%{transform:rotate(-24deg)}}' +
  '@keyframes tcm-spin{to{transform:rotate(360deg)}}' +
  '.tcp-mascot.off .tcm-svg *{animation:none!important}' +
  '@media (prefers-reduced-motion:reduce){.tcm-svg *{animation:none!important}}'


/** 失败姿态（概念稿 dizzy 移植）：瘫坐轻晃、天线垂下、叉眼、沮丧嘴、额边滴汗。
 *  样式全部限定 .tcf- 前缀，随规划视图注入。 */
const MASCOT_FAIL_SVG =
  '<svg class="tcf-svg" viewBox="0 -6 120 146" width="118" height="144" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="tcf-grad" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#FFD84D"/><stop offset=".55" stop-color="#FFC300"/><stop offset="1" stop-color="#F5A800"/></linearGradient></defs>' +
  '<ellipse class="tcf-shadow" cx="60" cy="128" rx="28" ry="5" fill="#171A1F" opacity=".2"/>' +
  '<g class="tcf-wobble"><g class="tcf-squash">' +
  '<rect x="16" y="84" width="10" height="18" rx="5" fill="#F5A800" transform="rotate(16 21 93)"/>' +
  '<rect x="94" y="84" width="10" height="18" rx="5" fill="#F5A800" transform="rotate(-16 99 93)"/>' +
  '<rect x="38" y="104" width="14" height="12" rx="6" fill="#E8940A"/>' +
  '<rect x="68" y="104" width="14" height="12" rx="6" fill="#E8940A"/>' +
  '<rect x="28" y="38" width="64" height="68" rx="22" fill="url(#tcf-grad)"/>' +
  '<g class="tcf-ant"><path d="M60 38V26" stroke="#3A2A00" stroke-width="2.6" stroke-linecap="round"/>' +
  '<path d="M60 26l6-8-2 9z" fill="#3A2A00"/></g>' +
  '<g stroke="#3A2A00" stroke-width="2.4" stroke-linecap="round">' +
  '<path d="m44 60 8 8M52 60l-8 8"/><path d="m68 60 8 8M76 60l-8 8"/></g>' +
  '<path d="M52 80q4-3 8 0t8 0" fill="none" stroke="#3A2A00" stroke-width="2.2" stroke-linecap="round"/>' +
  '<path class="tcf-sweat" d="M92 48q5 7 0 10q-5-3 0-10z" fill="#7FB6E8"/>' +
  '</g></g></svg>'

const MASCOT_FAIL_CSS = '' +
  '.tcf-svg{display:block;overflow:visible;margin:0 auto}' +
  '.tcf-wobble,.tcf-squash,.tcf-shadow,.tcf-ant,.tcf-sweat{transform-box:fill-box}' +
  '.tcf-wobble{transform-origin:50% 100%;animation:tcf-wobble 2.4s ease-in-out infinite}' +
  '.tcf-squash{transform-origin:50% 100%;transform:scale(1.08,.88)}' +
  '.tcf-ant{transform-origin:50% 100%;transform:rotate(38deg)}' +
  '.tcf-sweat{transform-origin:50% 0%;animation:tcf-sweat 1.6s ease-in infinite}' +
  '@keyframes tcf-wobble{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}' +
  '@keyframes tcf-sweat{0%{transform:translateY(0);opacity:0}25%{opacity:1}80%,100%{transform:translateY(14px);opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){.tcf-svg *{animation:none!important}}'


module.exports = { MASCOT_CSS, MASCOT_FAIL_CSS, MASCOT_FAIL_SVG, MASCOT_SVG }
    })

    __define("planning/model.js", function (module, exports, __require) {
/** 行程数据到页面视图的纯映射。 */

    const AGENT_SEQUENCE = [
      'parse_request', 'attraction_node', 'hotel_node', 'route_node',
      'restaurant_node', 'transport_node', 'itinerary_compiler_node', 'constraint_validator_node',
    ]

    function money(value) {
      const n = Number(value || 0)
      return n.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
    }

    function travelModeLabel(mode) {
      const map = { walking: '步行', metro: '地铁', taxi: '打车', bus: '公交', driving: '自驾', train: '高铁' }
      return map[mode] || (mode || '交通')
    }

    /** itinerary.day_plans → 时间轴要用的天数据 */
    function toDays(itinerary) {
      const plans = (itinerary && itinerary.day_plans) || []
      return plans.map((day) => {
        const nodes = []
        const attractions = day.attractions || []
        attractions.forEach((item, index) => {
          nodes.push({
            tag: '第' + (index + 1) + '站',
            title: item.name,
            sub: [item.category === 'cultural' ? '人文' : '', item.visit_duration_hours ? '游玩约 ' + item.visit_duration_hours + ' 小时' : '',
              item.rating ? '评分 ' + item.rating : '', item.ticket_price_cny ? '门票 ¥' + money(item.ticket_price_cny) : '免门票']
              .filter(Boolean).join(' · '),
            right: item.recommended_reason || item.description || '',
            scene: 'chengdu',
          })
        })
        if (day.route) {
          nodes.push({
            tag: '路线',
            title: travelModeLabel(day.route.travel_mode) + ' · ' + day.route.total_distance_km + ' km',
            sub: '预计 ' + day.route.estimated_travel_time_minutes + ' 分钟，串联当天 ' + attractions.length + ' 个点',
            right: '',
          })
        }
        if (day.lunch) {
          nodes.push({
            tag: '午餐',
            title: day.lunch.name,
            sub: [day.lunch.cuisine, day.lunch.avg_price_per_person_cny ? '人均 ¥' + money(day.lunch.avg_price_per_person_cny) : '',
              (day.lunch.must_try_dishes || []).length ? '招牌：' + day.lunch.must_try_dishes.join('、') : ''].filter(Boolean).join(' · '),
            right: '',
          })
        }
        if (day.dinner) {
          nodes.push({
            tag: '晚餐',
            title: day.dinner.name,
            sub: [day.dinner.cuisine, day.dinner.avg_price_per_person_cny ? '人均 ¥' + money(day.dinner.avg_price_per_person_cny) : '']
              .filter(Boolean).join(' · '),
            right: '',
          })
        }
        if (day.hotel) {
          nodes.push({
            tag: '住宿',
            title: day.hotel.name,
            sub: [day.hotel.area, day.hotel.price_per_night_cny ? '¥' + money(day.hotel.price_per_night_cny) + '/晚' : '价格待询',
              day.hotel.rating ? '评分 ' + day.hotel.rating : ''].filter(Boolean).join(' · '),
            right: (day.hotel.amenities || []).slice(0, 2).join(' / '),
          })
        }
        return {
          n: day.day,
          label: attractions.length > 0 ? attractions[0].name : '第 ' + day.day + ' 天',
          date: day.date || '',
          tag: attractions.length + ' 个点',
          notes: day.notes || '',
          nodes,
        }
      })
    }

    /** 费用明细：金额都来自真实数据，缺的标"待询" */
    function costRows(itinerary, travelers) {
      const plans = (itinerary && itinerary.day_plans) || []
      const people = Math.max(1, travelers || 1)
      let tickets = 0
      let meals = 0
      let hotel = 0
      let hotelNights = 0
      for (const day of plans) {
        for (const item of day.attractions || []) tickets += Number(item.ticket_price_cny || 0) * people
        for (const meal of [day.lunch, day.dinner]) if (meal) meals += Number(meal.avg_price_per_person_cny || 0) * people
        if (day.hotel && Number(day.hotel.price_per_night_cny || 0) > 0) {
          hotel += Number(day.hotel.price_per_night_cny)
          hotelNights += 1
        }
      }
      const rows = [
        { name: '住宿', sub: hotelNights > 0 ? hotelNights + ' 晚' : '未检索到可订库存', value: hotel > 0 ? '¥' + money(hotel) : '待询' },
        { name: '门票', sub: people + ' 人', value: tickets > 0 ? '¥' + money(tickets) : '免票 / 待询' },
        { name: '餐饮', sub: '午晚餐 · ' + people + ' 人', value: meals > 0 ? '¥' + money(meals) : '待询' },
      ]
      const intercity = (itinerary && itinerary.intercity_estimates) || []
      if (intercity.length > 0) {
        const first = intercity[0]
        rows.push({
          name: '城际交通',
          sub: (first.from_location || '') + ' → ' + (first.to_location || ''),
          value: first.price_cny_min ? '¥' + money(first.price_cny_min) + '–' + money(first.price_cny_max) : '待询',
        })
      }
      return rows
    }

    function tripView(trip) {
      const source = trip || {}
      // approval_required / done 事件把行程放在 data 里；GET /trips/{id} 放在 itinerary 里
      const itinerary = source.itinerary || (source.data && source.data.day_plans ? source.data : {}) || {}
      const request = source.travel_request || {}
      const travelers = (request.travelers && (request.travelers.adults + request.travelers.children + request.travelers.elderly)) || 2
      return {
        id: source.id || source.trip_id,
        threadId: source.thread_id || source.threadId || '',
        version: source.version,
        status: source.status,
        title: itinerary.title || source.title || '行程',
        destination: itinerary.destination || source.destination || '',
        days: itinerary.duration_days || source.duration_days || 0,
        budget: itinerary.total_budget_estimate_cny || source.budget_total || 0,
        tips: itinerary.overall_tips || '',
        travelers,
        questions: source.question || '',
        options: source.options || [],
        dayList: toDays(itinerary),
        costs: costRows(itinerary, travelers),
        raw: itinerary,
      }
    }

    /* ---------- 数据 ---------- */



module.exports = { AGENT_SEQUENCE, costRows, money, toDays, travelModeLabel, tripView }
    })

    __define("planning/nav.js", function (module, exports, __require) {
/** 五步导航规则（纯函数，无 React、无请求）。
 *
 *  1 首页/澄清 → 2 规划中 → 3 方案确认 → 4 行程路书 ⇄ 5 分享页。
 *  顶部步骤条默认只做进度指示；只有「本轮已确认」的 4 与 5 之间可以互切。
 *  其余目标一律锁定：用静态元素呈现，既没有 data-act，也不进入键盘焦点顺序。 */

const STEPS = ['home', 'planning', 'proposal', 'book', 'share']

/** 4 与 5 是同一份已确认行程的两种阅读方式，只在这两者之间放行。 */
const PAIRS = { book: ['share'], share: ['book'] }

/**
 * @param {string} step 当前阶段（'home' | 'planning' | 'proposal' | 'book' | 'share'）
 * @param {boolean} confirmed 本轮是否已持有确认后的行程
 * @returns {string[]} 允许点击的目标
 */
function allowedTargets(step, confirmed) {
  if (confirmed !== true) return []
  const list = PAIRS[step]
  return list === undefined ? [] : list.slice()
}

/** 顶部/正文里的导航动作统一在这里校验：不允许的目标直接忽略，不触发任何请求。 */
function canNavigate(step, to, confirmed) {
  if (typeof to !== 'string' || to === '') return false
  if (to === step) return false
  if (STEPS.indexOf(to) < 0) return false
  return allowedTargets(step, confirmed).indexOf(to) >= 0
}

/** 本轮是否处于「已定稿」：只有确认成功后的行程才算，草稿只能停在 3。 */
function isConfirmedTrip(trip) {
  return trip !== null && trip !== undefined && trip.status === 'completed'
}



module.exports = { STEPS, allowedTargets, canNavigate, isConfirmedTrip }
    })

    __define("planning/pages.js", function (module, exports, __require) {
/** 规划流程的页面片段（返回 HTML 字符串，无 React）。 */

const { API_BASE, WEB_BASE } = __require('planning/http.js')
const { money } = __require('planning/model.js')
const { allowedTargets } = __require('planning/nav.js')
const { failureCardHtml } = __require('planning/failure.js')
const { dialogStart } = __require('planning/dialog.js')
const { P, art, ic } = __require('shared/visual.js')
const { escapeHtml } = __require('shared/html.js')

    const FLOW = [
      { id: 'home', label: '首页' },
      { id: 'planning', label: '规划中' },
      { id: 'proposal', label: '方案确认' },
      { id: 'book', label: '行程路书' },
      { id: 'share', label: '分享页' }
    ]

    const PRODUCTS = [
      { name: '成都 · 雪山古镇 5 天 4 晚', place: '成都 + 都江堰', price: '3,480', sold: '已定制 1.2k', scene: 'chengdu' },
      { name: '三亚 · 海棠湾亲子 5 天 4 晚', place: '三亚 + 陵水', price: '4,260', sold: '已定制 986', scene: 'sanya' },
      { name: '大理 · 洱海慢生活 4 天 3 晚', place: '大理 + 沙溪', price: '2,980', sold: '已定制 743', scene: 'dali' },
      { name: '新疆 · 伊犁花海 7 天 6 晚', place: '伊宁 + 那拉提', price: '6,880', sold: '已定制 412', scene: 'yili' }
    ]

    const DESTS = [
      { name: '成都', n: '23 条线路', scene: 'chengdu' }, { name: '三亚', n: '31 条线路', scene: 'sanya' },
      { name: '大理', n: '18 条线路', scene: 'dali' }, { name: '伊犁', n: '12 条线路', scene: 'yili' },
      { name: '青海湖', n: '9 条线路', scene: 'qinghai' }, { name: '丽江', n: '21 条线路', scene: 'lijiang' }
    ]

    /* ---------- 页面片段 ---------- */
    
    function markSvg() {
      return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round">' + P.compass + '</svg>'
    }

    function topbar(user) {
      const who = user && user.username ? user.username : '未登录'
      // 顶栏只展示昵称（没有昵称时用登录名），角色标签留给个人中心。
      const name = (user && (user.nickname || user.username)) || '未登录'
      return '<header class="tc-bar"><div class="tc-frame">' +
        '<div class="tc-brand"><div class="tc-mark">' + ic('compass') + '</div>' +
        '<div class="tc-name">智游</div><span class="tc-sub2">AI 定制旅行</span></div>' +
        '<div class="tc-search">' + ic('search') + '搜目的地、玩法或线路</div>' +
        '<nav class="tc-nav"><button type="button" class="tc-history-link" data-act="history">历史行程</button><a>我的消息</a><a>我的订单</a>' +
        '<button type="button" class="tc-user" data-act="open-me" aria-label="打开个人中心">' +
        '<span class="tc-av">' + escapeHtml(who.slice(0, 1).toUpperCase()) + '</span>' +
        '<span class="tc-uname">' + escapeHtml(name) + '</span></button>' +
        '<button type="button" class="tc-btn line sm" data-act="logout">退出</button></nav>' +
        '</div></header>'
    }

    /** 步骤条：五项始终可见，用当前/完成/等待说明进度。
     *  只有 4 ⇄ 5（且本轮已确认）才是可点按钮，其余用静态元素锁定。 */
    function flowBar(step, options) {
      const at = FLOW.findIndex((s) => s.id === step)
      const confirmed = options !== undefined && options.confirmed === true
      const targets = at < 0 ? [] : allowedTargets(step, confirmed)
      const items = FLOW.map((s, i) => {
        const current = i === at
        const done = at >= 0 && i < at
        const body = '<i>' + (done ? '✓' : String(i + 1)) + '</i>' + s.label
        const sep = i < FLOW.length - 1 ? '<span class="tc-fsep"></span>' : ''
        if (current) {
          return '<span class="tc-fstep on" aria-current="step">' + body + '</span>' + sep
        }
        if (targets.indexOf(s.id) >= 0) {
          return '<button type="button" class="tc-fstep' + (done ? ' done' : '') + ' link" data-act="go" data-to="' + s.id + '">' +
            body + '</button>' + sep
        }
        return '<span class="tc-fstep' + (done ? ' done' : '') + ' locked" aria-disabled="true">' + body + '</span>' + sep
      }).join('')
      return '<div class="tc-flow"><div class="tc-frame">' + items +
        '<span class="tc-hint2">已接入旅游服务 · ' + API_BASE.replace('http://', '') + '</span></div></div>'
    }

    function pageHome() {
      const chips = [
        ['users', '和兄弟去成都 3 天'], ['heart', '带爸妈去三亚 5 天'],
        ['cup', '一个人去大理 4 天'], ['utensils', '和闺蜜去上海逛街 4 天']
      ].map(([g, txt]) => '<button type="button" class="tc-chip" data-act="fill" data-fill="' + txt + '">' + ic(g) + txt + '</button>').join('')

      const select = (field, label, options) => '<div class="tc-cond"><div class="k">' + label + '</div>' +
        '<div class="v"><select class="tc-sel" aria-label="' + label + '" data-field="' + field + '">' +
        '<option value="">请选择</option>' +
        options.map((opt) => '<option value="' + opt[0] + '">' + opt[1] + '</option>').join('') +
        '</select>' + ic('chevdown') + '</div></div>'

      const prods = PRODUCTS.map((p) => '<article class="tc-pcard" data-act="fill" data-fill="想去' + p.name.split(' · ')[0] + '">' +
        '<div class="tc-art">' + art(p.scene, 300, 150) + '</div>' +
        '<div class="bd"><div class="ttl">' + p.name + '</div>' +
        '<div class="mt">' + ic('pin') + p.place + '</div>' +
        '<div class="rw"><div class="tc-price"><span class="c">¥</span><span class="n">' + p.price + '</span><span class="u">起/人</span></div>' +
        '<span class="sold">' + p.sold + '</span></div></div></article>').join('')

      const dests = DESTS.map((d) => '<div class="tc-dcard" data-act="fill" data-fill="想去' + d.name + '">' +
        '<div class="tc-art">' + art(d.scene, 200, 120) + '</div><div class="tc-scrim b"></div>' +
        '<div class="lb">' + d.name + '<small>' + d.n + '</small></div></div>').join('')

      const planner =
        '<span class="tc-eyebrow">' + ic('sparkle') + '小游旅行助手</span>' +
        '<h1 class="t-h1">聊聊你的旅行打算</h1>' +
        '<p class="tc-lead">可以先说你想去哪，也可以一起商量。信息齐备后，由你决定何时开始规划。</p>' +
        '<div class="tc-ask"><input class="tc-ask-in" data-ask placeholder="例如：我想去成都玩三天，两个人，预算八千">' +
        '<div class="tc-ask-tools"><button type="button" class="tc-mini">' + ic('camera') + '</button>' +
        '<button type="button" class="tc-mini">' + ic('moon') + '</button>' +
        '<button type="button" class="tc-go" data-act="start">' + ic('plane') + '</button></div></div>' +
        '<div class="tc-chips">' + chips + '</div>' +
        '<div class="tc-fine"><span>真实库存校验</span><i></i><span>逐日景点 / 酒店 / 餐厅</span><i></i><span>生成后可继续调整</span><i></i><span>路书可分享</span></div>'
      const sections =
        '<div class="tc-sec"><h2 class="t-h2">为你推荐</h2><span class="more">点击可填入目的地 ' + ic('refresh') + '</span></div>' +
        '<div class="tc-prod">' + prods + '</div>' +

        '<div class="tc-sec"><h2 class="t-h2">热门目的地</h2><span class="more">全部 36 个 ' + ic('chevright') + '</span></div>' +
        '<div class="tc-dests">' + dests + '</div>' +
        '<div style="height:26px"></div>'
      return { planner, sections }
    }

    /* ---------- 需求澄清：多轮对话，齐了才放行 ---------- */
    function pageClarify(state) {
      const st = state || {}
      const chat = st.chat || []
      const snapshot = st.dialog || {}
      const request = snapshot.travel_request || {}
      const missing = snapshot.missing_fields || []
      const bubbles = chat.map((msg) => (msg.role === 'user'
        ? '<div class="tc-msg me"><div class="av2">游</div><div class="bub">' + escapeHtml(msg.text) + '</div></div>'
        : (msg.newTrip ? '<p class="tc-meta">新一趟旅行</p>' : '') +
          '<div class="tc-msg ai"><div class="av2">' + ic('sparkle') + '</div><div class="bub">' + escapeHtml(msg.text).replace(/\n/g, '<br>') + '</div></div>')).join('')

      const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(request.travel_time || '')

      const known = [
        ['目的地', request.destination],
        ['天数', request.days ? request.days + ' 天' : ''],
        ['人数', request.traveler_count ? request.traveler_count + ' 人' : ''],
        ['整趟预算', request.budget_kind === 'unlimited' ? '不限' : request.budget_kind === 'amount' ? '¥' + money(request.budget_total) : ''],
        ['出发地', request.departure_city],
        ['出发日期', date ? date[1] + '年' + Number(date[2]) + '月' + Number(date[3]) + '日' : ''],
        ['偏好', request.preferences?.join('、')],
        ['要求', request.special_requirements?.join('、')],
      ].filter((item) => item[1] !== undefined && item[1] !== null && item[1] !== '')
        .map((item) => '<span class="tc-tg">' + item[0] + ' ' + escapeHtml(String(item[1])) + '</span>').join('')

      const missingChips = missing.map((field) => '<span class="tc-tag y">待补：' + escapeHtml(fieldLabel(field)) + '</span>').join('')
      const pendingChips = (snapshot.pending || []).map((item) =>
        '<span class="tc-tag y">待确认：' + escapeHtml(fieldLabel(item.field)) + '</span>').join('')

      const ready = dialogStart(snapshot, false) !== null
      const draftConflict = st.draftConflict
      const previousDraft = draftConflict?.draft
      const disabled = st.busy ? ' disabled' : ''
      const startActions = previousDraft
        ? '<div role="group" aria-label="处理待确认草稿">' +
          '<p role="status">' + (draftConflict.code === 'draft_changed' ? '待确认草稿已变化，请重新选择。' : '') +
          '已有待确认草稿《' + escapeHtml(previousDraft.title || '未命名') + '》。新草稿生成成功后，原草稿才会归档。</p>' +
          '<div class="tc-ready-actions">' +
          '<button type="button" class="tc-btn line" data-act="continue-conflicting-draft"' + disabled + '>继续原草稿</button>' +
          '<button type="button" class="tc-btn primary" data-act="replace-conflicting-draft"' + disabled + '>同意替换并开始</button>' +
          '<button type="button" class="tc-btn line" data-act="dismiss-draft-conflict"' + disabled + '>暂不开始</button>' +
          '</div></div>'
        : '<button type="button" class="tc-btn primary" data-act="plan-from-dialog"' + disabled + '>' +
          (st.busy ? '规划中…' : ic('plane') + '开始规划') + '</button>'
      const failed = st.failure !== null && st.failure !== undefined
      const err = !failed && st.error
        ? '<div class="tc-err">' + ic('alert') + '<div>' + escapeHtml(st.error) + '</div></div>'
        : ''
      // 连续没听懂时，服务端给几句能被解析的说法，点一下就等于发一条消息。
      const candidates = !failed && Array.isArray(snapshot.candidates)
        ? snapshot.candidates.filter((text) => typeof text === 'string' && text.trim() !== '')
        : []
      const cands = candidates.length
        ? '<div class="tc-cands">' + candidates.map((text) =>
            '<button type="button" class="tc-btn line" data-act="say" data-text="' + escapeHtml(text) + '">' +
            escapeHtml(text) + '</button>').join('') + '</div>'
        : ''

      return '<div class="tc-frame">' +
        '<div class="tc-crumb"><span>智能规划</span><i></i><span>需求确认</span><i></i>' +
        '<span class="k">' + (failed ? '这次没问成' : (ready ? '可以开始规划' : '还在确认需求')) + '</span></div>' +
        '<div class="tc-plan"><div>' +
        '<div class="tc-chat">' +
        // 消息区固定高度、内部滚动；输入框留在卡片底部不随消息滚动。
        '<div class="tc-chat-scroll" data-chat-scroll>' + bubbles + err + cands +
        (failed ? failureCardHtml(st.failure) : '') +
        (st.retry ? '<button type="button" class="tc-btn line" data-act="clarify-retry">重试刚才的消息</button>' : '') +
        (!failed && ready
          ? '<div class="tc-ready"><div class="tc-ready-t">' + ic('check') + '需求已齐，可以开始规划</div>' +
            '<p>' + escapeHtml(snapshot.planning_summary) + '</p>' +
            startActions + '</div>'
          : '') +
        '</div>' +
        (failed ? '' :
          '<div class="tc-dock"><div class="bx"><input data-clarify maxlength="4000" aria-label="和小游聊天" placeholder="' +
          (ready ? '还想补充什么？' : '补充一句，例如「玩三天，两个人，预算八千」') + '"' + (st.busy ? ' disabled' : '') +
          '><button type="button" class="tc-btn primary" data-act="clarify-send"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '回复中…' : '发送') + '</button></div></div>') +
        '</div></div>' +
        '<aside class="tc-aside">' +
        '<div class="tc-vcard"><div class="hd">' + ic('message') + '<span class="t">已识别的需求</span>' +
        '<span class="tc-tag">第 ' + (snapshot.turn || 1) + ' 轮</span></div>' +
        (known === '' ? '<div class="tc-meta" style="margin:8px 0">还没有识别到内容，多说一句。</div>'
          : '<div class="tc-inc" style="margin:8px 0 4px">' + known + '</div>') +
        (missingChips + pendingChips === '' ? '' : '<div class="tc-inc" style="margin-top:6px">' + missingChips + pendingChips + '</div>') +
        '</div>' +
        '</aside></div>' +
        '<div style="height:26px"></div></div>'
    }

    function fieldLabel(field) {
      const map = {
        destination: '目的地', days: '天数', budget_total: '预算',
        departure_city: '出发地', traveler_count: '出行人数', travel_time: '出发日期', intent: '调整还是重开',
        city_role: '城市是出发地还是目的地',
      }
      return map[field] || field
    }

    /* ---------- 方案确认：单方案 + 调整意见 ---------- */
    function pageProposal(view, feedback, failure) {
      const v = view || {}
      const dayLines = (v.dayList || []).map((d) => '<li>' + ic('check') +
        '<b style="margin-right:6px">D' + d.n + '</b>' + (d.nodes[0] ? d.nodes[0].title : '') +
        (d.nodes.length > 1 ? ' 等 ' + d.nodes.length + ' 项安排' : '') + '</li>').join('')
      const warn = v.tips
        ? '<div class="tc-warn">' + ic('alert') + '<div>' + v.tips + '</div></div>'
        : ''

      return '<div class="tc-frame">' +
        '<div class="tc-phd"><button type="button" class="tc-btn line sm" data-act="replan">' + ic('arrowleft') + '重新规划</button>' +
        '<h1 class="t-h1" style="font-size:26px">行程已生成，待你确认</h1>' +
        '<span class="sb">' + (v.question || '可以确认，也可以提调整意见') + '</span>' +
        '<div class="sort"><span class="tc-tag g">' + ic('shield') + 'v' + (v.version || 1) + ' · ' + (v.status === 'draft' ? '草稿' : '已确认') + '</span></div></div>' +

        '<div class="tc-plans" style="grid-template-columns:minmax(0,400px) minmax(0,1fr)">' +
        '<article class="tc-plan-card on" style="cursor:default">' +
        '<div class="tc-art">' + art(sceneFor(v.destination), 380, 170) + '</div>' +
        '<div class="badge">' + ic('sparkle') + 'AI 方案</div>' +
        '<div class="bd"><div class="nm">' + v.title + '</div>' +
        '<div class="ds">' + v.days + ' 天 · ' + v.destination + ' · ' + v.travelers + ' 人</div>' +
        '<ul>' + dayLines + '</ul>' +
        '<div class="tc-inc">' +
        '<span class="tc-tg">' + ic('pin') + (v.dayList || []).length + ' 天行程</span>' +
        '<span class="tc-tg">' + ic('hotel') + '酒店已选</span>' +
        '<span class="tc-tg">' + ic('utensils') + '餐厅已排</span>' +
        '</div>' +
        '<div class="tc-pv"><div class="tc-price"><span class="c">¥</span><span class="n">' + money(v.budget) + '</span><span class="u">预估总价</span></div>' +
        '<div class="tot">' + v.travelers + ' 人合计<b>¥' + money(v.budget) + '</b></div></div>' +
        '<div class="tc-vr">' + ic('check') + '由 AI 依据真实 POI 与库存估算</div>' +
        '<button type="button" class="tc-btn line sm tc-plan-open" data-act="preview-plan">' +
        ic('expand') + '查看完整行程</button>' +
        '</div></article>' +

        '<div class="tc-card tc-adjust-card">' +
        '<div class="t-h3" style="margin-bottom:6px">不满意？提出来让它改</div>' +
        '<p class="tc-lead" style="font-size:12.5px">例如「第 2 天少安排一个景点」「换成离地铁近的酒店」。整条重排请点「重新规划」。</p>' +
        '<textarea class="tc-textarea" data-feedback rows="4" placeholder="输入调整意见…">' + escapeHtml(feedback || '') + '</textarea>' +
        '<div class="tc-btnrow">' +
        '<button type="button" class="tc-btn primary" data-act="approve">确认行程</button>' +
        '<button type="button" class="tc-btn line" data-act="adjust">提交调整</button>' +
        '</div>' +
        warn +
        (failure === null || failure === undefined ? '' : '<div class="tc-fail-wrap">' + failureCardHtml(failure) + '</div>') +
        '</div>' +
        '</div>' +
        '<div style="height:26px"></div></div>'
    }

    function sceneFor(destination) {
      const map = { 成都: 'chengdu', 三亚: 'sanya', 大理: 'dali', 丽江: 'lijiang', 伊犁: 'yili', 青海湖: 'qinghai', 北京: 'hero', 上海: 'shanghai', 西安: 'chengdu2' }
      return map[destination] || 'hero'
    }

    /* ---------- 行程路书：来自真实 itinerary ---------- */
    function pageBook(view, activeDay, options) {
      const preview = options !== undefined && options.preview === true
      const v = view || {}
      const days = v.dayList || []
      const current = days.find((d) => d.n === activeDay) || days[0] || { n: 0, nodes: [], tag: '', date: '' }

      const tabs = days.map((d) => '<button type="button" class="tc-daytab' + (d.n === current.n ? ' on' : '') +
        '" data-act="day" data-day="' + d.n + '"><span class="d">D' + d.n + '</span>' + d.label + '</button>').join('')

      const rows = current.nodes.map((node) => '<div class="tc-tlrow"><span class="tm3">' + node.tag + '</span><span class="nd"></span>' +
        '<div class="ct">' + (node.scene ? '<div class="tc-art">' + art(node.scene, 160, 116) + '</div>' : '') +
        '<div class="tx"><div class="tt3">' + node.title + '</div><div class="sb">' + (node.sub || '') + '</div></div>' +
        (node.right ? '<div class="rt">' + node.right + '</div>' : '') + '</div></div>').join('')

      const costs = (v.costs || []).map((row) => '<div class="tc-cost"><span class="n">' + row.name + '</span>' +
        '<span class="sub">' + row.sub + '</span><span class="v">' + row.value + '</span></div>').join('')

      const stats = [
        ['calendar', '行程天数', v.days + ' 天'],
        ['users', '出行人数', v.travelers + ' 人'],
        ['wallet', '预估总价', '¥' + money(v.budget)],
        ['route', v.status === 'completed' ? '已确认版本' : '当前版本', 'v' + (v.version || 1)],
        ['file', '行程编号', (v.id || '').slice(0, 8)]
      ].map(([g, k, val]) => '<div class="tc-stat"><div class="ti2">' + ic(g) + '</div>' +
        '<div><div class="k">' + k + '</div><div class="v">' + val + '</div></div></div>').join('')

      const hotel = (v.raw && v.raw.day_plans && v.raw.day_plans[0] && v.raw.day_plans[0].hotel) || null

      return '<div class="tc-rb-hero"><div class="tc-art">' + art(sceneFor(v.destination), 1200, 260) + '</div><div class="tc-veil"></div>' +
        '<div class="tc-frame"><div class="tc-rtitle">' +
        '<span class="k">' + ic('file') + '行程路书 · ' + (v.id || '').slice(0, 8) + '</span>' +
        '<h1>' + v.title + '</h1>' +
        '<div class="tc-facts"><span>' + v.destination + '</span><i></i><span>' + v.days + ' 天</span><i></i>' +
        '<span>' + v.travelers + ' 人</span><i></i><span>预估 ¥' + money(v.budget) + '</span></div>' +
        '</div><div class="tc-acts">' +
        (preview
          ? '<span class="tc-tag y">只读预览 · 不影响草稿</span>' +
            '<button type="button" class="tc-btn primary" data-act="close-preview">' + ic('arrowleft') + '返回确认</button>'
          : '<button type="button" class="tc-btn ghost" data-act="replan">' + ic('route') + '重新规划</button>' +
            '<button type="button" class="tc-btn ghost" data-act="go" data-to="share">' + ic('share') + '分享</button>' +
            '<button type="button" class="tc-btn ghost" data-act="open-web">' + ic('expand') + '网页版</button>') +
        '</div></div></div>' +

        '<div class="tc-frame tc-statbar"><div class="in3">' + stats + '</div></div>' +

        '<div class="tc-frame"><div class="tc-rb-body"><div>' +
        '<div class="tc-daytabs">' + tabs + '</div>' +
        '<section class="tc-day"><div class="hd"><span class="dn">第 ' + current.n + ' 天</span>' +
        (current.date ? '<span class="dd">' + current.date + '</span>' : '') +
        '<span class="tc-tag">' + current.tag + '</span></div>' +
        (rows || '<div class="tc-meta">这一天没有安排</div>') +
        (current.notes ? '<div class="tc-hint" style="margin-top:12px">' + ic('alert') + '<div>' + current.notes + '</div></div>' : '') +
        '</section>' +
        '</div>' +

        '<aside class="tc-side">' +
        '<div class="tc-scard"><div class="hd">' + ic('wallet') + '<span class="t">费用明细</span><span class="more">' + v.travelers + ' 人</span></div>' +
        costs +
        '<div class="tc-costtot"><span class="l">预估合计</span><span class="v">¥' + money(v.budget) + '</span></div>' +
        '<div class="tc-meta" style="margin-top:8px">金额为后端估算，未含税费；显示「待询」表示当前没有可订库存。</div></div>' +
        '<div class="tc-scard"><div class="hd">' + ic('hotel') + '<span class="t">住宿</span><span class="more">第 1 晚</span></div>' +
        (hotel
          ? '<div class="tc-guide"><div class="gv">店</div><div><div class="nm">' + hotel.name + ' ' + ic('star') + '</div>' +
            '<div class="sb">' + (hotel.area || '') + ' · 评分 ' + (hotel.rating || '-') + '</div></div></div>' +
            '<div class="tc-car2">' + ic('bed') + '<span>' + ((hotel.amenities || []).slice(0, 3).join(' / ') || '设施待询') + '</span>' +
            '<span class="lp">' + (hotel.price_per_night_cny ? '¥' + money(hotel.price_per_night_cny) : '待询') + '</span></div>'
          : '<div class="tc-meta">暂无酒店信息</div>') +
        '</div>' +
        '<div class="tc-scard"><div class="hd">' + ic('bell') + '<span class="t">出行提示</span></div>' +
        '<div class="tc-tips">' + (v.tips || '暂无提示').split('。').filter((line) => line.trim() !== '')
          .slice(0, 6).map((line) => '<div class="it">' + ic('alert') + '<div>' + line.trim() + '。</div></div>').join('') +
        '</div></div></aside></div><div style="height:26px"></div></div>'
    }

    /** 方案确认里的完整行程预览：复用路书内容，只读，不进入第 4 步。 */
    function pagePlanPreview(view, activeDay) {
      return '<div class="tc-pv-mask" data-act="close-preview-mask"></div>' +
        '<div class="tc-pv-sheet" role="dialog" aria-modal="true" aria-label="完整行程预览">' +
        pageBook(view, activeDay, { preview: true }) +
        '</div>'
    }

    /* ---------- 分享页 ---------- */
    function pageShare(view) {
      const v = view || {}
      const days = v.dayList || []
      const stats = [
        ['calendar', '行程天数', v.days + ' 天'], ['users', '出行人数', v.travelers + ' 人'],
        ['wallet', '预估总价', '¥' + money(v.budget)], ['pin', '目的地', v.destination]
      ].map(([g, k, val]) => '<div class="tc-sh-stat"><div class="ti3">' + ic(g) + '</div>' +
        '<div><div class="k">' + k + '</div><div class="v">' + val + '</div></div></div>').join('')

      const dayRows = days.map((d) => '<div class="d"><span class="k">D' + d.n + '</span>' +
        '<span class="v">' + d.nodes.slice(0, 3).map((n) => n.title).join(' · ') + '</span></div>').join('')

      const hls = days.slice(0, 3).map((d, i) => '<div class="it"><div class="n">' + (i + 1) + '</div><div>D' + d.n + '：' +
        (d.nodes.slice(0, 2).map((n) => n.title).join('、') || '自由活动') + '</div></div>').join('')

      return '<div class="tc-frame">' +
        '<div class="tc-sh-head"><div class="tc-brand"><div class="tc-mark" style="width:28px;height:28px;border-radius:9px;font-size:16px">' +
        ic('compass') + '</div><div class="tc-name" style="font-size:15px">智游</div></div>' +
        '<span>· 这是一份分享出来的行程路书</span>' +
        '<div class="rt"><span class="tc-tag y">' + ic('share') + '公开可见</span>' +
        '<button type="button" class="tc-btn line sm" data-act="open-web">' + ic('link') + '打开网页版</button></div></div>' +
        '<div class="tc-sh-col"><article class="tc-sh-card">' +
        '<div class="tc-art">' + art(sceneFor(v.destination), 720, 240) + '</div><div class="bd">' +
        '<div class="tc-auth"><div class="gv">智</div><span>智游 AI 规划</span><span style="margin-left:auto">编号 ' + (v.id || '').slice(0, 8) + '</span></div>' +
        '<h1>' + v.title + '</h1>' +
        '<div class="tc-sh-meta"><span>' + ic('calendar') + ' ' + v.days + ' 天</span><span>·</span><span>' + v.destination + '</span>' +
        '<span>·</span><span>' + v.travelers + ' 人</span><span>·</span><span>' + (v.status === 'completed' ? '已确认' : '草稿') + '</span></div>' +
        '<div class="tc-sh-stats">' + stats + '</div>' +
        '<div class="tc-hl">' + hls + '</div>' +
        '<div class="tc-hair"></div><div class="t-h3" style="margin-bottom:2px">每日安排</div>' +
        '<div class="tc-sh-day">' + dayRows + '</div>' +
        '<div class="tc-sh-price"><div><div class="tc-price"><span class="c">¥</span><span class="n">' + money(v.budget) + '</span><span class="u">预估总价</span></div>' +
        '<div class="l">' + v.travelers + ' 人 · ' + v.days + ' 天 · 含住宿餐饮门票估算</div></div>' +
        '<button type="button" class="tc-btn primary lg" data-act="replan">' + ic('sparkle') + '我也要定制同款</button></div>' +
        '</div></article>' +
        '<div class="tc-sh-foot"><div class="qr">' + ic('qr') + '</div>' +
        '<div>在旅游服务网页版打开<br><span style="color:var(--ink4)">' + WEB_BASE + '/trip/' + (v.id || '') + '</span></div>' +
        '<div class="cp"><button type="button" class="tc-btn sm" data-act="open-web">' + ic('link') + '打开</button>' +
        '<button type="button" class="tc-btn sm" data-act="copy-link">' + ic('qr') + '复制链接</button></div></div>' +
        '</div></div>'
    }

    /* ==PURE-END== */


    /* ==================================================================
     * React 侧：面板、侧栏图标、底部开关。
     * ================================================================== */




module.exports = { flowBar, pageBook, pageClarify, pageHome, pagePlanPreview, pageProposal, pageShare, topbar }
    })

    __define("planning/panel.js", function (module, exports, __require) {
/** 智能规划面板组件。React 由宿主注入，本模块不自带。 */

const { API_BASE, WEB_BASE, apiCall, apiClarify, apiDecide, apiGetTrip, apiLogin, apiPlan, apiRegister } = __require('planning/http.js')
const { createAccessPage, registrationError } = __require('planning/access.js')
const { tripView } = __require('planning/model.js')
const { flowBar, pageBook, pageClarify, pageHome, pagePlanPreview, pageProposal, pageShare, topbar } = __require('planning/pages.js')
const { fakeProgress, haltSteps, initialPlanning, planningReduce } = __require('planning/steps.js')
const { isPlanningBusy, readRecentTrip, rememberPanel, saveRecentTrip, setPlanningBusy, takeTripOpen } = __require('shared/handoff.js')
const { beginSession, currentSession, endSession, isCurrent, onSessionChange, patchUser, verifySession } = __require('shared/api.js')
const { FAIL_INTERRUPTED, buildFailure, classifyFailure } = __require('planning/failure.js')
const { createPlanningView } = __require('planning/view.js')
const { createHomeRecommendations } = __require('planning/recommendations.js')
const { canNavigate, isConfirmedTrip } = __require('planning/nav.js')
const { acceptDialogReply, dialogStart, draftReplacementConflict, renderFormMessage } = __require('planning/dialog.js')
const { CSS, art, ic } = __require('shared/visual.js')

function createPlanningPanel(deps) {
  const React = deps.React
  const h = React.createElement
  const { useEffect, useRef, useState } = React
  const PlanningView = createPlanningView(deps)
  const HomeRecommendations = createHomeRecommendations(React)
  const AccessPage = createAccessPage(React)
  // ic() 返回的是 SVG 标记字符串：必须以 HTML 注入，不能当文本子节点，否则会把整段标签显示出来。
  const iconNode = (name) => h('span', {
    className: 'tc-ic',
    'aria-hidden': 'true',
    dangerouslySetInnerHTML: { __html: ic(name) },
  })

    function TravelClientPage(props) {
      const [session, setSession] = useState(currentSession)
      const token = session.token
      const [user, setUser] = useState(null)
      const [authError, setAuthError] = useState('')
      const [step, setStep] = useState('home')
      const [trip, setTrip] = useState(null)
      const [tripMeta, setTripMeta] = useState(null)
      // 步骤与进度同一份状态：是否消费一条事件只判断一次，进度不会被历史最高值锁住。
      const [plan, setPlan] = useState(initialPlanning)
      const [planEnd, setPlanEnd] = useState('')
      const [planCtx, setPlanCtx] = useState(null)
      // 方案确认页的「查看完整行程」：只读预览，不改变阶段、不动草稿。
      const [preview, setPreview] = useState(false)
      // 只有「请求失败」进这里；表单校验仍走 error，两者不共用一张卡。
      const [failure, setFailure] = useState(null)
      // 假进度：从进入等待页开始计时，0→80% 用一分钟，之后停住，直到本页因终态离开。
      const [elapsed, setElapsed] = useState(0)
      const [previewDay, setPreviewDay] = useState(1)
      const [error, setError] = useState('')
      const [notice, setNotice] = useState('')
      const [busy, setBusy] = useState(false)
      const [day, setDay] = useState(1)
      const [loginError, setLoginError] = useState('')
      const [register, setRegister] = useState(false)
      const [loginUsername, setLoginUsername] = useState('')
      const [registrationNotice, setRegistrationNotice] = useState('')
      const [restorable, setRestorable] = useState(null)
      const [pendingFeedback, setPendingFeedback] = useState('')
      const [chat, setChat] = useState([])
      const [dialog, setDialog] = useState(null)
      const [dialogThreadId, setDialogThreadId] = useState('')
      const [retryText, setRetryText] = useState('')
      const [draftConflict, setDraftConflict] = useState(null)

      const rootRef = useRef(null)
      // 每次「重新规划 / 新一轮发起」加一；旧请求回来时序号已变，直接丢弃，不能改写新轮状态。
      const runRef = useRef(0)
      // 同步闸门：连点时第二次直接返回，不等 React 状态刷新。
      const inFlightRef = useRef(false)
      const abortRef = useRef(null)
      const userInput = useRef(null)
      const passInput = useRef(null)
      const alive = useRef(false)
      const bootRef = useRef(null)
      const authRef = useRef(null)
      const busyTask = useRef(null)
      const active = () => alive.current && isCurrent(session)

      const query = (selector) => {
        const root = rootRef.current
        return root === null ? null : root.querySelector(selector)
      }

      const expire = (snapshot, error) => {
        if (error?.status !== 401 || !endSession(snapshot)) return false
        setLoginError('登录已过期，请重新登录')
        return true
      }

      const releaseBusy = () => {
        if (busyTask.current === null) return
        const { snapshot, task } = busyTask.current
        setPlanningBusy(snapshot, task, false)
        busyTask.current = null
      }

      const markBusy = () => {
        const task = crypto.randomUUID()
        busyTask.current = { snapshot: session, task }
        setPlanningBusy(session, task, true)
      }

      const abortWork = () => {
        bootRef.current?.abort()
        authRef.current?.abort()
        abortRef.current?.abort()
        bootRef.current = null
        authRef.current = null
        abortRef.current = null
        runRef.current += 1
        inFlightRef.current = false
        releaseBusy()
      }

      const boot = async (snapshot, restore) => {
        if (!snapshot.token || bootRef.current) return
        const controller = new AbortController()
        bootRef.current = controller
        const { signal } = controller
        const valid = () => alive.current && !signal.aborted && isCurrent(snapshot)
        const bootRun = runRef.current
        setAuthError('')
        try {
          const account = await verifySession(snapshot, signal)
          if (!account || !valid()) return
          setUser({ ...account, nickname: currentSession().user?.nickname || '' })
          try {
            const profile = await apiCall('GET', '/api/v1/members/profile', { token: snapshot.token, signal })
            if (!valid()) return
            const nickname = profile?.nickname || ''
            patchUser(snapshot, nickname)
            setUser({ ...account, nickname })
          } catch (error) {
            if (!valid() || expire(snapshot, error)) return
          }
          if (!restore || !valid() || bootRun !== runRef.current) return
          const sharedId = takeTripOpen(snapshot)
          const recent = sharedId === null ? readRecentTrip(snapshot) : null
          const id = sharedId ?? recent?.id
          if (!id) return
          try {
            const tripData = await apiGetTrip(snapshot.token, id, signal)
            if (!valid() || bootRun !== runRef.current) return
            const view = tripView(tripData)
            setTripMeta({
              id: view.id, threadId: view.threadId || recent?.threadId || '',
              version: view.version, status: view.status,
            })
            if (sharedId === null) {
              if (view.status !== 'archived') setRestorable(view)
              else saveRecentTrip(snapshot, null)
              return
            }
            setTrip(view)
            setDay(1)
            setStep(view.status === 'draft' ? 'proposal' : 'book')
            setNotice(view.status === 'draft' ? '已打开待确认草稿，可以继续调整或确认'
              : view.status === 'archived' ? '这份草稿已归档，只能查看' : '已打开已确认行程')
          } catch (error) {
            if (!valid() || bootRun !== runRef.current || expire(snapshot, error)) return
            if (sharedId !== null) {
              setError(error.status === 404 ? '这份行程已经不可访问，回到个人中心会刷新列表' : '暂时打不开这份行程，请回到个人中心重试')
            } else if (error.status === 404) saveRecentTrip(snapshot, null)
          }
        } catch (error) {
          if (valid() && !expire(snapshot, error)) setAuthError('暂时无法验证登录身份')
        } finally {
          if (bootRef.current === controller) bootRef.current = null
        }
      }

      useEffect(() => {
        alive.current = true
        rememberPanel('travel-plan')
        const activate = (snapshot) => {
          abortWork()
          setSession(snapshot)
          setUser(null)
          setBusy(false)
          setLoginError('')
          setRegister(false)
          setLoginUsername('')
          setRegistrationNotice('')
          setAuthError('')
          setStep('home')
          setChat([])
          setDialog(null)
          setDialogThreadId('')
          setRetryText('')
          setDraftConflict(null)
          setPendingFeedback('')
          setTrip(null)
          setTripMeta(null)
          setDay(1)
          setPlan(initialPlanning())
          setPlanEnd('')
          setPlanCtx(null)
          setPreview(false)
          setPreviewDay(1)
          setFailure(null)
          setError('')
          setNotice('')
          setRestorable(null)
          setElapsed(0)
          boot(snapshot, true)
        }
        const off = onSessionChange(activate, (snapshot) => boot(snapshot, false))
        activate(currentSession())
        return () => {
          alive.current = false
          off()
          abortWork()
        }
      }, [])

      const doLogin = async () => {
        if (!active() || session.token || register || authRef.current) return
        const username = userInput.current?.value.trim() || ''
        const password = passInput.current?.value || ''
        if (!username || !password) { setLoginError('请填写用户名和密码'); return }
        const controller = new AbortController()
        authRef.current = controller
        setBusy(true)
        setLoginError('')
        setRegistrationNotice('')
        try {
          const result = await apiLogin(username, password, controller.signal)
          if (active() && !controller.signal.aborted) beginSession(result.access_token, result, session)
        } catch (error) {
          if (active() && !controller.signal.aborted) setLoginError(error.message || '登录失败')
        } finally {
          if (authRef.current === controller) {
            authRef.current = null
            if (active()) setBusy(false)
          }
        }
      }

      const switchAccess = () => {
        if (!active() || session.token || authRef.current) return
        if (!register) setLoginUsername(userInput.current?.value.trim() || '')
        setLoginError('')
        setRegistrationNotice('')
        setRegister(!register)
      }

      const doRegister = async (event) => {
        event.preventDefault()
        if (!active() || session.token || !register || authRef.current) return
        const form = event.currentTarget.elements
        const username = form.namedItem('username').value.trim()
        const emailInput = form.namedItem('email')
        const email = emailInput.value.trim()
        const password = form.namedItem('password').value
        const confirmation = form.namedItem('confirmation').value
        const invalid = registrationError({ username, email, emailInvalid: emailInput.validity.typeMismatch, password, confirmation })
        if (invalid) { setLoginError(invalid); return }
        const controller = new AbortController()
        authRef.current = controller
        setBusy(true)
        setLoginError('')
        try {
          await apiRegister(username, email, password, controller.signal)
          if (!active() || controller.signal.aborted) return
          setLoginUsername(username)
          setRegistrationNotice('注册成功，请登录')
          setRegister(false)
        } catch (error) {
          if (!active() || controller.signal.aborted) return
          const message = error.status === 409 ? error.message
            : error.status === 422 ? '请检查邮箱格式和表单内容'
            : error.status === 400 ? '请检查用户名和密码长度'
            : '暂时未收到注册结果。如果账号已创建，可返回登录尝试。'
          setLoginError(message)
        } finally {
          if (authRef.current === controller) {
            authRef.current = null
            if (active()) setBusy(false)
          }
        }
      }

      const logout = () => { if (active()) endSession(session) }

      const applyEvent = (event, data) => {
        if (data === null || data === undefined) return
        setPlan((prev) => planningReduce(prev, event, data))
      }

      useEffect(() => {
        if (!(step === 'planning' && busy)) return undefined
        const started = Date.now()
        setElapsed(0)
        const timer = setInterval(() => { setElapsed(Date.now() - started) }, 250)
        return () => { clearInterval(timer) }
      }, [step, busy])

      // 对话区固定高度、内部滚动：每次有新消息或状态变化都滚到最新一条。
      useEffect(() => {
        const box = query('[data-chat-scroll]')
        if (box !== null) box.scrollTop = box.scrollHeight
      }, [chat, dialog, failure, retryText, step])

      const readForm = () => {
        const value = (field) => {
          const el = query('[data-field="' + field + '"]')
          return el === null ? '' : el.value
        }
        const ask = query('[data-ask]')
        return {
          text: ask === null ? '' : ask.value.trim(),
          destination: value('destination'),
          departure_city: value('departure_city'),
          travel_time: value('travel_time'),
          days: value('days'),
          adults: value('adults'),
          budget_total: value('budget_total'),
        }
      }

      /* 两个入口互不干扰：
         mode='text' → 只用输入框里那句话（下方下拉一律忽略）
         mode='form' → 只用下方五个下拉拼出来的一句话（输入框内容一律忽略） */
      const startDialog = async (mode) => {
        if (!active() || busy || inFlightRef.current) return
        const form = readForm()
        let text = ''
        if (mode === 'form') {
          text = renderFormMessage(form)
          if (text === '') { setError('请先选择至少一项旅行条件'); return }
        } else {
          text = form.text
          if (text === '') {
            setError('先在输入框里说一句，或在下方选择旅行条件')
            const ask = query('[data-ask]')
            if (ask !== null) ask.focus()
            return
          }
        }
        const threadId = 'dsh-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
        setDialogThreadId(threadId)
        setChat([])
        setDialog(null)
        setRetryText('')
        setError('')
        setNotice('')
        setRestorable(null)
        setStep('clarify')
        await sendClarify(text, threadId, [], null)
      }

      const sendClarify = async (text, threadId, base = chat, current = dialog, retry = false) => {
        if (!active() || inFlightRef.current) return
        inFlightRef.current = true
        runRef.current += 1
        const run = runRef.current
        const stale = () => !active() || run !== runRef.current
        const next = retry ? base : [...base, { role: 'user', text }]
        setChat(next)
        setBusy(true)
        setError('')
        setDraftConflict(null)
        setFailure(null)
        setRetryText('')
        const controller = new AbortController()
        abortRef.current = controller
        try {
          const result = await apiClarify({
            query: text,
            thread_id: threadId,
            turn: (current?.turn || 0) + 1,
          }, token, controller.signal)
          if (stale()) return
          const snapshot = acceptDialogReply(current, result, threadId)
          const unsettled = result.clarify ? result.clarify.settled === false : false
          setChat([...next, { role: 'ai', text: snapshot.message,
            newTrip: snapshot.turn > 1 && snapshot.segment_start_turn === snapshot.turn }])
          setDialog(snapshot)
          // 没听清时服务端不推进轮次，可以原样重发这一句。
          setRetryText(unsettled ? text : '')
        } catch (error) {
          if (stale() || expire(session, error)) return
          if (error && error.name === 'AbortError') { setError('已取消这次请求'); return }
          // 只有真正的连接失败才换失败页；业务错误留在对话里说明，并允许重发。
          const failure = classifyFailure(error, 'clarify')
          setFailure(failure)
          setError(failure ? '' : (error?.message || '这条消息暂时没发出去，可以再试一次'))
          setRetryText(text)
        } finally {
          if (!stale()) {
            inFlightRef.current = false
            abortRef.current = null
            setBusy(false)
          }
        }
      }

      /* 需求齐了 → 真跑规划（travel_request 用澄清结果，不再用首页下拉的默认值） */
      const planFromDialog = async (replaceDraft = null) => {
        const source = dialogStart(dialog, busy || inFlightRef.current)
        if (source) await runPlan(dialog, source, replaceDraft)
      }

      const runPlan = async (snapshot, source, replaceDraft) => {
        if (!active() || inFlightRef.current) return
        inFlightRef.current = true
        runRef.current += 1
        const run = runRef.current
        const stale = () => !active() || run !== runRef.current
        const tid = 'dsh-plan-' + Date.now().toString(36) + Math.random().toString(36).slice(2)
        const request = snapshot.travel_request
        setStep('planning')
        setPlan(initialPlanning())
        setPlanEnd('')
        setError('')
        setNotice('')
        setRestorable(null)
        setDraftConflict(null)
        setBusy(true)
        markBusy()
        setFailure(null)
        setPlanCtx({
          destination: request.destination, days: request.days, travelers: request.traveler_count,
          question: snapshot.planning_summary,
        })
        const controller = new AbortController()
        abortRef.current = controller
        try {
          const payload = { thread_id: tid, dialog_ref: source }
          if (replaceDraft) {
            payload.replace_draft_id = replaceDraft.id
            payload.replace_draft_version = replaceDraft.version
          }
          const terminal = await apiPlan(
            payload,
            token,
            (event, data) => { if (!stale()) applyEvent(event, data) },
            controller.signal,
          )
          if (stale()) return
          if (terminal === null) {
            setPlan((prev) => Object.assign({}, prev, { steps: haltSteps(prev.steps) }))
            setPlanEnd('error')
            setError('')
            setFailure(buildFailure(FAIL_INTERRUPTED))
            return
          }
          if (terminal.event === 'error') {
            setPlan((prev) => Object.assign({}, prev, { steps: haltSteps(prev.steps) }))
            setPlanEnd('error')
            setError('')
            setFailure(classifyFailure(null, 'plan'))
            return
          }
          const result = terminal.data || {}
          const meta = {
            id: result.trip_id,
            threadId: result.thread_id || tid,
            version: result.version,
            status: result.status,
          }
          const view = tripView(Object.assign({}, result, { thread_id: meta.threadId }))
          setTrip(view)
          setTripMeta(meta)
          saveRecentTrip(session, meta)
          setDay(1)
          setStep(terminal.event === 'done' ? 'book' : 'proposal')
        } catch (error) {
          if (stale() || expire(session, error)) return
          if (error?.status === 409) {
            const conflict = draftReplacementConflict(error)
            if (conflict?.draft) setDraftConflict(conflict)
            else {
              if (!conflict) setDialog({ ...snapshot, action: 'ask', planning_summary: null })
              setError(error.message)
            }
            setStep('clarify')
            return
          }
          setPlan((prev) => Object.assign({}, prev, { steps: haltSteps(prev.steps) }))
          if (error && error.name === 'AbortError') {
            setPlanEnd('cancel')
            setError('已取消这次规划')
          } else {
            setPlanEnd('error')
            setError('')
            setFailure(classifyFailure(error, 'plan'))
          }
        } finally {
          if (!stale()) {
            inFlightRef.current = false
            setBusy(false)
            releaseBusy()
            abortRef.current = null
          }
        }
      }

      const continueConflictingDraft = async () => {
        const draft = draftConflict?.draft
        if (!draft || !active() || busy || inFlightRef.current) return
        inFlightRef.current = true
        setBusy(true)
        setError('')
        const controller = new AbortController()
        abortRef.current = controller
        const stale = () => !active() || controller.signal.aborted
        try {
          const found = await apiGetTrip(token, draft.id, controller.signal)
          if (stale()) return
          const view = tripView(found)
          const meta = { id: view.id, version: view.version, threadId: view.threadId, status: view.status }
          setTrip(view)
          setTripMeta(meta)
          if (view.status !== 'archived') saveRecentTrip(session, meta)
          setDraftConflict(null)
          setDay(1)
          setStep(view.status === 'draft' ? 'proposal' : 'book')
        } catch (error) {
          if (stale() || expire(session, error)) return
          if (error.status === 404) {
            setDraftConflict(null)
            setError('原草稿已不可访问，请重新点击开始规划。')
          } else {
            setError('暂时打不开原草稿，请重试。')
          }
        } finally {
          if (!stale()) {
            abortRef.current = null
            inFlightRef.current = false
            setBusy(false)
          }
        }
      }

      const decide = async (action, feedback) => {
        // 只有第 3 步、草稿、且没有在飞行的请求时才允许确认或调整。
        if (!active() || step !== 'proposal' || isConfirmedTrip(trip)) return
        if (inFlightRef.current || busy || trip === null || tripMeta === null) return
        if (action === 'adjust' && (feedback || '').trim() === '') {
          setError('请先写下要调整的内容')
          return
        }
        inFlightRef.current = true
        const run = runRef.current
        const stale = () => !active() || run !== runRef.current
        setBusy(true)
        markBusy()
        setError('')
        setNotice('')
        setFailure(null)
        const op = action === 'adjust' ? 'adjust' : 'confirm'
        const controller = new AbortController()
        abortRef.current = controller
        try {
          const terminal = await apiDecide(
            { action, version: tripMeta.version, feedback: feedback || '', thread_id: tripMeta.threadId },
            token,
            null,
            controller.signal,
          )
          if (stale()) return
          if (terminal === null) {
            setFailure(classifyFailure(null, op))
            return
          }
          if (terminal.event === 'error') {
            setFailure(classifyFailure(null, op))
            return
          }
          const payload = terminal.data || {}
          const meta = {
            id: payload.trip_id || tripMeta.id,
            threadId: payload.thread_id || tripMeta.threadId,
            version: payload.version,
            status: payload.status,
          }
          const view = tripView(Object.assign({}, payload, { thread_id: meta.threadId }))
          setTrip(view)
          setTripMeta(meta)
          saveRecentTrip(session, meta)
          setPendingFeedback('')
          if (terminal.event === 'done') {
            setStep('book')
            setNotice('已确认，行程已定稿')
          } else {
            setStep('proposal')
            setNotice('已按你的意见调整，请再确认一次')
          }
        } catch (error) {
          if (stale() || expire(session, error)) return
          if (error && error.name === 'AbortError') { setError('已取消这次请求'); return }
          setError('')
          setFailure(classifyFailure(error, op))
        } finally {
          if (!stale()) {
            inFlightRef.current = false
            abortRef.current = null
            setBusy(false)
            releaseBusy()
          }
        }
      }

      /** 重新规划：只切界面并清空上一轮，不发任何请求；新 thread_id 在游客提交时才生成。 */
      const replan = () => {
        if (!active()) return
        if (inFlightRef.current || busy) {
          setError('这次规划还没结束，先取消再重新规划')
          return
        }
        // 序号加一：在途的旧回调回来也认不出现场了。
        runRef.current += 1
        abortRef.current = null
        setStep('home')
        setChat([])
        setDialog(null)
        setRetryText('')
        setDraftConflict(null)
        setDialogThreadId(null)
        setPendingFeedback('')
        setTrip(null)
        setTripMeta(null)
        setDay(1)
        setPlan(initialPlanning())
        setPlanEnd('')
        setError('')
        setNotice('')
        setRestorable(null)
        setPlanCtx(null)
        setPreview(false)
        setPreviewDay(1)
        setFailure(null)
      }

      /** 确认结果未知时，先回查这份行程的状态；已定稿就按正常流程进路书，不重发确认。 */
      const refreshTrip = async () => {
        if (!active() || tripMeta === null || inFlightRef.current) return
        inFlightRef.current = true
        const controller = new AbortController()
        abortRef.current = controller
        const stale = () => !active() || controller.signal.aborted
        setBusy(true)
        try {
          const found = await apiGetTrip(token, tripMeta.id, controller.signal)
          if (stale()) return
          const view = tripView(Object.assign({}, found, { thread_id: tripMeta.threadId }))
          if (view.status === 'completed') {
            setTrip(view)
            setTripMeta({
              id: view.id || tripMeta.id,
              threadId: tripMeta.threadId,
              version: view.version,
              status: view.status,
            })
            setFailure(null)
            setNotice('这份行程已经定稿，下面是最终版本')
            setStep('book')
          } else {
            setFailure({
              kind: 'confirm',
              title: '暂未收到确认结果',
              detail: '这份草稿仍未定稿，可以再确认一次。',
            })
          }
        } catch (error) {
          if (!stale() && !expire(session, error)) setFailure(classifyFailure(error, 'confirm'))
        } finally {
          if (!stale()) {
            inFlightRef.current = false
            abortRef.current = null
            setBusy(false)
          }
        }
      }

      const openWeb = () => {
        if (!active() || trip === null || trip.id === undefined) return
        window.open(WEB_BASE + '/trip/' + trip.id, '_blank', 'noopener')
      }

      const copyLink = async () => {
        if (!active() || trip === null || trip.id === undefined) return
        const link = WEB_BASE + '/trip/' + trip.id
        try {
          await navigator.clipboard.writeText(link)
          if (active()) setNotice('链接已复制：' + link)
        } catch (failure) {
          if (active()) setNotice('复制失败，链接是：' + link)
        }
      }

      const onKeyDown = (event) => {
        if (!active()) return
        if (event.key === 'Escape' && preview) { setPreview(false); return }
        if (event.key !== 'Enter') return
        const target = event.target
        if (target === null || typeof target.matches !== 'function') return
        if (target.matches('[data-ask]')) {
          event.preventDefault()
          startDialog('text')
          return
        }
        if (target.matches('[data-clarify]')) {
          event.preventDefault()
          const text = target.value.trim()
          if (text === '') return
          target.value = ''
          sendClarify(text, dialogThreadId)
        }
      }

      const onClick = (event) => {
        if (!active()) return
        const target = event.target
        if (target === null || typeof target.closest !== 'function') return
        const el = target.closest('[data-act]')
        if (el === null) return
        const act = el.getAttribute('data-act')
        if (act === 'start') { startDialog('text'); return }
        if (act === 'start-form') { startDialog('form'); return }
        if (act === 'clarify-send') {
          const input = query('[data-clarify]')
          const text = input === null ? '' : input.value.trim()
          if (text === '') { setError('先说一句你的旅行计划'); return }
          if (input !== null) input.value = ''
          sendClarify(text, dialogThreadId)
          return
        }
        if (act === 'clarify-retry' && retryText) {
          sendClarify(retryText, dialogThreadId, chat, dialog, true)
          return
        }
        if (act === 'say') {
          const text = el.getAttribute('data-text') || ''
          if (text.trim() === '') return
          sendClarify(text, dialogThreadId)
          return
        }
        if (act === 'plan-from-dialog') { planFromDialog(); return }
        if (act === 'continue-conflicting-draft') { continueConflictingDraft(); return }
        if (act === 'replace-conflicting-draft') {
          if (draftConflict?.draft) planFromDialog(draftConflict.draft)
          return
        }
        if (act === 'dismiss-draft-conflict') {
          if (!inFlightRef.current) { setDraftConflict(null); setError('') }
          return
        }
        // 确认 / 调整只属于第 3 步的草稿；定稿后的旧动作一律无效（不改阶段、不发请求）。
        if (act === 'approve') { decide('approve', ''); return }
        if (act === 'adjust') {
          if (step !== 'proposal' || isConfirmedTrip(trip)) return
          const area = query('[data-feedback]')
          const text = area === null ? '' : area.value
          // 先记下意见：请求失败时这张卡要能原样还回来。
          setPendingFeedback(text)
          decide('adjust', text)
          return
        }
        if (act === 'replan') { replan(); return }
        if (act === 'refresh-trip') { refreshTrip(); return }
        if (act === 'history') {
          if (inFlightRef.current || isPlanningBusy(session)) {
            setNotice('请先完成或取消当前规划，再查看历史行程')
            return
          }
          props.onOpenHistory?.(session)
          return
        }
        if (act === 'open-me') {
          if (typeof props.onOpenMe === 'function') props.onOpenMe()
          return
        }
        if (act === 'preview-plan') {
          if (step !== 'proposal' || trip === null) return
          setPreviewDay(1)
          setPreview(true)
          return
        }
        if (act === 'close-preview' || act === 'close-preview-mask') { setPreview(false); return }
        if (act === 'open-web') { openWeb(); return }
        if (act === 'copy-link') { copyLink(); return }
        if (act === 'resume-trip') {
          if (restorable === null) return
          setTrip(restorable)
          setStep(restorable.status === 'completed' ? 'book' : 'proposal')
          setRestorable(null)
          return
        }
        if (act === 'dismiss-restore') { setRestorable(null); return }
        if (act === 'logout') { logout(); return }
        const to = el.getAttribute('data-to')
        if (act === 'go' && to !== null) {
          // 只有 4 ⇄ 5（且本轮已确认）可切；其余目标静默忽略。
          if (canNavigate(step, to, isConfirmedTrip(trip))) setStep(to)
          return
        }
        if (act === 'day') {
          const n = Number(el.getAttribute('data-day'))
          if (preview) setPreviewDay(n)
          else setDay(n)
          return
        }
        if (act === 'fill') {
          const ask = query('[data-ask]')
          const fill = el.getAttribute('data-fill') || ''
          if (ask !== null) {
            ask.value = fill
            const select = query('[data-field="destination"]')
            if (select !== null && fill !== '') {
              const match = Array.prototype.find.call(select.options, (opt) => fill.indexOf(opt.value) >= 0)
              if (match) select.value = match.value
            }
            ask.focus()
          }
        }
      }

      if (token === null || !isCurrent(session)) {
        return h(AccessPage, {
          apiBase: API_BASE, register, busy, error: loginError, success: registrationNotice,
          loginUsername, userInput, passInput, onLogin: doLogin, onRegister: doRegister, onSwitch: switchAccess,
        })
      }

      if (user === null || authError) {
        return h('section', { className: 'tc-root', 'aria-label': '游客端' },
          h('style', null, CSS),
          h('div', { className: 'tc-scroll tc-scroll-center' },
            h('div', { className: 'tc-frame', role: 'status' },
              h('p', null, authError || '正在验证登录身份…'),
              authError ? h('button', { type: 'button', className: 'tc-btn line', onClick: () => { if (active()) boot(session, step === 'home') } }, '重试身份验证') : null,
              authError ? h('button', { type: 'button', className: 'tc-btn line', onClick: logout }, '退出登录') : null)))
      }

      let body = ''
      let planningNode = null
      if (step === 'clarify') {
        body = pageClarify({
          chat, dialog, draftConflict, error, busy, failure, retry: !!retryText,
        })
      } else if (step === 'planning') {
        planningNode = h(PlanningView, {
          ctx: planCtx === null ? {} : planCtx,
          steps: plan.steps,
          pct: fakeProgress(elapsed),
          running: busy && error === '',
          end: planEnd,
          error,
          failure,
          onCancel: () => { if (active()) abortRef.current?.abort() },
          onReplan: replan,
        })
      } else if (step === 'proposal' && trip !== null) {
        body = pageProposal(trip, pendingFeedback, failure)
      } else if (step === 'book' && trip !== null) {
        body = pageBook(trip, day)
      } else if (step === 'share' && trip !== null) {
        body = pageShare(trip)
      } else {
        const home = pageHome()
        planningNode = h('div', { className: 'tc-frame' },
          h('section', { className: 'tc-hero' },
            h('div', { className: 'tc-hero-main', dangerouslySetInnerHTML: { __html: home.planner } }),
            h(HomeRecommendations, { key: session.generation, session, onUnauthorized: error => expire(session, error) })),
          h('div', { dangerouslySetInnerHTML: { __html: home.sections } }))
      }

      // 失败卡自己承载原因，顶部不再重复一条红条。
      const banner = failure !== null
        ? null
        : (error !== ''
          ? h('div', { className: 'tc-banner err' }, iconNode('alert'), ' ', error)
          : (notice !== '' ? h('div', { className: 'tc-banner ok' }, iconNode('check'), ' ', notice) : null))

      const restoreBar = (restorable !== null && step === 'home' && failure === null)
        ? h('div', { className: 'tc-banner info' },
          iconNode('file'), ' 上次的行程还在：' + restorable.title + '（' + (restorable.status === 'completed' ? '已确认' : '草稿') + '）',
          h('button', { type: 'button', className: 'tc-btn sm', onClick: () => { if (!active()) return; setTrip(restorable); setStep(restorable.status === 'completed' ? 'book' : 'proposal'); setRestorable(null) } }, '继续查看'),
          h('button', { type: 'button', className: 'tc-btn sm line', onClick: () => { if (active()) setRestorable(null) } }, '忽略'))
        : null

      return h('section', { className: 'tc-root' + (step === 'planning' ? ' tc-planning-active' : ''), 'aria-label': '游客端', ref: rootRef },
        h('style', null, CSS),
        h('div', { key: session.generation, className: 'tc-scroll', onClick, onKeyDown },
          h('div', { style: { display: 'contents' }, dangerouslySetInnerHTML: { __html: topbar(user) } }),
          h('div', { style: { display: 'contents' }, dangerouslySetInnerHTML: { __html: flowBar(step === 'clarify' ? 'home' : step, { confirmed: isConfirmedTrip(trip) }) } }),
          banner,
          restoreBar,
          planningNode !== null
            ? h('div', null, planningNode)
            : h('div', { dangerouslySetInnerHTML: { __html: body } }),
          (preview && step === 'proposal' && trip !== null)
            ? h('div', {
              className: 'tc-pv-layer',
              dangerouslySetInnerHTML: { __html: pagePlanPreview(trip, previewDay) },
            })
            : null))
    }


    /* ---------- 待开发入口的空状态 ---------- */

  return TravelClientPage
}


module.exports = { createPlanningPanel }
    })

    __define("planning/recommendations.js", function (module, exports, __require) {
/** 智能规划首页右侧轮播，共用游客推荐接口及投放顺序。 */
const { API_BASE, apiCall } = __require('planning/http.js')
const { isCurrent } = __require('shared/api.js')
const { art } = __require('shared/visual.js')

const PATH = '/api/v1/recommendations'
const ROTATE_MS = 6000
const TIMEOUT_MS = 12000
const COVER_CACHE_SIZE = 4
const COVER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

async function loadRecommendations(token, signal) {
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

async function loadRecommendationCover(item, token, signal) {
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

function createHomeRecommendations(React) {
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


module.exports = { createHomeRecommendations, loadRecommendationCover, loadRecommendations }
    })

    __define("planning/steps.js", function (module, exports, __require) {
/** 规划等待页的五行步骤聚合与舞台副文案（纯函数，无 React、无请求）。
 *  节点名以 travel-agent backend/app/graph/travel_graph.py 为准。
 *  行编号是展示分组，与执行顺序、Agent 总数无关；界面不推算「第 N / M 个 Agent」。 */

const ROWS = [
  { title: '理解需求', members: ['parse_request'] },
  { title: '规划策略', members: ['supervisor'] },
  { title: '查景点', members: ['attraction_node'] },
  { title: '酒店与餐厅', members: ['hotel_node', 'restaurant_node'] },
  { title: '行程合成与校验', members: ['route_node', 'transport_node', 'itinerary_compiler_node', 'constraint_validator_node'] },
]

const ACTION = {
  parse_request: '正在理解需求',
  supervisor: '正在分析规划策略',
  attraction_node: '正在查景点',
  hotel_node: '正在查酒店',
  restaurant_node: '正在找餐厅',
  route_node: '正在规划路线',
  transport_node: '正在安排交通',
  itinerary_compiler_node: '正在生成行程',
  constraint_validator_node: '正在校验约束',
  human_approval_node: '等待方案确认',
}

const DONE_TEXT = {
  parse_request: '需求已理解',
  supervisor: '策略已定',
  attraction_node: '景点已推荐',
  hotel_node: '酒店已查',
  restaurant_node: '餐厅已找',
  route_node: '路线已排',
  transport_node: '交通已排',
  itinerary_compiler_node: '行程已生成',
  constraint_validator_node: '约束已校验',
}

function rowOf(agent) {
  return ROWS.findIndex((row) => row.members.indexOf(agent) >= 0)
}

function initialSteps() {
  return { members: {}, lastDone: {}, round: 0, supervisorStatus: null, caption: '', halted: false }
}

/** 返回 { state, accepted }：accepted 表示这条事件真的被消费了。
 *  「已完成且未再次开始的已知节点重复发完成」属于被忽略的重复，不消费它的 progress。 */
function applyStep(state, event, data) {
  const next = Object.assign({}, state, { members: Object.assign({}, state.members), lastDone: Object.assign({}, state.lastDone) })
  const agent = data && typeof data.agent === 'string' ? data.agent : ''
  if (agent === '') return { state: next, accepted: false }
  const at = rowOf(agent)

  if (event === 'agent_start') {
    if (agent === 'supervisor') {
      if (next.supervisorStatus === 'done') next.round += 1
      else if (next.round === 0) next.round = 1
      next.supervisorStatus = 'run'
    }
    if (at >= 0) next.members[agent] = 'run'
    next.caption = ACTION[agent] || (data.display || agent)
    return { state: next, accepted: true }
  }

  if (event === 'agent_done') {
    // 迟到的重复完成：节点已完成且未再次开始时忽略，既不动副文案也不吃它的进度
    if (at >= 0 && state.members[agent] === 'done') return { state: next, accepted: false }
    if (agent === 'supervisor') next.supervisorStatus = 'done'
    if (at >= 0) {
      next.members[agent] = 'done'
      next.lastDone[at] = DONE_TEXT[agent]
      next.caption = DONE_TEXT[agent] + '，等待下一步'
    } else {
      next.caption = ACTION[agent] || (data.display || agent)
    }
    return { state: next, accepted: true }
  }

  return { state: next, accepted: false }
}

function reduceSteps(state, event, data) {
  return applyStep(state, event, data).state
}

/** 取消 / 报错 / 断流：停止运行态，最后未完成的行标「已中断」，已收到的步骤保留。 */
function haltSteps(state) {
  return Object.assign({}, state, { halted: true })
}

/** 假进度条：不跟随后端 progress，纯按时间推进。
 *  0 → 80% 用满 1 分钟，之后卡在 80% 直到规划结束（终态由页面跳转决定）。
 *  这样长时间等待时游客能看到「还在动」，也不会出现后端估值抖动或倒退。 */
const FAKE_PROGRESS_MS = 60000
const FAKE_PROGRESS_MAX = 80

function fakeProgress(elapsedMs) {
  const ms = typeof elapsedMs === 'number' && Number.isFinite(elapsedMs) ? elapsedMs : 0
  if (ms <= 0) return 0
  const ratio = Math.min(1, ms / FAKE_PROGRESS_MS)
  return Math.round(ratio * FAKE_PROGRESS_MAX)
}

/** 进度只接受有限数值并夹到 0..1；无效值返回 null，由调用方保留上一值。 */
function clampProgress(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.max(0, Math.min(1, value))
}

/** 等待页的全部状态：步骤与进度放在同一份里，这样「是否消费这条事件」只判断一次，
 *  进度既不会被历史最高值锁住（真实重规划可以更低），也不会被迟到的重复事件拉回。 */
function initialPlanning() {
  return { steps: initialSteps(), progress: null }
}

function planningReduce(state, event, data) {
  const result = applyStep(state.steps, event, data)
  if (!result.accepted) return { steps: result.state, progress: state.progress }
  const clamped = clampProgress(data && data.progress)
  return { steps: result.state, progress: clamped === null ? state.progress : clamped }
}

/** 视图行：state ∈ wait | run | part | done | halt；right 为可读文本（run 时视图另画指示条）。 */
function rowView(state) {
  return ROWS.map((row, i) => {
    const statuses = row.members.map((node) => state.members[node] || '')
    const running = statuses.indexOf('run') >= 0
    const doneCount = statuses.filter((s) => s === 'done').length
    let kind = 'wait'
    if (running) kind = state.halted ? 'halt' : 'run'
    else if (doneCount === row.members.length) kind = 'done'
    else if (doneCount > 0) kind = 'part'

    let right = '等待'
    if (kind === 'halt') right = '已中断'
    else if (kind === 'run') right = '进行中'
    else if (kind === 'part') right = state.lastDone[i] || ''
    else if (kind === 'done') right = row.members.length === 1 ? row.members[0] : ''

    const title = i === 1 && state.round > 0 ? row.title + ' · 第 ' + state.round + ' 轮' : row.title
    return { n: i + 1, title, state: kind, right }
  })
}


module.exports = { ACTION, DONE_TEXT, FAKE_PROGRESS_MAX, FAKE_PROGRESS_MS, ROWS, applyStep, clampProgress, fakeProgress, haltSteps, initialPlanning, initialSteps, planningReduce, reduceSteps, rowView }
    })

    __define("planning/view.js", function (module, exports, __require) {
/** 规划等待页视图：宿主 React 的稳定子树。
 *  人物 innerHTML 用模块级常量 MASCOT_SVG，事件更新只改文字/列表/进度线，动画不重头播。
 *  动态文字（目的地、阶段副文案、后端展示名）一律走 React 文本节点，不拼 HTML。 */

const { ic } = __require('shared/visual.js')
const { MASCOT_CSS, MASCOT_SVG } = __require('planning/mascot.js')
const { failureCardHtml } = __require('planning/failure.js')
const { initialSteps, rowView } = __require('planning/steps.js')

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

function createPlanningView(deps) {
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

module.exports = { createPlanningView }
    })

    __define("profile/data.js", function (module, exports, __require) {
/** 个人中心视图数据与本地数据提供方。纯函数，不依赖 React。 */
//
// 真实数据来自旅游服务的五个接口；这里的 meOverview/meSafeRows 仍保持原有展示契约，
// 只把「样例」换成真实响应，页面结构不需要跟着改。
const { apiRequest, isCurrent, verifySession } = __require('shared/api.js')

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



module.exports = { DOCUMENT_OPTIONS, ME_KIND, ME_KIND_UNKNOWN, ME_SAMPLE, TRIP_PAGE_SIZE, fetchLedgerPage, fetchTripsPage, ledgerSource, loadProfileOverview, loadSection, meCountText, meDocumentText, meKnown, meMoney, meNum, meOverview, meProfilePatch, meRating, meSafeRows, meSigned, meTri, meTripTravelersText, profileView, saveProfile, tripSource }
    })

    __define("profile/panel.js", function (module, exports, __require) {
/** 个人中心面板组件。只通过 onOpenPlan 回调与规划交互，不导入规划模块。 */

const { DOCUMENT_OPTIONS, TRIP_PAGE_SIZE, loadProfileOverview, loadSection, profileView, meNum, meSafeRows, meSigned, meTripTravelersText } = __require('profile/data.js')
const { currentSession, endSession, isCurrent, onSessionChange, patchUser, verifySession } = __require('shared/api.js')
const { isPlanningBusy, rememberPanel } = __require('shared/handoff.js')
const { fetchLedgerPage, fetchTripsPage, meMoney, meProfilePatch, saveProfile } = __require('profile/data.js')
const { DIALOG_CSS, ME_CSS } = __require('profile/style.js')
const { CSS, P, art, ic } = __require('shared/visual.js')

const LEDGER_PAGE_SIZE = 6

function createProfilePanel(deps) {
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



module.exports = { createProfilePanel }
    })

    __define("profile/style.js", function (module, exports, __require) {
/** 个人中心专用样式（与 shared/visual 的基础样式同时注入）。 */

const { ic } = __require('shared/visual.js')

    const ME_CSS = `
.tc-me{background:linear-gradient(180deg,#FFFBF0 0,#F8F9FB 560px,#F6F7F9 880px);container-type:inline-size}
.tc-me-bar{background:var(--wht);border-bottom:1px solid var(--line);flex:none;z-index:5}
.tc-me-bar>.tc-frame{display:flex;align-items:center;gap:18px;height:58px;max-width:1136px}
.tc-me-bar .tc-nav button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0;white-space:nowrap}
.tc-me-bar .tc-nav button:hover{color:var(--ink)}
.tc-me-bar button.tc-search{border:0;font-family:inherit;text-align:left;cursor:pointer}
.tc-me-bar .tc-av{border-radius:8px}
.tc-me-cover{position:relative;height:184px;flex:none;overflow:hidden;background:#FBE7C2}
.tc-me-cover .wrap{position:absolute;inset:0}
.tc-me-cover .wrap svg{width:100%;height:100%;display:block}
.tc-me-cover .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,250,238,0) 0,rgba(255,250,238,0) 70%,rgba(255,250,238,.6) 90%,#FFFAEE 100%)}
.tc-me-cover .tc-frame{position:relative;height:100%;padding-top:20px}
.tc-me-crumb{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;
 background:rgba(255,255,255,.78);font-size:12px;font-weight:700;color:#8A6A00;box-shadow:0 2px 10px rgba(120,90,0,.08)}
.tc-me-wrap{padding-bottom:8px;container-type:inline-size}
.tc-me-id{position:relative;z-index:3;margin-top:-54px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;
 background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:20px 24px}
.tc-me-av{position:relative;width:88px;height:88px;border-radius:28px;flex:none;font-size:31px;font-weight:850;
 background:linear-gradient(150deg,#FFE49A,#FFC300);color:#5A3E00;display:flex;align-items:center;justify-content:center}
.tc-me-avatar-image{width:100%;height:100%;object-fit:cover;border-radius:inherit}
.tc-me-cam{position:absolute;right:-5px;bottom:-5px;width:26px;height:26px;border-radius:9px;background:var(--wht);
 box-shadow:0 2px 8px rgba(23,26,31,.14);border:0;cursor:pointer;color:var(--ink2);font-size:13px;
 display:flex;align-items:center;justify-content:center;font-family:inherit;padding:0}
.tc-me-id .who{flex:1;min-width:170px}
.tc-me-nm{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tc-me-nm h1{font-size:23px;font-weight:820;letter-spacing:-.4px;margin:0;line-height:1.32}
.tc-me-member{display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 9px;border-radius:999px;
 background:var(--ysoft);color:#8A6A00;font-size:11px;font-weight:750}
.tc-me-sample{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;
 border:1px dashed #D8B45A;color:#8A6A00;background:rgba(255,255,255,.7);font-size:11px;font-weight:700}
.tc-me-meta{display:flex;align-items:center;gap:14px;margin-top:8px;font-size:12px;color:var(--ink3);flex-wrap:wrap}
.tc-me-meta .it{display:inline-flex;align-items:center;gap:4px;font-variant-numeric:tabular-nums}
.tc-me-meta .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-acts{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap}
.tc-me-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(178px,1fr));gap:12px;margin-top:16px}
.tc-me-stat{position:relative;display:flex;align-items:center;gap:11px;background:var(--wht);
 border-radius:var(--r-md);box-shadow:var(--sh1);padding:15px 16px;min-width:0}
.tc-me-stat .ti{width:36px;height:36px;border-radius:11px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}
.tc-me-stat .k{font-size:11px;color:var(--ink3);font-weight:650}
.tc-me-stat .v{font-size:20px;font-weight:820;letter-spacing:-.4px;margin-top:2px;line-height:1.15;font-variant-numeric:tabular-nums}
.tc-me-stat .v small{font-size:11px;font-weight:650;color:var(--ink3);margin-left:2px;letter-spacing:0}
.tc-me-stat .tip{position:absolute;right:12px;top:12px;font-size:10px;font-weight:700;color:#B4551A;
 background:#FFF2E8;padding:2px 7px;border-radius:6px;white-space:nowrap}
.tc-me-stat.hot{background:linear-gradient(140deg,#FFF7DF,#FFEFC6);box-shadow:0 8px 20px rgba(245,168,0,.16)}
.tc-me-stat.hot .ti{background:#fff;color:#C08A00}
.tc-me-body{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:22px 0 10px}
.tc-me-col{flex:1 1 470px;min-width:0;display:grid;gap:14px}
.tc-me-side{flex:0 1 384px;min-width:0;max-width:384px;display:grid;gap:14px}
.tc-me-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:20px 22px;min-width:0}
.tc-me-card>.hd{display:flex;align-items:center;gap:8px;margin-bottom:2px;flex-wrap:wrap}
.tc-me-card>.hd>.tc-ic{font-size:16px;color:var(--y3)}
.tc-me-card>.hd .t{font-size:15px;font-weight:780}
.tc-me-card>.hd .cnt{font-size:11px;font-weight:750;color:var(--ink3);background:#F1F3F5;border-radius:6px;padding:2px 6px}
.tc-me-more{margin-left:auto;display:inline-flex;align-items:center;gap:2px;font-size:12px;color:var(--ink3);
 font-weight:650;background:none;border:0;font-family:inherit;cursor:pointer;padding:0}
.tc-me-more .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-more:hover{color:var(--ink)}
.tc-me-sub{font-size:11.5px;color:var(--ink3);margin:6px 0 8px;line-height:1.65}
.tc-me-empty{padding:22px 0;text-align:center;font-size:12.5px;color:var(--ink4)}
.tc-me-trip{display:flex;align-items:center;gap:13px;padding:12px 0;border-top:1px solid var(--line);width:100%;
 background:none;border-left:0;border-right:0;border-bottom:0;font-family:inherit;cursor:pointer;color:inherit;text-align:left}
.tc-me-trip:first-of-type{border-top:0;padding-top:8px}
.tc-me-trip .pic{width:96px;height:64px;border-radius:11px;overflow:hidden;flex:none;background:#E9EDF2}
.tc-me-trip .pic svg{width:100%;height:100%;display:block}
.tc-me-trip .bd{min-width:0;flex:1}
.tc-me-trip .tt{font-size:13.5px;font-weight:750;display:flex;align-items:center;gap:7px;flex-wrap:wrap;transition:color .18s}
.tc-me-trip:hover .tt{color:#8A6A00}
.tc-me-trip .mt{margin-top:6px;display:flex;align-items:center;gap:10px;font-size:11.5px;color:var(--ink3);
 flex-wrap:wrap;font-variant-numeric:tabular-nums}
.tc-me-trip .go{width:28px;height:28px;border-radius:50%;background:#F5F6F8;display:flex;align-items:center;
 justify-content:center;color:var(--ink3);font-size:12px;flex:none}
.tc-me-ledger{display:grid}
.tc-me-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid var(--line);font-size:12.5px}
.tc-me-row:first-child{border-top:0;padding-top:8px}
.tc-me-row .kd{flex:none;width:74px}
.tc-me-row .ds{flex:1;min-width:0;color:var(--ink2);line-height:1.5}
.tc-me-row .ds .no{margin-left:6px;font-size:11px;color:var(--ink4);font-variant-numeric:tabular-nums}
.tc-me-row .tm{flex:none;font-size:11.5px;color:var(--ink4);font-variant-numeric:tabular-nums;text-align:right}
.tc-me-row .dv{flex:none;width:66px;text-align:right;font-weight:780;font-variant-numeric:tabular-nums;font-size:13px}
.tc-me-row .dv.up{color:var(--green)}
.tc-me-row .dv.dn{color:var(--ink3)}
.tc-me-trav{display:flex;align-items:center;gap:12px;padding:13px 0;border-top:1px solid var(--line)}
.tc-me-trav:first-of-type{border-top:0;padding-top:10px}
.tc-me-tav{width:42px;height:42px;border-radius:14px;flex:none;display:flex;align-items:center;justify-content:center;
 font-size:15px;font-weight:800}
.tc-me-tav.a{background:linear-gradient(150deg,#FFE29A,#FFC53D);color:#5A3E00}
.tc-me-tav.b{background:linear-gradient(150deg,#CBE3FF,#9FC1EA);color:#1F3E63}
.tc-me-tav.c{background:linear-gradient(150deg,#D6EEDD,#A8D6B9);color:#1E4A31}
.tc-me-trav .bd{min-width:0;flex:1}
.tc-me-trav .nm{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:750;flex-wrap:wrap}
.tc-me-trav .rel{font-size:10.5px;font-weight:700;color:var(--ink2);background:#F1F3F5;border-radius:6px;padding:2px 6px}
.tc-me-trav .sb{margin-top:5px;display:flex;align-items:center;gap:12px;font-size:11.5px;color:var(--ink3);
 flex-wrap:wrap;font-variant-numeric:tabular-nums}
.tc-me-trav .sb .tc-ic{font-size:11px;color:var(--ink4);margin-right:3px}
.tc-me-trav .ops{margin-left:auto;display:flex;gap:6px;flex:none}
.tc-me-op{width:28px;height:28px;border-radius:9px;background:#F5F6F8;color:var(--ink3);border:0;cursor:pointer;
 font-family:inherit;padding:0;display:flex;align-items:center;justify-content:center;font-size:13px}
.tc-me-op:hover{background:#EDEFF2;color:var(--ink)}
.tc-me-op.danger:hover{background:#FDEDEC;color:var(--red)}
.tc-me-tags{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0}
.tc-me-attr{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px dashed var(--line);font-size:12.5px}
.tc-me-attr .k{color:var(--ink3);font-size:12px;display:flex;align-items:center;gap:5px;flex:none}
.tc-me-attr .k .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-attr .v{margin-left:auto;font-weight:750;text-align:right}
.tc-me-attr .v small{font-weight:600;color:var(--ink3);font-size:11px;margin-left:2px}
.tc-me-stars{color:#F5A800;letter-spacing:1.5px;font-size:12.5px}
.tc-me-dest{display:flex;align-items:center;gap:9px;padding:7px 0;font-size:12.5px}
.tc-me-dest .nm{width:44px;flex:none;color:var(--ink2)}
.tc-me-dest .bar{flex:1;height:6px;border-radius:3px;background:#F1F3F5;overflow:hidden}
.tc-me-dest .bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--y1),var(--y2))}
.tc-me-dest .n{width:32px;flex:none;text-align:right;font-size:11.5px;color:var(--ink3);font-variant-numeric:tabular-nums}
.tc-me-note{display:flex;gap:7px;margin-top:12px;padding:10px 12px;border-radius:11px;background:var(--ysoft);
 font-size:11.5px;color:#7A5A00;line-height:1.6}
.tc-me-note .tc-ic{font-size:13px;flex:none;margin-top:1px}
.tc-me-qgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:8px}
.tc-me-q{position:relative;display:flex;flex-direction:column;gap:7px;padding:13px 12px;border-radius:13px;
 background:#F8F9FB;font-size:12.5px;font-weight:700;color:var(--ink);border:0;font-family:inherit;cursor:pointer;text-align:left}
.tc-me-q .tc-ic{font-size:17px;color:var(--y3)}
.tc-me-q:hover{background:#F2F4F7}
.tc-me-q .bd{position:absolute;right:9px;top:9px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;
 background:var(--red);color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
.tc-me-safe .it{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line);font-size:12.5px}
.tc-me-safe .it:first-of-type{border-top:0;padding-top:0}
.tc-me-safe .it .k{color:var(--ink3);font-size:12px}
.tc-me-safe .it .v{margin-left:auto;font-weight:700;font-size:12px;display:flex;align-items:center;gap:6px;
 font-variant-numeric:tabular-nums;flex-wrap:wrap;justify-content:flex-end}
.tc-me-ok{color:var(--green);display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700}
.tc-me-ok .tc-ic{font-size:11px}
.tc-me-out{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:38px;margin-top:8px;
 border-radius:11px;background:#F5F6F8;font-size:12.5px;font-weight:700;color:var(--ink2);border:0;
 font-family:inherit;cursor:pointer}
.tc-me-out:hover{background:#EDEFF2}
.tc-me-foot{background:var(--wht);border-top:1px solid var(--line);margin-top:26px;flex:none}
.tc-me-foot>.tc-frame{display:flex;align-items:center;gap:12px;padding:18px 20px 20px;font-size:11.5px;color:var(--ink3);flex-wrap:wrap}
.tc-me-foot .mark{width:26px;height:26px;border-radius:9px;background:linear-gradient(150deg,var(--y1),var(--y3));
 display:flex;align-items:center;justify-content:center;color:#3A2A00;font-size:14px}
.tc-me-foot .nm{font-size:13px;font-weight:800;color:var(--ink)}
.tc-me-links{margin-left:auto;display:flex;gap:16px;flex-wrap:wrap}
.tc-me-links button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0}
.tc-me-links button:hover{color:var(--ink)}
.tc-me-toast{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;pointer-events:none;
 max-width:min(520px,calc(100% - 40px));padding:10px 16px;border-radius:999px;background:rgba(23,26,31,.92);
 color:#fff;font-size:12.5px;font-weight:600;line-height:1.45;box-shadow:0 10px 30px rgba(23,26,31,.25);text-align:center}
.tc-me .tc-tag.o{background:#FFF2E8;color:#B4551A}
@container (max-width: 900px){
 .tc-me-bar .tc-search{display:none}
 .tc-me-acts{width:100%;justify-content:flex-end}
 .tc-me-stats{grid-template-columns:repeat(2,1fr)}
}
@container (max-width: 920px){
 .tc-me-side{flex:1 1 100%;max-width:none}
}
@media (max-width: 760px){
 .tc-me-bar .tc-search{display:none}
 .tc-me-id{padding:18px;gap:16px}
 .tc-me-av{width:72px;height:72px;border-radius:23px;font-size:26px}
 .tc-me-acts{width:100%}
 .tc-me-acts .tc-btn{flex:1}
 .tc-me-qgrid{grid-template-columns:1fr}
 .tc-me-row .ds .no{display:none}
}
.tc-me-dest .n.unknown{color:var(--ink4);font-weight:600;width:auto;white-space:nowrap}
.tc-me-loadhint{font-size:12.5px;color:var(--ink4);margin-left:auto}
.tc-me-loading{max-width:520px;margin:90px auto;text-align:center;
 background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh1);padding:28px 26px}
.tc-me-sk{height:12px;border-radius:6px;background:linear-gradient(90deg,#EEF0F3,#F6F7F9,#EEF0F3);
 background-size:200% 100%;animation:tc-me-shine 1.4s linear infinite;margin:0 auto 10px}
.tc-me-sk.tall{height:52px;border-radius:14px;max-width:300px}
.tc-me-sk.short{width:56%}
.tc-me-loadtxt{margin:14px 0 0;font-size:12.5px;color:var(--ink3);line-height:1.6}
@keyframes tc-me-shine{0%{background-position:0 0}100%{background-position:-200% 0}}
@media (prefers-reduced-motion: reduce){.tc-me-sk{animation:none}}
`

    /* ---------- 个人中心：动作分发 ---------- */



/* 弹层：与个人中心同款的居中卡片，不再整屏铺开 */
const DIALOG_CSS = '' +
  '.tc-me-layer{position:fixed;inset:0;display:grid;place-items:center;padding:20px;z-index:80}' +
  '.tc-me-layer .tc-pv-mask{position:absolute;inset:0}' +
  '.tc-me-dlg{position:relative;z-index:1;margin:0;height:auto;width:min(560px,92vw);max-height:84vh;overflow:auto;border-radius:18px;padding:0;background:#fff;box-shadow:0 24px 60px rgba(23,26,31,.18)}' +
  '.tc-me-dlg .tc-dlg-hd{display:flex;align-items:center;gap:10px;padding:16px 20px 6px}' +
  '.tc-me-dlg .tc-dlg-tt{font-size:17px;font-weight:700;color:var(--ink);flex:1}' +
  '.tc-me-dlg .tc-dlg-x{width:30px;height:30px;border-radius:9px;border:1px solid var(--line);background:#fff;color:var(--ink3);display:grid;place-items:center;cursor:pointer}' +
  '.tc-me-dlg .tc-dlg-x:hover{background:var(--ysoft);color:var(--ink)}' +
  '.tc-me-dlg .tc-dlg-sub{margin:0 20px 8px;font-size:12.5px;line-height:1.6;color:var(--ink3)}' +
  '.tc-me-dlg .tc-dlg-bd{padding:4px 20px 6px}' +
  '.tc-me-dlg .tc-dlg-ft{padding:8px 20px 16px}' +
  '.tc-me-dlg .tc-dlg-acts{display:flex;gap:10px;justify-content:flex-end}' +
  '.tc-me-dlg .tc-dlg-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}' +
  '.tc-me-dlg .tc-dlg-grid .tc-cond{margin:0}' +
  '.tc-me-dlg .tc-dlg-grid .tc-cond .k{font-size:11.5px;margin-bottom:4px}' +
  '.tc-me-dlg .tc-dlg-full{grid-column:1 / -1;display:flex;flex-direction:column;gap:6px;margin-top:2px}' +
  '.tc-me-dlg .tc-dlg-switch{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--ink2)}' +
  '.tc-me-dlg .tc-me-row:first-of-type{border-top:0}' +
  '.tc-me-dlg .tc-me-trip{padding:6px 0}' +
  '@media (max-width:640px){.tc-me-dlg .tc-dlg-grid{grid-template-columns:1fr}}'



module.exports = { DIALOG_CSS, ME_CSS }
    })

    __define("shared/api.js", function (module, exports, __require) {
/** 旅游服务登录会话与鉴权请求。整条记录一次写入，标签页不会读到混合身份。 */
const API_BASE = 'http://127.0.0.1:8000'
const SESSION_KEY = 'dsh.travel-client.session.v2'
const TOKEN_KEY = 'dsh.travel-client.token.v1'
const listeners = new Set()
let localSession = null

function readSession() {
  if (localSession !== null) return localSession
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (raw !== null) return JSON.parse(raw) || {}
    // 旧 token 须经 /auth/me 重新绑定，旧身份缓存不参与数据恢复。
    return { token: window.localStorage.getItem(TOKEN_KEY), generation: 'legacy' }
  } catch (error) {
    return {}
  }
}

function currentSession() {
  const { token, user, generation } = readSession()
  return {
    token: token || null, userId: (user && user.user_id) || '',
    generation: generation || '', user: user || null,
  }
}

function sameSession(left, right) {
  return left.token === right.token && left.userId === right.userId && left.generation === right.generation
}

function isCurrent(snapshot) {
  return Boolean(snapshot && sameSession(snapshot, currentSession()))
}

function writeSession(record) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(record))
    localSession = null
  } catch (error) {
    localSession = record
  }
  for (const check of listeners) check()
  return currentSession()
}

function rotateSession(token, user) {
  return writeSession({ token, user, generation: crypto.randomUUID() })
}

function beginSession(token, user, expected) {
  if (!isCurrent(expected)) return null
  if (!token || !user?.user_id || !user.username || !user.role) throw new Error('无法确认旅游账号身份')
  return rotateSession(token, { user_id: user.user_id, username: user.username, role: user.role })
}

function endSession(expected) {
  if (!isCurrent(expected)) return false
  rotateSession(null, null)
  return true
}

function patchUser(snapshot, nickname) {
  if (!snapshot?.userId || !isCurrent(snapshot)) return
  const record = readSession()
  if (record.user.nickname !== nickname) {
    writeSession({ ...record, user: { ...record.user, nickname } })
  }
}

/** 同页同步通知，跨页靠 storage。恢复焦点时也重验当前身份。 */
function onSessionChange(handler, revalidate) {
  let last = currentSession()
  const check = () => {
    const next = currentSession()
    if (sameSession(last, next)) return false
    last = next
    handler(next)
    return true
  }
  const onStorage = (event) => {
    if (event.key === null || event.key === SESSION_KEY || event.key === TOKEN_KEY) check()
  }
  const activate = () => {
    if (!check() && revalidate) revalidate(currentSession())
  }
  const onVisible = () => { if (document.visibilityState === 'visible') activate() }
  listeners.add(check)
  window.addEventListener('storage', onStorage)
  window.addEventListener('focus', activate)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    listeners.delete(check)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('focus', activate)
    document.removeEventListener('visibilitychange', onVisible)
  }
}

async function verifySession(snapshot, signal) {
  if (!snapshot?.token) {
    const error = new Error('请登录旅游账号')
    error.status = 401
    throw error
  }
  const account = await apiRequest('GET', '/api/v1/auth/me', { token: snapshot.token, signal })
  if (signal?.aborted || !isCurrent(snapshot)) return null
  if (!account?.user_id || !account.username || !account.role) throw new Error('无法确认旅游账号身份')
  if (!snapshot.userId || snapshot.userId !== account.user_id) {
    beginSession(snapshot.token, account, snapshot)
    return null
  }
  return account
}

/** 统一的鉴权请求：网络失败抛 network=true，HTTP 失败带 status。 */
async function apiRequest(method, path, options) {
  const opts = options || {}
  const headers = { 'Content-Type': 'application/json' }
  if (opts.token) headers.Authorization = 'Bearer ' + opts.token
  let res
  let text
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      cache: 'no-store',
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: opts.signal,
    })
    text = await res.text()
  } catch (error) {
    const failure = new Error('网络不可用')
    failure.network = true
    throw failure
  }
  let data = null
  try {
    data = text === '' ? null : JSON.parse(text)
  } catch (error) {
    data = { raw: text }
  }
  if (!res.ok) {
    const detail = data === null || data === undefined
      ? ''
      : (typeof data === 'string' ? data : (data.detail || data.message || data.error || ''))
    const failure = new Error(typeof detail === 'string' && detail !== '' ? detail : '请求失败（HTTP ' + res.status + '）')
    failure.status = res.status
    throw failure
  }
  return data
}



module.exports = { API_BASE, SESSION_KEY, apiRequest, beginSession, currentSession, endSession, isCurrent, onSessionChange, patchUser, verifySession }
    })

    __define("shared/handoff.js", function (module, exports, __require) {
/** 面板间只交接标识与会话代次。最近行程按已确认的游客账号分区。 */
const { currentSession, isCurrent } = __require('shared/api.js')

const PANEL_KEY = 'dsh.travel-client.active-panel.v1'
const TRIP_KEY = 'dsh.travel-client.trip.v2.'
const OPEN_KEY = 'dsh.travel-client.handoff-trip.v2'
const BUSY_KEY = 'dsh.travel-client.planning-busy.v2'

function read(key, storage) {
  try { return JSON.parse(window[storage].getItem(key)) } catch (error) { return null }
}

function write(key, value, storage) {
  try {
    if (value === null) window[storage].removeItem(key)
    else window[storage].setItem(key, JSON.stringify(value))
  } catch (error) { /* 浏览器禁用存储时仍可使用当前面板。 */ }
}

function matches(record, session) {
  return record?.userId === session.userId && record.generation === session.generation
}

function requestTripOpen(tripId, session) {
  if (!session?.userId || !isCurrent(session)) return false
  write(OPEN_KEY, { tripId, userId: session.userId, generation: session.generation }, 'sessionStorage')
  return true
}

function takeTripOpen(session) {
  if (!session?.userId || !isCurrent(session)) return null
  const record = read(OPEN_KEY, 'sessionStorage')
  write(OPEN_KEY, null, 'sessionStorage')
  return matches(record, session) ? record.tripId : null
}

function saveRecentTrip(session, trip) {
  if (!session?.userId || !isCurrent(session)) return
  const key = TRIP_KEY + encodeURIComponent(session.userId)
  write(key, trip?.id ? { ...trip, userId: session.userId } : null, 'localStorage')
}

function readRecentTrip(session) {
  if (!session?.userId || !isCurrent(session)) return null
  const record = read(TRIP_KEY + encodeURIComponent(session.userId), 'localStorage')
  return record?.userId === session.userId && record.id ? record : null
}

function setPlanningBusy(session, task, busy) {
  if (!session?.userId || !isCurrent(session)) return
  if (busy) {
    write(BUSY_KEY, { task, userId: session.userId, generation: session.generation }, 'localStorage')
  } else if (read(BUSY_KEY, 'localStorage')?.task === task) {
    write(BUSY_KEY, null, 'localStorage')
  }
}

function isPlanningBusy(session = currentSession()) {
  return Boolean(session.userId && isCurrent(session) && matches(read(BUSY_KEY, 'localStorage'), session))
}

/** 记住当前停在哪个游客端面板：刷新后据此恢复，而不是回到宿主的空白会话。 */
function rememberPanel(panelId) {
  try {
    window.sessionStorage.setItem(PANEL_KEY, String(panelId))
  } catch (error) {
    /* 忽略 */
  }
}

function readRememberedPanel() {
  try {
    return window.sessionStorage.getItem(PANEL_KEY) || ''
  } catch (error) {
    return ''
  }
}



module.exports = { isPlanningBusy, readRecentTrip, readRememberedPanel, rememberPanel, requestTripOpen, saveRecentTrip, setPlanningBusy, takeTripOpen }
    })

    __define("shared/html.js", function (module, exports, __require) {
/** HTML 转义与品牌标记。 */

const { P } = __require('shared/visual.js')

    function escapeHtml(text) {
      return String(text === undefined || text === null ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    }

    function markSvg() {
      return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round">' + P.compass + '</svg>'
    }




module.exports = { escapeHtml, markSvg }
    })

    __define("shared/ids.js", function (module, exports, __require) {
/** 插件身份与存储键。 */
const NS = 'travel-client'
const PANEL_ID = 'travel-client'
const MODE_KEY = 'dsh.travel-client.mode.v1'


module.exports = { MODE_KEY, NS, PANEL_ID }
    })

    __define("shared/visual.js", function (module, exports, __require) {
/** 基础视觉：全局样式、图标路径、程序化插画。纯函数，不依赖 React。 */

    const CSS = `
.tc-root{--y1:#FFD84D;--y2:#FFC300;--y3:#F5A800;--ysoft:#FFF8E0;--yline:#FFE6A0;
 --ink:#171A1F;--ink2:#4C525C;--ink3:#8A919B;--ink4:#B7BDC6;--line:#ECEEF1;--line2:#E2E5EA;
 --bg:#F6F7F9;--wht:#fff;--red:#F5483B;--green:#0FA968;--blue:#2C6BE0;
 --r-xl:24px;--r-lg:20px;--r-md:15px;
 --sh1:0 1px 2px rgba(23,26,31,.04),0 8px 22px rgba(23,26,31,.05);
 --sh2:0 2px 8px rgba(23,26,31,.06),0 18px 44px rgba(23,26,31,.09);
 position:relative;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;
 background:var(--bg);color:var(--ink);font-size:14px;line-height:1.6;
 font-family:-apple-system,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
 -webkit-font-smoothing:antialiased}
.tc-root *{box-sizing:border-box}
.tc-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
.tc-frame{max-width:1136px;margin:0 auto;padding:0 20px}
.tc-ic{display:inline-flex;width:1em;height:1em;line-height:0;vertical-align:-.125em;flex:none}
.tc-ic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

/* 顶栏 */
.tc-bar{position:sticky;top:0;z-index:20;background:var(--wht);border-bottom:1px solid var(--line)}
.tc-bar>.tc-frame{display:flex;align-items:center;gap:20px;height:58px;max-width:1136px}
.tc-brand{display:flex;align-items:center;gap:9px;flex:none}
.tc-mark{width:34px;height:34px;border-radius:12px;background:linear-gradient(150deg,var(--y1),var(--y3));
 display:flex;align-items:center;justify-content:center;color:#3A2A00;font-size:19px;box-shadow:0 5px 12px rgba(245,168,0,.3)}
.tc-name{font-size:17px;font-weight:800;letter-spacing:.4px}
.tc-sub2{font-size:10.5px;font-weight:700;color:#8A6A00;background:var(--ysoft);padding:2px 7px;border-radius:6px;letter-spacing:.3px}
.tc-search{width:300px;height:36px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;gap:7px;
 padding:0 14px;color:var(--ink3);font-size:13px;flex:none}
.tc-nav{display:flex;align-items:center;gap:20px;margin-left:auto;font-size:13.5px;color:var(--ink2);font-weight:500}
.tc-nav a{color:inherit;text-decoration:none;white-space:nowrap;cursor:pointer}
.tc-nav .tc-history-link{border:0;background:none;padding:0;font:inherit;color:inherit;white-space:nowrap;cursor:pointer}
.tc-nav .tc-history-link:hover{text-decoration:underline}
.tc-user{display:flex;align-items:center;gap:8px;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.tc-user:hover .tc-uname{color:var(--ink)}
.tc-user:focus-visible{outline:2px solid var(--y2);outline-offset:3px;border-radius:10px}
.tc-uname{font-weight:500}
.tc-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(145deg,#BFD4F5,#8FAEE0);
 color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}

/* 流程步进 */
.tc-flow{position:sticky;top:58px;z-index:19;background:rgba(246,247,249,.94);
 backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.tc-flow>.tc-frame{display:flex;align-items:center;gap:6px;height:52px;overflow-x:auto;scrollbar-width:none}
.tc-flow>.tc-frame::-webkit-scrollbar{display:none}
.tc-fstep{display:flex;align-items:center;gap:7px;height:32px;padding:0 12px 0 6px;border-radius:999px;
 background:transparent;color:var(--ink3);font-size:12.5px;font-weight:650;white-space:nowrap;cursor:pointer;border:0;font-family:inherit}
.tc-fstep i{width:20px;height:20px;border-radius:50%;background:#E7EAEE;color:#7A828C;font-size:11px;font-weight:800;
 font-style:normal;display:flex;align-items:center;justify-content:center}
.tc-fstep:hover{background:#EDEFF2}
.tc-fstep.on{background:var(--ink);color:#fff}
.tc-fstep.on i{background:var(--y2);color:#3A2A00}
.tc-fstep.done i{background:#E8F7F0;color:var(--green)}
.tc-fsep{width:18px;height:1.5px;background:var(--line2);flex:none}
.tc-flow .tc-hint2{margin-left:auto;font-size:11.5px;color:var(--ink4);white-space:nowrap;padding-left:10px}

/* 通用 */
.tc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 16px;
 border-radius:999px;font-size:13.5px;font-weight:650;background:#F1F3F5;color:var(--ink);
 white-space:nowrap;border:0;font-family:inherit;cursor:pointer}
.tc-btn.primary{background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;box-shadow:0 5px 14px rgba(245,168,0,.3)}
.tc-btn.line{background:#fff;border:1.4px solid var(--line2);color:var(--ink2)}
.tc-btn.ghost{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.5)}
.tc-btn.lg{height:46px;padding:0 24px;font-size:15px}
.tc-btn.sm{height:30px;padding:0 12px;font-size:12.5px}
.tc-btn:hover{filter:brightness(.97)}
.tc-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1)}
.t-h1{font-size:clamp(24px,2.6vw,31px);line-height:1.28;font-weight:800;letter-spacing:-.3px;margin:0}
.t-h2{font-size:20px;line-height:1.4;font-weight:780;letter-spacing:-.2px;margin:0}
.t-h3{font-size:16px;line-height:1.5;font-weight:720;margin:0}
.tc-lead{font-size:14px;line-height:1.72;color:var(--ink2);margin:0}
.tc-meta{font-size:12.5px;line-height:1.6;color:var(--ink3)}
.tc-eyebrow{display:inline-flex;align-items:center;gap:6px;height:27px;padding:0 11px;border-radius:999px;
 background:var(--ysoft);color:#8A6A00;font-size:12px;font-weight:700}
.tc-tag{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:7px;
 font-size:11px;font-weight:700;background:#F1F3F5;color:var(--ink2);white-space:nowrap}
.tc-tag.y{background:var(--ysoft);color:#8A6A00}
.tc-tag.g{background:#E8F7F0;color:#0B7F4F}
.tc-tag.b{background:#EDF3FE;color:#2559C4}
.tc-pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 13px;border-radius:999px;
 background:#F1F3F5;color:var(--ink2);font-size:12.5px;font-weight:650;border:0;font-family:inherit;cursor:pointer}
.tc-pill.on{background:var(--ink);color:#fff}
.tc-price{display:flex;align-items:baseline;gap:2px;color:var(--red);font-weight:800;font-variant-numeric:tabular-nums}
.tc-price .c{font-size:13px;font-weight:700}
.tc-price .n{font-size:24px;letter-spacing:-.6px}
.tc-price .u{font-size:12px;color:var(--ink3);font-weight:600;margin-left:3px}
.tc-sec{display:flex;align-items:flex-end;gap:12px;margin:26px 0 14px}
.tc-sec .more{margin-left:auto;font-size:12.5px;color:var(--ink3);display:flex;align-items:center;gap:4px}
.tc-art{position:relative;overflow:hidden;background:#E9EDF2}
.tc-art>svg{width:100%;height:100%;display:block}
.tc-scrim{position:absolute;inset:0;pointer-events:none}
.tc-scrim.t{background:linear-gradient(180deg,rgba(14,22,40,.42),rgba(14,22,40,.12) 40%,rgba(14,22,40,0) 64%)}
.tc-scrim.b{background:linear-gradient(0deg,rgba(16,20,28,.5),rgba(16,20,28,.12) 46%,rgba(16,20,28,0) 72%)}

/* 首页 */
.tc-hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;padding-top:22px}
.tc-hero-main{background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:26px 28px 22px}
.tc-hero-main .t-h1{margin:12px 0 8px}
.tc-hero-main .tc-lead{margin-bottom:16px;max-width:560px}
.tc-ask{position:relative;border:1.5px solid var(--line2);border-radius:var(--r-md);padding:12px 14px 44px;background:#FCFCFD}
.tc-ask-in{width:100%;border:0;background:transparent;font-size:14.5px;font-family:inherit;color:var(--ink);outline:none;padding:0}
.tc-ask-in::placeholder{color:var(--ink4)}
.tc-ask-tools{position:absolute;right:10px;bottom:8px;display:flex;align-items:center;gap:7px}
.tc-mini{width:28px;height:28px;border-radius:9px;background:#F1F3F5;color:var(--ink3);display:flex;
 align-items:center;justify-content:center;font-size:15px;border:0;cursor:pointer}
.tc-go{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;
 display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 5px 12px rgba(245,168,0,.32);border:0;cursor:pointer}
.tc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 2px}
.tc-chip{height:32px;padding:0 13px;border-radius:999px;background:var(--ysoft);color:#7E5F00;font-size:12.5px;
 font-weight:600;display:flex;align-items:center;gap:6px;border:0;font-family:inherit;cursor:pointer}
.tc-chip:hover{background:#FFF2C8}
.tc-conds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;gap:9px;align-items:end;
 margin-top:16px;padding-top:16px;border-top:1px dashed var(--line2)}
.tc-cond .k{font-size:11px;color:var(--ink3);font-weight:600;margin-bottom:5px}
.tc-cond .v{height:40px;border-radius:11px;background:#F6F7F9;display:flex;align-items:center;
 justify-content:space-between;padding:0 11px;font-size:13.5px;font-weight:650}
.tc-cond .v .tc-ic{font-size:13px;color:var(--ink4)}
.tc-fine{display:flex;align-items:center;gap:12px;margin-top:12px;font-size:11.5px;color:var(--ink3);flex-wrap:wrap}
.tc-fine i{width:3px;height:3px;border-radius:50%;background:var(--ink4);flex:none}
.tc-hero-side{position:relative;border-radius:var(--r-xl);overflow:hidden;box-shadow:var(--sh2);min-height:340px;background:#2B2F52}
.tc-hero-side .tc-art{position:absolute;inset:0}
.tc-side-txt{position:absolute;left:22px;top:20px;right:20px;color:#fff}
.tc-side-txt .k{font-size:10.5px;letter-spacing:2px;font-weight:700;opacity:.85}
.tc-side-txt .big{font-size:26px;font-weight:850;line-height:1.2;margin-top:7px;letter-spacing:-.4px;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.tc-side-txt .sm{font-size:11.5px;opacity:.92;margin-top:7px}
.tc-side-btm{position:absolute;left:22px;right:18px;bottom:18px;display:flex;align-items:center;gap:9px;color:#fff;font-size:11px}
.tc-dots{display:flex;gap:4px}
.tc-prod{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.tc-pcard{background:var(--wht);border-radius:var(--r-md);overflow:hidden;box-shadow:var(--sh1);cursor:pointer;
 transition:transform .16s ease,box-shadow .16s ease}
.tc-pcard:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.tc-pcard .tc-art{height:140px}
.tc-pcard .bd{padding:12px 13px 14px}
.tc-pcard .ttl{font-size:13.5px;font-weight:700;line-height:1.5;min-height:40px}
.tc-pcard .mt{font-size:11.5px;color:var(--ink3);margin-top:6px;display:flex;align-items:center;gap:5px}
.tc-pcard .rw{display:flex;align-items:flex-end;margin-top:8px}
.tc-pcard .sold{font-size:11px;color:var(--ink3);margin-left:auto;padding-bottom:3px}
.tc-dests{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:13px}
.tc-dcard{position:relative;border-radius:var(--r-md);overflow:hidden;height:112px;box-shadow:var(--sh1);cursor:pointer}
.tc-dcard .tc-art{position:absolute;inset:0}
.tc-dcard .lb{position:absolute;left:11px;bottom:9px;color:#fff;font-size:13.5px;font-weight:750;text-shadow:0 1px 8px rgba(0,0,0,.45)}
.tc-dcard .lb small{display:block;font-size:10.5px;font-weight:500;opacity:.9;margin-top:1px}

/* 规划中 */
.tc-crumb{display:flex;align-items:center;gap:8px;padding:14px 0 12px;font-size:12.5px;color:var(--ink3)}
.tc-crumb .k{color:var(--ink);font-weight:700}
.tc-crumb i{width:3px;height:3px;border-radius:50%;background:var(--ink4)}
.tc-plan{display:grid;grid-template-columns:minmax(0,1fr) 336px;gap:24px;align-items:start}
.tc-chat{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:20px 22px;
 display:flex;flex-direction:column;height:calc(100vh - 212px);min-height:380px;max-height:880px}
.tc-chat-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:6px;
 scrollbar-width:thin;scrollbar-color:#D8DCE2 transparent}
.tc-chat-scroll::-webkit-scrollbar{width:6px}
.tc-chat-scroll::-webkit-scrollbar-track{background:transparent}
.tc-chat-scroll::-webkit-scrollbar-thumb{background:#E3E7EC;border-radius:999px}
.tc-chat-scroll:hover::-webkit-scrollbar-thumb{background:#CFD5DD}
.tc-chat>.tc-dock{flex:none}
.tc-msg{display:flex;gap:10px;margin-bottom:16px}
.tc-cands{display:flex;flex-wrap:wrap;gap:8px;padding:0 0 6px 42px}
.tc-cands .tc-btn{height:32px;padding:0 14px;font-size:13px;background:var(--wht)}
.tc-cands .tc-btn:hover{border-color:var(--y2);color:var(--ink)}
.tc-msg .av2{width:32px;height:32px;border-radius:10px;flex:none;display:flex;align-items:center;justify-content:center;font-size:16px}
.tc-msg.ai .av2{background:linear-gradient(150deg,var(--y1),var(--y3));color:#3A2A00}
.tc-msg .bub{background:#F7F8FA;border-radius:4px 15px 15px 15px;padding:12px 14px;font-size:13.5px;line-height:1.72;max-width:520px}
.tc-msg.me{justify-content:flex-end}
.tc-msg.me .av2{background:linear-gradient(145deg,#BFD4F5,#8FAEE0);color:#fff;font-size:12px;font-weight:700;order:2}
.tc-msg.me .bub{background:#FFF7DE;border-radius:15px 4px 15px 15px;max-width:560px}
.tc-steps{background:#FBFBFC;border:1px solid var(--line);border-radius:var(--r-md);padding:14px 16px;margin:2px 0 16px}
.tc-step{display:flex;align-items:center;gap:10px;font-size:13px;padding:6px 0;color:var(--ink3)}
.tc-step .dt{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--line2);display:flex;align-items:center;
 justify-content:center;font-size:10px;flex:none;background:#fff;font-weight:700}
.tc-step.done{color:var(--ink2)}
.tc-step.done .dt{background:#E8F7F0;border-color:#B9E6D1;color:var(--green)}
.tc-step.now{color:var(--ink);font-weight:700}
.tc-step.now .dt{border-color:var(--y3);color:var(--y3)}
.tc-step .tm2{margin-left:auto;font-size:11.5px;color:var(--ink4);font-weight:500}
.tc-step .pg{margin-left:auto;width:84px;height:4px;border-radius:2px;background:#EDEFF2;overflow:hidden}
.tc-step .pg b{display:block;height:100%;width:62%;background:linear-gradient(90deg,var(--y1),var(--y3));border-radius:2px}
.tc-skel{display:grid;gap:10px}
.tc-skel .ln{display:flex;align-items:center;gap:10px}
.tc-skel .sq{width:60px;height:44px;border-radius:9px;background:#EFF1F4;flex:none}
.tc-skel .cl{flex:1;display:grid;gap:7px}
.tc-skel .bt{height:11px;border-radius:6px;background:#EFF1F4}
.tc-dock{margin-top:14px}
.tc-dock .bx{background:var(--wht);border-radius:999px;box-shadow:var(--sh2);height:52px;display:flex;align-items:center;gap:10px;padding:0 8px 0 18px}
.tc-dock .bx input{flex:1;border:0;background:transparent;outline:none;font-size:13.5px;font-family:inherit;color:var(--ink)}
.tc-dock .bx input::placeholder{color:var(--ink4)}
.tc-dock .go2{height:38px;padding:0 18px;border-radius:999px;background:linear-gradient(135deg,var(--y1),var(--y2));
 color:#3A2A00;font-size:13.5px;font-weight:700;display:flex;align-items:center;gap:5px;border:0;font-family:inherit;cursor:pointer}
.tc-aside{display:grid;gap:14px}
.tc-vcard{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:18px 20px}
.tc-vcard .hd{display:flex;align-items:center;gap:8px;margin-bottom:2px}
.tc-vcard .hd .t{font-size:14.5px;font-weight:750}
.tc-vcard .hd .tc-ic{font-size:16px;color:var(--y3)}
.tc-vcard .hd .tc-tag{margin-left:auto}
.tc-vitem{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px dashed var(--line)}
.tc-vitem:last-of-type{border-bottom:0}
.tc-ti{width:29px;height:29px;border-radius:9px;background:#F2F4F7;color:#5A6068;display:flex;
 align-items:center;justify-content:center;font-size:15px;flex:none}
.tc-vitem .nm{font-size:12.5px;font-weight:650;line-height:1.4}
.tc-vitem .sb{font-size:11px;color:var(--ink3);margin-top:2px}
.tc-vitem .pr{margin-left:auto;text-align:right;font-size:12.5px;font-weight:750;font-variant-numeric:tabular-nums}
.tc-st{font-size:10.5px;font-weight:700;margin-top:2px;display:flex;align-items:center;gap:3px;justify-content:flex-end}
.tc-st.ok{color:var(--green)}
.tc-st.warn{color:#C9821A}
.tc-vsum{display:flex;align-items:center;gap:7px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line);font-size:12px;color:var(--ink2)}
.tc-vcard .tc-btn{width:100%;margin-top:12px}
.tc-hint{background:#FFFBEC;border:1px solid var(--yline);border-radius:var(--r-md);padding:12px 14px;
 font-size:12px;line-height:1.7;color:#7E5F00;display:flex;gap:9px}
.tc-hint .tc-ic{font-size:15px;margin-top:1px}

/* 方案 */
.tc-phd{display:flex;align-items:flex-end;gap:14px;padding:18px 0 14px;flex-wrap:wrap}
.tc-phd .sb{font-size:12.5px;color:var(--ink3);padding-bottom:3px}
.tc-phd .sort{margin-left:auto;display:flex;gap:8px;align-items:center;padding-bottom:2px}
.tc-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(288px,1fr));gap:20px}
.tc-plan-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);overflow:hidden;
 position:relative;border:2px solid transparent;display:flex;flex-direction:column;cursor:pointer}
.tc-plan-card.on{border-color:var(--y2);box-shadow:0 4px 12px rgba(245,168,0,.14),0 20px 46px rgba(245,168,0,.16)}
.tc-plan-card .tc-art{height:158px}
.tc-plan-card .badge{position:absolute;right:12px;top:12px;height:24px;padding:0 10px;border-radius:7px;
 background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;font-size:11px;font-weight:800;
 display:flex;align-items:center;gap:4px;box-shadow:0 4px 10px rgba(245,168,0,.34)}
.tc-plan-card .bd{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}
.tc-plan-card .nm{font-size:16px;font-weight:780}
.tc-plan-card .ds{font-size:12px;color:var(--ink3);margin-top:5px}
.tc-plan-card ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}
.tc-plan-card li{display:flex;gap:8px;font-size:12.5px;line-height:1.55;color:var(--ink2)}
.tc-plan-card li .tc-ic{font-size:14px;color:var(--green);margin-top:1px}
.tc-inc{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.tc-tg{display:flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:7px;background:#F7F8FA;
 font-size:11px;color:var(--ink2);font-weight:600}
.tc-tg .tc-ic{font-size:12px;color:var(--ink3)}
.tc-pv{margin-top:auto;padding-top:14px;border-top:1px solid var(--line);display:flex;align-items:flex-end}
.tc-pv .tot{font-size:11px;color:var(--ink3);text-align:right;margin-left:auto;padding-bottom:3px;line-height:1.5}
.tc-pv .tot b{display:block;font-size:12.5px;color:var(--ink);font-variant-numeric:tabular-nums}
.tc-vr{display:flex;align-items:center;gap:5px;margin-top:10px;font-size:11px;color:var(--ink3)}
.tc-vr .tc-ic{font-size:12px;color:var(--green)}
.tc-plan-card .tc-btn{width:100%;margin-top:11px}
.tc-plan-card.on .tc-btn{background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;box-shadow:0 5px 14px rgba(245,168,0,.3)}
.tc-psum{margin:22px 0 30px}
.tc-psum .in2{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);padding:14px 20px;
 display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.tc-psum .sel{display:flex;align-items:center;gap:11px}
.tc-psum .sel .tc-art{width:52px;height:40px;border-radius:9px;flex:none}
.tc-psum .sel .n{font-size:13.5px;font-weight:750}
.tc-psum .sel .s{font-size:11.5px;color:var(--ink3);margin-top:2px}
.tc-psum .sp{flex:1}
.tc-psum .tt{text-align:right}
.tc-psum .tt .l{font-size:11px;color:var(--ink3)}
.tc-psum .tt .v{font-size:22px;font-weight:800;color:var(--red);font-variant-numeric:tabular-nums;letter-spacing:-.5px}

/* 路书 */
.tc-rb-hero{position:relative;height:236px;overflow:hidden;background:#1E2A3A}
.tc-rb-hero .tc-art{position:absolute;inset:0}
.tc-veil{position:absolute;inset:0;background:linear-gradient(90deg,rgba(12,18,28,.66),rgba(12,18,28,.32) 48%,rgba(12,18,28,.04))}
.tc-rb-hero .tc-frame{position:relative;height:100%;display:flex;align-items:flex-end;padding-bottom:44px;gap:16px;max-width:1136px}
.tc-rtitle{color:#fff;min-width:0}
.tc-rtitle .k{display:inline-flex;align-items:center;gap:6px;height:25px;padding:0 10px;border-radius:7px;
 background:rgba(255,255,255,.18);font-size:11px;font-weight:700;backdrop-filter:blur(6px)}
.tc-rtitle h1{font-size:clamp(22px,2.6vw,32px);font-weight:850;margin:10px 0 7px;letter-spacing:-.5px;text-shadow:0 2px 16px rgba(0,0,0,.35)}
.tc-facts{display:flex;align-items:center;gap:9px;font-size:12.5px;opacity:.94;flex-wrap:wrap}
.tc-facts i{width:3px;height:3px;border-radius:50%;background:rgba(255,255,255,.7);flex:none}
.tc-acts{margin-left:auto;display:flex;gap:8px;padding-bottom:4px;flex:none}
.tc-statbar{position:relative;margin-top:-34px;z-index:5}
.tc-statbar .in3{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);
 display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));padding:16px 6px}
.tc-stat{display:flex;align-items:center;gap:10px;padding:0 16px;border-right:1px solid var(--line)}
.tc-stat:last-child{border-right:0}
.tc-stat .ti2{width:32px;height:32px;border-radius:10px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:16px;flex:none}
.tc-stat .k{font-size:11px;color:var(--ink3);font-weight:600}
.tc-stat .v{font-size:14.5px;font-weight:780;margin-top:1px}
.tc-stat .v small{font-size:11px;font-weight:600;color:var(--ink3);margin-left:3px}
.tc-rb-body{display:grid;grid-template-columns:minmax(0,1fr) 332px;gap:24px;padding-top:20px;align-items:start}
.tc-daytabs{display:flex;gap:7px;margin-bottom:14px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.tc-daytabs::-webkit-scrollbar{display:none}
.tc-daytab{height:34px;padding:0 13px;border-radius:10px;background:var(--wht);box-shadow:var(--sh1);
 font-size:12.5px;font-weight:650;color:var(--ink2);display:flex;align-items:center;gap:6px;border:0;font-family:inherit;cursor:pointer;white-space:nowrap}
.tc-daytab.on{background:var(--ink);color:#fff}
.tc-daytab.on .d{color:var(--y1)}
.tc-daytab .d{font-size:10.5px;color:var(--ink3);font-weight:700}
.tc-day{background:var(--wht);border-radius:var(--r-md);box-shadow:var(--sh1);padding:16px 18px;margin-bottom:12px}
.tc-day .hd{display:flex;align-items:center;gap:9px;margin-bottom:12px;flex-wrap:wrap}
.tc-day .hd .dn{font-size:14.5px;font-weight:800}
.tc-day .hd .dd{font-size:11.5px;color:var(--ink3)}
.tc-day .hd .tc-tag{margin-left:auto}
.tc-tl{position:relative;padding-left:70px}
.tc-tl:before{content:"";position:absolute;left:56px;top:6px;bottom:8px;width:1.5px;background:var(--line2)}
.tc-tlrow{position:relative;padding-bottom:14px}
.tc-tlrow:last-child{padding-bottom:0}
.tc-tlrow .tm3{position:absolute;left:-70px;top:0;width:42px;text-align:right;font-size:11.5px;font-weight:750;
 color:var(--ink3);font-variant-numeric:tabular-nums}
.tc-tlrow .nd{position:absolute;left:-18px;top:4px;width:9px;height:9px;border-radius:50%;background:#fff;border:2.4px solid var(--y2)}
.tc-tlrow .ct{display:flex;gap:11px;align-items:flex-start}
.tc-tlrow .tc-art{width:76px;height:56px;border-radius:9px;flex:none}
.tc-tlrow .tx{flex:1;min-width:0}
.tc-tlrow .tt3{font-size:13px;font-weight:700;line-height:1.45}
.tc-tlrow .sb{font-size:11.5px;color:var(--ink3);margin-top:3px;line-height:1.6}
.tc-tlrow .rt{margin-left:auto;text-align:right;font-size:11.5px;color:var(--ink3);flex:none}
.tc-tlrow .rt b{display:block;color:var(--ink);font-size:12px;font-weight:700}
.tc-day-more{background:var(--wht);border-radius:var(--r-md);box-shadow:var(--sh1);padding:13px 18px;margin-bottom:10px;
 display:flex;align-items:center;gap:10px;color:var(--ink2);font-size:13px;font-weight:650;border:0;
 font-family:inherit;cursor:pointer;width:100%;text-align:left}
.tc-day-more:hover{box-shadow:var(--sh2)}
.tc-day-more .tc-ic{color:var(--ink3)}
.tc-day-more .tc-tag{margin-left:auto}
.tc-side{display:grid;gap:14px}
.tc-scard{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:18px 20px}
.tc-scard .hd{display:flex;align-items:center;gap:7px;margin-bottom:10px}
.tc-scard .hd .t{font-size:14.5px;font-weight:750}
.tc-scard .hd .tc-ic{font-size:15px;color:var(--y3)}
.tc-scard .hd .more{margin-left:auto;font-size:11.5px;color:var(--ink3)}
.tc-cost{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:8px 0;color:var(--ink2)}
.tc-cost .n{flex:1}
.tc-cost .v{font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;min-width:62px;text-align:right}
.tc-cost .sub{font-size:10.5px;color:var(--ink4);margin-left:auto}
.tc-costtot{display:flex;align-items:center;margin-top:4px;padding-top:12px;border-top:1px solid var(--line)}
.tc-costtot .l{font-size:12.5px;font-weight:700}
.tc-costtot .v{margin-left:auto;color:var(--red);font-weight:800;font-size:20px;font-variant-numeric:tabular-nums;letter-spacing:-.4px}
.tc-guide{display:flex;align-items:center;gap:11px}
.tc-guide .gv{width:42px;height:42px;border-radius:13px;background:linear-gradient(145deg,#F5D9B4,#DFAE79);
 color:#5C3A16;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}
.tc-guide .nm{font-size:13.5px;font-weight:750;display:flex;align-items:center;gap:5px}
.tc-guide .nm .tc-ic{font-size:12px;color:var(--y3)}
.tc-guide .sb{font-size:11px;color:var(--ink3);margin-top:2px}
.tc-car2{display:flex;align-items:center;gap:9px;margin-top:12px;padding:10px 11px;background:#F7F8FA;border-radius:10px;font-size:12px;color:var(--ink2)}
.tc-car2 .tc-ic{font-size:15px;color:var(--ink3)}
.tc-car2 .lp{margin-left:auto;font-weight:700;color:var(--ink);letter-spacing:.5px}
.tc-scard .tc-btn{width:100%;margin-top:11px}
.tc-tips{display:grid;gap:8px;font-size:12px;color:var(--ink2);line-height:1.6}
.tc-tips .it{display:flex;gap:7px}
.tc-tips .it .tc-ic{font-size:13px;color:var(--y3);margin-top:2px}
.tc-adjust{margin-top:4px}
.tc-adjust .bx{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);padding:12px 12px 12px 18px;
 display:flex;align-items:center;gap:10px}
.tc-adjust .bx input{flex:1;border:0;background:transparent;outline:none;font-size:13px;font-family:inherit;color:var(--ink);min-width:0}
.tc-adjust .bx input::placeholder{color:var(--ink4)}
.tc-qs{display:flex;gap:7px;margin-top:9px;flex-wrap:wrap}
.tc-q{height:28px;padding:0 11px;border-radius:999px;background:var(--wht);box-shadow:var(--sh1);
 font-size:12px;font-weight:600;color:var(--ink2);display:flex;align-items:center;gap:5px;border:0;font-family:inherit;cursor:pointer}
.tc-q .tc-ic{font-size:12px;color:var(--y3)}
.tc-q:hover{background:var(--ysoft);color:#7E5F00}

/* 分享 */
.tc-sh-head{display:flex;align-items:center;gap:10px;padding:14px 0;font-size:12.5px;color:var(--ink3)}
.tc-sh-head .rt{margin-left:auto;display:flex;align-items:center;gap:10px}
.tc-sh-col{width:min(720px,100%);margin:0 auto;padding-bottom:26px}
.tc-sh-card{background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);overflow:hidden}
.tc-sh-card .tc-art{height:230px}
.tc-sh-card .bd{padding:22px 26px 24px}
.tc-auth{display:flex;align-items:center;gap:9px;font-size:12px;color:var(--ink3)}
.tc-auth .gv{width:24px;height:24px;border-radius:8px;background:linear-gradient(150deg,var(--y1),var(--y3));
 color:#3A2A00;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}
.tc-sh-card h1{font-size:clamp(20px,2.2vw,25px);font-weight:850;line-height:1.35;margin:10px 0 7px;letter-spacing:-.3px}
.tc-sh-meta{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink3);flex-wrap:wrap}
.tc-sh-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:16px;
 padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.tc-sh-stat{display:flex;align-items:center;gap:8px}
.tc-sh-stat .ti3{width:28px;height:28px;border-radius:9px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:14px;flex:none}
.tc-sh-stat .k{font-size:10px;color:var(--ink3);font-weight:600}
.tc-sh-stat .v{font-size:12.5px;font-weight:750;margin-top:1px}
.tc-hl{display:grid;gap:9px;margin-top:16px}
.tc-hl .it{display:flex;gap:9px;font-size:13px;line-height:1.65;color:var(--ink2)}
.tc-hl .it .n{width:19px;height:19px;border-radius:6px;background:var(--ysoft);color:#8A6A00;font-size:10.5px;
 font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;margin-top:1px}
.tc-hair{height:1px;background:var(--line);margin:16px 0}
.tc-sh-day{display:grid;margin-top:6px}
.tc-sh-day .d{display:flex;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line);font-size:12.5px}
.tc-sh-day .d:last-child{border-bottom:0}
.tc-sh-day .d .k{width:46px;flex:none;font-weight:750;color:var(--ink)}
.tc-sh-day .d .v{color:var(--ink2);line-height:1.6}
.tc-sh-price{display:flex;align-items:flex-end;gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid var(--line);flex-wrap:wrap}
.tc-sh-price .l{font-size:11.5px;color:var(--ink3);line-height:1.6}
.tc-sh-price .tc-btn{margin-left:auto}
.tc-sh-foot{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:11.5px;color:var(--ink3)}
.tc-sh-foot .qr{width:48px;height:48px;border-radius:9px;background:var(--wht);box-shadow:var(--sh1);
 display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--ink);flex:none}
.tc-sh-foot .cp{margin-left:auto;display:flex;gap:7px}

/* 空状态（待开发入口） */
.tc-scroll-center{display:flex;flex-direction:column}
.tc-slim{display:flex;align-items:center;justify-content:flex-start;gap:9px;height:56px;flex:none;width:100%;align-self:stretch}
.tc-slim .tc-crumb2{font-size:12.5px;color:var(--ink3)}
.tc-slim .tc-crumb2 b{color:var(--ink);font-weight:700}
.tc-empty-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:24px 20px 64px}
.tc-empty{text-align:center;max-width:460px}
.tc-empty-art{width:92px;height:92px;margin:0 auto 20px;border-radius:30px;font-size:44px;
 background:linear-gradient(150deg,var(--y1),var(--y3));display:flex;align-items:center;justify-content:center;
 color:#3A2A00;box-shadow:0 14px 34px rgba(245,168,0,.28)}
.tc-empty-art .tc-ic{width:1em;height:1em}
.tc-empty h1{margin:10px 0 8px}
.tc-empty .tc-lead{margin:0 auto 16px}
.tc-empty .tc-tag{height:26px;font-size:12px;padding:0 12px}
.tc-empty-acts{margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}

/* 表单 / 进度 / 提示 */
.tc-sel{flex:1;min-width:0;border:0;background:transparent;font:inherit;color:inherit;outline:none;appearance:none;cursor:pointer}
.tc-prog{display:flex;align-items:center;gap:10px;margin-top:6px;font-size:12px;color:var(--ink3)}
.tc-prog-bar{flex:1;height:6px;border-radius:3px;background:#EDEFF2;overflow:hidden}
.tc-prog-bar b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--y1),var(--y3));transition:width .3s ease}
.tc-err{display:flex;gap:8px;align-items:flex-start;background:#FFF1F0;border:1px solid #FFD6D2;border-radius:12px;
 padding:11px 13px;font-size:12.5px;line-height:1.6;color:#B42318;margin:4px 0 12px}
.tc-err .tc-ic{font-size:15px;margin-top:1px}
.tc-warn{display:flex;gap:8px;align-items:flex-start;background:#FFFBEC;border:1px solid #FFE6A0;border-radius:12px;
 padding:11px 13px;font-size:12px;line-height:1.65;color:#7E5F00;margin-top:14px}
.tc-warn .tc-ic{font-size:14px;margin-top:2px}
.tc-banner{max-width:1136px;margin:10px auto 0;padding:9px 14px;border-radius:11px;font-size:12.5px;
 display:flex;align-items:center;gap:9px;line-height:1.5}
.tc-banner.err{background:#FFF1F0;border:1px solid #FFD6D2;color:#B42318}
.tc-banner.ok{background:#E9F7F0;border:1px solid #B9E6D1;color:#0B7F4F}
.tc-banner.info{background:#FFF8E0;border:1px solid #FFE6A0;color:#7A5A00}
.tc-banner .tc-btn{margin-left:auto}
.tc-banner .tc-btn + .tc-btn{margin-left:6px}
.tc-textarea{width:100%;border:1.4px solid var(--line2);border-radius:12px;padding:10px 12px;font:inherit;
 font-size:13px;line-height:1.65;color:var(--ink);background:#FCFCFD;outline:none;resize:vertical;margin-top:10px}
.tc-textarea:focus{border-color:var(--y3)}
.tc-btnrow{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
.tc-adjust-card{padding:20px 22px;align-self:start}
.tc-role{font-size:10px;font-weight:700;color:#8A6A00;background:var(--ysoft);padding:1px 5px;border-radius:4px;margin-left:4px}
.tc-login{background:var(--white);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:28px 26px;max-width:380px;
 margin:0 auto;text-align:center}
.tc-login .tc-empty-art{margin-bottom:16px}
.tc-login .tc-lead{margin-bottom:16px}
.tc-input{width:100%;height:42px;border:1.4px solid var(--line2);border-radius:11px;background:#FCFCFD;
 padding:0 12px;font:inherit;font-size:14px;color:var(--ink);outline:none;margin-bottom:10px}
.tc-input:focus{border-color:var(--y3)}
.tc-login .tc-btn{width:100%;margin-top:4px}
.tc-login .tc-meta{margin-top:12px;font-size:11.5px}
.tc-ready{background:#F7FBF8;border:1px solid #CFEBDA;border-radius:14px;padding:14px 16px;margin:6px 0 12px}
.tc-ready-t{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:750;color:#0B7F4F}
.tc-ready-t .tc-ic{font-size:15px}
.tc-ready .tc-btn{margin-top:10px}
.tc-ready-actions{display:flex;flex-wrap:wrap;gap:8px}
.tc-chat .tc-msg .bub{white-space:normal;word-break:break-word}
.tc-dock .bx input:disabled{color:var(--ink4)}

@media (max-width:1080px){
 .tc-hero{grid-template-columns:minmax(0,1fr)}
 .tc-hero-side{min-height:220px}
 .tc-prod{grid-template-columns:repeat(3,minmax(0,1fr))}
 .tc-dests{grid-template-columns:repeat(4,minmax(0,1fr))}
 .tc-plan{grid-template-columns:minmax(0,1fr)}
 .tc-aside{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
 .tc-rb-body{grid-template-columns:minmax(0,1fr)}
 .tc-side{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
}
@media (max-width:820px){
 .tc-bar>.tc-frame{height:auto;padding-top:8px;padding-bottom:8px;flex-wrap:wrap;gap:10px}
 .tc-flow{position:static}
 .tc-search{display:none}
 .tc-nav{gap:14px;font-size:12.5px}
 .tc-prod{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tc-dests{grid-template-columns:repeat(3,minmax(0,1fr))}
 .tc-conds{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tc-conds .tc-btn{grid-column:1/-1}
 .tc-msg .bub{max-width:100%}
 .tc-stat{border-right:0}
 .tc-acts{display:none}
 .tc-rb-hero{height:200px}
}

/* ---------- 规划失败卡（三个入口共用） ---------- */
.tc-fail{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;
 padding:22px 20px 20px;border-radius:16px;background:var(--ysoft);border:1px solid var(--yline)}
.tc-fail-art{width:118px;height:144px;margin-bottom:2px}
.tc-fail-title{margin:0;font-size:17px;font-weight:700;color:var(--ink)}
.tc-fail-detail{margin:0;font-size:13px;line-height:1.6;color:var(--ink3);max-width:360px}
.tc-fail-acts{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;justify-content:center}
.tc-fail-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
 clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.tc-fail.inline{margin-top:12px}
.tc-fail-wrap{margin-top:14px}

/* ---------- 方案确认：完整行程预览 ---------- */
.tc-plan-open{width:100%;margin-top:10px;justify-content:center}
.tc-pv-layer{position:fixed;inset:0;z-index:60}
.tc-pv-mask{position:absolute;inset:0;background:rgba(17,24,39,.45);backdrop-filter:blur(2px)}
.tc-pv-sheet{position:absolute;inset:24px;overflow-y:auto;overscroll-behavior:contain;
 background:var(--bg);border-radius:18px;box-shadow:0 24px 70px rgba(15,23,42,.28)}
.tc-pv-sheet .tc-rb-hero{border-radius:18px 18px 0 0}
.tc-pv-sheet .tc-acts{align-items:center;gap:10px}
.tc-pv-sheet .tc-acts .tc-tag{margin-right:2px}
@media (max-width:900px){.tc-pv-sheet{inset:10px}}
`

    const P = {
      search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
      compass: '<circle cx="12" cy="12" r="9"/><path d="m14.6 9.4-1.7 3.7-3.5 1.5 1.7-3.7z"/>',
      sparkle: '<path d="M12 3.5 13.7 9 19 10.5 13.7 12 12 17.5 10.3 12 5 10.5 10.3 9z"/><path d="M18.5 15.5 19.2 18l2.3.7-2.3.7-.7 2.4-.7-2.4-2.3-.7 2.3-.7z"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 11.5a3 3 0 0 0 0-6"/><path d="M17.6 20c0-2.6-.9-4.4-2.6-5.5"/>',
      wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
      pin: '<path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
      plane: '<path d="m21 3-8.4 18-2.1-6.6L3.9 12z"/>',
      hotel: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M8 8V5.5h8V8M4 14h16"/>',
      car: '<path d="M4 16h16"/><path d="m5.5 16 1.5-5.2h10L18.5 16"/><circle cx="8" cy="18.4" r="1.5"/><circle cx="16" cy="18.4" r="1.5"/>',
      ticket: '<path d="M4 8.2A2.2 2.2 0 0 1 6.2 6h11.6A2.2 2.2 0 0 1 20 8.2a2.2 2.2 0 0 0 0 4.4v1.2a2.2 2.2 0 0 0 0 4.4A2.2 2.2 0 0 1 17.8 20H6.2A2.2 2.2 0 0 1 4 17.8V8.2z"/><path d="M9.5 9v6" stroke-dasharray="2 2"/>',
      map: '<path d="M9 3 4 5v16l5-2 6 2 5-2V3l-5 2-6-2z"/><path d="M9 3v16M15 5v16"/>',
      share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>',
      download: '<path d="M12 3.5v12M6.5 10.5 12 16l5.5-5.5"/><path d="M4 20h16"/>',
      chevdown: '<path d="m6 9.5 6 6 6-6"/>',
      chevright: '<path d="m9 6 6 6-6 6"/>',
      arrowleft: '<path d="m14 6-6 6 6 6"/>',
      check: '<path d="m4.5 12.5 5 5L20 7"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.8 2.3"/>',
      heart: '<path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6c0 4.8-7 9.4-7 9.4z"/>',
      star: '<path d="m12 3.6 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10.1l6.1-.9z"/>',
      qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h.01"/>',
      link: '<path d="M10.5 13.5a3.8 3.8 0 0 0 5.4 0l2.4-2.4a3.8 3.8 0 0 0-5.4-5.4L11.5 7"/><path d="M13.5 10.5a3.8 3.8 0 0 0-5.4 0L5.7 12.9a3.8 3.8 0 0 0 5.4 5.4l1.4-1.4"/>',
      wand: '<path d="M15 3.5 16.2 8l4.3 1.2-4.3 1.2L15 15l-1.2-4.6L9.5 9.2 13.8 8z"/><path d="m4 20 6.5-6.5"/>',
      route: '<circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="6" r="2.6"/><path d="M6 15.4V9.6A3.6 3.6 0 0 1 9.6 6H15"/>',
      camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.6"/><path d="m9 7 1.2-2.4h3.6L15 7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4 5.2 18.8"/>',
      shield: '<path d="M12 3.2 19 6v6.2c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
      file: '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5"/>',
      message: '<path d="M4 5.5h16v10.8H9.4L4 20z"/>',
      bell: '<path d="M12 3.4a5 5 0 0 1 5 5v4l2 3H5l2-3v-4a5 5 0 0 1 5-5z"/><path d="M10 18.4a2 2 0 0 0 4 0"/>',
      cup: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9.5h2a2.2 2.2 0 0 1 0 4.4h-2"/>',
      utensils: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M16 3c-1.5 1.5-2 3.5-2 5.5 0 1.5 1 2.5 2 2.5V21h0V3z"/>',
      alert: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 9.5v5M12 17.4h.01"/>',
      refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.5V10h-5.4"/>',
      moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
      city: '<path d="M4 20V9l5-2v13M9 20V13l5-2v9M14 20V8l6 2v10"/><path d="M4 20h16"/>',
      leaf: '<path d="M5 19c0-8 5.5-13 14-13 0 8.5-5 13-13 13z"/><path d="M5 19c2.5-4 5.5-6.5 9-8"/>',
      bed: '<path d="M3 18v-8h13a4 4 0 0 1 4 4v4"/><path d="M3 14h17M6.5 10V8h4v2"/>',
      road: '<path d="M8 21 10.5 3M16 21 13.5 3"/><path d="M12 6v2M12 11v2M12 16v2"/>',
      user: '<circle cx="12" cy="8" r="3.8"/><path d="M5 20.6c0-3.7 3.1-6.6 7-6.6s7 2.9 7 6.6"/>',
      phone: '<rect x="6.6" y="2.6" width="10.8" height="18.8" rx="3"/><path d="M10.6 18.7h2.8"/>',
      idcard: '<rect x="2.8" y="5" width="18.4" height="14" rx="2.6"/><circle cx="8.4" cy="11" r="2.1"/><path d="M5.4 16.2c0-1.7 1.4-2.9 3-2.9s3 1.2 3 2.9M14 10h4M14 13.4h3"/>',
      logout: '<path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M17 8.5 20.5 12 17 15.5M20 12h-8"/>',
      gift: '<rect x="3.4" y="9" width="17.2" height="11.6" rx="2"/><path d="M2.6 9h18.8v3.2H2.6zM12 9v11.4"/><path d="M12 9c-3.6 0-5-1-5-2.6A2 2 0 0 1 9 4.4C10.8 4.4 12 9 12 9zM12 9c3.6 0 5-1 5-2.6a2 2 0 0 0-2-2c-1.8 0-3 4.6-3 4.6z"/>',
      edit: '<path d="M4.5 19.5h4L19 9l-4-4L4.5 15.5z"/><path d="m14 6 4 4"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>'
    }

    function ic(name) {
      return '<span class="tc-ic"><svg viewBox="0 0 24 24">' + (P[name] || '') + '</svg></span>'
    }

    /* ---------- 程序化封面插画 ---------- */
    const PAL = {
      1: { sky: ['#FFE7C4', '#FFC299'], sun: '#FFAE5C', far: '#E9CBE8', mid: '#B990D3', near: '#7B5EA8', water: '#C4A7DF', wf: '#F2DFEF' },
      2: { sky: ['#E9F6F2', '#C0E2D9'], sun: '#FFE9A8', far: '#BCDBD5', mid: '#8CC0B7', near: '#4E8B84', water: '#ABD4CD', wf: '#E1F1ED' },
      3: { sky: ['#DFF0FF', '#B2D7FF'], sun: '#FFF3BC', far: '#AECBF0', mid: '#7FA9DE', near: '#3E6DAC', water: '#A2C9F2', wf: '#E4F1FF' },
      4: { sky: ['#FFF0D8', '#FFD099'], sun: '#FF9F45', far: '#EACBA1', mid: '#C8985F', near: '#8A6240', water: '#F0D5B0', wf: '#FFE9CE' },
      5: { sky: ['#EDF8E5', '#C6E9BA'], sun: '#FFE47A', far: '#ADD5A3', mid: '#7DB671', near: '#4C8747', water: '#A9D29A', wf: '#E2F4D9' },
      6: { sky: ['#FEEADA', '#F6C9AB'], sun: '#FFB27A', far: '#E7B99B', mid: '#C58F6C', near: '#8A6248', water: '#E8C1A3', wf: '#FCE6D3' },
      7: { sky: ['#FFEDCB', '#F7C68C'], sun: '#FF9A3C', far: '#E0B07C', mid: '#B07C48', near: '#75502C', water: '#E5C293', wf: '#FFF1D9' }
    }
    const SCENES = {
      chengdu: ['mountain', 2], sanya: ['coast', 3], dali: ['lake', 1], yili: ['forest', 5],
      qinghai: ['lake', 3], lijiang: ['town', 6], xinjiang: ['mountain', 4], banner: ['mountain', 3],
      hero: ['mountain', 3], chengdu2: ['mountain', 5], shanghai: ['town', 1], me: ['mountain', 7]
    }
    let sceneUid = 0

    function ridge(w, h, base, amp, freq, seed, waves) {
      const yAt = (x) => {
        let v = 0
        for (let k = 0; k < waves; k += 1) v += Math.sin(x * freq * (1 + k * 1.9) + seed * (k + 1) * 1.6) / (k + 1)
        return base - v * amp
      }
      const step = Math.max(6, w / 90)
      const pts = []
      for (let x = -40; x <= w + 40; x += step) pts.push([x, yAt(x)])
      let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1)
      for (let i = 1; i < pts.length; i += 1) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1)
      return { yAt, d: d + 'L' + (w + 40) + ' ' + h + 'L-40 ' + h + 'Z' }
    }

    function scene(kind, pal, seed, w, h) {
      const p = PAL[pal] || PAL[2]
      const f = 400 / w
      const u = Math.min(w, h)
      const uid = (sceneUid += 1)
      const skyId = 'tcsk' + uid
      const watId = 'tcwt' + uid
      let o = '<defs><linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset="1" stop-color="' + p.sky[1] + '"/></linearGradient>' +
        '<linearGradient id="' + watId + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + p.water + '"/><stop offset="1" stop-color="' + p.wf + '"/></linearGradient></defs>'
      o += '<rect width="' + w + '" height="' + h + '" fill="url(#' + skyId + ')"/>'

      const sx = w * (0.2 + (seed % 4) * 0.13)
      const sy = h * 0.22
      const sr = u * 0.085
      o += '<circle cx="' + sx + '" cy="' + sy + '" r="' + (sr * 1.9).toFixed(1) + '" fill="' + p.sun + '" opacity=".14"/>'
      o += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr.toFixed(1) + '" fill="' + p.sun + '" opacity=".82"/>'
      o += '<g fill="#fff" opacity=".5"><ellipse cx="' + (w * 0.76) + '" cy="' + (h * 0.15) + '" rx="' + (w * 0.09) + '" ry="' + (h * 0.022) + '"/>' +
        '<ellipse cx="' + (w * 0.68) + '" cy="' + (h * 0.12) + '" rx="' + (w * 0.05) + '" ry="' + (h * 0.018) + '"/>' +
        '<ellipse cx="' + (w * 0.3) + '" cy="' + (h * 0.09) + '" rx="' + (w * 0.07) + '" ry="' + (h * 0.018) + '"/></g>'

      if (kind === 'coast') {
        o += '<path d="' + ridge(w, h, h * 0.5, h * 0.05, 0.006 * f, seed + 2, 3).d + '" fill="' + p.far + '"/>'
        o += '<rect y="' + (h * 0.53) + '" width="' + w + '" height="' + (h * 0.47) + '" fill="url(#' + watId + ')"/>'
        o += '<rect y="' + (h * 0.53) + '" width="' + w + '" height="2" fill="#fff" opacity=".4"/>'
        for (let i = 0; i < 6; i += 1) {
          o += '<rect x="' + (w * (0.05 + i * 0.16)) + '" y="' + (h * (0.62 + (i % 3) * 0.09)) + '" width="' +
            (w * (0.05 + i * 0.012)) + '" height="2" rx="1" fill="#fff" opacity=".38"/>'
        }
        o += '<path d="M' + (w * 0.74) + ' ' + (h * 0.53) + 'q' + (w * 0.05) + ' ' + (-h * 0.05) + ' ' + (w * 0.11) + ' 0z" fill="' + p.mid + '" opacity=".55"/>'
        o += '<g stroke="#fff" stroke-width="1.8" fill="none" opacity=".75"><path d="M' + (w * 0.24) + ' ' + (h * 0.3) +
          'q' + (w * 0.018) + ' ' + (-h * 0.016) + ' ' + (w * 0.036) + ' 0"/><path d="M' + (w * 0.31) + ' ' + (h * 0.25) +
          'q' + (w * 0.014) + ' ' + (-h * 0.013) + ' ' + (w * 0.028) + ' 0"/></g>'
      } else if (kind === 'mountain') {
        const far = ridge(w, h, h * 0.5, h * 0.11, 0.012 * f, seed, 3)
        o += '<path d="' + far.d + '" fill="' + p.far + '"/>'
        for (let n = 0; n < 5; n += 1) {
          const cx0 = w * (0.08 + n * 0.21)
          const py0 = far.yAt(cx0)
          const ww = w * 0.055
          o += '<path d="M' + (cx0 - ww) + ' ' + (py0 + h * 0.045) + 'L' + cx0 + ' ' + py0 + 'L' + (cx0 + ww) + ' ' + (py0 + h * 0.045) +
            'L' + (cx0 + ww * 0.35) + ' ' + (py0 + h * 0.03) + 'L' + cx0 + ' ' + (py0 + h * 0.042) + 'L' + (cx0 - ww * 0.4) + ' ' + (py0 + h * 0.028) +
            'Z" fill="#fff" opacity=".85"/>'
        }
        o += '<path d="' + ridge(w, h, h * 0.585, h * 0.085, 0.017 * f, seed + 3.1, 3).d + '" fill="' + p.mid + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.7, h * 0.06, 0.024 * f, seed + 5.7, 3).d + '" fill="' + p.near + '"/>'
      } else if (kind === 'lake') {
        o += '<path d="' + ridge(w, h, h * 0.47, h * 0.1, 0.013 * f, seed, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.56, h * 0.06, 0.02 * f, seed + 2.4, 3).d + '" fill="' + p.mid + '"/>'
        o += '<rect y="' + (h * 0.62) + '" width="' + w + '" height="' + (h * 0.38) + '" fill="url(#' + watId + ')"/>'
        o += '<rect y="' + (h * 0.62) + '" width="' + w + '" height="2.5" fill="#fff" opacity=".38"/>'
        o += '<g fill="' + p.wf + '" opacity=".5"><rect x="' + (w * 0.1) + '" y="' + (h * 0.7) + '" width="' + (w * 0.22) + '" height="2.4" rx="1.2"/>' +
          '<rect x="' + (w * 0.46) + '" y="' + (h * 0.76) + '" width="' + (w * 0.3) + '" height="2.4" rx="1.2"/>' +
          '<rect x="' + (w * 0.24) + '" y="' + (h * 0.85) + '" width="' + (w * 0.16) + '" height="2.4" rx="1.2"/></g>'
        const bx = w * 0.66
        const by = h * 0.7
        const bh = h * 0.09
        o += '<g><path d="M' + bx + ' ' + by + 'h' + (w * 0.07) + 'l' + (-w * 0.012) + ' ' + (h * 0.03) + 'h' + (-w * 0.046) + 'z" fill="#FBF6EC"/>' +
          '<path d="M' + (bx + w * 0.022) + ' ' + by + 'v' + (-bh) + 'l' + (w * 0.028) + ' ' + bh + 'z" fill="#fff" opacity=".95"/></g>'
      } else if (kind === 'town') {
        o += '<path d="' + ridge(w, h, h * 0.46, h * 0.06, 0.01 * f, seed + 1, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.55, h * 0.04, 0.016 * f, seed + 4, 3).d + '" fill="' + p.mid + '"/>'
        const rows = [
          { y: 0.6, col: p.mid, op: 0.9, n: 5, wd: 0.15 },
          { y: 0.74, col: p.near, op: 0.92, n: 4, wd: 0.2 },
          { y: 0.9, col: p.near, op: 1, n: 3, wd: 0.28 }
        ]
        rows.forEach((r, ri) => {
          for (let j = 0; j < r.n; j += 1) {
            const hw = w * r.wd
            const hx = w * (j * (1 / r.n)) + (ri % 2 ? w * 0.04 : 0)
            const ry = h * r.y
            const rh = h * 0.12
            o += '<g opacity="' + r.op + '">' +
              '<path d="M' + hx + ' ' + ry + 'l' + (hw / 2) + ' ' + (-rh * 0.62) + 'l' + (hw / 2) + ' ' + (rh * 0.62) + 'z" fill="' + r.col + '"/>' +
              '<rect x="' + hx + '" y="' + ry + '" width="' + hw + '" height="' + (rh * 0.9) + '" fill="' + r.col + '"/>' +
              '<g fill="#FFE9AE" opacity=".85">' +
              '<rect x="' + (hx + hw * 0.24) + '" y="' + (ry + rh * 0.26) + '" width="' + (hw * 0.14) + '" height="' + (rh * 0.2) + '" rx="1"/>' +
              '<rect x="' + (hx + hw * 0.58) + '" y="' + (ry + rh * 0.26) + '" width="' + (hw * 0.14) + '" height="' + (rh * 0.2) + '" rx="1"/></g></g>'
          }
        })
      } else {
        o += '<path d="' + ridge(w, h, h * 0.49, h * 0.09, 0.014 * f, seed, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.59, h * 0.06, 0.019 * f, seed + 2.8, 3).d + '" fill="' + p.mid + '"/>'
        const tn = Math.round(w / 20)
        for (let t = 0; t < tn; t += 1) {
          const tx2 = (t + 0.5) * (w / tn)
          const th2 = h * (0.13 + (t % 4) * 0.035)
          const ty2 = h * (0.72 + (t % 3) * 0.03)
          o += '<path d="M' + tx2 + ' ' + ty2 + 'l' + (w / tn * 0.42) + ' ' + (-th2) + ' ' + (w / tn * 0.42) + ' ' + th2 +
            'z" fill="' + (t % 2 ? p.near : p.mid) + '" opacity=".95"/>'
        }
        o += '<rect y="' + (h * 0.88) + '" width="' + w + '" height="' + (h * 0.12) + '" fill="' + p.near + '" opacity=".35"/>'
      }
      return o
    }

    function art(name, w, h) {
      const cfg = SCENES[name] || ['mountain', 2]
      const seed = (name.charCodeAt(0) % 7) + 1
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' + scene(cfg[0], cfg[1], seed, w, h) + '</svg>'
    }

    /* ===================== 旅游服务 API ===================== */



module.exports = { CSS, P, PAL, SCENES, art, ic }
    })

    __define("shell/index.js", function (module, exports, __require) {
﻿/** 宿主装配层：把智能规划与个人中心装成一个 DSH 插件。只有这里持有 ctx。 */
const { markSvg } = __require('shared/html.js')
const { CSS, ic } = __require('shared/visual.js')
const { NS, PANEL_ID } = __require('shared/ids.js')
const { createSidebarUi } = __require('shell/ui.js')
const { createClientMode, createClientModeButton } = __require('shell/mode.js')
const { createPlanningPanel } = __require('planning/panel.js')
const { createProfilePanel } = __require('profile/panel.js')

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
function createPlugin(React) {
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



module.exports = { createPlugin }
    })

    __define("shell/mode.js", function (module, exports, __require) {
/** 游客端模式：注册三个面板、开关按钮、与侧栏皮肤联动。 */

const { OWNER_ID, claimSidebarOwner, createSidebarSkin, onSidebarOwner, readSidebarOwner, releaseSidebarOwner } = __require('shell/sidebar.js')
const { NS } = __require('shared/ids.js')
const { isCurrent } = __require('shared/api.js')
const { readRememberedPanel, requestTripOpen } = __require('shared/handoff.js')
const { MODE_CSS, forgetLegacyMode, readMode, writeMode } = __require('shell/ui.js')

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

    function createClientModeButton(React, ui) {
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



module.exports = { createClientMode, createClientModeButton }
    })

    __define("shell/sidebar.js", function (module, exports, __require) {
/** 侧栏皮肤（只留本插件入口）与两个旅游模式的互斥协议。 */

const { SIDEBAR_CSS } = __require('shell/ui.js')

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



module.exports = { OWNER_ID, SIDEBAR_OWNER_KEY, claimSidebarOwner, createSidebarSkin, onSidebarOwner, readSidebarOwner, releaseSidebarOwner }
    })

    __define("shell/ui.js", function (module, exports, __require) {
/** 侧栏视觉：模式开关样式、入口整行卡片、品牌位、模式读写。 */

const { CSS, P } = __require('shared/visual.js')
const { MODE_KEY } = __require('shared/ids.js')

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
    function createSidebarUi(React) {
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




module.exports = { MODE_CSS, SIDEBAR_CSS, createSidebarUi, forgetLegacyMode, readMode, writeMode }
    })

    return __require('entry.js').factory(hostRequire)
  },
})
