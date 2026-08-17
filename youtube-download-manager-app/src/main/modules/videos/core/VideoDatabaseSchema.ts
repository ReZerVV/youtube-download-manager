import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { VIDEO_STATUSES } from '../../../../shared/types'

export const videosTable = sqliteTable('videos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  youtubeId: text('youtube_id').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  thumbnailUrl: text('thumbnail_url'),
  durationSeconds: integer('duration_seconds'),
  status: text('status', { enum: VIDEO_STATUSES }).notNull().default('wait_to_download'),
  filePath: text('file_path'),
  watchedSeconds: integer('watched_seconds').notNull().default(0),
  lastWatchedAt: integer('last_watched_at'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`)
})

export type VideoRow = typeof videosTable.$inferSelect
export type NewVideoRow = typeof videosTable.$inferInsert