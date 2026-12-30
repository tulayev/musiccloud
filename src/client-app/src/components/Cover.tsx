import { useState } from 'react';
import { Icon } from 'semantic-ui-react';
import { mediaUrl } from '../config';

interface Props {
  url?: string | null;
  /** Picks a stable placeholder colour. */
  seed: string;
  alt: string;
  icon?: 'music' | 'list';
}

const hue = (seed: string) => 
  Array.from(seed).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 0);

export default function Cover({url, seed, alt, icon = 'music'}: Props) {
  const [brokenUrl, setBrokenUrl] = useState<string>();

  if (url && url !== brokenUrl) {
    return <img className="cover" src={mediaUrl(url)} alt={alt} onError={() => setBrokenUrl(url)} />
  }

  const h = hue(seed);

  return (
    <div 
      className="cover cover-placeholder" 
      role="img"
      aria-label={alt}
      style={{background: `linear-gradient(135deg, hsl(${h}, 45%, 38%), hsl(${(h + 50) % 360}, 50%, 18%))`}}
    >
      <Icon name={icon} fitted />
    </div>
  )
}
