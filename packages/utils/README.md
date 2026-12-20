# @studyboard/utils

## Install

```bash
npm install @studyboard/utils
```

If you prefer Yarn over npm, use this command to install the StudyBoard utils package:

```bash
yarn add @studyboard/utils
```

With PNPM, similarly install the package with this command:

```bash
pnpm add @studyboard/utils
```

## API

### `serializeAsJSON`

See `serializeAsJSON` in the StudyBoard package for API and description.

### `exportToBlob` (async)

Export a StudyBoard diagram to a [Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob).

### `exportToSvg`

Export a StudyBoard diagram to a [SVGElement](https://developer.mozilla.org/en-US/docs/Web/API/SVGElement).

## Usage

StudyBoard utils is published as a UMD (Universal Module Definition). If you are using a module bundler (for instance, Webpack), you can import it as an ES6 module:

```js
import { exportToSvg, exportToBlob } from "@studyboard/utils";
```

To use it in a browser directly:

```html
<script src="/studyboard-utils.min.js"></script>
<script>
  // StudyBoardUtils is a global variable defined by studyboard.min.js
  const { exportToSvg, exportToBlob } = StudyBoardUtils;
</script>
```

Here's the `exportToBlob` and `exportToSvg` functions in action:

```js
const studyboardDiagram = {
  type: "studyboard",
  version: 2,
  source: "http://localhost:3000",
  elements: [
    {
      id: "vWrqOAfkind2qcm7LDAGZ",
      type: "ellipse",
      x: 414,
      y: 237,
      width: 214,
      height: 214,
      angle: 0,
      strokeColor: "#000000",
      backgroundColor: "#15aabf",
      fillStyle: "hachure",
      strokeWidth: 1,
      strokeStyle: "solid",
      roughness: 1,
      opacity: 100,
      groupIds: [],
      roundness: null,
      seed: 1041657908,
      version: 120,
      versionNonce: 1188004276,
      isDeleted: false,
      boundElementIds: null,
    },
  ],
  appState: {
    viewBackgroundColor: "#ffffff",
    gridSize: null,
  },
};

// Export the StudyBoard diagram as SVG string
const svg = exportToSvg(studyboardDiagram);
console.log(svg.outerHTML);

// Export the StudyBoard diagram as PNG Blob URL
(async () => {
  const blob = await exportToBlob({
    ...studyboardDiagram,
    mimeType: "image/png",
  });

  const urlCreator = window.URL || window.webkitURL;
  console.log(urlCreator.createObjectURL(blob));
})();
```
