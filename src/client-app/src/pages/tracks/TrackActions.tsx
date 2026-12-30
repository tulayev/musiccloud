import { observer } from 'mobx-react-lite';
import { Link } from 'react-router-dom';
import { Icon } from 'semantic-ui-react';
import AddToPlayListButton from '../../components/AddToPlayListButton';
import ConfirmDialog from '../../components/modals/ConfirmDialog';
import { Track } from '../../models';
import { useStore } from '../../store/store';

interface Props {
  track: Track;
  onDeleted?: () => void;
}

/** "Add to playlist" for everyone, edit and delete for the uploader. */
export default observer(function TrackActions({track, onDeleted}: Props) {
  const {modalStore, trackStore, userStore} = useStore();
  const isOwner = !!userStore.user && userStore.user.username === track.uploader?.username;

  const confirmDelete = () => modalStore.openModal(
    <ConfirmDialog
      title="Удалить трек?"
      text={`«${track.title}» исчезнет и из всех плейлистов. Отменить удаление нельзя.`}
      onConfirm={async () => {
        await trackStore.deleteTrack(track.id);
        onDeleted?.();
      }}
    />
  );

  return (
    <>
      <AddToPlayListButton track={track} />
      {isOwner &&
        <>
          <Link 
            to={`/tracks/edit/${track.id}`} 
            className="icon-button" 
            title="Изменить" 
            aria-label={`Изменить: ${track.title}`}
          >
            <Icon name="pencil" fitted />
          </Link>
          <button 
            type="button" 
            className="icon-button danger" 
            onClick={confirmDelete} 
            title="Удалить" 
            aria-label={`Удалить: ${track.title}`}
          >
            <Icon name="trash" fitted />
          </button>
        </>
      }
    </>
  )
})
