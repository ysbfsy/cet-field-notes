(function (window) {
  "use strict";

  if (!window.Vue) return;

  window.Vue.component("app-topbar", {
    props: {
      meta: { type: Object, required: true },
      streak: { type: Number, default: 0 },
      daysLeft: { type: Number, default: 0 },
      todayLabel: { type: String, default: "" }
    },
    template:
      '<header class="topbar">' +
        '<div class="topbar__left">' +
          '<button class="icon-button topbar__menu" type="button" aria-label="打开导航" @click="$emit(\'menu\')">' +
            '<app-icon name="menu" :size="20"></app-icon>' +
          '</button>' +
          '<div class="breadcrumb" aria-label="面包屑">' +
            '<span class="breadcrumb__root">学习台</span>' +
            '<app-icon name="chevron-right" :size="13"></app-icon>' +
            '<strong>{{ meta.label }}</strong>' +
            '<span class="breadcrumb__en">{{ meta.en }}</span>' +
          '</div>' +
        '</div>' +
        '<div class="topbar__right">' +
          '<div class="topbar__date"><app-icon name="calendar" :size="15"></app-icon><span>{{ todayLabel }}</span></div>' +
          '<div class="streak-chip" title="连续学习天数">' +
            '<app-icon name="flame" :size="16"></app-icon><strong>{{ streak }}</strong><span>天</span>' +
          '</div>' +
          '<div class="exam-chip"><span>距考试</span><strong>{{ daysLeft }}</strong><span>天</span></div>' +
          '<span class="avatar avatar--top" aria-label="备考人头像">备</span>' +
        '</div>' +
      '</header>'
  });
})(window);
