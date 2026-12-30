import { makeAutoObservable, runInAction } from 'mobx';
import api from '../api';
import { User, UserFormValues } from '../models'; 
import { store } from './store';

export default class UserStore {
  user: User | null = null;
    
  constructor() {
    makeAutoObservable(this);
  }

  get isLoggedIn() {
    return !!this.user;
  }

  login = async (credentials: UserFormValues) => this.signIn(await api.Account.login(credentials));

  register = async (credentials: UserFormValues) => this.signIn(await api.Account.register(credentials));

  logout = () => {
    store.commonStore.setToken(null);
    store.playListStore.reset();
    this.user = null;
  }

  getUser = async () => {
    try {
      const user = await api.Account.current();
      runInAction(() => this.user = user);
    } catch (error: any) {
      // The account behind the saved token no longer exists. Expired tokens (401) are handled by the API layer.
      if (error.response?.status === 400) {
        this.logout();
      }
    }
  }

  private signIn = (user: User) => {
    store.commonStore.setToken(user.token);
    this.user = user;
    store.modalStore.closeModal();
  }
}
