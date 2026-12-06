# Notes for AI agents

- This is a web component library. A component is `content/<section>/<id>.md` (docs + YAML frontmatter) plus `<id>.html` (required for `type: component|pattern`), optional `<id>.css` and `<id>.js`. Do not edit `dist/`; it is generated. The build engine is the `knowledge-wiki` package in `node_modules/` (from the GreenCrate/knowledge repo): never edit it here; site behaviour goes in `knowledge.config.mjs` and `scripts/components.mjs`.
- Scaffold with `npm run new -- <section> <id> "Title"`. Required frontmatter: `title`, `type`, `summary`. Ids are lowercase kebab-case and unique across all sections and components.
- Follow the code conventions in README.md: `ui-` BEM class names, only `--ui-*` tokens from `content/_tokens.css` for colours/spacing/radius, framework-free JS hooked on `data-ui-*`, accessible native markup.
- Docs use `## Usage`, `## Variants` (with ```` ```html preview "Title" ```` live examples) and `## Accessibility`. List components whose CSS/JS are needed in `requires: [...]`.
- When adapting something found online, record `source`, `credit` and `license`, and only reuse code whose license allows it.
- Keep frontmatter to the supported subset described in README.md (no multi-line strings, no nested lists).
- Run `npm run build && npm test` after changes. The build fails on unknown link targets, missing fields or a component without markup.
