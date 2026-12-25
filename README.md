# 小盐账本 🧂

> 把每一笔小日子，认真记下来。

一个**手机优先、数据只留在本机**的轻盈记账 PWA。没有注册、没有广告、没有云端账号；打开就能记，记完就能看懂自己的小日子。

![小盐账本封面](screenshots/cover.png)

<sub>三张手机画面都是应用实际运行截图：首页、统计、记一笔。</sub>

## 现在就给她

**长期主地址（GitHub Pages）：<https://jianghan20001230.github.io/xiaoyan-ledger/>**

源码仓库（公开）：<https://github.com/JiangHan20001230/xiaoyan-ledger>

![扫码打开小盐账本](screenshots/phone-access-qr.png)

### 请在 iPhone 上这样安装（第一次）

1. 用 **Safari** 打开上面的链接。如果是在微信里打开的，先点右上角「···」→「在默认浏览器中打开」。
2. 点 Safari 底部「分享」→「添加到主屏幕」→「添加」。
3. **从桌面上的「小盐」图标打开**，再点「先看看示例账本」或「从第一笔开始记」。
4. 之后断网也能打开和记账，每一笔都会自动保存在这台手机上。

可以直接把 [分享文案.txt](分享文案.txt) 和链接或二维码一起发给她。

> **为什么必须先添加到主屏幕？** iOS 对 Safari 普通标签页里的本地数据有「7 天未访问可能清理」的策略；从主屏幕 App 打开则不受这个 7 天规则影响，也更像真正的 App。iOS 会把 Safari 标签页和主屏幕 App 的本地数据分开放，所以**先安装，再从桌面图标开始记**，在 Safari 里记的账不会自动搬进桌面 App。
>
> 数据仍然只保存在她的 iPhone 本地，不上传、不登录。卸载 App / 清除网站数据会丢记录，记得偶尔用「设置 → 导出备份」留一份。
>
> 主地址由 **GitHub Pages** 提供，源码和构建都在你的 GitHub 账号 `JiangHan20001230` 下。它不依赖这台 Mac 开机，也不是本地局域网服务；以后要迁移、改版或加自定义域名，都有完整源码可带走。

**旧地址（保留作备用）**：

- deed.page：<https://xiaoyan-ledger.deed.page/>（免费版，「永久设计」但无 SLA；页面右下角有小标识）
- BrewPage：<https://xiaoyanapp-13e0ut7gt2.brewpage.app/>（仅救急，**2027-01-24 到期**，有右侧浮标，不要长期依赖）

### 长期使用说明（重要）

主地址现在由 GitHub Pages 托管。GitHub 是成熟的代码托管和静态站点平台，仓库和页面都不在这个会话或这台 Mac 的本地服务里，长期可靠性远高于免费小托管。**但任何免费外网服务都不存在法律意义上的“永不消失”保证**，所以最稳的做法是保留 GitHub 仓库 + 自己本地源码/备份；万一以后要换平台，随时可以把同一目录迁走。

因此最稳妥的长期做法是：

1. **日常使用**：装到 iPhone 主屏幕后，App 外壳会被 Service Worker 缓存，**不依赖网站是否在线**；账目在手机本地。不要删图标、不要清网站数据。
2. **托管兜底**：主链接已迁到 GitHub Pages。若以后还想要更独立的门牌，可绑定你自己的域名（可选，不是现在必须）。
3. **数据兜底**：iOS 清除 App 数据/换机/丢机时本地记录会不见；请定期在「设置 → 导出备份」导出 JSON 放 iCloud/电脑。这个与托管是否在线无关。

本地服务器备用（同一 Wi-Fi / 开发调试）：

- 本机：<http://127.0.0.1:4173/>
- 同一 Wi-Fi 下的手机：<http://172.20.10.2:4173/>（当前 Mac 热点地址，会随网络变化）

如果服务器停了，在项目目录双击 `start-local.command`，或者运行：

```bash
cd xiaoyan-ledger
python3 serve.py
```

也可以直接双击根目录的 `index.html` 打开，不过用 `serve.py` 打开才能让 PWA / Service Worker 在 `localhost` 下工作，也才方便手机访问。

## 她能怎么用

- **首页**：一眼看到本月结余、收入、支出和预算进度；下方是常用分类的一键记账入口。
- **快速记一笔**：点底部中间橙色 `＋` 或首页常用分类，弹出底部弹层。金额、16 个支出分类、账户、日期、备注都在一张卡里；`收入` 也有 7 个分类。
- **最近明细 / 全部明细**：按天分组，支持备注/分类/金额搜索和支出、收入筛选；点任意一笔即可修改或删除。
- **统计**：支出与收入的分类环形图、分类排行、按周花费节奏；还会生成“小盐的小发现”小结。
- **预算**：设置本月预算，自动显示使用百分比、剩余金额和每天可用金额。
- **专属称呼**：在设置里填上昵称，首页问候和头像都会跟着变。
- **数据与备份**：JSON 备份导出/导入、CSV 表格导出；换手机或重装也能接回账本。
- **示例账本**：首次打开可以先“先看看示例账本”，示例记录都带「示例账本」提示，可在首页或设置一键清空。
- **隐私**：无需登录；无第三方脚本、无外部字体、无 CDN。数据保存在**当前设备当前浏览器**的 `localStorage` 中，不会上传任何地方。

## 手机安装小提示

