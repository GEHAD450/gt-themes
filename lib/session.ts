/**
 * Staying signed in to the control panel. There is no server to remember a visitor, so what has
 * to outlive a refresh is the owner's GitHub token itself. It is kept in this browser only
 * (IndexedDB), encrypted with a key made non-extractable: the panel can use that key, nothing
 * can copy it out.
 *
 *   "stay signed in on this device"   until 30 days pass without a visit, or "sign out"
 *   without it                        until the tab is closed (a mark in sessionStorage must be there too)
 *
 * `lockId` names the password lock the visitor came in with: when the password is changed on
 * another device, the panel compares the two and asks for the new one.
 *
 * The device key (lib/admin.ts) is kept the same way, in a record of its own: it outlives signing
 * out and the thirty days, so that this device needs the password only. A device where the visitor
 * did not choose to stay signed in keeps nothing.
 */

export interface Session {
  token: string;
  /** The device key, "" for a visit opened by an old lock. */
  device: string;
  lockId: string;
  remember: boolean;
}

interface Kept {
  key: CryptoKey;
  iv: Uint8Array;
  data: ArrayBuffer;
  lockId: string;
  remember: boolean;
  until: number;
}

const BASE = 'gt-admin';
const STORE = 'session';
const ID = 'now';
const DEVICE = 'device';
const MARK = 'gt-admin-open';
const DAYS = 30;

const later = () => Date.now() + DAYS * 86_400_000;

/** One step in the browser's database. Rejects where there is none (some private windows). */
function base<T>(mode: IDBTransactionMode, step: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(BASE, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const deal = db.transaction(STORE, mode);
      const request = step(deal.objectStore(STORE));
      deal.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      deal.onerror = deal.onabort = () => {
        db.close();
        reject(deal.error);
      };
    };
  });
}

type Sealed = Pick<Kept, 'key' | 'iv' | 'data'>;

/** Text under a key made here and now, that this browser can use but nobody can copy out. */
async function seal(text: string): Promise<Sealed> {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { key, iv, data: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)) };
}

const unseal = async ({ key, iv, data }: Sealed): Promise<string> => new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, data));

/** Keeps the visitor signed in. A browser that cannot store it simply asks for the password next time. */
export async function keepSession({ token, device, lockId, remember }: Session): Promise<void> {
  try {
    const kept: Kept = { ...(await seal(JSON.stringify({ token, device }))), lockId, remember, until: later() };
    await base('readwrite', (store) => store.put(kept, ID));
    sessionStorage.setItem(MARK, '1');
    if (remember && device) {
      const known = await seal(device);
      await base('readwrite', (store) => store.put(known, DEVICE));
    } else if (!remember) {
      await base('readwrite', (store) => store.delete(DEVICE));
    }
  } catch {
    /* the panel still works for this visit */
  }
}

/** The device key of this browser, "" when it has none. */
export async function openDevice(): Promise<string> {
  try {
    const known = (await base('readonly', (store) => store.get(DEVICE))) as Sealed | undefined;
    return known ? await unseal(known) : '';
  } catch {
    return '';
  }
}

/** The session of this device, or null when there is none or its time is over. */
export async function openSession(): Promise<Session | null> {
  try {
    const kept = (await base('readonly', (store) => store.get(ID))) as Kept | undefined;
    if (!kept) return null;
    if (kept.until < Date.now() || (!kept.remember && sessionStorage.getItem(MARK) !== '1')) {
      await endSession();
      return null;
    }
    const text = await unseal(kept);
    let open = { token: text, device: '' };
    try {
      open = { device: '', ...(JSON.parse(text) as { token: string }) };
    } catch {
      /* a session kept before the device key existed: the token itself */
    }
    // every visit starts the thirty days again
    await base('readwrite', (store) => store.put({ ...kept, until: later() }, ID)).catch(() => undefined);
    return { ...open, lockId: kept.lockId, remember: kept.remember };
  } catch {
    return null;
  }
}

export async function endSession(): Promise<void> {
  try {
    sessionStorage.removeItem(MARK);
    await base('readwrite', (store) => store.delete(ID));
  } catch {
    /* nothing was kept */
  }
}
