# CLAUDE.md

The project instructions for AI agents live in [AGENTS.md](./AGENTS.md), imported below so there is a single source of
truth. Edit that file, not this one, when the project guidance changes.

@AGENTS.md

## Quick reference

- Build and check: `npm run build && git status --short css/`
- `css/index.css` is generated: never edit it by hand, always commit it rebuilt with the SCSS change.
- There are no tests (`npm test` always fails by design); the compiled CSS diff is the verification.
- Never run `npm version` or `npm publish` and never bump the package version by hand.
- Commit messages must pass `commitlint` (Conventional Commits).
