window.SprintFlow = window.SprintFlow || {};

(function (ns) {
  "use strict";

  const state = {
    tasks: [],
    search: "",
    priority: "all",
    category: "all",
    sort: "created-desc",
    draggedId: null,
    lastDeleted: null
  };

  // DOM References
  const el = {
    analyticsSection: document.getElementById("analyticsSection"),
    toggleAnalyticsBtn: document.getElementById("toggleAnalyticsBtn"),
    dataMenuBtn: document.getElementById("dataMenuBtn"),
    dataMenu: document.getElementById("dataMenu"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    importJsonInput: document.getElementById("importJsonInput"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    addTaskBtn: document.getElementById("addTaskBtn"),
    searchInput: document.getElementById("searchInput"),
    priorityFilter: document.getElementById("priorityFilter"),
    categoryFilter: document.getElementById("categoryFilter"),
    sortSelect: document.getElementById("sortSelect"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    kpiTotalTasks: document.getElementById("kpiTotalTasks"),
    kpiActiveCount: document.getElementById("kpiActiveCount"),
    kpiCompletionRate: document.getElementById("kpiCompletionRate"),
    kpiProgressBar: document.getElementById("kpiProgressBar"),
    kpiStoryPoints: document.getElementById("kpiStoryPoints"),
    kpiAttention: document.getElementById("kpiAttention"),
    kpiOverdueText: document.getElementById("kpiOverdueText"),
    statusDonutChart: document.getElementById("statusDonutChart"),
    donutLegend: document.getElementById("donutLegend"),
    domainBarChart: document.getElementById("domainBarChart"),
    taskModal: document.getElementById("taskModal"),
    modalTitle: document.getElementById("modalTitle"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    cancelModalBtn: document.getElementById("cancelModalBtn"),
    taskForm: document.getElementById("taskForm"),
    taskIdInput: document.getElementById("taskIdInput"),
    taskTitleInput: document.getElementById("taskTitleInput"),
    taskDescInput: document.getElementById("taskDescInput"),
    taskStatusInput: document.getElementById("taskStatusInput"),
    taskPriorityInput: document.getElementById("taskPriorityInput"),
    taskCategoryInput: document.getElementById("taskCategoryInput"),
    taskPointsInput: document.getElementById("taskPointsInput"),
    taskDueDateInput: document.getElementById("taskDueDateInput"),
    taskAssigneeInput: document.getElementById("taskAssigneeInput"),
    titleError: document.getElementById("titleError"),
    dateError: document.getElementById("dateError"),
    toastContainer: document.getElementById("toastContainer")
  };

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function isOverdue(task) {
    return task.status !== "done" && task.dueDate && task.dueDate < todayStr();
  }

  function formatDate(dateStr) {
    if (!dateStr) return "No date";
    const parsed = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  }

  function debounce(fn, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function showToast(message, options = {}) {
    const toast = document.createElement("div");
    toast.className = "toast";

    const msg = document.createElement("span");
    msg.textContent = message;
    toast.appendChild(msg);

    if (options.onUndo) {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "toast-undo";
      undoBtn.textContent = "Undo";
      undoBtn.addEventListener("click", () => {
        options.onUndo();
        toast.remove();
      });
      toast.appendChild(undoBtn);
    }

    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, options.duration || 3600);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    ns.storage.saveTheme(theme);
    renderAnalytics();
  }

  function getFilteredAndSortedTasks() {
    const query = state.search.trim().toLowerCase();

    const filtered = state.tasks.filter((task) => {
      if (state.priority !== "all" && task.priority !== state.priority) return false;
      if (state.category !== "all" && task.category !== state.category) return false;
      if (query) {
        const haystack = [task.id, task.title, task.description, task.assignee, task.category]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      switch (state.sort) {
        case "priority-desc":
          return (ns.PRIORITY_WEIGHT[b.priority] || 0) - (ns.PRIORITY_WEIGHT[a.priority] || 0);
        case "due-asc":
          return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
        case "points-desc":
          return Number(b.points || 0) - Number(a.points || 0);
        case "created-desc":
        default:
          return Number(b.createdAt || 0) - Number(a.createdAt || 0);
      }
    });
  }

  function renderAnalytics() {
    const all = state.tasks;
    const total = all.length;
    const doneTasks = all.filter((t) => t.status === "done");
    const activeCount = total - doneTasks.length;
    const completionPct = total === 0 ? 0 : Math.round((doneTasks.length / total) * 100);

    const totalPoints = all.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const donePoints = doneTasks.reduce((sum, t) => sum + Number(t.points || 0), 0);
    const highActive = all.filter((t) => t.status !== "done" && t.priority === "high").length;
    const overdueCount = all.filter(isOverdue).length;

    el.kpiTotalTasks.textContent = String(total);
    el.kpiActiveCount.textContent = activeCount + " active in sprint";
    el.kpiCompletionRate.textContent = completionPct + "%";
    el.kpiProgressBar.style.width = completionPct + "%";
    el.kpiStoryPoints.textContent = donePoints + " / " + totalPoints;
    el.kpiAttention.textContent = String(highActive);
    el.kpiOverdueText.textContent = overdueCount + (overdueCount === 1 ? " overdue task" : " overdue tasks");

    if (!el.analyticsSection.classList.contains("collapsed")) {
      ns.charts.renderDonut(el.statusDonutChart, el.donutLegend, all);
      ns.charts.renderBarChart(el.domainBarChart, all);
    }
  }

  function createTaskCard(task) {
    const card = document.createElement("article");
    card.className = "task-card";
    card.draggable = true;
    card.dataset.taskId = task.id;

    // Top row: ID & badges
    const top = document.createElement("div");
    top.className = "task-top";

    const idSpan = document.createElement("span");
    idSpan.className = "task-id";
    idSpan.textContent = task.id;

    const badges = document.createElement("div");
    badges.className = "task-badges";

    const domainBadge = document.createElement("span");
    domainBadge.className = "badge badge-domain";
    domainBadge.textContent = task.category;

    const priorityBadge = document.createElement("span");
    priorityBadge.className = "badge badge-" + task.priority;
    priorityBadge.textContent = task.priority;

    badges.append(domainBadge, priorityBadge);
    top.append(idSpan, badges);

    // Title & Description
    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;

    const desc = document.createElement("p");
    desc.className = "task-desc";
    desc.textContent = task.description || "No additional notes provided.";

    // Meta row: Due date, assignee, story points
    const meta = document.createElement("div");
    meta.className = "task-meta";

    const metaLeft = document.createElement("div");
    metaLeft.className = "task-meta-left";

    const dueSpan = document.createElement("span");
    const overdue = isOverdue(task);
    if (overdue) dueSpan.className = "due-overdue";
    dueSpan.textContent = (overdue ? "Overdue: " : "Due ") + formatDate(task.dueDate);

    const assigneeSpan = document.createElement("span");
    assigneeSpan.textContent = task.assignee || "Unassigned";

    metaLeft.append(dueSpan, assigneeSpan);

    const ptsPill = document.createElement("span");
    ptsPill.className = "points-pill";
    ptsPill.textContent = task.points + " pt" + (Number(task.points) === 1 ? "" : "s");

    meta.append(metaLeft, ptsPill);

    // Actions row: Stage selector (keyboard/mobile friendly) + Edit/Delete
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const moveSelect = document.createElement("select");
    moveSelect.className = "move-select";
    moveSelect.setAttribute("aria-label", "Change stage for " + task.title);
    ns.STAGES.forEach((stage) => {
      const opt = document.createElement("option");
      opt.value = stage.id;
      opt.textContent = stage.label;
      if (stage.id === task.status) opt.selected = true;
      moveSelect.appendChild(opt);
    });
    moveSelect.addEventListener("change", (e) => {
      moveTask(task.id, e.target.value);
    });

    const btnGroup = document.createElement("div");
    btnGroup.className = "card-btn-group";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "card-icon-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditModal(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "card-icon-btn delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    btnGroup.append(editBtn, deleteBtn);
    actions.append(moveSelect, btnGroup);

    // Drag events
    card.addEventListener("dragstart", (e) => {
      state.draggedId = task.id;
      card.classList.add("dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", task.id);
      }
    });

    card.addEventListener("dragend", () => {
      state.draggedId = null;
      card.classList.remove("dragging");
      document.querySelectorAll(".task-list.drag-over").forEach((z) => z.classList.remove("drag-over"));
    });

    card.append(top, title, desc, meta, actions);
    return card;
  }

  function renderBoard() {
    const visibleTasks = getFilteredAndSortedTasks();

    ns.STAGES.forEach((stage) => {
      const list = document.querySelector(`.task-list[data-dropzone="${stage.id}"]`);
      const countBadge = document.querySelector(`[data-count-for="${stage.id}"]`);
      if (!list || !countBadge) return;

      const stageTasks = visibleTasks.filter((t) => t.status === stage.id);
      countBadge.textContent = String(stageTasks.length);
      list.textContent = "";

      if (stageTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-column";
        empty.textContent = "No tasks in " + stage.label;
        list.appendChild(empty);
      } else {
        const frag = document.createDocumentFragment();
        stageTasks.forEach((task) => frag.appendChild(createTaskCard(task)));
        list.appendChild(frag);
      }
    });
  }

  function persistAndRender() {
    ns.storage.saveTasks(state.tasks);
    renderBoard();
    renderAnalytics();
  }

  function moveTask(taskId, targetStatus) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;
    task.status = targetStatus;
    persistAndRender();
    const stageObj = ns.STAGES.find((s) => s.id === targetStatus);
    showToast(`Moved ${task.id} to ${stageObj ? stageObj.label : targetStatus}`);
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;
    const removed = state.tasks[idx];
    state.lastDeleted = { task: removed, index: idx };
    state.tasks.splice(idx, 1);
    persistAndRender();

    showToast(`Deleted ${removed.id}`, {
      duration: 5000,
      onUndo: () => {
        if (!state.lastDeleted) return;
        const { task, index } = state.lastDeleted;
        state.tasks.splice(Math.min(index, state.tasks.length), 0, task);
        state.lastDeleted = null;
        persistAndRender();
        showToast(`Restored ${task.id}`);
      }
    });
  }

  function clearValidationErrors() {
    el.titleError.textContent = "";
    el.dateError.textContent = "";
  }

  function openCreateModal(defaultStatus = "todo") {
    clearValidationErrors();
    el.modalTitle.textContent = "Create Sprint Task";
    el.taskIdInput.value = "";
    el.taskForm.reset();
    el.taskStatusInput.value = defaultStatus;
    el.taskPriorityInput.value = "medium";
    el.taskPointsInput.value = "3";
    el.taskDueDateInput.value = todayStr();
    el.taskAssigneeInput.value = "Harsh Sahu";
    el.taskModal.hidden = false;
    el.taskTitleInput.focus();
  }

  function openEditModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    clearValidationErrors();
    el.modalTitle.textContent = "Edit " + task.id;
    el.taskIdInput.value = task.id;
    el.taskTitleInput.value = task.title;
    el.taskDescInput.value = task.description || "";
    el.taskStatusInput.value = task.status;
    el.taskPriorityInput.value = task.priority;
    el.taskCategoryInput.value = task.category;
    el.taskPointsInput.value = String(task.points);
    el.taskDueDateInput.value = task.dueDate || todayStr();
    el.taskAssigneeInput.value = task.assignee || "";
    el.taskModal.hidden = false;
    el.taskTitleInput.focus();
  }

  function closeModal() {
    el.taskModal.hidden = true;
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    clearValidationErrors();

    const title = el.taskTitleInput.value.trim();
    const dueDate = el.taskDueDateInput.value;
    let valid = true;

    if (title.length < 3) {
      el.titleError.textContent = "Please enter a title of at least 3 characters.";
      valid = false;
    }
    if (!dueDate) {
      el.dateError.textContent = "Please select a target due date.";
      valid = false;
    }
    if (!valid) return;

    const editingId = el.taskIdInput.value;
    const payload = {
      title,
      description: el.taskDescInput.value.trim(),
      status: el.taskStatusInput.value,
      priority: el.taskPriorityInput.value,
      category: el.taskCategoryInput.value,
      points: Number(el.taskPointsInput.value) || 3,
      dueDate,
      assignee: el.taskAssigneeInput.value.trim() || "Unassigned"
    };

    if (editingId) {
      const existing = state.tasks.find((t) => t.id === editingId);
      if (existing) {
        Object.assign(existing, payload);
        showToast(`Updated ${editingId}`);
      }
    } else {
      const newTask = {
        id: ns.storage.nextTaskId(state.tasks),
        ...payload,
        createdAt: Date.now()
      };
      state.tasks.unshift(newTask);
      showToast(`Created ${newTask.id}`);
    }

    closeModal();
    persistAndRender();
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const filename = `sprintflow-backup-${todayStr()}.json`;
    downloadFile(filename, JSON.stringify(state.tasks, null, 2), "application/json");
    showToast("Exported JSON backup");
  }

  function escapeCsv(value) {
    const str = String(value ?? "");
    if (/[",\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportCsv() {
    const headers = ["ID", "Title", "Description", "Stage", "Priority", "Domain", "StoryPoints", "DueDate", "Assignee"];
    const rows = state.tasks.map((t) =>
      [t.id, t.title, t.description, t.status, t.priority, t.category, t.points, t.dueDate, t.assignee]
        .map(escapeCsv)
        .join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    downloadFile(`sprintflow-report-${todayStr()}.csv`, csvContent, "text/csv;charset=utf-8;");
    showToast("Exported CSV report");
  }

  function handleJsonImport(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error("Root JSON must be an array");

        const validStages = new Set(ns.STAGES.map((s) => s.id));
        const normalized = parsed
          .filter((item) => item && typeof item.title === "string" && item.title.trim())
          .map((item, index) => ({
            id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : "SF-" + (200 + index),
            title: item.title.trim().slice(0, 90),
            description: typeof item.description === "string" ? item.description.slice(0, 320) : "",
            status: validStages.has(item.status) ? item.status : "todo",
            priority: ["high", "medium", "low"].includes(item.priority) ? item.priority : "medium",
            category: ns.DOMAINS.includes(item.category) ? item.category : "Frontend",
            points: Number(item.points) > 0 ? Number(item.points) : 3,
            dueDate: typeof item.dueDate === "string" ? item.dueDate : todayStr(),
            assignee: typeof item.assignee === "string" && item.assignee.trim() ? item.assignee.trim() : "Unassigned",
            createdAt: Number(item.createdAt) || Date.now()
          }));

        if (normalized.length === 0) throw new Error("No valid tasks found");
        state.tasks = normalized;
        persistAndRender();
        showToast(`Imported ${normalized.length} tasks`);
      } catch (err) {
        showToast("Invalid JSON file: " + err.message);
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function setupDropzones() {
    document.querySelectorAll(".task-list[data-dropzone]").forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("drag-over");
      });

      zone.addEventListener("dragleave", (e) => {
        if (!zone.contains(e.relatedTarget)) {
          zone.classList.remove("drag-over");
        }
      });

      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("drag-over");
        const targetStatus = zone.dataset.dropzone;
        const droppedId = state.draggedId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
        if (droppedId && targetStatus) {
          moveTask(droppedId, targetStatus);
        }
      });
    });
  }

  function bindEvents() {
    el.themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });

    el.toggleAnalyticsBtn.addEventListener("click", () => {
      const collapsed = el.analyticsSection.classList.toggle("collapsed");
      el.toggleAnalyticsBtn.setAttribute("aria-expanded", String(!collapsed));
      if (!collapsed) renderAnalytics();
    });

    el.dataMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = el.dataMenu.classList.toggle("open");
      el.dataMenuBtn.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!el.dataMenu.contains(e.target) && e.target !== el.dataMenuBtn) {
        el.dataMenu.classList.remove("open");
        el.dataMenuBtn.setAttribute("aria-expanded", "false");
      }
    });

    el.exportJsonBtn.addEventListener("click", () => {
      el.dataMenu.classList.remove("open");
      exportJson();
    });

    el.exportCsvBtn.addEventListener("click", () => {
      el.dataMenu.classList.remove("open");
      exportCsv();
    });

    el.importJsonInput.addEventListener("change", (e) => {
      el.dataMenu.classList.remove("open");
      handleJsonImport(e);
    });

    el.resetDemoBtn.addEventListener("click", () => {
      el.dataMenu.classList.remove("open");
      state.tasks = ns.storage.resetDemo();
      renderBoard();
      renderAnalytics();
      showToast("Demo sprint restored");
    });

    el.addTaskBtn.addEventListener("click", () => openCreateModal("todo"));

    document.querySelectorAll("[data-quick-status]").forEach((btn) => {
      btn.addEventListener("click", () => openCreateModal(btn.dataset.quickStatus));
    });

    el.closeModalBtn.addEventListener("click", closeModal);
    el.cancelModalBtn.addEventListener("click", closeModal);
    el.taskModal.addEventListener("click", (e) => {
      if (e.target === el.taskModal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.taskModal.hidden) closeModal();
    });

    el.taskForm.addEventListener("submit", handleFormSubmit);

    el.searchInput.addEventListener(
      "input",
      debounce((e) => {
        state.search = e.target.value;
        renderBoard();
      }, 150)
    );

    el.priorityFilter.addEventListener("change", (e) => {
      state.priority = e.target.value;
      renderBoard();
    });

    el.categoryFilter.addEventListener("change", (e) => {
      state.category = e.target.value;
      renderBoard();
    });

    el.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderBoard();
    });

    el.clearFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.priority = "all";
      state.category = "all";
      state.sort = "created-desc";
      el.searchInput.value = "";
      el.priorityFilter.value = "all";
      el.categoryFilter.value = "all";
      el.sortSelect.value = "created-desc";
      renderBoard();
    });

    window.addEventListener(
      "resize",
      debounce(() => {
        if (!el.analyticsSection.classList.contains("collapsed")) {
          ns.charts.renderBarChart(el.domainBarChart, state.tasks);
        }
      }, 150)
    );
  }

  function init() {
    state.tasks = ns.storage.loadTasks();
    const initialTheme = ns.storage.loadTheme();
    document.documentElement.setAttribute("data-theme", initialTheme);
    setupDropzones();
    bindEvents();
    renderBoard();
    renderAnalytics();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window.SprintFlow);
