/**
 * IndexedDB storage engine for caching custom user audio/music tracks.
 * Allows storing large MP3/WAV/OGG/AAC files safely without hitting localStorage limits.
 */

export interface CachedTrack {
  id: string;
  name: string;
  size: number;
  type: string;
  blob: Blob;
  duration?: number;
  createdAt: string;
}

const DB_NAME = 'HabitMasterAudioCacheDB';
const DB_VERSION = 1;
const STORE_NAME = 'audio_tracks';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveTrackToCache(file: File | Blob, customName?: string): Promise<CachedTrack> {
  const db = await openDB();
  const id = 'custom-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
  const name = customName || (file instanceof File ? file.name.replace(/\.[^/.]+$/, "") : 'Lagu Kustom');
  
  const track: CachedTrack = {
    id,
    name,
    size: file.size,
    type: file.type || 'audio/mpeg',
    blob: file,
    createdAt: new Date().toISOString()
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(track);

    req.onsuccess = () => resolve(track);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllCachedTracks(): Promise<CachedTrack[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (error) {
    console.error('Failed to get cached tracks:', error);
    return [];
  }
}

export async function getTrackBlobFromCache(id: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);

      req.onsuccess = () => {
        if (req.result && req.result.blob) {
          resolve(req.result.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteTrackFromCache(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
