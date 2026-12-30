import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'semantic-ui-react';
import EmptyState from '../components/EmptyState';
import TrackList from '../components/TrackList';
import { useStore } from '../store/store';
import PlayListForm from './playlists/PlayListForm';
import PlayListIndex from './playlists/PlayListIndex';
import TrackActions from './tracks/TrackActions';

export default observer(function YourMusic() {
  const {modalStore, trackStore, userStore} = useStore();
  const {tracks, loadTracks, loadingInitial} = trackStore;
  const ownTracks = tracks.filter(t => t.uploader?.username === userStore.user?.username);

  useEffect(() => {
    loadTracks()
  }, [loadTracks]);

  return (
    <>
      <section>
        <div className="section-header">
          <h1>Ваши плейлисты</h1>
          <Button 
            primary
            icon="plus"
            content="Создать плейлист"
            onClick={() => modalStore.openModal(<PlayListForm />)} 
          />
        </div>
        <PlayListIndex />
      </section>

      <section>
        <div className="section-header">
          <h1>Ваши треки</h1>
          <Button as={Link} to="/upload" primary icon="cloud upload" content="Загрузить трек" />
        </div>
        {ownTracks.length > 0 
          ? <TrackList tracks={ownTracks} actions={track => <TrackActions track={track} />} />
          : !loadingInitial && <EmptyState icon="music" text="Вы ещё не загрузили ни одного трека" />}
      </section>
    </>
  )
})
