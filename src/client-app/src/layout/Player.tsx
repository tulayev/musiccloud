import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from 'semantic-ui-react';
import Cover from '../components/Cover';
import { useStore } from '../store/store';
import { formatTime } from '../utils/formatTime';

const repeatTitles = {
  off: 'Повтор выключен',
  all: 'Повтор всех треков',
  one: 'Повтор одного трека'
};

// The filled part of the slider is drawn by CSS from this variable.
const fill = (value: number, max: number) => 
  ({'--fill': `${max > 0 ? (value / max) * 100 : 0}%`}) as React.CSSProperties;

const PlaybackBar = observer(() => {
  const {playerStore} = useStore();
  const {currentTime, duration, seek} = playerStore;

  return (
    <div className="playback-bar">
      <span className="progress-time">{formatTime(currentTime)}</span>
      <input 
        type="range" 
        className="slider" 
        min={0} 
        max={duration || 1}
        step="any"
        value={Math.min(currentTime, duration || 1)}
        style={fill(currentTime, duration)}
        disabled={!duration}
        onChange={e => seek(Number(e.target.value))} 
        aria-label="Позиция воспроизведения"
        aria-valuetext={`${formatTime(currentTime)} из ${formatTime(duration)}`}
      />
      <span className="progress-time">{formatTime(duration)}</span>
    </div>
  )
})

const Queue = observer(({onClose}: {onClose: () => void}) => {
  const {playerStore} = useStore();
  const {queue, index, goTo} = playerStore;

  return (
    <section className="queue" aria-label="Очередь воспроизведения">
      <header>
        <h3>Очередь</h3>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть очередь">
          <Icon name="close" fitted />
        </button>
      </header>
      {queue.length === 0 && <p className="muted">Очередь пуста</p>}
      <ol>
        {queue.map((track, i) => (
          <li key={track.id}>
            <button 
              type="button" 
              className={i === index ? 'active' : ''} 
              onClick={() => i !== index && goTo(i)}
              aria-current={i === index}
            >
              <strong>{track.title}</strong>
              <span>{track.author}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
})

export default observer(function Player() {
  const {playerStore} = useStore();
  const {current, playing, shuffle, repeat, muted, volume} = playerStore;
  const [queueOpen, setQueueOpen] = useState(false);
  const silent = muted || volume === 0;

  useEffect(() => {
    // Space toggles playback unless the focused element uses the key itself.
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const usesSpace = target.closest('input:not([type=range]), textarea, select, button, a, [contenteditable], [role=dialog]');

      if (e.code === 'Space' && !e.repeat && !usesSpace && playerStore.current) {
        e.preventDefault();
        playerStore.toggle();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [playerStore]);

  return (
    <footer className="player" aria-label="Плеер">
      {queueOpen && <Queue onClose={() => setQueueOpen(false)} />}

      <div className="player-track">
        {current ?
          <>
            <div className="player-cover">
              <Cover url={current.poster?.url} seed={current.id} alt={current.title} />
            </div>
            <div className="player-text">
              <Link to={`/tracks/${current.id}`} className="track-name">{current.title}</Link>
              <span className="artist-name">{current.author}</span>
            </div>
          </> :
          <span className="muted">Выберите трек</span>
        }
      </div>

      <div className="player-center">
        <div className="player-buttons">
          <button 
            type="button" 
            className={`icon-button ${shuffle ? 'active' : ''}`} 
            onClick={playerStore.toggleShuffle} 
            title="Перемешать" 
            aria-label="Перемешать"
            aria-pressed={shuffle}
          >
            <Icon name="random" fitted />
          </button>
          <button 
            type="button" 
            className="icon-button" 
            onClick={playerStore.prev} 
            disabled={!current} 
            title="Предыдущий" 
            aria-label="Предыдущий трек"
          >
            <Icon name="step backward" fitted />
          </button>
          <button 
            type="button" 
            className="round-button" 
            onClick={playerStore.toggle} 
            disabled={!current} 
            title={playing ? 'Пауза' : 'Играть'} 
            aria-label={playing ? 'Пауза' : 'Играть'}
          >
            <Icon name={playing ? 'pause' : 'play'} fitted />
          </button>
          <button 
            type="button" 
            className="icon-button" 
            onClick={playerStore.next} 
            disabled={!current} 
            title="Следующий" 
            aria-label="Следующий трек"
          >
            <Icon name="step forward" fitted />
          </button>
          <button 
            type="button" 
            className={`icon-button repeat ${repeat !== 'off' ? 'active' : ''}`} 
            onClick={playerStore.cycleRepeat} 
            title={repeatTitles[repeat]} 
            aria-label={repeatTitles[repeat]}
          >
            <Icon name="repeat" fitted />
            {repeat === 'one' && <span className="badge">1</span>}
          </button>
        </div>
        <PlaybackBar />
      </div>

      <div className="player-right">
        <button 
          type="button" 
          className={`icon-button ${queueOpen ? 'active' : ''}`} 
          onClick={() => setQueueOpen(!queueOpen)} 
          title="Очередь" 
          aria-label="Очередь"
          aria-expanded={queueOpen}
        >
          <Icon name="list" fitted />
        </button>
        <button 
          type="button" 
          className="icon-button volume-button" 
          onClick={playerStore.toggleMute} 
          title={muted ? 'Включить звук' : 'Выключить звук'} 
          aria-label={muted ? 'Включить звук' : 'Выключить звук'}
        >
          <Icon name={silent ? 'volume off' : volume < 50 ? 'volume down' : 'volume up'} fitted />
        </button>
        <input 
          type="range" 
          className="slider volume-slider" 
          min={0} 
          max={100} 
          value={muted ? 0 : volume}
          style={fill(muted ? 0 : volume, 100)}
          onChange={e => playerStore.setVolume(Number(e.target.value))} 
          aria-label="Громкость"
        />
      </div>
    </footer>
  )
})
