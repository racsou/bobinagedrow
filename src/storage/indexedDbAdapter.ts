import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AppSettings, StatorProject } from '../types/index.js';
import { createDefaultSettings } from '../engine/defaults.js';

interface StatorDesignerDB extends DBSchema {
  projects: {
    key: string;
    value: StatorProject;
    indexes: { 'by-updated': string };
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = 'stator-designer-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<StatorDesignerDB>> | null = null;

function getDb(): Promise<IDBPDatabase<StatorDesignerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<StatorDesignerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          const store = db.createObjectStore('projects', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      },
    });
  }
  return dbPromise;
}

export const indexedDbAdapter = {
  async listProjects(): Promise<StatorProject[]> {
    const db = await getDb();
    const all = await db.getAllFromIndex('projects', 'by-updated');
    return all.reverse();
  },

  async getProject(id: string): Promise<StatorProject | undefined> {
    const db = await getDb();
    return db.get('projects', id);
  },

  async saveProject(project: StatorProject): Promise<void> {
    const db = await getDb();
    await db.put('projects', project);
  },

  async deleteProject(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('projects', id);
  },

  async getActiveProjectId(): Promise<string | null> {
    const db = await getDb();
    const val = await db.get('meta', 'activeProjectId');
    return typeof val === 'string' ? val : null;
  },

  async setActiveProjectId(id: string): Promise<void> {
    const db = await getDb();
    await db.put('meta', id, 'activeProjectId');
  },

  async getSettings(): Promise<AppSettings> {
    const db = await getDb();
    const saved = await db.get('meta', 'appSettings');
    if (saved && typeof saved === 'object') {
      return { ...createDefaultSettings(), ...(saved as Partial<AppSettings>) };
    }
    return createDefaultSettings();
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    const db = await getDb();
    await db.put('meta', settings, 'appSettings');
  },
};
