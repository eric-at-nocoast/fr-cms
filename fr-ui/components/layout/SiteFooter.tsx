import { Footer } from '@trussworks/react-uswds';
import type { HubConfig } from '../../lib/types';

export function SiteFooter({ config }: { config: HubConfig | null }) {
  return (
    <Footer
      size="slim"
      primary={null}
      secondary={
        <div className="usa-footer__secondary-section">
          <div className="grid-container">{config?.siteName ?? 'Education Hub'}</div>
        </div>
      }
    />
  );
}
