# travel-client · 游客端

游客端（C 端）旅游链路，作为 DSH Web 的一个主面板：**登录 → 首页对话入口 → 规划中（真实 Agent 事件流）→ 方案确认 → 行程路书 → 分享页**。
数据来自本机的 travel-agent 后端（FastAPI，`http://127.0.0.1:8000`），不是演示数据。

## 接的后端

| 用途 | 接口 |
|---|---|
| 登录 | `POST /api/v1/auth/login` → `access_token` |
| 校验登录态 | `GET /api/v1/auth/me` |
| 触发规划 | `POST /api/v1/trips/stream`（SSE：`agent_start` / `agent_done` / `approval_required` / `error`） |
| 确认 / 调整 | `POST /api/v1/trips/resume`（`action: approve \| adjust` + `version` + `feedback` + `thread_id`） |
| 回查行程 | `GET /api/v1/trips/{trip_id}` |

- token 存 `localStorage['dsh.travel-client.token.v1']`；登出即清除。
- `API_BASE` / `WEB_BASE` 是 `client.js` 顶部的两个常量，换端口改这里。
- 行程 ID / thread_id / version 存 `localStorage['dsh.travel-client.trip.v1']`，面板切走再回来会 `GET /trips/{id}` 回查并提示「继续查看」。
- 后端已对 `http://127.0.0.1:3180` 放行 CORS，所以面板直接 fetch，没有宿主代理。

## 五页与真实数据

| 页面 | 数据来源 |
|---|---|
| 首页 | 五个下拉（目的地/出发地/天数/人数/预算）+ 一句话 → `travel_request` + `query`；推荐位仍是静态营销数据 |
| 规划中 | 逐条渲染 SSE 事件；`supervisor` 合并成「分析规划策略 · 第 N 轮」；进度条用事件里的 `progress` |
| 方案确认 | `approval_required` 的 `data`（行程）+ 后端给的 `question`；确认走 `approve`，提交意见走 `adjust` |
| 行程路书 | `itinerary.day_plans`：景点/路线/午晚餐/住宿/当天提示；费用由票价、人均、房价、城际区间实时算 |
| 分享页 | 同一份数据 + 网页版链接 `http://localhost:5173/trip/{id}` |

**诚实边界**：这一单数据里门票与酒店价是 0（后端 `overall_tips` 明说没检索到可预订库存），所以费用明细显示「待询」「免票 / 待询」，不做假数。司导车辆后端暂无联动接口，这一版没放。

## 开关与入口


- 侧边栏底部新增一个 **游客端** 按钮（`sidebar.footer.action`，排在「旅游经营模式」下面）。
- **默认关闭**：关闭时侧边栏与 DSH 原样一致，没有任何游客入口。
- 打开后注册**三个** `sidebar.panellist` 入口，并默认进入第一个：

| 入口 | 面板 id | 状态 |
|---|---|---|
| 智能规划 | `travel-client` | 完整链路（下面五步） |
| 行程路书 | `travel-book` | 待开发占位页 |
| 个人中心 | `travel-me` | 待开发占位页 |

- 再点一次开关会注销三个入口并回到会话；开关状态存在当前浏览器（`dsh.travel-client.mode.v1`），重启 DSH 后恢复。
- 占位页上有一个「去智能规划」按钮，可以直接跳到第一个入口。

### 旅游模式下的侧栏皮肤

打开开关时，侧栏会被收敛成「只有这三个入口」：

| 隐藏的东西 | 怎么隐藏的 |
|---|---|
| 新会话行 | `[class*="_newSessionRow"]` |
| 工作区 / 会话列表 | `[class*="_regionArea"]` |
| 更多菜单 | `[class*="_moreAnchor"]` |
| 其他插件的面板行（待复核订单 / 插件 / 自动化任务…） | 在 `[class*="_panelList"]` 里按 `button[aria-label]` 白名单过滤 |

- **保留**：品牌行、我们的三个入口、侧栏底部的两个开关、以及「设置」（留作退路）。
- 关闭开关时按 `data-tc-hidden` 原样恢复，不残留样式。
- 类名用 `[class*="_xxx"]` 匹配：DSH 的 CSS Modules 会给每个类名加哈希前缀（本机是 `hHd-Xa_`），版本升级后前缀会变但后缀稳定，所以只匹配后缀。
- **安全失败**：如果一个列表里找不到我们任何一个入口（说明结构和预期不同），那段逻辑直接跳过，不会误伤别的面板行。
- 这套隐藏逻辑依赖 DSH 侧栏当前的结构（`_panelList` 的每个子元素是一行，行内第一个带 `aria-label` 的按钮就是入口名）。DSH 大改侧栏结构时需要复核。

