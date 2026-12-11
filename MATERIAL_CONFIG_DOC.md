# Material theming Config

How to use the generated variables as [Angular Material](https://material.angular.dev/) theme colors, so the Material
components follow your palette and the active color scheme.

Load the library styles in your global style file as described in the [README](./README.md#usage); the Material theme
only references the variables, it does not define them.

- [Material 3 themes](#material-3-themes)
- [Material 2 themes](#material-2-themes)

The examples were checked with Angular Material 22.

## Material 3 themes

For themes created with `mat.theme` (the default since Angular Material 19). Material 3 reads its colors from
`--mat-sys-*` variables, and `mat.theme-overrides` lets you point them to the library variables.

In your global style file:

```scss
@use '@angular/material' as mat;

body {
    color-scheme: light dark;

    // base theme: typography, density and the colors that are not overridden below
    @include mat.theme(
        (
            color: mat.$azure-palette,
            typography: Roboto,
            density: 0
        )
    );

    @include mat.theme-overrides(
        (
            primary: var(--color-primary),
            on-primary: var(--color-primary-contrast),
            primary-container: var(--color-primary-light),
            on-primary-container: var(--color-primary-dark),

            secondary: var(--color-secondary),
            on-secondary: var(--color-secondary-contrast),
            secondary-container: var(--color-secondary-light),
            on-secondary-container: var(--color-secondary-dark),

            tertiary: var(--color-tertiary),
            on-tertiary: var(--color-tertiary-contrast),
            tertiary-container: var(--color-tertiary-light),
            on-tertiary-container: var(--color-tertiary-dark),

            error: var(--color-danger),
            on-error: var(--color-danger-contrast),
            error-container: var(--color-danger-light),
            on-error-container: var(--color-danger-dark),

            background: var(--color-light),
            on-background: var(--color-dark),
            surface: var(--color-light),
            on-surface: var(--color-dark),
            on-surface-variant: var(--color-medium),

            surface-container-lowest: var(--color-light),
            surface-container-low: var(--color-light-step-950),
            surface-container: var(--color-light-step-900),
            surface-container-high: var(--color-light-step-850),
            surface-container-highest: var(--color-light-step-800),

            outline: var(--color-medium),
            outline-variant: var(--color-medium-lucid)
        )
    );
}

// keep the colors that are not overridden in sync with a forced scheme
body.light {
    color-scheme: light;
}

body.dark {
    color-scheme: dark;
}
```

Each override becomes a CSS variable, for example `--mat-sys-primary: var(--color-primary)`.

Notes:

- **Declare the theme on `body`, not on `html`.** The library sets the scheme colors on `body`
  (`prefers-color-scheme` and the `body.{scheme}` classes). On `html` the overrides would always take the light values.
- The overridden colors follow the active scheme by themselves. `color-scheme` is only needed for the Material colors
  left to the base palette, which use `light-dark()`.
- The mapping is a starting point. Any other system color (`inverse-surface`, `surface-variant`, `shadow`…) can be
  added to the map in the same way; keys that are not Material system variables are ignored.
- The `*-container` colors use the `light` variant with the `dark` variant as text. Swap them if your palette needs
  darker containers.

## Material 2 themes

For projects that keep a Material 2 theme. Build each palette with the library variables and pass them to the theme
definition:

```scss
@use '@angular/material' as mat;

$primary: (
    default: var(--color-primary),
    lighter: var(--color-primary-light),
    darker: var(--color-primary-dark),
    text: var(--color-primary),
    default-contrast: var(--color-primary-contrast),
    lighter-contrast: var(--color-primary-light-contrast),
    darker-contrast: var(--color-primary-dark-contrast)
);

$accent: (
    default: var(--color-secondary),
    lighter: var(--color-secondary-light),
    darker: var(--color-secondary-dark),
    text: var(--color-secondary),
    default-contrast: var(--color-secondary-contrast),
    lighter-contrast: var(--color-secondary-light-contrast),
    darker-contrast: var(--color-secondary-dark-contrast)
);

$warn: (
    default: var(--color-danger),
    lighter: var(--color-danger-light),
    darker: var(--color-danger-dark),
    text: var(--color-danger),
    default-contrast: var(--color-danger-contrast),
    lighter-contrast: var(--color-danger-light-contrast),
    darker-contrast: var(--color-danger-dark-contrast)
);

$theme: mat.m2-define-light-theme(
    (
        color: (
            primary: $primary,
            accent: $accent,
            warn: $warn
        )
    )
);

body {
    @include mat.all-component-colors($theme);
}
```

Notes:

- The `m2-` prefix exists since Angular Material 18. In older versions use `mat.define-light-theme` and add
  `@include mat.core();` before the theme.
- `mat.all-component-colors` only emits the colors. If this is your only Material theme, use
  `mat.all-component-themes($theme)` and add `typography` and `density` to the theme definition.
- Only the `primary`, `accent` and `warn` colors come from the library and follow the active scheme. Backgrounds and
  text colors come from the Material light theme (`m2-define-light-theme`) and do not change with the scheme.
