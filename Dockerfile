# Calendário Anjos — imagem de produção (Next.js standalone)
# O material dos posts (fotos/vídeos, ~3 GB) NÃO vai na imagem: monte em /app/material.

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_OUTPUT=standalone
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
# ffmpeg gera miniaturas e prévias .mp4 que tocam em qualquer celular
RUN apk add --no-cache ffmpeg
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3456 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
RUN mkdir -p /app/material && chown node:node /app/material
USER node
VOLUME ["/app/material"]
EXPOSE 3456
CMD ["node", "server.js"]
