import { test, assert, assertEqual } from './harness.js';
import { groupFiles, createClipStore, pickNext, createClipPlayer, AUDIO_EXT } from '../js/core/clips.js';
import { setEnabled } from '../js/core/sound.js';
import { lcg } from './logic.test.js';

test('clips: extensies', () => assertEqual(AUDIO_EXT, ['mp3', 'wav', 'm4a', 'aac', 'ogg']));
test('clips: groeperen via submappen', () => {
  const g = groupFiles([
    { name: 'a.mp3', relPath: 'Geluidjes/a.mp3' }, { name: 'b.wav', relPath: 'Geluidjes/Joker/b.wav' },
    { name: 'c.m4a', relPath: 'Geluidjes/gokkast/c.m4a' }, { name: 'notes.txt', relPath: 'Geluidjes/notes.txt' },
    { name: 'd.MP3', relPath: 'Geluidjes/extra/GOKKAST/d.MP3' },
  ]);
  assertEqual(g.both.map(f => f.name), ['a.mp3']);
  assertEqual(g.joker.map(f => f.name), ['b.wav']);
  assertEqual(g.gokkast.map(f => f.name), ['c.m4a', 'd.MP3']);
});
test('clips: losse bestanden zonder relPath → both', () => assertEqual(groupFiles([{ name: 'x.OGG', relPath: '' }]).both.length, 1));
test('clips: map heet joker zelf → joker', () => assertEqual(groupFiles([{ name: 'y.mp3', relPath: 'joker/y.mp3' }]).joker.length, 1));

test('clips: opslag toevoegen/tonen/verwijderen/wissen', async () => {
  const store = createClipStore('dds_clips_test_' + Date.now());
  assert(store.available !== false, 'IndexedDB niet beschikbaar');
  const id1 = await store.add(new Blob(['a'], { type: 'audio/wav' }), 'a.wav', 'joker');
  await store.add(new Blob(['b'], { type: 'audio/wav' }), 'b.wav', 'both');
  let list = await store.list();
  assertEqual(list.map(c => c.name).sort(), ['a.wav', 'b.wav']);
  assertEqual((await store.get(id1)).size, 1);
  await store.remove(id1);
  list = await store.list();
  assertEqual(list.map(c => c.name), ['b.wav']);
  await store.clear();
  assertEqual((await store.list()).length, 0);
  await store.destroy();
});

test('clips: pickNext nooit twee keer hetzelfde', () => {
  const pool = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const rng = lcg(11);
  let last = null;
  for (let i = 0; i < 50; i++) { const c = pickNext(pool, last, rng); assert(c.id !== last); last = c.id; }
  assertEqual(pickNext([{ id: 9 }], 9, rng).id, 9);
  assertEqual(pickNext([], null, rng), null);
});

export function fakeAudioCtx(duration = 18) {
  const calls = [];
  const param = name => ({ value: 1, setValueAtTime: (v, t) => calls.push([name + ':set', v, t]), linearRampToValueAtTime: (v, t) => calls.push([name + ':ramp', v, t]), cancelScheduledValues: () => calls.push([name + ':cancel']) });
  return {
    currentTime: 100, destination: {}, calls,
    decodeAudioData: async () => ({ duration }),
    createBufferSource() {
      // net als een echte browser: stop() vóór start() geeft een fout
      const src = { buffer: null, started: false, connect(n) { return n; }, onended: null,
        start(t, offset = 0) { src.started = true; calls.push(['start', t, offset]); },
        stop(t) { if (!src.started) throw new Error('InvalidStateError: stop zonder start'); calls.push(['stop', t]); } };
      return src;
    },
    createGain() { return { gain: param('gain'), connect(n) { return n; } }; },
  };
}
const fakeStore = { available: true, list: async () => [{ id: 1, name: 'a', group: 'both' }], get: async () => new Blob(['a']) };

