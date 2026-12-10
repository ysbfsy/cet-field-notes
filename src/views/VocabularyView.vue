<template>
  <div class="view vocabulary">
    <header class="view-head reveal" style="--i: 0">
      <div class="kicker"><span class="live-dot"></span>DRILL 02 / VOCABULARY<span class="kicker__sep">/</span>SPACED REPETITION</div>
      <div class="view-head__row">
        <h1 class="page-title page-title--view">词汇闪卡<span class="page-title__en">Vocabulary Drill</span></h1>
        <div class="view-head__note"><span class="mono-label">B · 马宏艳 / 20 WORDS</span><strong>words.json · 2026-12-10 更新</strong></div>
      </div>
    </header>

    <div v-if="loading" class="card data-state">
      正在加载词汇卡…
    </div>

    <div v-else-if="error" class="card data-state data-state--error">
      <p>{{ error }}</p>
      <button class="button button--ghost button--small" type="button" @click="loadVocabulary">
        重新加载
      </button>
    </div>

    <template v-else>
    <div class="deck-strip reveal" style="--i: 1">
      <div class="deck-strip__title">
        <span class="mono-label">DECK / 20 · B 新版</span>
        <strong>马宏艳词表 · 20 词</strong>
      </div>
      <div class="deck-strip__stats">
        <span><b>{{ total }}</b> 本组</span>
        <span><b>{{ knownCount }}</b> 已掌握</span>
        <span><b>{{ againCount }}</b> 错词</span>
      </div>
      <div class="deck-strip__progress">
        <span>{{ gradedCount }} / {{ total }} 本轮</span>
        <div class="linear-meter linear-meter--thin"><i :style="{ width: sessionPercent + '%' }"></i></div>
      </div>
    </div>

    <div v-if="!completed" class="vocab-layout">
      <section class="flashcard-zone reveal" style="--i: 2">
        <div class="flashcard-stage">
          <div
            class="flashcard"
            :class="[{ 'is-flipped': flipped }, cardOut ? 'is-out-' + cardOut : '']"
            role="button"
            tabindex="0"
            :aria-pressed="flipped"
            :aria-label="flipped ? '查看释义，点击翻回正面' : '单词 ' + word.word + '，点击查看释义'"
            @click="flip"
            @keydown.space.prevent="flip"
            @keydown.enter.prevent="flip">
            <div class="flashcard__inner">
              <div class="flashcard__face flashcard__front" :aria-hidden="flipped">
                <div class="flashcard__top">
                  <span class="flashcard__number">CARD {{ cardNumber }} <i>/ {{ total }}</i></span>
                  <span v-if="word.tag" class="pill pill--acid">{{ word.tag }}</span>
                </div>
                <div class="flashcard__center">
                  <div v-if="word.level" class="flashcard__level">{{ word.level }}</div>
                  <h2 class="flashcard__word">{{ word.word }}</h2>
                  <div class="flashcard__phonetic">{{ word.phonetic }}<span>{{ word.pos }}</span></div>
                  <button
                    class="audio-button"
                    type="button"
                    :class="{ 'is-playing': speaking }"
                    :tabindex="flipped ? -1 : 0"
                    @click.stop="speak"
                    @keydown.stop="noop"
                    :aria-label="'朗读 ' + word.word">
                    <app-icon name="volume" :size="18"></app-icon>
                    <span>{{ speaking ? '朗读中' : '听发音' }}</span>
                    <span class="audio-button__wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                  </button>
                </div>
                <div class="flashcard__bottom">
                  <span class="flip-hint"><app-icon name="rotate" :size="15"></app-icon> 点击翻面 · <kbd>SPACE</kbd></span>
                  <span class="flashcard__watermark" aria-hidden="true">{{ word.word.charAt(0).toUpperCase() }}</span>
                </div>
              </div>

              <div class="flashcard__face flashcard__back" :aria-hidden="!flipped">
                <div class="flashcard__top">
                  <span class="flashcard__number">MEANING / {{ cardNumber }}</span>
                  <span class="pill">{{ word.pos }}</span>
                </div>
                <div class="flashcard__back-body">
                  <span class="mono-label">中文释义</span>
                  <h3 class="flashcard__meaning">{{ word.meaning }}</h3>
                  <div class="example-block">
                    <span class="example-block__label">EXAMPLE</span>
                    <p class="example-block__en" v-html="highlightedExample"></p>
                    <p class="example-block__cn">{{ word.exampleCn }}</p>
                  </div>
                  <div v-if="word.collocation || word.hook" class="memorize-grid">
                    <div v-if="word.collocation"><span class="mono-label">搭配</span><p>{{ word.collocation }}</p></div>
                    <div v-if="word.hook"><span class="mono-label">记忆钩子</span><p>{{ word.hook }}</p></div>
                  </div>
                </div>
                <div class="flashcard__bottom">
                  <span class="flip-hint"><app-icon name="rotate" :size="15"></app-icon> 再次点击返回正面</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="grade-bar" aria-label="评价掌握程度">
          <button type="button" class="grade grade--again" @click="grade('again')">
            <span class="grade__key">1</span><span class="grade__text"><strong>不认识</strong><small>加入错题</small></span>
          </button>
          <button type="button" class="grade grade--fuzzy" @click="grade('fuzzy')">
            <span class="grade__key">2</span><span class="grade__text"><strong>有点模糊</strong><small>明天再见</small></span>
          </button>
          <button type="button" class="grade grade--known" @click="grade('known')">
            <span class="grade__key">3</span><span class="grade__text"><strong>认识</strong><small>拉长间隔</small></span>
          </button>
        </div>
        <p class="grade-caption">按 <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> 快速评分 · 评分后自动进入下一张</p>
      </section>

      <aside class="vocab-side">
        <section class="card session-card reveal" style="--i: 3">
          <div class="session-card__head">
            <span class="mono-label">THIS ROUND</span>
            <app-icon name="target" :size="17"></app-icon>
          </div>
          <div class="session-card__value"><strong>{{ gradedCount }}</strong><span>/ {{ total }} 张</span></div>
          <div class="session-meter">
            <span
              v-for="item in queueWords"
              :key="item.word"
              :class="[{ 'is-active': item.active }, item.grade ? 'is-' + item.grade : '']"></span>
          </div>
          <div class="session-stats">
            <div><span class="dot dot--teal"></span><b>{{ knownCount }}</b><small>认识</small></div>
            <div><span class="dot dot--amber"></span><b>{{ fuzzyCount }}</b><small>模糊</small></div>
            <div><span class="dot dot--coral"></span><b>{{ againCount }}</b><small>不认识</small></div>
          </div>
        </section>

        <section class="card kbd-card reveal" style="--i: 4">
          <span class="mono-label">KEYBOARD</span>
          <h3>手不离键，<br />节奏不断。</h3>
          <ul>
            <li><span>翻面</span><kbd>Space</kbd></li>
            <li><span>不认识</span><kbd>1</kbd></li>
            <li><span>模糊</span><kbd>2</kbd></li>
            <li><span>认识</span><kbd>3</kbd></li>
          </ul>
        </section>

        <section class="sticky-note reveal" style="--i: 5">
          <span class="sticky-note__pin" aria-hidden="true"></span>
          <strong>记忆小贴士</strong>
          <p>先回忆，再翻面。答错不可怕，及时出现才是关键。</p>
          <span class="sticky-note__sign">— spaced repetition</span>
        </section>
      </aside>
    </div>

    <section v-else class="deck-complete reveal" style="--i: 2">
      <div class="deck-complete__stamp">DECK<br />COMPLETE</div>
      <span class="kicker"><span class="live-dot"></span>ROUND FINISHED</span>
      <h2>这一轮，翻完了。</h2>
      <p>你完成了 {{ total }} 张闪卡。记住的会留在这里，模糊的会在明天回来找你。</p>
      <div class="deck-complete__stats">
        <div><strong>{{ knownCount }}</strong><span>认识</span></div>
        <div><strong>{{ fuzzyCount }}</strong><span>模糊</span></div>
        <div><strong>{{ againCount }}</strong><span>不认识</span></div>
      </div>
      <div class="deck-complete__actions">
        <button class="button button--ink" type="button" @click="restart">再刷一轮<app-icon name="rotate" :size="16"></app-icon></button>
        <button class="button button--ghost" type="button" @click="goDashboard">回到概览</button>
      </div>
    </section>
    </template>
  </div>
