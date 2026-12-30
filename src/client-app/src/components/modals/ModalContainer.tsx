import { observer } from 'mobx-react-lite';
import { Modal } from 'semantic-ui-react';
import { useStore } from '../../store/store';

export default observer(function ModalContainer() {
  const {modalStore} = useStore()

  return (
    <Modal 
      open={!!modalStore.body} 
      onClose={modalStore.closeModal} 
      size="mini"
      closeIcon
    >
      <Modal.Content>
        {modalStore.body}
      </Modal.Content>
    </Modal>
  )
})
