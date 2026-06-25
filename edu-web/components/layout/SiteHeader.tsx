import { GovBanner, Header, Title } from '@trussworks/react-uswds';
import type { HubConfig } from '../../lib/types';

export function SiteHeader({ config }: { config: HubConfig | null }) {
  return (
    <>
      <a className="usa-skipnav" href="#main-content">
        Skip to main content
      </a>
      <GovBanner />
      <Header basic>
        <div className="usa-nav-container">
          <div className="usa-navbar">
            <Title>{config?.siteName ?? 'Education Hub'}</Title>
          </div>
        </div>
      </Header>
    </>
  );
}
