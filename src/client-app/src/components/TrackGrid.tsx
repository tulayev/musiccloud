import { observer } from 'mobx-react-lite';
import { Link } from 'react-router-dom';
import { Track } from '../models';
import { useStore } from '../store/store';
import AddToPlayListButton from './AddToPlayListButton';
import Cover from './Cover';
import PlayButton from './PlayButton';

export default observer(function TrackGrid({tracks}: {tracks: Track[]}) {
  const {playerStore} = useStore();

  return (
    <div className="grid-view-container">
      {tracks.map(track => (
        <article 
          className={`grid-view-item ${playerStore.isCurrent(track.id) ? 'active' : ''}`} 
          key={track.id}
        >
          <div className="image_cover">
            <Link to={`/tracks/${track.id}`}>
              <Cover url={track.poster?.url} seed={track.id} alt={track.title} />
            </Link>
            <PlayButton track={track} list={tracks} />
          </div>
          <div className="grid-view-info">
            <div className="grid-view-text">
              <h3><Link to={`/tracks/${track.id}`} title={track.title}>{track.title}</Link></h3>
              <p title={track.author}>{track.author}</p>
            </div>
            <AddToPlayListButton track={track} />
          </div>
        </article>
      ))}
    </div>
  )
})
