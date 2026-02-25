import { db } from "../index";
import { feeds, users } from "../schema";
import { eq } from "drizzle-orm";

export async function getFeeds() {
  const result = await db
    .select({
      id: feeds.id,
      name: feeds.name,
      url: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));

  return result;
}