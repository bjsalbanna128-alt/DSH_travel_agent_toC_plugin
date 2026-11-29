/** 面板间只交接标识与会话代次。最近行程按已确认的游客账号分区。 */
import { currentSession, isCurrent } from './api.js'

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

export { requestTripOpen, takeTripOpen, saveRecentTrip, readRecentTrip, setPlanningBusy, isPlanningBusy, rememberPanel, readRememberedPanel }
