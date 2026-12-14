# SprintFlow — Agile Sprint & Task Analytics Board

An intermediate, zero-dependency frontend web application built with **HTML5**, **CSS3**, and **ES6+ JavaScript** for managing Agile sprint workflows and visualizing real-time team velocity.

## Live Demo
Deployed via GitHub Pages: `https://hs1229-has.github.io/sprintflow-task-tracker/`

## Key Features
- **4-Stage Kanban Workflow (`To Do`, `In Progress`, `In Review`, `Done`)**: Supports HTML5 Drag-and-Drop between columns as well as an accessible stage dropdown selector on every card for keyboard and mobile users.
- **Full CRUD with Form Validation**: Create, edit, and delete sprint tasks via an accessible modal dialog with inline validation, Fibonacci story points (`1–13`), domain tags, priority levels, and due dates.
- **Live Canvas 2D Analytics (No External Chart Libraries)**:
  - High-DPI (`devicePixelRatio`) **Donut Chart** showing task distribution across workflow stages.
  - **Grouped Bar Chart** comparing completed vs. planned story points across engineering domains (`Frontend`, `Backend`, `Database`, `Testing`, `DevOps`).
  - Real-time KPI summary cards with sprint completion percentage and overdue tracking.
- **Multi-Criteria Search, Filtering & Sorting**: Debounced search by task ID/title/description/assignee, priority and domain filters, plus dynamic sorting by priority, due date, or story points.
- **Persistence, Undo & Data Portability**:
  - Automatic `localStorage` persistence with pre-seeded demo sprint data.
  - Toast notifications with **Undo Delete** recovery.
  - **Export JSON Backup**, **Export RFC-4180 CSV Report**, and **Import JSON** with schema normalization.
- **Dark / Light Theme**: CSS Custom Properties (`[data-theme="dark"]`) synchronized with Canvas chart redraws.

## Tech Stack & Architecture
- **HTML5**: Semantic landmarks (`header`, `main`, `section`, `article`, `footer`), accessible ARIA dialog & live regions, and `<canvas>` graphics.
- **CSS3**: CSS Grid & Flexbox layouts, responsive breakpoints (`1180px`, `820px`, `600px`), and theme-aware design tokens.
- **Vanilla JavaScript (ES6+)**: Modular IIFE namespace architecture split across:
  - `js/data.js` — Stage/domain metadata and demo sprint seed data.
  - `js/storage.js` — `localStorage` CRUD wrapper, auto-incrementing `SF-XXX` IDs, and theme persistence.
  - `js/charts.js` — Custom HTML5 Canvas 2D Donut & Bar chart renderer.
  - `js/app.js` — State management, XSS-safe DOM rendering (`textContent`), drag-and-drop handlers, debounced search, and CSV/JSON import-export.

## Local Setup
No build step or package installation is required:
1. Clone the repository:
   ```bash
   git clone https://github.com/HS1229-has/sprintflow-task-tracker.git
   ```
2. Open `index.html` directly in any modern browser.
