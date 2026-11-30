# Contributing

Thanks for helping with the guide! This file covers everything technical: how to run the site locally, how a chapter is built and what to check before a pull request.

## Run locally

Requirements: Node.js from `.nvmrc` (current LTS).

```bash
npm install   # also copies docsify, plugins and Mermaid to vendor/
npm start     # docsify serve on http://localhost:3000
```

The site is plain [docsify](https://docsify.js.org/): `index.html` loads Markdown files from `chapters/` in the browser, there is no build step. Any static file server pointed at the repository root works too.

## Project structure

| Path                    | What it holds                                                           |
| ----------------------- | ----------------------------------------------------------------------- |
| `README.md`             | Home page of the guide and of the repository                            |
| `_sidebar.md`           | Table of contents shown on every page                                   |
| `chapters/patterns/`    | One Markdown file per pattern, grouped like the sidebar                 |
| `chapters/@template.md` | Starting point for a new chapter                                        |
| `demo/<slug>/`          | Runnable demo: `index.html` plus `scripts/problem.js` and `solution.js` |
| `vendor/`               | Committed copies of docsify, its plugins and Mermaid (no CDN)           |
| `scripts/`              | `vendor-assets.mjs` (refreshes `vendor/`) and the patched search plugin |
| `styles/custom.css`     | Theme fixes, including dark mode                                        |
| `docs/`                 | README screenshots and the repository banner                            |
| `public/og-image.png`   | Open Graph image used by `index.html`                                   |

## Adding or changing a chapter

1. Copy `chapters/@template.md` to the right group in `chapters/patterns/`. File name and demo folder share the same kebab-case slug.
2. Write the chapter in Polish, keep code, comments and diagram labels in English.
3. Keep the section order: Preview, Description (with Use Cases, Pros, Cons), Diagram, Example (Problem, then Solution), Resources.
4. Create `demo/<slug>/` by copying an existing demo. `index.html` loads `problem.js`; to see the solution, swap which `<script>` is commented out.
5. The code in the chapter and in the demo must be the same. When you fix one, fix the other.
6. Run both scripts with `node demo/<slug>/scripts/problem.js` and `solution.js` and check the output.
7. Add the chapter to `_sidebar.md` (alphabetically within its group) and to the table in `README.md`.

If you rename a chapter file, add the old route to `alias` in `index.html`, so old links keep working (see the `momento` and `reveling-module` entries).

### Diagrams

Diagrams are [Mermaid](https://mermaid.js.org/) blocks rendered in the browser. Quote edge labels that contain parentheses or quotes (`-->|"publish('topic')"|`), otherwise the diagram does not parse. Check the page in both light and dark mode.

## Formatting

Every file is formatted with Prettier, and CI runs the same check on each push and pull request.

```bash
npm run format        # write
npm run format:check  # verify, same as CI
```

## PDF

```bash
npm run build:pdf     # writes tmp/guide.pdf from the chapters listed in _sidebar.md
```

## Deployment

GitHub Pages serves the `main` branch from the repository root at <https://piecioshka.github.io/patterns-guide/>. A push to `main` is a release.

## Screenshots and banner

README screenshots live in `docs/screenshots/<view>-light.png` and `<view>-dark.png` (1440x900 viewport, 2x scale). The repository banner is `docs/banner.png` (2560x1280) and has to be uploaded by hand in the GitHub repository settings (Social preview). The page preview image is `public/og-image.png` (1200x630).
