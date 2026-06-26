export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getEduPage, getHubConfig } from '../../../lib/strapi';
import { BlockRenderer } from '../../../components/blocks/BlockRenderer';
import { Breadcrumbs } from '../../../components/layout/Breadcrumbs';
import { HeroImage } from '../../../components/layout/HeroImage';
import { buildTrail } from '../../../lib/breadcrumbs';

type Params = { topicSlug: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { topicSlug, slug } = await params;
  const page = await getEduPage(topicSlug, slug);
  if (!page) return {};
  return {
    title: page.seo?.metaTitle ?? page.title,
    description: page.seo?.metaDescription,
    robots: page.seo?.noindex ? { index: false, follow: false } : undefined,
    alternates: page.seo?.canonicalUrl ? { canonical: page.seo.canonicalUrl } : undefined,
  };
}

export default async function EduPageRoute({ params }: { params: Promise<Params> }) {
  const { topicSlug, slug } = await params;
  const [page, config] = await Promise.all([
    getEduPage(topicSlug, slug),
    getHubConfig().catch(() => null),
  ]);
  if (!page) notFound();
  return (
    <article>
      <Breadcrumbs trail={buildTrail(page)} />
      <HeroImage media={page.heroImage} />
      <h1>{page.title}</h1>
      {page.summary ? <p className="usa-intro">{page.summary}</p> : null}
      <BlockRenderer blocks={page.body} showVendorPromo={config?.showVendorPromo === true} />
    </article>
  );
}
