import pluginsConfig from '../config/plugins';

function makeEnv(vars: Record<string, string>) {
  const env = ((key: string, def?: unknown) => (key in vars ? vars[key] : def)) as any;
  env.int = (key: string, def?: number) => (key in vars ? parseInt(vars[key], 10) : def);
  env.bool = (key: string, def?: boolean) => (key in vars ? vars[key] === 'true' : def);
  env.array = (key: string, def?: unknown[]) => (key in vars ? vars[key].split(',') : def);
  return env;
}

describe('upload provider config', () => {
  it('defaults to the local provider', () => {
    const cfg = pluginsConfig({ env: makeEnv({}) } as any) as any;
    expect(cfg.upload.config.provider).toBe('local');
  });

  it('selects aws-s3 with provider options from env', () => {
    const cfg = pluginsConfig({
      env: makeEnv({ UPLOAD_PROVIDER: 'aws-s3', AWS_REGION: 'us-east-1', S3_BUCKET: 'edu-media' }),
    } as any) as any;
    expect(cfg.upload.config.provider).toBe('@strapi/provider-upload-aws-s3');
    expect(cfg.upload.config.providerOptions.s3Options.region).toBe('us-east-1');
    expect(cfg.upload.config.providerOptions.s3Options.params.Bucket).toBe('edu-media');
  });

  it('keeps i18n and users-permissions config intact', () => {
    const cfg = pluginsConfig({ env: makeEnv({}) } as any) as any;
    expect(cfg.i18n.enabled).toBe(true);
    expect(cfg['users-permissions'].config.jwtSecret).toBeDefined();
  });
});
