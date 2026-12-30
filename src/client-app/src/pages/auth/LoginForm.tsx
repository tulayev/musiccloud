import { Form, Formik } from 'formik';
import { Button, Header } from 'semantic-ui-react';
import MyTextInput from '../../components/form/MyTextInput';
import { useStore } from '../../store/store';

export default function LoginForm() {
  const {userStore} = useStore();

  return (
    <Formik
      initialValues={{email: '', password: ''}}
      onSubmit={values => userStore.login(values).catch(err => console.log(err))}
    >
      {({isSubmitting, values}) => (
        <Form className="ui form">
          <Header as="h2" content="Войти" />
          <MyTextInput name="email" placeholder="Email" type="email" />
          <MyTextInput name="password" placeholder="Пароль" type="password" />
          <Button 
            loading={isSubmitting} 
            disabled={isSubmitting || !values.email || !values.password} 
            primary 
            content="Войти" 
            type="submit" 
            fluid 
          />
        </Form>
      )}
    </Formik>
  )
}