### 入口的「大图标 + 说明」是怎么做出来的

DSH 的面板入口只允许「图标 + 一行文字」：图标组件渲染在 `_panelGlyph` 里，文字由宿主另渲染。所以：

1. 图标组件（`entryCard()`）直接返回**整行内容**：32px 彩色图标块 + 标题 + 一句说明；
2. 注入 `SIDEBAR_CSS`，把宿主的 `_panelTitle` 隐藏、让 `_panelGlyph` 占满整行、行高自动；
3. 侧栏收起成 rail 时（`_collapsed`）自动只留图标块，隐藏文字。

同时接管了两个单占位品牌槽：`sidebar.brand.mark` → 黄色罗盘方块，`sidebar.brand.name` → 「智游 · AI 定制旅行」。
关闭模式时两者都会注销，左上角恢复成 DSH 自己的标识。

> 注意：品牌行本身还是宿主的新建会话按钮，所以点「智游」会新建一个会话（会退出旅游模式）。要彻底禁掉得改宿主，插件层做不到。




## 五个页面

面板顶部有一条**流程步进条**，五步就是五页，点哪一步跳哪一页（已走过的步骤显示 ✓）：

| 步骤 | 内容 | 覆盖清单项 |
|---|---|---|
| ① 首页 | 对话入口、灵感 chip、出发地/天数/人数/预算四项条件、为你推荐、热门目的地 | 智能规划入口 |
| ② 规划中 | 对话流 + 四步进度、右侧价库校验面板（价格/余位/可取消、库存告警） | 价库校验 |
| ③ 方案确认 | 三档方案对比卡（推荐档高亮）、人均与总价、锁价说明、底部汇总条 | 方案确认 |
| ④ 行程路书 | 封面 + 五格概览、天级 tab、时间轴日程、费用明细、司导车辆、出行提醒、AI 调整 | 行程总览/路线日程/司导车辆/费用明细/AI 调整 |
| ⑤ 分享页 | 720 单列、四格速览、三条亮点、每日安排、人均起价、二维码与分享动作 | 分享 |

## 可交互的部分

- 流程步进条跳页；首页「开始规划」、规划中「继续生成方案」、方案确认「确认方案，生成路书」、路书「分享」都能串起整条链路。
- 路书页的 **D1–D5 tab 是真的在切天**：每天 3–5 个节点，其余天折叠成可点的一行。
- 方案确认页 **点卡片切换选中**，底部合计会跟着变。
- 首页灵感 chip 点击会把文案填进输入框。

## 数据与边界

- 全部是**演示数据**（成都 5 天 4 晚一整套），写死在 `DAYS` / `PLANS` / `COSTS` / `PRODUCTS` 里，没有后端、没有模型调用。
- 除开关状态外不写 `localStorage`，刷新面板回到首页。
- 布局是流式的：`--w` 实质上是 `max-width:1136px`，在 1080 / 820 两个断点折成单列与双列，所以缩窄 DSH 面板不会挤坏。

## 文件

| 文件 | 作用 |
|---|---|
| `cordis.patch.yml` | bundle patch，插入 `travel-client` 一行 |
| `index.js` | 宿主侧（无宿主行为） |
| `client.js` | 浏览器侧：设计令牌 CSS、图标、SVG 插画、五个页面、流程状态、开关 |
| `locale/*.json` | 插件管理器的标题/描述/详情文档 |
| `docs/` | 详情文档与预览图 |
| `icon.svg` | 插件市场图标，同时内联给底部按钮用 |

`client.js` 里有一段 `/* ==PURE-BEGIN== */ … /* ==PURE-END== */`，是完全不依赖 React 的纯函数（CSS、图标、插画、五个页面的 HTML 构造器）。改设计只动这段；要脱离 DSH 单独预览时，把它切出来加个 `new Function` 就能渲染，仓库外的 `实训/_preview/render.cjs` 就是这么做的。

## 已知限制

- 面板里的顶栏（logo / 搜索 / 历史行程 / 我的订单 / user1）是设计稿自带的，和 DSH 侧栏并存。若之后要更像原生功能，删掉 `topbar()` 与对应 CSS 即可。
- 没有接 `travel` MCP（报价、路书生成都在 `travel-mcp` 那边）；接的时候把 `DAYS`/`PLANS`/`COSTS` 换成工具返回值即可，页面结构不用动。

