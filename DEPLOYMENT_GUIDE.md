# Project Echo & Oracle — 从零上线与双域名部署实战手册（Vercel 单项目方案）

> **架构优势：** 本项目已内置 **双域名自动分流引擎**（[src/middleware.ts](./src/middleware.ts)）。你只需要在 **Vercel 部署 1 个项目**，同时绑定 **PawBridge 域名** 与 **AuraDeck 域名**：
> - 访问 `https://你的PawBridge域名` → 自动展示 **PawBridge（暖金宠物纪念馆）**，隐藏跨线切换入口；
> - 访问 `https://你的AuraDeck域名` → 自动展示 **AuraDeck（暗黑烫金神谕卡）**，隐藏跨线切换入口；
> - 结账回跳链接与 Resend 邮件发件人也会自动匹配对应品牌。

---

## 第 1 步：购买 2 个独立域名（10 分钟）

推荐在 **Cloudflare Registrar**（按成本价无加价续费）或 **Namecheap** 购买：
- **PawBridge（Track A）建议后缀：** `pawbridge.art` / `pawbridgememories.com` / `pawbridge.co`
- **AuraDeck（Track B）建议后缀：** `auradeck.co` / `auradeck.art` / `midnightauradeck.com`

> 买好后先记下你的两个真实域名，后面第 2、4、6 步都会用到。

---

## 第 2 步：把代码推上 GitHub 并部署到 Vercel（15 分钟）

### 2.1 初始化 Git 并推送到 GitHub
项目根目录下 [`.gitignore`](./.gitignore) 已配置好自动排除 `node_modules/`、`.next/`、`.env.local`、`.local-data/` 以及体积较大的渲染成品视频/海报文件夹（`marketing/videos/` 与 `marketing/posters/`），同时保留全套脚本与文案文件。

