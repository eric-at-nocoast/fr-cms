export const dynamic = 'force-dynamic';

import { listResources } from '../../lib/strapi';

export default async function ResourcesRoute() {
  const resources = await listResources();
  return (
    <section>
      <h1>Record-Keeping Toolbox</h1>
      <ul>
        {resources.map((r) => (
          <li key={r.id}>
            <strong>{r.title}</strong>
            {r.category ? <span> ({r.category})</span> : null}
            {r.googleSheetsUrl ? (
              <>
                {' '}
                <a href={r.googleSheetsUrl}>Open in Google Sheets</a>
              </>
            ) : null}
            {r.downloadUrl ? (
              <>
                {' '}
                <a href={r.downloadUrl}>Download</a>
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
