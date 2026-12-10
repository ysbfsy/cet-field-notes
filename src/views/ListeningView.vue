<template>
  <div class="view listening">
    <header class="view-head reveal" style="--i: 0">
      <div class="kicker"><span class="live-dot"></span>DRILL 03 / LISTENING<span class="kicker__sep">/</span>INTENSIVE LISTENING</div>
      <div class="view-head__row">
        <h1 class="page-title page-title--view">听力精练<span class="page-title__en">Listening Lab</span></h1>
        <div class="view-head__note"><span class="mono-label">SECTION C · LECTURE</span><strong>精听一篇，胜过泛听十篇</strong></div>
      </div>
    </header>

    <!-- ① 加载中：骨架屏占住原来的位置，数据回来时页面不会“跳一下” -->
    <section v-if="status === 'loading'" class="data-state reveal" style="--i: 1" aria-live="polite">
      <div class="data-state__grid">
        <div class="data-state__col">
          <div class="skeleton skeleton--audio"></div>
          <div class="skeleton skeleton--question"></div>
          <div class="skeleton skeleton--question skeleton--short"></div>
        </div>
        <div class="data-state__col">
          <div class="skeleton skeleton--side"></div>
          <div class="skeleton skeleton--side skeleton--short"></div>
        </div>
      </div>
      <p class="data-state__hint"><span class="live-dot"></span>正在读取 listening.json · LOADING</p>
    </section>

    <!-- ② 加载失败：说清楚哪里错了，并给一个重试按钮 -->
    <section v-else-if="status === 'error'" class="data-state data-state--error reveal" style="--i: 1">
      <div class="card data-state__card" role="alert">
        <span class="data-state__badge"><app-icon name="info" :size="18"></app-icon></span>
        <div class="data-state__body">
          <span class="mono-label">LOAD FAILED · LISTENING.JSON</span>
          <h2>题库没加载出来</h2>
          <p class="data-state__message">{{ errorMessage }}</p>
          <ul class="data-state__tips">
            <li>确认 <code>public/mock/listening.json</code> 存在，文件名大小写要完全一致</li>
            <li>JSON 里不能写注释，最后一项后面不能多逗号，引号要用英文的</li>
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

    <!-- ③ 加载成功：原来的听力页面，视觉与交互保持不变 -->
    <div v-else class="listening-layout">
      <div class="listening-main">
        <section class="audio-card reveal" style="--i: 1">
          <span class="tape tape--audio" aria-hidden="true"></span>
          <div class="audio-card__head">
            <div>
              <span class="pill pill--acid">{{ paper.section }}</span>
              <span class="mono-label">TRACK 03 · {{ paper.duration }} SEC</span>
            </div>
            <span class="audio-card__badge"><span class="live-dot"></span>模拟音频</span>
          </div>
          <h2 class="audio-card__title">{{ paper.title }}</h2>
          <p class="audio-card__subtitle">{{ paper.subtitle }}</p>

          <div class="player">
            <button class="play-button" type="button" :aria-label="playing ? '暂停音频' : '播放音频'" @click="togglePlay">
              <app-icon :name="playing ? 'pause' : 'play'" :size="24"></app-icon>
            </button>
            <div class="player__body">
              <div class="waveform" aria-hidden="true">
                <span
                  v-for="(bar, i) in bars"
                  :key="i"
                  class="waveform__bar"
                  :class="{ 'is-played': (i / bars.length) * 100 <= progressPercent }"
                  :style="{ height: bar + '%' }"></span>
              </div>
              <div class="player__meta">
                <span class="player__time">{{ currentLabel }}</span>
                <span class="player__state">{{ playing ? 'PLAYING · 语音朗读中' : (submitted ? '已交卷' : 'READY · 点击开始') }}</span>
              </div>
              <div class="player__scrub">
                <i :style="{ width: progressPercent + '%' }"></i>
                <b v-for="n in 9" :key="n" :style="{ left: n * 10 + '%' }"></b>
              </div>
            </div>
          </div>

          <div class="audio-card__foot">
            <span><app-icon name="headphones" :size="14"></app-icon> 使用浏览器语音模拟听力音频 · 题库来自 listening.json</span>
            <button type="button" class="text-link text-link--light" @click="transcriptOpen = !transcriptOpen" :disabled="!submitted">
              <app-icon :name="submitted ? 'reading' : 'lock'" :size="14"></app-icon>
              {{ submitted ? (transcriptOpen ? '收起原文' : '查看原文') : '提交后解锁原文' }}
            </button>
          </div>
        </section>

        <section v-if="submitted" class="result-banner reveal" style="--i: 2">
          <div class="result-banner__score"><strong>{{ score }}</strong><span>/ {{ questions.length }}</span></div>
          <div class="result-banner__copy">
            <span class="mono-label">RESULT</span>
            <strong>{{ scorePercent >= 80 ? '耳朵已经热起来了。' : '再听一遍，答案藏在转折词后面。' }}</strong>
            <p>正确率 {{ scorePercent }}% · 用时 {{ elapsedLabel }}</p>
          </div>
          <button type="button" class="button button--ghost button--small" @click="reset">
            <app-icon name="rotate" :size="14"></app-icon> 重做
          </button>
        </section>

        <section class="question-card reveal" style="--i: 2">
          <div class="card-head">
            <div>
              <span class="section-index">B / 01</span>
              <h2 class="section-title">听题作答</h2>
            </div>
            <span class="mono-label">CHOOSE THE BEST ANSWER</span>
          </div>

          <article v-for="(question, qIndex) in questions" :key="question.id" class="question-block">
            <div class="question-block__head">
              <span class="question-number">Q{{ qIndex + 1 }}</span>
              <h3>{{ question.prompt }}</h3>
            </div>
            <div class="option-list">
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
            <div v-if="submitted" class="explanation">
              <span class="explanation__label"><app-icon name="spark" :size="13"></app-icon> 解析</span>
              <p>{{ question.explanation }}</p>
            </div>
          </article>

          <div class="question-card__foot">
            <span class="answered-count"><b>{{ answeredCount }}</b> / {{ questions.length }} 已作答</span>
            <button v-if="!submitted" class="button button--ink" type="button" @click="submit">
              提交答案<app-icon name="send" :size="16"></app-icon>
            </button>
            <button v-else class="button button--ghost" type="button" @click="reset">
              重新练习<app-icon name="rotate" :size="16"></app-icon>
            </button>
          </div>
        </section>

        <transition name="fold">
          <section v-if="submitted && transcriptOpen" class="transcript-card reveal">
            <div class="card-head">
              <div><span class="section-index">B / 02</span><h2 class="section-title">听力原文</h2></div>
              <button type="button" class="text-link" @click="translationOpen = !translationOpen">
                {{ translationOpen ? '隐藏翻译' : '显示翻译' }}
              </button>
            </div>
            <p class="transcript-en">{{ paper.transcript }}</p>
            <p v-if="translationOpen" class="transcript-cn">{{ paper.translation }}</p>
          </section>
        </transition>
      </div>

      <aside class="listening-side">
        <section class="card answer-sheet reveal" style="--i: 3">
          <div class="session-card__head">
            <span class="mono-label">ANSWER SHEET</span>
            <app-icon name="grid" :size="16"></app-icon>
          </div>
          <div class="answer-sheet__grid">
            <button
              v-for="(question, i) in questions"
              :key="question.id"
              type="button"
              class="answer-dot"
              :class="{
                'is-answered': answers[question.id] !== undefined,
                'is-submitted': submitted,
                'is-correct': submitted && answers[question.id] === question.answer,
                'is-wrong': submitted && answers[question.id] !== question.answer
              }"
              disabled>
              <span>{{ i + 1 }}</span>
              <small>{{ answers[question.id] !== undefined ? optionLetter(answers[question.id]) : '—' }}</small>
            </button>
          </div>
          <div class="answer-sheet__legend">
            <span><i class="dot dot--ink"></i>已作答</span>
            <span><i class="dot dot--teal"></i>正确</span>
            <span><i class="dot dot--coral"></i>错误</span>
          </div>
        </section>

        <section class="card timer-card reveal" style="--i: 4">
          <span class="mono-label">SESSION TIMER</span>
          <div class="timer-card__value">{{ elapsedLabel }}</div>
          <div class="timer-card__bar"><i :style="{ width: timerBarWidth + '%' }"></i></div>
          <p>建议单篇精听不超过 8 分钟</p>
        </section>

        <section class="sticky-note sticky-note--blue reveal" style="--i: 5">
          <span class="sticky-note__pin" aria-hidden="true"></span>
          <strong>精听方法</strong>
          <p>第一遍抓主旨，第二遍记转折，最后对照原文圈出没听清的连读。</p>
          <span class="sticky-note__sign">— listen, don't just hear</span>
        </section>
      </aside>
    </div>
  </div>
