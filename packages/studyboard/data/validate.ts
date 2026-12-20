// Shape checks for imported scene and library JSON.

import { EXPORT_DATA_TYPES } from "@studyboard/common";

import type { ImportedDataState, ImportedLibraryData } from "./types";

export const isValidStudyBoardData = (data?: {
  type?: any;
  elements?: any;
  appState?: any;
}): data is ImportedDataState => {
  return (
    data?.type === EXPORT_DATA_TYPES.studyboard &&
    (!data.elements ||
      (Array.isArray(data.elements) &&
        (!data.appState || typeof data.appState === "object")))
  );
};

export const isValidLibrary = (json: any): json is ImportedLibraryData => {
  return (
    typeof json === "object" &&
    json &&
    json.type === EXPORT_DATA_TYPES.studyboardLibrary &&
    (json.version === 1 || json.version === 2)
  );
};
