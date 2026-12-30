import { observer } from 'mobx-react-lite';
import { Icon } from 'semantic-ui-react';
import { Track } from '../models';
import LoginForm from '../pages/auth/LoginForm';
import AddToPlayList from '../pages/playlists/AddToPlayList';
import { useStore } from '../store/store';

export default observer(function AddToPlayListButton({track}: {track: Track}) {
  const {modalStore, userStore} = useStore();

  return (
    <button
      type="button"
      className="icon-button"
      onClick={() => modalStore.openModal(
        userStore.isLoggedIn ? <AddToPlayList track={track} /> : <LoginForm />
      )}
      title="Добавить в плейлист"
      aria-label={`Добавить в плейлист: ${track.title}`}
    >
      <Icon name="plus" fitted />
    </button>
  )
})
