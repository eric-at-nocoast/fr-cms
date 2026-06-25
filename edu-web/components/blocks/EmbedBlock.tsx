// edu-web/components/blocks/EmbedBlock.tsx
import type { Block } from '../../lib/types';
import { decideEmbed } from '../../lib/embed-policy';
import styles from './EmbedBlock.module.css';

type Props = Extract<Block, { __component: 'blocks.embed' }>;

export function EmbedBlock({ embedType, src, title }: Props) {
  const decision = decideEmbed({ embedKind: embedType, src, title });
  if (decision.mode === 'iframe') {
    return (
      <iframe
        src={decision.src}
        title={decision.title ?? 'Embedded content'}
        loading="lazy"
        style={{ width: '100%', minHeight: 480, border: 0 }}
      />
    );
  }
  if (decision.mode === 'link') {
    return (
      <a className={styles.linkcard} href={decision.href} target="_blank" rel="noopener noreferrer">
        {decision.title ?? decision.href} (opens in a new tab)
      </a>
    );
  }
  return (
    <div data-testid="embed-placeholder" className="usa-alert usa-alert--info" role="note">
      <div className="usa-alert__body">
        <p className="usa-alert__text">
          Interactive content ({embedType}) is not available in this version.
        </p>
      </div>
    </div>
  );
}
