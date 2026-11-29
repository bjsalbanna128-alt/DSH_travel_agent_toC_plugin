/**
 * 规划顶栏用户区：只显示「头像首字母 + 昵称」，点击进个人中心；以及首页不再有条件表单。
 * 运行：node test/planning-topbar.test.cjs
 */
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const PAGES = pathToFileURL(path.join(__dirname, '..', 'src', 'planning', 'pages.js')).href

let pass = 0
let fail = 0
function check(name, ok, extra) {
  if (ok) pass += 1
  else { fail += 1; console.log('FAIL ' + name + (extra === undefined ? '' : ' → ' + extra)) }
}

;(async () => {
  const P = await import(PAGES)
  const text = (html) => String(html).replace(/<[^>]*>/g, ' ')

  /* ===== 顶栏：昵称优先、无角色标签、可点进个人中心 ===== */
  const withNick = P.topbar({ username: 'user1', nickname: '111', role: 'tourist' })
  check('显示昵称而不是登录名', text(withNick).indexOf('111') >= 0, text(withNick).slice(0, 80))
  check('不再显示登录名', text(withNick).indexOf('user1') < 0)
  check('不显示角色标签', text(withNick).indexOf('tourist') < 0)
  check('头像取账号首字母', withNick.indexOf('<span class="tc-av">U</span>') >= 0)
  check('用户区可点进个人中心', withNick.indexOf('data-act="open-me"') >= 0)
  check('用户区有无障碍名称', withNick.indexOf('aria-label="打开个人中心"') >= 0)

  const noNick = P.topbar({ username: 'user1', role: 'tourist' })
  check('没昵称时退回登录名', text(noNick).indexOf('user1') >= 0, text(noNick).slice(0, 80))

  check('历史行程只保留接入前的静态文字', withNick.includes('<a>历史行程</a>') &&
    !withNick.includes('data-act="history"'))
  check('保留我的消息与订单', withNick.indexOf('我的消息') >= 0 && withNick.indexOf('我的订单') >= 0)

  /* ===== 首页：只保留聊天触发 ===== */
  const home = P.pageHome()
  check('首页仍有聊天入口', home.indexOf('data-ask') >= 0 && home.indexOf('data-act="start"') >= 0)
  check('首页去掉快捷条件表单', home.indexOf('tc-conds') < 0 && home.indexOf('发送所选条件') < 0)
  check('首页不再有条件下拉', home.indexOf('data-field=') < 0)
  check('保留场景 chips', home.indexOf('data-act="fill"') >= 0)

  console.log('\nPASS ' + pass + ' / FAIL ' + fail)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => { console.error(e); process.exit(1) })
