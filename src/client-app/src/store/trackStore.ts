import { makeAutoObservable, runInAction } from 'mobx';
import api from '../api';
import { Track, TrackFormValues } from '../models';
import { store } from './store';

// create/update/delete reject on failure; the API layer has already shown the error.
export default class TrackStore {
  tracks: Track[] = [];
  track: Track | undefined = undefined;
  loadingInitial = false;

  constructor() {
    makeAutoObservable(this);
  }

  loadTracks = async () => {
    this.setLoadingInitial(true);
    
    try {
      const tracksFromDb = await api.Tracks.list();
      runInAction(() => this.tracks = tracksFromDb);
    } catch (err) {
      console.log(err);
    } finally {
      this.setLoadingInitial(false);
    }
  }

  loadTrackSingle = async (id: string) => {
    if (this.track?.id !== id) {
      this.track = undefined;
    }
    
    try {
      const trackFromDb = await api.Tracks.details(id);
      
      runInAction(() => this.track = trackFromDb);
      store.playerStore.syncTrack(trackFromDb);

      return trackFromDb;
    } catch (err) {
      console.log(err);
    }
  }

  createTrack = (track: TrackFormValues) => api.Tracks.create(track);
  
  updateTrack = (track: TrackFormValues) => api.Tracks.update(track);

  deleteTrack = async (id: string) => {
    await api.Tracks.delete(id);

    runInAction(() => this.tracks = this.tracks.filter(t => t.id !== id));
    store.playerStore.removeTrack(id);
  }

  setLoadingInitial = (state: boolean) => {
    this.loadingInitial = state;
  }
}
