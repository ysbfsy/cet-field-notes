# A（杨硕）答辩问答与实验准备

> 项目：`cet-field-notes-merged`  
> 负责范围：数据层 + 学习概览 + 整体项目融合 / PPT  
> 核心文件：`public/mock/dashboard.json`、`src/api/study.js`、`src/views/DashboardView.vue`

---

## 0. 30 秒开场

我负责 A 部分：数据层、学习概览页，以及最后的项目融合和 PPT。

具体做了三件事：

1. 把原来写在组件里的静态题库拆成 `public/mock/*.json`，并约定五个页面的数据结构；
2. 写统一的 `src/api/study.js` 请求层，让页面通过 `getDashboard()`、`getVocabulary()` 等函数取数；
3. 把学习概览页改成 `created → 请求 → loading / error / 正常渲染` 的异步流程，最后和 B/C/D 的页面合并，跑构建和五个路由验证。

一句话：**页面不再 import 写死的数据，而是运行时读取本地 JSON；以后换真实后端只改 API 层。**

---

## 1. 高频问答（22 题）

### 一、分工与整体

#### Q1. 你在这个项目里具体负责什么？

**答：**

我负责三块：

- **数据层**：`public/mock/dashboard.json`、五个 JSON 的字段约定、`src/api/study.js` 的统一请求函数；
- **学习概览页**：`DashboardView.vue` 的异步加载、loading/error/retry、周图表和模块进度；
- **整体融合与 PPT**：把 B/C/D 的页面合进同一套数据接口，跑 `npm run build`、检查五个路由，整理架构图和答辩 PPT。

我的验收动作是：**只改 `dashboard.json` 里的分钟数，刷新页面后图表变化，不改任何 `.vue` 文件。**

---

#### Q2. 原来直接 `import` 数据也能显示，为什么要改成 JSON？

**答：**

因为 `import` 是**构建时**把数据打进 JS 包里。数据改了必须重新 build，页面不能独立于代码更新。

改成 JSON 后：

- 数据在**运行时**通过 `fetch` 读取；
- 改 JSON、刷新页面就能看到变化；
- 加载失败可以显示错误和重试；
- 以后接真实后端，只替换请求层，页面不用动。

这也是段工意见里“读取本地文件、动态渲染”的要求。

---

#### Q3. 为什么拆成 5 个 JSON，而不是一个大的 `data.json`？

**答：**

- 一个页面一个文件，B/C/D 各改各的，减少互相覆盖；
- 文件小，按页面按需请求，不做一次性大包；
- 页面和数据的对应关系清楚：`dashboard.json`、`vocabulary.json`、`listening.json`、`reading.json`、`writing.json`；
- 以后接后端，可以自然对应五个接口。

`dashboard.json` 是概览页的聚合数据，包含 `weekly`、`moduleMeta`、`reviewWords`、`quote`，不是把五个页面的所有内容都塞进去。

---

#### Q4. 四个人怎么融合？遇到冲突怎么办？

**答：**

先定“边界”，再合并：

1. **接口边界**：每个人只调用 `src/api/study.js` 里约定好的 `getX()`，不自己写一套 fetch；
2. **文件边界**：B 负责词汇页和 `vocabulary.json`，C 负责听力和阅读，D 负责写作和外壳，我负责概览和公共数据层；
3. **合并顺序**：先合数据层和 JSON，再合页面，最后统一 CSS/README/报告；
4. **验证**：`npm run build`、五个路由逐个打开、Network 看 JSON 请求、改 JSON 看页面变化。

冲突主要是重复的数据和同名样式。处理方式是：删掉各页面里的静态 import，统一走 API；样式类名加页面前缀，公共状态样式放 `css/app.css`。

> C 的提交是 backup 版本，源代码和基线一致。融合时保留了他负责的听力和阅读模块，并统一接入 JSON 数据层。

---

#### Q5. 你在 PPT / 架构图里怎么体现自己的工作？

**答：**

架构图分三层：

- **构建层**：npm → Vite → `@vitejs/plugin-vue2` → `dist/`；
- **应用层**：`index.html → main.js → App.vue → Router → views`，以及 store/localStorage；
- **数据层**：`views → api/study.js → fetch → public/mock/*.json`，虚线是后续真实 REST API。

