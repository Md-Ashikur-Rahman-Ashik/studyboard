import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";

import StudyBoardApp from "./App";
import { migrateLegacyLocalStorage } from "./data/migrateLegacyStorage";

migrateLegacyLocalStorage();

// the entry's JavaScript and CSS loaded and ran (`scripts/stats/perf.mjs`)
performance.mark("studyboard:app-start");

window.__STUDYBOARD_SHA__ = import.meta.env.VITE_APP_GIT_SHA;
const rootElement = document.getElementById("root")!;
const root = createRoot(rootElement);
registerSW();
root.render(
  <StrictMode>
    <StudyBoardApp />
  </StrictMode>,
);
