import { Form, Formik } from 'formik';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { Button, Comment, Icon } from 'semantic-ui-react';
import * as Yup from 'yup';
import MyTextArea from '../../components/form/MyTextArea';
import { mediaUrl } from '../../config';
import { useStore } from '../../store/store';
import LoginForm from '../auth/LoginForm';

interface Props {
    trackId: string;
}

const validationSchema = Yup.object({
  body: Yup.string().trim().required('Введите текст комментария')
});

export default observer(function TrackDetailsChat({trackId}: Props) {
  const {commentStore, modalStore, userStore} = useStore();
  const username = userStore.user?.username;

  // Reconnects on login/logout: the connection is authenticated when it opens.
  useEffect(() => {
    commentStore.connect(trackId);

    return () => commentStore.disconnect();
  }, [commentStore, trackId, username]);

  return (
    <section className="comments">
      <h2>Комментарии</h2>

      {commentStore.comments.length === 0 && <p className="muted">Комментариев пока нет</p>}

      <Comment.Group>
        {commentStore.comments.map(comment => (
          <Comment key={comment.id}>
            <Comment.Avatar src={comment.image ? mediaUrl(comment.image) : '/assets/images/avatar.png'} />
            <Comment.Content>
              <Comment.Author as="span">{comment.displayName}</Comment.Author>
              <Comment.Metadata>
                {new Date(comment.createdAtUtc).toLocaleString('ru-RU', {dateStyle: 'medium', timeStyle: 'short'})}
              </Comment.Metadata>
              {username === comment.username &&
                <button 
                  type="button" 
                  className="icon-button danger" 
                  onClick={() => commentStore.deleteComment(comment.id)}
                  title="Удалить комментарий"
                  aria-label="Удалить комментарий"
                >
                  <Icon name="trash" fitted />
                </button>
              }
              <Comment.Text>{comment.body}</Comment.Text>
            </Comment.Content>
          </Comment>
        ))}
      </Comment.Group>

      {username ?
        <Formik
          initialValues={{ body: '' }}
          validationSchema={validationSchema}
          validateOnBlur={false}
          onSubmit={async (values, {resetForm}) => {
            if (await commentStore.addComment(values.body)) {
              resetForm();
            }
          }}
        >
          {({isSubmitting}) => (
            <Form className="ui form">
              <MyTextArea placeholder="Оставить комментарий" name="body" rows={2} />
              <div className="form-actions">
                <Button loading={isSubmitting} disabled={isSubmitting} content="Отправить" primary type="submit" />
              </div>
            </Form>
          )}
        </Formik> :
        <Button 
          basic 
          inverted 
          content="Войдите, чтобы комментировать" 
          onClick={() => modalStore.openModal(<LoginForm />)} 
        />
      }
    </section>
  )
})
