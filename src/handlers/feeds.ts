import { getFeeds } from "../lib/db/queries/get-feeds";

export async function handlerFeeds() {
  const feeds = await getFeeds();

  for (const feed of feeds) {
    console.log(`- ${feed.name}`);
    console.log(`  URL: ${feed.url}`);
    console.log(`  Created by: ${feed.userName}`);
    console.log("");
  }
}