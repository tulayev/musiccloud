import { observer } from 'mobx-react-lite';
import { Navigate } from 'react-router-dom';
import { useStore } from '../../store/store';
import LoginForm from './LoginForm';

export default observer(function LoginPage() {
  const {userStore} = useStore();

  if (userStore.isLoggedIn) {
    return <Navigate to="/" replace />
  }

  return <div className="form-page"><LoginForm /></div>
})
