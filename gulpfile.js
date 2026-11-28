'use strict';
const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const autoprefixer = require('autoprefixer');
const postcss = require('gulp-postcss');
const sassGlob = require('gulp-sass-glob');

const paths = {
    src: './index.scss',
    watch: ['./index.scss', './src/**/*.scss'],
    dest: './css'
};

const scss = () =>
    gulp
        .src(paths.src)
        .pipe(sassGlob())
        .pipe(sass({ style: 'compressed', silenceDeprecations: ['import'] }).on('error', sass.logError))
        .pipe(postcss([autoprefixer()]))
        .pipe(gulp.dest(paths.dest));

const watch = () => gulp.watch(paths.watch, scss);

exports.scss = scss;
exports.watch = watch;
exports.default = scss;