1. 在 [GitHub](https://github.com/new) 新建一个 **Private（私有）仓库**（例如 `echo-oracle-studio`）。
2. 在项目根目录执行（把 `<你的GitHub仓库URL>` 替换为真实地址）：
   ```powershell
   git init
   git add .
   git commit -m "chore: production ready dual-domain echo & oracle studio"
   git branch -M main
   git remote add origin <你的GitHub仓库URL>
   git push -u origin main
   ```

### 2.2 导入 Vercel 并绑定双域名
1. 登录 [Vercel](https://vercel.com/) → **Add New → Project** → 选择刚才的 GitHub 仓库 → **先不改任何变量直接点击 Deploy**（先跑通一次部署拿到公网域名）。
2. 进入 Vercel 项目 **Settings → Domains**，依次添加你的两个主域名（及带 `www.` 的域名）：
   - 添加 `pawbridge域名`（例如 `pawbridge.art`）
   - 添加 `auradeck域名`（例如 `auradeck.co`）
3. 去你的域名注册商（Cloudflare / Namecheap）后台配置 DNS 解析（两个域名相同）：
   - 根域名 `@`：`A` 记录 → `76.76.21.21`
   - `www` 子域名：`CNAME` 记录 → `cname.vercel-dns.com`
   *(若使用 Cloudflare DNS，初期验证 SSL 时先把小云朵设为灰色 **DNS Only**，等 Vercel 显示绿色 Valid Configuration 后可再按需开启代理。)*

---

## 第 3 步：最先提交 Lemon Squeezy 商店审核（重要！耗时 1–3 个工作日）

> **为什么先做这一步：** 网站一旦能打开（哪怕暂时还是 Demo 模式）就可以立刻提交 Lemon Squeezy 审核，这样你搭建数据库和 AI 接口的同时不用干等审核。

1. 注册并登录 [Lemon Squeezy](https://www.lemonsqueezy.com/) → 新建 Store → 填写店铺资料、网站 URL（填你的主域名）并提交激活审核（Store Verification）。
2. 在 Store 内创建 **4 个数字商品（Products / Variants）**，对应我们代码里的 4 个变体 ID：
   - **PawBridge Keepsake Trio**：一次性买断 `$14.99` → 复制 Variant ID 填入 `LEMONSQUEEZY_VARIANT_PAWBRIDGE_TRIO`
   - **PawBridge Complete Memory Pack**：一次性买断 `$19.99` → 复制 Variant ID 填入 `LEMONSQUEEZY_VARIANT_PAWBRIDGE_COMPLETE`
   - **AuraDeck Single Deep Reading**：一次性买断 `$4.99` → 复制 Variant ID 填入 `LEMONSQUEEZY_VARIANT_AURADECK_SINGLE`
   - **AuraDeck Sanctuary Membership**：月度订阅 `$9.99 / month` → 复制 Variant ID 填入 `LEMONSQUEEZY_VARIANT_AURADECK_UNLIMITED`
3. **配置 Webhook（支付成功自动发图的关键）**：
   - 进入 Lemon Squeezy **Settings → Webhooks → +**：
   - **Callback URL**：`https://你的任意一个已绑定域名/api/webhooks/lemonsqueezy`
   - **Signing Secret**：自己生成一串高强度随机密码（例如 32 位字符），填入环境变量 `LEMONSQUEEZY_WEBHOOK_SECRET`。
   - **勾选事件**：`order_created`、`subscription_created`、`subscription_payment_success`。
4. **开启分销联盟（第 2 周达人放量用）**：
   - 进入 **Affiliates → Enable Affiliates**，设置默认 **35% 佣金**（达人专属可设 40%）。
5. 进入 **Settings → API** 生成 API Key，并记下 **Store ID**。

---

## 第 4 步：一键配齐数据库、AI 生图/文案与发信（20 分钟）

### 4.1 Supabase（数据库 + 7 天隐私自动删除）
1. 登录 [Supabase](https://supabase.com/) → **New Project**（区域选 `us-east-1` 美东节点，贴近欧美用户且延迟最低）。
2. 打开左侧 **SQL Editor**，依次新建查询并运行以下两个文件里的全部 SQL：
   - 先运行 [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql)（创建 `orders` 表、Storage 存储桶与 `cleanup_expired_orders()`）。
   - 再运行 [`supabase/migrations/002_funnel_analytics.sql`](./supabase/migrations/002_funnel_analytics.sql)（创建 `funnel_events` 漏斗统计表）。
3. 进入 **Project Settings → API**：
   - 复制 `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - 复制 `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`

### 4.2 AI 图像与文本 API
1. **Fal.ai（高清生图核心）**：登录 [fal.ai](https://fal.ai/) 充值 `$10` 起步 → Dashboard 创建 Key → `FAL_KEY`。
2. **Anthropic Claude 或 OpenAI（情感文案核心）**：
   - 主力推荐：登录 [console.anthropic.com](https://console.anthropic.com/) 充值 `$10` → 创建 Key → `ANTHROPIC_API_KEY`（模型默认 `claude-3-7-sonnet-20250219`）。
   - 备用/二选一：登录 [platform.openai.com](https://platform.openai.com/) 创建 Key → `OPENAI_API_KEY`。

### 4.3 Resend（备份交付邮件）
1. 登录 [Resend](https://resend.com/) → **Domains → Add Domain**，分别添加你的两个发信域名（或先加其中一个主发信域名），按提示把 DNS 里的 `DKIM` / `SPF` TXT 记录添进域名商后台。
2. 生成 API Key → `RESEND_API_KEY`。
3. 设置发信邮箱：
   - `RESEND_FROM_EMAIL_PAWBRIDGE="PawBridge <memories@你的PawBridge域名>"`
   - `RESEND_FROM_EMAIL_AURADECK="AuraDeck <cards@你的AuraDeck域名>"`

---

## 第 5 步：Vercel 环境变量全量对照表

进入 Vercel 项目 **Settings → Environment Variables**（勾选 Production & Preview），对照下表全部填入：

| 变量名 | 示例值 / 说明 |
| :--- | :--- |
| `APP_MODE` | `live` *(确认所有密钥填好后再从 `mock` 改为 `live`)* |
| `NEXT_PUBLIC_APP_MODE` | `live` |
| `NEXT_PUBLIC_PAWBRIDGE_URL` | `https://你的PawBridge域名` |
| `NEXT_PUBLIC_AURADECK_URL` | `https://你的AuraDeck域名` |
| `NEXT_PUBLIC_APP_URL` | `https://你的PawBridge域名` *(兜底域名)* |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` 密钥 |
| `FAL_KEY` | Fal.ai API Key |
| `ANTHROPIC_API_KEY` | Claude API Key（或填 `OPENAI_API_KEY`） |
| `LEMONSQUEEZY_API_KEY` | Lemon Squeezy API Key |
| `LEMONSQUEEZY_STORE_ID` | Lemon Squeezy 商店数字 ID |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | 与 Lemon Squeezy Webhook 一致的签名密钥 |
| `LEMONSQUEEZY_VARIANT_PAWBRIDGE_TRIO` | `$14.99` 商品 Variant ID |
| `LEMONSQUEEZY_VARIANT_PAWBRIDGE_COMPLETE` | `$19.99` 商品 Variant ID |
| `LEMONSQUEEZY_VARIANT_AURADECK_SINGLE` | `$4.99` 商品 Variant ID |
| `LEMONSQUEEZY_VARIANT_AURADECK_UNLIMITED` | `$9.99/mo` 订阅 Variant ID |
| `RESEND_API_KEY` | Resend API Key |
| `RESEND_FROM_EMAIL` | `memories@你的域名` |
| `RESEND_FROM_EMAIL_PAWBRIDGE` | `PawBridge <memories@你的PawBridge域名>` |
| `RESEND_FROM_EMAIL_AURADECK` | `AuraDeck <cards@你的AuraDeck域名>` |
| `CRON_SECRET` | 长随机字符串（Vercel Cron 鉴权 + 漏斗看板默认密码） |
| `ANALYTICS_SECRET` | 可选：单独为 `/admin/funnel` 设置的访问密码 |

> 填完所有环境变量后，在 Vercel → **Deployments** 点最新一次部署右侧的 **Redeploy** 让新变量生效（同时会自动激活 [vercel.json](./vercel.json) 里的每日 03:00 UTC 自动清理 Cron）。

---

## 第 6 步：上线终检与正式开跑！

1. **检查线上健康接口：**
   打开 `https://你的PawBridge域名/api/health`，确认返回：
   - `"mode": "live"`
   - `"dualDomainConfigured": true`
   - `"readyForLive": true`（6 项依赖全部为 `true`）
2. **真金白银跑通 1 笔端到端下单验证（可用 Lemon Squeezy Test Mode 或 100% 折扣码）：**
   - 访问 `https://你的PawBridge域名` → 上传 1 张测试图 → 生成免费预览 → 结账页支付 → 自动跳回 `/order/[id]` 收到无水印 3000px 高清图 & 邮件备份。
   - 打开 `https://你的PawBridge域名/admin/funnel`，输入 `CRON_SECRET`（或 `ANALYTICS_SECRET`），确认漏斗看板正常记录到了这笔预览、结账与成交。
3. **用真实域名重渲染 6 条有声推广视频 + 替换文案占位符：**
   ```powershell
   $env:PAWBRIDGE_DOMAIN="你的PawBridge域名"
   $env:AURADECK_DOMAIN="你的AuraDeck域名"
   npm run render:promos
   $env:FORCE_AUDIO="1"
   npm run render:audio
   ```
   并在 [14-day-scripts-pawbridge.md](./marketing/14-day-scripts-pawbridge.md)、[14-day-scripts-auradeck.md](./marketing/14-day-scripts-auradeck.md)、[distribution-and-outreach-kit.md](./marketing/distribution-and-outreach-kit.md) 中全局替换 `{{...}}` 占位符。
4. **带着 UTM 归因链接首发！**
   - Instagram ManyChat 链接填：`https://你的域名?utm_source=instagram`
   - TikTok Bio 链接填：`https://你的域名?utm_source=tiktok`
   - Pinterest Pin 链接填：`https://你的域名?utm_source=pinterest`
   发片第 7 天直接打开 `/admin/funnel` 看哪条线千播净收入（RPM）胜出，第 2 周把 60% 产能压向胜出线！
