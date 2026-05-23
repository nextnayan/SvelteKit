import { defineConfig } from 'drizzle-kit';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

export default defineConfig({
  schema: './src/lib/server/db/schema.ts',   // অথবা glob: './src/lib/server/db/schema/*.ts'
  out: './drizzle',                         // মাইগ্রেশন ফাইল যেখানে সেভ হবে
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
});