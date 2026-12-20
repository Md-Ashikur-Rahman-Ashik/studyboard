import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@studyboard/studyboard/index.css";

import type * as TStudyBoard from "@studyboard/studyboard";

import App from "./components/ExampleApp";

declare global {
  interface Window {
    StudyBoardLib: typeof TStudyBoard;
  }
}

const rootElement = document.getElementById("root")!;
const root = createRoot(rootElement);
const { StudyBoard } = window.StudyBoardLib;
root.render(
  <StrictMode>
    <App
      appTitle={"StudyBoard Example"}
      useCustom={(api: any, args?: any[]) => {}}
      studyboardLib={window.StudyBoardLib}
    >
      <StudyBoard />
    </App>
  </StrictMode>,
);