</template>

<script>
import { getVocabulary } from "@/api/study";
import { store } from "@/store";
import { notify } from "@/utils/notify";

export default {
  name: "VocabularyView",
  data() {
    return {
      words: [],
      deckIndex: 0,
      completed: false,
      flipped: false,
      cardOut: "",
      transitioning: false,
      speaking: false,
      speech: null,
      gradeTimer: null,
      loading: true,
      error: ""
    };
  },
  computed: {
    progress() {
      return store.state;
    },
    word() {
      return this.words[this.deckIndex];
    },
    cardNumber() {
      return String(this.deckIndex + 1).padStart(2, "0");
    },
    total() {
      return this.words.length;
    },
    gradedCount() {
      return Object.keys(this.progress.vocab.grades).length;
    },
    knownCount() {
      return this.countBy("known");
    },
    fuzzyCount() {
      return this.countBy("fuzzy");
    },
    againCount() {
      return this.countBy("again");
    },
    sessionPercent() {
      if (!this.total) return 0;
      return Math.round((this.gradedCount / this.total) * 100);
    },
    highlightedExample() {
      if (!this.word) return "";
      const escaped = this.word.example
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      const pattern = new RegExp(`\\b(${this.word.word})\\b`, "ig");
      return escaped.replace(pattern, "<mark>$1</mark>");
    },
    queueWords() {
      return this.words.map((word, index) => ({
        word: word.word,
        index,
        active: index === this.deckIndex,
        grade: this.progress.vocab.grades[word.word] || ""
      }));
    }
  },
  created() {
    this.loadVocabulary();
  },
  mounted() {
    window.addEventListener("keydown", this.handleKey);
  },
  beforeDestroy() {
    window.removeEventListener("keydown", this.handleKey);
    if (this.gradeTimer) window.clearTimeout(this.gradeTimer);
    this.speech = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  },
  methods: {
    async loadVocabulary() {
      this.loading = true;
      this.error = "";

      try {
        const words = await getVocabulary();
        this.words = Array.isArray(words) ? words : [];

        if (!this.words.length) {
          this.error = "暂无词汇数据";
          return;
        }

        const start = typeof this.progress.vocab.index === "number" ? this.progress.vocab.index : 0;
        this.deckIndex = Math.min(start, this.words.length - 1);
        this.completed = start >= this.words.length;
      } catch (err) {
        this.error = err.message || "词汇加载失败";
      } finally {
        this.loading = false;
      }
    },
    countBy(level) {
      const grades = this.progress.vocab.grades;
      return Object.keys(grades).filter((key) => grades[key] === level).length;
    },
    flip() {
      if (!this.word || this.transitioning || this.completed) return;
      this.flipped = !this.flipped;
    },
    grade(level) {
      if (!this.word || this.transitioning || this.completed) return;
      this.speech = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      this.speaking = false;
      this.$set(this.progress.vocab.grades, this.word.word, level);
      this.cardOut = level;
      this.transitioning = true;

      this.gradeTimer = window.setTimeout(() => {
        if (this.deckIndex >= this.words.length - 1) {
          this.progress.vocab.index = this.words.length;
          this.completed = true;
          notify({
            message: `本轮 ${this.total} 张闪卡已完成，去喝口水吧。`,
            type: "success",
            icon: "check"
          });
        } else {
          this.deckIndex += 1;
          this.progress.vocab.index = this.deckIndex;
        }
        this.flipped = false;
        this.cardOut = "";
        this.transitioning = false;
      }, 230);
    },
    speak() {
      if (!this.word) return;
      if (!("speechSynthesis" in window)) {
        notify({
          message: "当前浏览器不支持语音朗读，可先根据音标自行拼读。",
          type: "info",
          icon: "info"
        });
        return;
      }
      this.speech = null;
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(this.word.word);
      utterance.lang = "en-US";
      utterance.rate = 0.82;
      utterance.pitch = 1;
      this.speech = utterance;
      utterance.onstart = () => {
        if (this.speech === utterance) this.speaking = true;
      };
      utterance.onend = () => {
        if (this.speech === utterance) this.speaking = false;
      };
      utterance.onerror = () => {
        if (this.speech !== utterance) return;
        this.speaking = false;
        notify({
          message: "朗读没有成功，请检查浏览器语音权限。",
          type: "info",
          icon: "volume"
        });
      };
      window.speechSynthesis.speak(utterance);
    },
    restart() {
      this.progress.vocab.index = 0;
      this.progress.vocab.grades = {};
      this.deckIndex = 0;
      this.completed = false;
      this.flipped = false;
    },
    goDashboard() {
      this.$router.push({ name: "dashboard" }).catch(() => {});
    },
    noop() {},
    handleKey(event) {
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.target && event.target.closest && event.target.closest(".flashcard")) return;
      if ((tag === "BUTTON" || tag === "A") && (event.code === "Space" || event.key === "Enter")) return;
      if (event.code === "Space" || event.key === "Enter") {
        event.preventDefault();
        this.flip();
      } else if (event.key === "1") {
        this.grade("again");
      } else if (event.key === "2") {
        this.grade("fuzzy");
      } else if (event.key === "3") {
        this.grade("known");
      }
    }
  }
};
</script>