- **iPhone（推荐）**：必须先 HTTPS + Safari「分享 → 添加到主屏幕」，然后从桌面「小盐」图标打开。引导页会自动显示安装提示；检测到微信内置浏览器时会提示先转到 Safari。
- **Android Chrome**：右上角菜单 →「添加到主屏幕」/「安装应用」。
- **离线能力**：Service Worker 会缓存应用外壳；首次在线打开后，断网也能打开、记账、看统计。数据在当前设备本地自动保存，不上传服务器。
- **多设备**：每台手机各自独立，不会自动同步；要用备份迁移就在旧设备导出 JSON、新设备导入即可。
- **长期使用**：HTTPS 地址是固定的，日常打开不依赖这台 Mac 是否开机；记录在 iPhone 本地，和这个 HTTPS 地址绑定。链接可用性取决于托管商，请定期「导出备份」。

## 视觉预览

| 明细 | 统计 | 记一笔 |
| --- | --- | --- |
| ![](screenshots/ledger.png) | ![](screenshots/insights.png) | ![](screenshots/add-sheet.png) |

桌面端会把手机界面和品牌文案并排展示：

![桌面端](screenshots/desktop.png)

## GitHub 上找了什么、为什么这样选

调研时间：2026-12-25，Star 数来自 GitHub API：

| 项目 | Star | License | 借鉴的关键词 |
| --- | ---: | --- | --- |
| [actualbudget/actual](https://github.com/actualbudget/actual) | 31,038 | MIT | local-first、预算、数据归自己 |
| [jameskokoska/Cashew](https://github.com/jameskokoska/Cashew) | 4,919 | GPL-3.0 | 移动优先、分类/预算/统计的体验 |
| [mayswind/ezbookkeeping](https://github.com/mayswind/ezbookkeeping) | 6,315 | MIT | 清晰的流水与报表结构 |
| [firefly-iii/firefly-iii](https://github.com/firefly-iii/firefly-iii) | 25,576 | AGPL-3.0 | 完整个人财务体系（过重，未采用） |

这些项目都很优秀，但完整产品要么需要自托管服务/数据库，要么需要 Flutter 构建和较重的安装链路；对“给女朋友做一个手机随手用的小账本”来说，最合适的做法是把高赞项目里已经被验证有效的部分提炼出来，做成一个**零依赖、打开即用**的作品：

**local-first + mobile-first + 快速记录 + 温和的预算反馈 = 小盐账本**。

本项目没有复制上述项目的代码、图标或视觉素材；所有 UI、图标、文案和插画均为本项目原创，使用 MIT 许可。

更完整的调研记录见 [docs/RESEARCH.md](docs/RESEARCH.md)。

## 技术实现

- **零依赖**：单个 HTML + CSS + 原生 ES 模块，无 npm 运行依赖、无构建步骤、无外部网络请求。
- **PWA / 离线**：`manifest.json` + `sw.js`；Service Worker 在 HTTPS 或 localhost 下缓存应用壳，图标按需缓存；支持离线打开与快捷方式 `?action=add`。主地址是 `https://jianghan20001230.github.io/xiaoyan-ledger/`（GitHub Pages），另有 deed.page 备用镜像。
- **数据**：`localStorage` 键 `xiaoyan-ledger-v1`，金额单位是分，避免浮点误差；所有动态文本都做 HTML 转义。
- **iOS 细节**：请求 `navigator.storage.persist()`；登录前显示「先添加到主屏幕」提示；微信内置浏览器显示转 Safari 提示；检测到桌面独立模式后自动隐藏安装提示。
- **数据导出**：JSON 备份保留预算、昵称和全部交易；CSV 带 UTF-8 BOM，Excel 打开中文不乱码。
- **图标**：`scripts/make_icons.py` 用 Pillow 生成 180/192/512/1024 图标；`scripts/make_qr.swift` 生成手机访问二维码。
- **服务**：主地址由 GitHub Pages 提供（源码在公开仓库 `JiangHan20001230/xiaoyan-ledger`）；deed.page / BrewPage 仅作备用镜像。发布令牌只保存在本机 `.private/`，不在项目包里；`serve.py` 仅用 Python 标准库做本地备用，默认监听 `0.0.0.0:4173`。
- **自动化验收**：`scripts/e2e.cjs`（Playwright）覆盖 15 项，全部通过；详见 [docs/TEST_REPORT.md](docs/TEST_REPORT.md)。

```bash
# 重新生成图标
python3 scripts/make_icons.py

# 重新生成手机访问二维码（将 URL 换成当前地址）
swift scripts/make_qr.swift 'http://172.20.10.2:4173/' screenshots/phone-access-qr.png

# 跑端到端验收（需要本机已有 Playwright）
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright \
PLAYWRIGHT_BROWSERS_PATH=/path/to/pw-browsers \
node scripts/e2e.cjs
```

## 目录

```text
xiaoyan-ledger/
├── index.html                 应用入口
├── styles.css                 视觉与响应式
├── app.js                     数据、视图、交互
├── sw.js / manifest.json
├── icons/                     盐字图标
├── screenshots/               实际运行截图、手机二维码
├── docs/                      调研、验收记录
├── scripts/                   图标/二维码/截图/端到端测试
├── serve.py / start-local.command
├── LICENSE (MIT)
└── README.md
```

## 一些边界

- 这是一个**本地优先的单设备账本**，默认不做多设备同步；两个人要共同记账可暂用同一部手机/同一个浏览器，或后续再加同步。
- `localStorage` 是便利的本地存储，不是加密保险库。不要往备注里写银行卡号、密码等敏感信息。
- 示例数据里的 6 个月历史是为了让统计曲线一开始就好看，不代表真实消费；添加自己的记录之前可以先在设置/首页“清空示例”。
- 目前还没有做账单导入、周期账单、信用额度联动、OCR 拍票据——先把最小、最顺手的记账闭环做好。

—

生活有盐，日子有味。希望小盐能陪她把每一笔认真生活的证据都收好。
