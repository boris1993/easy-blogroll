# Blogroll 管理端重写准备

本稿保留开发前的调研和业务决策。实现与验收进度见 [TASKS.md](TASKS.md)，现行行为仍以 [APIS.md](APIS.md) 和 [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) 为准。范围包括登录、友链管理和设置，访客表单与 Hexo 生成流程保持不变。

设计输入为 Blogroll-design.zip（SHA-256 `55a9429664fcca9544cb81b6e36d76a6c67d76f7ecffed1137e704538ac38fc6`）。三页联动参考 `design/prototypes/settings/v6/`，桌面图参考 `design/screenshots/desktop/` 的 AUTH v2、LINKS v13、SETTINGS v6。原型的模拟凭据、示例数据、浏览器内 Webhook 存储和模拟成功路径仅适用于演示。

## 组件库选择

建议沿用 React 19、Vite 和 RSuite 6.2.5。现有管理端有 17 个源文件直接引用 RSuite。[入口](packages/server/admin/src/main.jsx) 已加载组件样式，布局通过 CustomProvider 切换主题。当前页面已有原生语义表格和 RSuite 复选框，保留这一组合便于实现三行共同吸顶。无需为当前页最多 100 行引入虚拟表格。

| 方案 | 与定稿的匹配 | 迁移成本与判断 |
| --- | --- | --- |
| [RSuite 6.2.5](https://github.com/rsuite/rsuite/releases) | 用[公开 CSS 变量](https://rsuitejs.com/guide/css-variables/)映射配色，用 [Modal](https://rsuitejs.com/components/modal/) 管理焦点和键盘，使用菜单、开关、表单与分页控件 | 改动集中在布局、尺寸和状态样式。先验证按钮内距、弹窗、开关和表格控件能否只靠公开接口还原 |
| [Base UI 1.9.0](https://github.com/mui/base-ui/releases) | [无预设样式](https://base-ui.com/react/overview/quick-start)，可直接按定稿组织标记和 CSS | 对视觉约束最灵活。需重接控件、浮层和主题，并自行维护组件外观。若 RSuite 样板必须大量覆盖内部结构，优先复评此方案 |
| [Mantine 9.9.1](https://github.com/mantinedev/mantine/releases) | [Styles API](https://mantine.dev/styles/styles-api/) 可按组件部位指定类名，有 [Vite 支持](https://mantine.dev/getting-started/) | 可定制性好，但仍需替换现有组件并调整默认主题。当前三个页面没有足以抵消迁移成本的独有需求 |

版本来自调研时各仓库发布页。替代库尚未安装或实测。建议只维护一套组件库。沿用 Font Awesome、i18next、react-i18next、SimpleWebAuthn 和 qrcode.react。

## 页面与现有代码的对接

本轮只面向全新部署。下文区分已确认规则和实施建议。

| 入口 | 可复用实现 | 调整和验收重点 |
| --- | --- | --- |
| 全局 | [Portal](packages/server/admin/src/components/layout/portal.jsx)、[语言偏好](packages/server/admin/src/i18n/locale.js)、[AdminPanel](packages/server/admin/src/components/layout/admin-panel.jsx) | 将导航合入 68px 顶栏，登录页仅保留品牌和偏好控件。保留现有三语及存储键，无主题偏好时监听系统，手动选择后停止跟随。退出后验证返回、刷新和受保护请求 |
| /admin/login | [SignIn](packages/server/admin/src/pages/sign-in.jsx)、[API 客户端](packages/server/admin/src/api/client.js) | 420px 卡片，仅输入站长密码。收到 SECOND_FACTOR_REQUIRED 才进入下一步，切换验证码和恢复密钥时清空错误并聚焦。仅在当前登录流程持有重提凭据，保留自动填充。通行密钥取消可重试。恢复密钥使用成功后保留自动轮换及 /admin/settings#replacement-code 引导 |
| /admin | [Sites](packages/server/admin/src/pages/sites.jsx)、[SiteTable](packages/server/admin/src/components/site-table.jsx) | 1080px 上限。分类、批量栏和表头整体距顶 16px 吸附。页大小从 1/10/25/50 调整为 10/20/50/100，默认 10。保留输入法组合、旧响应丢弃、当前页选择和末页回退。保留按名称、网址、简介搜索并更新占位文案 |
| 详情与批量操作 | SiteTable 的 eligible 和地址判断 | 站点用本地字母或字符标识，详情保留简介、网址及图标地址，相对地址按文本展示。待批准可批准或删除，已批准详情只读，行内仍可删除。行内、详情和批量普通删除均先确认，取消不发请求。恢复只清除删除时间。混选时仅提交适用 ID，结果取实际变更数 |
| 导入 | [ImportSites](packages/server/admin/src/components/import-sites.jsx)、[服务端解析](packages/server/core/admin/site-import.js) | 接受完整 linkgrid 或 lg 块，保留分隔符、相对地址和选填项。新记录直接批准，精确重复含回收站记录跳过并列明，格式错误整批回滚、保留原文和行号。有新增才切到已批准首页，先展示跳过明细再提示部署 |
| /admin/settings | [Settings](packages/server/admin/src/pages/settings.jsx)、[独立加载](packages/server/admin/src/hooks/use-settings-request.js) | 900px 上限，依次为构建密钥、博客部署、登录与安全。逐区加载和重试，编辑移入弹窗。密钥默认遮罩，复制失败可重试，构建密钥重置后提示同步构建平台。站长密码行只提供平台换密说明。保留真实扫码配对。新增通行密钥可填名称，留空自动命名。保留重命名，移除前显示设备名并确认，取消不提交 |
| 两页共享反馈 | [useDeployment](packages/server/admin/src/hooks/use-deployment.js) | 手动部署入口移至列表标题旁，先确认且不显示目标数。立即部署和重试均覆盖当前全部目标。Webhook 编辑仅显示 hostname，地址留空保留原值。按 results 报告成功和失败数量及失败目标，重试提示常驻。投递成功仅说明请求已发送，失败不回滚友链 |

## 已确认的业务规则

### 单站长登录与平台配置

- 取消注册和用户名输入。移除 /admin/register、POST /api/v1/register 及 PATCH /api/admin/v1/settings/password。清除[路由](packages/server/core/admin/routes.js)的注册重定向和[账号逻辑](packages/server/core/admin/account.js)的用户名比较。密码登录仅提交 method、password 和按需的 totpCode 或 recoveryCode。通行密钥仍可独立登录。
- 站长密码始终取自部署平台 Secret，设置页说明如何在平台更换并使新配置生效。停用二次验证和重新生成恢复密钥均提交当前站长密码，由服务端校验。前者替换原有验证码参数，后者替换空请求体。密码错误返回 INVALID_CREDENTIALS 并标注 currentPassword，就地提示且保持原凭据有效。仅会话失效返回 UNAUTHENTICATED 并转到登录。启用二次验证仍要用验证器完成配对。
- 建议运行时配置名为 `BLOGROLL_ADMIN_PASSWORD`，与 Hexo 的 `BLOGROLL_BUILD_SECRET` 分离。只在服务端读取，不注入 Vite、客户端配置、日志或接口响应。缺失时阻止管理员访问并给出部署诊断，不回退为开放注册。平台接入分别参考 [Workers 运行时 Secret](https://developers.cloudflare.com/workers/configuration/secrets/)、[Vercel Secret](https://vercel.com/docs/environment-variables/sensitive-environment-variables) 和 [Docker Compose 挂载文件](https://docs.docker.com/compose/how-tos/use-secrets/)。预览与生产独立配置。统一在 [bindApplication](packages/server/core/service.js) 接入，Docker 文件型 Secret 由适配器读取，避免漏掉直接调用 bindApplication 的 Worker。
- 建议在 [MySQL 和 PostgreSQL 初始化](packages/server/core/database/migrate.js)与 [D1 发布迁移](packages/server/cloudflare/release.js)中分别幂等创建唯一站长记录，保持稳定的内部 ID 和随机 WebAuthn user handle。[通行密钥](packages/server/core/admin/passkeys.js)和[验证器](packages/server/core/admin/totp.js)仍需可辨认的账户标签，可使用站点域名。清理三套 schema 中的用户名和密码哈希依赖，同步会话响应和就绪检查。避免实例启动时覆盖身份或重建凭据。MySQL、PostgreSQL 和 D1 均检查单例就绪。换密需单独处理会话和未完成认证流程的撤销，当前只检查令牌和过期时间。建议以所有实例加载新配置、旧部署不再接收请求为切换边界，同时作废旧会话和未完成流程。仅更新平台变量不足以撤销旧部署访问，见 [Vercel 环境变量](https://vercel.com/docs/environment-variables)。
- 本轮不设计旧账号迁移，也不清空已有数据。发布前明确新装范围。原本关闭 Webhook 的已有安装必须另行确认启用策略，不能因升级开始投递。

### 回收站和部署

- 永久保留已删除记录，同时移除[查询与变更](packages/server/core/admin/moderation.js)及[定时维护](packages/server/core/maintenance.js)的 30 天期限，保留认证流程和会话清理。提供单条和批量彻底删除，列表、详情和批量入口均须确认，默认焦点为取消。独立接口只接受已删除记录。并发恢复时整批失败，D1 用原子批次前置条件。彻底删除不改发布版本，不清除待部署提醒，释放对应网址。
- 移除 Webhook 总开关及其状态读写接口、数据库字段、前端加载与门控逻辑。只有已配置地址时才能发起部署，无地址引导前往设置。读取失败单独重试，避免误报未配置。保留全部目标重试和每次发送时重新读取目标的行为。

### 列表、时间和反馈

1. 公开提交和导入均以创建时间作为列表时间，导入时直接使用新增时间，不另加标记。通行密钥记录实际注册时间，重命名不改变时间。三套数据库均存储 UTC 时间，界面按浏览器时区展示到分钟。友链恢复、批准及重复导入不更新创建时间。
2. 短提示用 changedCount 报告操作结果。仅公开列表变化且有部署地址时显示常驻提示「友链列表有更新」，不累计数字。混删一条已批准和一条待批准时报告删除 2 条并显示部署提示。单独删除或恢复待批准项不新增部署提示，也不覆盖已有提示。
3. 四个分类数量都随搜索变化。先按名称、简介、网址匹配，再按状态汇总，最后对当前分类分页。全部等于待批准加已批准，不含已删除。例如搜索命中待批准 2 条、已批准 3 条和已删除 1 条，四个标签分别为 5、2、3、1。选已批准后分页总数为 3，翻页不影响标签。查询和计数沿用同一匹配规则，丢弃过期响应时连同计数一起丢弃。
4. 已确认保留繁体中文、简介搜索、通行密钥重命名、导入去重与跳过明细、恢复密钥使用后轮换并引导保存。恢复密钥登录是登录后默认跳转列表的例外。

## 建议的接口变更清单

以下为实施前的接口建议，实际契约见 [APIS.md](APIS.md)。管理接口路径省略 `/api/admin/v1` 前缀。

| 路径 | 输入与输出建议 | 副作用与失败验收 |
| --- | --- | --- |
| POST /api/v1/login | 密码分支去掉 username，保留二次验证挑战。成功返回 recoveryCodeRotated 并设置会话 Cookie | 无 Secret 时不签发会话，错误密码不改变认证状态。通行密钥分支保持独立 |
| GET /sites | 保留 status、q、page、limit，新增 counts 对象，含 all、pending、approved、deleted。items 增加 createdAt | total 等于 counts 中当前分类的值。翻到空页仍返回准确的计数 |
| GET /passkeys、POST /passkeys、PATCH /passkeys/{id} | 设备摘要增加 registeredAt | 使用相同的 UTC 时间格式，添加后立即可见，改名后保持不变 |
| GET /session | 有效会话返回 204，过期返回 401 | 移除仅用于站内改密的用户名读取，保留会话检查 |
| POST /totp/disable | 请求 currentPassword，成功返回 204 | 仅成功后移除验证器和恢复密钥。错误密码允许在弹窗内重试 |
| POST /totp/recovery-code | 请求 currentPassword，成功返回 recoveryCode | 成功时旧值立即失效。GET 读取当前值不触发轮换 |
| POST /site/purge | 请求非空去重 ids，单条也传数组。成功返回 changedCount 与 approvedListChanged=false | 缺失返回 404，包含未删除记录返回 409，任一失败整批不写入 |
| POST /webhooks/deploy | 继续提交空对象，返回每个目标的投递结果 | 无地址返回 NO_WEBHOOKS，移除 WEBHOOKS_DISABLED。发送失败不影响已提交的数据 |

同步清理注册、站内改密和 Webhook 开关对应的前端请求、服务端路由、错误映射和三语文案。同步调整 README、部署指南、测试配置和 Workers 登录 CPU 验证范围。

## 实施顺序和验收

1. 按已确认差异标记需单独验收的画面。先验证登录卡片、列表首屏和暗色设置行。将原型颜色和尺寸整理为作用域明确的 CSS 变量，避免整份引入全局样式。确认弹窗首焦点、Esc、关闭后焦点回退、菜单方向键和深色浮层。
2. 按确认结果先补数据和接口契约。联动更新 APIS.md、DATABASE_SCHEMA.md、运维指南和对应测试。涉及表结构时同步 MySQL、PostgreSQL、D1，验证全新部署、失败重试和就绪检查。保留构建列表的四字段输出。
3. 按公共布局与认证、列表与导入、设置与部署分批替换。保留登录、列表和设置路由及会话检查。短反馈可关闭且默认 5 秒消失，确认和重试独立常驻。覆盖无数据、加载失败、请求过期、切页和连续操作。将依赖 RSuite 内部类名的断言逐步改为按角色、可访问名称和可观察结果验证。
4. 桌面对照 8 张原图，分别覆盖密码、验证码、恢复密钥、普通列表、暗色回收站、部署提示、暗色设置总览和安全分组。使用 1067×951、DPR 1、简中、UTC，按原图 JSON 匹配系统和浏览器。8 张 PNG 的 SHA-256 均与同名 JSON 一致。另配隔离数据、登录会话、有效测试密码和正式路由，适配 scenes.mjs 的空 implementation 映射和认证选择器，保持原图不变。原型脚本中的零像素差异仅作参考，对新增字段和状态单列差异。窄屏另验 720px、900px 临界点、长文本和键盘可达性。
5. 实施前基线为 `node --test packages/server/test/admin-ui/portal.test.js`，37 项通过，无跳过。实施后运行 `pnpm server:test`、`pnpm test`，检查分支覆盖率至少 80%，启动测试服务实测受影响流程。测试 Webhook 使用隔离接收端，验证部分失败、重试全部目标、无配置和目标读取失败。
