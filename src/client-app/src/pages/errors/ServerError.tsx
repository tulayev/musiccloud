import { observer } from 'mobx-react-lite';
import { Link } from 'react-router-dom';
import { Button } from 'semantic-ui-react';
import EmptyState from '../../components/EmptyState';
import { useStore } from '../../store/store';

export default observer(function ServerError() {
  const {commonStore} = useStore();

  return (
    <>
      <EmptyState icon="warning sign" text="Ошибка сервера">
        <p className="muted">{commonStore.error?.message}</p>
        <Button as={Link} to="/" primary content="На главную" />
      </EmptyState>
      {commonStore.error?.details && <pre className="stack-trace">{commonStore.error.details}</pre>}
    </>
  )
})
