const { src, dest, watch, series, parallel } = require('gulp');
const concat = require('gulp-concat');
const terser = require('gulp-terser');
const sass = require('gulp-sass')(require('sass'));
const cleanCSS = require('gulp-clean-css');
const browserSync = require('browser-sync').create();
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
        src: 'src/html/**/*.html'
    },
    dist: 'dist'
};

function clean() {
    return del([paths.dist]);
}

function jsBuild() {
    return src(paths.js.src)
        .pipe(concat('lumis-main.min.js'))
        .pipe(terser())
        .pipe(dest(paths.js.dest));
}

function cssBuild() {
    return src(paths.scss.src)
        .pipe(
            sass({ outputStyle: 'compressed' })
                .on('error', sass.logError)
        )
        .pipe(concat('lumis-main.min.css'))
        .pipe(cleanCSS())
        .pipe(dest(paths.scss.dest));
}

function jsDev() {
    return src(paths.js.src)
        .pipe(concat('lumis-main.js'))
        .pipe(dest(paths.js.dest))
        .pipe(browserSync.stream());
}

function cssDev() {
    return src(paths.scss.src)
        .pipe(sass().on('error', sass.logError))
        .pipe(concat('lumis-main.css'))
        .pipe(dest(paths.scss.dest))
        .pipe(browserSync.stream());
}

function serve() {
    browserSync.init({
        server: {
            baseDir: ['src/html', 'dist'],
            index: 'home.html'
        }
    });

    watch(paths.js.src, jsDev);
    watch(paths.scss.src, cssDev);
    watch(paths.html.src).on('change', browserSync.reload);
}

const build = series(
    clean,
    parallel(jsBuild, cssBuild)
);

const dev = series(
    clean,
    parallel(jsDev, cssDev),
    serve
);

exports.clean = clean;
exports.build = build;
exports.dev = dev;
exports.js = series(clean, jsBuild);
exports.css = series(clean, cssBuild);