test('clips: geluid uit speelt niets', async () => {
  const ac = fakeAudioCtx();
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  setEnabled(false);
  await player.playRandom('joker');
  setEnabled(true);
  assertEqual(ac.calls.filter(c => c[0] === 'start').length, 0);
  assertEqual(player.count('joker'), 1);
  assertEqual(player.count('gokkast'), 1);
});

test('clips: lang fragment speelt 10 seconden en faden dan 3 seconden uit', async () => {
  const ac = fakeAudioCtx(18);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  assert(ac.calls.some(c => c[0] === 'start' && c[1] === 100), 'niet gestart');
  assert(ac.calls.some(c => c[0] === 'gain:set' && Math.abs(c[2] - 110) < 0.01), 'geen fade-start op 10 s');
  assert(ac.calls.some(c => c[0] === 'gain:ramp' && c[1] < 0.01 && Math.abs(c[2] - 113) < 0.01), 'geen fade naar 0 op 13 s');
  assert(ac.calls.some(c => c[0] === 'stop' && c[1] >= 113 && c[1] < 113.2), 'niet gestopt na de fade');
});

test('clips: kort fragment speelt gewoon uit, zonder fade', async () => {
  const ac = fakeAudioCtx(6);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('gokkast');
  assertEqual(ac.calls.filter(c => (c[0] === 'gain:ramp' && c[1] < 0.01) || c[0] === 'stop').length, 0); // fade-in mag, geen fade-out/stop
});

test('clips: stop() fade rustig weg in plaats van abrupt', async () => {
  const ac = fakeAudioCtx(18);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  ac.calls.length = 0;
  ac.currentTime = 104;
  player.stop();
  assert(ac.calls.some(c => c[0] === 'gain:ramp' && c[1] < 0.01 && c[2] > 104.3 && c[2] <= 105.5), 'geen korte fade bij stop');
});

// ---- geen dubbele geluidjes bij opnieuw kiezen ----
import { filterNewFiles } from '../js/core/clips.js';
test('clips: opnieuw dezelfde map kiezen voegt alleen nieuwe toe (naam + grootte)', () => {
  const existing = [{ name: 'a.mp3', size: 400 }, { name: 'b.mp3', size: 500 }];
  const picked = [{ name: 'a.mp3', size: 400 }, { name: 'b.mp3', size: 999 }, { name: 'c.mp3', size: 300 }, { name: 'c.mp3', size: 300 }];
  assertEqual(filterNewFiles(picked, existing).map(f => `${f.name}:${f.size}`), ['b.mp3:999', 'c.mp3:300']);
});
test('clips: opslag geeft ook de grootte terug', async () => {
  const store = createClipStore('dds_clips_size_' + Date.now());
  await store.add(new Blob(['abc'], { type: 'audio/wav' }), 'a.wav', 'both');
  const list = await store.list();
  assertEqual(list[0].size, 3);
  await store.destroy();
});

// ---- gedeelde muziekkiezer (klaarzetten + spelregelboekje) ----
import { addClipFiles } from '../js/ui/clip-picker.js';
test('addClipFiles: voegt audio toe met de juiste groep, slaat dubbele en andere bestanden over', async () => {
  const saved = [];
  const store = { available: true, list: async () => [{ id: 1, name: 'oud.mp3', size: 10, group: 'both' }, ...saved], add: async (blob, name, group) => { saved.push({ id: saved.length + 2, name, size: blob.size, group }); } };
  let refreshed = 0;
  const ctx = { clipStore: store, clips: { refresh: async () => { refreshed++; return []; } } };
  const mk = (name, size, rel = '') => { const f = new File([new Uint8Array(size)], name); Object.defineProperty(f, 'webkitRelativePath', { value: rel }); return f; };
  const r = await addClipFiles([mk('oud.mp3', 10, 'Muziek/oud.mp3'), mk('a.mp3', 5, 'Muziek/joker/a.mp3'), mk('b.wav', 6, 'Muziek/b.wav'), mk('lees.txt', 3, 'Muziek/lees.txt')], ctx);
  assertEqual(r, { found: 3, added: 2, skipped: 1 });
  assertEqual(saved.map(c => `${c.name}:${c.group}`), ['a.mp3:joker', 'b.wav:both']);
  assertEqual(refreshed, 1);
});
test('addClipFiles: geen opslag beschikbaar → niets toegevoegd, geen fout', async () => {
  const r = await addClipFiles([new File([new Uint8Array(4)], 'x.mp3')], { clipStore: { available: false } });
  assertEqual(r, { found: 0, added: 0, skipped: 0, unavailable: true });
});