---

## 从源码构建

`client.js` 是**构建产物**，不要直接改；业务代码在 `src/`。

```
src/
├── entry.js            插件入口：向宿主取一次 React，交给 shell 组装
├── shell/
│   ├── index.js         装配层：三个面板、侧栏入口、语言、模式、卸载清理（唯一持有 ctx）
│   ├── mode.js          游客端模式开关 + 面板注册 + 与侧栏皮肤联动
│   ├── sidebar.js       侧栏皮肤（只留本插件入口）与两个旅游模式的互斥协议
│   └── ui.js            侧栏视觉：模式开关样式、入口整行卡片、品牌位
├── planning/            智能规划（不导入个人中心）
│   ├── http.js          旅游服务 HTTP/SSE + 本机存储
│   ├── model.js         行程数据 → 页面视图的纯映射
│   ├── pages.js         首页/澄清/规划中/方案确认/路书/分享的 HTML 片段
│   └── panel.js         规划面板组件（React 由宿主注入）
├── profile/             个人中心（不导入规划）
│   ├── data.js          样例、视图适配、loadProfileOverview、脱敏与金额口径
│   ├── style.js         个人中心专用 CSS
│   └── panel.js         个人中心面板组件（只通过 onOpenPlan 回调去规划）
└── shared/
    ├── visual.js        基础样式、图标路径、程序化插画
    ├── html.js          escapeHtml / markSvg
    └── ids.js           插件 ID 与存储键
```

依赖方向单向：`shell → planning | profile → shared`。两个功能模块互不导入。

### 构建

```bash
cd plugins/travel-client
node build.mjs          # 生成 client.js
node build.mjs --check  # 只校验 client.js 是否与 src 一致（CI 用）
```

**为什么不用 esbuild**：本机无外网、npm registry 不可达，装不了打包工具。`build.mjs` 是仓库内的零依赖构建器，只支持本插件实际用到的 ESM 子集（单行 `import {..} from './x.js'`、`export function/const/class`、`export {..}`），遇到其它写法会**直接报错**而不是产出坏包。产物是单文件、无代码分块，React 由宿主工厂 `hostRequire('react')` 提供，不内嵌。

### 测试

```bash
node test/profile-data.test.cjs    # 94 项：视图适配、未知/零、金额精度、未读角标
node test/profile-render.test.cjs  # 34 项：首帧加载态、换数据源、渲染与回调
node test/bundle-load.test.cjs     # 15 项：构建产物能被宿主加载、三个面板注册、两面板可渲染
# 或
npm test
```

渲染测试用极简 React 替身驱动组件（不需要 jsdom / 浏览器）；数据源通过 `createProfilePanel({ React, provider })` 注入。

### 回退

重构前的单文件版本保留为 `client.baseline.js`（不随包分发）。需要回退时：

```bash
copy client.baseline.js client.js
```

### 干净包加载（发布前应做）

1. 只把 `package.json` 的 `files` 列出的内容（`package.json` 本身必带）复制到临时目录；
2. 新建一个隔离的 `DSH_HOME`，`profiles/web/package.json` 里把 `travel-client` 指向该目录（`link:`），`dsh.profile.bundles` 加上它；
3. `DSH_HOME=<临时目录> node <DSH>/lib/bin.js plugin --profile web install`；
4. `DSH_HOME=<临时目录> node <DSH>/lib/bin.js web --port 3183 --no-open`，用打印出来的带 token 的 URL 打开；
5. 验收：侧栏出现「游客端」，打开后三个入口、个人中心离线渲染、规划面板显示登录页、「行程路书」仍是占位，关闭模式后入口消失。

### 模式记忆（进入 DSH 的默认状态）

游客端开关按**会话**记忆，不写 `localStorage`：

- **进入 DSH 默认关闭**：侧栏是宿主原样（品牌、新会话、插件、工作区），底部有一个「游客端」按钮但**不会**自动打开；
- 同一标签页**刷新保持**当前状态（存在 `sessionStorage`）；
- **新开标签页 / 重开应用**回到默认；
- 打开状态下会把侧栏所有权记到 `localStorage`（与旅游经营模式互斥用），关闭或下次默认进入时会**交还**，避免另一个旅游插件一直让位；
- 旧版本把开关存在 `localStorage['dsh.travel-client.mode.v1']` 里，会导致「侧栏是游客端、主面板却是对话页」的错位；插件加载时会清掉这个旧标记。
