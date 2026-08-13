import path from 'path';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default ({ env }): { connection: any } => {
  const client = env('DATABASE_CLIENT', 'sqlite');

  const ssl = env.bool('DATABASE_SSL', false)
    ? { rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true) }
    : false;

  // Resolve the sqlite file from the app root (process.cwd()), NOT from __dirname.
  // `strapi develop` runs the COMPILED config (__dirname = <app>/dist/config), so a
  // __dirname-relative path lands inside dist/ — which develop wipes on every recompile,
  // deleting the database mid-run. process.cwd() is the app root in both dev and test.
  const sqliteFile = env('DATABASE_FILENAME', '.tmp/data.db');
  const connections: Record<string, unknown> = {
    sqlite: {
      connection: {
        filename: path.isAbsolute(sqliteFile) ? sqliteFile : path.join(process.cwd(), sqliteFile),
      },
      useNullAsDefault: true,
    },
    postgres: {
      connection: env('DATABASE_URL')
        ? { connectionString: env('DATABASE_URL'), ssl }
        : {
            host: env('DATABASE_HOST', 'localhost'),
            port: env.int('DATABASE_PORT', 5432),
            database: env('DATABASE_NAME', 'strapi'),
            user: env('DATABASE_USERNAME', 'strapi'),
            password: env('DATABASE_PASSWORD', 'strapi'),
            ssl,
          },
      pool: { min: env.int('DATABASE_POOL_MIN', 2), max: env.int('DATABASE_POOL_MAX', 10) },
    },
  };

  return {
    connection: {
      client,
      ...(connections[client] as object),
    },
  };
};
