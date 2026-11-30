/** 规划链路的失败卡：分类、文案与同一份视图（HTML 字符串，React 和纯字符串入口共用）。
 *
 *  只有「请求失败」才用这张卡。表单校验（空输入、缺目的地）、主动取消、登录检查
 *  仍然走各自的既有提示，不在这里出现。
 */

import { MASCOT_FAIL_SVG } from './mascot.js'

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

export {
  FAIL_OFFLINE, FAIL_TIMEOUT, FAIL_INTERRUPTED, FAIL_CLARIFY, FAIL_PLAN, FAIL_ADJUST, FAIL_CONFIRM,
  FAIL_TITLE, FAIL_DETAIL,
  isNetworkError, isBusinessError, classifyFailure, buildFailure, failureCardHtml,
}
