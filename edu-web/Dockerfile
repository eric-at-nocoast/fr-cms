# syntax=docker/dockerfile:1

# ---- builder ----
FROM node:22-bookworm-slim AS builder
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 STRAPI_TELEMETRY_DISABLED=true STRAPI_DISABLE_EE=true
COPY . .
RUN node .yarn/releases/yarn-4.12.0.cjs install --immutable
RUN node .yarn/releases/yarn-4.12.0.cjs build
RUN cd edu-web && node ../.yarn/releases/yarn-4.12.0.cjs build

# ---- runner ----
FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=builder --chown=node:node /app/edu-web/.next/standalone ./
COPY --from=builder --chown=node:node /app/edu-web/.next/static ./edu-web/.next/static
COPY --from=builder --chown=node:node /app/edu-web/public ./edu-web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=10 \
    CMD node -e "require('http').request({host:'127.0.0.1',port:3000,path:'/',method:'GET'},r=>process.exit(r.statusCode<500?0:1)).on('error',()=>process.exit(1)).end()"
CMD ["node", "edu-web/server.js"]
