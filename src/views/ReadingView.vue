<template>
  <div class="view reading">
    <header class="view-head reveal" style="--i: 0">
      <div class="kicker"><span class="live-dot"></span>DRILL 04 / READING<span class="kicker__sep">/</span>CLOSE READING</div>
      <div class="view-head__row">
        <h1 class="page-title page-title--view">阅读精读<span class="page-title__en">Close Reading</span></h1>
        <div class="view-head__note"><span class="mono-label">PASSAGE 01 · CET-6</span><strong>先读题，再回到原文找证据</strong></div>
      </div>
    </header>

    <!-- ① 加载中：左侧文章 + 右侧题目的骨架屏，和真实布局同宽 -->
    <section v-if="status === 'loading'" class="data-state reveal" style="--i: 1" aria-live="polite">
      <div class="data-state__grid data-state__grid--reading">
        <div class="data-state__col">
          <div class="skeleton skeleton--passage"></div>
          <div class="skeleton skeleton--line"></div>
          <div class="skeleton skeleton--line"></div>
          <div class="skeleton skeleton--line skeleton--short"></div>
        </div>
        <div class="data-state__col">
          <div class="skeleton skeleton--side"></div>
          <div class="skeleton skeleton--question"></div>
        </div>
      </div>
      <p class="data-state__hint"><span class="live-dot"></span>正在读取 reading.json · LOADING</p>
    </section>

    <!-- ② 加载失败：给出原因和排查清单，可一键重试 -->
    <section v-else-if="status === 'error'" class="data-state data-state--error reveal" style="--i: 1">
      <div class="card data-state__card" role="alert">
        <span class="data-state__badge"><app-icon name="info" :size="18"></app-icon></span>
        <div class="data-state__body">
          <span class="mono-label">LOAD FAILED · READING.JSON</span>
          <h2>文章没加载出来</h2>
          <p class="data-state__message">{{ errorMessage }}</p>
          <ul class="data-state__tips">
            <li>确认 <code>public/mock/reading.json</code> 存在，文件名大小写要完全一致</li>
            <li>检查 paragraphs 是不是数组，每段用英文双引号包住</li>
            <li>按 F12 打开控制台，在 Network 面板能看到这条请求的真实状态码</li>
          </ul>
          <div class="data-state__actions">
            <button class="button button--ink" type="button" @click="loadPaper">
              <app-icon name="rotate" :size="15"></app-icon> 重新加载
            </button>
            <span class="mono-label">RETRY · 会重新请求一次 JSON</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ③ 加载成功：原来的阅读页面 -->
    <template v-else>
      <div class="reading-toolbar reveal" style="--i: 1">
        <div class="reading-toolbar__meta">
          <span class="pill pill--acid">{{ paper.level }}</span>
          <span class="mono-label">{{ paper.wordCount }} WORDS · {{ paper.readTime }} MIN</span>
          <span class="difficulty">
            <i v-for="n in 5" :key="n" :class="{ 'is-off': n > paper.difficulty }"></i> 难度
          </span>
        </div>
        <div class="reading-toolbar__tools">
          <span class="mark-hint"><app-icon name="pen" :size="13"></app-icon> 点击段落可做荧光标记</span>
          <button type="button" class="tool-button" :class="{ 'is-active': largeText }" @click="largeText = !largeText">A<span>A</span></button>
        </div>
      </div>

      <div class="reading-layout">
        <article class="passage-card reveal" style="--i: 2" :class="{ 'is-large': largeText }">
          <div class="passage-card__head">
            <span class="mono-label">READING PASSAGE 1</span>
            <span class="passage-card__section">{{ paper.section }}</span>
          </div>
          <h2 class="passage-title">{{ paper.title }}</h2>
          <p class="passage-subtitle">{{ paper.subtitle }}</p>
          <div class="passage-rule"><span></span></div>
          <div class="passage-body">
            <p
              v-for="(paragraph, index) in paper.paragraphs"
              :key="index"
              :class="{ 'is-marked': marked.indexOf(index) > -1 }"
              @click="toggleMark(index)"
              :title="'点击标记第 ' + (index + 1) + ' 段'">
              <span class="passage-body__number">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ paragraph }}
            </p>
          </div>
          <div class="passage-card__foot">
            <span>— END OF PASSAGE —</span>
            <span class="mono-label">SOURCE: ADAPTED FOR PRACTICE</span>
          </div>
        </article>

        <aside class="reading-panel reveal" style="--i: 3">
          <section class="timer-strip">
            <div class="timer-strip__left">
              <span class="mono-label">TIME</span>
              <strong>{{ elapsedLabel }}</strong>
            </div>
            <div class="timer-strip__bar"><i :style="{ width: timerPercent + '%' }"></i></div>
            <button
              type="button"
              class="timer-strip__toggle"
              :disabled="submitted"
              @click="toggleTimer"
              :aria-label="running ? '暂停计时' : '继续计时'">
              <app-icon :name="running ? 'pause' : 'play'" :size="14"></app-icon>
            </button>
          </section>

          <section class="card question-panel">
            <div class="card-head card-head--tight">
              <div>
                <span class="section-index">C / 01</span>
                <h2 class="section-title">阅读理解</h2>
              </div>
              <span class="pill">{{ answeredCount }} / {{ questions.length }}</span>
            </div>

            <div v-if="submitted" class="mini-result">
              <strong>{{ score }}<small>/ {{ questions.length }}</small></strong>
              <span>正确率 {{ scorePercent }}%</span>
            </div>

            <article v-for="(question, qIndex) in questions" :key="question.id" class="reading-question">
              <div class="question-block__head">
                <span class="question-number">{{ qIndex + 1 }}</span>
                <h3>{{ question.prompt }}</h3>
              </div>
              <div class="option-list option-list--compact">
                <button
                  v-for="(option, oIndex) in question.options"
                  :key="oIndex"
                  type="button"
                  class="option"
                  :class="optionClass(question, oIndex)"
                  @click="select(question, oIndex)"
                  :disabled="submitted">
                  <span class="option__letter">{{ optionLetter(oIndex) }}</span>
                  <span class="option__text">{{ option }}</span>
                  <span class="option__mark">
                    <app-icon v-if="submitted && oIndex === question.answer" name="check" :size="15"></app-icon>
                    <app-icon v-else-if="submitted && answers[question.id] === oIndex" name="x" :size="15"></app-icon>
                  </span>
                </button>
              </div>
              <div v-if="submitted" class="explanation explanation--compact">
                <span class="explanation__label"><app-icon name="spark" :size="13"></app-icon> 解析</span>
                <p>{{ question.explanation }}</p>
              </div>
            </article>

            <div class="question-panel__foot">
              <button v-if="!submitted" class="button button--ink button--full" type="button" @click="submit">
                提交答案<app-icon name="send" :size="16"></app-icon>
              </button>
              <button v-else class="button button--ghost button--full" type="button" @click="reset">
                重做本篇<app-icon name="rotate" :size="16"></app-icon>
              </button>
            </div>
          </section>

          <section class="reading-tip">
            <app-icon name="bookmark" :size="15"></app-icon>
            <p><strong>定位技巧</strong> 题干中的人名、数字、因果词，是回到原文最快的路标。</p>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>

