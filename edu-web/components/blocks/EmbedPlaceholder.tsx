import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.embed' }>;

export function EmbedPlaceholder({ embedType }: Props) {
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
