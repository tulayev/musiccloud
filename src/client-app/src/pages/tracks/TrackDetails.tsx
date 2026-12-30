import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Spinner from '../../layout/Spinner';
import { observer } from 'mobx-react-lite';
import { useStore } from '../../store/store';
import Cover from '../../components/Cover';
import PlayButton from '../../components/PlayButton';
import TrackActions from './TrackActions';
import TrackDetailsChat from './TrackDetailsChat';

const TrackDetails = () => {
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const {trackStore} = useStore();
  const {loadTrackSingle, track} = trackStore;

  useEffect(() => {
    if (id) {
      loadTrackSingle(id);
    }
  }, [id, loadTrackSingle]);

  if (!track || track.id !== id)
    return <Spinner />

  return (
    <div className="track_details_container">
      <div className="details-header">
        <div className="details-cover">
          <Cover url={track.poster?.url} seed={track.id} alt={track.title} />
        </div>
        <div className="details-text">
          <h1>{track.title}</h1>
          <p>{track.author}</p>
          {track.genre && <p className="muted">Жанр: {track.genre}</p>}
          {track.uploader && <p className="muted">Загрузил(а): {track.uploader.displayName}</p>}
          {!track.audio && <p className="muted">Аудиофайл ещё не загружен</p>}
          <div className="details-actions">
            <PlayButton track={track} />
            <TrackActions track={track} onDeleted={() => navigate('/your-music', {replace: true})} />
          </div>
        </div>
      </div>

      <TrackDetailsChat trackId={track.id} />
    </div>
  )
}

export default observer(TrackDetails)
