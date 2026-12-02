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

test('clips: geluid uit speelt niets', async () => {
  let made = 0;
  const FakeAudio = function () { made++; this.play = () => Promise.resolve(); this.addEventListener = () => {}; };
  const fakeStore = { available: true, list: async () => [{ id: 1, name: 'a', group: 'both' }], get: async () => new Blob(['a']) };
  const player = createClipPlayer(fakeStore, { AudioCtor: FakeAudio });
  await player.refresh();
  setEnabled(false);
  await player.playRandom('joker');
  setEnabled(true);
  assertEqual(made, 0);
  assertEqual(player.count('joker'), 1);
  assertEqual(player.count('gokkast'), 1);
});
