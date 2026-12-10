import Vue from "vue";
import Router from "vue-router";

import DashboardView from "@/views/DashboardView.vue";
import VocabularyView from "@/views/VocabularyView.vue";
import ListeningView from "@/views/ListeningView.vue";
import ReadingView from "@/views/ReadingView.vue";
import WritingView from "@/views/WritingView.vue";

Vue.use(Router);

export default new Router({
  mode: "hash",
  routes: [
    { path: "/", redirect: "/dashboard" },
    {
      path: "/dashboard",
      name: "dashboard",
      component: DashboardView,
      meta: { label: "学习概览", en: "Overview" }
    },
    {
      path: "/vocabulary",
      name: "vocabulary",
      component: VocabularyView,
      meta: { label: "词汇闪卡", en: "Vocabulary" }
    },
    {
      path: "/listening",
      name: "listening",
      component: ListeningView,
      meta: { label: "听力精练", en: "Listening" }
    },
    {
      path: "/reading",
      name: "reading",
      component: ReadingView,
      meta: { label: "阅读精读", en: "Reading" }
    },
    {
      path: "/writing",
      name: "writing",
      component: WritingView,
      meta: { label: "写作工坊", en: "Writing" }
    },
    { path: "*", redirect: "/dashboard" }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { x: 0, y: 0 };
  }
});
