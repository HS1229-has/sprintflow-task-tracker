# SprintFlow — Agile Sprint & Task Analytics Board

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Grid%20%26%20Flexbox-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B%20Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-222222?style=flat-square&logo=github)

An intermediate, zero-dependency frontend web application for managing Agile sprint workflows and visualizing real-time task velocity — built using pure **HTML5**, **CSS3**, and **ES6+ JavaScript**.

🔗 **Live Demo:** [https://hs1229-has.github.io/sprintflow-task-tracker/](https://hs1229-has.github.io/sprintflow-task-tracker/)

---

## Key Features

- **4-Stage Agile Kanban Board (`To Do`, `In Progress`, `In Review`, `Done`):**
  - Supports **HTML5 Drag-and-Drop** across stages plus an accessible stage-selector dropdown on every card for keyboard and mobile users.
- **Full CRUD with Inline Form Validation:**
  - Create, edit, and delete tasks through an accessible modal dialog (`Escape` & backdrop close, title/date validation, Fibonacci story points `1–13`, priority levels, and engineering domain tags).
- **Live HTML5 Canvas 2D Analytics (No External Chart Libraries):**
  - High-DPI (`devicePixelRatio`) **Donut Chart** showing workflow stage distribution.
  - **Bar Chart** comparing completed vs. planned story points across `Frontend`, `Backend`, `Database`, `Testing`, and `DevOps`.
  - Real-time KPI summary cards tracking total tasks, completion %, story points delivered, and overdue/high-priority counts.
- **Debounced Search, Filtering & Sorting:**
  - Instant search across task ID, title, description, and assignee; filter by priority or domain; sort by newest, priority, due date, or story points.
- **Client-Side Persistence & Data Portability:**
  - Auto-saved to `localStorage` with pre-seeded demo sprint data and a **Reset Demo Sprint** option.
  - **Undo Delete** recovery via toast notifications.
  - **Export JSON Backup**, **Export CSV Report**, and **Import JSON** with schema normalization.
- **Dark / Light Theme:**
  - CSS Custom Properties (`[data-theme="dark"]`) synchronized with live Canvas chart redraws.

---

## Project Architecture

```text
sprintflow-task-tracker/
├── index.html        # Semantic layout, Kanban board, analytics & modal markup
├── css/
│   └── styles.css    # Responsive Grid/Flexbox styling & Light/Dark theme tokens
├── js/
│   ├── data.js       # Stage/domain constants & demo sprint seed data
│   ├── storage.js    # localStorage persistence, auto-increment IDs & theme state
│   ├── charts.js     # Custom HTML5 Canvas 2D Donut & Bar chart renderer
│   └── app.js        # State management, XSS-safe DOM rendering, DnD & CSV/JSON I/O
└── README.md
```

---

## Local Setup

No build tools or dependencies required:

```bash
git clone https://github.com/HS1229-has/sprintflow-task-tracker.git
cd sprintflow-task-tracker
```

Open `index.html` directly in any modern web browser.

---

## Author

**Harsh Sahu** — [GitHub (@HS1229-has)](https://github.com/HS1229-has)
