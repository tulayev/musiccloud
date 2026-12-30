import { makeAutoObservable, runInAction } from 'mobx';
import api from '../api';
import { PlayList, PlayListFormValues, Track } from '../models';

// create/update/delete/add/remove reject on failure; the API layer has already shown the error.
export default class PlayListStore {
  playLists: PlayList[] = [];
  playList: PlayList | undefined = undefined;
  loadingInitial = false;

  constructor() {
    makeAutoObservable(this);
  }

  loadPlayLists = async () => {
    this.loadingInitial = true;
    
    try {
      const playListsFromDb = await api.PlayLists.list();
      runInAction(() => this.playLists = playListsFromDb);
    } catch (err) {
      console.log(err);
    } finally {
      runInAction(() => this.loadingInitial = false);
    }
  }

  loadPlayListSingle = async (id: string) => {
    if (this.playList?.id !== id) {
      this.playList = undefined;
    }
    
    try {
      const playListFromDb = await api.PlayLists.details(id);
      runInAction(() => this.playList = playListFromDb);
    } catch (err) {
      console.log(err);
    }
  }

  createPlayList = async (playList: PlayListFormValues) => {
    await api.PlayLists.create(playList);
    runInAction(() => this.playLists.push({...playList, tracks: []}));
  }
  
  updatePlayList = async (playList: PlayListFormValues) => {
    await api.PlayLists.update(playList);
    this.patch(playList.id, p => p.name = playList.name);
  }

  deletePlayList = async (id: string) => {
    await api.PlayLists.delete(id);
    runInAction(() => this.playLists = this.playLists.filter(p => p.id !== id));
  }

  addTrack = async (playListId: string, track: Track) => {
    await api.PlayLists.addTrack({playListId, trackId: track.id});
    this.patch(playListId, p => p.tracks.push(track));
  }

  removeTrack = async (playListId: string, trackId: string) => {
    await api.PlayLists.removeTrack({playListId, trackId});
    this.patch(playListId, p => p.tracks = p.tracks.filter(t => t.id !== trackId));
  }

  reset = () => {
    this.playLists = [];
    this.playList = undefined;
  }

  // The same playlist can be loaded both in the list and on its own page.
  private patch = (id: string, change: (playList: PlayList) => void) => {
    runInAction(() => {
      this.playLists.filter(p => p.id === id).forEach(change);

      if (this.playList?.id === id) {
        change(this.playList);
      }
    });
  }
}
