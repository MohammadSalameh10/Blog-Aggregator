import { setUser, readConfig } from "./config.js";
import { createUser, getUserByName, resetDatabase } from "./lib/db/queries/users.js";
import { getUsers } from "./lib/db/queries/users.js";
import { fetchFeed } from "./lib/rss/fetchFeed.js";
import { createFeed, printFeed } from "./lib/db/queries/feeds.js";
import { createFeedFollow, getFeedFollowsForUser } from "./lib/db/queries/feed-follows.js";
import { getFeedByURL } from "./lib/db/queries/feeds.js";
import type { User } from "./lib/db/queries/feeds.js";
import { deleteFeedFollowByUserAndURL } from "./lib/db/queries/feed-follows.js";
import { scrapeFeeds } from "./lib/rss/scrapeFeeds.js";
import { parseDuration } from "./lib/parseDuration.js";
import { getPostsForUser } from "./lib/db/queries/posts.js";
/* =====================
   Types
===================== */

export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;

export type CommandsRegistry = Record<string, CommandHandler>;

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

/* =====================
   Registry helpers
===================== */

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
): void {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const handler = registry[cmdName];
  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }

  await handler(cmdName, ...args);
}

export function middlewareLoggedIn(
  handler: UserCommandHandler
): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const config = readConfig();

    if (!config.currentUserName) {
      throw new Error("No user logged in");
    }

    const user = await getUserByName(config.currentUserName);
    if (!user) {
      throw new Error(`User ${config.currentUserName} not found`);
    }

    return handler(cmdName, user, ...args);
  };
}

/* =====================
   Handlers
===================== */

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length < 1) {
    throw new Error("login command requires a username");
  }

  const name = args[0];
  const user = await getUserByName(name);

  if (!user) {
    throw new Error("user does not exist");
  }

  setUser(name);
  console.log(`Logged in as ${name}`);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length < 1) {
    throw new Error("register command requires a username");
  }

  const name = args[0];
  const config = readConfig();

  const existing = await getUserByName(name);

  if (existing) {
    if (config.currentUserName === name) {
      throw new Error("user already exists");
    }

   
    console.log("user already exists");
    setUser(name);
    return;
  }

  const user = await createUser(name);
  setUser(name);

  console.log("User created:");
  console.log(user);
}

/* =====================
   Reset handler
===================== */

export async function handlerReset() {
  try {
    await resetDatabase();
    console.log("Database has been reset successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Failed to reset database:", err);
    process.exit(1);
  }
}

/* =====================
   Users handler
===================== */

export async function handlerUsers(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const allUsers = await getUsers();
  const config = readConfig();
  const currentUser = config.currentUserName;

  allUsers.forEach((user) => {
    if (user.name === currentUser) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  });
}

/* =====================
   Aggregator CLI command
===================== */
export async function handlerAgg(
  cmdName: string,
  timeBetweenReqs: string
): Promise<void> {
  if (!timeBetweenReqs) {
    throw new Error("agg requires a duration argument");
  }

  const intervalMs = parseDuration(timeBetweenReqs);

  console.log(`Collecting feeds every ${timeBetweenReqs}`);

  await scrapeFeeds().catch(console.error);

  const interval = setInterval(() => {
    scrapeFeeds().catch(console.error);
  }, intervalMs);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  name: string,
  url: string
) {
  const feed = await createFeed(name, url, user.id);
  await createFeedFollow(user.id, feed.id);
  printFeed(feed, user);
}

export async function handlerFollow(
  cmdName: string,
  user: User,
  url: string
): Promise<void> {
  const feed = await getFeedByURL(url);
  if (!feed) throw new Error("Feed not found");

  const follow = await createFeedFollow(user.id, feed.id);
  console.log(`${follow.userName} now follows ${follow.feedName}`);
}

export async function handlerFollowing(
  cmdName: string,
  user: User
): Promise<void> {
  const follows = await getFeedFollowsForUser(user.id);

  follows.forEach((f) => {
    console.log(`* ${f.feedName}`);
  });
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  url: string
): Promise<void> {
  if (!url) {
    throw new Error("unfollow command requires a feed URL");
  }

  const result = await deleteFeedFollowByUserAndURL(user.id, url);

  console.log(`${user.name} unfollowed ${result.feedName}`);
}

export async function handlerBrowse(
  cmdName: string,
  user: User,
  limitStr?: string
) {
  const limit = limitStr ? Number(limitStr) : 2;

  if (isNaN(limit) || limit <= 0) {
    throw new Error("limit must be a positive number");
  }

  const posts = await getPostsForUser(user.id, limit);

  posts.forEach((p) => {
    console.log(`- ${p.title}`);
    console.log(`  Feed: ${p.feedName}`);
    console.log(`  URL: ${p.url}`);
    console.log("");
  });
}