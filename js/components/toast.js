(function (window) {
  "use strict";

  if (!window.Vue) return;

  window.Vue.component("app-toast", {
    props: {
      toast: { type: Object, default: null }
    },
    template:
      '<transition name="toast">' +
        '<div v-if="toast" class="toast" :class="\'toast--\' + toast.type" role="status" aria-live="polite">' +
          '<span class="toast__icon"><app-icon :name="toast.icon || \'spark\'" :size="16"></app-icon></span>' +
          '<span>{{ toast.message }}</span>' +
        '</div>' +
      '</transition>'
  });
})(window);
