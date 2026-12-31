# Product Manager Portfolio Template：把「我负责」写成可追问的项目案例

**「我负责新手引导优化，效果不错。」如果面试官再问一句，你会拿出什么证据？**

[**在线 Demo：试一次改写对比 →**](https://haimuhaimu.github.io/strategy-product-portfolio-template/#instant-diagnostic)　[查看作品集成品](https://haimuhaimu.github.io/strategy-product-portfolio-template/#projects)

点「看改写示例」，从一句空泛的描述看到改写前后多了哪些证据。也可以粘贴一段脱敏经历，改一句再测。**无需登录、安装或 API Key，诊断在浏览器本地完成。**

给产品经理、AI 产品经理和运营的开源模板。准备好后，用自己的 Agent 选出三个案例，做证据审计和隐私检查，再生成可部署的网站。

> Building a product or operations portfolio? Compare two drafts locally, then turn three case studies into a website with your own agent. The demo and evidence rules are in Chinese.

[用 Agent 开始制作](https://haimuhaimu.github.io/strategy-product-portfolio-template/start/) · [检查并下载作品集](https://haimuhaimu.github.io/strategy-product-portfolio-template/launchpad/) · [比较四种模板](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/)

![产品经理与运营作品集模板：三个案例、证据快览与思考星图](public/images/portfolio-preview.png)

[![CI](https://github.com/haimuhaimu/strategy-product-portfolio-template/actions/workflows/portable-build.yml/badge.svg)](https://github.com/haimuhaimu/strategy-product-portfolio-template/actions/workflows/portable-build.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-1437d6?logo=github)](https://haimuhaimu.github.io/strategy-product-portfolio-template/)
[![Next.js 16.3](https://img.shields.io/badge/Next.js-16.3-000000?logo=next.js)](https://nextjs.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-d84b28.svg)](LICENSE)

[查看社区案例](https://haimuhaimu.github.io/strategy-product-portfolio-template/showcase/) · [查看贡献指南](CONTRIBUTING.md) · [提交你的 Showcase](https://github.com/haimuhaimu/strategy-product-portfolio-template/issues/new?template=showcase.yml) · [查看源码](https://github.com/haimuhaimu/strategy-product-portfolio-template)

## 为什么不是普通 Portfolio Template

大多数 portfolio template 解决的是“如何展示”；这个项目先解决“应该展示什么、凭什么相信”。Agent 会从原始材料中精选三个案例，区分事实、个人贡献和待补充信息，再根据证据类型选择 Atlas、Growth、Systems 或 AI Workflow。它既能用于产品经理与运营求职，也能承接 AI product manager portfolio 和 product case study 的证据表达，而不是退化为换配色的个人主页。

核心闭环是：`材料盘点 → 单问题追问 → 三案例精选 → 证据与隐私检查 → 模板匹配 → GitHub Pages 发布`。整个过程不要求上传材料到服务端，也不会为填满页面而编造指标、职责或结果。[查看 portfolio-story-builder Agent 工作说明 →](skills/portfolio-story-builder/)

## 试一次返修决策

默认 Atlas 主页的 `#imagepick-decision` 展示一个模拟案例。访客可以切换处理方式，试试同名换图，再点「凭什么？」核对 [ImagePick 的公开实现和测试](https://github.com/haimuhaimu/image-pick/tree/05172f8156f7a3c70ff3abb59e4e4065c4a1576b)。画面取自该版本的两个合成示例，V2 / V3 情节为教学改编，不会真的改图或调用模型。`npm run init` 会移除 `home.imagePickDecision`，个人站点不会默认展示这个示例。

## 先体验：同样 2 分，为什么写法不同？

用这段虚构经历试一下：「我负责新手引导优化，梳理了首次使用时遇到的主要问题。」

1. 点「立即诊断证据」。这段只命中贡献边界，得 1/5。
2. 末尾添上「做了访谈。」再点「复测并对比」，会多出方法证据，变成 2/5。
3. 把「做了访谈。」换成「制作了原型。」再测。仍然是 2/5，但新增了资产证据，方法证据不再被识别。

这里检查的是文字线索，不是项目质量。真实经历只写自己做过、确认能披露的事。换项目时点「清除对比，保留文字」。对比只用当前页面上次成功诊断的结构摘要，编辑后旧结果不可再分享，刷新清空。分享链接、PNG 和摘要仅针对本次诊断，不附带前稿或对比。

打开[在线 Demo 的即时诊断](https://haimuhaimu.github.io/strategy-product-portfolio-template/#instant-diagnostic)，粘贴一段项目经历，即可在浏览器本地检查结果证据、口径、方法、资产和贡献边界。原文不会上传，输出只包含覆盖情况、常见隐私风险数量和最优先的补证据问题。诊断完成后可以一键复制可转发链接：链接只在 URL Fragment 中携带带版本号的安全白名单结果，不含原文、敏感命中或空泛表达详情，接收者打开即可看到结果并继续自测；也可以下载本地生成的 PNG 安全分享卡。

安全分享链接不使用 query、服务端 API 或外部请求。链接与 PNG 分享卡中的体验入口均在浏览器中根据当前 `origin` 和 GitHub Pages `basePath` 动态生成，因此 fork、仓库子路径和自定义域名部署都可直接使用。非法、被篡改或超长的分享载荷会被拒绝，不会回填为诊断结果。

这一步不需要简历、账号或 `projects.json`。它只判断文字中的证据结构，不替代事实核验，也不会自动编造缺失结果。首页另有 3 组面向产品经理与运营的匿名 Before / After 教学案例，可以直接载入诊断区。这些交互均在浏览器本地完成，不调用服务端 API。

## 两种完整制作方式

### A. 用自己的 Agent（推荐）

任何能够访问网页、读取仓库并生成文件的个人 Agent 都可以使用这套方法。把简历、项目材料和下面的提示词一起交给它：

```text
请作为我的作品集 Agent，先阅读：
https://github.com/haimuhaimu/strategy-product-portfolio-template/blob/main/skills/portfolio-story-builder/SKILL.md

请盘点我提供的全部材料，每次只问一个最关键的问题，从全部经历中精选三个代表项目。只使用我提供或确认的事实，不要编造指标、客户、职责或结果；信息不足时写“待补充”。发布前检查隐私，并生成 v2 projects.json。如果你有目标仓库权限，请接入 data/projects.json，运行仓库已有的测试、代码检查、构建和网页检查，通过后部署预览。
```

完整可复制版本在 [`/start/`](https://haimuhaimu.github.io/strategy-product-portfolio-template/start/)。工作过程是：

`把材料交给 Agent → 回答少量关键问题 → 获得并发布作品集`

### B. 已有 `projects.json`

打开[作品集检查与下载](https://haimuhaimu.github.io/strategy-product-portfolio-template/launchpad/)，在浏览器本地导入文件。工具会检查文件结构、三个代表项目、占位内容、证据完整度、隐私和内容关联，并给出“需要处理 / 可以继续 / 检查通过”的明确结论。

文件不会上传；刷新页面即可清空。通过隐私与内容关联检查后，可以分别下载 5 个发布文件：

- `projects.json`
- `audit-report.json`
- `RELEASE_CHECKLIST.md`
- `SHARE_COPY.md`
- `SHOWCASE_ENTRY.json`

## Agent 会在后台做什么

1. 盘点简历、项目文档和零散材料，确认目标岗位与公开边界。
2. 一次只追问一个高价值问题，材料足够时直接继续。
3. 从全部经历中精选三个项目，覆盖核心能力、复杂推进和差异化。
4. 检查结果口径、个人贡献与团队边界，不虚构指标或因果。
5. 删除内部链接、用户明细、密钥、项目代号和未经确认的精确数据。
6. 生成 v2 `projects.json`，有仓库权限时继续接入、测试、构建和部署。

## 四种展示结构

四种结构读取同一份作品集事实，只调整招聘官先看到的信息顺序：

| 展示结构 | 优先突出 | 更适合的材料 |
| --- | --- | --- |
| [Atlas](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/atlas/) | 个人判断、代表项目与证据图谱 | 综合型产品或运营经历，三个项目能共同支撑一条判断主线 |
| [Growth](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/growth/) | 指标、实验与增长闭环 | 增长、转化、留存材料较强，并且有基线、对照、时间窗或护栏 |
| [Systems](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/systems/) | 系统机制、资产与协作边界 | 平台、策略、治理、跨团队项目，能拿出采用事实或机制资产 |
| [AI Workflow](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/ai-workflow/) | 人机工作流、评估、护栏与回滚 | AI、Agent、自动化项目，能说清任务边界、评估和人工接管 |

选择时不要先看模板名字，先看现有材料：跨项目判断与证据回链完整，选 Atlas；指标口径、实验和护栏完整，选 Growth；规则、系统边界、采用与协作契约更强，选 Systems；任务、人机分工、评估、降级和回滚更强，选 AI Workflow。材料暂时支撑不了某套结构时，先补证据，不要把目标岗位想看到的效果写成已经发生的事实。

[模板库](https://haimuhaimu.github.io/strategy-product-portfolio-template/templates/)保留四种结构的快速比较；四个详情页会进一步解释适合与不适合人群、招聘官阅读路径、证据清单、常见误用、Agent 补材料方法和 `projects.json` 字段映射。[作品集检查与下载](https://haimuhaimu.github.io/strategy-product-portfolio-template/launchpad/)会根据已提供的真实内容给出排序、加分理由和缺口。手动选择展示结构不能绕过隐私或内容关联检查。

## 动效原则与降级

v0.7.1 的动效只帮助读者理解信息关系，不承担内容呈现：Atlas 用档案展开与坐标扫描表达“证据可追溯”，Growth 用指标卡节奏和闭环轨迹表达“实验—复盘”，Systems 用系统域建立与连线表达“机制—边界”，AI Workflow 用“人 → Agent → 工具 → 结果 → 人工复核”的脉冲流表达人工接管、评估与回滚。页面不滚动数字，也不会为动效生成指标、状态或项目事实。

- 章节会随视口位置渐入、保持清晰，再在离开时轻柔渐出；卡片、机制节点和详情条目会分层进入，避免整页同时浮动。
- 支持 CSS view timeline 的浏览器使用滚动驱动动效；其他浏览器由轻量观察器补齐双向显隐。两种路径都保持服务端正文和关闭 JavaScript 时的完整可读。
- 自动动画只使用 `transform`、`opacity` 与 SVG `stroke` 等低成本属性，避免改变布局尺寸；移动端会减少装饰轨迹和缩短入场。
- `prefers-reduced-motion: reduce` 会关闭自动动效、滚动显现、阅读进度动画与平滑滚动，不影响导航、星图点击或键盘操作。
- hover 反馈只对 fine pointer 启用；触屏使用点击，键盘保留 `focus-visible` 与星图方向键浏览。复制、下载结果通过既有状态和 `aria-live` 反馈。

## 隐私与边界

Agent 只能依据用户材料组织内容。证据不足处应明确标记“待补充”，不得编造指标、客户、职责、结果或个人贡献。默认删除内部链接、用户明细、密钥、项目代号和未经确认可披露的精确业务数据。公开示例统一使用中性业务描述，并将可反向识别的规模、比例与排名改写为“明显提升”“可观比例”“大规模覆盖”等范围表达，同时明确标注“具体数据已脱敏”，保留结果口径、采用事实和贡献边界。

自动检查不能判断组织保密规则。发布前仍需本人确认：别名是否充分、指标是否允许披露、截图是否安全、联系方式是否愿意公开。

<details>
<summary><strong>高级开发与本地发布说明</strong></summary>

### 数据接入

Agent 生成文件后，将其写入 [`data/projects.json`](data/projects.json)，再运行：

```bash
npm ci
python3 skills/portfolio-story-builder/scripts/audit_portfolio.py data/projects.json --strict --output audit-report.json
npm run test:portfolio-v2
npm run test:public
npm run test:server
npm run lint
npm run build
npm run check:seo
npm start
```

`npm start` 会在 `127.0.0.1:3000` 预览 `out/` 中的静态导出；请先运行
`npm run build`。可用 `npm start -- --port 4173` 更换端口，也支持 `HOST` / `PORT`
环境变量（命令行参数优先）。这是本地验收工具，不是生产服务器；默认仅监听本机。
预览期间不要修改导出目录或其符号链接；若显式绑定其他地址，请仅在可信网络中使用。
它按站点根路径提供文件，不挂载 GitHub Pages 子路径。若上一次为 Pages 构建，
请先清除本地子路径设置，并用 `NEXT_PUBLIC_BASE_PATH=false npm run build` 重新构建再预览
（PowerShell 中先设置 `$env:NEXT_PUBLIC_BASE_PATH="false"`，再运行构建）。

构建结果位于 `out/`，可发布到 GitHub Pages、Vercel 或其他静态托管服务。

### 本地开发

```bash
npm ci
npm run dev
```

打开 `http://localhost:3000/`。可视化配置页位于 `http://localhost:3000/config/`，它是保留给高级使用者的本地工具，不是默认主路径。

### GitHub Pages 子路径

项目会根据 `GITHUB_REPOSITORY` 推断仓库子路径，也可显式设置：

```bash
NEXT_PUBLIC_BASE_PATH=/preview npm run build
NEXT_PUBLIC_SITE_URL=https://portfolio.example.com NEXT_PUBLIC_BASE_PATH=false npm run build
```

### 数据与代码位置

```text
skills/portfolio-story-builder/  Agent 的访谈、选项目、检查与生成说明
data/projects.json               网站读取的作品集数据
src/app/start/page.tsx           两种开始方式与通用提示词
src/app/templates/page.tsx       四种展示结构说明
src/app/launchpad/page.tsx       作品集检查与下载
src/lib/launchpad.mjs            本地检查与 5 个发布文件生成
src/app/config/page.tsx          高级本地配置工具
showcase/entries/                公开作品示例
out/                             npm run build 生成的静态网站
```

完整字段兼容性以模板类型、数据整理逻辑和测试结果为准。旧数据缺少展示结构选择时默认使用 Atlas；下载时只写入最终选择，不改写项目事实。

</details>

## Showcase 与贡献

Showcase 使用“一位贡献者一个 JSON”的方式，避免多人修改同一清单。v0.9.5 会为每个通过 Loader 校验的条目生成可分享的静态详情页；列表与搜索结构化数据指向站内详情，原始 `publicUrl` 继续作为“访问公开作品”入口。详情页只展示白名单字段，并支持系统分享、安全复制当前站内 URL，以及纯本地生成不含外部图片的 PNG 分享卡：

- 流程与字段说明：[`showcase/README.md`](showcase/README.md)
- 公开字段约束：[`showcase/schema.json`](showcase/schema.json)
- 独立详情页：`/showcase/<slug>/`（静态生成、可索引、含 canonical 与分享元数据）
- 维护者自测：[`showcase/entries/maintainer-ai-pm.json`](showcase/entries/maintainer-ai-pm.json)
- 本地投稿助手：[`/launchpad/showcase/`](https://haimuhaimu.github.io/strategy-product-portfolio-template/launchpad/showcase/)（解析、校验、下载与 Issue 摘要均在浏览器本地完成）
- 提交入口：[Showcase Issue](https://github.com/haimuhaimu/strategy-product-portfolio-template/issues/new?template=showcase.yml)（会公开显示 GitHub 账号，不是真正匿名）

详细能力边界见 [`skills/README.md`](skills/README.md)，版本变化见 [`CHANGELOG.md`](CHANGELOG.md)，贡献流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

## 开源许可

代码使用 [MIT License](LICENSE)。安全问题和敏感信息披露方式见 [`SECURITY.md`](SECURITY.md)。
