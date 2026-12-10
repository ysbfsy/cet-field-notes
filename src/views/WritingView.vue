<template>
  <div class="view writing">
    <header class="view-head reveal" style="--i: 0">
      <div class="kicker"><span class="live-dot"></span>DRILL 05 / WRITING<span class="kicker__sep">/</span>TIMED ESSAY</div>
      <div class="view-head__row">
        <h1 class="page-title page-title--view">写作工坊<span class="page-title__en">Writing Studio</span></h1>
        <div class="view-head__note"><span class="mono-label">CET-4 / CET-6 · PART I</span><strong>30 分钟 · 150–200 词</strong></div>
      </div>
    </header>

    <div v-if="loading" class="card data-state">
      正在加载写作题目…
    </div>

    <div v-else-if="error" class="card data-state data-state--error">
      <p>{{ error }}</p>
      <button class="button button--ghost button--small" type="button" @click="loadWriting">
        重新加载
      </button>
    </div>

    <template v-else>
    <div class="writing-layout">
      <div class="writing-main">
        <section class="prompt-card reveal" style="--i: 1">
          <div class="prompt-card__side">
            <span class="mono-label">TASK / 01</span>
            <strong>150<span>–</span>200</strong>
            <small>WORDS</small>
            <span class="prompt-card__stamp">30 MIN</span>
          </div>
          <div class="prompt-card__body">
            <div class="prompt-card__head">
              <span class="pill pill--acid">DIRECTIONS</span>
              <span class="mono-label">{{ task.section }}</span>
            </div>
            <h2>{{ task.title }}<small>{{ task.titleCn }}</small></h2>
            <p class="prompt-card__en">{{ task.prompt }}</p>
            <p class="prompt-card__cn">{{ task.promptCn }}</p>
          </div>
        </section>

        <section class="editor-card reveal" style="--i: 2">
          <div class="editor-toolbar">
            <div class="editor-toolbar__left">
              <span class="mono-label">DRAFT 01</span>
              <span class="save-state" :class="'is-' + saveStatus"><i></i>{{ saveLabel }}</span>
            </div>
            <div class="editor-toolbar__right">
              <div class="writing-countdown" :class="{ 'is-urgent': isUrgent }">
                <app-icon name="timer" :size="15"></app-icon>
                <strong>{{ timeLabel }}</strong>
              </div>
              <button type="button" class="tool-button" :aria-label="running ? '暂停计时' : '继续计时'" @click="toggleTimer">
                <app-icon :name="running ? 'pause' : 'play'" :size="14"></app-icon>
              </button>
              <button type="button" class="tool-button" aria-label="重新计时" @click="resetTimer">
                <app-icon name="rotate" :size="13"></app-icon>
              </button>
            </div>
          </div>

          <label class="sr-only" for="writing-editor">英语作文输入区</label>
          <textarea
            id="writing-editor"
            ref="editor"
            v-model="draft"
            class="writing-area"
            spellcheck="false"
            placeholder="Start with a clear position…"></textarea>

          <div class="editor-foot">
            <div class="word-progress">
              <div class="word-progress__top">
                <span class="word-count" :class="{ 'is-ok': inRange, 'is-low': wordCount < task.minWords, 'is-high': wordCount > task.maxWords }">
                  <strong>{{ wordCount }}</strong> / {{ task.minWords }}–{{ task.maxWords }} 词
                </span>
                <span>{{ charCount }} 字符</span>
              </div>
              <div class="word-progress__track" :class="{ 'is-in-range': inRange }">
                <span class="word-progress__goal" :style="{ left: goalLeft + '%', width: goalWidth + '%' }"></span>
                <i :style="{ width: wordPercent + '%' }"></i>
              </div>
            </div>
            <div class="editor-foot__actions">
              <button type="button" class="button button--ghost button--small" @click="saveDraft">保存草稿</button>
              <button type="button" class="button button--ink button--small" @click="analyze">
                <app-icon name="spark" :size="15"></app-icon> 本地自评
              </button>
            </div>
          </div>
        </section>

        <transition name="fold">
          <section v-if="analyzed && analysis" class="analysis-panel reveal">
            <div class="analysis-panel__score">
              <span class="mono-label">LOCAL REVIEW</span>
              <div class="analysis-score"><strong>{{ analysis.score }}</strong><span>/ 100</span><b>{{ analysis.level }}</b></div>
              <p>基于词数、用词、衔接的本地启发式评估</p>
              <span v-if="analysisStale" class="analysis-stale">草稿已更新，评分待刷新</span>
            </div>
            <div class="analysis-panel__body">
              <div class="metric-grid">
                <div v-for="metric in analysis.metrics" :key="metric.label" class="metric">
                  <div class="metric__top"><span>{{ metric.label }}</span><b>{{ metric.value }}</b></div>
                  <div class="metric__bar"><i :style="{ width: metric.value + '%' }"></i></div>
                  <small>{{ metric.note }}</small>
                </div>
              </div>
              <div class="suggestions">
                <span class="mono-label">NEXT EDIT</span>
                <ul><li v-for="(tip, i) in analysis.suggestions" :key="i"><span>{{ String(i + 1).padStart(2, '0') }}</span>{{ tip }}</li></ul>
              </div>
            </div>
          </section>
        </transition>

        <section class="sample-card reveal" style="--i: 3">
          <button type="button" class="sample-card__toggle" @click="sampleOpen = !sampleOpen" :aria-expanded="sampleOpen">
            <span><span class="mono-label">REFERENCE</span><strong>高分范文参考</strong></span>
            <span class="sample-card__action">{{ sampleOpen ? '收起范文' : '展开阅读' }}<app-icon :name="sampleOpen ? 'chevron-left' : 'chevron-right'" :size="15"></app-icon></span>
          </button>
          <transition name="fold">
            <div v-if="sampleOpen" class="sample-card__body">
              <p>{{ task.sample }}</p>
              <span class="sample-card__note">范文只用来观察结构，不要整段背诵。</span>
            </div>
          </transition>
        </section>
      </div>

      <aside class="writing-side">
        <section class="card outline-card reveal" style="--i: 2">
          <div class="session-card__head">
            <span class="mono-label">STRUCTURE</span>
            <app-icon name="bar-chart" :size="16"></app-icon>
          </div>
          <h3>三段，够了。</h3>
          <ol class="outline-list">
            <li v-for="(item, i) in task.outline" :key="item.label">
              <span class="outline-list__num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span><strong>{{ item.label }}</strong><small>{{ item.hint }}</small></span>
            </li>
          </ol>
        </section>

        <section class="card phrase-card reveal" style="--i: 3">
          <div class="session-card__head">
            <span class="mono-label">PHRASE BANK</span>
            <app-icon name="plus" :size="16"></app-icon>
          </div>
          <h3>卡住时，借一句。</h3>
          <div class="phrase-list">
            <button v-for="phrase in task.phrases" :key="phrase" type="button" class="phrase-chip" @click="insertPhrase(phrase)">
              {{ phrase }}<app-icon name="plus" :size="12"></app-icon>
            </button>
          </div>
        </section>

        <section class="card checks-card reveal" style="--i: 4">
          <div class="session-card__head">
            <span class="mono-label">SELF CHECK</span>
            <span class="check-count">{{ checkDoneCount() }} / {{ task.checks.length }}</span>
          </div>
          <h3>交卷前，过一遍。</h3>
          <ul class="check-list">
            <li v-for="(check, i) in task.checks" :key="check">
              <button type="button" :class="{ 'is-checked': checks[i] }" @click="toggleCheck(i)">
                <span class="check-list__box"><app-icon v-if="checks[i]" name="check" :size="12"></app-icon></span>
                <span>{{ check }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section class="sticky-note reveal" style="--i: 5">
          <span class="sticky-note__pin" aria-hidden="true"></span>
          <strong>阅卷人视角</strong>
          <p>结构清楚、例证具体、少犯低级语法错，比堆砌难词更能拿分。</p>
          <span class="sticky-note__sign">— clarity beats complexity</span>
        </section>
      </aside>
    </div>
    </template>
  </div>
</template>

<script>
import { getWriting } from "@/api/study";
import { store } from "@/store";
import { notify } from "@/utils/notify";
import { formatClock } from "@/utils/date";

export default {
  name: "WritingView",
  data() {
    const savedRemaining = store.state.writing.remaining;
    const remaining =
      typeof savedRemaining === "number" && isFinite(savedRemaining)
        ? Math.max(0, Math.round(savedRemaining))
        : 30 * 60;
    return {
      task: {
        code: "",
        section: "",
        title: "",
        titleCn: "",
        prompt: "",
        promptCn: "",
        minutes: 30,
        minWords: 150,
        maxWords: 200,
        outline: [],
        phrases: [],
        checks: [],
        sample: ""
      },
      remaining,
      running: store.state.writing.running !== false && remaining > 0,
      timer: null,
      analyzed: false,
      analysis: null,
      analysisStale: false,
      sampleOpen: false,
      saveLabel: "草稿已自动保存",
      saveStatus: "saved",
      saveTimer: null,
      loading: true,
      error: ""
    };
  },
  computed: {
    progress() {
      return store.state;
    },
    draft: {
      get() {
        return this.progress.writing.draft;
      },
      set(value) {
        this.progress.writing.draft = value;
      }
    },
    wordCount() {
      const matches = this.draft.trim().match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g);
      return matches ? matches.length : 0;
    },
    charCount() {
      return this.draft.length;
    },
    inRange() {
      return this.wordCount >= this.task.minWords && this.wordCount <= this.task.maxWords;
    },
    wordPercent() {
      return Math.min(100, Math.round((this.wordCount / this.task.maxWords) * 100));
    },
    goalLeft() {
      return (this.task.minWords / this.task.maxWords) * 100;
    },
    goalWidth() {
      return ((this.task.maxWords - this.task.minWords) / this.task.maxWords) * 100;
    },
    timeLabel() {
      const minutes = Math.floor(this.remaining / 60);
      const seconds = this.remaining % 60;
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    },
    isUrgent() {
      return this.remaining <= 300;
    },
    checks() {
      return this.progress.writing.checks;
    }
  },
  watch: {
    draft() {
      if (this.analyzed) this.analysisStale = true;
      if (this.saveTimer) window.clearTimeout(this.saveTimer);
      this.saveStatus = "saving";
      this.saveLabel = "正在保存…";
      this.saveTimer = window.setTimeout(() => {
        this.progress.writing.savedAt = formatClock();
        this.saveStatus = "saved";
        this.saveLabel = `已自动保存 · ${this.progress.writing.savedAt}`;
      }, 900);
    }
  },
  created() {
    this.loadWriting();
  },
  mounted() {
    if (this.progress.writing.savedAt) {
      this.saveLabel = `已自动保存 · ${this.progress.writing.savedAt}`;
    }
    this.timer = window.setInterval(() => this.tick(), 1000);
  },
  beforeDestroy() {
    if (this.timer) window.clearInterval(this.timer);
    if (this.saveTimer) window.clearTimeout(this.saveTimer);
    this.progress.writing.remaining = this.remaining;
    this.progress.writing.running = this.running;
  },
  methods: {
    async loadWriting() {
      this.loading = true;
      this.error = "";

      try {
        const data = await getWriting();

        if (!data || !data.title || !data.minWords || !data.maxWords) {
          this.error = "暂无写作题目";
          return;
        }

        this.task = data;
      } catch (err) {
        this.error = err.message || "写作题目加载失败";
      } finally {
        this.loading = false;
      }
    },
    tick() {
      if (!this.running || this.loading || this.error) return;
      if (this.remaining <= 0) {
        this.running = false;
        this.progress.writing.remaining = 0;
        this.progress.writing.running = false;
        notify({ message: "30 分钟到，停笔也是一种练习。", type: "info", icon: "clock" });
        return;
      }
      this.remaining -= 1;
      if (this.remaining % 5 === 0) {
        this.progress.writing.remaining = this.remaining;
        this.progress.writing.running = true;
      }
    },
    toggleTimer() {
      if (this.remaining <= 0) {
        notify({ message: "时间已经用完了，先停笔检查一遍。", type: "info", icon: "clock" });
        return;
      }
      this.running = !this.running;
      this.progress.writing.running = this.running;
    },
    resetTimer() {
      this.remaining = this.task.minutes * 60;
      this.running = true;
      this.progress.writing.remaining = this.remaining;
      this.progress.writing.running = true;
      notify({ message: "计时已重置为 30:00。", type: "info", icon: "timer" });
    },
    insertPhrase(phrase) {
      const editor = this.$refs.editor;
      if (!editor) {
        this.draft += ` ${phrase}`;
        return;
      }
      const start = typeof editor.selectionStart === "number" ? editor.selectionStart : this.draft.length;
      const end = typeof editor.selectionEnd === "number" ? editor.selectionEnd : this.draft.length;
      const before = this.draft.slice(0, start);
      const after = this.draft.slice(end);
      const prefix = before && !/\s$/.test(before) ? " " : "";
      const suffix = after && !/^\s/.test(after) ? " " : "";
      this.draft = before + prefix + phrase + suffix + after;
      const cursor = (before + prefix + phrase).length;
      this.$nextTick(() => {
        editor.focus();
        editor.setSelectionRange(cursor, cursor);
      });
    },
    toggleCheck(index) {
      this.$set(this.checks, index, !this.checks[index]);
    },
    saveDraft() {
      this.progress.writing.savedAt = formatClock();
      const saved = store.save();
      if (!saved) {
        notify({ message: "本地存储不可用，草稿只保留在当前页面。", type: "info", icon: "info" });
        return;
      }
      this.saveLabel = `已保存 · ${this.progress.writing.savedAt}`;
      notify({ message: "草稿已存入本地，刷新也不会丢。", type: "success", icon: "check" });
    },
    analyze() {
      const text = this.draft.trim();
      if (!text) {
        notify({ message: "先写几句，再来自评。", type: "info", icon: "pen" });
        return;
      }
      const wordMatches = text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || [];
      const lower = wordMatches.map((word) => word.toLowerCase());
      const unique = {};
      lower.forEach((word) => {
        unique[word] = true;
      });
      const uniqueRatio = lower.length ? Object.keys(unique).length / lower.length : 0;
      const sentences = (text.match(/[.!?]+/g) || []).length || (text ? 1 : 0);
      const linkBank = [
        "however", "therefore", "moreover", "furthermore", "for example", "for instance",
        "in addition", "as a result", "on the other hand", "in conclusion", "first",
        "second", "finally", "although", "because", "while", "which", "not only"
      ];
      const usedLinks = linkBank.filter((link) => text.toLowerCase().indexOf(link) > -1);
      const avgSentence = sentences ? Math.round(lower.length / sentences) : 0;

      let content = 0;
      if (lower.length >= this.task.minWords && lower.length <= this.task.maxWords) content += 55;
      else if (lower.length >= 120) content += 42;
      else if (lower.length >= 80) content += 28;
      else content += Math.round((lower.length / 80) * 24);
      if (sentences >= 6) content += 30;
      else if (sentences >= 4) content += 22;
      else if (sentences >= 2) content += 12;
      if (text && /[.!?]$/.test(text)) content += 15;
      content = Math.min(100, content);

      const variety = Math.round(Math.min(100, uniqueRatio * 145));
      const cohesion = Math.min(100, usedLinks.length * 22 + (sentences >= 4 ? 18 : 4));
      const rhythm = avgSentence >= 12 && avgSentence <= 24 ? 84 : avgSentence > 0 ? 62 : 20;
      const total = Math.round(content * 0.35 + variety * 0.2 + cohesion * 0.3 + rhythm * 0.15);
      const level = total >= 85 ? "A" : total >= 70 ? "B+" : total >= 55 ? "B-" : "C";
      const suggestions = [];

      if (lower.length < this.task.minWords) {
        suggestions.push(`还差 ${this.task.minWords - lower.length} 个词。补一个具体例子，比堆形容词更有效。`);
      } else if (lower.length > this.task.maxWords) {
        suggestions.push(`超出 ${lower.length - this.task.maxWords} 个词。删掉重复解释，保留最有力的例证。`);
      } else {
        suggestions.push("词数落在 150–200 的安全区，阅卷老师会读得比较舒服。");
      }
      if (usedLinks.length < 3) {
        suggestions.push(`衔接词只有 ${usedLinks.length} 个。试试 For one thing / What is more / As a result，让段落关系更清楚。`);
      }
      if (sentences < 5) {
        suggestions.push("句子偏少，容易一逗到底。把长句拆成「观点句 + 例证句」，节奏会更稳。");
      }
      if (uniqueRatio > 0 && uniqueRatio < 0.5) {
        suggestions.push("重复用词偏多，可以换掉第二、三次出现的 important / good / many。");
      }
      if (avgSentence > 26) {
        suggestions.push(`平均句长 ${avgSentence} 词，略长。穿插一两个短句，会更有力量。`);
      }
      if (/[a-z]$/.test(text)) {
        suggestions.push("最后一句似乎没有句号，提交前检查一下标点。");
      }
      if (!suggestions.length) {
        suggestions.push("结构和用词都在线，下一步可以尝试一个更具体的例子，让论证更有分量。");
      }

      this.analysis = {
        score: total,
        level,
        words: lower.length,
        sentences,
        links: usedLinks,
        avgSentence,
        metrics: [
          { label: "内容完整", value: content, note: `${lower.length} 词 / ${sentences} 句` },
          { label: "用词多样", value: variety, note: `${Math.round(uniqueRatio * 100)}% 独特词` },
          { label: "衔接连贯", value: cohesion, note: `${usedLinks.length} 个衔接词` },
          { label: "句式节奏", value: rhythm, note: `平均 ${avgSentence} 词/句` }
        ],
        suggestions: suggestions.slice(0, 3)
      };
      this.analyzed = true;
      this.analysisStale = false;
      notify({ message: "本地自评已生成，共 4 个维度。", type: "success", icon: "spark" });

      this.$nextTick(() => {
        const target = this.$el.querySelector(".analysis-panel");
        if (!target) return;
        const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      });
    },
    checkDoneCount() {
      const checks = this.checks;
      return Object.keys(checks).filter((key) => checks[key]).length;
    }
  }
};
</script>

