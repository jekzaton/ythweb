# 1. สร้างโปรเจกต์ Next.js (เลือก TypeScript, Tailwind CSS, ESLint, App Router = Yes, src/ = Yes)

npx create-next-app@latest hospital-pr-web --typescript --tailwind --eslint --app --src-dir --import-alias "@/\*"

# 2. เข้าไปในโฟลเดอร์โปรเจกต์

cd hospital-pr-web

# 3. ติดตั้งไลบรารีที่จำเป็น (Prisma, Auth, Icons, Toast)

rm -rf node_modules package-lock.json && npm cache clean --force
npm install @prisma/client bcryptjs jose lucide-react react-toastify --legacy-peer-deps
npm install -D prisma --legacy-peer-deps
npm install -D @types/bcryptjs tsx

# 4. เริ่มต้นใช้งาน Prisma

npx prisma init --datasource-provider mysql

# สร้างไฟล์ .env

DATABASE_URL="file:./dev.db"
JWT_SECRET="hospital-secret-key-change-in-production-2026"
# ythweb
