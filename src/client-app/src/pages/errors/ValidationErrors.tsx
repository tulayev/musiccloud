import { Message } from 'semantic-ui-react';

export default function ValidationErrors({errors}: {errors: string[]}) {
  return <Message error list={errors} />
}
