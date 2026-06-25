import dbConfig from '../config/database';

/** Minimal fake of Strapi's env helper. */
function makeEnv(vars: Record<string, string>) {
  const env = ((key: string, def?: unknown) => (key in vars ? vars[key] : def)) as any;
  env.int = (key: string, def?: number) => (key in vars ? parseInt(vars[key], 10) : def);
  env.bool = (key: string, def?: boolean) => (key in vars ? vars[key] === 'true' : def);
  env.array = (key: string, def?: unknown[]) => (key in vars ? vars[key].split(',') : def);
  return env;
}

describe('database config', () => {
  it('defaults to sqlite when DATABASE_CLIENT is unset', () => {
    const cfg = dbConfig({ env: makeEnv({}) } as any);
    expect(cfg.connection.client).toBe('sqlite');
    expect(cfg.connection.connection.filename).toContain('.tmp/data.db');
  });

  it('uses postgres with a connection string from DATABASE_URL', () => {
    const cfg = dbConfig({
      env: makeEnv({ DATABASE_CLIENT: 'postgres', DATABASE_URL: 'postgres://u:p@h:5432/db' }),
    } as any);
    expect(cfg.connection.client).toBe('postgres');
    expect(cfg.connection.connection.connectionString).toBe('postgres://u:p@h:5432/db');
  });

  it('uses postgres with discrete vars and SSL when DATABASE_URL is absent', () => {
    const cfg = dbConfig({
      env: makeEnv({
        DATABASE_CLIENT: 'postgres',
        DATABASE_HOST: 'rds.example.com',
        DATABASE_PORT: '5432',
        DATABASE_NAME: 'edu',
        DATABASE_USERNAME: 'edu',
        DATABASE_PASSWORD: 'secret',
        DATABASE_SSL: 'true',
      }),
    } as any);
    expect(cfg.connection.client).toBe('postgres');
    expect(cfg.connection.connection.host).toBe('rds.example.com');
    expect(cfg.connection.connection.port).toBe(5432);
    expect(cfg.connection.connection.ssl).toEqual({ rejectUnauthorized: true });
  });
});
