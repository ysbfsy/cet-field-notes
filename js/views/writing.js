(function (window) {
  "use strict";

  if (!window.Vue) return;

  var DATA = window.CET_DATA;

  window.Vue.component("writing-view", {
    props: {
      progress: { type: Object, required: true }
    },
    data: function () {
      var savedRemaining = this.progress.writing.remaining;
      var remaining = typeof savedRemaining === "number" && isFinite(savedRemaining)
        ? Math.max(0, Math.round(savedRemaining))
        : DATA.writing.minutes * 60;
      return {
        task: DATA.writing,
        remaining: remaining,
        running: this.progress.writing.running !== false && remaining > 0,
        timer: null,
        analyzed: false,
        analysis: null,
        analysisStale: false,
        sampleOpen: false,
        saveLabel: "草稿已自动保存",
        saveStatus: "saved",
        saveTimer: null
      };
    },
    computed: {
      draft: {
        get: function () {
          return this.progress.writing.draft;
        },
        set: function (value) {
          this.progress.writing.draft = value;
        }
      },
      wordCount: function () {
        var matches = this.draft.trim().match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g);
        return matches ? matches.length : 0;
      },
      charCount: function () {
        return this.draft.length;
      },
      inRange: function () {
        return this.wordCount >= this.task.minWords && this.wordCount <= this.task.maxWords;
      },
      wordPercent: function () {
        return Math.min(100, Math.round((this.wordCount / this.task.maxWords) * 100));
      },
      goalLeft: function () {
        return (this.task.minWords / this.task.maxWords) * 100;
      },
      goalWidth: function () {
        return ((this.task.maxWords - this.task.minWords) / this.task.maxWords) * 100;
      },
      timeLabel: function () {
        var minutes = Math.floor(this.remaining / 60);
        var seconds = this.remaining % 60;
        return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
      },
      isUrgent: function () {
        return this.remaining <= 300;
      },
      checks: function () {
        return this.progress.writing.checks;
      }
    },
    watch: {
      draft: function () {
        if (this.analyzed) this.analysisStale = true;
        if (this.saveTimer) window.clearTimeout(this.saveTimer);
        this.saveStatus = "saving";
        this.saveLabel = "正在保存…";
        var self = this;
        this.saveTimer = window.setTimeout(function () {
          self.progress.writing.savedAt = self.currentTime();
          self.saveStatus = "saved";
          self.saveLabel = "已自动保存 · " + self.progress.writing.savedAt;
        }, 900);
      }
    },
    methods: {
      currentTime: function () {
        var now = new Date();
        return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      },
      tick: function () {
        if (!this.running) return;
        if (this.remaining <= 0) {
          this.running = false;
          this.progress.writing.remaining = 0;
          this.progress.writing.running = false;
          this.$emit("notify", { message: "30 分钟到，停笔也是一种练习。", type: "info", icon: "clock" });
          return;
        }
        this.remaining -= 1;
        if (this.remaining % 5 === 0) {
          this.progress.writing.remaining = this.remaining;
          this.progress.writing.running = true;
        }
      },
      toggleTimer: function () {
        if (this.remaining <= 0) {
          this.$emit("notify", { message: "时间已经用完了，先停笔检查一遍。", type: "info", icon: "clock" });
          return;
        }
        this.running = !this.running;
        this.progress.writing.running = this.running;
      },
      resetTimer: function () {
        this.remaining = this.task.minutes * 60;
        this.running = true;
        this.progress.writing.remaining = this.remaining;
        this.progress.writing.running = true;
        this.$emit("notify", { message: "计时已重置为 30:00。", type: "info", icon: "timer" });
      },
      insertPhrase: function (phrase) {
        var editor = this.$refs.editor;
        if (!editor) {
          this.draft += " " + phrase;
          return;
        }
        var start = typeof editor.selectionStart === "number" ? editor.selectionStart : this.draft.length;
        var end = typeof editor.selectionEnd === "number" ? editor.selectionEnd : this.draft.length;
        var before = this.draft.slice(0, start);
        var after = this.draft.slice(end);
        var prefix = before && !/\s$/.test(before) ? " " : "";
        var suffix = after && !/^\s/.test(after) ? " " : "";
        this.draft = before + prefix + phrase + suffix + after;
        var cursor = (before + prefix + phrase).length;
        this.$nextTick(function () {
          editor.focus();
          editor.setSelectionRange(cursor, cursor);
        });
      },
      toggleCheck: function (index) {
        this.$set(this.checks, index, !this.checks[index]);
      },
      saveDraft: function () {
        this.progress.writing.savedAt = this.currentTime();
        var saved = window.CETStore.save();
        if (!saved) {
          this.$emit("notify", { message: "本地存储不可用，草稿只保留在当前页面。", type: "info", icon: "info" });
          return;
        }
        this.saveLabel = "已保存 · " + this.progress.writing.savedAt;
        this.$emit("notify", { message: "草稿已存入本地，刷新也不会丢。", type: "success", icon: "check" });
      },
      analyze: function () {
        var text = this.draft.trim();
        if (!text) {
          this.$emit("notify", { message: "先写几句，再来自评。", type: "info", icon: "pen" });
          return;
        }
        var wordMatches = text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || [];
        var lower = wordMatches.map(function (word) { return word.toLowerCase(); });
        var unique = {};
        lower.forEach(function (word) { unique[word] = true; });
        var uniqueRatio = lower.length ? Object.keys(unique).length / lower.length : 0;
        var sentences = (text.match(/[.!?]+/g) || []).length || (text ? 1 : 0);
        var linkBank = [
          "however", "therefore", "moreover", "furthermore", "for example", "for instance",
          "in addition", "as a result", "on the other hand", "in conclusion", "first",
          "second", "finally", "although", "because", "while", "which", "not only"
        ];
        var usedLinks = linkBank.filter(function (link) {
          return text.toLowerCase().indexOf(link) > -1;
        });
        var avgSentence = sentences ? Math.round(lower.length / sentences) : 0;

        var content = 0;
        if (lower.length >= this.task.minWords && lower.length <= this.task.maxWords) content += 55;
        else if (lower.length >= 120) content += 42;
        else if (lower.length >= 80) content += 28;
        else content += Math.round((lower.length / 80) * 24);
        if (sentences >= 6) content += 30;
        else if (sentences >= 4) content += 22;
        else if (sentences >= 2) content += 12;
        if (text && /[.!?]$/.test(text)) content += 15;
        content = Math.min(100, content);

        var variety = Math.round(Math.min(100, uniqueRatio * 145));
        var cohesion = Math.min(100, usedLinks.length * 22 + (sentences >= 4 ? 18 : 4));
        var rhythm = avgSentence >= 12 && avgSentence <= 24 ? 84 : avgSentence > 0 ? 62 : 20;

        var total = Math.round(content * 0.35 + variety * 0.2 + cohesion * 0.3 + rhythm * 0.15);
        var level = total >= 85 ? "A" : total >= 70 ? "B+" : total >= 55 ? "B-" : "C";
        var suggestions = [];

        if (lower.length < this.task.minWords) {
          suggestions.push("还差 " + (this.task.minWords - lower.length) + " 个词。补一个具体例子，比堆形容词更有效。");
        } else if (lower.length > this.task.maxWords) {
          suggestions.push("超出 " + (lower.length - this.task.maxWords) + " 个词。删掉重复解释，保留最有力的例证。");
        } else {
          suggestions.push("词数落在 150–200 的安全区，阅卷老师会读得比较舒服。");
        }
        if (usedLinks.length < 3) {
          suggestions.push("衔接词只有 " + usedLinks.length + " 个。试试 For one thing / What is more / As a result，让段落关系更清楚。");
        }
        if (sentences < 5) {
          suggestions.push("句子偏少，容易一逗到底。把长句拆成「观点句 + 例证句」，节奏会更稳。");
        }
        if (uniqueRatio > 0 && uniqueRatio < 0.5) {
          suggestions.push("重复用词偏多，可以换掉第二、三次出现的 important / good / many。");
        }
        if (avgSentence > 26) {
          suggestions.push("平均句长 " + avgSentence + " 词，略长。穿插一两个短句，会更有力量。");
        }
        if (/[a-z]$/.test(text)) {
          suggestions.push("最后一句似乎没有句号，提交前检查一下标点。");
        }
        if (!suggestions.length) {
          suggestions.push("结构和用词都在线，下一步可以尝试一个更具体的例子，让论证更有分量。");
        }

        this.analysis = {
          score: total,
          level: level,
          words: lower.length,
          sentences: sentences,
          links: usedLinks,
          avgSentence: avgSentence,
          metrics: [
            { label: "内容完整", value: content, note: lower.length + " 词 / " + sentences + " 句" },
            { label: "用词多样", value: variety, note: Math.round(uniqueRatio * 100) + "% 独特词" },
            { label: "衔接连贯", value: cohesion, note: usedLinks.length + " 个衔接词" },
            { label: "句式节奏", value: rhythm, note: "平均 " + avgSentence + " 词/句" }
          ],
          suggestions: suggestions.slice(0, 3)
        };
        this.analyzed = true;
        this.analysisStale = false;
        this.$emit("notify", { message: "本地自评已生成，共 4 个维度。", type: "success", icon: "spark" });
        var self = this;
        this.$nextTick(function () {
          var target = self.$el.querySelector(".analysis-panel");
          if (!target) return;
          var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
        });
      },
      checkDoneCount: function () {
        var checks = this.checks;
        return Object.keys(checks).filter(function (key) { return checks[key]; }).length;
      }
    },
    mounted: function () {
      var self = this;
      if (this.progress.writing.savedAt) {
        this.saveLabel = "已自动保存 · " + this.progress.writing.savedAt;
      }
      this.timer = window.setInterval(function () { self.tick(); }, 1000);
    },
    beforeDestroy: function () {
      if (this.timer) window.clearInterval(this.timer);
      if (this.saveTimer) window.clearTimeout(this.saveTimer);
      this.progress.writing.remaining = this.remaining;
      this.progress.writing.running = this.running;
    },
    template:
      '<div class="view writing">' +

        '<header class="view-head reveal" style="--i: 0">' +
          '<div class="kicker"><span class="live-dot"></span>DRILL 05 / WRITING<span class="kicker__sep">/</span>TIMED ESSAY</div>' +
          '<div class="view-head__row">' +
            '<h1 class="page-title page-title--view">写作工坊<span class="page-title__en">Writing Studio</span></h1>' +
            '<div class="view-head__note"><span class="mono-label">CET-4 / CET-6 · PART I</span><strong>30 分钟 · 150–200 词</strong></div>' +
          '</div>' +
        '</header>' +

        '<div class="writing-layout">' +
          '<div class="writing-main">' +

            '<section class="prompt-card reveal" style="--i: 1">' +
              '<div class="prompt-card__side">' +
                '<span class="mono-label">TASK / 01</span>' +
                '<strong>150<span>–</span>200</strong>' +
                '<small>WORDS</small>' +
                '<span class="prompt-card__stamp">30 MIN</span>' +
              '</div>' +
              '<div class="prompt-card__body">' +
                '<div class="prompt-card__head">' +
                  '<span class="pill pill--acid">DIRECTIONS</span>' +
                  '<span class="mono-label">{{ task.section }}</span>' +
                '</div>' +
                '<h2>{{ task.title }}<small>{{ task.titleCn }}</small></h2>' +
                '<p class="prompt-card__en">{{ task.prompt }}</p>' +
                '<p class="prompt-card__cn">{{ task.promptCn }}</p>' +
              '</div>' +
            '</section>' +

            '<section class="editor-card reveal" style="--i: 2">' +
              '<div class="editor-toolbar">' +
                '<div class="editor-toolbar__left">' +
                  '<span class="mono-label">DRAFT 01</span>' +
                  '<span class="save-state" :class="\'is-\' + saveStatus"><i></i>{{ saveLabel }}</span>' +
                '</div>' +
                '<div class="editor-toolbar__right">' +
                  '<div class="writing-countdown" :class="{ \'is-urgent\': isUrgent }">' +
                    '<app-icon name="timer" :size="15"></app-icon>' +
                    '<strong>{{ timeLabel }}</strong>' +
                  '</div>' +
                  '<button type="button" class="tool-button" :aria-label="running ? \'暂停计时\' : \'继续计时\'" @click="toggleTimer">' +
                    '<app-icon :name="running ? \'pause\' : \'play\'" :size="14"></app-icon>' +
                  '</button>' +
                  '<button type="button" class="tool-button" aria-label="重新计时" @click="resetTimer">' +
                    '<app-icon name="rotate" :size="13"></app-icon>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<label class="sr-only" for="writing-editor">英语作文输入区</label>' +
              '<textarea id="writing-editor" ref="editor" v-model="draft" class="writing-area" spellcheck="false" ' +
                'placeholder="Start with a clear position…"></textarea>' +

              '<div class="editor-foot">' +
                '<div class="word-progress">' +
                  '<div class="word-progress__top">' +
                    '<span class="word-count" :class="{ \'is-ok\': inRange, \'is-low\': wordCount < task.minWords, \'is-high\': wordCount > task.maxWords }">' +
                      '<strong>{{ wordCount }}</strong> / {{ task.minWords }}–{{ task.maxWords }} 词' +
                    '</span>' +
                    '<span>{{ charCount }} 字符</span>' +
                  '</div>' +
                  '<div class="word-progress__track" :class="{ \'is-in-range\': inRange }">' +
                    '<span class="word-progress__goal" :style="{ left: goalLeft + \'%\', width: goalWidth + \'%\' }"></span>' +
                    '<i :style="{ width: wordPercent + \'%\' }"></i>' +
                  '</div>' +
                '</div>' +
                '<div class="editor-foot__actions">' +
                  '<button type="button" class="button button--ghost button--small" @click="saveDraft">保存草稿</button>' +
                  '<button type="button" class="button button--ink button--small" @click="analyze">' +
                    '<app-icon name="spark" :size="15"></app-icon> 本地自评' +
                  '</button>' +
                '</div>' +
              '</div>' +
            '</section>' +

            '<transition name="fold">' +
              '<section v-if="analyzed && analysis" class="analysis-panel reveal">' +
                '<div class="analysis-panel__score">' +
                  '<span class="mono-label">LOCAL REVIEW</span>' +
                  '<div class="analysis-score"><strong>{{ analysis.score }}</strong><span>/ 100</span><b>{{ analysis.level }}</b></div>' +
                  '<p>基于词数、用词、衔接的本地启发式评估</p>' +
                  '<span v-if="analysisStale" class="analysis-stale">草稿已更新，评分待刷新</span>' +
                '</div>' +
                '<div class="analysis-panel__body">' +
                  '<div class="metric-grid">' +
                    '<div v-for="metric in analysis.metrics" :key="metric.label" class="metric">' +
                      '<div class="metric__top"><span>{{ metric.label }}</span><b>{{ metric.value }}</b></div>' +
                      '<div class="metric__bar"><i :style="{ width: metric.value + \'%\' }"></i></div>' +
                      '<small>{{ metric.note }}</small>' +
                    '</div>' +
                  '</div>' +
                  '<div class="suggestions">' +
                    '<span class="mono-label">NEXT EDIT</span>' +
                    '<ul><li v-for="(tip, i) in analysis.suggestions" :key="i"><span>{{ String(i + 1).padStart(2, \'0\') }}</span>{{ tip }}</li></ul>' +
                  '</div>' +
                '</div>' +
              '</section>' +
            '</transition>' +

            '<section class="sample-card reveal" style="--i: 3">' +
              '<button type="button" class="sample-card__toggle" @click="sampleOpen = !sampleOpen" :aria-expanded="sampleOpen">' +
                '<span><span class="mono-label">REFERENCE</span><strong>高分范文参考</strong></span>' +
                '<span class="sample-card__action">{{ sampleOpen ? \'收起范文\' : \'展开阅读\' }}<app-icon :name="sampleOpen ? \'chevron-left\' : \'chevron-right\'" :size="15"></app-icon></span>' +
              '</button>' +
              '<transition name="fold">' +
                '<div v-if="sampleOpen" class="sample-card__body">' +
                  '<p>{{ task.sample }}</p>' +
                  '<span class="sample-card__note">范文只用来观察结构，不要整段背诵。</span>' +
                '</div>' +
              '</transition>' +
            '</section>' +
          '</div>' +

          '<aside class="writing-side">' +
            '<section class="card outline-card reveal" style="--i: 2">' +
              '<div class="session-card__head">' +
                '<span class="mono-label">STRUCTURE</span>' +
                '<app-icon name="bar-chart" :size="16"></app-icon>' +
              '</div>' +
              '<h3>三段，够了。</h3>' +
              '<ol class="outline-list">' +
                '<li v-for="(item, i) in task.outline" :key="item.label">' +
                  '<span class="outline-list__num">{{ String(i + 1).padStart(2, \'0\') }}</span>' +
                  '<span><strong>{{ item.label }}</strong><small>{{ item.hint }}</small></span>' +
                '</li>' +
              '</ol>' +
            '</section>' +

            '<section class="card phrase-card reveal" style="--i: 3">' +
              '<div class="session-card__head">' +
                '<span class="mono-label">PHRASE BANK</span>' +
                '<app-icon name="plus" :size="16"></app-icon>' +
              '</div>' +
              '<h3>卡住时，借一句。</h3>' +
              '<div class="phrase-list">' +
                '<button v-for="phrase in task.phrases" :key="phrase" type="button" class="phrase-chip" @click="insertPhrase(phrase)">' +
                  '{{ phrase }}<app-icon name="plus" :size="12"></app-icon>' +
                '</button>' +
              '</div>' +
            '</section>' +

            '<section class="card checks-card reveal" style="--i: 4">' +
              '<div class="session-card__head">' +
                '<span class="mono-label">SELF CHECK</span>' +
                '<span class="check-count">{{ checkDoneCount() }} / {{ task.checks.length }}</span>' +
              '</div>' +
              '<h3>交卷前，过一遍。</h3>' +
              '<ul class="check-list">' +
                '<li v-for="(check, i) in task.checks" :key="check">' +
                  '<button type="button" :class="{ \'is-checked\': checks[i] }" @click="toggleCheck(i)">' +
                    '<span class="check-list__box"><app-icon v-if="checks[i]" name="check" :size="12"></app-icon></span>' +
                    '<span>{{ check }}</span>' +
                  '</button>' +
                '</li>' +
              '</ul>' +
            '</section>' +

            '<section class="sticky-note reveal" style="--i: 5">' +
              '<span class="sticky-note__pin" aria-hidden="true"></span>' +
              '<strong>阅卷人视角</strong>' +
              '<p>结构清楚、例证具体、少犯低级语法错，比堆砌难词更能拿分。</p>' +
              '<span class="sticky-note__sign">— clarity beats complexity</span>' +
            '</section>' +
          '</aside>' +
        '</div>' +
      '</div>'
  });
})(window);
