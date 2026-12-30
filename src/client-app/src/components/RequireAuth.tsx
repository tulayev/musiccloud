import { observer } from 'mobx-react-lite';
import { Button } from 'semantic-ui-react';
import LoginForm from '../pages/auth/LoginForm';
import { useStore } from '../store/store';
import EmptyState from './EmptyState';

export default observer(function RequireAuth({children}: {children: JSX.Element}) {
  const {userStore, modalStore} = useStore();

  if (userStore.isLoggedIn) {
    return children;
  }

  return (
    <EmptyState icon="lock" text="Войдите, чтобы открыть эту страницу">
      <Button primary content="Войти" onClick={() => modalStore.openModal(<LoginForm />)} />
    </EmptyState>
  )
})
