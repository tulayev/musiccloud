import { makeAutoObservable, observable, runInAction } from 'mobx';
import { toast } from 'react-toastify';
import { mediaUrl } from '../config';
import { Track } from '../models';

export type RepeatMode = 'off' | 'all' | 'one';

const SETTINGS_KEY = 'player';
const RESTART_THRESHOLD_SECONDS = 3;

const isPlayable = (track: Track) => !!track.audio;

const shuffled = <T,>(items: T[]) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export default class PlayerStore {
  // "queue" is the order tracks are played in, "source" is the original order to return to when shuffle is off.
  queue: Track[] = [];
  source: Track[] = [];
  index = -1;
  playing = false;
  currentTime = 0;
  duration = 0;
  volume = 100;
  muted = false;
  shuffle = false;
  repeat: RepeatMode = 'off';

  constructor(private audio: HTMLAudioElement = new Audio()) {
    makeAutoObservable<this, 'audio'>(this, {
      audio: false,
      queue: observable.shallow,
      source: observable.shallow
    });

    this.restoreSettings();
    this.bindAudioEvents();
    this.bindMediaSession();
  }

  get current(): Track | undefined {
    return this.queue[this.index];
  }

  isCurrent = (trackId: string) => this.current?.id === trackId;

  /** Plays the track within the given list, or pauses/resumes it when it is already the current one. */
  playTrack = (track: Track, list: Track[] = [track]) => {
    if (this.isCurrent(track.id)) {
      this.toggle();
      return;
    }

    if (!isPlayable(track)) {
      toast.info('У этого трека нет аудиофайла');
      return;
    }

    this.source = list.filter(isPlayable);
    this.queue = this.shuffle
      ? [track, ...shuffled(this.source.filter(t => t.id !== track.id))]
      : this.source;
    this.goTo(this.queue.findIndex(t => t.id === track.id));
  }

  playList = (list: Track[]) => {
    const playable = list.filter(isPlayable);

    if (playable.length === 0) {
      toast.info('Нет треков для воспроизведения');
      return;
    }

    this.source = playable;
    this.queue = this.shuffle ? shuffled(playable) : playable;
    this.goTo(0);
  }

  goTo = (index: number) => {
    this.index = index;
    this.load();
    this.play();
  }

  play = () => {
    if (!this.current) {
      return;
    }

    // Failures to load are reported by the "error" event, AbortError just means the track was switched.
    this.audio.play()?.catch((err: DOMException) => {
      if (err.name !== 'AbortError') {
        console.error(err);
      }
    });
  }

  pause = () => this.audio.pause();

  toggle = () => this.playing ? this.pause() : this.play();

  next = () => {
    if (this.queue.length > 0) {
      this.goTo((this.index + 1) % this.queue.length);
    }
  }

  prev = () => {
    if (this.queue.length === 0) {
      return;
    }

    if (this.audio.currentTime > RESTART_THRESHOLD_SECONDS) {
      this.seek(0);
      return;
    }

    this.goTo((this.index - 1 + this.queue.length) % this.queue.length);
  }

  seek = (seconds: number) => {
    if (!this.current || !this.duration) {
      return;
    }

    const time = Math.min(Math.max(seconds, 0), this.duration);
    this.audio.currentTime = time;
    this.currentTime = time;
  }

  setVolume = (volume: number) => {
    this.volume = Math.min(Math.max(volume, 0), 100);
    this.muted = false;
    this.applyVolume();
    this.saveSettings();
  }

  toggleMute = () => {
    this.muted = !this.muted;
    this.applyVolume();
  }

  toggleShuffle = () => {
    const {current} = this;
    this.shuffle = !this.shuffle;
    this.saveSettings();

    if (!current) {
      return;
    }

    this.queue = this.shuffle
      ? [current, ...shuffled(this.source.filter(t => t.id !== current.id))]
      : this.source;
    this.index = this.queue.findIndex(t => t.id === current.id);
  }

  cycleRepeat = () => {
    this.repeat = this.repeat === 'off' ? 'all' : this.repeat === 'all' ? 'one' : 'off';
    this.saveSettings();
  }

  /** Drops a deleted track; moves on to the next one if it was playing. */
  removeTrack = (trackId: string) => {
    const position = this.queue.findIndex(t => t.id === trackId);

    if (position < 0) {
      return;
    }

    const wasCurrent = position === this.index;
    const wasPlaying = this.playing;

    this.queue = this.queue.filter(t => t.id !== trackId);
    this.source = this.source.filter(t => t.id !== trackId);

    if (!wasCurrent) {
      if (position < this.index) {
        this.index--;
      }
      return;
    }

    if (this.queue.length === 0) {
      this.stop();
      return;
    }

    this.index = position % this.queue.length;
    this.load();

    if (wasPlaying) {
      this.play();
    }
  }

  /** Picks up edits made to a queued track. */
  syncTrack = (track: Track) => {
    const old = this.queue.find(t => t.id === track.id);

    if (!old || !isPlayable(track)) {
      return;
    }

    const wasPlaying = this.playing;
    const replace = (t: Track) => t.id === track.id ? track : t;
    this.queue = this.queue.map(replace);
    this.source = this.source.map(replace);

    if (this.isCurrent(track.id)) {
      if (old.audio?.url !== track.audio?.url) {
        this.load();

        if (wasPlaying) {
          this.play();
        }
      } else {
        this.updateMediaMetadata();
      }
    }
  }

  stop = () => {
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.queue = [];
    this.source = [];
    this.index = -1;
    this.playing = false;
    this.currentTime = 0;
    this.duration = 0;
  }

  private load = () => {
    this.currentTime = 0;
    this.duration = 0;
    this.audio.src = mediaUrl(this.current!.audio!.url);
    this.audio.load();
    this.updateMediaMetadata();
  }

  private handleEnded = () => {
    if (this.repeat === 'one') {
      this.seek(0);
      this.play();
    } else if (this.repeat === 'all' || this.index < this.queue.length - 1) {
      this.next();
    } else {
      this.playing = false;
    }
  }

  private bindAudioEvents = () => {
    const on = (event: string, handler: () => void) => 
      this.audio.addEventListener(event, () => runInAction(handler));

    on('play', () => this.playing = true);
    on('pause', () => this.playing = false);
    on('timeupdate', () => this.currentTime = this.audio.currentTime);
    on('durationchange', () => 
      this.duration = Number.isFinite(this.audio.duration) ? this.audio.duration : 0);
    on('ended', this.handleEnded);
    on('error', () => {
      if (this.current) {
        this.playing = false;
        toast.error(`Не удалось воспроизвести «${this.current.title}»`);
      }
    });
  }

  // Hardware media keys and the OS "now playing" widget.
  private bindMediaSession = () => {
    if (!('mediaSession' in navigator)) {
      return;
    }

    navigator.mediaSession.setActionHandler('play', this.play);
    navigator.mediaSession.setActionHandler('pause', this.pause);
    navigator.mediaSession.setActionHandler('previoustrack', this.prev);
    navigator.mediaSession.setActionHandler('nexttrack', this.next);
  }

  private updateMediaMetadata = () => {
    const {current} = this;

    if ('mediaSession' in navigator && current) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title,
        artist: current.author,
        artwork: current.poster ? [{ src: mediaUrl(current.poster.url) }] : []
      });
    }
  }

  private applyVolume = () => {
    this.audio.volume = this.volume / 100;
    this.audio.muted = this.muted;
  }

  private saveSettings = () => {
    const {volume, shuffle, repeat} = this;
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({volume, shuffle, repeat}));
  }

  private restoreSettings = () => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || '{}');

      if (typeof saved.volume === 'number') {
        this.volume = Math.min(Math.max(saved.volume, 0), 100);
      }
      this.shuffle = saved.shuffle === true;
      this.repeat = ['all', 'one'].includes(saved.repeat) ? saved.repeat : 'off';
    } catch {
      // Broken saved settings: keep the defaults.
    }

    this.applyVolume();
  }
}
