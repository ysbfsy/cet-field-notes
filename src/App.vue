<template>
  <div class="app-root">
    <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳到主要内容</a>
    <icon-sprite />

    <div class="app-shell">
      <app-sidebar
        :active-view="$route.name"
        :progress="progress"
        :days-left="daysLeft"
        :mobile-open="mobileOpen"
        @navigate="navigate"
        @close="mobileOpen = false"
      />

      <div class="app-main">
        <app-topbar
          :meta="activeMeta"
          :streak="progress.streak"
          :days-left="daysLeft"
          :today-label="todayLabel"
          @menu="mobileOpen = true"
        />

        <main id="main-content" class="page-shell" tabindex="-1">
          <transition name="page" mode="out-in">
            <router-view :key="$route.fullPath" />
          </transition>
        </main>

        <footer class="site-footer">
          <span>Web 前端课程项目 · 2026</span>
          <span class="site-footer__dot">每一天都算数。</span>
          <span class="site-footer__meta">成员：杨硕 / 马宏艳 / 陈上哲 / 郭怡轩</span>
        </footer>
      </div>
    </div>

    <div
      v-if="mobileOpen"
      class="mobile-scrim"
      aria-hidden="true"
      @click="mobileOpen = false"
    ></div>

    <app-toast :toast="toast" />
  </div>
</template>

<script>
import { nav, exam } from "@/data";
import { store } from "@/store";
import { clock } from "@/utils/clock";
import { notifyBus } from "@/utils/notify";
import { formatToday, getDaysLeft } from "@/utils/date";
import AppSidebar from "@/components/AppSidebar.vue";
import AppTopbar from "@/components/AppTopbar.vue";
import AppToast from "@/components/AppToast.vue";
import IconSprite from "@/components/IconSprite.vue";

export default {
  name: "App",
  components: { AppSidebar, AppTopbar, AppToast, IconSprite },
  data() {
    return {
      mobileOpen: false,
      toast: null,
      toastTimer: null,
      saveTimer: null,
      clockTimer: null,
      storageWarned: false
    };
  },
  computed: {
    progress() {
      return store.state;
    },
    activeMeta() {
      return nav.find((item) => item.id === this.$route.name) || nav[0];
    },
    daysLeft() {
      return getDaysLeft(exam.at, clock.now);
    },
    todayLabel() {
      return formatToday(clock.now);
    }
  },
  watch: {
    progress: {
      deep: true,
      handler() {
        if (this.saveTimer) window.clearTimeout(this.saveTimer);
        this.saveTimer = window.setTimeout(() => this.persist(), 450);
      }
    }
  },
  mounted() {
    notifyBus.$on("notify", this.notify);
    window.addEventListener("beforeunload", this.persist);
    window.addEventListener("keydown", this.handleGlobalKey);

    this.clockTimer = window.setInterval(() => {
      clock.now = new Date();
    }, 60000);

    this.$nextTick(() => {
      window.requestAnimationFrame(() => {
        document.documentElement.classList.add("is-ready");
        const boot = document.getElementById("boot");
        if (!boot) return;
        boot.classList.add("is-gone");
        window.setTimeout(() => {
          if (boot.parentNode) boot.parentNode.removeChild(boot);
        }, 420);
      });
    });
  },
  beforeDestroy() {
    notifyBus.$off("notify", this.notify);
    window.removeEventListener("beforeunload", this.persist);
    window.removeEventListener("keydown", this.handleGlobalKey);
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    if (this.saveTimer) window.clearTimeout(this.saveTimer);
    if (this.clockTimer) window.clearInterval(this.clockTimer);
  },
  methods: {
    focusMain() {
      const main = document.getElementById("main-content");
      if (main) main.focus();
    },
    navigate(id) {
      this.mobileOpen = false;
      if (this.$route.name === id) {
        this.scrollTop();
        return;
      }
      this.$router.push({ name: id }).catch(() => {});
    },
    scrollTop() {
      const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    },
    notify(payload) {
      const data = typeof payload === "string" ? { message: payload } : (payload || {});
      this.toast = {
        message: data.message || "已完成。",
        type: data.type || "info",
        icon: data.icon || "spark",
        id: Date.now()
      };
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toast = null;
      }, 3400);
    },
    persist() {
      const saved = store.save();
      if (!saved && !this.storageWarned) {
        this.storageWarned = true;
        this.notify({
          message: "浏览器禁用了本地存储，本次进度只会保存在当前页面。",
          type: "info",
          icon: "info"
        });
      }
    },
    handleGlobalKey(event) {
      if (event.key === "Escape" && this.mobileOpen) this.mobileOpen = false;
    }
  }
};
</script>
