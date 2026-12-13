# Diplomark web app (A10). Two targets:
#   builder : full source + node_modules; the compose `seed` service runs `npx tsx lib/seed/run.ts` from it
#   runner  : Next.js standalone server on :3000 (compose `web`)
# NEXT_PUBLIC_* values are baked into the browser bundle at build time, so they are build args.
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG NEXT_PUBLIC_API_MOCK=0
ARG NEXT_PUBLIC_DEMO_MODE=1
ARG NEXT_PUBLIC_VERIFY_BASE=http://localhost:3000
ARG NEXT_PUBLIC_RPC_URL=http://localhost:8545
ARG NEXT_PUBLIC_CHAIN_ID=31337
ARG NEXT_PUBLIC_EXPLORER_BASE=
ARG NEXT_PUBLIC_RECORD_SOURCE=
ARG NEXT_PUBLIC_VERIFY_SAMPLES=
ENV NEXT_PUBLIC_API_MOCK=$NEXT_PUBLIC_API_MOCK NEXT_PUBLIC_DEMO_MODE=$NEXT_PUBLIC_DEMO_MODE \
    NEXT_PUBLIC_VERIFY_BASE=$NEXT_PUBLIC_VERIFY_BASE NEXT_PUBLIC_RPC_URL=$NEXT_PUBLIC_RPC_URL \
    NEXT_PUBLIC_CHAIN_ID=$NEXT_PUBLIC_CHAIN_ID NEXT_PUBLIC_EXPLORER_BASE=$NEXT_PUBLIC_EXPLORER_BASE \
    NEXT_PUBLIC_RECORD_SOURCE=$NEXT_PUBLIC_RECORD_SOURCE NEXT_PUBLIC_VERIFY_SAMPLES=$NEXT_PUBLIC_VERIFY_SAMPLES \
    NEXT_TELEMETRY_DISABLED=1
RUN npx next build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S ura && adduser -S ura -G ura
COPY --from=builder --chown=ura:ura /app/.next/standalone ./
COPY --from=builder --chown=ura:ura /app/.next/static ./.next/static
COPY --from=builder --chown=ura:ura /app/public ./public
USER ura
EXPOSE 3000
CMD ["node", "server.js"]
