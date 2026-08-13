import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.video' }>;

const ALLOWED_EMBED_HOSTS = [
  'youtube.com',
  'youtube-nocookie.com',
  'youtu.be',
  'vimeo.com',
  'player.vimeo.com',
];

function isAllowedEmbed(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_EMBED_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

function isSafeLink(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function Video({ videoUrl, title, description }: Props) {
  if (isAllowedEmbed(videoUrl)) {
    return (
      <div className="video-block">
        <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
          <iframe
            src={videoUrl}
            title={title ?? 'Video'}
            allowFullScreen
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              border: 0,
            }}
          />
        </div>
        {description ? <p>{description}</p> : null}
      </div>
    );
  }

  if (isSafeLink(videoUrl)) {
    return (
      <p>
        <a href={videoUrl} rel="noopener noreferrer" target="_blank">
          {title ?? 'Watch video'}
        </a>
      </p>
    );
  }

  return null;
}