PPT 里重点讲“**从静态 import 到运行时 JSON**”这一条变化，再用“改 JSON 刷新图表”的现场演示证明，而不是只放一张好看的图。

---

### 二、数据层

#### Q6. 从打开概览页到图表出现，完整调用链是什么？

**答：**

```text
刷新页面
→ Vue Router 匹配 /dashboard
→ DashboardView created()
→ loadDashboard()
→ getDashboard()
→ getMock("dashboard.json")
→ mockUrl() 拼出完整地址
→ requestJSON() 调 fetch()
→ response.ok 检查
→ response.json() 解析
→ 赋值给 weekly / moduleMeta / reviewWords / quote
→ loading = false
→ 模板渲染图表
```

如果中间任何一步失败，`catch` 把错误写进 `error`，`finally` 把 `loading` 置为 false，模板显示错误卡片和“重新加载”按钮。

---

#### Q7. 为什么用 `fetch`，不用 axios 或 Mock.js？

**答：**

- 项目只有两个运行时依赖：Vue 和 Vue Router，`fetch` 是浏览器自带的，不需要再加包；
- 数据放在 `public/mock/`，是真实的同源静态文件，`fetch` 直接请求就能工作；
- **Mock.js 拦截的是 `XMLHttpRequest`，不是原生 `fetch`**。如果直接上 Mock.js，当前 `fetch` 不会被拦截，反而要多引 axios；
- 现在这版是“本地 JSON + fetch”的轻量 mock，效果上满足“本地文件动态渲染”。

如果老师明确要求 Mock.js 拦截，只需要把 `requestJSON` 的内部实现换成 `axios + Mock.mock`，`getDashboard()` 等函数名和页面都不用改。

---

#### Q8. 为什么 URL 不直接写 `/mock/dashboard.json`？

**答：**

因为 `vite.config.js` 里 `base` 是 `"./"`，项目可能部署在子目录，比如 `/cet/`。

如果写死 `/mock/...`，请求会跑到域名根目录，子目录部署就 404。

当前实现是：

```js
const base = import.meta.env.BASE_URL || "/";
const dir = base.endsWith("/") ? base : `${base}/`;
return new URL(`${dir}mock/${file}`, document.baseURI).href;
```

这样开发环境、打包后、子目录部署都能算对地址。

---

#### Q9. 请求超时、404、JSON 格式错误分别怎么处理？

**答：**

`requestJSON()` 里做了四类处理：

1. **超时**：`AbortController` + 8 秒定时器，超时 abort，归类为 `TIMEOUT`；
2. **HTTP 状态**：`response.ok` 为 false 时，404/403/5xx 分别转成中文提示；
3. **JSON 解析失败**：`response.json()` 抛错时，归类为 `BAD_JSON`，提示“不是合法 JSON，检查逗号/引号”；
4. **网络错误**：归类为 `NETWORK`。

每个错误都带 `code`，页面可以直接显示中文，不用再猜“到底哪里错了”。

---

#### Q10. 为什么数据放 `public/mock`，不放 `src/assets`？

**答：**

`public/` 下的文件在构建时**原样复制**到 `dist/`，URL 稳定，适合运行时 `fetch`。

`src/assets` 里的资源会走 Vite 的打包/哈希流程，更适合图片、字体这种需要被引用的静态资源，不适合“我改一个 JSON 文件，页面刷新就变”的场景。

构建后可以在 `dist/mock/dashboard.json` 看到它，说明复制成功。

---

#### Q11. 以后接真实后端，页面要改吗？

**答：**

页面不用改，改 API 层：

- 保留 `getDashboard()`、`getVocabulary()` 等函数名和返回结构；
- 把 `mockUrl()` / `requestJSON()` 换成真实接口地址和请求实现；
- 处理 CORS、登录 token、错误码；
- 删除 `public/mock` 或只在开发环境保留。

这就是把数据层单独抽出来的价值：**页面依赖的是函数，不是文件。**

---

#### Q12. JSON 404 或格式错了，页面会白屏吗？

**答：**

不会。

- 404：`response.ok` 为 false，抛出带 `HTTP_404` 的错误；
- JSON 格式错误：`response.json()` 失败，抛 `BAD_JSON`；
- 页面 `catch` 到错误后显示错误卡片和“重新加载”，`finally` 保证 loading 结束。

