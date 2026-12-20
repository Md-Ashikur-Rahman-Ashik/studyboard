import { useCallback, useEffect, useState } from "react";

import { addEventListener } from "@studyboard/common";

import { useUIAppState } from "../../context/ui-appState";
import { t } from "../../i18n";
import { MERMAID_TO_STUDYBOARD_CONFIG } from "../../mermaid";
import { useApp } from "../App.context";
import { Dialog } from "../Dialog";
import { withInternalFallback } from "../hoc/withInternalFallback";

import MermaidToStudyBoard from "./MermaidToStudyBoard";
import TextToDiagram from "./TextToDiagram";
import TTDDialogTabs from "./TTDDialogTabs";
import { TTDDialogTabTriggers } from "./TTDDialogTabTriggers";
import { TTDDialogTabTrigger } from "./TTDDialogTabTrigger";
import { TTDDialogTab } from "./TTDDialogTab";
import { isModuleLoadError } from "./utils/mermaidError";

import "./TTDDialog.scss";

import { TTDWelcomeMessage } from "./TTDWelcomeMessage";

import type {
  MermaidToStudyBoardLibProps,
  TTDPersistenceAdapter,
  TTTDDialog,
} from "./types";

export const TTDDialog = (
  props:
    | {
        onTextSubmit: TTTDDialog.onTextSubmit;
        renderWelcomeScreen?: TTTDDialog.renderWelcomeScreen;
        renderWarning?: TTTDDialog.renderWarning;
        persistenceAdapter: TTDPersistenceAdapter;
      }
    | { __fallback: true },
) => {
  const appState = useUIAppState();

  if (appState.openDialog?.name !== "ttd") {
    return null;
  }

  return <TTDDialogBase {...props} tab={appState.openDialog.tab} />;
};

TTDDialog.WelcomeMessage = TTDWelcomeMessage;

/** waits before each retry of a lazy chunk that failed to load */
const CHUNK_LOAD_RETRY_DELAYS = [500, 1500];

/**
 * Re-runs `load` while it fails to load a lazy chunk (e.g. a network blip).
 * Browsers no longer cache a failed dynamic import (Chrome 156+, Firefox,
 * Safari), so a retry fetches the chunk again. Older browsers fail every
 * retry straight away, and a chunk a deploy removed keeps failing: both end
 * up asking for a reload. Offline, we fail right away instead and retry once
 * the browser is back online.
 */
