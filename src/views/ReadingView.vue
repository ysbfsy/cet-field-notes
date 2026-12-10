<template>
  <div class="view reading">
    <header class="view-head reveal" style="--i: 0">
      <div class="kicker"><span class="live-dot"></span>DRILL 04 / READING<span class="kicker__sep">/</span>CLOSE READING</div>
      <div class="view-head__row">
        <h1 class="page-title page-title--view">阅读精读<span class="page-title__en">Close Reading</span></h1>
        <div class="view-head__note"><span class="mono-label">PASSAGE 01 · CET-6</span><strong>先读题，再回到原文找证据</strong></div>
      </div>
    </header>

    <div v-if="loading" class="card data-state">
      正在加载阅读材料…
    </div>

    <div v-else-if="error" class="card data-state data-state--error">
      <p>{{ error }}</p>
      <button class="button button--ghost button--small" type="button" @click="loadReading">
        重新加载
      </button>
    </div>

    <template v-else>
    <div class="reading-toolbar reveal" style="--i: 1">
      <div class="reading-toolbar__meta">
        <span class="pill pill--acid">CET-6 · 2024.12 改编</span>
        <span class="mono-label">{{ paper.wordCount }} WORDS · {{ paper.readTime }} MIN</span>
        <span class="difficulty"><i></i><i></i><i></i><i></i><i class="is-off"></i> 难度</span>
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
            <span class="pill">{{ answeredCount }} / {{ paper.questions.length }}</span>
          </div>

          <div v-if="submitted" class="mini-result">
            <strong>{{ score }}<small>/ {{ paper.questions.length }}</small></strong>
            <span>正确率 {{ scorePercent }}%</span>
          </div>

          <article v-for="(question, qIndex) in paper.questions" :key="question.id" class="reading-question">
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
      paper: {
        code: "",
        section: "",
        title: "",
        subtitle: "",
        readTime: 0,
        wordCount: 0,
        paragraphs: [],
        questions: []
      },
      elapsed: typeof store.state.reading.elapsed === "number" ? store.state.reading.elapsed : 0,
      running: store.state.reading.running !== false && !store.state.reading.submitted,
      timer: null,
      marked: [],
      largeText: false,
      loading: true,
      error: ""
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
    answeredCount() {
      return this.paper.questions.filter((question) => this.answers[question.id] !== undefined).length;
    },
    score() {
      return this.paper.questions.filter((question) => this.answers[question.id] === question.answer).length;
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
      if (!this.paper.questions.length) return 0;
      return Math.round((this.score / this.paper.questions.length) * 100);
    }
  },
  created() {
    this.loadReading();
  },
  mounted() {
    this.timer = window.setInterval(() => {
      if (!this.running || this.submitted || this.loading || this.error) return;
      this.elapsed += 1;
      if (this.elapsed % 5 === 0) this.progress.reading.elapsed = this.elapsed;
    }, 1000);
  },
  beforeDestroy() {
    if (this.timer) window.clearInterval(this.timer);
    this.progress.reading.elapsed = this.elapsed;
    this.progress.reading.running = this.running;
  },
  methods: {
    async loadReading() {
      this.loading = true;
      this.error = "";

      try {
        const data = await getReading();

        if (!data || !Array.isArray(data.questions) || !data.questions.length) {
          this.error = "暂无阅读数据";
          return;
        }

        this.paper = data;
      } catch (err) {
        this.error = err.message || "阅读加载失败";
      } finally {
        this.loading = false;
      }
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
      if (this.submitted) return;
      this.running = !this.running;
      this.progress.reading.running = this.running;
    },
    submit() {
      if (this.submitted) return;
      if (this.answeredCount < this.paper.questions.length) {
        notify({
          message: `还有 ${this.paper.questions.length - this.answeredCount} 题未作答。`,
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
        message: `阅读完成，得分 ${this.score} / ${this.paper.questions.length}，用时 ${this.elapsedLabel}。`,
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
