import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { v4 as uuidv4 } from 'uuid';
import { PlayListFormValues } from '../../models';
import { useStore } from '../../store/store';
import { Button, Header } from 'semantic-ui-react';
import MyTextInput from '../../components/form/MyTextInput';

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Поле название плейлиста должно быть заполнено')
});

interface Props {
  /** Omit to create a new playlist. */
  playList?: PlayListFormValues;
}

export default function PlayListForm({playList}: Props) {
  const {playListStore, modalStore} = useStore();
  const {createPlayList, updatePlayList} = playListStore;

  async function handleFormSubmit({name}: {name: string}) {
    try {
      await (playList 
        ? updatePlayList({id: playList.id, name: name.trim()}) 
        : createPlayList({id: uuidv4(), name: name.trim()}));
      modalStore.closeModal();
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <Formik
      initialValues={{name: playList?.name ?? ''}}
      validationSchema={validationSchema}
      onSubmit={handleFormSubmit}
    >
      {({ isValid, isSubmitting, dirty }) => (
        <Form className="ui form" autoComplete="off">
          <Header as="h2" content={playList ? 'Изменить плейлист' : 'Новый плейлист'} />
          <MyTextInput name="name" placeholder="Название" />
          <div className="form-actions">
            <Button 
              disabled={isSubmitting || !dirty || !isValid}
              loading={isSubmitting} 
              type="submit" 
              content="Сохранить" 
              primary 
            />
          </div>
        </Form>
      )}
    </Formik> 
  )
}
