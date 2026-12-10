(function (window) {
  "use strict";

  if (!window.Vue) return;

  window.Vue.component("app-sidebar", {
    props: {
      activeView: { type: String, required: true },
      progress: { type: Object, required: true },
      daysLeft: { type: Number, default: 0 },
      mobileOpen: { type: Boolean, default: false }
    },
    data: function () {
      return {
        nav: window.CET_DATA.nav,
        exam: window.CET_DATA.exam
      };
    },
    computed: {
      prepProgress: function () {
        var remaining = Math.max(0, Math.min(180, this.daysLeft));
        return Math.round(((180 - remaining) / 180) * 100);
      }
    },
    methods: {
      navigate: function (id) {
        this.$emit("navigate", id);
        this.$emit("close");
      }
    },
    template:
      '<aside class="sidebar" :class="{ \'is-open\': mobileOpen }" aria-label="主导航">' +
        '<div class="sidebar__top">' +
          '<a class="brand" href="#dashboard" @click.prevent="navigate(\'dashboard\')" aria-label="CET Field Notes 首页">' +
            '<span class="brand__mark"><b>CET</b><i>4/6</i></span>' +
            '<span class="brand__type"><strong>FIELD NOTES</strong><small>四六级学习手账</small></span>' +
          '</a>' +
          '<button class="sidebar__close" type="button" aria-label="关闭导航" @click="$emit(\'close\')">' +
            '<app-icon name="x" :size="20"></app-icon>' +
          '</button>' +
        '</div>' +

        '<div class="sidebar__edition">' +
          '<span>VOL. 04</span><span class="sidebar__edition-rule"></span><span>NOV 2026</span>' +
        '</div>' +

        '<nav class="sidebar__nav">' +
          '<button v-for="item in nav" :key="item.id" type="button" class="nav-item" ' +
            ':class="{ \'is-active\': item.id === activeView }" ' +
            ':aria-current="item.id === activeView ? \'page\' : null" ' +
            '@click="navigate(item.id)">' +
            '<span class="nav-item__index">{{ item.index }}</span>' +
            '<span class="nav-item__icon"><app-icon :name="item.icon" :size="19"></app-icon></span>' +
            '<span class="nav-item__text"><strong>{{ item.label }}</strong><small>{{ item.en }}</small></span>' +
            '<span class="nav-item__arrow"><app-icon name="arrow-up-right" :size="15"></app-icon></span>' +
          '</button>' +
        '</nav>' +

        '<div class="sidebar__spacer"></div>' +

        '<div class="exam-ticket">' +
          '<div class="exam-ticket__head">' +
            '<span>NEXT EXAM</span><span class="exam-ticket__pin"></span>' +
          '</div>' +
          '<div class="exam-ticket__date"><strong>12.19</strong><span>SAT<br>09:00</span></div>' +
          '<div class="exam-ticket__label">{{ exam.title }}</div>' +
          '<div class="exam-ticket__meter">' +
            '<div class="exam-ticket__meter-row"><span>备考进度</span><b>{{ prepProgress }}%</b></div>' +
            '<div class="linear-meter"><span :style="{ width: prepProgress + \'%\' }"></span></div>' +
          '</div>' +
          '<div class="exam-ticket__perf" aria-hidden="true"></div>' +
        '</div>' +

        '<div class="sidebar__user">' +
          '<span class="avatar avatar--sm">备</span>' +
          '<span class="sidebar__user-text"><strong>备考中的你</strong><small>目标 {{ progress.targetLevel }} · 480+</small></span>' +
          '<span class="sidebar__user-status" title="今日已学习"></span>' +
        '</div>' +
      '</aside>'
  });
})(window);
