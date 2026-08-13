// edu-web/components/blocks/HtmlEmbedBlock.tsx
import type { Block } from '../../lib/types';
import { decideEmbed } from '../../lib/embed-policy';
import styles from './EmbedBlock.module.css';

type Props = Extract<Block, { __component: 'blocks.html-embed' }>;

function Placeholder({ title }: { title?: string }) {
  return (
    <div data-testid="embed-placeholder" className="usa-alert usa-alert--info" role="note">
      <div className="usa-alert__body">
        <p className="usa-alert__text">
          Interactive content{title ? ` (${title})` : ''} is not available in this version.
        </p>
      </div>
    </div>
  );
}

export function HtmlEmbedBlock({ title, src, html, embedKind }: Props) {
  const decision = decideEmbed({ embedKind, src, html, title });
  switch (decision.mode) {
    case 'svg':
      return decision.svg ? (
        <div className={styles.svg} dangerouslySetInnerHTML={{ __html: decision.svg }} />
      ) : (
        <Placeholder title={title} />
      );
    case 'iframe':
      return (
        <iframe
          src={decision.src}
          title={decision.title ?? 'Embedded content'}
          loading="lazy"
          style={{ width: '100%', minHeight: 480, border: 0 }}
        />
      );
    case 'link':
      return (
        <a
          className={styles.linkcard}
          href={decision.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {decision.title ?? decision.href} (opens in a new tab)
        </a>
      );
    default:
      return <Placeholder title={title} />;
  }
}
