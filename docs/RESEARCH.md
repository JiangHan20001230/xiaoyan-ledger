# GitHub 调研：高赞记账项目怎么选

调研时间：2026-12-25。Star 数来自 GitHub REST API（`repos/{owner}/{repo}`），会随时间变化。

| 项目 | Star | 技术栈 | 许可证 | 值得借鉴的地方 | 为什么没有直接照搬 |
| --- | ---: | --- | --- | --- | --- |
| [actualbudget/actual](https://github.com/actualbudget/actual) | 31,038 | TypeScript | MIT | **Local-first** 的个人财务 app，数据归自己；预算与月度回顾做得克制清楚 | 完整的本地优先账本 + 同步服务，对“单人、手机、快速记一笔”的场景偏重 |
| [jameskokoska/Cashew](https://github.com/jameskokoska/Cashew) | 4,919 | Dart / Flutter | GPL-3.0 | 高赞开源移动预算 app；移动端的信息架构、预算感和视觉语言最接近小盐的定位 | 需要 Flutter/iOS 构建链，且 GPL-3.0 与完整成品并不适合在短时间内做轻量个性化；没有复制其任何代码或素材 |
| [mayswind/ezbookkeeping](https://github.com/mayswind/ezbookkeeping) | 6,315 | Go | MIT | 成熟的自托管记账 app；账户、流水、统计报表的词汇与结构清晰 | 自托管 Web app 需要服务端和数据库，对个人手机小账本来说部署成本过高 |
| [firefly-iii/firefly-iii](https://github.com/firefly-iii/firefly-iii) | 25,576 | PHP | AGPL-3.0 | 高赞、完整的个人财务管理器，双式记账和预算体系很强 | 功能与企业级自托管复杂度很高，不适合作为女朋友随手打开就能用的记账软件 |
| [ananthakumaran/paisa](https://github.com/ananthakumaran/paisa) | 3,255 | Go | AGPL-3.0 | local-first、偏极客的个人财务工具 | 以桌面/自托管和文本账本为中心，不是手机随手记账的交互 |

## 最后的选择

高赞项目给出的共识很一致：

1. **Local-first / 隐私**：自己的账，最好不要先交给一个账号系统。
2. **低摩擦记录**：打开就能记，分类、账户、日期不能拖慢一笔记录的完成。
3. **温和的反馈**：不是让人产生消费焦虑，而是用预算、分类占比、节奏和小发现帮助理解自己的钱。

所以「小盐账本」是一个**原创的零依赖手机优先 PWA**，而不是对某个重型项目的硬套或换皮：

- 参考了 Actual Budget 的 local-first 原则 → 使用浏览器本地存储，无需注册、没有云端服务；
- 参考了 Cashew 的移动优先记账体验 → 单手可达的底部导航、常用分类快捷记、底部弹层、预算和图表；
- 参考了 ezBookkeeping 对明细和报表的清晰组织 → 按日分组的流水、搜索/收支筛选、分类排行、收支分布和月度节奏；
- 没有复制任何开源项目的代码、图标或 UI 素材，所有界面、文案、插画和「盐」字图标均为本项目制作，采用 MIT 许可。

目标不是再做一个功能大而全的财务系统，而是做一个**她愿意每天打开的小账本**。
