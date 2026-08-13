export const dynamic = 'force-dynamic';

import { listProgramUpdates } from '../../lib/strapi';

export default async function UpdatesRoute() {
  const updates = await listProgramUpdates();
  return (
    <section>
      <h1>Program Updates</h1>
      <ul>
        {updates.map((u) => (
          <li key={u.id}>
            <h2>{u.title}</h2>
            <p>
              <time dateTime={u.publishDate}>{u.publishDate}</time>
            </p>
            {u.excerpt ? <p>{u.excerpt}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
