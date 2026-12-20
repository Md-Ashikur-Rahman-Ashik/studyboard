// React contexts the editor provides, and the hooks components use to read them.
// Kept out of App.tsx so components can use them without importing the editor.

import React, { useContext } from "react";
import {
  createUserAgentDescriptor,
  deriveStylesPanelMode,
  type EditorInterface,
} from "@studyboard/common";

import type { NonDeletedStudyBoardElement } from "@studyboard/element/types";

import { getDefaultAppState } from "../appState";

import type { ActionManager } from "../actions/manager";

import type {
  AppClassProperties,
  AppProps,
  AppState,
  StudyBoardImperativeAPI,
} from "../types";

export const AppContext = React.createContext<AppClassProperties>(null!);

export const AppPropsContext = React.createContext<AppProps>(null!);

export const editorInterfaceContextInitialValue: EditorInterface = {
  formFactor: "desktop",
  desktopUIMode: "full",
  userAgent: createUserAgentDescriptor(
    typeof navigator !== "undefined" ? navigator.userAgent : "",
  ),
  isTouchScreen: false,
  canFitSidebar: false,
  isLandscape: true,
};

export const EditorInterfaceContext = React.createContext<EditorInterface>(
  editorInterfaceContextInitialValue,
);

export const StudyBoardContainerContext = React.createContext<{
  container: HTMLDivElement | null;
  id: string | null;
}>({ container: null, id: null });

export const StudyBoardElementsContext = React.createContext<
  readonly NonDeletedStudyBoardElement[]
>([]);

export const StudyBoardAppStateContext = React.createContext<AppState>({
  ...getDefaultAppState(),
  width: 0,
  height: 0,
  offsetLeft: 0,
  offsetTop: 0,
});

export const StudyBoardSetAppStateContext = React.createContext<
  React.Component<any, AppState>["setState"]
>(() => {
  console.warn("Uninitialized StudyBoardSetAppStateContext context!");
});

export const StudyBoardActionManagerContext =
  React.createContext<ActionManager>(null!);

export const StudyBoardAPIContext =
  React.createContext<StudyBoardImperativeAPI | null>(null);

export const StudyBoardAPISetContext = React.createContext<
  ((api: StudyBoardImperativeAPI | null) => void) | null
>(null);

export const useApp = () => useContext(AppContext);

export const useAppProps = () => useContext(AppPropsContext);

export const useEditorInterface = () =>
  useContext<EditorInterface>(EditorInterfaceContext);

export const useStylesPanelMode = () =>
  deriveStylesPanelMode(useEditorInterface());

export const useStudyBoardContainer = () =>
  useContext(StudyBoardContainerContext);

export const useStudyBoardElements = () =>
  useContext(StudyBoardElementsContext);

export const useStudyBoardAppState = () =>
  useContext(StudyBoardAppStateContext);

export const useStudyBoardSetAppState = () =>
  useContext(StudyBoardSetAppStateContext);

export const useStudyBoardActionManager = () =>
  useContext(StudyBoardActionManagerContext);

/**
 * Requires wrapping your component in <StudyBoardAPIContext.Provider>
 */
export const useStudyBoardAPI = () => useContext(StudyBoardAPIContext);

EditorInterfaceContext.displayName = "EditorInterfaceContext";
StudyBoardContainerContext.displayName = "StudyBoardContainerContext";
StudyBoardElementsContext.displayName = "StudyBoardElementsContext";
StudyBoardAppStateContext.displayName = "StudyBoardAppStateContext";
StudyBoardSetAppStateContext.displayName = "StudyBoardSetAppStateContext";
StudyBoardActionManagerContext.displayName = "StudyBoardActionManagerContext";
StudyBoardAPIContext.displayName = "StudyBoardAPIContext";
StudyBoardAPISetContext.displayName = "StudyBoardAPISetContext";
