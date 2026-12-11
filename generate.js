'use strict';
const path = require('path');
const { pathToFileURL } = require('url');

const PACKAGE = 'scss-colors-variables';
const BUILT_IN = ['light', 'dark', 'contrast'];
const SECTIONS = ['colors', 'config', 'opposed'];

const NAME = /^[a-zA-Z_][\w-]*$/;
const COLOR = /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]+|[a-zA-Z]+\([\w\s.,%/+-]+\))$/;
const AMOUNT = /^\d*\.?\d+%?$/;

// values come from external sources, so nothing reaches the SCSS source without matching a strict pattern
const check = (pattern, value, what) => {
    const text = typeof value === 'number' ? String(value) : value;
    if (typeof text !== 'string' || !pattern.test(text.trim())) {
        throw new TypeError(`${PACKAGE}: invalid ${what} ${JSON.stringify(value)}`);
    }
    return text.trim();
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const quote = (name, what) => `'${check(NAME, name, what)}'`;

const serializers = {
    colors: (value, where) => check(COLOR, value, `color for ${where}`),
    config: (value, where) => check(AMOUNT, value, `amount for ${where}`),
    opposed: (value, where) => quote(value, `opposed color for ${where}`)
};

// SCSS expression for one map of a scheme: `$base` merged with `values`, without the keys set to `null`
const mapExpression = (base, values, section, scheme) => {
    if (values === undefined) {
        return base;
    }
    if (!isObject(values)) {
        throw new TypeError(`${PACKAGE}: "${scheme}.${section}" must be an object`);
    }

    const entries = [];
    const removed = [];
    for (const [name, value] of Object.entries(values)) {
        const key = quote(name, `name in ${scheme}.${section}`);
        if (value === null) {
            removed.push(key);
        } else {
            entries.push(`${key}: ${serializers[section](value, `${scheme}.${section}.${name}`)}`);
        }
    }

    let expression = entries.length ? `(${entries.join(', ')})` : '()';
    if (base) {
        expression = entries.length ? `map.merge(${base}, ${expression})` : base;
        if (removed.length) {
            expression = `map.remove(${expression}, ${removed.join(', ')})`;
        }
    }
    return expression;
};

/**
 * Builds the SCSS source that overrides the library maps with `options` and generates the variables.
 *
 * @param {object} [options]
 * @param {object} [options.schemes] scheme name -> `{ colors, config, opposed }`, or `false` to leave it out
 * @param {string} [options.importPath] path used to load the library
 * @returns {string} SCSS source
 */
function generateScss(options = {}) {
    if (!isObject(options)) {
        throw new TypeError(`${PACKAGE}: options must be an object`);
    }
    const { schemes = {}, importPath = PACKAGE } = options;
    if (!isObject(schemes)) {
        throw new TypeError(`${PACKAGE}: "schemes" must be an object`);
    }
    if (typeof importPath !== 'string' || /['\\\n\r]/.test(importPath)) {
        throw new TypeError(`${PACKAGE}: invalid importPath ${JSON.stringify(importPath)}`);
    }

    const lines = [`@use 'sass:map';`, `@use '${importPath}/variables' as scv;`];
    const schemeEntries = [];

    const names = [...BUILT_IN, ...Object.keys(schemes).filter((name) => !BUILT_IN.includes(name))];
    for (const name of names) {
        const scheme = schemes[name];
        const builtIn = BUILT_IN.includes(name);
        const key = quote(name, 'scheme name');

        if (scheme === false || scheme === null) {
            continue;
        }
        if (scheme !== undefined && !isObject(scheme)) {
            throw new TypeError(`${PACKAGE}: scheme "${name}" must be an object or false`);
        }
        const unknown = Object.keys(scheme || {}).find((section) => !SECTIONS.includes(section));
        if (unknown) {
            throw new TypeError(`${PACKAGE}: unknown key "${unknown}" in scheme "${name}"`);
        }
        if (!builtIn && !isObject(scheme.colors)) {
            throw new TypeError(`${PACKAGE}: scheme "${name}" needs a "colors" object`);
        }

        if (builtIn) {
            // reassign the library maps so its functions see the new values too
            for (const section of SECTIONS) {
                const variable = `scv.$colors_${section === 'colors' ? '' : `${section}_`}${name}`;
                if (scheme && scheme[section] !== undefined) {
                    lines.push(`${variable}: ${mapExpression(variable, scheme[section], section, name)};`);
                }
            }
            lines.push(
                `scv.$${name}: (colors: scv.$colors_${name}, config: scv.$colors_config_${name}, opposed: scv.$colors_opposed_${name});`
            );
            schemeEntries.push(`${key}: scv.$${name}`);
        } else {
            // custom schemes start from the light variant amounts and contrast rules
            const colors = mapExpression('', scheme.colors, 'colors', name);
            const config = mapExpression('scv.$colors_config_light', scheme.config, 'config', name);
            const opposed = mapExpression('scv.$colors_opposed_light', scheme.opposed, 'opposed', name);
            schemeEntries.push(`${key}: (colors: ${colors}, config: ${config}, opposed: ${opposed})`);
        }
    }

    lines.push(
        `scv.$colors_scheme: (${schemeEntries.join(', ')});`,
        // these maps follow the light scheme and were already computed when the variables were loaded
        `scv.$colors_base: scv.$colors_light;`,
        `scv.$colors_opposed: scv.$colors_opposed_light;`,
        `scv.$colors_config: scv.$colors_config_light;`,
        `@use '${importPath}';`
    );
    return lines.join('\n') + '\n';
}

/**
 * Generates the CSS with every color variable for the given colors.
 * Needs the `sass` package installed in the project.
 *
 * @param {object} [options]
 * @param {object} [options.schemes] scheme name -> `{ colors, config, opposed }`, or `false` to leave it out
 * @param {'compressed'|'expanded'} [options.style] output style, `compressed` by default
 * @returns {string} CSS
 */
function generate(options = {}) {
    let sass;
    try {
        sass = require('sass');
    } catch (error) {
        throw new Error(`${PACKAGE}: generate() needs the "sass" package. Install it with "npm i sass --save-dev"`, {
            cause: error
        });
    }

    const source = generateScss({ ...options, importPath: PACKAGE });
    const { style = 'compressed' } = options;

    return sass.compileString(source, {
        style,
        importers: [
            {
                // resolve the library modules to this folder, wherever the package is installed
                findFileUrl(url) {
                    if (url !== PACKAGE && !url.startsWith(`${PACKAGE}/`)) {
                        return null;
                    }
                    return pathToFileURL(path.join(__dirname, url.slice(PACKAGE.length)));
                }
            }
        ]
    }).css;
}

module.exports = { generate, generateScss };
