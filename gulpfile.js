const { src, dest, watch, series, parallel } = require('gulp');
const concat = require('gulp-concat');
const terser = require('gulp-terser');
const sass = require('gulp-sass')(require('sass'));
const cleanCSS = require('gulp-clean-css');
const browserSync = require('browser-sync').create();
const fileInclude = require('gulp-file-include');
const imagemin = require('gulp-imagemin');
const del = require('del');

const paths = {
    js: {
        src: 'src/js/**/*.js',
        dest: 'dist/js'
    },
    scss: {
        src: 'src/scss/**/*.scss',
        dest: 'dist/css'
    },
    html: {
        src: 'src/html/templates/**/*.html',
        watch: 'src/html/**/*.html',
        dest: 'dist/html'
    },
    img: {
        src: 'src/img/**/*',
        dest: 'dist/img'
    },
    dist: 'dist'
};

function clean() {
    return del([paths.dist]);
}

// HTML
function htmlBuild() {
    return src(paths.html.src)
        .pipe(
            fileInclude({
                prefix: '@@',
                basepath: 'src/html/subtemplates'
            })
        )
        .pipe(dest(paths.html.dest))
        .pipe(browserSync.stream());
}

// JS
function jsBuild() {
    return src(paths.js.src)
        .pipe(concat('lumis-main.min.js'))
        .pipe(terser())
        .pipe(dest(paths.js.dest));
}

function jsDev() {
    return src(paths.js.src)
        .pipe(concat('lumis-main.js'))
        .pipe(dest(paths.js.dest))
        .pipe(browserSync.stream());
}

// CSS
function cssBuild() {
    return src(paths.scss.src)
        .pipe(sass({ outputStyle: 'compressed' }).on('error', sass.logError))
        .pipe(concat('lumis-main.min.css'))
        .pipe(cleanCSS())
        .pipe(dest(paths.scss.dest));
}

function cssDev() {
    return src(paths.scss.src)
        .pipe(sass().on('error', sass.logError))
        .pipe(concat('lumis-main.css'))
        .pipe(dest(paths.scss.dest))
        .pipe(browserSync.stream());
}

// Img
function imgBuild() {
    return src(paths.img.src)
        .pipe(imagemin())
        .pipe(dest(paths.img.dest))
        .pipe(browserSync.stream());
}

// Watch
function serve() {
    browserSync.init({
        server: {
            baseDir: 'dist',
            index: 'html/home.html'
        }
    });

    watch(paths.js.src, jsDev);
    watch(paths.scss.src, cssDev);
    watch(paths.html.watch, htmlBuild);
    watch(paths.img.src, imgBuild);
}

// Build
exports.build = series(
    clean,
    parallel(jsBuild, cssBuild, htmlBuild, imgBuild)
);

exports.dev = series(
    clean,
    parallel(jsDev, cssDev, htmlBuild, imgBuild),
    serve
);

exports.js = series(
    clean,
    jsBuild
);

exports.css = series(
    clean,
    cssBuild
);

exports.img = series(
    clean,
    imgBuild
);

exports.html = series(
    clean,
    htmlBuild
);
