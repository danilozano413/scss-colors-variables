export interface SchemeOptions {
    /** Color name → CSS color. Merged with the default palette; `null` removes a color. */
    colors?: Record<string, string | null>;
    /** Variant name → amount (`15`, `'15%'`, `0.2`). Merged with the default amounts. */
    config?: Record<string, string | number | null>;
    /** Color name → name of its contrast color (`default` is the fallback). Merged with the default rules. */
    opposed?: Record<string, string | null>;
}

export interface GenerateScssOptions {
    /**
     * Scheme name → maps of the scheme. `light`, `dark` and `contrast` start from the library defaults; any other
     * name declares a new scheme and needs `colors`. Use `false` to leave a scheme out of the output.
     */
    schemes?: Record<string, SchemeOptions | false | null>;
    /** Path used to import the library in the generated SCSS. Defaults to `scss-colors-variables`. */
    importPath?: string;
}

export interface GenerateOptions {
    schemes?: GenerateScssOptions['schemes'];
    /** Output style. Defaults to `compressed`. */
    style?: 'compressed' | 'expanded';
}

/** Generates the CSS with every color variable for the given colors. Needs the `sass` package. */
export function generate(options?: GenerateOptions): string;

/** Builds the SCSS source that overrides the library maps and generates the variables, to compile it yourself. */
export function generateScss(options?: GenerateScssOptions): string;
