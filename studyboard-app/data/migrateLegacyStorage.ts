import { createStore, del, get } from "idb-keyval";

import type { SavedChats } from "@studyboard/studyboard/components/TTDDialog/types";
import type { LibraryPersistedData } from "@studyboard/studyboard/data/library";

import { STORAGE_KEYS } from "../app_constants";

/**
 * Old Excalidraw localStorage keys and their StudyBoard names.
 *
 * These values are only used for migration. Do not use them for new data.
 */
const LEGACY_LOCAL_STORAGE_KEY_MAP: Record<string, string> = {
  excalidraw: STORAGE_KEYS.LOCAL_STORAGE_ELEMENTS,
  "excalidraw-state": STORAGE_KEYS.LOCAL_STORAGE_APP_STATE,
  "excalidraw-collab": STORAGE_KEYS.LOCAL_STORAGE_COLLAB,
  "excalidraw-theme": STORAGE_KEYS.LOCAL_STORAGE_THEME,
  "excalidraw-debug": STORAGE_KEYS.LOCAL_STORAGE_DEBUG,
  "excalidraw-library": STORAGE_KEYS.__LEGACY_LOCAL_STORAGE_LIBRARY,
  "excalidraw-oai-api-key": "studyboard-oai-api-key",
  "mermaid-to-excalidraw": "mermaid-to-studyboard",
  "excalidraw-minimap-announcement-dismissed":
    "studyboard-minimap-announcement-dismissed",
};

/**
 * Moves data saved by older Excalidraw builds to the StudyBoard keys.
 * Safe to call more than once.
 */
export const migrateLegacyLocalStorage = () => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    for (const [legacyKey, newKey] of Object.entries(
      LEGACY_LOCAL_STORAGE_KEY_MAP,
    )) {
      if (legacyKey === newKey) {
        continue;
      }
      const legacyValue = window.localStorage.getItem(legacyKey);
      if (legacyValue === null) {
        continue;
      }
      if (window.localStorage.getItem(newKey) === null) {
        window.localStorage.setItem(newKey, legacyValue);
      }
      window.localStorage.removeItem(legacyKey);
    }
  } catch (error: any) {
    console.error("Unable to migrate legacy local storage", error);
  }
};

const LEGACY_LIBRARY_IDB = {
  db: "excalidraw-library-db",
  store: "excalidraw-library-store",
  key: "libraryData",
} as const;

const LEGACY_TTD_CHATS_IDB = {
  db: "excalidraw-ttd-chats-db",
  store: "excalidraw-ttd-chats-store",
  key: "ttdChats",
} as const;

const migrateLegacyIDBValue = async <T>(
  legacy: typeof LEGACY_LIBRARY_IDB | typeof LEGACY_TTD_CHATS_IDB,
): Promise<T | null> => {
  try {
    const legacyStore = createStore(legacy.db, legacy.store);
    const value = await get<T>(legacy.key, legacyStore);
    if (value !== undefined && value !== null) {
      await del(legacy.key, legacyStore);
      return value;
    }
  } catch (error: any) {
    console.warn(`Unable to migrate legacy IndexedDB data`, error);
  }
  return null;
};

export const migrateLegacyLibraryFromIndexedDB = () =>
  migrateLegacyIDBValue<LibraryPersistedData>(LEGACY_LIBRARY_IDB);

export const migrateLegacyTTDChatsFromIndexedDB = () =>
  migrateLegacyIDBValue<SavedChats>(LEGACY_TTD_CHATS_IDB);
