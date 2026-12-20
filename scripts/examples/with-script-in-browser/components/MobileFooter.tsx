import React from "react";

import type * as TStudyBoard from "@studyboard/studyboard";
import type { StudyBoardImperativeAPI } from "@studyboard/studyboard/types";

import CustomFooter from "./CustomFooter";

const MobileFooter = ({
  studyboardAPI,
  studyboardLib,
}: {
  studyboardAPI: StudyBoardImperativeAPI;
  studyboardLib: typeof TStudyBoard;
}) => {
  const { useEditorInterface, Footer } = studyboardLib;

  const editorInterface = useEditorInterface();
  if (editorInterface.formFactor === "phone") {
    return (
      <Footer>
        <CustomFooter
          studyboardAPI={studyboardAPI}
          studyboardLib={studyboardLib}
        />
      </Footer>
    );
  }
  return null;
};
export default MobileFooter;
