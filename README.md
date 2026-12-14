# Scss Colors Variables

[![npm version](https://img.shields.io/npm/v/scss-colors-variables.svg)](https://www.npmjs.com/package/scss-colors-variables)

Generate a complete set of theme color **CSS custom properties** from a few SCSS maps.

Declare your base colors once and get, for every color and every color scheme:

- the base color and its RGB channels
- a contrast color to draw on top of it
- seven variants (`tint`, `shade`, `light`, `dark`, `opacity`, `trans`, `lucid`)
- a 21-step scale between the color and its contrast color
- light, dark and high-contrast schemes, switched by `prefers-color-scheme` or by a class on `<body>`

## Table of contents

- [Installation](#installation)
- [Usage](#usage)
- [Generated variables](#generated-variables)
- [Color schemes](#color-schemes)
- [Helper classes](#helper-classes)
- [Set your colors](#set-your-colors)
- [SCSS functions](#scss-functions)
- [Generate from JavaScript](#generate-from-javascript)
- [Libraries compatibility](#libraries-compatibility)
- [Contributing](#contributing)
- [License](#license)

## Installation

```bash
npm i scss-colors-variables --save
```

To compile the SCSS sources you need [Dart Sass](https://sass-lang.com/dart-sass) (`sass`) in your project. The
precompiled CSS has no requirements.

## Usage

Load the SCSS sources in your global style file. Use this option if you want to [set your own colors](#set-your-colors):

```scss
@use 'scss-colors-variables';
```

Or load the precompiled CSS, which ships the default palette:

```scss
@use 'scss-colors-variables/css';
```

Then use the variables anywhere:

```css
.button {
    background: var(--color-primary);
    color: var(--color-primary-contrast);
    border: 1px solid var(--color-primary-shade);
}

.button:hover {
    background: var(--color-primary-tint);
}

.overlay {
    /* the -rgb variables let you pick any alpha */
    background: rgba(var(--color-dark-rgb), 0.35);
}
```

> **Note:** the library is built on the Sass module system (`@use` / `@forward`) and no longer raises the `@import`
> deprecation warning. Loading it with `@import` [still works](#legacy-import), but Dart Sass reports that rule as
> deprecated in your own files.

## Generated variables

The default palette has nine colors: `primary`, `secondary`, `tertiary`, `success`, `warning`, `danger`, `dark`,
`medium` and `light`.

For each color `{name}` the following variables are generated:

| Variable                                | Description                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------ |
| `--color-{name}`                        | Base color                                                                     |
| `--color-{name}-rgb`                    | Base color as `r, g, b` channels, to use inside `rgba()`                       |
| `--color-{name}-contrast`               | Color to use on top of the base color (see [opposed colors](#opposed-colors))  |
| `--color-{name}-contrast-rgb`           | Contrast color as `r, g, b` channels                                           |
| `--color-{name}-step-{0…1000}`          | Scale in steps of 50, from the contrast color (`0`) to the base color (`1000`) |
| `--color-{name}-{variant}`              | Variant of the color                                                           |
| `--color-{name}-{variant}-rgb`          | Variant as `r, g, b` channels                                                  |
| `--color-{name}-{variant}-contrast`     | Color to use on top of the variant                                             |
| `--color-{name}-{variant}-contrast-rgb` | Variant contrast as `r, g, b` channels                                         |

### Variants

| Variant   | Default amount | Effect                             | Its `-contrast` is |
| --------- | -------------- | ---------------------------------- | ------------------ |
| `tint`    | `15%`          | Mixes the color with white         | base color         |
| `shade`   | `15%`          | Mixes the color with black         | base color         |
| `light`   | `30%`          | Increases the HSL lightness        | `tint`             |
| `dark`    | `30%`          | Decreases the HSL lightness        | `shade`            |
| `opacity` | `0.2`          | Removes alpha (result: 80% opaque) | base color         |
| `trans`   | `0.5`          | Removes alpha (result: 50% opaque) | `opacity`          |
| `lucid`   | `0.8`          | Removes alpha (result: 20% opaque) | `trans`            |

Example output for `primary` with the default palette:

```css
:root {
    --color-primary: #3880ff;
    --color-primary-rgb: 56, 128, 255;
    --color-primary-contrast: var(--color-light, #f4f5f8);
    --color-primary-contrast-rgb: 244, 245, 248;
    --color-primary-step-0: rgb(244, 245, 248);
    /* … */
    --color-primary-step-1000: rgb(56, 128, 255);
    --color-primary-tint: rgb(86, 147, 255);
    --color-primary-shade: rgb(48, 109, 217);
    --color-primary-light: rgb(209, 226, 255);
    --color-primary-dark: rgb(0, 57, 158);
    --color-primary-opacity: rgba(56, 128, 255, 0.8);
    --color-primary-trans: rgba(56, 128, 255, 0.5);
    --color-primary-lucid: rgba(56, 128, 255, 0.2);
    /* … plus -rgb, -contrast and -contrast-rgb for every variant */
}
```

## Color schemes

Three schemes are included: `light` (default), `dark` and `contrast`.

| Where                                      | Scheme applied                                     |
| ------------------------------------------ | -------------------------------------------------- |
| `:root`                                    | `light`, always, as the base values                |
| `@media (prefers-color-scheme: …) body`    | `light` or `dark`, following the system preference |
| `body.light`, `body.dark`, `body.contrast` | The scheme named by the class, forced              |

A class on `<body>` wins over the system preference, so you can build a theme switcher:

```html
<body class="dark">
    …
</body>
```

The `contrast` scheme is only applied with the `body.contrast` class, as browsers have no `contrast` value for
`prefers-color-scheme`. It also declares two extra colors, `gray` and `purple`.

The active system scheme is also exposed as the `content` of `#prefers-color-scheme` and
`meta[name='prefers-color-scheme']`, so it can be read from JavaScript:

```html
<meta name="prefers-color-scheme" />
```

```js
const meta = document.querySelector('meta[name="prefers-color-scheme"]');
const scheme = getComputedStyle(meta).content; // '"light"' or '"dark"'
```

## Helper classes

Each color of the light palette gets a `.color-{name}` class (also available as `.color--{name}`). The class maps the
color to generic variables, so a component can be written once and colored with a class:

| Variable               | Value inside `.color-{name}`  |
| ---------------------- | ----------------------------- |
| `--color-base`         | `--color-{name}`              |
| `--color-base-rgb`     | `--color-{name}-rgb`          |
| `--color-contrast`     | `--color-{name}-contrast`     |
| `--color-contrast-rgb` | `--color-{name}-contrast-rgb` |
| `--color-{variant}`    | `--color-{name}-{variant}`    |

```css
.badge {
    background: var(--color-base, var(--color-primary));
    color: var(--color-contrast, var(--color-primary-contrast));
}
```

```html
<span class="badge">primary by default</span> <span class="badge color-danger">danger</span>
```

> **Note:** inside a `.color-{name}` element, `--color-light` and `--color-dark` are the `light` and `dark` variants of
> that color, not the `light` and `dark` palette colors.

## Set your colors

Customization needs the SCSS sources, not the precompiled CSS. In your global style file, load the library with the
maps you want to change:

```scss
@use 'scss-colors-variables' with (
    $colors_light: (
        primary: #5260ff,
        secondary: #3dc2ff,
        tertiary: #570510,
        success: #2dd36f,
        warning: #ffc409,
        danger: #eb445a,
        dark: #222428,
        medium: #92949c,
        light: #f4f5f8
    ),
    $colors_dark: (
        primary: #6a64ff,
        secondary: #50c8ff,
        tertiary: #045023,
        success: #045023,
        warning: #a08106,
        danger: #570510,
        dark: #f4f5f8,
        medium: #989aa2,
        light: #222428
    )
);
```

Every [configuration map](#configuration-maps) can be set this way. The scheme maps (`$light`, `$dark`, `$contrast`)
and `$colors_scheme` are built from the maps you pass, so you do not need to redeclare them.

The configuration must be in the first `@use` of the library in the compilation: Sass loads a module only once and
refuses to configure it afterwards.

You can add your own color names to a map (for example `brand: #ff00ff`) and their variables and helper class are
generated like the rest.

To leave a scheme out of the output, load the variables first, remove it from `$colors_scheme` and then load the
library:

```scss
@use 'sass:map';
@use 'scss-colors-variables/variables' as vars with (
    $colors_light: (
        // your colors
    )
);

vars.$colors_scheme: map.remove(vars.$colors_scheme, contrast);

@use 'scss-colors-variables';
```

### Legacy `@import`

Projects that still load the library with `@import` keep working, including the previous way of customizing it
(import `scss-colors-variables/variables`, redeclare the maps as global variables, import `scss-colors-variables`).
In that flow the scheme maps and `$colors_scheme` are not recalculated, so they have to be redeclared as well. The
deprecation warning that Sass prints then comes from the `@import` rules of your files; move them to `@use` to remove
it.

The mixins that emit the properties of a color (`colorVariables`, `colorConfigVariables`, `colorSteps`,
`colorContent` and `schemeContent`) stay global with `@import`, as they were before the module system.

### Configuration maps

All the defaults live in [`src/variables`](src/variables/index.scss).

| Map                                                                         | Purpose                                                       |
| --------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `$colors_light`, `$colors_dark`, `$colors_contrast`                         | Color name → color, for each scheme                           |
| `$colors_config_light`                                                      | Variant name → amount (see [variants](#variants))             |
| `$colors_opposed_light`, `$colors_opposed_dark`, `$colors_opposed_contrast` | Contrast rules for each scheme                                |
| `$light`, `$dark`, `$contrast`                                              | Groups the `colors`, `config` and `opposed` maps of a scheme  |
| `$colors_scheme`                                                            | Scheme name → scheme map. Defines which schemes are generated |

The variant amounts are read from `$colors_config_light` for every scheme.

### Opposed colors

The contrast of a color is another color of the same palette, chosen by the `opposed` map of the scheme. The key is a
color name and the value is the color used as its contrast; `default` applies to every color without its own rule:

```scss
$colors_opposed_light: (
    light: primary,
    // on top of `light`, use `primary`
    default: light // on top of any other color, use `light`
);
```

## SCSS functions

Load the functions to use the palette in your own SCSS at compile time:

```scss
@use 'scss-colors-variables/functions' as scv;

.card {
    background: scv.color(primary); // #3880ff
    border-color: scv.color(primary, shade); // rgb(48, 109, 217)
    color: scv.color(primary, base, dark); // #428cff, from the dark scheme
}
```

The functions read the same maps as the generator. In a file compiled on its own (for example a component style), they
return the default palette unless that file configures the maps too, with
`@use 'scss-colors-variables/functions' as scv with (…)`.

| Function                                                                       | Returns                                         |
| ------------------------------------------------------------------------------ | ----------------------------------------------- |
| `color($name, $variant: base, $scheme: light)`                                 | A palette color, optionally one of its variants |
| `opposed($name, $scheme: light)`                                               | The name of the contrast color for `$name`      |
| `stepped($index, $name, $scheme: light)`                                       | Step `$index` (0–20) of the scale of `$name`    |
| `tint($color, $percentage: 15%)`                                               | `$color` mixed with white                       |
| `shade($color, $percentage: 15%)`                                              | `$color` mixed with black                       |
| `light($color, $percentage: 30%)`                                              | `$color` with more HSL lightness                |
| `dark($color, $percentage: 30%)`                                               | `$color` with less HSL lightness                |
| `opacity($color, $amount)`, `trans($color, $amount)`, `lucid($color, $amount)` | `$color` with `$amount` less alpha              |
| `parseRgb($color)`                                                             | The `r, g, b` channels of `$color`              |

## Generate from JavaScript

When the colors come from an external source (an API, a JSON file, a CMS…) you can regenerate the variables from Node
without writing SCSS. The package exposes a small programmatic API that needs [`sass`](https://www.npmjs.com/package/sass)
installed in your project:

```bash
npm i sass --save-dev
```

```js
const { writeFileSync } = require('node:fs');
const { generate } = require('scss-colors-variables/generate');

async function build() {
    const brand = await fetch('https://example.com/brand.json').then((response) => response.json());

    const css = generate({
        schemes: {
            light: { colors: { primary: brand.primary, accent: brand.accent } },
            dark: { colors: { primary: brand.primaryDark } },
            contrast: false
        }
    });

    writeFileSync('colors.css', css);
}

build();
```

`generate(options)` returns the CSS as a string; called without options it returns the same CSS as the precompiled
[`css/index.css`](css/index.css).

| Option    | Default        | Description                                                             |
| --------- | -------------- | ----------------------------------------------------------------------- |
| `schemes` | `{}`           | Scheme name → `{ colors, config, opposed }`, or `false` to leave it out |
| `style`   | `'compressed'` | Sass output style: `'compressed'` or `'expanded'`                       |

Each key of a scheme matches one of the [configuration maps](#configuration-maps):

- `colors`: color name → CSS color (`'#3880ff'`, `'rgb(56 128 255)'`, `'rebeccapurple'`…)
- `config`: variant name → amount (`15`, `'15%'`, `0.2`)
- `opposed`: color name → name of its contrast color (see [opposed colors](#opposed-colors))

For `light`, `dark` and `contrast` the values are **merged** with the library defaults, so you only pass what changes;
a value of `null` removes that entry. Any other scheme name declares a new scheme: it needs `colors`, takes the light
variant amounts and contrast rules as defaults, and is applied with `body.{name}`.

Names, colors and amounts are validated before they reach Sass, and `generate` throws a `TypeError` for anything that
does not look like one, so values loaded from an external source cannot inject SCSS.

If you already have a Sass pipeline, `generateScss(options)` returns the SCSS source instead of compiling it. It takes
the same `schemes` plus `importPath` (default `'scss-colors-variables'`), the path used to import the library:

```js
const { generateScss } = require('scss-colors-variables/generate');

writeFileSync('src/colors.scss', generateScss({ schemes: { light: { colors: { primary: '#5260ff' } } } }));
```

## Libraries compatibility

- [Tailwindcss](https://tailwindcss.com/) ([See tailwind config doc](./TAILWIND_CONFIG_DOC.md))
- [Angular Material](https://material.angular.io/) ([See material config doc](./MATERIAL_CONFIG_DOC.md))
- [Ionic Framework](https://ionicframework.com/): read my other library to compile for Ionic with some helpers,
  [Ionic Scss Utils](https://github.com/danilozano413/ionic-scss-utils)

## Contributing

Contributions are welcome. Read the [contribution guide](./CONTRIBUTING.md) to set up the project, build it and send
your changes.

## License

[GPL-3.0-only](./LICENSE)