</template>

<script>
import { getListening } from "@/api/study";
import { store } from "@/store";
import { notify } from "@/utils/notify";
import { formatDuration } from "@/utils/date";

export default {
  name: "ListeningView",
  data() {
    const bars = [];
    for (let i = 0; i < 52; i += 1) {
      bars.push(Math.round(18 + Math.abs(Math.sin(i * 1.37)) * 54 + Math.abs(Math.cos(i * 0.61)) * 18));
    }
    return {
      // 题库不再写死导入：初始为 null，等 JSON 回来再赋值
      paper: null,
      // loading / ready / error 三态，模板据此显示骨架屏、错误卡片或正文
      status: "loading",
      errorMessage: "",
      requestId: 0,
      controller: null,
      bars,
      current: 0,
      elapsed: typeof store.state.listening.elapsed === "number" ? store.state.listening.elapsed : 0,
      playing: false,
      started: false,
      timer: null,
      transcriptOpen: false,
      translationOpen: false,
      speechUnsupportedNotified: false,
      speech: null
    };
  },
  computed: {
    progress() {
      return store.state;
    },
    answers() {
      return this.progress.listening.answers;
    },
    submitted() {
      return this.progress.listening.submitted;
    },
    // 数据还没回来时，所有依赖题目数量的计算都要兜底，否则会读 undefined 报错
    questions() {
      return this.paper ? this.paper.questions : [];
    },
    duration() {
      return this.paper ? this.paper.duration : 0;
    },
    answeredCount() {
      return this.questions.filter(
        (question) => this.answers[question.id] !== undefined && this.answers[question.id] !== null
      ).length;
    },
    score() {
      return this.questions.filter((question) => this.answers[question.id] === question.answer).length;
    },
    scorePercent() {
      if (!this.questions.length) return 0;
      return Math.round((this.score / this.questions.length) * 100);
    },
    progressPercent() {
      if (!this.duration) return 0;
      return Math.min(100, (this.current / this.duration) * 100);
    },
    currentLabel() {
      return `${formatDuration(this.current)} / ${formatDuration(this.duration)}`;
    },
    elapsedLabel() {
      return formatDuration(this.elapsed);
    },
    timerBarWidth() {
      return Math.min(100, (this.elapsed / 480) * 100);
    }
  },
  mounted() {
    this.loadPaper();
    this.timer = window.setInterval(() => this.tick(), 1000);
  },
  beforeDestroy() {
    if (this.timer) window.clearInterval(this.timer);
    // 页面已经离开，把还在路上的请求取消掉，避免它回来时改一个已经不存在的页面
    if (this.controller) this.controller.abort();
    this.progress.listening.elapsed = this.elapsed;
    this.stopSpeech();
  },
  methods: {
    /**
     * 读取题库：加载中 → 成功 / 失败
     * requestId 记住“这是第几次请求”，慢的旧请求回来时不会覆盖新结果。
     */
    async loadPaper() {
      const requestId = (this.requestId += 1);
      if (this.controller) this.controller.abort();
      this.controller = new AbortController();
      this.status = "loading";
      this.errorMessage = "";

      try {
        const paper = await getListening({ signal: this.controller.signal });
        if (requestId !== this.requestId || this._isDestroyed) return;
        this.applyPaper(paper);
        this.status = "ready";
      } catch (error) {
        if (requestId !== this.requestId || this._isDestroyed) return;
        this.status = "error";
        this.errorMessage = (error && error.message) || "未知错误，请重试。";
      }
    },
    /**
     * 把 JSON 装进页面，并判断“这是不是同一套题”。
     * paperId 变了（换了题库），上一套题的答案、交卷状态、计时必须清零，
     * 否则会出现“新题配旧答案”的错位。
     */
    applyPaper(paper) {
      this.paper = paper;
      const state = this.progress.listening;
      const switched = state.paperId !== paper.id;

      if (switched) {
        state.paperId = paper.id;
        state.answers = {};
        state.submitted = false;
        state.elapsed = 0;
        state.plays = 0;
      }

      this.dropStaleAnswers(paper);
      this.current = 0;
      this.elapsed = typeof state.elapsed === "number" ? state.elapsed : 0;
      this.playing = false;
      this.started = false;
      this.transcriptOpen = false;
      this.translationOpen = false;
    },
    /** 题库里删掉了某道题，localStorage 里对应 id 的旧答案也要一起清掉 */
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
    togglePlay() {
      if (!this.paper) return;
      if (this.submitted) {
        notify({ message: "本题已提交，重置后可以重新播放。", type: "info", icon: "info" });
        return;
      }
      if (this.playing) this.pause();
      else this.play();
    },
    play() {
      if (this.current >= this.duration) {
        this.current = 0;
        this.started = false;
      }
      if (!("speechSynthesis" in window)) {
        if (!this.speechUnsupportedNotified) {
          this.speechUnsupportedNotified = true;
          notify({
            message: "当前浏览器不支持语音朗读，已切换为静音计时模式。",
            type: "info",
            icon: "headphones"
          });
        }
      } else if (!this.started) {
        this.speakTranscript();
      } else if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (!this.started) this.progress.listening.plays += 1;
      this.started = true;
      this.playing = true;
    },
    pause() {
      this.playing = false;
      if ("speechSynthesis" in window) window.speechSynthesis.pause();
    },
    stopSpeech() {
      this.speech = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      this.playing = false;
    },
    speakTranscript() {
      if (!("speechSynthesis" in window) || !this.paper) return;
      this.speech = null;
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(this.paper.transcript);
      utterance.lang = "en-US";
      utterance.rate = 0.92;
      utterance.pitch = 1;
      this.speech = utterance;
      utterance.onend = () => {
        if (this.speech !== utterance) return;
        if (this.current < this.duration) this.current = this.duration;
        this.playing = false;
      };
      window.speechSynthesis.speak(utterance);
    },
    tick() {
      // 只有“题目已经加载好且没交卷”才计时：加载中、加载失败的时间不该算进学习时长
      if (this.status !== "ready" || this.submitted) return;
      this.elapsed += 1;
      if (this.elapsed % 5 === 0) this.progress.listening.elapsed = this.elapsed;
      if (!this.playing) return;
      this.current += 1;
      if (this.current >= this.duration) {
        this.current = this.duration;
        this.playing = false;
        this.stopSpeech();
      }
    },
    submit() {
      if (this.submitted) return;
      if (this.answeredCount < this.questions.length) {
        notify({
          message: `还有 ${this.questions.length - this.answeredCount} 题未作答，先都选上吧。`,
          type: "info",
          icon: "info"
        });
        return;
      }
      this.stopSpeech();
      this.progress.listening.submitted = true;
      this.progress.listening.elapsed = this.elapsed;
      notify({
        message: `已交卷，得分 ${this.score} / ${this.questions.length}。`,
        type: "success",
        icon: "check"
      });
    },
    reset() {
      this.stopSpeech();
      this.current = 0;
      this.elapsed = 0;
      this.started = false;
      this.progress.listening.answers = {};
      this.progress.listening.submitted = false;
      this.progress.listening.elapsed = 0;
      this.transcriptOpen = false;
      this.translationOpen = false;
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
    }
  }
};
</script>
