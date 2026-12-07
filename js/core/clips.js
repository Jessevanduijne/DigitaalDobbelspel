// Eigen geluidsfragmenten: groeperen, bewaren in IndexedDB en willekeurig afspelen.
import { isEnabled, duck, getVolume, onEnabledChange, getContext } from './sound.js';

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

/** Laat bestanden weg die er al zijn (zelfde naam + grootte) of die dubbel gekozen zijn. */
export function filterNewFiles(picked, existing) {
  const seen = new Set((existing || []).map(f => `${f.name}|${f.size}`));
  const out = [];
  for (const f of picked || []) {
    const key = `${f.name}|${f.size}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(f);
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
      return safe(tx('readonly', s => s.getAll()).then(all => (all || []).map(({ id, name, group, added, blob }) => ({ id, name, group, added, size: blob ? blob.size : 0 }))), []);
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
// Via Web Audio (AudioBufferSource + GainNode): rustig in- en uitfaden werkt overal,
// ook op iPad/iPhone, en afspelen hangt niet af van een directe tik.
export const CLIP_PLAY_SECONDS = 10;
export const CLIP_FADE_SECONDS = 3;
const STOP_FADE_SECONDS = 0.8;

const fetchBytes = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.arrayBuffer(); });

/**
 * Speelt eigen fragmenten af, of de standaardmuziek van het thema (getDefaults) als er voor die groep geen eigen fragmenten zijn.
 */
export function createClipPlayer(store, { rng = Math.random, getAudioContext = getContext, playSeconds = CLIP_PLAY_SECONDS, fadeSeconds = CLIP_FADE_SECONDS, getDefaults = () => [], loadUrl = fetchBytes } = {}) {
  let metas = [];
  let lastId = null;
  let current = null; // { src, gain, ac, id, offset, startedAt, plannedEnd }
  let token = 0;
  const positions = new Map(); // id → seconde waar het nummer de volgende keer verder gaat
  const urlBytes = new Map();
  const urlBuffers = new Map();

  const ownFor = group => metas.filter(m => m.group === group || m.group === 'both');
  const poolFor = group => { const own = ownFor(group); return own.length ? own : getDefaults(); };

  function bytesFor(url) {
    if (!urlBytes.has(url)) {
      const p = loadUrl(url);
      urlBytes.set(url, p);
      p.catch(() => urlBytes.delete(url));
    }
    return urlBytes.get(url);
  }

  async function decode(meta, ac) {
    if (!meta.url) {
      const blob = await store.get(meta.id);
      return blob ? ac.decodeAudioData(await blob.arrayBuffer()) : null;
    }
    if (urlBuffers.has(meta.url)) return urlBuffers.get(meta.url);
    // decodeAudioData maakt de bytes onbruikbaar: geef een kopie mee
    const buffer = await ac.decodeAudioData((await bytesFor(meta.url)).slice(0));
    urlBuffers.set(meta.url, buffer);
    return buffer;
  }

  function stopCurrent(fade = STOP_FADE_SECONDS) {
    token++; // een nog ladend fragment niet meer starten
    if (!current) return;
    const { src, gain, ac, id, offset, startedAt, plannedEnd } = current;
    current = null;
    try {
      const t = ac.currentTime;
      if (id != null) positions.set(id, Math.min(plannedEnd, offset + (t - startedAt) + fade));
      gain.gain.cancelScheduledValues?.(t);
      gain.gain.setValueAtTime(gain.gain.value ?? getVolume(), t);
      gain.gain.linearRampToValueAtTime(0.0001, t + fade);
      src.stop(t + fade + 0.05);
    } catch { /* al gestopt */ }
    duck(false);
  }

  async function play(meta, { resume = false } = {}) {
    const ac = getAudioContext();
    if (!meta || !ac) return;
    const my = ++token;
    let buffer;
    try { buffer = await decode(meta, ac); }
    catch (e) { console.warn('Geluidje kon niet worden afgespeeld:', meta.name, e); return; }
    if (!buffer || my !== token || !isEnabled()) return;
    stopCurrent(0.3);
    token = my; // stopCurrent verhoogt token; dit fragment is de huidige
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = buffer;
    src.connect(gain).connect(ac.destination);
    const t = ac.currentTime;
    const vol = getVolume();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.15);
    // doorspelen waar het vorige keer stopte; bijna aan het eind begint het nummer weer vooraan
    const saved = resume ? positions.get(meta.id) || 0 : 0;
    const offset = saved < buffer.duration - fadeSeconds ? saved : 0;
    const plannedEnd = offset + playSeconds + fadeSeconds;
    const entry = { src, gain, ac, id: resume ? meta.id : null, offset, startedAt: t, plannedEnd };
    if (resume) positions.set(meta.id, plannedEnd);
    current = entry;
    src.onended = () => { if (current === entry) { current = null; duck(false); } };
    duck(true);
    src.start(t, offset); // eerst starten: stop() vóór start() geeft in browsers een fout
    if (buffer.duration - offset > playSeconds) {
      gain.gain.setValueAtTime(vol, t + playSeconds);
      gain.gain.linearRampToValueAtTime(0.0001, t + playSeconds + fadeSeconds);
      src.stop(t + playSeconds + fadeSeconds + 0.05);
    }
  }

  // geluid uit = ook een spelend fragment meteen (zacht) stoppen
  onEnabledChange(on => { if (!on) stopCurrent(); });

  return {
    async refresh() { metas = await store.list(); return metas; },
    list: () => metas.slice(),
    count: group => ownFor(group).length,
    /** Laadt de standaardmuziek alvast, zodat de eerste joker of draai niet hoeft te wachten. */
    warm() { getDefaults().forEach(m => bytesFor(m.url).catch(() => {})); },
    async playRandom(group) {
      if (!isEnabled()) return;
      const pick = pickNext(poolFor(group), lastId, rng);
      if (!pick) return;
      lastId = pick.id;
      await play(pick, { resume: true });
    },
    async preview(id) { await play(metas.find(m => m.id === id)); },
    stop: stopCurrent,
  };
}