// ---- standaardmuziek van het thema ----
const emptyStore = { available: true, list: async () => [], get: async () => null };
const kerstMusic = () => [{ id: 'assets/audio/x.mp3', url: 'assets/audio/x.mp3', name: 'x', group: 'both' }];

test('clips: zonder eigen muziek speelt de standaardmuziek van het thema', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx();
  const loaded = [];
  const player = createClipPlayer(emptyStore, { getAudioContext: () => ac, getDefaults: kerstMusic, loadUrl: async url => { loaded.push(url); return new ArrayBuffer(4); } });
  await player.refresh();
  await player.playRandom('joker');
  await player.playRandom('gokkast');
  assertEqual(loaded, ['assets/audio/x.mp3']); // één keer geladen
  assertEqual(ac.calls.filter(c => c[0] === 'start').length, 2);
  assertEqual(player.count('joker'), 0); // count telt alleen eigen muziek
});

test('clips: eigen muziek gaat voor de standaardmuziek', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx();
  const loaded = [];
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac, getDefaults: kerstMusic, loadUrl: async url => { loaded.push(url); return new ArrayBuffer(4); } });
  await player.refresh();
  await player.playRandom('joker');
  assertEqual(loaded, []);
  assert(ac.calls.some(c => c[0] === 'start'), 'eigen muziek niet gestart');
});

test('clips: zonder eigen muziek en zonder standaardmuziek (Sint) speelt niets', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx();
  const player = createClipPlayer(emptyStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  assertEqual(ac.calls.filter(c => c[0] === 'start').length, 0);
});

// ---- doorspelen ----
const startOffsets = ac => ac.calls.filter(c => c[0] === 'start').map(c => c[2]);

test('clips: een lang nummer speelt de volgende keer verder waar het stopte', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx(60);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  ac.currentTime += 30; // fragment is uitgespeeld (10 s + 3 s uitfaden)
  await player.playRandom('gokkast');
  ac.currentTime += 30;
  await player.playRandom('joker');
  assertEqual(startOffsets(ac), [0, 13, 26]);
});

test('clips: eerder gestopt (overlay dicht) gaat verder vanaf dat punt', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx(60);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  ac.currentTime += 4;
  player.stop(); // 0,8 s uitfaden
  ac.currentTime += 10;
  await player.playRandom('joker');
  assertEqual(startOffsets(ac), [0, 4.8]);
});

test('clips: aan het eind van het nummer begint het weer vooraan', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx(30);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  for (let i = 0; i < 4; i++) { await player.playRandom('joker'); ac.currentTime += 30; }
  assertEqual(startOffsets(ac), [0, 13, 26, 0]); // de derde speelt de laatste 4 s, daarna weer vooraan
});

test('clips: voorbeeld afspelen begint altijd vooraan en verschuift de plek niet', async () => {
  setEnabled(true);
  const ac = fakeAudioCtx(60);
  const player = createClipPlayer(fakeStore, { getAudioContext: () => ac });
  await player.refresh();
  await player.playRandom('joker');
  ac.currentTime += 30;
  await player.preview(1);
  ac.currentTime += 30;
  await player.playRandom('joker');
  assertEqual(startOffsets(ac), [0, 0, 13]);
});
