# Changelog

## [Unreleased]

### Fixes

- The package's type declarations no longer refer to `@studyboard/studyboard` and the other workspace packages by name, which typed `exportScene()` and the rest as `any` unless those packages were installed. Code that passed the wrong arguments may now get type errors.

### Breaking

- `exportToCanvas`, `exportToBlob` and `exportToSvg` are replaced by `exportScene({ type: "canvas" | "png" | "jpeg" | "svg", data, config })`, with the rendering options moved from `appState` into `config`. See the "Export API: `exportScene`" entry in the [`@studyboard/studyboard` changelog](../studyboard/CHANGELOG.md) for the migration.

First release of `@studyboard/utils` to provide utilities functions.

- Added `exportToBlob` and `exportToSvg` to export an StudyBoard diagram definition, respectively, to a [Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob) and to a [SVGElement](https://developer.mozilla.org/en-US/docs/Web/API/SVGElement) ([#2246]())

### Features

- Flip single elements horizontally or vertically [#2520]()
