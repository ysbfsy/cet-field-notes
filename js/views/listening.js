(function (window) {
  "use strict";

  if (!window.Vue) return;

  var DATA = window.CET_DATA;

  window.Vue.component("listening-view", {
    props: {
      progress: { type: Object, required: true }
    },
    data: function () {
      var bars = [];
      for (var i = 0; i < 52; i += 1) {
        bars.push(Math.round(18 + Math.abs(Math.sin(i * 1.37)) * 54 + Math.abs(Math.cos(i * 0.61)) * 18));
      }
      return {
        paper: DATA.listening,
        bars: bars,
        current: 0,
        elapsed: typeof this.progress.listening.elapsed === "number" ? this.progress.listening.elapsed : 0,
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
      answers: function () {
        return this.progress.listening.answers;
      },
      submitted: function () {
        return this.progress.listening.submitted;
      },
      answeredCount: function () {
        return this.paper.questions.filter(function (question) {
          return this.answers[question.id] !== undefined && this.answers[question.id] !== null;
        }, this).length;
      },
      score: function () {
        var self = this;
        return this.paper.questions.filter(function (question) {
          return self.answers[question.id] === question.answer;
        }).length;
      },
      scorePercent: function () {
        return Math.round((this.score / this.paper.questions.length) * 100);
      },
      progressPercent: function () {
        return Math.min(100, (this.current / this.paper.duration) * 100);
      },
      currentLabel: function () {
        return this.formatTime(this.current) + " / " + this.formatTime(this.paper.duration);
      },
      elapsedLabel: function () {
        return this.formatTime(this.elapsed);
      }
    },
    methods: {
      formatTime: function (seconds) {
        var value = Math.max(0, Math.floor(seconds));
        var minutes = Math.floor(value / 60);
        var rest = value % 60;
        return String(minutes).padStart(2, "0") + ":" + String(rest).padStart(2, "0");
      },
      select: function (question, index) {
        if (this.submitted) return;
        this.$set(this.answers, question.id, index);
      },
      togglePlay: function () {
        if (this.submitted) {
          this.$emit("notify", { message: "本题已提交，重置后可以重新播放。", type: "info", icon: "info" });
          return;
        }
        if (this.playing) {
          this.pause();
        } else {
          this.play();
        }
      },
      play: function () {
        if (this.current >= this.paper.duration) {
          this.current = 0;
          this.started = false;
        }
        if (!("speechSynthesis" in window)) {
          if (!this.speechUnsupportedNotified) {
            this.speechUnsupportedNotified = true;
            this.$emit("notify", {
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
      pause: function () {
        this.playing = false;
        if ("speechSynthesis" in window) window.speechSynthesis.pause();
      },
      stopSpeech: function () {
        this.speech = null;
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        this.playing = false;
      },
      speakTranscript: function () {
        if (!("speechSynthesis" in window)) return;
        this.speech = null;
        window.speechSynthesis.cancel();
        var utterance = new window.SpeechSynthesisUtterance(this.paper.transcript);
        utterance.lang = "en-US";
        utterance.rate = 0.92;
        utterance.pitch = 1;
        var self = this;
        this.speech = utterance;
        utterance.onend = function () {
          if (self.speech !== utterance) return;
          if (self.current < self.paper.duration) self.current = self.paper.duration;
          self.playing = false;
        };
        window.speechSynthesis.speak(utterance);
      },
      tick: function () {
        if (this.submitted) return;
        this.elapsed += 1;
        if (this.elapsed % 5 === 0) this.progress.listening.elapsed = this.elapsed;
        if (!this.playing) return;
        this.current += 1;
        if (this.current >= this.paper.duration) {
          this.current = this.paper.duration;
          this.playing = false;
          this.stopSpeech();
        }
      },
      submit: function () {
        if (this.submitted) return;
        if (this.answeredCount < this.paper.questions.length) {
          this.$emit("notify", {
            message: "还有 " + (this.paper.questions.length - this.answeredCount) + " 题未作答，先都选上吧。",
            type: "info",
            icon: "info"
          });
          return;
        }
        this.stopSpeech();
        this.progress.listening.submitted = true;
        this.progress.listening.elapsed = this.elapsed;
        this.$emit("notify", {
          message: "已交卷，得分 " + this.score + " / " + this.paper.questions.length + "。",
          type: "success",
          icon: "check"
        });
      },
      reset: function () {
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
      optionLetter: function (index) {
        return ["A", "B", "C", "D"][index];
      },
      optionClass: function (question, index) {
        var selected = this.answers[question.id] === index;
        if (!this.submitted) return { "is-selected": selected };
        return {
          "is-selected": selected,
          "is-correct": index === question.answer,
          "is-wrong": selected && index !== question.answer
        };
      }
    },
    mounted: function () {
      var self = this;
      this.timer = window.setInterval(function () { self.tick(); }, 1000);
    },
    beforeDestroy: function () {
      if (this.timer) window.clearInterval(this.timer);
      this.progress.listening.elapsed = this.elapsed;
      this.stopSpeech();
    },
    template:
      '<div class="view listening">' +

        '<header class="view-head reveal" style="--i: 0">' +
          '<div class="kicker"><span class="live-dot"></span>DRILL 03 / LISTENING<span class="kicker__sep">/</span>INTENSIVE LISTENING</div>' +
          '<div class="view-head__row">' +
            '<h1 class="page-title page-title--view">听力精练<span class="page-title__en">Listening Lab</span></h1>' +
            '<div class="view-head__note"><span class="mono-label">SECTION C · LECTURE</span><strong>精听一篇，胜过泛听十篇</strong></div>' +
          '</div>' +
        '</header>' +

        '<div class="listening-layout">' +
          '<div class="listening-main">' +

            '<section class="audio-card reveal" style="--i: 1">' +
              '<span class="tape tape--audio" aria-hidden="true"></span>' +
              '<div class="audio-card__head">' +
                '<div>' +
                  '<span class="pill pill--acid">{{ paper.section }}</span>' +
                  '<span class="mono-label">TRACK 03 · {{ paper.duration }} SEC</span>' +
                '</div>' +
                '<span class="audio-card__badge"><span class="live-dot"></span>模拟音频</span>' +
              '</div>' +
              '<h2 class="audio-card__title">{{ paper.title }}</h2>' +
              '<p class="audio-card__subtitle">{{ paper.subtitle }}<span>·</span>城市树木的隐形价值</p>' +

              '<div class="player">' +
                '<button class="play-button" type="button" :aria-label="playing ? \'暂停音频\' : \'播放音频\'" @click="togglePlay">' +
                  '<app-icon :name="playing ? \'pause\' : \'play\'" :size="24"></app-icon>' +
                '</button>' +
                '<div class="player__body">' +
                  '<div class="waveform" aria-hidden="true">' +
                    '<span v-for="(bar, i) in bars" :key="i" class="waveform__bar" ' +
                      ':class="{ \'is-played\': (i / bars.length) * 100 <= progressPercent }" ' +
                      ':style="{ height: bar + \'%\' }"></span>' +
                  '</div>' +
                  '<div class="player__meta">' +
                    '<span class="player__time">{{ currentLabel }}</span>' +
                    '<span class="player__state">{{ playing ? \'PLAYING · 语音朗读中\' : (submitted ? \'已交卷\' : \'READY · 点击开始\') }}</span>' +
                  '</div>' +
                  '<div class="player__scrub"><i :style="{ width: progressPercent + \'%\' }"></i><b v-for="n in 9" :key="n" :style="{ left: (n * 10) + \'%\' }"></b></div>' +
                '</div>' +
              '</div>' +

              '<div class="audio-card__foot">' +
                '<span><app-icon name="headphones" :size="14"></app-icon> 使用浏览器语音模拟听力音频</span>' +
                '<button type="button" class="text-link text-link--light" @click="transcriptOpen = !transcriptOpen" :disabled="!submitted">' +
                  '<app-icon :name="submitted ? \'reading\' : \'lock\'" :size="14"></app-icon>' +
                  '{{ submitted ? (transcriptOpen ? \'收起原文\' : \'查看原文\') : \'提交后解锁原文\' }}' +
                '</button>' +
              '</div>' +
            '</section>' +

            '<section v-if="submitted" class="result-banner reveal" style="--i: 2">' +
              '<div class="result-banner__score"><strong>{{ score }}</strong><span>/ {{ paper.questions.length }}</span></div>' +
              '<div class="result-banner__copy">' +
                '<span class="mono-label">RESULT</span>' +
                '<strong>{{ scorePercent >= 80 ? \'耳朵已经热起来了。\' : \'再听一遍，答案藏在转折词后面。\' }}</strong>' +
                '<p>正确率 {{ scorePercent }}% · 用时 {{ elapsedLabel }}</p>' +
              '</div>' +
              '<button type="button" class="button button--ghost button--small" @click="reset"><app-icon name="rotate" :size="14"></app-icon> 重做</button>' +
            '</section>' +

            '<section class="question-card reveal" style="--i: 2">' +
              '<div class="card-head">' +
                '<div>' +
                  '<span class="section-index">B / 01</span>' +
                  '<h2 class="section-title">听题作答</h2>' +
                '</div>' +
                '<span class="mono-label">CHOOSE THE BEST ANSWER</span>' +
              '</div>' +

              '<article v-for="(question, qIndex) in paper.questions" :key="question.id" class="question-block">' +
                '<div class="question-block__head">' +
                  '<span class="question-number">Q{{ qIndex + 1 }}</span>' +
                  '<h3>{{ question.prompt }}</h3>' +
                '</div>' +
                '<div class="option-list">' +
                  '<button v-for="(option, oIndex) in question.options" :key="oIndex" type="button" ' +
                    'class="option" :class="optionClass(question, oIndex)" @click="select(question, oIndex)" :disabled="submitted">' +
                    '<span class="option__letter">{{ optionLetter(oIndex) }}</span>' +
                    '<span class="option__text">{{ option }}</span>' +
                    '<span class="option__mark">' +
                      '<app-icon v-if="submitted && oIndex === question.answer" name="check" :size="15"></app-icon>' +
                      '<app-icon v-else-if="submitted && answers[question.id] === oIndex" name="x" :size="15"></app-icon>' +
                    '</span>' +
                  '</button>' +
                '</div>' +
                '<div v-if="submitted" class="explanation">' +
                  '<span class="explanation__label"><app-icon name="spark" :size="13"></app-icon> 解析</span>' +
                  '<p>{{ question.explanation }}</p>' +
                '</div>' +
              '</article>' +

              '<div class="question-card__foot">' +
                '<span class="answered-count"><b>{{ answeredCount }}</b> / {{ paper.questions.length }} 已作答</span>' +
                '<button v-if="!submitted" class="button button--ink" type="button" @click="submit">' +
                  '提交答案<app-icon name="send" :size="16"></app-icon>' +
                '</button>' +
                <button v-else class="button button--ghost" type="button" @click="reset">' +
                  '重新练习<app-icon name="rotate" :size="16"></app-icon>' +
                '</button>' +
              '</div>' +
            '</section>' +

            '<transition name="fold">' +
              '<section v-if="submitted && transcriptOpen" class="transcript-card reveal">' +
                '<div class="card-head">' +
                  '<div><span class="section-index">B / 02</span><h2 class="section-title">听力原文</h2></div>' +
                  '<button type="button" class="text-link" @click="translationOpen = !translationOpen">' +
                    '{{ translationOpen ? \'隐藏翻译\' : \'显示翻译\' }}' +
                  '</button>' +
                '</div>' +
                '<p class="transcript-en">{{ paper.transcript }}</p>' +
                '<p v-if="translationOpen" class="transcript-cn">{{ paper.translation }}</p>' +
              '</section>' +
            '</transition>' +
          '</div>' +

          '<aside class="listening-side">' +
            '<section class="card answer-sheet reveal" style="--i: 3">' +
              '<div class="session-card__head">' +
                '<span class="mono-label">ANSWER SHEET</span>' +
                '<app-icon name="grid" :size="16"></app-icon>' +
              '</div>' +
              '<div class="answer-sheet__grid">' +
                '<button v-for="(question, i) in paper.questions" :key="question.id" type="button" ' +
                  'class="answer-dot" :class="{ \'is-answered\': answers[question.id] !== undefined, \'is-submitted\': submitted, \'is-correct\': submitted && answers[question.id] === question.answer, \'is-wrong\': submitted && answers[question.id] !== question.answer }" ' +
                  'disabled>' +
                  '<span>{{ i + 1 }}</span>' +
                  '<small>{{ answers[question.id] !== undefined ? optionLetter(answers[question.id]) : \'—\' }}</small>' +
                '</button>' +
              '</div>' +
              '<div class="answer-sheet__legend">' +
                '<span><i class="dot dot--ink"></i>已作答</span>' +
                '<span><i class="dot dot--teal"></i>正确</span>' +
                '<span><i class="dot dot--coral"></i>错误</span>' +
              '</div>' +
            '</section>' +

            '<section class="card timer-card reveal" style="--i: 4">' +
              '<span class="mono-label">SESSION TIMER</span>' +
              '<div class="timer-card__value">{{ elapsedLabel }}</div>' +
              '<div class="timer-card__bar"><i :style="{ width: Math.min(100, (elapsed / 480) * 100) + \'%\' }"></i></div>' +
              '<p>建议单篇精听不超过 8 分钟</p>' +
            '</section>' +

            '<section class="sticky-note sticky-note--blue reveal" style="--i: 5">' +
              '<span class="sticky-note__pin" aria-hidden="true"></span>' +
              '<strong>精听方法</strong>' +
              '<p>第一遍抓主旨，第二遍记转折，最后对照原文圈出没听清的连读。</p>' +
              '<span class="sticky-note__sign">— listen, don\'t just hear</span>' +
            '</section>' +
          '</aside>' +
        '</div>' +
      '</div>'
  });
})(window);
