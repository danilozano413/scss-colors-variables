# Tailwind Config

How to use the generated variables as [Tailwind CSS](https://tailwindcss.com/) colors, so you can write classes like
`bg-primary`, `text-primary-contrast` or `border-danger-shade` that follow the active color scheme.

Load the library styles in your global style file as described in the [README](./README.md#usage); Tailwind only
references the variables, it does not define them.

- [Tailwind 3](#tailwind-3)
- [Tailwind 4](#tailwind-4)
- [Generated classes](#generated-classes)
- [Custom colors](#custom-colors)

## Tailwind 3

In `tailwind.config.js`:

```js
const names = ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'dark', 'medium', 'light'];
const solid = ['tint', 'shade', 'light', 'dark'];
const transparent = ['opacity', 'trans', 'lucid'];
const steps = Array.from({ length: 21 }, (_, index) => index * 50);

// uses the -rgb variable so opacity modifiers (bg-primary/50) work
const withAlpha = (variable) => `rgb(var(${variable}-rgb) / <alpha-value>)`;

const color = (name) => ({
    DEFAULT: withAlpha(`--color-${name}`),
    contrast: withAlpha(`--color-${name}-contrast`),
    ...Object.fromEntries(solid.map((variant) => [variant, withAlpha(`--color-${name}-${variant}`)])),
    ...Object.fromEntries(transparent.map((variant) => [variant, `var(--color-${name}-${variant})`])),
    ...Object.fromEntries(steps.map((step) => [step, `var(--color-${name}-step-${step})`]))
});

module.exports = {
    content: ['./src/**/*.{html,ts,scss}'],
    theme: {
        extend: {
            colors: Object.fromEntries(names.map((name) => [name, color(name)]))
        }
    }
};
```

`theme.extend.colors` adds the colors to the default Tailwind palette. Use `theme.colors` instead to replace it.

For each color the helper builds this object (shown for `primary`):

```js
primary: {
    DEFAULT: 'rgb(var(--color-primary-rgb) / <alpha-value>)',
    contrast: 'rgb(var(--color-primary-contrast-rgb) / <alpha-value>)',
    tint: 'rgb(var(--color-primary-tint-rgb) / <alpha-value>)',
    shade: 'rgb(var(--color-primary-shade-rgb) / <alpha-value>)',
    light: 'rgb(var(--color-primary-light-rgb) / <alpha-value>)',
    dark: 'rgb(var(--color-primary-dark-rgb) / <alpha-value>)',
    opacity: 'var(--color-primary-opacity)',
    trans: 'var(--color-primary-trans)',
    lucid: 'var(--color-primary-lucid)',
    0: 'var(--color-primary-step-0)',
    50: 'var(--color-primary-step-50)',
    // … every 50 …
    1000: 'var(--color-primary-step-1000)'
}
```

## Tailwind 4

### Reuse the JavaScript config

The quickest option is to keep the `tailwind.config.js` of the [Tailwind 3](#tailwind-3) section and load it from your
CSS:

```css
@import 'tailwindcss';
@config './tailwind.config.js';
```

### CSS configuration

To configure the colors in CSS, declare them with `@theme inline reference`:

```css
@import 'tailwindcss';

@theme inline reference {
    --color-primary: var(--color-primary);
    --color-primary-contrast: var(--color-primary-contrast);
    --color-primary-tint: var(--color-primary-tint);
    --color-primary-shade: var(--color-primary-shade);
    --color-primary-light: var(--color-primary-light);
    --color-primary-dark: var(--color-primary-dark);
    --color-primary-opacity: var(--color-primary-opacity);
    --color-primary-trans: var(--color-primary-trans);
    --color-primary-lucid: var(--color-primary-lucid);
    --color-primary-0: var(--color-primary-step-0);
    --color-primary-50: var(--color-primary-step-50);
    /* … every 50 … */
    --color-primary-1000: var(--color-primary-step-1000);

    /* repeat for secondary, tertiary, success, warning, danger, dark, medium and light */
}
```

Both keywords are needed, because Tailwind 4 stores its colors in `--color-*` variables, the same names this library
generates:

- `inline` makes the utilities use the library variable directly;
- `reference` stops Tailwind from emitting its own copy of each variable, which would point to itself.

Opacity modifiers (`bg-primary/50`) work out of the box in Tailwind 4.

## Generated classes

With any color utility (`bg-`, `text-`, `border-`, `ring-`, `fill-`…):

| Class                                          | Variable used                  |
| ---------------------------------------------- | ------------------------------ |
| `bg-primary`                                   | `--color-primary`              |
| `text-primary-contrast`                        | `--color-primary-contrast`     |
| `bg-primary-tint`, `-shade`, `-light`, `-dark` | `--color-primary-{variant}`    |
| `bg-primary-opacity`, `-trans`, `-lucid`       | `--color-primary-{variant}`    |
| `bg-primary-0` … `bg-primary-1000`             | `--color-primary-step-{step}`  |
| `bg-primary/50`                                | `--color-primary` at 50% alpha |

```html
<button class="bg-primary text-primary-contrast hover:bg-primary-tint border border-primary-shade">Save</button>

<div class="bg-light-100 text-dark">Steps go from the contrast color (0) to the color (1000)</div>
```

Notes:

- The classes follow the active color scheme, as the variables change with `prefers-color-scheme` and the
  `body.{scheme}` classes. You do not need the Tailwind `dark:` variant for these colors.
- `opacity`, `trans` and `lucid` are already transparent, so they do not accept an opacity modifier in Tailwind 3.
- `bg-light-light` and `bg-dark-dark` are valid: the `light` variant of the `light` color and the `dark` variant of the
  `dark` color.

## Custom colors

If you [set your own colors](./README.md#set-your-colors) and add new names to the palette, add them to the `names`
array (Tailwind 3 config) or repeat the `@theme` block for them (Tailwind 4 CSS configuration).
