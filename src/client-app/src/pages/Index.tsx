import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import EmptyState from '../components/EmptyState';
import TrackGrid from '../components/TrackGrid';
import Spinner from '../layout/Spinner';
import { useStore } from '../store/store';

const Index = () => {
  const {trackStore} = useStore();
  const {loadTracks, tracks, loadingInitial} = trackStore;

  useEffect(() => {
    loadTracks()
  }, [loadTracks]);

  if (loadingInitial && tracks.length === 0) 
    return <Spinner />

  return (
    <>
      <h1 className="page-heading">Все треки</h1>
      {tracks.length > 0 
        ? <TrackGrid tracks={tracks} /> 
        : <EmptyState icon="music" text="Пока нет ни одного трека" />}
    </>
  )
}

export default observer(Index)
