import { Form, Formik } from 'formik';
import { useState } from 'react';
import { Button, Header } from 'semantic-ui-react';
import MyTextInput from '../../components/form/MyTextInput';
import { useStore } from '../../store/store';
import * as Yup from 'yup';
import ValidationErrors from '../errors/ValidationErrors';

const validationSchema = Yup.object({
  displayName: Yup.string().trim().required('Введите имя'),
  username: Yup.string()
    .required('Введите юзернейм')
    .matches(/^[a-zA-Z0-9\-._@+]+$/, 'Только латинские буквы, цифры и символы - . _ @ +'),
  email: Yup.string().required('Введите email').email('Неверный формат email'),
  // Same rule as RegisterDto on the server.
  password: Yup.string()
    .required('Введите пароль')
    .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,}$/, 'Минимум 6 символов, заглавная и строчная латинские буквы и цифра')
});

export default function RegisterForm() {
  const {userStore} = useStore();
  const [serverErrors, setServerErrors] = useState<string[]>([]);

  return (
    <Formik
      initialValues={{displayName: '', username: '', email: '', password: ''}}
      onSubmit={values => {
        setServerErrors([]);
        // Validation errors come as a list, anything else is shown by the API layer.
        return userStore.register(values)
          .catch(error => setServerErrors(Array.isArray(error) ? error : []));
      }}
      validationSchema={validationSchema}
    >
      {({isSubmitting, isValid, dirty}) => (
        <Form className="ui form error">
          <Header as="h2" content="Регистрация" />
          <MyTextInput name="displayName" placeholder="Имя на сайте" />
          <MyTextInput name="username" placeholder="Юзернейм" />
          <MyTextInput name="email" placeholder="Email" type="email" />
          <MyTextInput name="password" placeholder="Пароль" type="password" />
          {serverErrors.length > 0 && <ValidationErrors errors={serverErrors} />}
          <Button 
            disabled={!isValid || !dirty || isSubmitting} 
            loading={isSubmitting} 
            type="submit" 
            content="Зарегистрироваться" 
            primary 
            fluid 
          />
        </Form>
      )}
    </Formik>
  )
}