可以现场把 `dashboard.json` 改名，刷新看到错误；改回来点“重新加载”恢复。

---

### 三、Dashboard 与 Vue

#### Q13. 为什么 `data()` 里要先把 `weekly`、`moduleMeta` 声明成空数组/空对象？

**答：**

两个原因：

1. **Vue 2 的响应式要求属性先在 `data()` 里登记**。后面 `this.weekly = data.weekly` 才会触发视图更新；如果一开始没有这个键，直接赋值可能不是响应式的。
2. 模板和计算属性会访问 `this.weekly.reduce(...)`、`this.moduleMeta[item.id]`，如果初始是 `undefined`，请求还没回来就报错。

所以先放空数组/空对象，等请求回来再填；这不是“多写”，是异步页面的安全初始状态。

---

#### Q14. 为什么在 `created()` 里加载，不在 `mounted()`？

**答：**

`created` 比 `mounted` 更早，而且请求数据不依赖 DOM，所以放在 `created` 可以更早开始请求。

`mounted` 里保留的是日期和问候语，因为它们要等组件挂载后设置，和网络请求无关。

严格说两者都能工作；这里选 `created` 是为了让“取数”尽早开始。

---

#### Q15. loading / error / 正常三态是怎么实现的？

**答：**

```js
data() {
  return { loading: true, error: "", weekly: [] };
}
```

```js
async loadDashboard() {
  this.loading = true;
  this.error = "";
  try {
    const data = await getDashboard();
    this.weekly = data.weekly || [];
  } catch (err) {
    this.error = err.message;
  } finally {
    this.loading = false;
  }
}
```

模板：

```html
<div v-if="loading">正在加载学习数据…</div>
<div v-else-if="error">错误信息 + 重新加载按钮</div>
<template v-else>正常内容</template>
```

“重新加载”按钮还是调用 `loadDashboard()`，所以失败后可以重试。

---

#### Q16. 周图表的周总数、平均、柱高怎么算？

**答：**

- `weekTotal`：7 天 `value` 求和；
- `weekAverage`：`weekTotal / 7`，按日历周算，未来两天是 0 也计入分母；
- `maxWeekly`：取最大值，并至少为 60，避免数值小时柱子顶到天花板；
- `barHeight`：`value / maxWeekly`，非零值最低 8%，零值给 4%，保证可见但不误导。

这些是展示层的缩放，不改变原始数据。

---

#### Q17. 我勾选今日任务，为什么周图表不跟着变？

**答：**

这是当前设计的一个边界，要如实说明：

- 今日任务和完成分钟数在 `store`（`localStorage`）里；
- 周图表的数据来自 `dashboard.json` 的 `weekly`，是演示用的快照；
- 两者目前没有做“任务完成 → 回写周数据”的联动。

如果要求实时联动，有两个方案：

1. 前端用 store 里的任务/计时数据计算当天的值；
2. 真实后端在任务完成时更新统计接口，页面重新拉取。

当前这版更适合演示“JSON 驱动渲染”，不是完整的统计闭环。老师如果追问，可以主动说这是下一步改进点，不要硬说“会自动更新”。

---

#### Q18. `moduleMeta` 缺一个模块会怎样？

**答：**

`modules` 计算属性里做了兜底：

```js
const info = this.moduleMeta[item.id] || {
  progress: 0,
  note: "",
  meta: ""
};
```

所以即使 JSON 少了 `writing`，页面也只是显示 0 进度，不会因为 `undefined.progress` 报错。

可以现场删掉一个模块测试，再恢复。

---

### 四、质量与不足

#### Q19. 快速点两次“重新加载”，或者请求没回来就切页面，会怎样？

**答：**

当前 Dashboard 没有做请求竞态控制：

- 快速点两次会发两个请求，后回来的覆盖先回来的；本地 JSON 内容一样，看不出来，但真实接口可能有顺序问题；
- 页面销毁后请求才回来，赋值不会让页面崩，但请求本身浪费了。

`src/api/study.js` 已经支持外部传入 `AbortSignal`，但 Dashboard 还没有接。更完整的做法是：

- `loadDashboard` 里创建 `AbortController`；
- `beforeDestroy` 时 abort；
- 加 `requestId`，只接受最后一次请求的结果；
- loading 时禁用重试按钮。

