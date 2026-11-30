/** 智能规划的登录和注册卡片，由面板负责请求和会话。 */
import { markSvg } from '../shared/html.js'
import { CSS, ic } from '../shared/visual.js'

const ACCESS_CSS = `
.tc-access .tc-empty-wrap{flex:1 0 auto}
.tc-access .tc-login{width:100%;box-sizing:border-box}
.tc-access .tc-access-register{max-width:448px;text-align:left}
.tc-access-register .tc-empty-art{width:52px;height:52px;border-radius:16px;font-size:27px;margin:0 0 15px}
.tc-access-register .tc-lead{margin:4px 0 16px}
.tc-access-field{display:block;margin-bottom:8px}
.tc-access-field>span{display:block;margin:0 0 5px;color:var(--ink2);font-size:12px;font-weight:700}
.tc-access-register .tc-input{margin:0}
.tc-access-switch{margin:14px 0 0;text-align:center;font-size:12.5px;color:var(--ink3)}
.tc-access-link{padding:2px 3px;border:0;background:none;color:#6e5000;font:inherit;font-weight:750;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.tc-access-link:disabled{opacity:.6;cursor:default}
.tc-access-status{margin:0 0 12px;padding:8px 10px;border-radius:9px;background:#eaf6ef;color:#1e6845;font-size:12.5px}
.tc-access-register .tc-err{text-align:left;margin:10px 0}
@media(max-width:520px){.tc-access .tc-login{padding:22px 18px}.tc-access-register .tc-empty-art{margin-bottom:10px}}
`

export function registrationError(fields) {
  const { username, email, emailInvalid, password, confirmation } = fields
  if (Array.from(username).length < 2 || Array.from(username).length > 50) return '用户名需为 2–50 个字符'
  if (!email || emailInvalid) return '请输入有效的邮箱地址'
  if (Array.from(password).length < 6) return '密码至少 6 个字符'
  if (new TextEncoder().encode(password).length > 72) return '密码过长，请减少字符后再试'
  if (password !== confirmation) return '两次输入的密码不一致'
  return ''
}

export function createAccessPage(React) {
  const h = React.createElement

  function registerField(label, name, options) {
    return h('label', { className: 'tc-access-field' },
      h('span', null, label),
      h('input', { className: 'tc-input', name, required: true, ...options }))
  }

  return function AccessPage(props) {
    const {
      apiBase, register, busy, error, success, loginUsername, userInput, passInput,
      onLogin, onRegister, onSwitch,
    } = props
    return h('section', { className: 'tc-root tc-access', 'aria-label': '游客端' },
      h('style', null, CSS + ACCESS_CSS),
      h('div', { className: 'tc-scroll tc-scroll-center' },
        h('div', { className: 'tc-frame tc-slim' },
          h('div', { className: 'tc-brand' },
            h('div', { className: 'tc-mark', dangerouslySetInnerHTML: { __html: markSvg() } }),
            h('div', { className: 'tc-name' }, '智游'),
            h('span', { className: 'tc-sub2' }, 'AI 定制旅行'))),
        h('div', { className: 'tc-empty-wrap' },
          h('div', { className: register ? 'tc-login tc-access-register' : 'tc-login' },
            h('div', { className: 'tc-empty-art', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: ic('compass') } }),
            h('h1', { className: 't-h1' }, register ? '注册旅游账号' : '连接旅游服务'),
            h('p', { className: 'tc-lead' }, register ? '创建游客账号，开始规划你的旅行。' : '面板要调用后端的真实规划服务，先登录。'),
            success && !register ? h('p', { className: 'tc-access-status', role: 'status' }, success) : null,
            h('form', {
              key: register ? 'register' : 'login',
              noValidate: true,
              'aria-busy': busy,
              onSubmit: register ? onRegister : (event) => { event.preventDefault(); onLogin() },
            },
            register
              ? h(React.Fragment, null,
                registerField('用户名', 'username', { autoComplete: 'username', placeholder: '2–50 个字符', autoFocus: true }),
                registerField('邮箱', 'email', { type: 'email', autoComplete: 'email', placeholder: 'name@example.com' }),
                registerField('密码', 'password', { type: 'password', autoComplete: 'new-password', placeholder: '至少 6 个字符' }),
                registerField('确认密码', 'confirmation', { type: 'password', autoComplete: 'new-password', placeholder: '再次输入密码' }))
              : h(React.Fragment, null,
                h('input', { className: 'tc-input', ref: userInput, name: 'username', defaultValue: loginUsername,
                  placeholder: '用户名', 'aria-label': '用户名', autoComplete: 'username' }),
                h('input', { className: 'tc-input', ref: passInput, name: 'password', type: 'password',
                  placeholder: '密码', 'aria-label': '密码', autoComplete: 'current-password' })),
            error ? h('div', { className: 'tc-err', role: 'alert' }, error) : null,
            h('button', { type: 'submit', className: 'tc-btn primary lg', disabled: busy },
              register ? (busy ? '注册中…' : '注册') : (busy ? '登录中…' : '登录'))),
            h('p', { className: 'tc-access-switch' },
              register ? '已有账号？' : '还没有账号？',
              h('button', { type: 'button', className: 'tc-access-link', disabled: busy, onClick: onSwitch },
                register ? '立即登录' : '立即注册')),
            register ? null : h('p', { className: 'tc-meta' }, '服务地址 ' + apiBase)))))
  }
}
