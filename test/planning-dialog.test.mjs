import assert from 'node:assert/strict'
import test from 'node:test'
import { acceptDialogReply, dialogStart, draftReplacementConflict, renderFormMessage } from '../src/planning/dialog.js'
import { apiPlan } from '../src/planning/http.js'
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

test('没听清的轮次不推进 turn，可以原样重发', () => {
  const first = acceptDialogReply(null, { ...ready, turn: 0, clarify: { settled: false, reason: 'unclear' } }, 'chat')
  assert.equal(first.turn, 0)
  const second = acceptDialogReply(first, { ...ready, turn: 1, action: 'ask', planning_summary: null,
    clarify: { settled: true } }, 'chat')
  assert.equal(second.turn, 1)
  assert.throws(() => acceptDialogReply(first, { ...ready, turn: 3 }, 'chat'))
})

test('连续没听懂时渲染候选，点一下就是一条消息', () => {
  const reply = { ...ready, turn: 1, action: 'ask', planning_summary: null,
    candidates: ['目的地是舟山', '出发地是舟山'] }
  const snapshot = acceptDialogReply(null, reply, 'chat')
  assert.deepEqual(snapshot.candidates, ['目的地是舟山', '出发地是舟山'])
  const html = pageClarify({ dialog: snapshot })
  assert.match(html, /data-act="say" data-text="目的地是舟山"/)
  assert.match(html, /data-act="say" data-text="出发地是舟山"/)
  assert.doesNotMatch(pageClarify({ dialog: { ...snapshot, candidates: [] } }), /data-act="say"/)
})

test('对话区固定高度并内部滚动，输入框留在卡片底部', () => {
  const html = pageClarify({ dialog: ready, chat: [{ role: 'user', text: '你好' }] })
  assert.match(html, /class="tc-chat-scroll" data-chat-scroll/)
  // 输入框在滚动区之外，紧跟滚动区结束之后
  assert.match(html, /data-chat-scroll>[\s\S]*?<\/div><div class="tc-dock">/)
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

test('SSE 的草稿冲突保留后端原因与草稿摘要，并提供明确选择', async (t) => {
  const detail = { code: 'draft_exists', message: '已有待确认草稿', draft: { id: 'old', version: 3, title: '<原草稿>' } }
  t.mock.method(globalThis, 'fetch', async () => Response.json({ detail }, { status: 409 }))
  await assert.rejects(apiPlan({ dialog_ref: dialogStart(ready, false) }, 'token', () => {}), (error) => {
    assert.equal(error.message, detail.message)
    assert.deepEqual(draftReplacementConflict(error), detail)
    return true
  })

  const html = pageClarify({ dialog: ready, draftConflict: detail, chat: [{ role: 'user', text: '保留这次对话' }] })
  assert.match(html, /保留这次对话[\s\S]*需求已齐/)
  assert.match(html, /&lt;原草稿&gt;[\s\S]*新草稿生成成功后/)
  assert.match(html, /data-act="continue-conflicting-draft">继续原草稿/)
  assert.match(html, /data-act="replace-conflicting-draft">同意替换并开始/)
  assert.match(html, /data-act="dismiss-draft-conflict">暂不开始/)
  assert.doesNotMatch(html, /data-act="plan-from-dialog"/)
  assert.match(pageClarify({ dialog: ready, draftConflict: { ...detail, code: 'draft_changed' }, busy: true }),
    /待确认草稿已变化[\s\S]*data-act="replace-conflicting-draft" disabled/)
})

test('草稿消失可重新开始，其他冲突不能当作替换同意', () => {
  const detail = { code: 'draft_changed', message: '原草稿已不在待确认状态', draft: null }
  assert.deepEqual(draftReplacementConflict({ status: 409, detail }), detail)
  const html = pageClarify({ dialog: ready, error: detail.message, draftConflict: detail })
  assert.match(html, /原草稿已不在待确认状态[\s\S]*data-act="plan-from-dialog"/)
  assert.doesNotMatch(html, /data-act="replace-conflicting-draft"/)
  assert.equal(draftReplacementConflict({ status: 409, detail: '旅行条件已更新' }), null)
  assert.equal(draftReplacementConflict({ status: 409, detail: { code: 'draft_exists', draft: { id: 'old' } } }), null)
})
