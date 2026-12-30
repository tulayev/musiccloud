import { makeAutoObservable, observable } from 'mobx';

export default class ModalStore {
  body: JSX.Element | null = null;

  constructor() {
    // By reference: MobX must not turn React elements into observable proxies.
    makeAutoObservable(this, { body: observable.ref });
  }

  openModal = (content: JSX.Element) => {
    this.body = content;
  }

  closeModal = () => {
    this.body = null;
  }
}
