import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Icon } from 'semantic-ui-react';
import Cover from '../../components/Cover';
import EmptyState from '../../components/EmptyState';
import TrackList from '../../components/TrackList';
import Spinner from '../../layout/Spinner';
import { useStore } from '../../store/store';
import PlayListActions from './PlayListActions';

const PlayListDetails = () => {
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const {playListStore, playerStore} = useStore();
  const {playList, loadPlayListSingle, removeTrack} = playListStore;

  useEffect(() => {
    if (id) {
      loadPlayListSingle(id);
    }
  }, [id, loadPlayListSingle]);

  if (!playList || playList.id !== id)
    return <Spinner />

  return (
    <>
      <div className="details-header">
        <div className="details-cover">
          <Cover 
            url={playList.tracks.find(t => t.poster)?.poster?.url} 
            seed={playList.id} 
            alt={playList.name} 
            icon="list" 
          />
        </div>
        <div className="details-text">
          <h1>{playList.name}</h1>
          <p className="muted">Треков: {playList.tracks.length}</p>
          <div className="details-actions">
            <Button 
              primary 
              icon="play" 
              content="Слушать" 
              disabled={!playList.tracks.some(t => t.audio)}
              onClick={() => playerStore.playList(playList.tracks)} 
            />
            <PlayListActions 
              playList={playList} 
              onDeleted={() => navigate('/your-music', {replace: true})} 
            />
          </div>
        </div>
      </div>

      {playList.tracks.length > 0 ?
        <TrackList 
          tracks={playList.tracks} 
          actions={track => (
            <button 
              type="button" 
              className="icon-button danger" 
              onClick={() => removeTrack(playList.id, track.id).catch(err => console.log(err))} 
              title="Убрать из плейлиста" 
              aria-label={`Убрать из плейлиста: ${track.title}`}
            >
              <Icon name="minus circle" fitted />
            </button>
          )} 
        /> :
        <EmptyState icon="music" text="В плейлисте пока нет треков">
          <Button as={Link} to="/" primary content="Найти треки" />
        </EmptyState>
      }
    </>
  )
}

export default observer(PlayListDetails)
