import { Form, Icon, SemanticICONS } from 'semantic-ui-react';

interface Props {
  name: string;
  label: string;
  accept: string;
  icon: SemanticICONS;
  uploading: boolean;
  uploaded: boolean;
  error?: string;
  onSelect: (file: File) => void;
}

export default function MyFileInput({name, label, accept, icon, uploading, uploaded, error, onSelect}: Props) {
  return (
    <Form.Field error={!!error}>
      <label htmlFor={name}>{label}</label>
      <div className="file-input">
        <Icon 
          name={uploading ? 'spinner' : uploaded ? 'check circle' : icon} 
          loading={uploading} 
          color={uploaded && !uploading ? 'teal' : undefined}
        />
        <input 
          id={name}
          name={name} 
          type="file" 
          accept={accept}
          disabled={uploading}
          onChange={e => {
            const file = e.target.files?.[0];

            if (file) {
              onSelect(file);
            }
          }} 
        />
      </div>
      {error && <span className="field-error">{error}</span>}
    </Form.Field>
  )
}
