import type { EduPage, Topic } from './types';
import type { Crumb } from '../components/layout/Breadcrumbs';

export function buildTrail(page: EduPage): Crumb[] {
  const trail: Crumb[] = [{ label: 'Home', href: '/' }];
  const chain: Topic[] = [];
  let topic: Topic | null | undefined = page.topic ?? null;
  while (topic) {
    chain.unshift(topic);
    topic = topic.parent ?? null;
  }
  for (const t of chain) {
    trail.push({ label: t.name, href: `/${t.slug}` });
  }
  trail.push({ label: page.title });
  return trail;
}
