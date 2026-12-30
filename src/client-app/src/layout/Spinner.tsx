import { Loader } from 'semantic-ui-react';

export default function Spinner({content = 'Загрузка...'}: {content?: string}) {
  return (
    <div className="page-spinner">
      <Loader active inverted inline="centered" content={content} />
    </div>
  )
}
