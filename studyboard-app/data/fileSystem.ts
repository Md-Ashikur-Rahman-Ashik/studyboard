import {
  clearAppStateForLocalStorage,
  getDefaultAppState,
} from "@studyboard/studyboard/appState";
import {
  getNonDeletedElements,
  isInitializedImageElement,
} from "@studyboard/element";
import { createStore, del, entries, get, set, values } from "idb-keyval";
import { nanoid } from "nanoid";

import type { StudyBoardElement } from "@studyboard/element/types";
import type { AppState, BinaryFiles } from "@studyboard/studyboard/types";

import { ensurePageFrames, getPageFrames } from "./pages";

const SESSION_ACTIVE_FILE_KEY = "studyboard-active-file-id";
const LOCAL_ACTIVE_FILE_KEY = "studyboard-active-file-id-sync";

const LEGACY_SESSION_ACTIVE_FILE_KEY = "excalidraw-active-file-id";
const LEGACY_LOCAL_ACTIVE_FILE_KEY = "excalidraw-active-file-id-sync";

const DEFAULT_FILE_NAME = "Untitled";

// idb-keyval creates one store per database, so keep meta and content in
// separate databases.
const metaStore = createStore("studyboard-files-meta", "files-meta");
const contentStore = createStore("studyboard-files-content", "files-content");

const legacyMetaStore = createStore("excalidraw-files-meta", "files-meta");
const legacyContentStore = createStore("excalidraw-files-content", "files-content");

const migrateLegacyStorageValue = (
  storage: Storage | null,
  legacyKey: string,
  newKey: string,
) => {
  if (!storage) {
    return;
  }
  const legacyValue = storage.getItem(legacyKey);
  if (legacyValue === null) {
    return;
  }
  if (storage.getItem(newKey) === null) {
    storage.setItem(newKey, legacyValue);
  }
  storage.removeItem(legacyKey);
};

let legacyFilesMigration: Promise<void> | null = null;

const migrateLegacyFileStores = () => {
  legacyFilesMigration ??= (async () => {
    try {
      const legacyMetas = await entries<string, StudyBoardFileMeta>(legacyMetaStore);
      const legacyContents = await entries<string, StudyBoardFileContent>(
        legacyContentStore,
      );

      for (const [id, meta] of legacyMetas) {
        if ((await get(id, metaStore)) === undefined) {
          await set(id, meta, metaStore);
        }
        await del(id, legacyMetaStore);
      }
      for (const [id, content] of legacyContents) {
        if ((await get(id, contentStore)) === undefined) {
          await set(id, content, contentStore);
        }
        await del(id, legacyContentStore);
      }
    } catch (error: any) {
      console.warn("Unable to migrate legacy files from IndexedDB", error);
    }
  })();
  return legacyFilesMigration;
};

export type StudyBoardFileMeta = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  /** Number of A4 pages. Missing on files saved before pages existed. */
  pageCount?: number;
};

export type StudyBoardFileContent = {
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState>;
  files: BinaryFiles;
};

export type StudyBoardFile = StudyBoardFileMeta & StudyBoardFileContent;

export type StudyBoardSceneData = {
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState> | null;
  files?: BinaryFiles;
};

