// Frame membership lookup. A leaf module so selection doesn't depend on frame.

import type { ElementsMapOrArray, StudyBoardElement } from "./types";

export const getFrameChildren = (
  allElements: ElementsMapOrArray,
  frameId: string,
) => {
  const frameChildren: StudyBoardElement[] = [];
  for (const element of allElements.values()) {
    if (element.frameId === frameId) {
      frameChildren.push(element);
    }
  }
  return frameChildren;
};
