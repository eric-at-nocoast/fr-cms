# syntax=docker/dockerfile:1

# ---- builder ----
FROM node:22-bookworm-slim AS builder
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV STRAPI_TELEMETRY_DISABLED=true STRAPI_DISABLE_EE=true
COPY . .
RUN node .yarn/releases/yarn-4.12.0.cjs install --immutable
RUN node .yarn/releases/yarn-4.12.0.cjs build
RUN cd edu-cms && node ../.yarn/releases/yarn-4.12.0.cjs build

# ---- runner ----
FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production \
    STRAPI_TELEMETRY_DISABLED=true \
    STRAPI_DISABLE_EE=true \
    HOST=0.0.0.0 \
    PORT=1337
WORKDIR /app
COPY --from=builder --chown=node:node /app /app
USER node
WORKDIR /app/edu-cms
EXPOSE 1337
HEALTHCHECK --interval=15s --timeout=5s --start-period=90s --retries=10 \
    CMD node -e "require('http').request({host:'127.0.0.1',port:1337,path:'/_health',method:'HEAD'},r=>process.exit(r.statusCode===204?0:1)).on('error',()=>process.exit(1)).end()"
CMD ["node", "../.yarn/releases/yarn-4.12.0.cjs", "start"]
