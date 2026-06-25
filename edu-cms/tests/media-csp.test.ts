/**
 * TDD: CSP img-src / media-src derivation for S3/CDN upload mode.
 * Uses jest.isolateModules so each case gets a fresh module load with its own env.
 */

type MiddlewareEntry =
  | string
  | {
      name: string;
      config: {
        contentSecurityPolicy: {
          directives: Record<string, string[]>;
        };
      };
    };

function getSecurityEntry(middlewares: MiddlewareEntry[]) {
  const entry = middlewares.find(
    (m): m is Exclude<MiddlewareEntry, string> =>
      typeof m === 'object' && m !== null && m.name === 'strapi::security'
  );
  if (!entry || typeof entry === 'string') throw new Error('strapi::security not found');
  return entry;
}

function loadMiddlewares(): MiddlewareEntry[] {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('../config/middlewares');
  return mod.default ?? mod;
}

const ENV_KEYS = ['MEDIA_CSP_HOST', 'UPLOAD_PROVIDER', 'S3_BUCKET', 'AWS_REGION', 'S3_BASE_URL'];

function saveEnv() {
  return Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
}

function restoreEnv(saved: Record<string, string | undefined>) {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) {
      delete process.env[k];
    } else {
      process.env[k] = saved[k];
    }
  }
}

describe('middlewares CSP media-host derivation', () => {
  let saved: Record<string, string | undefined>;

  beforeEach(() => {
    saved = saveEnv();
    // Reset to clean state
    for (const k of ENV_KEYS) delete process.env[k];
    jest.resetModules();
  });

  afterEach(() => {
    restoreEnv(saved);
    jest.resetModules();
  });

  it('case 1: default (no UPLOAD_PROVIDER) — img-src is exactly ["\'self\'", "data:", "blob:"]', () => {
    let middlewares!: MiddlewareEntry[];
    jest.isolateModules(() => {
      middlewares = loadMiddlewares();
    });
    const entry = getSecurityEntry(middlewares);
    const imgSrc = entry.config.contentSecurityPolicy.directives['img-src'];
    expect(imgSrc).toEqual(["'self'", 'data:', 'blob:']);
  });

  it('case 2: aws-s3 + S3_BUCKET + AWS_REGION → img-src and media-src include derived S3 URL', () => {
    process.env.UPLOAD_PROVIDER = 'aws-s3';
    process.env.S3_BUCKET = 'edu-media';
    process.env.AWS_REGION = 'us-east-1';

    let middlewares!: MiddlewareEntry[];
    jest.isolateModules(() => {
      middlewares = loadMiddlewares();
    });
    const entry = getSecurityEntry(middlewares);
    const directives = entry.config.contentSecurityPolicy.directives;
    expect(directives['img-src']).toContain('https://edu-media.s3.us-east-1.amazonaws.com');
    expect(directives['media-src']).toContain('https://edu-media.s3.us-east-1.amazonaws.com');
  });

  it('case 3: aws-s3 + S3_BASE_URL → img-src includes the CDN URL', () => {
    process.env.UPLOAD_PROVIDER = 'aws-s3';
    process.env.S3_BASE_URL = 'https://cdn.example.gov';

    let middlewares!: MiddlewareEntry[];
    jest.isolateModules(() => {
      middlewares = loadMiddlewares();
    });
    const entry = getSecurityEntry(middlewares);
    const imgSrc = entry.config.contentSecurityPolicy.directives['img-src'];
    expect(imgSrc).toContain('https://cdn.example.gov');
  });

  it('case 4: MEDIA_CSP_HOST (no provider) → img-src includes the host', () => {
    process.env.MEDIA_CSP_HOST = 'http://localhost:8080';

    let middlewares!: MiddlewareEntry[];
    jest.isolateModules(() => {
      middlewares = loadMiddlewares();
    });
    const entry = getSecurityEntry(middlewares);
    const imgSrc = entry.config.contentSecurityPolicy.directives['img-src'];
    expect(imgSrc).toContain('http://localhost:8080');
  });
});
