"use client";
import * as studyboardLib from "@studyboard/studyboard";
import { StudyBoard } from "@studyboard/studyboard";

import "@studyboard/studyboard/index.css";

import App from "../../with-script-in-browser/components/ExampleApp";

const StudyBoardWrapper: React.FC = () => {
  return (
    <>
      <App
        appTitle={"StudyBoard with Nextjs Example"}
        useCustom={(api: any, args?: any[]) => {}}
        studyboardLib={studyboardLib}
      >
        <StudyBoard />
      </App>
    </>
  );
};

export default StudyBoardWrapper;
