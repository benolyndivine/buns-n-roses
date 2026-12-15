import { initializeApp, getApps, deleteApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { createDefaultCafeState, ensureAllFloorTables } from './data/floorPlan';

const CONFIG_STORAGE_KEY = 'bnr_firebase_config_v1';
const LOCAL_STATE_KEY = 'bnr_cafe_state_v2';
const CAFE_COLLECTION = 'cafes';
const CAFE_DOC_ID = 'buns-n-roses-main';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyADNReZ3ciuKqcYK2_g89FfNPo5yFAJ8xs',
  authDomain: 'buns-n-roses.firebaseapp.com',
  projectId: 'buns-n-roses',
  storageBucket: 'buns-n-roses.firebasestorage.app',
  messagingSenderId: '767011919256',
  appId: '1:767011919256:web:55ac4467e69bf0b41ec7ed',
};

function readEnvConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  if (!apiKey || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId,
  };
}

export function getSavedRuntimeConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.apiKey && parsed.projectId && parsed.appId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getActiveFirebaseConfig() {
  return getSavedRuntimeConfig() || readEnvConfig() || DEFAULT_FIREBASE_CONFIG;
}

export function saveRuntimeFirebaseConfig(config) {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearRuntimeFirebaseConfig() {
  localStorage.removeItem(CONFIG_STORAGE_KEY);
}

/**
 * Parses either raw JSON or a pasted JS firebaseConfig object snippet from Firebase Console.
 */
export function parseFirebaseSnippet(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) throw new Error('Paste your Firebase config object or JSON first.');

  // Try strict JSON first
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed.apiKey && parsed.projectId && parsed.appId) return parsed;
  } catch {
    // Fall through to JS object literal extraction
  }

  const keys = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];
  const result = {};
  for (const key of keys) {
    const regex = new RegExp(`${key}\\s*:\\s*["'\`]([^"'\`]+)["'\`]`);
    const match = trimmed.match(regex);
    if (match) result[key] = match[1].trim();
  }

  if (!result.apiKey || !result.projectId || !result.appId) {
    throw new Error('Could not find apiKey, projectId, and appId in the pasted config.');
  }
  return result;
}

let dbInstance = null;
let initializedSignature = null;

function getDb() {
  const cfg = getActiveFirebaseConfig();
  if (!cfg) return null;

  const sig = `${cfg.projectId}:${cfg.apiKey}`;
  if (dbInstance && initializedSignature === sig) {
    return dbInstance;
  }

  try {
    const existing = getApps();
    if (existing.length > 0 && initializedSignature !== sig) {
      // Re-init only if runtime config changed
      existing.forEach((a) => deleteApp(a).catch(() => {}));
      dbInstance = null;
    }

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
    try {
      dbInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      dbInstance = getFirestore(app);
    }
    initializedSignature = sig;
    return dbInstance;
  } catch (err) {
    console.error('Firebase init failed:', err);
    return null;
  }
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_STATE_KEY);
    if (!raw) return createDefaultCafeState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tables)) {
      return createDefaultCafeState();
    }
    return {
      ...parsed,
      tables: ensureAllFloorTables(parsed.tables),
      orderHistory: Array.isArray(parsed.orderHistory) ? parsed.orderHistory : [],
    };
  } catch {
    return createDefaultCafeState();
  }
}

function saveLocalState(state) {
  try {
    localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

let broadcastChannel = null;
function getChannel() {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel('bnr_cafe_sync');
  }
  return broadcastChannel;
}

export function subscribeCafeState(onData, onConnectionStatus) {
  const db = getDb();
  const channel = getChannel();

  // Always emit local snapshot immediately for instant first paint
  onData(loadLocalState());

  if (!db) {
    onConnectionStatus({
      mode: 'local',
      connected: false,
      label: 'Local Mode',
      detail: 'Connect Firebase in Settings for multi-device live sync',
    });

    const handleStorage = (e) => {
      if (e.key === LOCAL_STATE_KEY && e.newValue) {
        try {
          onData(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    const handleMessage = (e) => {
      if (e.data && Array.isArray(e.data.tables)) {
        onData(e.data);
      }
    };

    window.addEventListener('storage', handleStorage);
    channel?.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.removeEventListener('message', handleMessage);
    };
  }

  onConnectionStatus({
    mode: 'firebase',
    connected: true,
    label: 'Firebase Sync',
    detail: 'Connecting to Firestore…',
  });

  const docRef = doc(db, CAFE_COLLECTION, CAFE_DOC_ID);
  const unsub = onSnapshot(
    docRef,
    { includeMetadataChanges: true },
    (snap) => {
      if (!snap.exists()) {
        const seed = loadLocalState();
        setDoc(docRef, {
          ...seed,
          updatedAt: serverTimestamp(),
        }).catch((err) => {
          console.error('Failed to seed Firestore doc:', err);
        });
        onData(seed);
        return;
      }

      const data = snap.data();
      if (Array.isArray(data.tables)) {
        const cleanState = {
          tables: ensureAllFloorTables(data.tables),
          orderHistory: Array.isArray(data.orderHistory) ? data.orderHistory : [],
          version: data.version || 3,
          lastAction: data.lastAction || '',
        };
        saveLocalState(cleanState);
        onData(cleanState);
      }

      onConnectionStatus({
        mode: 'firebase',
        connected: !snap.metadata.fromCache,
        pendingWrites: snap.metadata.hasPendingWrites,
        label: snap.metadata.fromCache ? 'Firebase Offline Cache' : 'Firebase Live',
        detail: snap.metadata.fromCache
          ? 'Offline cached — will sync automatically when online'
          : 'Live sync across iPhone, Android, Tablet & Windows',
      });
    },
    (error) => {
      console.error('Firestore snapshot error:', error);
      onConnectionStatus({
        mode: 'error',
        connected: false,
        label: 'Sync Error',
        detail: error?.message || 'Check Firestore rules & Firebase config',
      });
    }
  );

  return () => {
    unsub();
  };
}

export async function persistCafeState(nextState) {
  saveLocalState(nextState);
  getChannel()?.postMessage(nextState);

  const db = getDb();
  if (!db) return { synced: false, mode: 'local' };

  const docRef = doc(db, CAFE_COLLECTION, CAFE_DOC_ID);
  await setDoc(docRef, {
    tables: nextState.tables,
    orderHistory: Array.isArray(nextState.orderHistory) ? nextState.orderHistory : [],
    version: nextState.version || 2,
    lastAction: nextState.lastAction || '',
    updatedAt: serverTimestamp(),
  });
  return { synced: true, mode: 'firebase' };
}
