import axios, { AxiosError, AxiosResponse } from 'axios';
import { toast } from 'react-toastify';
import { API_ORIGIN } from '../config';
import { User, UserFormValues } from '../models/user';
import { store } from '../store/store';
import history from '../utils/history';
import { AppFile, PlayList, PlayListFormValues, PlayListTrack, Track, TrackFormValues } from '../models';

axios.defaults.baseURL = `${API_ORIGIN}/api`;

axios.interceptors.request.use(config => {
  const token = store.commonStore.token;
  
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
})

// Always rejects, so callers can rely on "resolved" meaning "succeeded".
// Rejects with a list of messages for validation errors, otherwise with the original error.
axios.interceptors.response.use(undefined, (err: AxiosError) => {
  if (!err.response) {
    toast.error('Сервер недоступен');
    return Promise.reject(err);
  }

  const {status, config} = err.response;
  const data: any = err.response.data;
  
  switch (status) {
    case 400:
      if (typeof data === 'string') {
        toast.error(data);
      } else if (data?.errors) {
        if (config.method === 'get' && 'id' in data.errors) {
          history.replace('/not-found');
        }

        return Promise.reject(Object.values(data.errors).flat());
      }
      break;
    case 401:
      if (store.commonStore.token) {
        store.userStore.logout();
        toast.error('Сессия истекла, войдите снова');
      }
      break;
    case 404:
      history.replace('/not-found');
      break;
    case 413:
      toast.error('Файл слишком большой');
      break;
    case 500:
      store.commonStore.setServerError(data);
      history.replace('/server-error');
      break;
  }

  return Promise.reject(err);
});

const responseBody = <T> (response: AxiosResponse<T>) => response.data

const requests = {
  get: <T> (url: string) => axios.get<T>(url).then(responseBody),
  post: <T> (url: string, body: {}) => axios.post<T>(url, body).then(responseBody),
  put: <T> (url: string, body: {}) => axios.put<T>(url, body).then(responseBody),
  del: <T> (url: string) => axios.delete<T>(url).then(responseBody),
}

const Tracks = {
  list: () => requests.get<Track[]>('/tracks'),
  details: (id: string) => requests.get<Track>(`/tracks/${id}`),
  create: (track: TrackFormValues) => requests.post<void>('/tracks', track),
  update: (track: TrackFormValues) => requests.put<void>(`/tracks/${track.id}`, track),
  delete: (id: string) => requests.del<void>(`/tracks/${id}`),
}

const PlayLists = {
  list: () => requests.get<PlayList[]>('/playlists'),
  details: (id: string) => requests.get<PlayList>(`/playlists/${id}`),
  create: (playList: PlayListFormValues) => requests.post<void>('/playlists', playList),
  update: (playList: PlayListFormValues) => requests.put<void>(`/playlists/${playList.id}`, playList),
  delete: (id: string) => requests.del<void>(`/playlists/${id}`),
  addTrack: (playListTrack: PlayListTrack) => requests.post<void>('/playlists/addtoplaylist', playListTrack),
  removeTrack: ({playListId, trackId}: PlayListTrack) => requests.del<void>(`/playlists/${playListId}/tracks/${trackId}`),
}

const Account = {
    current: () => requests.get<User>('/account'),
    login: (user: UserFormValues) => requests.post<User>('/account/login', user),
    register: (user: UserFormValues) => requests.post<User>('/account/register', user),
}

const Files = {
  upload: (file: Blob) => {
    const formData = new FormData();
    formData.append('file', file);

    return requests.post<AppFile>('/files', formData);
  }
}

const endpoints = {
  Tracks,
  PlayLists,
  Account,
  Files,
}

export default endpoints;
