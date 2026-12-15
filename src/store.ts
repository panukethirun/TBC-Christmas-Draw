import { useSyncExternalStore } from "react";
import { initialState, parseState, STORAGE_KEY } from "./domain";
import type { DrawState } from "./domain";

let state = initialState();
let storageError: string | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());
function read(): DrawState {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? parseState(raw) : initialState();
}
function sync() {
  try {
    state = read();
    storageError = null;
  } catch {
    storageError =
      "ไม่สามารถอ่านข้อมูลในเครื่องได้ ข้อมูลเดิมยังไม่ถูกเขียนทับ กรุณาสำรองข้อมูลก่อนรีเซ็ต";
  }
  notify();
}
sync();
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY || e.key === null) sync();
});
let queue: Promise<unknown> = Promise.resolve();
export async function transact(
  update: (s: DrawState) => DrawState,
  reset = false,
): Promise<void> {
  const execute = () => {
    let current: DrawState;
    try {
      current = reset ? initialState() : read();
    } catch {
      throw new Error("อ่านข้อมูลเดิมไม่ได้ กรุณาสำรองข้อมูลแล้วรีเซ็ต");
    }
    const next = update(current);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      throw new Error(
        "บันทึกข้อมูลไม่ได้ พื้นที่จัดเก็บอาจเต็มหรือถูกปิดใช้งาน กรุณาตรวจสอบเบราว์เซอร์",
      );
    }
    state = next;
    storageError = null;
    notify();
  };
  const run = () =>
    navigator.locks
      ? navigator.locks.request(STORAGE_KEY, execute)
      : Promise.resolve().then(execute);
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
}
export function useDrawState() {
  const s = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => state,
  );
  const error = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => storageError,
  );
  return { state: s, storageError: error };
}
