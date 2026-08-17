import { app } from 'electron'
import { join } from 'path'
import BetterSqlite3 from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from '../modules/videos/core/VideoDatabaseSchema'

function createDatabase() {
  const sqlite = new BetterSqlite3(getDatabasePath())
  sqlite.pragma('journal_mode = WAL')
  return drizzle(sqlite, { schema })
}

export type Database = ReturnType<typeof createDatabase>

let database: Database | undefined

function getDatabasePath(): string {
  return join(app.getPath('userData'), 'youtube-download-manager.db')
}

export function getDatabase(): Database {
  if (!database) database = createDatabase()
  return database
}

export function initDatabase(): void {
  migrate(getDatabase(), { migrationsFolder: getMigrationsFolder() })
}

function getMigrationsFolder(): string {
  if (app.isPackaged) return join(process.resourcesPath, 'drizzle')
  return join(process.cwd(), 'drizzle')
}