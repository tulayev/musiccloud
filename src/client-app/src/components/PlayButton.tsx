import { observer } from 'mobx-react-lite';
import { Icon } from 'semantic-ui-react';
import { Track } from '../models';
import { useStore } from '../store/store';

interface Props {
  track: Track;
  /** The list playback continues with. */
  list?: Track[];
}

export default observer(function PlayButton({track, list}: Props) {
  const {playerStore} = useStore();
  const isPlaying = playerStore.isCurrent(track.id) && playerStore.playing;
  const label = !track.audio ? 'Нет аудиофайла' : isPlaying ? 'Пауза' : 'Слушать';

  return (
    <button
      type="button"
      className="round-button"
      disabled={!track.audio}
      onClick={() => playerStore.playTrack(track, list)}
      title={label}
      aria-label={`${label}: ${track.title}`}
    >
      <Icon name={isPlaying ? 'pause' : 'play'} fitted />
    </button>
  )
})
