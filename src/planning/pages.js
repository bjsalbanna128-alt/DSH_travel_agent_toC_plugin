/** 规划流程的页面片段（返回 HTML 字符串，无 React）。 */

import { API_BASE, WEB_BASE } from './http.js'
import { money } from './model.js'
import { allowedTargets } from './nav.js'
import { failureCardHtml } from './failure.js'
import { dialogStart } from './dialog.js'
import { P, art, ic } from '../shared/visual.js'
import { escapeHtml } from '../shared/html.js'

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


export { topbar, flowBar, pageHome, pageClarify, pageProposal, pageBook, pagePlanPreview, pageShare }