这是我知道的改进点，不回避。

---

#### Q20. 那你怎么证明页面不是“写死”的？
 
**答：**

三个证据：

1. DevTools → Network，刷新能看到 `mock/dashboard.json` 的 200 请求；
2. 改 JSON 里的数字，刷新后图表、周总数、平均值变化，`.vue` 一行没改；
3. `npm run build` 后，`dist/mock/dashboard.json` 存在，说明它是作为静态数据被复制，不是被打进组件常量。

---

#### Q21. 这个方案还有什么不足？

**答：**

- 没有真实后端、登录、权限，JSON 是演示数据；
- 周图表和任务 store 没有完全打通；
- Dashboard 没有做严格的 schema 校验（听力和阅读有 `assertPaper`，概览只有 `|| []` 兜底）；
- Dashboard 没有请求取消/竞态控制；
- 没有单元测试，主要靠构建、路由和手工场景验证。

下一步：补真实接口、统一统计数据源、加 Dashboard 校验和 AbortController、补测试。

---

#### Q22. 如果老师明确要求用 Mock.js 拦截，怎么办？

**答：**

当前用的是 `public/mock + fetch`，不是 Mock.js 拦截。  
如果必须用 Mock.js：

- 引入 `axios` 和 `mockjs`；
- 在 `src/api/study.js` 里用 `axios` 发请求；
- 用 `Mock.mock("/mock/dashboard", "get", ...)` 拦截；
- 保留 `getDashboard()` 等函数签名，页面不改。

但 Mock.js 拦截的是 XHR，原生 `fetch` 不会被拦截，所以不能只加 Mock.js 而继续用 fetch。

---

## 2. 八个实验（答辩前自己走一遍）

> 目标：每个实验都能说出“我改了什么、看到什么、说明什么”。

### 实验 1：改 JSON 分钟数，验证动态渲染

**步骤：**

1. 打开 `public/mock/dashboard.json`；
2. 把 `"value": 42` 改成 `"value": 80`；
3. 刷新 `/#/dashboard`；
4. 看周四柱高、周总数、周平均；
5. DevTools → Network → `dashboard.json`。

**预期：**

- 图表变化；
- 周总数从 223 变为 261；
- Network 200；
- 没有改任何 `.vue`。

**结论：** 页面是运行时读 JSON，不是构建时写死。

---

### 实验 2：404 错误与重试

**步骤：**

1. 把 `public/mock/dashboard.json` 改名为 `dashboard.json.bak`；
2. 刷新概览页；
3. 观察错误卡片和“重新加载”；
4. 改回文件名；
5. 点“重新加载”。

**预期：**

- 显示 404 相关错误；
- 页面不白屏；
- 恢复文件后点重试，图表回来。

**结论：** 错误被 API 层捕获，页面有三态。

---

### 实验 3：JSON 格式错误

**步骤：**

1. 在 `dashboard.json` 最后一个字段后加一个多余逗号，或把英文引号改成中文引号；
2. 刷新；
3. 观察 `BAD_JSON` 提示；
4. 改回。

**预期：**

- 显示“JSON 格式有误”；
- 不是控制台报一个看不懂的 `Unexpected token` 就结束。

**结论：** `response.json()` 的解析错误也被转成了可读信息。

---

### 实验 4：慢网络下看 loading

**步骤：**

1. DevTools → Network → 选 `Slow 3G`；
2. 刷新概览页；
3. 观察“正在加载学习数据…”；
4. 恢复网络。

**预期：**

- 加载卡片先出现，数据回来后显示图表；
- 不会先闪一个空图表/报错。

**结论：** `loading` 初始为 true，模板三态生效。

---

### 实验 5：删掉 `moduleMeta` 的一个模块

**步骤：**

1. 备份 `dashboard.json`；
2. 删除 `moduleMeta.writing`；
3. 刷新；
4. 观察写作模块卡片；
5. 恢复。

**预期：**

- 写作模块显示 0 进度/空说明；
- 页面不报 `undefined` 错误。

**结论：** `moduleMeta[item.id] || {...}` 的兜底有效。

---

### 实验 6：任务数据与图表数据的边界

**步骤：**

1. 在控制台执行 `window.CETStore.reset()`；
2. 刷新；
3. 观察今日任务环恢复默认；
4. 观察周图表是否变化。

