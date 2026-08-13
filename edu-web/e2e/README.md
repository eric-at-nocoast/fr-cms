# E2E

Terminal 1 — seed + run the CMS:
cd edu-cms
SEED_ON_BOOT=true DATABASE_FILENAME=.tmp/e2e.db node ../.yarn/releases/yarn-4.12.0.cjs develop

Terminal 2 — run the web app against it:
cd edu-web
STRAPI_URL=http://localhost:1337 node ../.yarn/releases/yarn-4.12.0.cjs build
STRAPI_URL=http://localhost:1337 PORT=3000 node ../.yarn/releases/yarn-4.12.0.cjs start

Terminal 3 — run the tests:
cd edu-web
node ../.yarn/releases/yarn-4.12.0.cjs playwright install --with-deps
E2E_BASE_URL=http://localhost:3000 node ../.yarn/releases/yarn-4.12.0.cjs e2e
