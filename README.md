# Leadloom: a skeuomorphic sales CRM

A **free, open-source, fully working** sales CRM dashboard in a warm skeuomorphic style: a leather sidebar, cream paper cards, a gold dial, a cork-board pipeline, a yellow legal-pad task list and manila company folders.

Built with **React 18 + Vite + Tailwind CSS + Framer Motion**. Everything is functional, and your data is saved in the browser through `localStorage`.

![Dashboard](docs/dashboard.jpg)

## Features

| Page | What works |
|---|---|
| **Dashboard** | A time-based greeting, live sticky notes, KPI cards, an animated revenue chart, a quota gauge. Tap a closing deal to edit it |
| **Pipeline** | A cork board with 5 stages. **Drag & drop** with the mouse, or **long-press and drag** on a phone. Tap a card to edit, move, mark won or delete it. Owner filter and weighted forecast |
| **Tasks** | A legal pad: type a task, then press **Add** or Enter. It understands "tomorrow", "next week" and weekday names. Tap a task to edit it, change its due date, tick it, cycle its priority or delete it |
| **Companies** | Manila folders or a ledger table, search, tier and industry filters, **Export CSV**, and a *New company* form. Tap a folder to open the company file: edit tier, revenue and health, see its deals, people and tasks, add a deal, or delete the company |
| **Contacts** | Add, search and delete people. Tap an email or phone number to copy it |
| **Calendar** | Shows task due dates and deal close dates. Tap a day to see it or add a task for that day |
| **Inbox** | Read and unread messages, a reply thread, and mark as unread |
| **Quotes** | Quotes out (deals in Proposal or Negotiation). Mark one Accepted (the deal is won) or Declined |
| **Global** | ⌘K / Ctrl+K search (opens companies and deals directly), a profile menu, a quick-add deal button, toasts, a responsive mobile sidebar. Data saves in `localStorage`, and Settings can reset it |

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
