/* The PowerPoint file uploaded in the app, kept in IndexedDB on this computer: it is too
   large for LocalStorage, and every window of the app reads it from there. Nothing is sent
   anywhere. DrawState only names it (SlidesUpload). */

const STORE = "files";
/** The file DrawState names is not on this computer any more. */
export class LostSlides extends Error {}

const settled = <T>(request: IDBRequest<T>) =>
  new Promise<T>((done, fail) => {
    request.onsuccess = () => done(request.result);
    request.onerror = () => fail(request.error);
  });
async function withStore(use: (store: IDBObjectStore) => Promise<void>) {
  const open = indexedDB.open("noel-slides", 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE);
  const db = await settled(open);
  try {
    const change = db.transaction(STORE, "readwrite");
    const saved = new Promise<void>((done, fail) => {
      change.oncomplete = () => done();
      change.onabort = () => fail(change.error);
    });
    await Promise.all([use(change.objectStore(STORE)), saved]);
  } finally {
    db.close();
  }
}

export const saveUpload = (id: string, data: ArrayBuffer) =>
  withStore(async (store) => void (await settled(store.put(data, id))));

export async function readUpload(id: string): Promise<ArrayBuffer> {
  let data: ArrayBuffer | undefined;
  await withStore(async (store) => {
    data = await settled<ArrayBuffer | undefined>(store.get(id));
  });
  if (!data) throw new LostSlides(id);
  return data;
}

/** Drops every file but this one. */
export const keepUpload = (id: string | undefined) =>
  withStore(async (store) => {
    for (const key of await settled(store.getAllKeys()))
      if (key !== id) store.delete(key);
  });
