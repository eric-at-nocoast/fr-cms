export const dynamic = 'force-dynamic';

import { listPrograms } from '../../lib/strapi';

export default async function ProgramsRoute() {
  const programs = await listPrograms();
  return (
    <section>
      <h1>Programs</h1>
      <ul>
        {programs.map((p) => (
          <li key={p.id}>
            <strong>{p.name}</strong>
            {p.maxAmount ? <span> — up to {p.maxAmount}</span> : null}
            {p.moreInfoUrl ? (
              <>
                {' '}
                <a href={p.moreInfoUrl}>More information</a>
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
