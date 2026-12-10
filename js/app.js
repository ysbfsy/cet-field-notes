(function (window) {
  "use strict";

  if (!window.Vue) {
    var boot = document.getElementById("boot");
    if (boot) boot.parentNode.removeChild(boot);
    var message = document.createElement("div");
    message.className = "boot-error";
    message.innerHTML =
      "<strong>Vue 2 没有加载成功。</strong>" +
      "<p>请检查网络连接后刷新页面；本项目通过 CDN 加载 Vue 2.7。</p>";
    document.body.appendChild(message);
    return;
  }

  var DATA = window.CET_DATA;
  var STORE = window.CETStore;
  //这里是路由表
  var viewMap = {
    dashboard: "dashboard-view",
    vocabulary: "vocabulary-view",
    listening: "listening-view",
    reading: "reading-view",
    writing: "writing-view"
  };

  var app = new window.Vue({
    el: "#app",
    data: function () {
      return {
        progress: STORE.state,
        activeView: "dashboard",
        mobileOpen: false,
        toast: null,
        toastTimer: null,
        saveTimer: null,
        clockTimer: null,
        now: new Date(),
        storageWarned: false,
        nav: DATA.nav,
        exam: DATA.exam
      };
    },
    computed: {
      viewComponent: function () {
        return viewMap[this.activeView] || "dashboard-view";
      },
      activeMeta: function () {
        var current = this.nav.filter(function (item) {
          return item.id === this.activeView;
        }, this)[0];
        return current || this.nav[0];
      },
      daysLeft: function () {
        var examTime = new Date(this.exam.at).getTime();
        var diff = examTime - this.now.getTime();
        return Math.max(0, Math.ceil(diff / 86400000));
      },
      todayLabel: function () {
        var date = this.now;
        var weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
        return (date.getMonth() + 1) + " 月 " + date.getDate() + " 日 · " + weekdays[date.getDay()];
      }
    },
    methods: {
      navigate: function (id) {
        if (!viewMap[id]) return;
        this.activeView = id;
        this.progress.activeView = id;
        this.mobileOpen = false;
        if (window.location.hash !== "#" + id) {
          window.location.hash = id;
        }
        var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      },
      onHashChange: function () {
        var id = window.location.hash.replace(/^#/, "");
        if (viewMap[id] && id !== this.activeView) {
          this.activeView = id;
          this.progress.activeView = id;
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      },
      notify: function (payload) {
        var data = typeof payload === "string" ? { message: payload } : (payload || {});
        this.toast = {
          message: data.message || "已完成。",
          type: data.type || "info",
          icon: data.icon || "spark",
          id: Date.now()
        };
        if (this.toastTimer) window.clearTimeout(this.toastTimer);
        var self = this;
        this.toastTimer = window.setTimeout(function () {
          self.toast = null;
        }, 3400);
      },
      persist: function () {
        var saved = STORE.save();
        if (!saved && !this.storageWarned) {
          this.storageWarned = true;
          this.notify({
            message: "浏览器禁用了本地存储，本次进度只会保存在当前页面。",
            type: "info",
            icon: "info"
          });
        }
      },
      handleGlobalKey: function (event) {
        if (event.key === "Escape" && this.mobileOpen) this.mobileOpen = false;
      }
    },
    watch: {
      progress: {
        deep: true,
        handler: function () {
          var self = this;
          if (this.saveTimer) window.clearTimeout(this.saveTimer);
          this.saveTimer = window.setTimeout(function () {
            self.persist();
          }, 450);
        }
      }
    },
    mounted: function () {
      var hash = window.location.hash.replace(/^#/, "");
      var stored = this.progress.activeView;
      var initial = viewMap[hash] ? hash : (viewMap[stored] ? stored : "dashboard");
      this.activeView = initial;
      this.progress.activeView = initial;

      try {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#" + initial);
        }
      } catch (error) {
        /* file:// in some browsers blocks replaceState — routing still works via clicks. */
      }

      window.addEventListener("hashchange", this.onHashChange);
      window.addEventListener("keydown", this.handleGlobalKey);
      window.addEventListener("beforeunload", this.persist);

      var self = this;
      this.clockTimer = window.setInterval(function () {
        self.now = new Date();
      }, 60000);

      window.requestAnimationFrame(function () {
        document.documentElement.classList.add("is-ready");
        var boot = document.getElementById("boot");
        if (boot) {
          boot.classList.add("is-gone");
          window.setTimeout(function () {
            if (boot.parentNode) boot.parentNode.removeChild(boot);
          }, 420);
        }
      });
    },
    beforeDestroy: function () {
      window.removeEventListener("hashchange", this.onHashChange);
      window.removeEventListener("keydown", this.handleGlobalKey);
      window.removeEventListener("beforeunload", this.persist);
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      if (this.saveTimer) window.clearTimeout(this.saveTimer);
      if (this.clockTimer) window.clearInterval(this.clockTimer);
    }
  });

  window.CET_APP = app;
})(window);
