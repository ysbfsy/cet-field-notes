(function (window) {
  "use strict";

  if (!window.Vue) return;

  window.Vue.component("app-icon", {
    props: {
      name: { type: String, default: "spark" },
      size: { type: [Number, String], default: 20 },
      strokeWidth: { type: [Number, String], default: 1.8 }
    },
    template:
      '<svg class="app-icon" :width="size" :height="size" viewBox="0 0 24 24" ' +
      'fill="none" stroke="currentColor" :stroke-width="strokeWidth" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<use :href="\'#icon-\' + name"></use></svg>'
  });
})(window);
