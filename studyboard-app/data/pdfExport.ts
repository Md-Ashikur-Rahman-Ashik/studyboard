import { THEME, exportScene } from "@studyboard/studyboard";
import { cleanAppStateForExport } from "@studyboard/studyboard/appState";
import { getNonDeletedElements } from "@studyboard/element";

import type { AppState, BinaryFiles } from "@studyboard/studyboard/types";

import type { StudyBoardElement } from "@studyboard/element/types";

import { buildPdf } from "./pdf";
import { createPageFrame, ensurePageFrames, getPageFrames } from "./pages";

import type { PdfJpegPage } from "./pdf";

/**
 * Render scale for PDF pages. A4 at 96 DPI is 794 x 1123 scene units, so
 * 2x gives 1588 x 2246 pixels (about 192 DPI on paper).
 */
const PDF_EXPORT_SCALE = 2;

export type PdfSceneSource = {
  name: string;
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState> | null | undefined;
  files?: BinaryFiles | null;
};

/**
 * Exports a scene as a PDF with one A4 page per page frame, in page order.
 * Each page is rendered with the scene's current theme and canvas background,
 * so the PDF matches what is shown in the editor.
 */
export const exportSceneToPdfBlob = async ({
  name,
  elements: rawElements,
  appState,
  files,
}: PdfSceneSource): Promise<Blob> => {
  let elements: readonly StudyBoardElement[] = ensurePageFrames(
    getNonDeletedElements(rawElements),
  );
  let pages = getPageFrames(elements);

  // An empty file still has one (blank) A4 page.
  if (!pages.length) {
    elements = [...elements, createPageFrame({ x: 0, y: 0, pageNumber: 1 })];
    pages = getPageFrames(elements);
  }

  const exportElements = getNonDeletedElements(elements);
  const exportAppState = cleanAppStateForExport(appState || {});
  // `cleanAppStateForExport` drops editor state such as `theme`, so read it
  // from the live app state. Colors are stored in light-theme terms and the
  // renderer converts them when the theme is dark.
  const theme = appState?.theme ?? THEME.LIGHT;
  const viewBackgroundColor = appState?.viewBackgroundColor;
  // JPEG has no transparency, so a transparent canvas falls back to white.
  const canvasBackgroundColor =
    typeof viewBackgroundColor === "string" &&
    viewBackgroundColor !== "transparent"
      ? viewBackgroundColor
      : "#ffffff";

  const pdfPages: PdfJpegPage[] = [];
  for (const page of pages) {
    const blob = await exportScene({
      type: "jpeg",
      data: {
        elements: exportElements,
        appState: exportAppState,
        files: files || {},
      },
      config: {
        exportingFrame: page,
        scale: PDF_EXPORT_SCALE,
        theme,
        canvasBackgroundColor,
        padding: 0,
      },
    });

    pdfPages.push({
      jpeg: new Uint8Array(await blob.arrayBuffer()),
      width: Math.max(1, Math.round(page.width * PDF_EXPORT_SCALE)),
      height: Math.max(1, Math.round(page.height * PDF_EXPORT_SCALE)),
    });
  }

  return buildPdf({ pages: pdfPages, title: name });
};

export const getPdfFileName = (name: string): string => {
  const safeName =
    (name || "").trim().replace(/[\\/:*?"<>|]+/g, "_") || "Untitled";
  return `${safeName}.pdf`;
};

export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Give the browser time to start the download before the URL is freed.
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

export const exportSceneToPdfAndDownload = async (
  source: PdfSceneSource,
): Promise<void> => {
  const blob = await exportSceneToPdfBlob(source);
  downloadBlob(blob, getPdfFileName(source.name));
};
