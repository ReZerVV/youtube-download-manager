import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/main/modules/videos/core/VideoDatabaseSchema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: './dev.db'
  }
})