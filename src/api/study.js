/* ==========================================================================
   CET Field Notes · 统一数据请求层
   --------------------------------------------------------------------------
   本文件是整个项目唯一的“取数入口”：
   页面不再直接 import 写死的题库，而是调用这里的方法，从 public/mock/*.json
   读取真实的网络数据。五个模块（概览 / 词汇 / 听力 / 阅读 / 写作）共用同一套
   超时、错误提示和校验逻辑，后续接入后端只需要把 mockUrl 换成真实接口地址。

   约定：
   1. 所有函数都返回 Promise，成功时给数据，失败时抛出带 code 的 Error；
   2. 错误信息是给“人”看的中文，页面可以直接显示，不需要再翻译一次；
   3. 文件放在 public/mock 下，构建后会原样复制到 dist/mock，不需要打包。
   ========================================================================== */

/** 请求超时时间（毫秒）：本地静态文件正常在 50ms 内返回，8 秒足够宽松 */
const DEFAULT_TIMEOUT = 8000;

/** 假数据目录，相对 public/ 的下一级 */
const MOCK_DIR = "mock";

/**
 * 创建一个带错误码的 Error。
 * 直接 throw new Error("...") 只有一个 message，页面无法区分“超时”和“404”，
 * 所以这里额外挂一个 code 字段，方便以后做更精细的处理（比如 404 提示换文件）。
 */
function createError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/**
 * 把 mock 文件名拼成可以直接 fetch 的完整地址。
 *
 * 为什么不写死 "/mock/listening.json"？
 * 因为 vite.config.js 里 base 是 "./"，项目可能被部署在子目录（如 /cet/）下，
 * 写死绝对路径 "/mock/..." 会丢到域名根目录，导致 404。
 * 这里用 BASE_URL + document.baseURI 计算，dev 和打包后都能正确命中。
 */
export function mockUrl(file) {
  const base = import.meta.env.BASE_URL || "/";
  const dir = base.endsWith("/") ? base : `${base}/`;
  return new URL(`${dir}${MOCK_DIR}/${file}`, document.baseURI).href;
}

/** 把 HTTP 状态码翻译成人话，页面直接展示 */
function describeStatus(status) {
  if (status === 404) {
    return "题库文件不存在（404）：请确认 public/mock 下有这个 JSON，且文件名大小写完全一致。";
  }
  if (status === 403) {
    return "没有权限读取题库文件（403）：检查文件是否被占用或目录权限是否正常。";
  }
  if (status >= 500) {
    return `开发服务器出错了（HTTP ${status}）：请回到运行 npm run dev 的终端查看报错信息。`;
  }
  return `题库请求失败（HTTP ${status}）：请稍后重试。`;
}

/**
 * 请求一个 JSON 文件，自带超时与错误归类。
 *
 * @param {string} url 完整地址
 * @param {{ timeout?: number, signal?: AbortSignal }} options
 * @returns {Promise<any>}
 */
export async function requestJSON(url, options = {}) {
  const { timeout = DEFAULT_TIMEOUT, signal } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);

  // 页面卸载时（组件销毁）可以传入外部 signal，把请求一起取消，避免“请求回来页面已经没了”
  const abortFromOutside = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", abortFromOutside, { once: true });
  }

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      // no-cache：改了 JSON 刷新就能看到新内容，不会被浏览器缓存住（演示时很关键）
      cache: "no-cache",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw createError(`HTTP_${response.status}`, describeStatus(response.status));
    }

    try {
      return await response.json();
    } catch (parseError) {
      throw createError(
        "BAD_JSON",
        "题库文件格式有误：不是合法的 JSON。常见原因是多了一个逗号、少了引号，或用中文标点代替了英文标点。"
      );
    }
  } catch (error) {
    // 已经是本文件抛出的“有语义”的错误，原样往上抛
    if (error && error.code) throw error;
    if (error && error.name === "AbortError") {
      throw createError("TIMEOUT", `请求超时：${Math.round(timeout / 1000)} 秒内没有拿到题库数据，请检查服务是否还在运行。`);
    }
    throw createError("NETWORK", "无法连接题库文件：请确认开发服务器已启动，或文件确实放在 public/mock 目录下。");
  } finally {
    window.clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", abortFromOutside);
  }
}

/** 判断是不是非空字符串，下面的校验会反复用到 */
function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * 校验题库结构。
 * 数据结构错了，页面往往只报一句看不懂的 TypeError（比如 reading paragraphs is undefined），
 * 所以在数据进入页面前先检查关键字段，报错能直接指出“哪一块缺了”。
 */
function assertPaper(paper, type) {
  const name = type === "listening" ? "听力" : "阅读";

  if (!paper || typeof paper !== "object" || Array.isArray(paper)) {
    throw createError("BAD_SHAPE", `${name}题库格式错误：最外层应该是一个 { } 对象。`);
  }
  if (!isText(paper.id)) {
    throw createError("BAD_SHAPE", `${name}题库缺少 id 字段，页面无法判断“是不是同一套题”。`);
  }
  if (!isText(paper.title)) {
    throw createError("BAD_SHAPE", `${name}题库缺少 title（标题）字段。`);
  }
  if (!Array.isArray(paper.questions) || paper.questions.length === 0) {
    throw createError("BAD_SHAPE", `${name}题库的 questions 必须是非空数组。`);
  }

  paper.questions.forEach((question, index) => {
    const label = `第 ${index + 1} 题`;
    if (!isText(question.id)) {
      throw createError("BAD_SHAPE", `${name}${label}缺少 id。`);
    }
    if (!isText(question.prompt)) {
      throw createError("BAD_SHAPE", `${name}${label}缺少 prompt（题干）。`);
    }
    if (!Array.isArray(question.options) || question.options.length < 2) {
      throw createError("BAD_SHAPE", `${name}${label}的 options 至少要有 2 个选项。`);
    }
    if (
      typeof question.answer !== "number" ||
      question.answer < 0 ||
      question.answer >= question.options.length
    ) {
      throw createError("BAD_SHAPE", `${name}${label}的 answer 必须是 0 开始的选项下标（0 = A）。`);
    }
  });

  if (type === "listening") {
    if (typeof paper.duration !== "number" || paper.duration <= 0) {
      throw createError("BAD_SHAPE", "听力题库的 duration（音频秒数）必须是大于 0 的数字。");
    }
    if (!isText(paper.transcript)) {
      throw createError("BAD_SHAPE", "听力题库缺少 transcript（听力原文）。");
    }
  }

  if (type === "reading") {
    if (!Array.isArray(paper.paragraphs) || paper.paragraphs.length === 0) {
      throw createError("BAD_SHAPE", "阅读题库的 paragraphs 必须是非空数组，每个元素是一段正文。");
    }
  }

  return paper;
}

/**
 * 读取任意一个 mock 文件，给其他模块（概览 / 词汇 / 写作）复用。
 * 例如：getMock("dashboard.json")
 */
export function getMock(file, options) {
  return requestJSON(mockUrl(file), options);
}

/** 读取听力题库 */
export async function getListening(options) {
  const paper = await getMock("listening.json", options);
  return assertPaper(paper, "listening");
}

/** 读取阅读题库 */
export async function getReading(options) {
  const paper = await getMock("reading.json", options);
  return assertPaper(paper, "reading");
}

/** 读取概览、词汇、写作；这三页不要求试卷结构，直接返回 JSON */
export const getDashboard = (options) => getMock("dashboard.json", options);
export const getVocabulary = (options) => getMock("vocabulary.json", options);
export const getWriting = (options) => getMock("writing.json", options);