const retryChunkLoad = async <T,>(load: () => Promise<T>): Promise<T> => {
  for (const delay of CHUNK_LOAD_RETRY_DELAYS) {
    try {
      return await load();
    } catch (error) {
      if (!isModuleLoadError(error) || !navigator.onLine) {
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return load();
};

const loadMermaidToStudyBoardLib = (
  onChunkLoadError: (api: MermaidToStudyBoardLibProps["api"]) => void,
): MermaidToStudyBoardLibProps["api"] => {
  const api: MermaidToStudyBoardLibProps["api"] = retryChunkLoad(
    () => import("@excalidraw/mermaid-to-excalidraw"),
  ).then((lib) => ({
    // Pele lazy-loads a chunk per diagram type, which can fail to load
    // (e.g. offline) even though the lib itself loaded fine. Both the lib and
    // Pele import such a chunk again on each call, so the parse is retried
    parseMermaidToExcalidraw: async (
      definition,
      config = MERMAID_TO_STUDYBOARD_CONFIG,
    ) => {
      try {
        return await retryChunkLoad(() =>
          lib.parseMermaidToExcalidraw(definition, config),
        );
      } catch (error) {
        if (isModuleLoadError(error)) {
          onChunkLoadError(api);
        }
        throw error;
      }
    },
  }));
  // called from state initializers/updaters, which React may invoke more than
  // once and discard the result -> don't let a discarded promise's rejection
  // go unhandled (consumers awaiting `api` still get the rejection)
  api.catch(() => {});
  return api;
};

/**
 * Text to diagram (TTD) dialog
 */
const TTDDialogBase = withInternalFallback(
  "TTDDialogBase",
  ({
    tab,
    ...rest
  }: {
    tab: "text-to-diagram" | "mermaid";
  } & (
    | {
        onTextSubmit(
          props: TTTDDialog.OnTextSubmitProps,
        ): Promise<TTTDDialog.OnTextSubmitRetValue>;
        renderWelcomeScreen?: TTTDDialog.renderWelcomeScreen;
        renderWarning?: TTTDDialog.renderWarning;
        persistenceAdapter: TTDPersistenceAdapter;
      }
    | { __fallback: true }
  )) => {
    const app = useApp();

    const [mermaidToStudyBoardLib, setMermaidToStudyBoardLib] =
      useState<MermaidToStudyBoardLibProps>(() => ({
        status: "loading",
        api: loadMermaidToStudyBoardLib((api) => setLoadError(api)),
      }));

    // `api` (or one of the chunks it lazy-loads) failed to load, after the
    // retries if online
    const setLoadError = useCallback(
      (api: MermaidToStudyBoardLibProps["api"]) => {
        const reloadRequired = navigator.onLine;
        setMermaidToStudyBoardLib((prev) =>
          prev.api === api
            ? {
                ...prev,
                status: "error",
                reloadRequired: prev.reloadRequired || reloadRequired,
              }
            : prev,
        );
      },
      [],
    );

    const retryLoadingMermaidToStudyBoardLib = useCallback(() => {
      setMermaidToStudyBoardLib((prev) =>
        prev.status === "error"
          ? {
              ...prev,
              status: "loading",
              api: loadMermaidToStudyBoardLib(setLoadError),
            }
          : prev,
      );
    }, [setLoadError]);

    const { api: mermaidToStudyBoardLibApi } = mermaidToStudyBoardLib;
    useEffect(() => {
      const api = mermaidToStudyBoardLibApi;
      api.then(
        () => {
          setMermaidToStudyBoardLib((prev) =>
            prev.api === api
              ? { ...prev, status: "loaded", reloadRequired: false }
              : prev,
          );
        },
        (error: any) => {
          console.error("Failed to load mermaid-to-studyboard", error);
          setLoadError(api);
        },
      );
    }, [mermaidToStudyBoardLibApi, setLoadError]);

    // the lib chunk isn't precached, so a failed load is most likely due to
    // being offline -> retry automatically once we're back online
    useEffect(() => {
      if (mermaidToStudyBoardLib.status !== "error") {
        return;
      }
      return addEventListener(
        app.ownerWindow,
        "online",
        retryLoadingMermaidToStudyBoardLib,
      );
    }, [
      app,
      mermaidToStudyBoardLib.status,
      retryLoadingMermaidToStudyBoardLib,
    ]);

    return (
      <Dialog
        className="ttd-dialog"
        onCloseRequest={() => {
          app.setOpenDialog(null);
        }}
        size={1520}
        title={false}
        {...rest}
        autofocus={false}
      >
        <TTDDialogTabs dialog="ttd" tab={tab}>
          {"__fallback" in rest && rest.__fallback ? (
            <p className="dialog-mermaid-title">{t("mermaid.title")}</p>
          ) : (
            <TTDDialogTabTriggers>
              <TTDDialogTabTrigger tab="text-to-diagram">
                <div className="ttd-dialog-tab-trigger__content">
                  {t("labels.textToDiagram")}
                  <div className="ttd-dialog-tab-trigger__badge">
                    {t("chat.aiBeta")}
                  </div>
                </div>
              </TTDDialogTabTrigger>
              <TTDDialogTabTrigger tab="mermaid">
                {t("mermaid.label")}
              </TTDDialogTabTrigger>
            </TTDDialogTabTriggers>
          )}

          {!("__fallback" in rest) && (
            <TTDDialogTab className="ttd-dialog-content" tab="text-to-diagram">
              <TextToDiagram
                mermaidToStudyBoardLib={mermaidToStudyBoardLib}
                onRetryLoad={retryLoadingMermaidToStudyBoardLib}
                onTextSubmit={rest.onTextSubmit}
                renderWelcomeScreen={rest.renderWelcomeScreen}
                renderWarning={rest.renderWarning}
                persistenceAdapter={rest.persistenceAdapter}
              />
            </TTDDialogTab>
          )}
          <TTDDialogTab className="ttd-dialog-content" tab="mermaid">
            <MermaidToStudyBoard
              mermaidToStudyBoardLib={mermaidToStudyBoardLib}
              onRetryLoad={retryLoadingMermaidToStudyBoardLib}
              isActive={tab === "mermaid"}
            />
          </TTDDialogTab>
        </TTDDialogTabs>
      </Dialog>
    );
  },
);
