window.SprintFlow = window.SprintFlow || {};

(function (ns) {
  "use strict";

  const TASKS_KEY = "sprintflow_tasks_v1";
  const THEME_KEY = "sprintflow_theme_v1";
  const COUNTER_KEY = "sprintflow_id_counter_v1";

  ns.storage = {
    loadTasks() {
      try {
        const raw = localStorage.getItem(TASKS_KEY);
        if (!raw) {
          const seeded = ns.getInitialTasks();
          this.saveTasks(seeded);
          localStorage.setItem(COUNTER_KEY, "107");
          return seeded;
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : ns.getInitialTasks();
      } catch (err) {
        console.warn("Failed to read tasks from localStorage:", err);
        return ns.getInitialTasks();
      }
    },

    saveTasks(tasks) {
      try {
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
      } catch (err) {
        console.warn("Failed to save tasks to localStorage:", err);
      }
    },

    nextTaskId(existingTasks) {
      let counter = parseInt(localStorage.getItem(COUNTER_KEY) || "107", 10);
      if (Number.isNaN(counter)) counter = 107;
      existingTasks.forEach((task) => {
        const match = /^SF-(\d+)$/.exec(task.id || "");
        if (match) {
          counter = Math.max(counter, parseInt(match[1], 10));
        }
      });
      counter += 1;
      localStorage.setItem(COUNTER_KEY, String(counter));
      return "SF-" + counter;
    },

    resetDemo() {
      const seeded = ns.getInitialTasks();
      this.saveTasks(seeded);
      localStorage.setItem(COUNTER_KEY, "107");
      return seeded;
    },

    loadTheme() {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    },

    saveTheme(theme) {
      localStorage.setItem(THEME_KEY, theme);
    }
  };
})(window.SprintFlow);
