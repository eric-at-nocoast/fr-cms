# FarmRaise Education Hub — Self-Host Bundle

Self-contained Docker Compose bundle for the USDA/FSA education hub: Strapi CMS
(`edu-cms`) + Next.js site (`edu-web`) + Postgres, behind a Caddy reverse proxy.
Telemetry and Enterprise features are disabled by default.

## Quickstart (laptop / single host)

### 1. Generate secrets

```bash
cd edu-bundle
./gen-secrets.sh           # writes .env with fresh random secrets
```

### 2. Build images (do this before `compose up`)

The first build is memory-heavy — `edu-cms` and `edu-web` each run a full monorepo
`yarn build` (including the Strapi admin bundle). Building both in parallel via
`docker compose up --build` can exhaust Docker's memory and crash Docker Desktop.

**Recommended:** build images one at a time from the repo root, then start the
stack without rebuilding.

```bash
# Run from the repo root (one directory above edu-bundle/)
docker build -f edu-cms/Dockerfile -t edu-cms:bundle .
docker build -f edu-web/Dockerfile -t edu-web:bundle .
```

Ensure Docker Desktop has at least **8 GB of memory** allocated (Preferences →
Resources → Memory) before running these builds.

### 3. Start the stack

```bash
cd edu-bundle
docker compose up -d
```

The compose file references the `edu-cms:bundle` and `edu-web:bundle` image tags
built above, so `up -d` (without `--build`) reuses them and does not re-run the
expensive builds on every restart.

Open:

- **Public site:** <http://localhost:8080>
- **CMS admin:** <http://localhost:8080/admin> — create the first admin user on first
  visit.

The bundle seeds a sample page on first boot (idempotent — restarts do not
duplicate content). The seeded page is accessible at:
<http://localhost:8080/crop-insurance/crop-insurance-101>

Change the public port with `HOST_HTTP_PORT` in `.env`.

> **Note on `--build`:** `docker compose up --build -d` works but builds both
> images in parallel. Only use it if Docker has sufficient memory (8 GB+
> allocated to Docker) and you want a single command for a clean rebuild.

## Architecture

| Service  | Role                          | Exposed              |
| -------- | ----------------------------- | -------------------- |
| caddy    | Reverse proxy (single entry)  | `:${HOST_HTTP_PORT}` |
| edu-web  | Next.js public site           | internal :3000       |
| edu-cms  | Strapi CMS + REST API + admin | internal :1337       |
| postgres | Database                      | internal only        |

Caddy routes `/admin`, `/api`, `/uploads`, and Strapi plugin paths to `edu-cms`;
everything else to `edu-web`.

## Production: EC2 + RDS + S3

The same images run in production — change only environment variables:

1. **Database → RDS:** set `DATABASE_CLIENT=postgres`,
   `DATABASE_URL=postgres://USER:PASS@RDS_HOST:5432/DB`, `DATABASE_SSL=true`.
   Remove the bundled `postgres` service (or use a compose override that omits it).
2. **Uploads → S3:** set `UPLOAD_PROVIDER=aws-s3`, `AWS_REGION`, `S3_BUCKET`.
   Credentials come from the **EC2 instance IAM role** (no static keys). Optionally
   set `S3_BASE_URL` for a CDN. When `UPLOAD_PROVIDER=aws-s3`, the CMS CSP
   automatically allows the S3 host (derived from `S3_BASE_URL`, or from
   `S3_BUCKET`+`AWS_REGION` as `https://<bucket>.s3.<region>.amazonaws.com`);
   operators should also set `PUBLIC_MEDIA_HOST` to the S3/CDN origin so
   `next/image` allows it (or keep `NEXT_IMAGE_UNOPTIMIZED=true`).
3. **Public URL / TLS:** set `PUBLIC_URL` to the real hostname. The compose file
   maps `PUBLIC_URL` to Strapi's `SERVER_URL` (and the media CSP / image host), so
   it is the single knob for the public origin — if you run the `edu-cms` image
   directly without this compose file, set `SERVER_URL` yourself instead. Enable
   Caddy auto-HTTPS (remove `auto_https off` and bind `:443`) or terminate TLS at
   an ALB in front of Caddy.

## Security / ATO notes

- Telemetry and EE phone-home are disabled by default (`STRAPI_TELEMETRY_DISABLED`,
  `STRAPI_DISABLE_EE`, `NEXT_TELEMETRY_DISABLED`).
- Application containers run as the non-root `node` user; Postgres is not published
  externally.
- Secrets live only in `.env` (gitignored); never commit it.
- **Tag pinning:** the bundle uses floating tags (`caddy:2`, `postgres:16`) for
  development convenience. Before a production or ATO deployment, pin these to exact
  patch versions and digest-pin (`image@sha256:…`) to guarantee reproducible builds.
- **Deferred hardening (future pass):** SBOM generation, vulnerability scanning,
  image digest pinning across all images, read-only root filesystem, file-based
  secrets.
