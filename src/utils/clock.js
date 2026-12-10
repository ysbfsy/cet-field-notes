import Vue from "vue";

export const clock = Vue.observable({
  now: new Date()
});
