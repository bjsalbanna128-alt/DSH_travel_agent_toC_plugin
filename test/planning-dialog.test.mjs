import assert from 'node:assert/strict'
import test from 'node:test'
import { acceptDialogReply, dialogStart, renderFormMessage } from '../src/planning/dialog.js'
import { pageClarify } from '../src/planning/pages.js'

const trip = { destination: '成都', departure_city: '北京', travel_time: '2026-12-01', days: 3,
  traveler_count: 2, budget_kind: 'unlimited', preferences: ['美食'] }
const ready = { action: 'ready', thread_id: 'chat', turn: 1, segment_start_turn: 1, pending: [],
  message: '要不要一起看看美食', missing_fields: [], travel_request: trip,
  planning_summary: '从北京到成都，2026年12月1日，共2人，预算不限' }

test('只用已确认版本启动，拒绝在途时点击及迟到或串线程的回复', () => {
  const accepted = acceptDialogReply(null, ready, 'chat')
  assert.deepEqual(dialogStart(accepted, false), { thread_id: 'chat', turn: 1 })
  assert.equal(dialogStart(accepted, true), null)
  assert.throws(() => acceptDialogReply(accepted, ready, 'chat'))
  assert.throws(() => acceptDialogReply(null, ready, 'other'))
  const paused = acceptDialogReply(accepted, { ...ready, turn: 2, action: 'ask', planning_summary: null,
    pending: [{ field: 'intent', reason: 'adjust_or_restart' }] }, 'chat')
  assert.equal(dialogStart(paused, false), null)
  const html = pageClarify({ dialog: paused })
  assert.match(html, /待确认：调整还是重开/)
  assert.doesNotMatch(html, /data-act="plan-from-dialog"/)
  assert.match(pageClarify({ dialog: ready, busy: true }), /data-act="plan-from-dialog" disabled/)
})

test('就绪卡采用服务端摘要，重开标注新一趟但保留旧消息', () => {
  const html = pageClarify({ dialog: ready, chat: [{ role: 'user', text: '旧内容' },
    { role: 'ai', text: '<新一轮>', newTrip: true }] })
  assert.match(html, /从北京到成都，2026年12月1日，共2人，预算不限/)
  assert.match(html, /出发日期 2026年12月1日/)
  assert.match(html, /偏好 美食/)
  assert.match(html, /旧内容[\s\S]*新一趟旅行[\s\S]*&lt;新一轮&gt;/)
})

test('开场表单只提交主动选过的条件', () => {
  assert.equal(renderFormMessage({}), '')
  assert.equal(renderFormMessage({ destination: '成都', budget_total: 'unlimited' }), '去成都，预算不限')
  assert.equal(renderFormMessage({ departure_city: '北京', adults: '1', travel_time: '2026-12-01' }),
    '从北京出发，2026-12-01出发，共1人')
})
