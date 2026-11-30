/** 旅游服务 HTTP/SSE 客户端与本机存储。 */

import { API_BASE } from '../shared/api.js'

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

export {
  API_BASE, WEB_BASE,
  apiCall, apiLogin, apiRegister, apiGetTrip, apiStream, apiPlan, apiClarify, apiDecide,
  CLARIFY_TIMEOUT_MS, STREAM_TIMEOUT_MS, armWait, timeoutError,
}