**预期：**

- 今日任务、进度环变化；
- 周图表仍是 JSON 里的数据，不变。

**结论：** store 管本地进度，JSON 管展示快照；两者当前是分离的。这个实验能帮你回答 Q17。

---

### 实验 7：构建产物里确认 mock 文件

**步骤：**

1. `npm.cmd run build`；
2. 打开 `dist/mock/dashboard.json`；
3. `npm.cmd run preview`；
4. 打开预览地址，Network 看 `mock/dashboard.json`。

**预期：**

- `dist/mock/` 有五个 JSON；
- 预览页仍能请求到；
- 构建成功。

**结论：** `public/` 是原样复制，不是被打包进 JS。

---

### 实验 8：快速重试与请求竞态（可选）

**步骤：**

1. 先制造 404（改名）；
2. 恢复文件；
3. 快速点两次“重新加载”；
4. Network 看请求数。

**预期：**

- 可能看到两个 `dashboard.json` 请求；
- 本地内容一样，页面最终正常；
- 说明 Dashboard 还没有请求取消/竞态控制。

**结论：** 这是当前实现的不足，下一步用 `AbortController` + `requestId` 解决。听力和阅读页已经有类似处理，可以对照。

---

## 3. 三分钟演示顺序

| 时间 | 动作 | 要讲的话 |
| --- | --- | --- |
| 0:00–0:30 | 打开概览页 | 我负责数据层、概览、融合和 PPT |
| 0:30–1:00 | Network 过滤 `dashboard.json` | 页面不是 import，而是运行时 fetch |
| 1:00–1:40 | 把 42 改成 80，刷新 | 图表、周总数变化，`.vue` 没改 |
| 1:40–2:20 | 改名制造 404，再恢复重试 | loading/error/retry 三态 |
| 2:20–3:00 | 打开 `api/study.js`、`DashboardView.vue` | 调用链：created → getDashboard → fetch → JSON |

如果老师打断追问，优先讲 Q6 调用链、Q7 fetch/Mock、Q17 图表与任务边界。

---

## 4. 答辩前检查清单

- [ ] `npm.cmd run dev` 能打开五个路由；
- [ ] Dashboard 的 loading/error 模板确实生效（不要只声明变量）；
- [ ] `dashboard.json` 是合法 JSON；
- [ ] 改 JSON 后刷新，图表确实变化；
- [ ] 404 场景能出现错误卡片，恢复后能重试；
- [ ] `npm.cmd run build` 通过；
- [ ] `dist/mock/dashboard.json` 存在；
- [ ] 能说清楚 `getDashboard → getMock → mockUrl → requestJSON → fetch`；
- [ ] 能说清楚自己的不足：图表/任务未完全联动、Dashboard 无请求取消、没有真实后端；
- [ ] 不要背自己没运行的命令，不要说自己没看过的文件。

---

## 5. 一页纸速记

```text
我负责：数据层 + 概览 + 融合/PPT

数据流：
DashboardView.created
→ loadDashboard
→ getDashboard
→ getMock("dashboard.json")
→ mockUrl
→ requestJSON
→ fetch
→ response.json
→ weekly/moduleMeta/reviewWords/quote
→ loading=false
→ 渲染

关键文件：
public/mock/dashboard.json
src/api/study.js
src/views/DashboardView.vue
src/store/index.js
src/data/index.js（nav/exam 固定配置）

三个边界：
1. JSON 是运行时数据，不是 import 常量
2. store 是本地进度，不是后端
3. 周图表是展示快照，暂未和任务联动

两个不足：
1. Dashboard 没有请求取消/竞态控制
2. 没有真实后端和统一统计闭环
```

---

## 6. 如果老师问“这是不是 AI 做的”

不要慌，也不要撒谎。可以这样回答：

> 初版和部分模板代码有 AI 辅助，但数据层拆分、JSON 结构、Dashboard 接入、错误处理、和 B/C/D 的融合、构建和路由验证是我自己一步步改和测的。  
> 我能现场改 JSON、制造 404、看 Network、解释调用链；如果有哪一块我讲不出来，那说明我还没掌握，不应该算我的贡献。

答辩时最重要的是：**能现场操作、能解释失败场景、能说出不足**。只背术语很容易被追问穿。
