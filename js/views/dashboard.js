(function (window) {
  "use strict";

  if (!window.Vue) return;

  var DATA = window.CET_DATA;

  window.Vue.component("dashboard-view", {
    props: {
      progress: { type: Object, required: true },
      daysLeft: { type: Number, default: 0 }
    },
    data: function () {
      return {
        exam: DATA.exam,
        weekly: DATA.weekly,
        reviewWords: DATA.reviewWords,
        quote: DATA.quote,
        dateLabel: "",
        greeting: "下午好"
      };
    },
    computed: {
      todayPercent: function () {
        var percent = Math.round((this.todayMinutes / this.progress.dailyGoal) * 100);
        return Math.max(0, Math.min(100, percent));
      },
      todayMinutes: function () {
        return this.progress.tasks
          .filter(function (task) { return task.done; })
          .reduce(function (sum, task) { return sum + task.minutes; }, 0);
      },
      allTasksDone: function () {
        return this.progress.tasks.every(function (task) { return task.done; });
      },
      weekTotal: function () {
        return this.weekly.reduce(function (sum, day) { return sum + day.value; }, 0);
      },
      weekAverage: function () {
        return Math.round(this.weekTotal / 7);
      },
      maxWeekly: function () {
        return Math.max.apply(null, this.weekly.map(function (day) { return day.value; }).concat([60]));
      },
      modules: function () {
        var meta = DATA.moduleMeta;
        return DATA.nav.slice(1).map(function (item) {
          var info = meta[item.id];
          return {
            id: item.id,
            index: item.index,
            label: item.label,
            en: item.en,
            icon: item.icon,
            progress: info.progress,
            note: info.note,
            meta: info.meta
          };
        });
      },
      formattedWords: function () {
        return this.progress.wordsMastered.toLocaleString("en-US");
      },
      levelNumber: function () {
        return this.progress.targetLevel === "CET-4" ? "4" : "6";
      },
      levelCn: function () {
        return this.progress.targetLevel === "CET-4" ? "四级" : "六级";
      }
    },
    methods: {
      setLevel: function (level) {
        if (this.progress.targetLevel === level) return;
        this.progress.targetLevel = level;
        this.$emit("notify", {
          message: "目标已切换为 " + level + "，计划会跟着你走。",
          type: "success",
          icon: "target"
        });
      },
      navigate: function (id) {
        this.$emit("navigate", id);
      },
      toggleTask: function (task) {
        task.done = !task.done;
        this.progress.todayMinutes = this.todayMinutes;
        if (this.allTasksDone) {
          this.$emit("notify", { message: "今日 40 分钟目标完成，收下这枚小勾。", type: "success", icon: "check" });
        }
      },
      barHeight: function (day) {
        if (!day.value) return "4%";
        return Math.max(8, Math.round((day.value / this.maxWeekly) * 100)) + "%";
      }
    },
    mounted: function () {
      var now = new Date();
      var weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
      this.dateLabel = (now.getMonth() + 1) + " 月 " + now.getDate() + " 日 · " + weekdays[now.getDay()];
      var hour = now.getHours();
      this.greeting = hour < 6 ? "夜深了" : hour < 12 ? "早上好" : hour < 18 ? "下午好" : "晚上好";
    },
    template:
      '<div class="view dashboard">' +

        '<header class="dashboard-head reveal" style="--i: 0">' +
          '<div class="dashboard-head__copy">' +
            '<div class="kicker">' +
              '<span class="live-dot"></span>' +
              '<span>{{ dateLabel }}</span>' +
              '<span class="kicker__sep">/</span>' +
              '<span>STUDY LOG #028</span>' +
            '</div>' +
            '<h1 class="page-title">' +
              '{{ greeting }}，备考人。<br>' +
              '<span class="page-title__sub">把今天的 40 分钟，<em class="marker">写进成绩里</em>。</span>' +
            '</h1>' +
          '</div>' +
          '<div class="dashboard-head__aside" aria-hidden="true">' +
            '<div class="hand-note">' +
              '<span>TODAY\'S FOCUS</span>' +
              '<strong>{{ todayMinutes }}<small>/ {{ progress.dailyGoal }} MIN</small></strong>' +
              '<i>慢慢来，比较快。</i>' +
            '</div>' +
            '<div class="rubber-stamp">' +
              '<span>DAILY</span><strong>KEEP<br>GOING</strong><span>NO. 028</span>' +
            '</div>' +
          '</div>' +
        '</header>' +

        '<div class="dashboard-top">' +
          '<section class="hero-card reveal" style="--i: 1" aria-labelledby="hero-title">' +
            '<span class="tape tape--hero" aria-hidden="true"></span>' +
            '<div class="hero-card__main">' +
              '<div class="hero-card__meta">' +
                '<span class="pill pill--acid">备考倒计时</span>' +
                '<span class="mono-label">{{ exam.dateLabel }} · {{ exam.time }} · {{ exam.weekday }}</span>' +
                '<div class="level-switch" role="group" aria-label="目标考试级别">' +
                  '<button type="button" :class="{ \'is-active\': levelNumber === \'4\' }" :aria-pressed="levelNumber === \'4\'" @click="setLevel(\'CET-4\')">CET-4</button>' +
                  '<button type="button" :class="{ \'is-active\': levelNumber === \'6\' }" :aria-pressed="levelNumber === \'6\'" @click="setLevel(\'CET-6\')">CET-6</button>' +
                '</div>' +
              '</div>' +
              '<div class="hero-wordmark" id="hero-title" :aria-label="\'CET \' + levelCn">' +
                '<span class="hero-wordmark__cet">CET</span>' +
                '<span class="hero-wordmark__six">{{ levelNumber }}</span>' +
                '<span class="hero-wordmark__cn">大学英语{{ levelCn }}</span>' +
                '<span class="hero-wordmark__rule" aria-hidden="true"></span>' +
              '</div>' +
              '<div class="countdown">' +
                '<span>距离考试还有</span>' +
                '<strong>{{ daysLeft }}</strong>' +
                '<span>天</span>' +
              '</div>' +
              '<p class="hero-card__line">今天不需要做完所有事，<br>只需要完成下一件。</p>' +
              '<div class="hero-card__actions">' +
                '<button class="button button--ink" type="button" @click="navigate(\'writing\')">' +
                  '<span>继续学习</span><span class="button__meta">写作工坊</span>' +
                  '<app-icon name="arrow-right" :size="17"></app-icon>' +
                '</button>' +
                '<button class="button button--ghost" type="button" @click="navigate(\'vocabulary\')">' +
                  '复习今日词汇<app-icon name="arrow-up-right" :size="15"></app-icon>' +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div class="hero-card__side">' +
              '<div class="focus-ring" :style="{ \'--value\': todayPercent + \'%\' }" role="img" :aria-label="\'今日学习完成 \' + todayPercent + \'%\'">' +
                '<div class="focus-ring__inner">' +
                  '<strong>{{ todayPercent }}</strong><span>%</span>' +
                  '<small>今日完成</small>' +
                '</div>' +
              '</div>' +
              '<div class="focus-caption">' +
                '<span class="mono-label">DAILY CHECKLIST</span>' +
                '<span v-if="allTasksDone" class="focus-caption__done"><app-icon name="check" :size="14"></app-icon> 全部完成</span>' +
              '</div>' +
              '<ul class="task-list">' +
                '<li v-for="task in progress.tasks" :key="task.id">' +
                  '<button type="button" class="task-item" :class="{ \'is-done\': task.done }" @click="toggleTask(task)">' +
                    '<span class="task-item__box"><app-icon v-if="task.done" name="check" :size="12"></app-icon></span>' +
                    '<span class="task-item__label">{{ task.label }}</span>' +
                    '<span class="task-item__time">{{ task.detail }}</span>' +
                  '</button>' +
                '</li>' +
              '</ul>' +
              '<div class="focus-footnote"><app-icon name="spark" :size="13"></app-icon> 完成任意一项，今天就没有白过</div>' +
            '</div>' +
          '</section>' +
        '</div>' +

        '<div class="stat-grid reveal" style="--i: 2">' +
          '<article class="stat-card stat-card--dark">' +
            '<div class="stat-card__top"><span class="mono-label">STREAK</span><app-icon name="flame" :size="18"></app-icon></div>' +
            '<div class="stat-card__value">{{ progress.streak }}<small>天</small></div>' +
            '<div class="stat-card__foot"><span>连续打卡</span><span class="stat-card__delta">最长 21 天</span></div>' +
          '</article>' +
          '<article class="stat-card">' +
            '<div class="stat-card__top"><span class="mono-label">VOCABULARY</span><app-icon name="book" :size="18"></app-icon></div>' +
            '<div class="stat-card__value">{{ formattedWords }}<small>词</small></div>' +
            '<div class="stat-card__foot"><span>已掌握词汇</span><span class="stat-card__delta">本周 +86</span></div>' +
          '</article>' +
          '<article class="stat-card stat-card--acid">' +
            '<div class="stat-card__top"><span class="mono-label">LISTENING</span><app-icon name="headphones" :size="18"></app-icon></div>' +
            '<div class="stat-card__value">{{ progress.listeningAccuracy }}<small>%</small></div>' +
            '<div class="stat-card__foot"><span>听力正确率</span><span class="stat-card__delta">↑ 6%</span></div>' +
          '</article>' +
          '<article class="stat-card">' +
            '<div class="stat-card__top"><span class="mono-label">WRITING</span><app-icon name="pen" :size="18"></app-icon></div>' +
            '<div class="stat-card__value">{{ progress.writings }}<small>篇</small></div>' +
            '<div class="stat-card__foot"><span>写作累计</span><span class="stat-card__delta">本周 +2</span></div>' +
          '</article>' +
        '</div>' +

        '<div class="dashboard-middle">' +
          '<section class="week-card reveal" style="--i: 3">' +
            '<div class="card-head">' +
              '<div>' +
                '<span class="section-index">A / 01</span>' +
                '<h2 class="section-title">本周学习节奏</h2>' +
              '</div>' +
              '<span class="mono-label">WEEKLY RHYTHM</span>' +
            '</div>' +
            '<div class="week-card__body">' +
              '<div class="bar-chart" role="img" aria-label="本周每天学习分钟数">' +
                '<div v-for="(day, i) in weekly" :key="day.label" class="bar-chart__col" :class="{ \'is-today\': day.today, \'is-future\': day.future }">' +
                  '<span class="bar-chart__value">{{ day.value || \'—\' }}</span>' +
                  '<div class="bar-chart__track">' +
                    '<div class="bar-chart__bar" :style="{ height: barHeight(day), \'--i\': i }"></div>' +
                  '</div>' +
                  '<span class="bar-chart__label">{{ day.label }}</span>' +
                '</div>' +
              '</div>' +
              '<div class="week-summary">' +
                '<div class="week-summary__main"><strong>{{ weekTotal }}</strong><span>分钟 / 本周</span></div>' +
                '<div class="week-summary__row"><span>日均</span><b>{{ weekAverage }} min</b></div>' +
                '<div class="week-summary__row"><span>目标</span><b>300 min</b></div>' +
                '<div class="week-summary__note">周四状态不错，<br>再补 18 分钟就能超过上周。</div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="review-card reveal" style="--i: 4">' +
            '<div class="card-head">' +
              '<div>' +
                '<span class="section-index">A / 02</span>' +
                '<h2 class="section-title">今日待复习</h2>' +
              '</div>' +
              '<span class="pill pill--coral">18 词到期</span>' +
            '</div>' +
            '<p class="review-card__hint">间隔重复提醒：先回忆，再翻面。</p>' +
            '<ul class="review-list">' +
              '<li v-for="word in reviewWords" :key="word.word" class="review-item">' +
                '<div class="review-item__word">' +
                  '<strong>{{ word.word }}</strong>' +
                  '<span>{{ word.phonetic }}</span>' +
                '</div>' +
                '<div class="review-item__meaning">{{ word.meaning }}</div>' +
                '<span class="review-item__tag">{{ word.tag }}</span>' +
              '</li>' +
            '</ul>' +
            '<button class="text-link" type="button" @click="navigate(\'vocabulary\')">' +
              '开始复习<app-icon name="arrow-right" :size="15"></app-icon>' +
            '</button>' +
          '</section>' +
        '</div>' +

        '<section class="modules reveal" style="--i: 5">' +
          '<div class="card-head">' +
            '<div>' +
              '<span class="section-index">B / 01</span>' +
              '<h2 class="section-title">训练模块</h2>' +
            '</div>' +
            '<span class="mono-label">CHOOSE YOUR DRILL</span>' +
          '</div>' +
          '<div class="module-grid">' +
            '<button v-for="(item, i) in modules" :key="item.id" type="button" class="module-card" :class="\'module-card--\' + item.id" @click="navigate(item.id)">' +
              '<span class="module-card__index">{{ item.index }}</span>' +
              '<span class="module-card__icon"><app-icon :name="item.icon" :size="22"></app-icon></span>' +
              '<span class="module-card__body">' +
                '<strong>{{ item.label }}</strong>' +
                '<small>{{ item.en }}</small>' +
                '<span class="module-card__note">{{ item.note }}</span>' +
              '</span>' +
              '<span class="module-card__meta">{{ item.meta }}</span>' +
              '<span class="module-card__progress"><i :style="{ width: item.progress + \'%\' }"></i></span>' +
              '<span class="module-card__arrow"><app-icon name="arrow-up-right" :size="18"></app-icon></span>' +
            '</button>' +
          '</div>' +
        '</section>' +

        '<section class="quote-strip reveal" style="--i: 6">' +
          '<span class="quote-strip__mark">“</span>' +
          '<p>{{ quote.text }}<small>{{ quote.cn }}</small></p>' +
          '<div class="quote-strip__sign"><span>— TODAY\'S NOTE</span><span class="mono-label">PAGE 028</span></div>' +
        '</section>' +

      '</div>'
  });
})(window);
