# Kernel: a skeuomorphic sales CRM

A **free, open-source, fully working** sales CRM dashboard in a warm skeuomorphic style: a leather sidebar, cream paper cards, a gold dial, a cork-board pipeline, a yellow legal-pad task list and manila company folders.

Built with **React 18 + Vite + Tailwind CSS + Framer Motion**. Everything is functional, and your data is saved in the browser through `localStorage`.

![Dashboard](docs/dashboard.jpg)

## Features

| Page | What works |
|---|---|
| **Dashboard** | Time-based greeting, live sticky notes, KPI cards, an animated revenue vs target chart, a quota gauge, deals closing soon, and pipeline by stage |
| **Pipeline** | A cork board with 5 stages. **Drag & drop deals** between stages (mouse and touch), owner filter, a weighted forecast, and add or delete deals |
| **Tasks** | A legal pad: type a task and press **Enter**. It understands "tomorrow", "next week" and weekday names. It groups tasks into Overdue, Today, Tomorrow, This week and Done, has a priority toggle and a progress ring |
| **Companies** | Manila folder cards or a ledger table, search, tier and industry filters, an **Export CSV** button, and a *New company* form |
| **More** | Inbox (read/unread), Contacts, a Calendar (shows task due dates and deal close dates), Quotes, Reports and Settings (reset demo data) |
| **Global** | ⌘K / Ctrl+K search across companies, deals and contacts, a gold quick-add button, nav badges and a responsive mobile sidebar |

![Pipeline](docs/pipeline.jpg)
![Tasks](docs/tasks.jpg)
![Companies](docs/companies.jpg)

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build → dist/
npm run build:single # one self-contained index.html → dist-single/
```

## Structure

```
src/
  data.js            seed data (deals, tasks, companies…)
  store.jsx          React context + localStorage persistence
  index.css          design tokens: leather, paper, cork, legal pad, gold…
  components/        Sidebar, Topbar, shared UI (Paper, StatCard, Modal…)
  pages/             Dashboard, Pipeline, Tasks, Companies, Other pages
```

## Credits

Designed and built by **Kumar Shantanu (Shaan)**: [@codex_feel](https://instagram.com/codex_feel) · [LinkedIn](https://www.linkedin.com/in/krshantanu23/)

MIT licensed. Use it in your own and your clients' projects.
