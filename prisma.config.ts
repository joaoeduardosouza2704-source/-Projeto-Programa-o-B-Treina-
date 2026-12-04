import 'dotenv/config'
import { defineConfig } from '@prisma/config'

export default defineConfig({
  earlyAccess: true,
  datasource: {
    url: process.env.DATABASE_URL,
  },
  migrations: {
    seed: 'npx tsx prisma/seed.ts',
  },
  JWT_SECRET:{
    JWT_SECRET:process.env.JWT_SECRET
  }
})