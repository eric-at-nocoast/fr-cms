import type { ReactNode } from 'react';
import '../styles/styles.scss';
import { SiteHeader } from '../components/layout/SiteHeader';
import { SiteFooter } from '../components/layout/SiteFooter';
import { getHubConfig } from '../lib/strapi';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const config = await getHubConfig().catch(() => null);
  return (
    <html lang="en">
      <body>
        <SiteHeader config={config} />
        <main id="main-content" className="grid-container">
          {children}
        </main>
        <SiteFooter config={config} />
      </body>
    </html>
  );
}
