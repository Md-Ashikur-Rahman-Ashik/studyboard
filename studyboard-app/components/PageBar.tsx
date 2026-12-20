import { CaptureUpdateAction } from "@studyboard/studyboard";
import {
  PlusIcon,
  chevronLeftIcon,
  chevronRight,
  downloadIcon,
} from "@studyboard/studyboard/components/icons";
import { useUIAppState } from "@studyboard/studyboard/context/ui-appState";
import { getNonDeletedElements } from "@studyboard/element";
import { useCallback, useEffect, useRef, useState } from "react";

import type { StudyBoardImperativeAPI } from "@studyboard/studyboard/types";

import type { StudyBoardElement } from "@studyboard/element/types";

import {
  createNextPageFrame,
  ensurePageFrames,
  focusPageFrame,
  getPageFrames,
} from "../data/pages";
import { exportSceneToPdfAndDownload, getPdfFileName } from "../data/pdfExport";

import "./PageBar.scss";

import type { PageFrame } from "../data/pages";

const samePageFrames = (a: readonly PageFrame[], b: readonly PageFrame[]) => {
  if (a.length !== b.length) {
    return false;
  }
  return a.every((page, index) => {
    const other = b[index];
    return (
      !!other &&
      page.id === other.id &&
      page.x === other.x &&
      page.y === other.y &&
      page.width === other.width &&
      page.height === other.height &&
      page.name === other.name
    );
  });
};

const getClosestPageIndex = (
  pages: readonly PageFrame[],
  centerX: number,
  centerY: number,
) => {
  let closestIndex = 0;
  let closestDistance = Infinity;
  pages.forEach((page, index) => {
    const dx = Math.max(page.x - centerX, 0, centerX - (page.x + page.width));
    const dy = Math.max(page.y - centerY, 0, centerY - (page.y + page.height));
    const distance = dx * dx + dy * dy;
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });
  return closestIndex;
};

