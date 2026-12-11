# AGENTS.md

Guidance for AI coding agents working in this repository. Human-oriented docs: [README](./README.md) (usage) and
[CONTRIBUTING](./CONTRIBUTING.md) (workflow).

## What this is

`scss-colors-variables` is an npm package of SCSS only. From a few SCSS maps of colors it generates CSS custom
properties (`--color-{name}`, variants, contrast colors, step scales) for the light, dark and contrast schemes. The
only JavaScript shipped is `generate.js`, a Node API that builds an override SCSS file and compiles it with `sass`;
`gulpfile.js` is only the build.

## Commands

```bash
npm ci          # install (Node >= 22)
npm run build   # index.scss -> css/index.css (compressed + autoprefixer)
npm run watch   # rebuild on change
```

- `npm test` is a placeholder that always exits 1. Do not run it as a check and do not report it as a failure.
- `npm version <patch|minor|major>` is the release: it rebuilds, tags and pushes; the tag starts the `Release`
  workflow, which publishes to npm and creates the GitHub release. Never run it, nor `npm publish`.
- Commit messages follow Conventional Commits and are checked by `commitlint` in the husky `commit-msg` hook (types:
  `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `i18n`, `perf`, `refactor`, `revert`, `style`, `test`). Do not skip it
  with `--no-verify`.

## Layout

| Path                         | Role                                                                    |
| ---------------------------- | ----------------------------------------------------------------------- |
| `index.scss`                 | Package entry (`main`). Forwards `src/`                                 |
| `variables.scss`, `functions.scss` | Root shortcuts consumers load to customize. Keep their paths stable |
| `index.import.scss`, `functions.import.scss` | Import-only files for consumers still on `@import` (see rule 4) |
| `src/variables/`             | Default palettes: one file per scheme plus `index.scss` (`$colors_scheme`) |
| `src/functions.scss`         | Variant functions, `color()`, `opposed()`, `contrast()`, `stepped()`    |
| `src/generator.scss`         | Mixins and rules that emit every custom property and helper class       |
| `css/index.css`              | **Generated** by the build, but committed and published                 |
| `generate.js`, `generate.d.ts` | Programmatic API (`generate`, `generateScss`). `sass` is an optional peer dependency |
| `*_CONFIG_DOC.md`            | Integration docs for Tailwind and Angular Material                      |

## How generation works

- Each scheme is a map `(colors, config, opposed)`; `$colors_scheme` maps scheme name → scheme map.
- `color($name, $variant, $scheme)` resolves a variant by calling the Sass function **named like the variant** via
  `meta.call(meta.get-function($variant), …)`. A variant key in `$colors_config_*` without a function of the same name
  breaks the build.
- `opposed($name, $scheme)` picks the contrast color name from the scheme's `opposed` map (`default` is the fallback).
  `opposedConfig($variant)` picks which variant is the contrast of a variant.
- `generator.scss` emits, in this order: `:root` (light), `@media (prefers-color-scheme: X) body`, `body.X`,
  the `#prefers-color-scheme` / `meta[name='prefers-color-scheme']` content rule, and the `.color-{name}` /
  `.color--{name}` helper classes.

## Rules

1. **Never edit `css/index.css` by hand.** Change the SCSS and run `npm run build`. Commit the rebuilt file in the same
   commit as the SCSS change.
2. **The output is the public API.** Names of custom properties, SCSS variables, SCSS functions and the root shortcut
   files are consumed by other projects. Do not rename or remove them unless the task explicitly asks for a breaking
   change.
3. **Keep `!default` on configurable variables** so consumers can override them before importing the library.
4. **Project files use the module system (`@use` / `@forward`); never add `@import`.** Consumers customize with
   `@use 'scss-colors-variables' with (…)`. The legacy flow (import variables, redeclare globals, import the library)
   must keep working: `index.import.scss` and `functions.import.scss` copy the importer's globals into the modules, so
   a new configurable variable must be added to both. `_`-prefixed members are private to their file.
5. **Do not bump `version`** in `package.json` or create tags; releases are done by the maintainer with `npm version`.
6. **Do not add dependencies** for small tasks. The package ships no runtime dependencies.
7. Follow `.prettierrc` (4 spaces, single quotes, 120 columns, no trailing commas) and document public functions with
   SassDoc `///` comments.
8. Keep docs in sync: when variables, functions or defaults change, update `README.md` and the `*_CONFIG_DOC.md` files.
   Documentation is written in English.

## Verifying a change

There are no tests, so the compiled CSS is the test.

```bash
npm run build && git status --short css/
```

- Build must end without Sass errors or warnings; no deprecation is silenced in `gulpfile.js`.
- **Refactor or docs-only change:** `css/index.css` must be unchanged (the build is deterministic).
- **Behavior change:** inspect the diff and confirm only the intended variables changed:

    ```bash
    git diff --word-diff-regex='[^;{}]+' css/index.css | head -100
    ```

- **Change touching `generate.js`:** `generate()` without options must equal the unprefixed build of `index.scss`,
  and invalid names, colors or amounts must throw before reaching Sass.
- **Change touching overrides:** compile scratch files outside the repo and check the output, for both flows: one that
  configures with `@use 'scss-colors-variables' with (…)`, and a legacy one that imports
  `scss-colors-variables/variables`, redeclares maps, then imports `scss-colors-variables`:

    ```bash
    npx sass --load-path=<dir containing a scss-colors-variables symlink> scratch.scss
    npx sass --silence-deprecation=import --load-path=<same dir> legacy.scss
    ```

## Known quirks

Existing behavior, documented so it is not "fixed" by accident. Changing any of these alters the published output.

- Variant amounts always come from `$colors_config` (= `$colors_config_light`), for every scheme. The `config` maps of
  the dark and contrast schemes are currently not read.
- `$colors_base`, `$colors_opposed` and `$colors_config` have no `!default`: they always follow the light scheme and
  cannot be configured with `with`.
- `@media (prefers-color-scheme: contrast)` is emitted but is not a valid media value, so the contrast scheme only
  applies through `body.contrast`.
- Helper classes are generated only for the names in `$colors_base` (the light palette), so `gray` and `purple` from
  the contrast scheme have no `.color-*` class.
- Inside `.color-{name}`, `--color-light` and `--color-dark` are redefined as variants of that color and shadow the
  `light` / `dark` palette colors.
- The default parameters of `opacity()`, `trans()` and `lucid()` in `functions.scss` differ from the amounts in the
  config maps; the config maps are what the generator uses.
