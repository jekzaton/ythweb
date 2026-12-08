# ==================== Stage 1: Build Application ====================
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# ติดตั้ง Dependencies พร้อม BuildKit Cache (รอบถัดไปใช้เวลาไม่กี่วินาที)
COPY package.json package-lock.json* ./
COPY prisma ./prisma/
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# คัดลอกโค้ดทั้งหมด
COPY . .

ARG NEXT_PUBLIC_BASE_PATH=/ythweb
ARG NEXT_PUBLIC_API_BASE_URL=/ythweb/api
ENV NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV NEXT_TELEMETRY_DISABLED=1

# Generate Prisma Client และ Build Next.js พร้อม Cache ของ .next/cache
RUN npx prisma generate && \
    mkdir -p /app/prisma-extra && \
    cp -f prisma.config.* tsconfig.json /app/prisma-extra/ 2>/dev/null || true

RUN --mount=type=cache,target=/app/.next/cache \
    npm run build

# ติดตั้งเฉพาะ prisma CLI และ tsx แยกไว้ (ขนาดเล็ก ~35MB แทนที่จะยก node_modules ทั้งหมด)
RUN --mount=type=cache,target=/root/.npm \
    PRISMA_VER=$(node -p "require('./node_modules/prisma/package.json').version") && \
    npm install --prefix /opt/prisma-cli --no-save --no-audit --no-fund "prisma@${PRISMA_VER}" tsx

# ==================== Stage 2: Production Runner (Slim & Fast) ====================
FROM node:22-alpine AS runner
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV HOME=/tmp
ENV NPM_CONFIG_CACHE=/tmp/.npm

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# คัดลอกเฉพาะไฟล์ Standalone ที่จำเป็น (ขนาดเล็กมาก Export เร็วขึ้นหลายเท่า)
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma-extra/ ./
COPY --from=builder /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /opt/prisma-cli /opt/prisma-cli

# เชื่อมคำสั่ง prisma และ tsx เข้ากับ node_modules/.bin ของ standalone
RUN mkdir -p /app/node_modules/.bin /app/public/uploads && \
    ln -sf /opt/prisma-cli/node_modules/.bin/prisma /app/node_modules/.bin/prisma && \
    ln -sf /opt/prisma-cli/node_modules/.bin/tsx /app/node_modules/.bin/tsx && \
    chown -R nextjs:nodejs /app/public/uploads /app/prisma

USER nextjs

EXPOSE 3000

CMD ["sh", "-c", "./node_modules/.bin/prisma db push && node server.js"]