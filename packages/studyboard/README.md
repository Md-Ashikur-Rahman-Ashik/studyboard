# StudyBoard

**StudyBoard** is exported as a React component that you can embed directly in your app.

## Installation

Install the package together with its React peer dependencies.

```bash
npm install react react-dom @studyboard/studyboard
# or
yarn add react react-dom @studyboard/studyboard
# or
pnpm add react react-dom @studyboard/studyboard
```

> **Note**: If you want to try unreleased changes, use `@studyboard/studyboard@next`.

## Quick start

The minimum working setup has two easy-to-miss requirements:

1. Import the package CSS:

```ts
import "@studyboard/studyboard/index.css";
```

2. Render StudyBoard inside a container with a non-zero height.

```tsx
import { StudyBoard } from "@studyboard/studyboard";
import "@studyboard/studyboard/index.css";

export default function App() {
  return (
    <div style={{ height: "100vh" }}>
      <StudyBoard />
    </div>
  );
}
```

StudyBoard fills `100%` of the width and height of its parent. If the parent has no height, the canvas will not be visible.

## Next.js / SSR frameworks

StudyBoard should be rendered on the client. In SSR frameworks such as Next.js, use a client component and load it dynamically with SSR disabled.

```tsx
// app/components/StudyBoardClient.tsx
"use client";

import { StudyBoard } from "@studyboard/studyboard";
import "@studyboard/studyboard/index.css";

export default function StudyBoardClient() {
  return (
    <div style={{ height: "100vh" }}>
      <StudyBoard />
    </div>
  );
}
```

```tsx
// app/page.tsx
import dynamic from "next/dynamic";

const StudyBoardClient = dynamic(
  () => import("./components/StudyBoardClient"),
  { ssr: false },
);

export default function Page() {
  return <StudyBoardClient />;
}
```

See the local examples for complete setups:

- `scripts/examples/with-nextjs`
- `scripts/examples/with-script-in-browser`

## LLM / agent tips

If an LLM or coding agent is setting up StudyBoard, these shortcuts usually save more time than re-prompting:

- Start with a plain `<StudyBoard />` in a `100vh` container. Add refs, `initialData`, persistence, or custom UI only after the base embed works.
- If the canvas is blank, check the CSS import and parent height first. Those are the two most common integration failures.
- In Next.js or other SSR frameworks, assume client-only rendering first. Use `"use client"` and `dynamic(..., { ssr: false })` before debugging hydration or `window is not defined` errors.
- If imports or entrypoints are unclear, inspect `node_modules/@studyboard/studyboard/package.json`. The installed package exports are the source of truth.
- Do not set `window.STUDYBOARD_ASSET_PATH` unless you are intentionally self-hosting fonts/assets.
- When docs and generated code drift, copy the nearest working example from this repo, especially `examples/with-nextjs` or `examples/with-script-in-browser`.

## Migrating to `@studyboard/studyboard@0.18.x`

Version `0.18.x` removes the old `types/`-prefixed deep import paths. If you were importing types from `@studyboard/studyboard/types/...`, switch to the new type-only subpaths below.

| Old path | New path |
| --- | --- |
| `@studyboard/studyboard/types/data/transform.js` | `@studyboard/studyboard/element/transform` |
| `@studyboard/studyboard/types/data/types.js` | `@studyboard/studyboard/data/types` |
| `@studyboard/studyboard/types/element/types.js` | `@studyboard/studyboard/element/types` |
| `@studyboard/studyboard/types/utility-types.js` | `@studyboard/studyboard/common/utility-types` |
| `@studyboard/studyboard/types/types.js` | `@studyboard/studyboard/types` |

Drop the `.js` extension. The new package `exports` map resolves these paths without it.

These deep subpaths are for `import type` only. Runtime imports should come from the package root, plus `@studyboard/studyboard/index.css` for styles.

For example:

```ts
import { exportToSvg } from "@studyboard/studyboard";
```

## Self-hosting fonts

By default, StudyBoard downloads the fonts it needs from its package assets.

For self-hosting, copy the contents of `node_modules/@studyboard/studyboard/dist/prod/fonts` into the path where your app serves static assets, for example `public/`. Then set `window.STUDYBOARD_ASSET_PATH` to that same path:

```html
<script>
  window.STUDYBOARD_ASSET_PATH = "/";
</script>
```

