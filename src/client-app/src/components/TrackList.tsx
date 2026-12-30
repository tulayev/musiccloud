import { observer } from 'mobx-react-lite';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Track } from '../models';
import { useStore } from '../store/store';
import Cover from './Cover';
import PlayButton from './PlayButton';

interface Props {
  tracks: Track[];
  actions?: (track: Track) => ReactNode;
}

export default observer(function TrackList({tracks, actions}: Props) {
  const {playerStore} = useStore();

  return (
    <ul className="track-list">
      {tracks.map(track => (
        <li 
          className={`track-row ${playerStore.isCurrent(track.id) ? 'active' : ''}`} 
          key={track.id}
        >
          <PlayButton track={track} list={tracks} />
          <div className="track-row-cover">
            <Cover url={track.poster?.url} seed={track.id} alt={track.title} />
          </div>
          <div className="track-row-text">
            <Link to={`/tracks/${track.id}`}>{track.title}</Link>
            <p>{track.author}</p>
          </div>
          <span className="track-row-genre">{track.genre}</span>
          <div className="track-row-actions">{actions?.(track)}</div>
        </li>
      ))}
    </ul>
  )
})
