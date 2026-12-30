import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from 'semantic-ui-react';
import Cover from '../../components/Cover';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../layout/Spinner';
import { useStore } from '../../store/store';
import PlayListActions from './PlayListActions';

const PlayListIndex = () => {
  const {playListStore, playerStore} = useStore();
  const {playLists, loadPlayLists, loadingInitial} = playListStore;

  useEffect(() => {
    loadPlayLists()
  }, [loadPlayLists])

  if (playLists.length === 0)
    return loadingInitial ? <Spinner /> : <EmptyState icon="list" text="У вас пока нет плейлистов" />

  return (
    <div className="grid-view-container"> 
      {playLists.map(playList => (
        <article className="grid-view-item" key={playList.id}>
          <div className="image_cover">
            <Link to={`/playlists/${playList.id}`}>
              <Cover 
                url={playList.tracks.find(t => t.poster)?.poster?.url} 
                seed={playList.id} 
                alt={playList.name} 
                icon="list" 
              />
            </Link>
            <button
              type="button"
              className="round-button"
              disabled={!playList.tracks.some(t => t.audio)}
              onClick={() => playerStore.playList(playList.tracks)}
              title="Слушать плейлист"
              aria-label={`Слушать плейлист: ${playList.name}`}
            >
              <Icon name="play" fitted />
            </button>
          </div>
          <div className="grid-view-info">
            <div className="grid-view-text">
              <h3><Link to={`/playlists/${playList.id}`} title={playList.name}>{playList.name}</Link></h3>
              <p>Треков: {playList.tracks.length}</p>
            </div>
            <PlayListActions playList={playList} />
          </div>
        </article>
      ))}
    </div>
  )
}

export default observer(PlayListIndex)
