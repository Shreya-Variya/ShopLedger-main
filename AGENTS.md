# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express application using CommonJS modules. `server.js` wires the app and routes; `routes/` contains HTTP handlers; `lib/` holds business logic for orders, inventory, pricing, tax, invoices, reports, and storage. The browser interface is in `public/` (`index.html`, `css/`, and `js/`). `data/db.json` is the local JSON database, and `docs/architecture.svg` shows the architecture. There is no separate test directory today.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs the server at `http://localhost:3000` (or the port set by `PORT`).
- `npm test` is currently a placeholder that exits with an error; no automated test suite is configured. Do not treat it as a passing check.

For local API or UI changes, start the server and exercise the relevant page or endpoint with sample data. Be aware that write operations update `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing two-space indentation and semicolon-terminated JavaScript style. This codebase uses `var`, CommonJS `require`/`module.exports`, and callback functions; match nearby code unless a change intentionally modernizes a whole area. Use descriptive lower camel case for functions and variables, and lower case file names (for example, `lib/pricing.js`). Keep route handlers thin and put reusable business rules in `lib/`.

## Testing Guidelines

No test framework, test naming pattern, or coverage threshold is configured. For a change, manually verify the affected flow and report the exact steps. When adding automated tests, add the framework and runnable scripts to `package.json`, keep tests in a clearly named `test/` directory, and cover both normal and invalid input paths.

## Commit & Pull Request Guidelines

The available Git history contains only initial-import commits, so it does not establish a commit convention. Use concise imperative subjects, such as `Validate order quantities`. Pull requests should explain the user-visible change, list verification steps and results, link a related issue when one exists, and include screenshots for UI changes. Call out any data-file changes explicitly.

## Security & Configuration Tips

`config.js` currently contains application defaults, shop details, and an admin key. Never add real credentials or private customer data to commits. Keep local database edits and exports controlled, and avoid committing generated backups or temporary database files.
