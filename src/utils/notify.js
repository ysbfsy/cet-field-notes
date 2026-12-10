import Vue from "vue";

export const notifyBus = new Vue();

export function notify(payload) {
  const data = typeof payload === "string" ? { message: payload } : (payload || {});
  notifyBus.$emit("notify", data);
}
