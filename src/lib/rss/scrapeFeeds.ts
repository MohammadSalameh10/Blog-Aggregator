import { fetchFeed } from "./fetchFeed.js";
import { getNextFeedToFetch, markFeedFetched } from "../db/queries/feeds.js";
import { createPost } from "../db/queries/posts.js";

function parseDate(dateStr?: string): Date | undefined {
  if (!dateStr) return undefined;
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? undefined : date;
}

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) return;

  console.log(`Fetching feed: ${feed.name}`);
  await markFeedFetched(feed.id);

  const rss = await fetchFeed(feed.url);

  for (const item of rss.channel.item) {
    await createPost({
      title: item.title,
      url: item.link,
      description: item.description,
      publishedAt: parseDate(item.pubDate),
      feedId: feed.id,
    });
  }
}

