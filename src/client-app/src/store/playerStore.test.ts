import { Track } from '../models';
import PlayerStore from './playerStore';

class FakeAudio extends EventTarget {
  src = '';
  currentTime = 0;
  duration = 100;
  volume = 1;
  muted = false;
  load = () => {};
  removeAttribute = () => { this.src = ''; };
  play = () => { this.dispatchEvent(new Event('play')); return Promise.resolve(); };
  pause = () => { this.dispatchEvent(new Event('pause')); };
  emit = (event: string) => this.dispatchEvent(new Event(event));
}

const track = (id: string, hasAudio = true): Track => ({
  id,
  title: id,
  author: 'author',
  genre: 'genre',
  audio: hasAudio ? { id: 1, publicId: id, url: `https://cdn/${id}.mp3` } : null
});

const [a, b, c] = ['a', 'b', 'c'].map(id => track(id));
const list = [a, b, c];

let audio: FakeAudio;
let player: PlayerStore;

const create = () => new PlayerStore(audio as unknown as HTMLAudioElement);

beforeEach(() => {
  window.localStorage.clear();
  audio = new FakeAudio();
  player = create();
});

test('plays the chosen track, then pauses and resumes it', () => {
  player.playTrack(b, list);
  expect(audio.src).toBe('https://cdn/b.mp3');
  expect(player.playing).toBe(true);

  player.playTrack(b, list);
  expect(player.playing).toBe(false);

  player.toggle();
  expect(player.playing).toBe(true);
});

test('skips tracks without audio', () => {
  player.playList([track('x', false), a, track('y', false), b]);
  expect(player.queue.map(t => t.id)).toEqual(['a', 'b']);
});

test('next and prev load the matching source and wrap around', () => {
  player.playTrack(c, list);
  player.next();
  expect(audio.src).toBe('https://cdn/a.mp3');

  player.prev();
  expect(audio.src).toBe('https://cdn/c.mp3');
});

test('prev restarts a track that has been playing for a while', () => {
  player.playTrack(b, list);
  audio.emit('durationchange');
  audio.currentTime = 10;

  player.prev();
  expect(player.current?.id).toBe('b');
  expect(audio.currentTime).toBe(0);
});

test('at the end of the queue stops, or wraps with repeat all', () => {
  player.playTrack(c, list);
  audio.emit('ended');
  expect(player.current?.id).toBe('c');
  expect(player.playing).toBe(false);

  player.cycleRepeat();
  audio.emit('ended');
  expect(player.current?.id).toBe('a');
  expect(player.playing).toBe(true);
});

test('repeat one replays the same track, but next still advances', () => {
  player.playTrack(a, list);
  player.cycleRepeat();
  player.cycleRepeat();

  audio.emit('ended');
  expect(player.current?.id).toBe('a');

  player.next();
  expect(player.current?.id).toBe('b');
});

test('shuffle keeps the current track and every other one, and restores the order', () => {
  player.playTrack(b, list);

  player.toggleShuffle();
  expect(player.current?.id).toBe('b');
  expect(player.queue.map(t => t.id).sort()).toEqual(['a', 'b', 'c']);

  player.toggleShuffle();
  expect(player.queue.map(t => t.id)).toEqual(['a', 'b', 'c']);
  expect(player.index).toBe(1);
});

test('seek is limited to the track duration', () => {
  player.playTrack(a, list);
  audio.emit('durationchange');

  player.seek(500);
  expect(audio.currentTime).toBe(100);
});

test('volume unmutes and survives a reload', () => {
  player.toggleMute();
  player.setVolume(30);
  expect(audio.muted).toBe(false);

  audio = new FakeAudio();
  expect(create().volume).toBe(30);
  expect(audio.volume).toBeCloseTo(0.3);
});

test('removing tracks keeps playback consistent', () => {
  player.playTrack(b, list);

  player.removeTrack('a');
  expect(player.current?.id).toBe('b');

  player.removeTrack('b');
  expect(player.current?.id).toBe('c');
  expect(audio.src).toBe('https://cdn/c.mp3');

  player.removeTrack('c');
  expect(player.current).toBeUndefined();
  expect(player.playing).toBe(false);
});
