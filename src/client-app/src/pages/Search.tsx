import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Input } from 'semantic-ui-react';
import EmptyState from '../components/EmptyState';
import TrackGrid from '../components/TrackGrid';
import { useStore } from '../store/store';

const Search = () => {
  const {trackStore} = useStore();
  const {loadTracks, tracks, loadingInitial} = trackStore;
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  useEffect(() => {
    loadTracks()
  }, [loadTracks]);

  const found = tracks.filter(({title, author, genre}) => {
    const text = `${title} ${author} ${genre ?? ''}`.toLowerCase();
    return words.every(word => text.includes(word));
  });

  return (
    <>
      <h1 className="page-heading">Поиск</h1>
      <Input
        className="search-input"
        icon="search"
        iconPosition="left"
        placeholder="Название, исполнитель или жанр"
        aria-label="Поиск треков"
        value={query}
        onChange={(_, {value}) => setParams(value ? {q: value} : {}, {replace: true})}
        autoFocus
        fluid
      />
      {found.length > 0 
        ? <TrackGrid tracks={found} /> 
        : !loadingInitial && <EmptyState icon="search" text="Ничего не найдено" />}
    </>
  )
}

export default observer(Search)
