window.SprintFlow = window.SprintFlow || {};

(function (ns) {
  "use strict";

  function offsetDate(daysFromToday) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    return d.toISOString().slice(0, 10);
  }

  ns.STAGES = [
    { id: "todo", label: "To Do", color: "#64748b" },
    { id: "inprogress", label: "In Progress", color: "#2563eb" },
    { id: "review", label: "In Review", color: "#f59e0b" },
    { id: "done", label: "Done", color: "#10b981" }
  ];

  ns.DOMAINS = ["Frontend", "Backend", "Database", "Testing", "DevOps"];

  ns.PRIORITY_WEIGHT = {
    high: 3,
    medium: 2,
    low: 1
  };

  ns.getInitialTasks = function () {
    return [
      {
        id: "SF-101",
        title: "Design JWT authentication & role guard flow",
        description: "Configure access/refresh token expiry and role-based route protection across user endpoints.",
        status: "done",
        priority: "high",
        category: "Backend",
        points: 5,
        dueDate: offsetDate(-1),
        assignee: "Harsh Sahu",
        createdAt: Date.now() - 86400000 * 5
      },
      {
        id: "SF-102",
        title: "Normalize booking & payment SQL schema",
        description: "Add composite indexes on user_id and booking_date to speed up sprint reporting queries.",
        status: "done",
        priority: "medium",
        category: "Database",
        points: 3,
        dueDate: offsetDate(0),
        assignee: "Harsh Sahu",
        createdAt: Date.now() - 86400000 * 4
      },
      {
        id: "SF-103",
        title: "Build responsive Kanban drag-and-drop board",
        description: "Support HTML5 drag events, accessible stage dropdown fallback, and smooth mobile breakpoints.",
        status: "inprogress",
        priority: "high",
        category: "Frontend",
        points: 8,
        dueDate: offsetDate(2),
        assignee: "Harsh Sahu",
        createdAt: Date.now() - 86400000 * 3
      },
      {
        id: "SF-104",
        title: "Write edge-case unit tests for validation rules",
        description: "Cover empty payloads, invalid dates, duplicate IDs, and boundary story point inputs.",
        status: "review",
        priority: "medium",
        category: "Testing",
        points: 3,
        dueDate: offsetDate(1),
        assignee: "Ananya Verma",
        createdAt: Date.now() - 86400000 * 2
      },
      {
        id: "SF-105",
        title: "Set up GitHub Pages CI deployment workflow",
        description: "Automate static bundle verification and deploy main branch updates cleanly to GitHub Pages.",
        status: "todo",
        priority: "low",
        category: "DevOps",
        points: 2,
        dueDate: offsetDate(4),
        assignee: "Harsh Sahu",
        createdAt: Date.now() - 86400000 * 1
      },
      {
        id: "SF-106",
        title: "Implement interactive Canvas sprint velocity charts",
        description: "Render high-DPI stage distribution donut and domain story-point bar charts without external libs.",
        status: "inprogress",
        priority: "medium",
        category: "Frontend",
        points: 5,
        dueDate: offsetDate(3),
        assignee: "Rohan Mehta",
        createdAt: Date.now() - 3600000 * 12
      },
      {
        id: "SF-107",
        title: "Add CSV & JSON sprint snapshot exporter",
        description: "Generate downloadable RFC-4180 compliant CSV reports and JSON state backups with validation.",
        status: "todo",
        priority: "high",
        category: "Backend",
        points: 3,
        dueDate: offsetDate(2),
        assignee: "Harsh Sahu",
        createdAt: Date.now() - 3600000 * 5
      }
    ];
  };
})(window.SprintFlow);
