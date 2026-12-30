import { Icon } from 'semantic-ui-react';
import ConfirmDialog from '../../components/modals/ConfirmDialog';
import { PlayList } from '../../models';
import { useStore } from '../../store/store';
import PlayListForm from './PlayListForm';

interface Props {
  playList: PlayList;
  onDeleted?: () => void;
}

export default function PlayListActions({playList, onDeleted}: Props) {
  const {modalStore, playListStore} = useStore();

  const confirmDelete = () => modalStore.openModal(
    <ConfirmDialog
      title="Удалить плейлист?"
      text={`Плейлист «${playList.name}» будет удалён. Сами треки останутся.`}
      onConfirm={async () => {
        await playListStore.deletePlayList(playList.id);
        onDeleted?.();
      }}
    />
  );

  return (
    <>
      <button 
        type="button" 
        className="icon-button" 
        onClick={() => modalStore.openModal(<PlayListForm playList={playList} />)} 
        title="Изменить" 
        aria-label={`Изменить плейлист: ${playList.name}`}
      >
        <Icon name="pencil" fitted />
      </button>
      <button 
        type="button" 
        className="icon-button danger" 
        onClick={confirmDelete} 
        title="Удалить" 
        aria-label={`Удалить плейлист: ${playList.name}`}
      >
        <Icon name="trash" fitted />
      </button>
    </>
  )
}
