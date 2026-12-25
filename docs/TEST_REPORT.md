# 小盐账本 · 验收记录

验收日期：2026-12-25（Asia/Shanghai）

环境：macOS、Node 22、Playwright 1.55（Chromium headless + WebKit headless）、移动视口 390×844、中文 locale。

回归脚本：[`scripts/e2e.cjs`](../scripts/e2e.cjs)。共 15 项检查，全部通过。

## 覆盖范围

- 首次打开的小盐引导页、无横向溢出；
- 示例账本：首页余额、收入、支出、预算进度与最近 5 笔；
- 320px 窄屏布局；
- PWA manifest 与图标可访问；Service Worker 接管后，**断网刷新仍可打开**；
- 快捷记一笔：金额、分类、账户、备注、日期正确写入；
- 金额为空时阻止保存并给出提示，`Esc` 关闭弹层；
- 明细页：搜索备注、收支筛选、清空搜索与笔数统计；
- 点击明细：进入编辑，修改金额与备注，确认删除；
- 统计页：分类环形图、排行、周节奏、支出/收入切换；
- 设置页：专属称呼、月预算即时持久化；
- 修改后首页问候与预算进度同步更新；
- 导出 JSON 备份：品牌标识、预算、昵称与 31 笔记录一致；
- 导出 CSV：带 UTF-8 BOM、表头与 31 条记录；
- 导入备份：确认后替换当前账本，昵称/预算/记录恢复；
- 清空账本：空状态；刷新后仍保持登录态与空账本、无控制台错误；
- 空白新用户：从引导页选择“从第一笔开始记”，保存第一笔后首页即时出现。

## 可访问性抽查

用 axe-core 的 WCAG 2 A/AA 规则扫描了引导页、首页、记一笔（支出/收入）、明细、统计、设置：

- **0 项明确违规**（首次扫描发现的次要文字对比度问题已修复：灰色辅助文字、导航未选中态、危险操作文字、未选中/选中类型控件等）；
- 有 1 项 `color-contrast` 需要人工判断：部分卡片的背景是渐变/半透明，axe 无法自动计算最终背景色；已通过加深文字/提高不透明度做保守处理。

## iPhone 相关增强验证

`scripts/e2e-ios.cjs` 用 WebKit + iPhone 18 Safari UA 跑了 4 项，全部通过（也在 GitHub Pages 主地址上复跑通过）：

- 引导页显示「先装进 iPhone 桌面，再开始记」的安装提示；
- Service Worker 已 activated 且 controller 接管页面，核心缓存包含 styles/app/manifest；
- 用 `localStorage` 写入的新交易在刷新后仍在；
- 微信内置浏览器 UA 显示「先到 Safari 里打开」的提示；模拟主屏幕 standalone 模式后安装提示消失。

说明：Playwright WebKit 的离线标志会在 reload 时抛内部错误，因此「断网刷新仍可打开」由 Chromium 套件 + 真实公网 HTTPS smoke test 验证；这不是应用代码错误。

## 公共 HTTPS 站点 smoke test（GitHub Pages 主地址）

主地址：`https://jianghan20001230.github.io/xiaoyan-ledger/`，公开仓库：`https://github.com/JiangHan20001230/xiaoyan-ledger`。

- 完整的 15 项 `scripts/e2e.cjs` 回归直接对 GitHub Pages URL 复跑：**ALL PASS**；
- `scripts/e2e-ios.cjs` 的 4 项 iPhone WebKit 检查对 GitHub Pages URL 复跑：**ALL PASS**；
- `scripts/e2e-hosted.cjs` 对 GitHub Pages URL 跑通：HTTPS 加载、manifest.json、Service Worker 接管、切 offline 后 reload 引导页、**断网记一笔→断网 reload 仍在**，全流程无 console error / pageerror；
- GitHub Pages 构建状态接口显示 `status: built`，`https_enforced: true`。

旧的 `https://xiaoyan-ledger.deed.page/` 仍作为镜像保留（v4）。公网节点检查服务 check-host.net 的日本、荷兰、阿塞拜疆、俄罗斯 4 个节点当时均返回 HTTP 200（TTFB 约 0.06–0.30s）；本机网络到该域名的链路偶尔会慢，所以不再作为主地址。BrewPage 那份 30 天镜像 **2027-01-24 到期**，仅作救急备用。

## 未能自动验证的部分

- 真实 iPhone 的 Safari「添加到主屏幕」点击与长期保存；
- 真机 Safari 的日期选择器、数字键盘和 `beforeinstallprompt` 互动；
- 微信内置浏览器「在默认浏览器中打开」的实际跳转；
- 不同运营商网络访问 GitHub Pages 的速度（GitHub Pages 在部分地区可能有网络波动，因此保留 deed.page 备用地址）。

**真机 2 分钟验收建议**：用 iPhone Safari 打开 <https://jianghan20001230.github.io/xiaoyan-ledger/> → 分享 → 添加到主屏幕 → 从桌面图标打开 → 打开飞行模式 → 记一笔「测试」 → 杀掉 App 再打开，确认这笔还在 → 删除测试笔或清空示例 → 开始使用。
