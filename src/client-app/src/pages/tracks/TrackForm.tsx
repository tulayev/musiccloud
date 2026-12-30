import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'semantic-ui-react';
import Spinner from '../../layout/Spinner';
import { useStore } from '../../store/store';
import { v4 as uuidv4 } from 'uuid';
import { Formik, Form } from 'formik';
import * as Yup from 'yup' ;
import EmptyState from '../../components/EmptyState';
import MyTextInput from '../../components/form/MyTextInput';
import MyFileInput from '../../components/form/MyFileInput';
import { TrackFormValues } from '../../models';

const validationSchema = Yup.object({
  title: Yup.string().trim().required('Поле название трека должно быть заполнено'),
  author: Yup.string().trim().required('Поле автор трека должно быть заполнено'),
  genre: Yup.string().trim().required('Поле жанр трека должно быть заполнено')
});

const TrackForm = () => {
  const {trackStore, fileStore, userStore} = useStore();
  const {createTrack, loadTrackSingle, updateTrack, track} = trackStore;
  const {audioFile, imageFile, uploadAudio, uploadImage, uploadingAudio, uploadingImage, reset} = fileStore;
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const [audioMissing, setAudioMissing] = useState(false);

  useEffect(() => {
    reset();

    if (id) {
      loadTrackSingle(id);
    }
  }, [id, loadTrackSingle, reset]);

  if (id && track?.id !== id)
    return <Spinner />

  if (id && track?.uploader?.username !== userStore.user?.username)
    return <EmptyState icon="lock" text="Изменять можно только свои треки" />

  const initialValues: TrackFormValues = {
    id: id ?? '',
    title: (id && track?.title) || '',
    author: (id && track?.author) || '',
    genre: (id && track?.genre) || ''
  };

  async function handleFormSubmit(values: TrackFormValues) {
    if (!id && !audioFile) {
      setAudioMissing(true);
      return;
    }

    // On edit, files that were not re-uploaded stay as they are.
    const newTrack = {
      ...values,
      id: id ?? uuidv4(),
      posterId: imageFile?.id,
      audioId: audioFile?.id
    };

    try {
      await (id ? updateTrack(newTrack) : createTrack(newTrack));
      navigate(`/tracks/${newTrack.id}`);
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <div className="form-page">
      <h1 className="page-heading">{id ? 'Изменить трек' : 'Загрузить трек'}</h1>
      <Formik 
        validationSchema={validationSchema} 
        initialValues={initialValues} 
        onSubmit={handleFormSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="ui form" autoComplete="off">
            <MyTextInput name="title" label="Название" placeholder="Название трека" />
            <MyTextInput name="author" label="Исполнитель" placeholder="Исполнитель" />
            <MyTextInput name="genre" label="Жанр" placeholder="Например, Rock" />
            <MyFileInput 
              name="audio" 
              label={id && track?.audio ? 'Заменить аудиофайл' : 'Аудиофайл'}
              accept=".mp3,.wav,.ogg,.m4a,.aac,.flac"
              icon="file audio outline"
              uploading={uploadingAudio}
              uploaded={!!audioFile}
              error={audioMissing && !audioFile && !uploadingAudio ? 'Загрузите аудиофайл' : undefined}
              onSelect={uploadAudio}
            />
            <MyFileInput 
              name="poster" 
              label={id && track?.poster ? 'Заменить постер' : 'Постер (необязательно)'}
              accept=".jpg,.jpeg,.png,.webp,.gif"
              icon="file image outline"
              uploading={uploadingImage}
              uploaded={!!imageFile}
              onSelect={uploadImage}
            />
            <div className="form-actions">
              <Button type="button" basic inverted content="Отмена" onClick={() => navigate(-1)} />
              <Button 
                disabled={isSubmitting || uploadingAudio || uploadingImage}
                loading={isSubmitting} 
                primary 
                type="submit" 
                content={id ? 'Сохранить' : 'Опубликовать'} 
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  )
}

export default observer(TrackForm)
