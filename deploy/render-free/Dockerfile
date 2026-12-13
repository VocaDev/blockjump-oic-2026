# Diplomark on ONE free Render web service (no private service, no disk on the free plan).
# The Compellio Registry (DCAP.Web v0.0.9, GPL-3.0, unmodified) and the Next.js app share this container:
#  - the Registry listens on 127.0.0.1:6060 only, so it is never reachable from the internet;
#  - its files (/data) are copied to Postgres after every write and restored on start (free instances
#    lose their filesystem when they sleep);
#  - the seed runs once, by itself, on the first start (free instances have no Shell).
# Build context: the repo root (render.yaml: dockerContext "."). Started by start.mjs.
FROM node:22-alpine AS node

FROM node:22-alpine AS builder
WORKDIR /app
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ .
# Render passes the service's environment variables as build args; NEXT_PUBLIC_* are baked into the browser bundle.
ARG NEXT_PUBLIC_API_MOCK=0
ARG NEXT_PUBLIC_DEMO_MODE=0
ARG NEXT_PUBLIC_VERIFY_BASE=
ARG NEXT_PUBLIC_RPC_URL=https://node.shadownet.etherlink.com
ARG NEXT_PUBLIC_CHAIN_ID=127823
ARG NEXT_PUBLIC_EXPLORER_BASE=https://shadownet.explorer.etherlink.com
ARG NEXT_PUBLIC_VERIFY_SAMPLES=0
# Real sample certificates for the landing page, e.g. DPM-AAAA-BBBB:valid,DPM-CCCC-DDDD:revoked (empty = the section is hidden)
ARG NEXT_PUBLIC_SAMPLE_CODES=
ENV NEXT_PUBLIC_API_MOCK=$NEXT_PUBLIC_API_MOCK NEXT_PUBLIC_DEMO_MODE=$NEXT_PUBLIC_DEMO_MODE \
    NEXT_PUBLIC_VERIFY_BASE=$NEXT_PUBLIC_VERIFY_BASE NEXT_PUBLIC_RPC_URL=$NEXT_PUBLIC_RPC_URL \
    NEXT_PUBLIC_CHAIN_ID=$NEXT_PUBLIC_CHAIN_ID NEXT_PUBLIC_EXPLORER_BASE=$NEXT_PUBLIC_EXPLORER_BASE \
    NEXT_PUBLIC_VERIFY_SAMPLES=$NEXT_PUBLIC_VERIFY_SAMPLES NEXT_PUBLIC_SAMPLE_CODES=$NEXT_PUBLIC_SAMPLE_CODES NEXT_TELEMETRY_DISABLED=1
RUN npx next build && cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/

# The Registry image (Alpine, musl, .NET 8). Node from the official Alpine image runs on the same libc.
FROM ghcr.io/compellio/dcap-web:v0.0.9@sha256:669f9feea1c933cd965dba083539199bd2d40cd6667c8153e91dce1445d3b2fc
COPY --from=node /usr/local/bin/node /usr/local/bin/node
WORKDIR /srv
# Full app folder: the standalone server for the site, node_modules + sources for the one-time seed (tsx).
COPY --from=builder /app ./web
COPY deploy/render-free/start.mjs ./start.mjs
COPY db/migrations ./db/migrations
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=10000
EXPOSE 10000
ENTRYPOINT []
CMD ["node", "/srv/start.mjs"]
