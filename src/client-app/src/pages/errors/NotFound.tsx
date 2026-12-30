import { Link } from 'react-router-dom';
import { Button } from 'semantic-ui-react';
import EmptyState from '../../components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState icon="search" text="Увы, такой страницы больше нет...">
      <Button as={Link} to="/" primary content="Назад на главную" />
    </EmptyState>
  )
}
