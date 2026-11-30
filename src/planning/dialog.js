/** Adopt the server's dialog snapshot and use its exact version when starting. */

export function acceptDialogReply(current, reply, threadId) {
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

export function dialogStart(dialog, busy) {
  if (busy || !dialog || dialog.action !== 'ready' || !dialog.planning_summary) return null
  return { thread_id: dialog.thread_id, turn: dialog.turn }
}

export function draftReplacementConflict(error) {
  const detail = error?.detail
  if (error?.status !== 409 || !['draft_exists', 'draft_changed'].includes(detail?.code)) return null
  const { draft } = detail
  if (detail.code === 'draft_changed' && draft === null) return detail
  if (typeof draft?.id !== 'string' || !draft.id || !Number.isInteger(draft.version) || draft.version < 1) return null
  return detail
}

export function renderFormMessage(form) {
  const parts = []
  if (form.departure_city) parts.push('从' + form.departure_city + '出发')
  if (form.destination) parts.push('去' + form.destination)
  if (form.travel_time) parts.push(form.travel_time + '出发')
  if (form.days) parts.push('玩' + form.days + '天')
  if (form.adults) parts.push('共' + form.adults + '人')
  if (form.budget_total) parts.push(form.budget_total === 'unlimited' ? '预算不限' : '整趟预算' + form.budget_total + '元')
  return parts.join('，')
}
