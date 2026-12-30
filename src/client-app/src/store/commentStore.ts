import { makeAutoObservable, observable, runInAction } from 'mobx';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { toast } from 'react-toastify';
import { API_ORIGIN } from '../config';
import { ChatComment } from '../models';
import { store } from './store';

export default class CommentStore {
  comments: ChatComment[] = [];
  trackId: string | null = null;
  hubConnection: HubConnection | null = null;

  constructor() {
    makeAutoObservable(this, { hubConnection: observable.ref });
  }

  connect = (trackId: string) => {
    const connection = new HubConnectionBuilder()
      .withUrl(`${API_ORIGIN}/chat?trackId=${trackId}`, {
        accessTokenFactory: () => store.commonStore.token ?? ''
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    // The server sends the whole list on every (re)connect.
    connection.on('LoadComments', (comments: ChatComment[]) => 
      runInAction(() => this.comments = comments));
    connection.on('ReceiveComment', (comment: ChatComment) => 
      runInAction(() => this.comments.push(comment)));
    connection.on('DeleteComment', (id: number) => 
      runInAction(() => this.comments = this.comments.filter(c => c.id !== id)));

    this.trackId = trackId;
    this.hubConnection = connection;

    connection.start().catch(error => console.log(error));
  }

  disconnect = () => {
    this.hubConnection?.stop().catch(error => console.log(error));
    this.hubConnection = null;
    this.trackId = null;
    this.comments = [];
  }

  addComment = (body: string) => 
    this.invoke('SendComment', 'Не удалось отправить комментарий', this.trackId, body);

  deleteComment = (id: number) => 
    this.invoke('DeleteComment', 'Не удалось удалить комментарий', id);

  /** Resolves to whether the call succeeded. */
  private invoke = async (method: string, errorMessage: string, ...args: unknown[]) => {
    try {
      if (!this.hubConnection) {
        throw new Error('Not connected');
      }

      await this.hubConnection.invoke(method, ...args);
      return true;
    } catch (error) {
      console.log(error);
      toast.error(errorMessage);
      return false;
    }
  }
}