<script>
import { getReading } from "@/api/study";
import { store } from "@/store";
import { notify } from "@/utils/notify";

export default {
  name: "ReadingView",
  data() {
    return {
      // 文章与题目全部来自 public/mock/reading.json
      paper: null,
      status: "loading",
      errorMessage: "",
      requestId: 0,
      controller: null,
      elapsed: typeof store.state.reading.elapsed === "number" ? store.state.reading.elapsed : 0,
      running: store.state.reading.running !== false && !store.state.reading.submitted,
      timer: null,
      marked: [],
      largeText: false
    };
  },
  computed: {
    progress() {
      return store.state;
    },
    answers() {
      return this.progress.reading.answers;
    },
    submitted() {
      return this.progress.reading.submitted;
    },
    questions() {
      return this.paper ? this.paper.questions : [];
    },
    answeredCount() {
      return this.questions.filter((question) => this.answers[question.id] !== undefined).length;
    },
    score() {
      return this.questions.filter((question) => this.answers[question.id] === question.answer).length;
    },
    elapsedLabel() {
      const minutes = Math.floor(this.elapsed / 60);
      const rest = this.elapsed % 60;
      return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
    },
    timerPercent() {
      return Math.min(100, Math.round((this.elapsed / 480) * 100));
    },
    scorePercent() {
      if (!this.questions.length) return 0;
      return Math.round((this.score / this.questions.length) * 100);
    }
  },
  mounted() {
    this.loadPaper();
    this.timer = window.setInterval(() => {
      // 只有文章加载完成、计时器在走、且还没交卷时才累计时间
      if (this.status !== "ready" || !this.running || this.submitted) return;
      this.elapsed += 1;
      if (this.elapsed % 5 === 0) this.progress.reading.elapsed = this.elapsed;
    }, 1000);
  },
  beforeDestroy() {
    if (this.timer) window.clearInterval(this.timer);
    if (this.controller) this.controller.abort();
    this.progress.reading.elapsed = this.elapsed;
    this.progress.reading.running = this.running;
  },
  methods: {
    /** 读取文章：加载中 → 成功 / 失败，重试时取消上一次未完成的请求 */
    async loadPaper() {
      const requestId = (this.requestId += 1);
      if (this.controller) this.controller.abort();
      this.controller = new AbortController();
      this.status = "loading";
      this.errorMessage = "";

      try {
        const paper = await getReading({ signal: this.controller.signal });
        if (requestId !== this.requestId || this._isDestroyed) return;
        this.applyPaper(paper);
        this.status = "ready";
      } catch (error) {
        if (requestId !== this.requestId || this._isDestroyed) return;
        this.status = "error";
        this.errorMessage = (error && error.message) || "未知错误，请重试。";
      }
    },
    /** paperId 变化表示换了一篇文章：旧答案、旧荧光标记、旧计时全部作废 */
    applyPaper(paper) {
      this.paper = paper;
      const state = this.progress.reading;
      const switched = state.paperId !== paper.id;

      if (switched) {
        state.paperId = paper.id;
        state.answers = {};
        state.submitted = false;
        state.elapsed = 0;
        state.running = true;
        this.marked = [];
        this.elapsed = 0;
        this.running = true;
      } else {
        this.elapsed = typeof state.elapsed === "number" ? state.elapsed : 0;
        this.running = state.running !== false && !state.submitted;
      }

      this.dropStaleAnswers(paper);
    },
    /** 新文章删掉了某题，旧答案不能留在进度里 */
    dropStaleAnswers(paper) {
      const ids = paper.questions.map((question) => question.id);
      Object.keys(this.answers).forEach((id) => {
        if (ids.indexOf(id) === -1) this.$delete(this.answers, id);
      });
    },
    select(question, index) {
      if (this.submitted) return;
      this.$set(this.answers, question.id, index);
    },
    optionLetter(index) {
      return ["A", "B", "C", "D"][index];
    },
    optionClass(question, index) {
      const selected = this.answers[question.id] === index;
      if (!this.submitted) return { "is-selected": selected };
      return {
        "is-selected": selected,
        "is-correct": index === question.answer,
        "is-wrong": selected && index !== question.answer
      };
    },
    toggleMark(index) {
      const position = this.marked.indexOf(index);
      if (position > -1) this.marked.splice(position, 1);
      else this.marked.push(index);
    },
    toggleTimer() {
      if (this.submitted || this.status !== "ready") return;
      this.running = !this.running;
      this.progress.reading.running = this.running;
    },
    submit() {
      if (this.submitted) return;
      if (this.answeredCount < this.questions.length) {
        notify({
          message: `还有 ${this.questions.length - this.answeredCount} 题未作答。`,
          type: "info",
          icon: "info"
        });
        return;
      }
      this.running = false;
      this.progress.reading.submitted = true;
      this.progress.reading.elapsed = this.elapsed;
      this.progress.reading.running = false;
      notify({
        message: `阅读完成，得分 ${this.score} / ${this.questions.length}，用时 ${this.elapsedLabel}。`,
        type: "success",
        icon: "check"
      });
    },
    reset() {
      this.progress.reading.answers = {};
      this.progress.reading.submitted = false;
      this.progress.reading.elapsed = 0;
      this.progress.reading.running = true;
      this.elapsed = 0;
      this.running = true;
      this.marked = [];
    }
  }
};
</script>
