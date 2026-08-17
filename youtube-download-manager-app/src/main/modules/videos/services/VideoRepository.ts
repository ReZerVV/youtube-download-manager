import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  or,
  sql,
} from "drizzle-orm";
import type {
  AddVideoRequest,
  GetVideosQueryInput,
  SearchQueryInput,
  UpdateVideoRequest,
  Video,
} from "../../../../shared/types";
import type { Database } from "../../../db";
import { videosTable } from "../core/VideoDatabaseSchema";

export function findAll(db: Database, _query: GetVideosQueryInput): Video[] {
  return db.select().from(videosTable).orderBy(videosTable.createdAt).all();
}

export function findRecommendations(db: Database): Video[] {
  return db
    .select()
    .from(videosTable)
    .where(
      and(
        eq(videosTable.status, "downloaded"),
        eq(videosTable.watchedSeconds, 0),
      ),
    )
    .orderBy(videosTable.createdAt)
    .limit(10)
    .all();
}

export function findContinueWatching(db: Database): Video[] {
  return db
    .select()
    .from(videosTable)
    .where(
      and(
        gt(videosTable.watchedSeconds, 0),
        or(
          isNull(videosTable.durationSeconds),
          lt(videosTable.watchedSeconds, videosTable.durationSeconds),
        ),
      ),
    )
    .orderBy(desc(videosTable.lastWatchedAt))
    .limit(4)
    .all();
}

export function findWatchHistory(db: Database): Video[] {
  return db
    .select()
    .from(videosTable)
    .where(isNotNull(videosTable.lastWatchedAt))
    .orderBy(desc(videosTable.lastWatchedAt))
    .limit(20)
    .all();
}

export function findRecommendationFeed(db: Database): Video[] {
  const downloaded = eq(videosTable.status, "downloaded");

  const newVideos = db
    .select()
    .from(videosTable)
    .where(and(downloaded, eq(videosTable.watchedSeconds, 0)))
    .orderBy(desc(videosTable.createdAt))
    .all();

  const unfinishedVideos = db
    .select()
    .from(videosTable)
    .where(
      and(
        downloaded,
        gt(videosTable.watchedSeconds, 0),
        or(
          isNull(videosTable.durationSeconds),
          lt(videosTable.watchedSeconds, videosTable.durationSeconds),
        ),
      ),
    )
    .orderBy(desc(videosTable.lastWatchedAt))
    .all();

  const finishedVideos = db
    .select()
    .from(videosTable)
    .where(
      and(
        downloaded,
        gt(videosTable.watchedSeconds, 0),
        isNotNull(videosTable.durationSeconds),
        gte(videosTable.watchedSeconds, videosTable.durationSeconds),
      ),
    )
    .orderBy(desc(videosTable.createdAt))
    .all();

  return [...newVideos, ...unfinishedVideos, ...finishedVideos];
}

export function findById(db: Database, id: number): Video | null {
  const [video] = db
    .select()
    .from(videosTable)
    .where(eq(videosTable.id, id))
    .all();
  return video ?? null;
}

export function search(db: Database, { title }: SearchQueryInput): Video[] {
  const search = title.trim().toLowerCase();
  return db
    .select()
    .from(videosTable)
    .where(sql`LOWER(${videosTable.title}) LIKE ${`%${search}%`}`)
    .orderBy(videosTable.createdAt)
    .all();
}

export function findAllToDownload(db: Database): Video[] {
  return db
    .select()
    .from(videosTable)
    .where(inArray(videosTable.status, ["wait_to_download", "downloading"]))
    .orderBy(videosTable.createdAt)
    .all();
}

export function create(db: Database, request: AddVideoRequest): Video {
  const [video] = db.insert(videosTable).values(request).returning().all();
  return video;
}

export function update(
  db: Database,
  id: number,
  request: UpdateVideoRequest,
): Video {
  const [video] = db
    .update(videosTable)
    .set({ ...request, updatedAt: Math.floor(Date.now() / 1000) })
    .where(eq(videosTable.id, id))
    .returning()
    .all();
  if (!video) throw new Error(`Video with id ${id} not found`);
  return video;
}

export function remove(db: Database, id: number): void {
  db.delete(videosTable).where(eq(videosTable.id, id)).run();
}
