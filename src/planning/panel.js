/** 智能规划面板组件。React 由宿主注入，本模块不自带。 */

import { API_BASE, WEB_BASE, apiCall, apiClarify, apiDecide, apiGetTrip, apiLogin, apiPlan, apiRegister } from './http.js'
import { createAccessPage, registrationError } from './access.js'
import { tripView } from './model.js'
import { flowBar, pageBook, pageClarify, pageHome, pagePlanPreview, pageProposal, pageShare, topbar } from './pages.js'
import { fakeProgress, haltSteps, initialPlanning, planningReduce } from './steps.js'
import { isPlanningBusy, readRecentTrip, rememberPanel, saveRecentTrip, setPlanningBusy, takeTripOpen } from '../shared/handoff.js'
import { beginSession, currentSession, endSession, isCurrent, onSessionChange, patchUser, verifySession } from '../shared/api.js'
import { FAIL_INTERRUPTED, buildFailure, classifyFailure } from './failure.js'
import { createPlanningView } from './view.js'
import { createHomeRecommendations } from './recommendations.js'
import { canNavigate, isConfirmedTrip } from './nav.js'
import { acceptDialogReply, dialogStart, draftReplacementConflict, renderFormMessage } from './dialog.js'
import { CSS, art, ic } from '../shared/visual.js'

export function createPlanningPanel(deps) {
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
