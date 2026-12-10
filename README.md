# CET Field Notes · 四六级学习手账

> 在线演示：<https://ysbfsy.github.io/cet-field-notes/>  
> 项目仓库：<https://github.com/ysbfsy/cet-field-notes>  
> 融合实验报告：[CET-Field-Notes-四模块融合实验报告-最终版.docx](docs/CET-Field-Notes-四模块融合实验报告-最终版.docx)

基于 **Vue 2.7.16** 的四六级学习工作台，已从单 HTML + CDN 版本重构为标准 Vue 2 工程：

- **Vite 4** 构建与热更新
- **Vue Router 3** 管理五个学习页面
- **Options API + `.vue` 单文件组件**
- `Vue.observable` + `localStorage` 保存学习进度
- 五个页面的内容改为从 `public/mock/*.json` 异步读取
- 页面包含加载中、加载失败、重试三种状态

## 团队与模块

本仓库是四人提交包的融合版本：

| 成员 | 负责模块 | 主要内容 |
| --- | --- | --- |
| （A） | 数据层 + 学习概览 | `public/mock/dashboard.json`、`src/api/study.js`、概览页异步数据流 |
| （B） | 词汇 | 20 个核心词、3 个待复习词、词汇卡交互 |
| （C） | 听力 + 阅读 | `study.js` 超时/校验、两页三态与防竞态、`paperId`、骨架屏样式 |
| （D） | 写作 + 外壳 | 写作 JSON、写作页响应式样式、页脚团队信息 |

```bash
cd cet-field-notes
npm install
npm run dev
```

浏览器访问 Vite 输出的地址（默认 `http://localhost:5173`）。

> Windows PowerShell 如果提示 `npm.ps1 cannot be loaded because running scripts is disabled`，把命令换成 `npm.cmd install`、`npm.cmd run dev`、`npm.cmd run build` 即可。本项目已用 `npm.cmd run build` 验证构建通过。

生产构建：

```bash
npm run build
npm run preview
```

构建产物在 `dist/`。

## 页面

- **学习概览**：CET-4 / CET-6 目标切换、考试倒计时、今日任务环、连续打卡、词汇/听力/写作数据、本周节奏图、待复习词、训练模块入口。
- **词汇闪卡**：20 张学术高频词卡，3D 翻面、浏览器发音、三档掌握度评分、会话进度、快捷键。
- **听力精练**：模拟波形播放器、浏览器语音朗读、答题卡、提交判分、原文与翻译。
- **阅读精读**：CET-6 难度文章、段落荧光标记、计时器、三题作答与解析。
- **写作工坊**：30 分钟倒计时、150–200 词进度、草稿自动保存、短语插入、结构提纲、本地启发式自评、高分范文。

学习进度、阅读/听力计时、写作倒计时与写作草稿都会写入 `localStorage`，切换页面或刷新后仍然保留。

## 数据源

五个页面的内容不在组件里写死：

```text
public/mock/dashboard.json
public/mock/vocabulary.json
public/mock/listening.json
public/mock/reading.json
public/mock/writing.json
```

页面通过 [src/api/study.js](src/api/study.js) 的 `getDashboard()`、`getVocabulary()` 等函数读取 JSON。修改 JSON 后刷新页面即可看到变化，不需要改 Vue 文件。后续接真实后端时，只需要替换 `src/api/study.js` 内的请求地址或实现。

## 目录结构

```text
cet-field-notes/
├─ index.html                  # Vite 入口
├─ package.json
├─ vite.config.js
├─ src/
│  ├─ main.js                  # Vue 2 启动入口
│  ├─ App.vue                  # 应用外壳、侧栏/顶栏/页面容器
│  ├─ router/index.js          # Vue Router 3（hash 模式）
│  ├─ store/index.js           # 响应式 store + localStorage
│  ├─ api/study.js             # 本地 JSON 请求层
│  ├─ data/index.js            # nav / exam 固定配置
│  ├─ utils/                   # 时钟、日期、通知事件总线
│  ├─ components/              # AppIcon / IconSprite / Sidebar / Topbar / Toast
│  └─ views/                   # 五个异步数据页面
├─ public/mock/                # 页面数据 JSON
│  ├─ dashboard.json
│  ├─ vocabulary.json
│  ├─ listening.json
│  ├─ reading.json
│  └─ writing.json
├─ css/                        # 设计系统样式源文件（由 main.js 引入）
└─ js/                         # 旧 CDN 版组件，已不参与新构建
```

> 当前页面数据全部来自 `public/mock/`，`js/` 目录已不再参与构建，可以删除。

## 项目文档

- [文档专用架构图 PNG](docs/architecture-report.png)：按 A4 正文 15.4cm 宽度反推字号，2400×1520，插入 Word 后文字清晰。
- [文档专用源文件 HTML](docs/architecture-report.html)：文档版的 HTML 源文件，修改后重新截图即可。
- [全尺寸表格版 PNG](docs/architecture-formal.png)：信息更全，适合放在附录或大版面展示。
- [全尺寸表格版源文件 HTML](docs/architecture-formal.html)：可编辑的表格版流程图。
- [卡片版架构图 PNG](docs/architecture.png)：视觉更轻的展示版，适合 PPT。
- [卡片版源文件 HTML](docs/architecture.html)：卡片版的可编辑源文件。
- [四模块融合实验报告 DOCX](docs/CET-Field-Notes-四模块融合实验报告-最终版.docx)：包含分工核对、数据流、四个模块实现、交互矩阵、融合冲突、测试截图和复现命令。
- [Vue 2 实现说明 DOCX](docs/CET-Field-Notes-Vue2-实现说明.docx)：早期按课程模板整理的技术说明，数据层部分以本 README 和融合报告为准。

> Word 插入建议：使用“嵌入型”，宽度设为 **15.4cm**，锁定纵横比；不要拉伸到 16cm 以上，也不要在“压缩图片”里选“使用文档分辨率”。

## 快捷键

| 按键 | 作用 |
| --- | --- |
| `Space` / `Enter` | 翻转当前词汇卡 |
| `1` | 不认识 |
| `2` | 有点模糊 |
| `3` | 认识 |
| `Esc` | 关闭移动端导航 |

## 数据重置

浏览器控制台执行：

```js
window.CETStore.reset();
location.reload();
```

## 说明

- 听力音频使用浏览器 `speechSynthesis` 模拟，不支持时降级为静音计时模式。
- 写作自评是本地词数、独特词、衔接词和句长的启发式统计，不调用任何大模型接口。
- 题库与统计数据均为演示内容，接入真实接口时替换 `src/api/study.js` 的 `getJson` 实现，页面无需改动。
- 路由使用 hash 模式，部署到任意静态服务器都不需要额外的 history fallback。
