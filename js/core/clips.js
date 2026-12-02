// Eigen geluidsfragmenten: groeperen, bewaren in IndexedDB en willekeurig afspelen.
import { isEnabled, duck, getVolume, onEnabledChange } from './sound.js';

export const AUDIO_EXT = ['mp3', 'wav', 'm4a', 'aac', 'ogg'];
const GROUPS = ['joker', 'gokkast'];

const extOf = name => (String(name).split('.').pop() || '').toLowerCase();
export const isAudioName = name => AUDIO_EXT.includes(extOf(name));

/** files: [{ name, relPath, ...rest }] → { joker, gokkast, both } (andere extensies vallen af). */
export function groupFiles(files) {
  const out = { joker: [], gokkast: [], both: [] };
  for (const f of files || []) {
    if (!isAudioName(f.name)) continue;
    const dirs = String(f.relPath || '').split(/[\\/]/).slice(0, -1).map(s => s.toLowerCase());
    const g = GROUPS.find(name => dirs.includes(name));
    out[g || 'both'].push(f);
  }
  return out;
}

export function pickNext(pool, lastId, rng = Math.random) {
  if (!pool.length) return null;
  if (pool.length === 1) return pool[0];
  const options = pool.filter(c => c.id !== lastId);
  return options[Math.floor(rng() * options.length)];
}

// ---------- opslag ----------
export function createClipStore(dbName = 'dds_clips') {
  const available = typeof indexedDB !== 'undefined';
  let dbp = null;
  function db() {
    if (!available) return Promise.reject(new Error('geen IndexedDB'));
    if (!dbp) {
      dbp = new Promise((resolve, reject) => {
        let req;
        try { req = indexedDB.open(dbName, 1); } catch (e) { reject(e); return; }
        req.onupgradeneeded = () => req.result.createObjectStore('clips', { keyPath: 'id', autoIncrement: true });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(new Error('geblokkeerd'));
      });
      dbp.catch(() => { dbp = null; });
    }
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(d => new Promise((resolve, reject) => {
      const t = d.transaction('clips', mode);
      const store = t.objectStore('clips');
      let result;
      const r = fn(store);
      if (r) r.onsuccess = () => { result = r.result; };
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    }));
  }
  const safe = (p, fallback) => p.catch(e => { console.warn('Geluidjes-opslag:', e); return fallback; });

  return {
    available,
    add(blob, name, group) {
      return safe(tx('readwrite', s => s.add({ blob, name, group: ['joker', 'gokkast'].includes(group) ? group : 'both', added: Date.now() })), null);
    },
    list() {
      return safe(tx('readonly', s => s.getAll()).then(all => (all || []).map(({ id, name, group, added }) => ({ id, name, group, added }))), []);
    },
    get(id) { return safe(tx('readonly', s => s.get(id)).then(r => r ? r.blob : null), null); },
    remove(id) { return safe(tx('readwrite', s => s.delete(id)), null); },
    clear() { return safe(tx('readwrite', s => s.clear()), null); },
    async destroy() {
      try { (await dbp)?.close(); } catch {}
      dbp = null;
      if (available) await new Promise(r => { const q = indexedDB.deleteDatabase(dbName); q.onsuccess = q.onerror = q.onblocked = () => r(); });
    },
  };
}

// ---------- afspelen ----------
export function createClipPlayer(store, { rng = Math.random, AudioCtor = typeof Audio !== 'undefined' ? Audio : null } = {}) {
  let metas = [];
  let lastId = null;
  let current = null;

  const poolFor = group => metas.filter(m => m.group === group || m.group === 'both');

  function stopCurrent() {
    if (!current) return;
    try { current.audio.pause(); } catch {}
    URL.revokeObjectURL?.(current.url);
    current = null;
    duck(false);
  }

  async function play(meta) {
    if (!meta || !AudioCtor) return;
    const blob = await store.get(meta.id);
    if (!blob) return;
    stopCurrent();
    const url = URL.createObjectURL(blob);
    const audio = new AudioCtor(url);
    try { audio.volume = getVolume(); } catch {}
    const entry = { audio, url };
    current = entry;
    const finish = () => { if (current === entry) { URL.revokeObjectURL?.(url); current = null; duck(false); } };
    audio.addEventListener?.('ended', finish);
    audio.addEventListener?.('error', finish);
    duck(true);
    try { await audio.play(); } catch { finish(); }
  }

  // geluid uit = ook een spelend fragment meteen stoppen
  onEnabledChange(on => { if (!on) stopCurrent(); });

  return {
    async refresh() { metas = await store.list(); return metas; },
    list: () => metas.slice(),
    count: group => poolFor(group).length,
    async playRandom(group) {
      if (!isEnabled()) return;
      const pick = pickNext(poolFor(group), lastId, rng);
      if (!pick) return;
      lastId = pick.id;
      await play(pick);
    },
    async preview(id) { await play(metas.find(m => m.id === id)); },
    stop: stopCurrent,
  };
}
