// IndexedDB-backed screenshot store. Blobs never touch localStorage,
// so drafts stay tiny and quota is effectively unlimited.

const DB_NAME = "chrs-journal";
const DB_VERSION = 1;
const STORE = "images";

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(db, mode) {
  return db.transaction(STORE, mode).objectStore(STORE);
}

export async function putImage(blob) {
  const db = await openDb();
  const id = crypto.randomUUID();
  await new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").put({ id, blob, created: Date.now() });
    req.onsuccess = resolve;
    req.onerror = () => reject(req.error);
  });
  return id;
}

export async function getImage(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readonly").get(id);
    req.onsuccess = () => resolve(req.result?.blob ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteImage(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").delete(id);
    req.onsuccess = resolve;
    req.onerror = () => reject(req.error);
  });
}

export async function deleteImages(ids = []) {
  await Promise.all(ids.map((id) => deleteImage(id).catch(() => {})));
}

export async function clearAllImages() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = tx(db, "readwrite").clear();
    req.onsuccess = resolve;
    req.onerror = () => reject(req.error);
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function base64ToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

// For JSON backup export/import
export async function exportImages(ids = []) {
  const out = {};
  for (const id of ids) {
    const blob = await getImage(id);
    if (blob) out[id] = await blobToBase64(blob);
  }
  return out;
}

export async function importImages(map = {}) {
  const db = await openDb();
  for (const [id, dataUrl] of Object.entries(map)) {
    const blob = await base64ToBlob(dataUrl);
    await new Promise((resolve, reject) => {
      const req = tx(db, "readwrite").put({ id, blob, created: Date.now() });
      req.onsuccess = resolve;
      req.onerror = () => reject(req.error);
    });
  }
}
