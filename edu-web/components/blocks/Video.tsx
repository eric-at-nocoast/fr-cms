import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.video' }>;

export function Video({ videoUrl, title, description }: Props) {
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
