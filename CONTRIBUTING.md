# Contributing

Thanks for your interest in improving Scss Colors Variables. This guide explains how to set up the project, how it is
organized and how to send your changes.

## Reporting bugs and proposing changes

Open an [issue](https://github.com/danilozano413/scss-colors-variables/issues) with:

- the version of `scss-colors-variables` and of `sass` you use,
- the SCSS that reproduces the problem (your variable overrides, if any),
- the CSS you expected and the CSS you got.

For a new feature, or a change in the generated variable names, open an issue first so it can be discussed before you
write the code.

## Setup

You need Node.js 22 or newer.

```bash
git clone https://github.com/danilozano413/scss-colors-variables.git
```

```bash
cd scss-colors-variables
```

```bash
npm ci
```

## Commands

| Command                             | Description                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run build`                     | Compiles `index.scss` into `css/index.css` (compressed, autoprefixed)                       |
| `npm run lint`                      | ESLint on the JavaScript files and the Prettier check. `npm run lint-fix` fixes what it can |
| `npm run watch`                     | Rebuilds when `index.scss` or a file in `src/` changes                                      |
| `npm version <patch\|minor\|major>` | Releases a new version (see [Releasing](#releasing-maintainers)). Maintainers only          |

There is no automated test suite: `npm test` is a placeholder that always fails. Changes are verified with the build
(see [Checking your changes](#checking-your-changes)).

## Project structure

```
index.scss                 Package entry point. Forwards src/
variables.scss             Shortcut to load only the variables (for customization)
functions.scss             Shortcut to load only the functions (and the variables)
*.import.scss              Import-only files: keep the legacy `@import` usage working
src/
  index.scss               Forwards the variables and functions, loads the generator
  generator.scss           Mixins and rules that emit the CSS custom properties
  functions.scss           Color functions: variants, contrast, steps, palette lookup
  variables/
    index.scss             $colors_scheme and the maps used as base
    variables_light.scss   Light scheme: colors, variant amounts, opposed rules
    variables_dark.scss    Dark scheme
    variables_contrast.scss  High-contrast scheme
css/index.css              Compiled output. Generated, but committed and published
generate.js                Node API: generate the CSS (or the SCSS) from colors given in JavaScript
generate.d.ts              Types of the Node API
gulpfile.js                Build: sass + autoprefixer
```

How the pieces fit:

1. `src/variables` declares the palettes as maps with `!default`, so users can configure them with `@use … with (…)`.
2. `src/functions.scss` reads those maps. `color($name, $variant, $scheme)` looks up a color and, for a variant, calls
   the function **with the same name as the variant** (`tint`, `shade`…) through `meta.call`.
3. `src/generator.scss` loops over the maps and emits the variables in `:root`, in the `prefers-color-scheme` media
   queries, in the `body.{scheme}` classes and in the `.color-{name}` helper classes.

## Making changes

### Change or add a default color

Edit the `$colors_*` map of each scheme in `src/variables/`. A color declared in `$colors_light` should also exist in
`$colors_dark` and `$colors_contrast`, or it will keep its light value in those schemes.

### Add a color variant

A variant needs three things:

1. a function in `src/functions.scss` named as the variant, with the signature `($color, $amount)`;
2. a key with the default amount in the `$colors_config_*` map of every scheme;
3. a branch in `opposedConfig()` to choose the variant used as its contrast.

### Add a color scheme

Create `src/variables/variables_{name}.scss` with the `$colors_{name}`, `$colors_config_{name}`,
`$colors_opposed_{name}` and `${name}` maps, `@forward` and `@use` it in `src/variables/index.scss`, add it to `$colors_scheme` and add its four
variables to `index.import.scss` and `functions.import.scss`.

### Public API

The names of the CSS custom properties, the SCSS variables and the SCSS functions are the public API of the package.
Renaming or removing any of them is a breaking change and needs a major version.

## Code style

- Formatting follows [`.prettierrc`](./.prettierrc): 4 spaces, single quotes, 120 columns, no trailing commas.
  You can apply it with `npx prettier --write "src/**/*.scss"`.
- Declare user-configurable variables with `!default`.
- Use the Sass built-in modules (`sass:color`, `sass:map`, `sass:math`, `sass:meta`) instead of the deprecated global
  functions.
- Document public functions with [SassDoc](http://sassdoc.com/) comments (`///`).
- The project files are loaded with `@use` / `@forward`; do not add `@import` rules. `index.import.scss` and
  `functions.import.scss` are only read when a consumer still uses `@import`: they copy the consumer's global variables
  into the modules, so every new configurable variable must be added to both.

## Checking your changes

1. Run the build. It must finish without Sass errors or new warnings:

    ```bash
    npm run build
    ```

2. Review the difference in `css/index.css`. It is minified, so it helps to break it into lines:

    ```bash
    git diff --word-diff-regex='[^;{}]+' css/index.css
    ```

    Check that only the variables you meant to change are different. A refactor must leave `css/index.css` untouched.

3. If your change affects customization, compile a file that overrides the variables as described in the
   [README](./README.md#set-your-colors) and check its output.

4. Update the documentation ([README](./README.md), [Tailwind](./TAILWIND_CONFIG_DOC.md) and
   [Material](./MATERIAL_CONFIG_DOC.md) docs) if variables, functions or defaults change.

## Pull requests

- Create a branch from `master`.
- Keep each pull request focused on one change.
- Commit the rebuilt `css/index.css` together with the SCSS change: it is published in the package.
- Do not change the `version` in `package.json`; it is set on release.
- Write commit messages as [Conventional Commits](https://www.conventionalcommits.org/) (`feat: …`, `fix: …`). A husky
  `commit-msg` hook checks them with `commitlint` after `npm ci`.
- Describe what changes in the generated CSS and whether it is a breaking change.

## Releasing (maintainers)

From an up-to-date `master` with a clean working tree and the build committed:

```bash
npm version minor
```

Use `patch`, `minor` or `major`. `preversion` lints and rebuilds `css/index.css`, `version` regenerates `CHANGELOG.md`, npm
creates the version commit and tag (with the rebuilt CSS), and `postversion` pushes them. The pushed tag starts the `Release` workflow, which publishes to npm and creates the GitHub release. Follow
[semver](https://semver.org/): a major version for any change in the names or the meaning of the generated variables.
