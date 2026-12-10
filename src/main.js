import Vue from "vue";
import App from "./App.vue";
import router from "./router";
import { store } from "./store";
import AppIcon from "@/components/AppIcon.vue";
import "../css/app.css";
import "../css/views.css";
import "../css/responsive.css";


Vue.component("AppIcon", AppIcon);
Vue.config.productionTip = false;
window.CETStore = store;


new Vue({
  router,
  render: (h) => h(App)
}).$mount("#app");
