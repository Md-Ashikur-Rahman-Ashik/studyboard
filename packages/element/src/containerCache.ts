import type { StudyBoardTextContainer } from "./types";

export const originalContainerCache: {
  [id: StudyBoardTextContainer["id"]]:
    | {
        height: StudyBoardTextContainer["height"];
      }
    | undefined;
} = {};

export const updateOriginalContainerCache = (
  id: StudyBoardTextContainer["id"],
  height: StudyBoardTextContainer["height"],
) => {
  const data =
    originalContainerCache[id] || (originalContainerCache[id] = { height });
  data.height = height;
  return data;
};

export const resetOriginalContainerCache = (
  id: StudyBoardTextContainer["id"],
) => {
  if (originalContainerCache[id]) {
    delete originalContainerCache[id];
  }
};

export const getOriginalContainerHeightFromCache = (
  id: StudyBoardTextContainer["id"],
) => {
  return originalContainerCache[id]?.height ?? null;
};
