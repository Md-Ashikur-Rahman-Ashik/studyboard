// Which elements are synced to collaborators and storage.

import { isInvisiblySmallElement } from "@studyboard/element";

import type { OrderedStudyBoardElement } from "@studyboard/element/types";
import type { MakeBrand } from "@studyboard/common/utility-types";

import { DELETED_ELEMENT_TIMEOUT } from "../app_constants";

export type SyncableStudyBoardElement = OrderedStudyBoardElement &
  MakeBrand<"SyncableStudyBoardElement">;

export const isSyncableElement = (
  element: OrderedStudyBoardElement,
): element is SyncableStudyBoardElement => {
  if (element.isDeleted) {
    if (element.updated > Date.now() - DELETED_ELEMENT_TIMEOUT) {
      return true;
    }
    return false;
  }
  return !isInvisiblySmallElement(element);
};

export const getSyncableElements = (
  elements: readonly OrderedStudyBoardElement[],
) =>
  elements.filter((element) =>
    isSyncableElement(element),
  ) as SyncableStudyBoardElement[];
