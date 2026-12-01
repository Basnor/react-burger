# Repository Guidelines

## Project Structure & Module Organization

Stellar Burgers is a React and TypeScript app built with Create React App. `src/index.tsx` is the entry point. Route screens live in `src/pages/`, reusable UI in `src/components/`, and Redux Toolkit slices and feature-specific UI in `src/features/`. The store and WebSocket middleware live in `src/services/`. Use `src/hooks/` for shared hooks and `src/utils/` for API helpers and shared types. Imported assets live in `src/images/`, and static assets live in `public/`.

## Build, Test, and Development Commands

- `npm ci` installs dependencies from the lockfile.
- `npm start` serves the app at `http://localhost:3000`.
- `npm run build` writes the production bundle to `build/`.
- `npm test` runs Jest in watch mode locally. Use `npm test -- --watchAll=false` for a single run.
- `npm run cypress:open` opens Cypress interactively. Use `npx cypress run --e2e` for headless runs. Keep the development server running for either command.

## Coding Style & Naming Conventions

Follow nearby code and use two-space indentation, double quotes, and strict TypeScript. Use PascalCase for React component names and kebab-case for component and feature files, such as `burger-ingredients.tsx`. Keep component styles in adjacent `*.module.css` files and use the typed Redux hooks from `src/hooks/`. Follow the React and TypeScript ESLint configuration in `.eslintrc.js` and `package.json`.

## Testing Guidelines

Place Jest tests beside their slices as `*-slice.test.ts` and Cypress specs in `cypress/e2e/*.cy.ts`. Cover changed reducer behavior with unit tests and browser flows with Cypress. Use `cy.intercept()` with fixtures from `cypress/fixtures/` for predictable API responses and prefer stable `data-cy` selectors for interaction targets. The repository configures no numeric coverage threshold.

## Commit & Pull Request Guidelines

Use short, action-oriented commit subjects such as “Make Cypress constructor checks deterministic.” In pull requests, summarize the change, list the checks you ran, link the relevant issue when available, and include screenshots for visible UI changes.
