import throttle from "lodash.throttle";

import { arrayToMap, isDevEnv, isTestEnv } from "@studyboard/common";

import {
  orderByFractionalIndex,
  syncInvalidIndices,
  validateFractionalIndices,
} from "@studyboard/element";

import type { OrderedStudyBoardElement } from "@studyboard/element/types";

import type { MakeBrand } from "@studyboard/common/utility-types";

import type { AppState } from "../types";

export type ReconciledStudyBoardElement = OrderedStudyBoardElement &
  MakeBrand<"ReconciledElement">;

export type RemoteStudyBoardElement = OrderedStudyBoardElement &
  MakeBrand<"RemoteStudyBoardElement">;

export const shouldDiscardRemoteElement = (
  localAppState: AppState,
  local: OrderedStudyBoardElement | undefined,
  remote: RemoteStudyBoardElement,
): boolean => {
  if (
    local &&
    // local element is being edited. (Not a text in its editor: the editor
    // holds the draft, and writes it on top of whatever the scene has by
    // then, so the newest write wins on every client. Discarded, a remote
    // copy isn't sent again, and the clients end up on different texts.)
    (local.id === localAppState.resizingElement?.id ||
      local.id === localAppState.newElement?.id ||
      // local element is newer
      local.version > remote.version ||
      // resolve conflicting edits deterministically by taking the one with
      // the lowest versionNonce
      (local.version === remote.version &&
        local.versionNonce <= remote.versionNonce))
  ) {
    return true;
  }
  return false;
};

const validateIndicesThrottled = throttle(
  (
    orderedElements: readonly OrderedStudyBoardElement[],
    localElements: readonly OrderedStudyBoardElement[],
    remoteElements: readonly RemoteStudyBoardElement[],
  ) => {
    if (isDevEnv() || isTestEnv() || window?.DEBUG_FRACTIONAL_INDICES) {
      // create new instances due to the mutation
      const elements = syncInvalidIndices(
        orderedElements.map((x) => ({ ...x })),
      );

      validateFractionalIndices(elements, {
        // throw in dev & test only, to remain functional on `DEBUG_FRACTIONAL_INDICES`
        shouldThrow: isTestEnv() || isDevEnv(),
        includeBoundTextValidation: true,
        reconciliationContext: {
          localElements,
          remoteElements,
        },
      });
    }
  },
  1000 * 60,
  { leading: true, trailing: false },
);

export const reconcileElements = (
  localElements: readonly OrderedStudyBoardElement[],
  remoteElements: readonly RemoteStudyBoardElement[],
  localAppState: AppState,
): ReconciledStudyBoardElement[] => {
  const localElementsMap = arrayToMap(localElements);
  const reconciledElements: OrderedStudyBoardElement[] = [];
  const added = new Set<string>();

  // process remote elements
  for (const remoteElement of remoteElements) {
    if (!added.has(remoteElement.id)) {
      const localElement = localElementsMap.get(remoteElement.id);
      const discardRemoteElement = shouldDiscardRemoteElement(
        localAppState,
        localElement,
        remoteElement,
      );

      if (localElement && discardRemoteElement) {
        reconciledElements.push(localElement);
        added.add(localElement.id);
      } else {
        reconciledElements.push(remoteElement);
        added.add(remoteElement.id);
      }
    }
  }

  // process remaining local elements
  for (const localElement of localElements) {
    if (!added.has(localElement.id)) {
      reconciledElements.push(localElement);
      added.add(localElement.id);
    }
  }

  const orderedElements = orderByFractionalIndex(reconciledElements);

  validateIndicesThrottled(orderedElements, localElements, remoteElements);

  // de-duplicate indices
  syncInvalidIndices(orderedElements);

  return orderedElements as ReconciledStudyBoardElement[];
};
