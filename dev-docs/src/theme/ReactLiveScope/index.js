import React from "react";
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import initialData from "@site/src/initialData";
import { useColorMode } from "@docusaurus/theme-common";

import "@studyboard/studyboard/index.css";

let StudyBoardComp = {};
if (ExecutionEnvironment.canUseDOM) {
  StudyBoardComp = require("@studyboard/studyboard");
}
const StudyBoard = React.forwardRef((props, ref) => {
  const { colorMode } = useColorMode();
  return <StudyBoardComp.StudyBoard theme={colorMode} {...props} ref={ref} />;
});
// Add react-live imports you need here
const StudyBoardScope = {
  React,
  ...React,
  StudyBoard,
  Footer: StudyBoardComp.Footer,
  useDevice: StudyBoardComp.useDevice,
  MainMenu: StudyBoardComp.MainMenu,
  WelcomeScreen: StudyBoardComp.WelcomeScreen,
  LiveCollaborationTrigger: StudyBoardComp.LiveCollaborationTrigger,
  Sidebar: StudyBoardComp.Sidebar,
  exportToCanvas: StudyBoardComp.exportToCanvas,
  initialData,
  useI18n: StudyBoardComp.useI18n,
  convertToStudyBoardElements: StudyBoardComp.convertToStudyBoardElements,
  CaptureUpdateAction: StudyBoardComp.CaptureUpdateAction,
};

export default StudyBoardScope;
