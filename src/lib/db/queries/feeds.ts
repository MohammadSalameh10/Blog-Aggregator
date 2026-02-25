import { db } from "../index.js";
import { feeds } from "../schema.ts";
import { users } from "../schema.ts";
import { eq, sql } from "drizzle-orm";
export async function createFeed(
  name: string,
  url: string,
  userId: string
) {
  const [feed] = await db
    .insert(feeds)
    .values({
      name,
      url,
      userId,
    })
    .returning();

  return feed;
}
export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;

export function printFeed(feed: Feed, user: User) {
  console.log("Feed created:");
  console.log(`- Name: ${feed.name}`);
  console.log(`- URL: ${feed.url}`);
  console.log(`- User: ${user.name}`);
  console.log(`- Created at: ${feed.createdAt}`);
}

export async function getFeedByURL(url: string) {
  const [feed] = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, url));

  return feed;
}

export async function markFeedFetched(feedId: string) {
  await db
    .update(feeds)
    .set({
      lastFetchedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
  const [feed] = await db.execute(sql`
    SELECT *
    FROM feeds
    ORDER BY last_fetched_at NULLS FIRST
    LIMIT 1
  `);

  return feed as typeof feeds.$inferSelect | undefined;
}