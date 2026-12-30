import { ReactNode } from 'react';
import { Icon, SemanticICONS } from 'semantic-ui-react';

interface Props {
  icon: SemanticICONS;
  text: string;
  children?: ReactNode;
}

export default function EmptyState({icon, text, children}: Props) {
  return (
    <div className="empty-state">
      <Icon name={icon} size="huge" />
      <p>{text}</p>
      {children}
    </div>
  )
}
