/* ==========================================================================
   CET Field Notes — tiny reactive store with localStorage persistence
   ========================================================================== */
(function (window) {
  "use strict";

  if (!window.Vue) return;

  var STORAGE_KEY = "cet-field-notes:v1";

  function defaults() {
    return {
      version: 1,
      activeView: "dashboard",
      targetLevel: "CET-6",
      streak: 12,
      totalMinutes: 1840,
      todayMinutes: 32,
      dailyGoal: 40,
      wordsMastered: 1248,
      listeningAccuracy: 78,
      writings: 6,
      tasks: [
        { id: "vocab", label: "复习 20 个高频词", detail: "12 min", done: true, minutes: 12 },
        { id: "listening", label: "听力精练 1 篇", detail: "20 min", done: true, minutes: 20 },
        { id: "writing", label: "写作提纲 1 篇", detail: "8 min", done: false, minutes: 8 }
      ],
      vocab: {
        index: 0,
        grades: {},
        lastSession: 0
      },
      listening: {
        answers: {},
        submitted: false,
        plays: 0,
        elapsed: 0
      },
      reading: {
        answers: {},
        submitted: false,
        elapsed: 0,
        running: true
      },
      writing: {
        draft:
          "In an age when technology reshapes entire industries overnight, the ability to keep learning has become a basic survival skill rather than a luxury. I firmly believe that lifelong learning is valuable both to individuals and to society.",
        checks: {},
        savedAt: "刚刚",
        remaining: 1800,
        running: true
      }
    };
  }

  function isPlainObject(value) {
    return Object.prototype.toString.call(value) === "[object Object]";
  }

  function merge(base, saved) {
    if (!isPlainObject(saved)) return base;
    Object.keys(saved).forEach(function (key) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") return;
      if (isPlainObject(base[key]) && isPlainObject(saved[key])) {
        merge(base[key], saved[key]);
      } else if (saved[key] !== undefined) {
        base[key] = saved[key];
      }
    });
    return base;
  }

  function read() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return isPlainObject(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }

  var state = window.Vue.observable(merge(defaults(), read()));

  window.CETStore = {
    key: STORAGE_KEY,
    state: state,
    save: save,
    reset: function () {
      var fresh = defaults();
      Object.keys(fresh).forEach(function (key) {
        window.Vue.set(state, key, fresh[key]);
      });
      save();
    }
  };
})(window);
