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

export { API_BASE, SESSION_KEY, apiRequest, currentSession, isCurrent, beginSession, endSession, onSessionChange, patchUser, verifySession }
