# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite, http://localhost:5173)
npm run build     # Type-check then bundle for production
npm run lint      # ESLint
npm run preview   # Preview production build locally
```

No test runner is configured yet.

## Architecture

React 18 + TypeScript single-page app, bundled with Vite 5.

- `src/main.tsx` — entry point, mounts `<App />` into `#root`
- `src/App.tsx` — root component, start building the word game here
- `src/assets/` — static assets (images, etc.)
- `src/index.css` / `src/App.css` — global and component styles

TypeScript is configured with strict mode via `tsconfig.app.json`. ESLint uses the flat config format (`eslint.config.js`) with `typescript-eslint` and React Hooks rules.
