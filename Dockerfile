FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Server-side env is read at runtime; these placeholders only satisfy
# Next's build-time page-data collection, which imports modules that
# assert their presence.
ENV SUPABASE_URL=https://placeholder.supabase.co \
    SUPABASE_SERVICE_ROLE_KEY=placeholder-build-key
# NEXT_PUBLIC_* values are inlined into the client bundle at build time.
# Left unset, the browser Supabase client is disabled (it returns null);
# teams that need it pass these as build args.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
RUN npm run build

FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json next.config.ts ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s \
  CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["npm", "run", "start"]