export const PageBar = ({
  studyboardAPI,
  isCollaborating,
}: {
  studyboardAPI: StudyBoardImperativeAPI;
  isCollaborating: boolean;
}) => {
  const { zenModeEnabled } = useUIAppState();
  const [pages, setPages] = useState<PageFrame[]>(() =>
    getPageFrames(studyboardAPI.getSceneElements()),
  );
  const [currentPage, setCurrentPage] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const pagesRef = useRef(pages);
  const currentPageRef = useRef(0);
  const isCollaboratingRef = useRef(isCollaborating);
  isCollaboratingRef.current = isCollaborating;
  const isExportingRef = useRef(false);

  const updateCurrentPage = useCallback(() => {
    const currentPages = pagesRef.current;
    if (!currentPages.length) {
      if (currentPageRef.current !== 0) {
        currentPageRef.current = 0;
        setCurrentPage(0);
      }
      return;
    }
    const appState = studyboardAPI.getAppState();
    const zoom = appState.zoom.value || 1;
    const centerX = appState.width / 2 / zoom - appState.scrollX;
    const centerY = appState.height / 2 / zoom - appState.scrollY;
    const closestIndex = getClosestPageIndex(currentPages, centerX, centerY);
    if (currentPageRef.current !== closestIndex) {
      currentPageRef.current = closestIndex;
      setCurrentPage(closestIndex);
    }
  }, [studyboardAPI]);

  const syncPages = useCallback(
    (rawElements: readonly StudyBoardElement[]) => {
      const elements = getNonDeletedElements(rawElements);
      let nextPages = getPageFrames(elements);

      // Every file with content is made of A4 pages. A file that gets its
      // first content gets its first page here.
      if (!nextPages.length && !isCollaboratingRef.current) {
        const ensured = ensurePageFrames(elements);
        const ensuredPages = getPageFrames(ensured);
        if (ensuredPages.length) {
          studyboardAPI.updateScene({
            elements: ensured,
            captureUpdate: CaptureUpdateAction.NEVER,
          });
          nextPages = ensuredPages;
        }
      }

      if (!samePageFrames(pagesRef.current, nextPages)) {
        pagesRef.current = nextPages;
        setPages(nextPages);
      }
      updateCurrentPage();
    },
    [studyboardAPI, updateCurrentPage],
  );

  useEffect(() => {
    syncPages(studyboardAPI.getSceneElements());
    const unsubscribeChange = studyboardAPI.onChange((elements) => {
      syncPages(elements);
    });
    const unsubscribeScroll = studyboardAPI.onScrollChange(() => {
      updateCurrentPage();
    });
    return () => {
      unsubscribeChange();
      unsubscribeScroll();
    };
  }, [studyboardAPI, syncPages, updateCurrentPage]);

  const goToPage = (index: number) => {
    const page = pagesRef.current[index];
    if (!page) {
      return;
    }
    focusPageFrame(studyboardAPI, page, { animate: true });
    currentPageRef.current = index;
    setCurrentPage(index);
  };

  const handleAddPage = () => {
    if (isExporting || isCollaborating) {
      return;
    }
    const elements = ensurePageFrames(
      getNonDeletedElements(studyboardAPI.getSceneElements()),
    );
    const nextFrame = createNextPageFrame(getPageFrames(elements));
    const nextElements = [...elements, nextFrame];
    studyboardAPI.updateScene({
      elements: nextElements,
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });

    const nextPages = getPageFrames(nextElements);
    pagesRef.current = nextPages;
    setPages(nextPages);
    const nextIndex = Math.max(
      0,
      nextPages.findIndex((page) => page.id === nextFrame.id),
    );
    currentPageRef.current = nextIndex;
    setCurrentPage(nextIndex);

    // Wait for the scene update to apply before moving the viewport.
    window.setTimeout(() => {
      focusPageFrame(studyboardAPI, nextFrame, { animate: true });
    }, 0);
  };

  const handleDownloadPdf = async () => {
    if (isExportingRef.current) {
      return;
    }
    isExportingRef.current = true;
    setIsExporting(true);
    try {
      const name = studyboardAPI.getName() || "Untitled";
      await exportSceneToPdfAndDownload({
        name,
        elements: studyboardAPI.getSceneElements(),
        appState: studyboardAPI.getAppState(),
        files: studyboardAPI.getFiles(),
      });
    } catch (error: any) {
      console.error(error);
      studyboardAPI.setToast({
        message: error?.message || "Could not create the PDF.",
        closable: true,
        duration: 6000,
      });
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
    }
  };

  if (zenModeEnabled) {
    return null;
  }

  const pageCount = Math.max(pages.length, 1);
  const pageNumber = Math.min(currentPage + 1, pageCount);
  const fileName = studyboardAPI.getName() || "Untitled";

  return (
    <div className="PageBar" role="group" aria-label="Pages">
      <div className="PageBar__pages">
        <button
          type="button"
          className="PageBar__iconButton"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 0}
          aria-label="Previous page"
          title="Previous page"
        >
          {chevronLeftIcon}
        </button>
        <span className="PageBar__label" aria-live="polite">
          Page {pageNumber} of {pageCount}
        </span>
        <button
          type="button"
          className="PageBar__iconButton"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= pages.length - 1}
          aria-label="Next page"
          title="Next page"
        >
          {chevronRight}
        </button>
      </div>
      <span className="PageBar__divider" aria-hidden="true" />
      <button
        type="button"
        className="PageBar__action"
        onClick={handleAddPage}
        disabled={isExporting || isCollaborating}
        title={
          isCollaborating
            ? "Stop live collaboration to add pages."
            : "Add an A4 page"
        }
      >
        {PlusIcon}
        <span>Add page</span>
      </button>
      <a
        className="PageBar__action PageBar__download"
        href="#download-pdf"
        role="button"
        download={getPdfFileName(fileName)}
        aria-disabled={isExporting}
        title="Download this file as PDF"
        onClick={(event) => {
          event.preventDefault();
          if (isExporting) {
            return;
          }
          void handleDownloadPdf();
        }}
      >
        {downloadIcon}
        <span>{isExporting ? "Preparing PDF..." : "Download PDF"}</span>
      </a>
    </div>
  );
};
