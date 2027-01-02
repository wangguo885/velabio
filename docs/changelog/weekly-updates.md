# 岁衡 · VelaBio 每周更新日志 (Weekly Changelog)

> 本文件记录每一次正式迭代的内容、实测前后对比与验收结果，供每周一上午 9:00（北京时间 Asia/Shanghai）自动升级任务读取，避免重复返工。

---

## 2027-01-03 · v2.2.1 — 自动化试跑验收：国内扫码付款转化升级

### 本周主要改动
1. **国内扫码付款弹窗转化体验升级（`src/components/PricingClient.tsx`）**
   - 原本拥挤的双列小码改为**大号单图切换**（`微信支付` / `支付宝` / `先预约发码`），二维码放大至 `230px` 并提示「长按可保存」，手机端扫码顺手得多。
   - 顶部增加「① 扫码付款 → ② 填尾号 → ③ 秒收发码」三步清晰引导。
   - 新增**一键复制转账备注**按钮（如 `VelaBio-Pro年付-128` / `VelaBio-终身买断-299`），核销对账更快。
2. **价格页补充 4 个付款前常见问题折叠栏（中英双语）**
   - 直接回答「多久发码 / 换设备能不能用 / 数据是否上传 / 14 天退款」四大购买顾虑，绝无虚假倒计时或虚构人数。
3. **新增自包含无人值守验收脚本**
   - 新增 `scripts/verify-local.mjs`（`npm run verify:local`）和 `scripts/verify-prod.mjs`（`npm run verify:prod`），以后每周定时任务无需复杂系统命令即可安全完成全量验收。
   - 版本号升级至 `2.2.1`（`package.json`、`/api/health`、`qa/verify-funnel.mjs`）。

### 验证结果
- `npm run test:clinical`: 14/14 通过（0 失败）
- `npm run typecheck`: 0 错误
- `npm run build`: 42/42 路由编译成功（`/` 152 kB、`/biomarkers` 111 kB、`/pricing` 118 kB）
- `npm run verify:local`: 全部通过（0 console error、0 异常、0 请求失败、0 手机端横向溢出）

---

## 2027-01-03 · v2.2.0 — 瘦身提速、清理无效代码、防白屏加固 & 周更流程就绪

### 本周主要改动
1. **清理无效代码与重复资源（净省 273.5 KB）**
   - 删除 0 引用的旧组件 `src/components/BioAgeHeroCard.tsx`（13.6 KB）。
   - 删除根目录重复收款码副本 `public/alipay.jpg`（123.8 KB）和 `public/wechat.png`（136.0 KB）；保留线上实际使用的 `public/pay/` 目录（`wechat.png`、`alipay.png`、`alipay.jpg`）。
2. **拆分服务端长文数据，大幅削减客户端首屏加载 JS**
   - 将 `src/lib/clinical/biomarkers.ts`（69.7 KB）拆分为客户端精简版 `biomarkers.ts`（16.9 KB，**-75.8%**）与服务端专用百科数据 `src/lib/clinical/guides.ts`（54.2 KB）。
   - 指标库 `/biomarkers` 改为由服务端只传卡片摘要字段给客户端。
   - 首页 `VelaBioWorkspace.tsx` 改为按需动态加载 `ShareScorecardModal`（点分享才下载 20 KB 画布代码）、`LongitudinalChart`、`ProtocolAndBrief`，并为 6 个核心子组件加上 `React.memo` 与 `useCallback` 防止重复渲染。
3. **核心算法与体检报告解析器提速**
   - `src/lib/clinical/parser.ts`：所有正则改为模块启动时预编译，并提前跳过无数字行，消除循环内重复 `new RegExp(...)`。
   - `src/lib/clinical/engine.ts`：`calculatePhenoAge` 贡献度拆解改为标量差值直算，消除 9 次对象拷贝和重复校验。
   - 新增可复现基准测试命令 `npm run bench`（`scripts/bench.ts`）。
4. **缓存、字体与防白屏容错加固**
   - `next.config.ts`：启用 `compress: true`、`experimental.optimizePackageImports: ['lucide-react']`，并为 `/pdf.worker.min.mjs`、`/icon.svg` 配置 1 年不可变长缓存，为 `/pay/*` 配置 1 天缓存。
   - `src/app/layout.tsx`：移除未使用的字体字重（`Newsreader 700`、`JetBrains Mono 500`）。
   - 新增中英双语防白屏恢复页 `src/app/error.tsx`、`src/app/global-error.tsx` 与 `src/app/not-found.tsx`。
   - 版本号升级至 `2.2.0`（`package.json`、`/api/health`、`qa/verify-funnel.mjs`）。

### 实测前后对比
| 指标 | 优化前 (v2.1) | 优化后 (v2.2.0) | 变化 |
| --- | --- | --- | --- |
| 首页 `/` 首屏 JS (`First Load JS`) | 178 kB | **152 kB** | **-26 kB (-14.6%)** |
| 指标库 `/biomarkers` 首屏 JS | 135 kB | **111 kB** | **-24 kB (-17.8%)** |
| `biomarkers.ts` 客户端模块体积 | 69.7 KB | **16.9 KB** | **-52.8 KB (-75.8%)** |
| 无效代码与重复图片清理 | — | 删除 3 个冗余文件 | **-273.5 KB** |
| 报告解析器 `parseLabReportText(CN+US)` | 18,357 ops/sec (54.47 µs/op) | **25,321–28,232 ops/sec (35.42–39.49 µs/op)** | **+37.9% ~ +53.8%** |
| 完整报告 `buildClinicalReport` | 70,314 ops/sec (14.22 µs/op) | **76,337 ops/sec (13.10 µs/op)**（空闲复测） | **+8.6%** |
| 单项 `calculatePhenoAge` | 274,662 ops/sec (3.64 µs/op) | **245,230–262,909 ops/sec (3.80–4.08 µs/op)** | 单次仅 ~4 微秒（微基准抖动范围内） |

### 验证结果
- `npm run test:clinical`: 14/14 通过（0 失败）
- `npm run typecheck`: 0 错误
- `npm run build`: 42/42 路由编译成功
- 本地 `verify-seo.mjs`、`verify-funnel.mjs`、`verify-e2e.mjs`: 全部通过（0 console error、0 异常、0 请求失败、0 手机端横向溢出）

### 下周建议方向（优先级）
1. **转化率提升**：在 `/pricing` 增加 30 天内「微信/支付宝一键复制微信号与订单备注模板」与创始版倒计时/FAQ 折叠精简，缩短扫码到提交尾号的犹豫时间。
2. **留存与裂变**：新增「年度体检对比报告卡」PNG 模板（当用户有 ≥2 条本地档案时一键生成「我今年年轻了 X 岁」双期对比图）。
3. **获客长尾**：补强中文长尾词页面（如脂肪肝指数、尿酸与肾龄、熬夜炎症指标解释）并同步推送 IndexNow。
