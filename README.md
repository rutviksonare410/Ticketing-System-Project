<<<<<<< HEAD
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
=======
# Ticketing System Frontend

A modern ticketing system frontend built with **React** and **TypeScript**, designed to simulate how real teams manage issues, tasks, bugs, and feature requests in a structured workflow.

This project goes beyond basic CRUD by focusing on **product thinking, usability, state management, and workflow design**. It includes ticket lifecycle handling, dashboard insights, filtering, subtasks, comments, activity history, deleted ticket recovery, and keyboard shortcuts for faster interaction.

---

## Why I built this

I wanted to build more than a simple UI project.  
This ticketing system reflects how I approach frontend development:

- building interfaces around **real user workflows**
- thinking about **state, edge cases, and usability**
- designing features that feel practical, not just visually complete
- treating frontend as a product problem, not only a coding task

Instead of stopping at “create, edit, delete,” I added features that support how a real internal tool might behave in daily operations.

---

## Features

### Ticket Management
- Create new tickets
- Edit existing tickets
- Delete tickets with recovery support
- Restore deleted tickets from history
- Clear deleted history when needed
- Prevent duplicate ticket titles
- Generate unique ticket codes

### Ticket Details
- Title, description, assignee, reporter
- Priority levels
- Status tracking
- Ticket type and severity
- Due date support
- Tagging system

### Productivity & Workflow
- Keyboard shortcut to create ticket
- Keyboard shortcut to focus search
- ESC handling for modal flows
- Ctrl/Cmd + Enter shortcuts for faster submission
- Confirmation modals for destructive or discard actions

### Search, Filter, and Sort
- Search by title, description, assignee, reporter, tags, or ticket code
- Filter by:
  - priority
  - status
  - severity
  - ticket type
  - assignee
  - reporter
  - tag
  - overdue only
  - due soon only
- Sort by:
  - created date
  - updated date
  - resolved date

### Dashboard & Insights
- Open / in-progress / resolved / closed counts
- Overdue ticket count
- Resolution rate
- Active vs completed work overview
- Due soon tracking
- Priority distribution
- Severity distribution
- Urgent action panel for critical open tickets

### Collaboration-style Features
- Add comments to tickets
- Add subtasks/checklists
- Toggle subtask completion
- Delete subtasks
- Track ticket activity history for important changes

### Persistence
- Data stored in `localStorage`
- Deleted ticket history also persisted locally

---

## What makes this project different

Most frontend portfolio projects stop at rendering data and submitting forms.

This project is different because it includes:

- **workflow-driven UX**
- **state-heavy interactions**
- **derived dashboard metrics**
- **undo/recovery behavior**
- **activity logging**
- **multiple modal states**
- **input validation**
- **user productivity shortcuts**

That shows my ability to think not only as a coder, but also as someone who considers:

- how users interact with systems
- how product features connect together
- how to manage complex UI state cleanly
- how to build frontend applications with operational value

---

## Tech Stack

- **React**
- **TypeScript**
- **CSS**
- React hooks:
  - `useState`
  - `useEffect`
  - `useMemo`
  - `useRef`

---

## Key frontend concepts demonstrated

This project highlights my understanding of:

- component-based architecture
- typed state management with TypeScript
- derived state with `useMemo`
- controlled forms
- validation logic
- conditional rendering
- modal orchestration
- persistent browser storage
- event handling and keyboard accessibility
- user-centered dashboard design

---

## Project structure

This project is organized around reusable constants, types, utilities, and state-driven UI logic.

Example areas include:
- ticket type definitions and interfaces
- initial state constants
- helper utilities like ticket code generation
- main ticketing component logic
- custom styling for layout and visual states

---

## Challenges I worked through

While building this project, I had to think carefully about:

- how to keep multiple modal flows predictable
- how to track ticket activity after edits
- how to manage deleted history and restore logic
- how to compute useful dashboard summaries from live ticket state
- how to keep filtering and sorting flexible without breaking UX
- how to design a ticket details view that combines metadata, comments, activity, and subtasks

These challenges helped me improve not only in React, but in **frontend architecture and product-minded problem solving**.

---

## What I would improve next

If I continue this project, the next steps would be:

- connect it to a real backend and database
- add authentication and user roles
- support team-based collaboration
- add drag-and-drop Kanban views
- implement unit and integration tests
- improve responsiveness for mobile/tablet
- add dark mode
- move state into a more scalable architecture if the app grows

---

## What recruiters should know

This project represents how I build:

- I care about **clean UI behavior**
- I focus on **real use cases**
- I think in terms of **features, workflows, and maintainability**
- I use frontend to solve problems, not just display content

I’m interested in opportunities where I can contribute as a frontend developer who values both **implementation quality** and **product experience**.

---

## Getting Started

### Install dependencies
```bash
npm install
>>>>>>> 6872fc19941915e5186b53aad3963c77ce670b73
