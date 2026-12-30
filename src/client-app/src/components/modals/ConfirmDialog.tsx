import { useState } from 'react';
import { Button, Header } from 'semantic-ui-react';
import { useStore } from '../../store/store';

interface Props {
  title: string;
  text: string;
  onConfirm: () => Promise<void>;
}

export default function ConfirmDialog({title, text, onConfirm}: Props) {
  const {modalStore} = useStore();
  const [loading, setLoading] = useState(false);

  const confirm = () => {
    setLoading(true);
    // On failure the API layer shows the error; either way the dialog is done.
    onConfirm()
      .catch(err => console.log(err))
      .finally(modalStore.closeModal);
  }

  return (
    <>
      <Header as="h2" content={title} />
      <p>{text}</p>
      <div className="form-actions">
        <Button basic inverted content="Отмена" onClick={modalStore.closeModal} disabled={loading} />
        <Button negative content="Удалить" onClick={confirm} loading={loading} disabled={loading} />
      </div>
    </>
  )
}
