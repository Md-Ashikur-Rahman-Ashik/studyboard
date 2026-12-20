import { createStore, get, set } from "idb-keyval";

import type { SavedChats } from "@studyboard/studyboard/components/TTDDialog/types";

import { STORAGE_KEYS } from "../app_constants";

import { migrateLegacyTTDChatsFromIndexedDB } from "./migrateLegacyStorage";

/**
 * IndexedDB adapter for TTD chat storage.
 * Implements TTDPersistenceAdapter interface.
 */
export class TTDIndexedDBAdapter {
  /** IndexedDB database name */
  private static idb_name = STORAGE_KEYS.IDB_TTD_CHATS;
  /** Store key for chat data */
  private static key = "ttdChats";

  private static store = createStore(
    `${TTDIndexedDBAdapter.idb_name}-db`,
    `${TTDIndexedDBAdapter.idb_name}-store`,
  );

  /**
   * Load saved chats from IndexedDB.
   * @returns Promise resolving to saved chats array (empty if none found)
   */
  static async loadChats(): Promise<SavedChats> {
    try {
      let data: SavedChats | undefined = await get<SavedChats>(
        TTDIndexedDBAdapter.key,
        TTDIndexedDBAdapter.store,
      );
      if (!data || data.length === 0) {
        const legacyData = await migrateLegacyTTDChatsFromIndexedDB();
        if (legacyData && legacyData.length > 0) {
          data = legacyData;
          await TTDIndexedDBAdapter.saveChats(data);
        }
      }
      return data || [];
    } catch (error) {
      console.warn("Failed to load TTD chats from IndexedDB:", error);
      return [];
    }
  }

  /**
   * Save chats to IndexedDB.
   * @param chats - The chats array to persist
   */
  static async saveChats(chats: SavedChats): Promise<void> {
    try {
      await set(TTDIndexedDBAdapter.key, chats, TTDIndexedDBAdapter.store);
    } catch (error) {
      console.warn("Failed to save TTD chats to IndexedDB:", error);
      throw error;
    }
  }
}