<style scoped>
/* ===== 桌面：主区 + 侧栏双栏（与原有全局布局对齐，仅做兜底） ===== */
.writing-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}
.writing-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.writing-side {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 题目卡：左侧任务侧栏 + 正文 */
.prompt-card {
  display: flex;
  gap: 20px;
}
.prompt-card__side {
  flex: 0 0 120px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}
.prompt-card__body {
  flex: 1;
  min-width: 0;
}

/* 编辑器工具栏：左状态 / 右计时，桌面一行 */
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.editor-toolbar__right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.editor-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.editor-foot__actions {
  display: flex;
  gap: 10px;
}

/* 自评指标：桌面多列网格 */
.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

/* ===== 平板及以下（≤900px）：收窄侧栏 ===== */
@media (max-width: 900px) {
  .writing-layout {
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: 18px;
  }
}

/* ===== 手机（≤768px）：全部单栏堆叠 ===== */
@media (max-width: 768px) {
  .writing-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .writing-side {
    gap: 16px;
  }

  /* 标题行纵向堆叠，避免挤压 */
  .view-head__row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  /* 题目卡：任务侧栏改为横向，正文占满 */
  .prompt-card {
    flex-direction: column;
    gap: 12px;
  }
  .prompt-card__side {
    flex: none;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }

  /* 工具栏换行，计时靠右但允许折行 */
  .editor-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .editor-toolbar__right {
    justify-content: flex-end;
  }

  /* 编辑器底部：词数进度在上，按钮在下整行 */
  .editor-foot {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .editor-foot__actions {
    justify-content: stretch;
  }
  .editor-foot__actions .button {
    flex: 1;
  }

  /* 自评指标单列 */
  .metric-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 范文折叠按钮：两端对齐，允许换行 */
  .sample-card__toggle {
    flex-wrap: wrap;
    gap: 8px;
  }

  /* 通用内边距收紧，避免左右贴边 */
  .writing-main > section,
  .writing-side > section {
    padding: 16px;
  }
}

/* ===== 超小屏（≤420px）：字号与间距再压一档 ===== */
@media (max-width: 420px) {
  .writing-layout {
    gap: 14px;
  }
  .writing-main > section,
  .writing-side > section {
    padding: 14px;
  }
  .editor-toolbar__right {
    justify-content: space-between;
    width: 100%;
  }
}
</style>

