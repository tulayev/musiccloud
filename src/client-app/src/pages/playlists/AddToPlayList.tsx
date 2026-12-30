import { Form, Formik } from 'formik';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { Button, Header, Icon } from 'semantic-ui-react';
import { v4 as uuidv4 } from 'uuid';
import MyTextInput from '../../components/form/MyTextInput';
import { Track } from '../../models';
import { useStore } from '../../store/store';

export default observer(function AddToPlayList({track}: {track: Track}) {
  const {playListStore} = useStore();
  const {playLists, loadPlayLists, addTrack, removeTrack, createPlayList} = playListStore;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadPlayLists()
  }, [loadPlayLists]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);

    try {
      await action();
    } catch (err) {
      console.log(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header as="h2" content="Добавить в плейлист" subheader={`${track.author} — ${track.title}`} />

      <ul className="playlist-picker">
        {playLists.map(({id, name, tracks}) => {
          const added = tracks.some(t => t.id === track.id);

          return (
            <li key={id}>
              <button
                type="button"
                disabled={busy}
                aria-pressed={added}
                onClick={() => run(() => added ? removeTrack(id, track.id) : addTrack(id, track))}
              >
                <Icon name={added ? 'check circle' : 'circle outline'} color={added ? 'teal' : undefined} />
                <span>{name}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <Formik
        initialValues={{name: ''}}
        onSubmit={async ({name}, {resetForm}) => {
          const id = uuidv4();

          await run(async () => {
            await createPlayList({id, name: name.trim()});
            resetForm();
            await addTrack(id, track);
          });
        }}
      >
        {({values}) => (
          <Form className="ui form inline-form" autoComplete="off">
            <MyTextInput name="name" placeholder="Новый плейлист" />
            <Button 
              type="submit" 
              primary 
              icon="plus" 
              title="Создать и добавить" 
              aria-label="Создать и добавить" 
              disabled={busy || !values.name.trim()} 
            />
          </Form>
        )}
      </Formik>
    </>
  )
})
