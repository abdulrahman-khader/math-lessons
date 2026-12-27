/**
 * كشف جاهز محفوظ في الموقع مشفّرًا: يفتحه متصفح المعلم وحده.
 * المفتاح مشتق من معرّفات فصوله الثلاثة العشوائية، وهي في متصفحه (ونسخته الاحتياطية) لا في الموقع ولا في المستودع،
 * فمن يفتح الموقع من جهاز آخر لا يرى إلا نصًّا مشفّرًا. لا يُكتب في المستودع أي معرّف حقيقي.
 */
export interface Sealed {
  salt: string;
  it: number;
  /** مفتاح البيانات مغلّفًا بمفتاح كل صاحب: iv ثم النص */
  keys: string[];
  data: string;
}
type Bytes = Uint8Array;
const b64 = (b: Bytes) => btoa(Array.from(b, (x: number) => String.fromCharCode(x)).join(''));
const raw = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const rnd = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));
const aes = (k: Bytes) => crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']);
const lock = async (k: CryptoKey, d: Bytes) => {
  const iv = rnd(12);
  return b64(new Uint8Array([...iv, ...new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, d))]));
};
const open = async (k: CryptoKey, s: string): Promise<Bytes> => {
  const b = raw(s);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)));
};
const derive = async (ids: string[], salt: string, iterations: number) => {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode([...ids].sort().join('|')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: raw(salt), iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};

export async function seal(text: string, owners: string[][], it = 600000): Promise<Sealed> {
  const key = rnd(32);
  const salt = b64(rnd(16));
  const keys: string[] = [];
  for (const ids of owners) keys.push(await lock(await derive(ids, salt, it), key));
  return { salt, it, keys, data: await lock(await aes(key), new TextEncoder().encode(text)) };
}

/** النص إن كان بين المعرّفات ثلاثة تفتحه، وإلا null */
export async function unseal(s: Sealed, ids: string[]): Promise<string | null> {
  const all = [...new Set(ids)].slice(0, 7);
  for (let a = 0; a < all.length; a++)
    for (let b = a + 1; b < all.length; b++)
      for (let c = b + 1; c < all.length; c++) {
        const k = await derive([all[a], all[b], all[c]], s.salt, s.it);
        for (const w of s.keys) {
          const key = await open(k, w).catch(() => null);
          if (key) return new TextDecoder().decode(await open(await aes(key), s.data));
        }
      }
  return null;
}