const getStorage = (storage: "session" | "local") => {
  try {
    return storage === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
};

try {
  migrateLegacyStorageValue(
    getStorage("session"),
    LEGACY_SESSION_ACTIVE_FILE_KEY,
    SESSION_ACTIVE_FILE_KEY,
  );
  migrateLegacyStorageValue(
    getStorage("local"),
    LEGACY_LOCAL_ACTIVE_FILE_KEY,
    LOCAL_ACTIVE_FILE_KEY,
  );
} catch {
  // ignore storage access issues
}

/**
 * Active file is per browser tab. Each tab can edit a different file without
 * overwriting another tab's file.
 */
export const getActiveFileId = (): string | null => {
  try {
    return getStorage("session")?.getItem(SESSION_ACTIVE_FILE_KEY) ?? null;
  } catch {
    return null;
  }
};

/** Last active file across tabs, used to only sync tabs editing the same file. */
export const getSyncedActiveFileId = (): string | null => {
  try {
    return getStorage("local")?.getItem(LOCAL_ACTIVE_FILE_KEY) ?? null;
  } catch {
    return null;
  }
};

export const setActiveFileId = (id: string | null) => {
  try {
    if (id) {
      getStorage("session")?.setItem(SESSION_ACTIVE_FILE_KEY, id);
      getStorage("local")?.setItem(LOCAL_ACTIVE_FILE_KEY, id);
    } else {
      getStorage("session")?.removeItem(SESSION_ACTIVE_FILE_KEY);
      getStorage("local")?.removeItem(LOCAL_ACTIVE_FILE_KEY);
    }
  } catch (error: any) {
    console.error(error);
  }
};

const filterUsedFiles = (
  elements: readonly StudyBoardElement[],
  files: BinaryFiles,
): BinaryFiles => {
  const nextFiles: BinaryFiles = {};
  for (const element of elements) {
    if (
      !element.isDeleted &&
      isInitializedImageElement(element) &&
      files[element.fileId]
    ) {
      nextFiles[element.fileId] = files[element.fileId];
    }
  }
  return nextFiles;
};

const createContent = ({
  elements,
  appState,
  files,
  name,
}: {
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState> | null;
  files?: BinaryFiles;
  name: string;
}): StudyBoardFileContent => {
  // Every file with content is made of A4 pages. Empty files stay empty.
  const nextElements = ensurePageFrames(getNonDeletedElements(elements));
  return {
    elements: nextElements,
    appState: clearAppStateForLocalStorage({
      ...getDefaultAppState(),
      ...(appState || {}),
      name,
    }),
    files: filterUsedFiles(nextElements, files || {}),
  };
};

const countPages = (elements: readonly StudyBoardElement[]) =>
  Math.max(1, getPageFrames(elements).length);

const makeUniqueName = (
  rawName: string,
  metas: StudyBoardFileMeta[],
): string => {
  const baseName = rawName.trim() || DEFAULT_FILE_NAME;
  const names = new Set(metas.map((meta) => meta.name));
  if (!names.has(baseName)) {
    return baseName;
  }
  let index = 2;
  while (names.has(`${baseName} ${index}`)) {
    index++;
  }
  return `${baseName} ${index}`;
};

export const listFiles = async (): Promise<StudyBoardFileMeta[]> => {
  await migrateLegacyFileStores();
  const metas = await values<StudyBoardFileMeta>(metaStore);
  return metas.sort((a, b) => b.updatedAt - a.updatedAt);
};

export const loadFile = async (id: string): Promise<StudyBoardFile | null> => {
  await migrateLegacyFileStores();
  const [meta, content] = await Promise.all([
    get<StudyBoardFileMeta>(id, metaStore),
    get<StudyBoardFileContent>(id, contentStore),
  ]);

  if (!meta) {
    return null;
  }

  return {
    ...meta,
    elements: content?.elements ?? [],
    appState: content?.appState ?? {},
    files: content?.files ?? {},
  };
};

const writeNewFile = async ({
  name,
  elements,
  appState,
  files,
}: {
  name: string;
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState> | null;
  files?: BinaryFiles;
}): Promise<StudyBoardFileMeta> => {
  const id = nanoid();
  const now = Date.now();
  const content = createContent({ elements, appState, files, name });
  const meta: StudyBoardFileMeta = {
    id,
    name,
    createdAt: now,
    updatedAt: now,
    pageCount: countPages(content.elements),
  };

  await set(id, content, contentStore);
  await set(id, meta, metaStore);

  return meta;
};

export const createFile = async (
  rawName?: string,
): Promise<StudyBoardFileMeta> => {
  const metas = await listFiles();
  const name = makeUniqueName(rawName || DEFAULT_FILE_NAME, metas);
  return writeNewFile({
    name,
    elements: [],
    appState: null,
  });
};

export const createFileFromScene = async ({
  name,
  elements,
  appState,
  files,
}: {
  name?: string;
  elements: readonly StudyBoardElement[];
  appState: Partial<AppState> | null;
  files?: BinaryFiles;
}): Promise<StudyBoardFileMeta> => {
  const metas = await listFiles();
  const fileName = makeUniqueName(
    name?.trim() || appState?.name?.trim() || DEFAULT_FILE_NAME,
    metas,
  );
  const meta = await writeNewFile({
    name: fileName,
    elements,
    appState,
    files,
  });
  setActiveFileId(meta.id);
  return meta;
};

let initInProgress: Promise<{
  files: StudyBoardFileMeta[];
  activeId: string;
}> | null = null;

export const initFileSystem = (
  initialScene: StudyBoardSceneData,
): Promise<{ files: StudyBoardFileMeta[]; activeId: string }> => {
  // React StrictMode runs the mount effect twice; reuse the first run so we
  // don't create two default files at the same time.
  if (initInProgress) {
    return initInProgress;
  }
  initInProgress = initFileSystemInner(initialScene).finally(() => {
    initInProgress = null;
  });
  return initInProgress;
};

const initFileSystemInner = async (
  initialScene: StudyBoardSceneData,
): Promise<{ files: StudyBoardFileMeta[]; activeId: string }> => {
  const metas = await listFiles();

  if (!metas.length) {
    const name = initialScene.appState?.name?.trim() || DEFAULT_FILE_NAME;
    const meta = await writeNewFile({
      name,
      elements: initialScene.elements,
      appState: initialScene.appState,
      files: initialScene.files,
    });
    setActiveFileId(meta.id);
    return { files: [meta], activeId: meta.id };
  }

  let activeId = getActiveFileId();
  if (!activeId || !metas.some((meta) => meta.id === activeId)) {
    activeId = metas[0].id;
    setActiveFileId(activeId);
  }

  const syncedActiveId = getSyncedActiveFileId();
  if (!syncedActiveId) {
    setActiveFileId(activeId);
  }

  return { files: metas, activeId };
};

export const saveFileScene = async (
  id: string,
  scene: StudyBoardSceneData,
): Promise<StudyBoardFileMeta | null> => {
  const existingMeta = await get<StudyBoardFileMeta>(id, metaStore);
  if (!existingMeta) {
    return null;
  }

  const name = scene.appState?.name?.trim() || existingMeta.name;
  const now = Date.now();
  const content = createContent({
    elements: scene.elements,
    appState: scene.appState,
    files: scene.files,
    name,
  });
  const meta: StudyBoardFileMeta = {
    ...existingMeta,
    name,
    updatedAt: now,
    pageCount: countPages(content.elements),
  };

  await set(id, content, contentStore);
  await set(id, meta, metaStore);

  return meta;
};

/**
 * Saves the current scene into the active file. The active file id is read
 * synchronously so a save that was scheduled just before switching files is
 * written to the file that was active when it was scheduled.
 */
export const saveActiveFile = async (
  elements: readonly StudyBoardElement[],
  appState: AppState,
  files: BinaryFiles,
): Promise<StudyBoardFileMeta | null> => {
  const activeId = getActiveFileId();
  if (!activeId) {
    return null;
  }
  return saveFileScene(activeId, { elements, appState, files });
};

export const renameFile = async (
  id: string,
  rawName: string,
): Promise<StudyBoardFileMeta | null> => {
  const name = rawName.trim();
  if (!name) {
    return null;
  }
  const meta = await get<StudyBoardFileMeta>(id, metaStore);
  if (!meta) {
    return null;
  }
  const nextMeta: StudyBoardFileMeta = {
    ...meta,
    name,
    updatedAt: Date.now(),
  };
  await set(id, nextMeta, metaStore);
  return nextMeta;
};

export const duplicateFile = async (
  id: string,
): Promise<StudyBoardFileMeta | null> => {
  const [meta, content, metas] = await Promise.all([
    get<StudyBoardFileMeta>(id, metaStore),
    get<StudyBoardFileContent>(id, contentStore),
    listFiles(),
  ]);

  if (!meta) {
    return null;
  }

  const name = makeUniqueName(`${meta.name} copy`, metas);
  const newId = nanoid();
  const now = Date.now();
  const nextContent = createContent({
    elements: content?.elements ?? [],
    appState: { ...(content?.appState ?? {}), name },
    files: content?.files ?? {},
    name,
  });
  const nextMeta: StudyBoardFileMeta = {
    id: newId,
    name,
    createdAt: now,
    updatedAt: now,
    pageCount: countPages(nextContent.elements),
  };

  await set(newId, nextContent, contentStore);
  await set(newId, nextMeta, metaStore);

  return nextMeta;
};

export const deleteFile = async (id: string): Promise<void> => {
  await Promise.all([del(id, metaStore), del(id, contentStore)]);
};
