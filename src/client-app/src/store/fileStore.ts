import { makeAutoObservable, runInAction } from 'mobx';
import { toast } from 'react-toastify';
import api from '../api';
import { AppFile } from '../models';

export default class FileStore {
  audioFile: AppFile | undefined = undefined;
  imageFile: AppFile | undefined = undefined;
  uploadingAudio: boolean = false;
  uploadingImage: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  // Without this, files uploaded for one track would be attached to the next one too.
  reset = () => {
    this.audioFile = undefined;
    this.imageFile = undefined;
  }

  uploadAudio = async (file: Blob) => {
    this.uploadingAudio = true;
    
    try {
      const data = await api.Files.upload(file);
      runInAction(() => this.audioFile = data);
      toast.success('Аудиофайл загружен');
    } catch (err) {
      console.log(err);
      runInAction(() => this.audioFile = undefined);
    } finally {
      runInAction(() => this.uploadingAudio = false);
    }
  }

  uploadImage = async (file: Blob) => {
    this.uploadingImage = true;
    
    try {
      const data = await api.Files.upload(file);
      runInAction(() => this.imageFile = data);
      toast.success('Постер загружен');
    } catch (err) {
      console.log(err);
      runInAction(() => this.imageFile = undefined);
    } finally {
      runInAction(() => this.uploadingImage = false);
    }
  }
}
