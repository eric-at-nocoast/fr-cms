export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { listLandingPages, getTopicTree } from '../lib/strapi';

export default async function Home() {
  const [landing, topics] = await Promise.all([listLandingPages(), getTopicTree()]);
  return (
    <div>
      <h1>Education Hub</h1>
      <ul className="usa-card-group">
        {landing.map((p) => (
          <li key={p.id}>
            {p.topic ? (
              <Link href={`/${p.topic.slug}/${p.slug}`}>{p.title}</Link>
            ) : (
              <span>{p.title}</span>
            )}
          </li>
        ))}
      </ul>
      <nav aria-label="Topics">
        <ul>
          {topics.map((t) => (
            <li key={t.id}>
              <Link href={`/${t.slug}`}>{t.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
