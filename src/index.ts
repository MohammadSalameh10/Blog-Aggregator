import {
  CommandsRegistry,
  registerCommand,
  runCommand,
  handlerLogin,
  handlerRegister,
  handlerReset,
  handlerUsers,
  handlerAgg,
  middlewareLoggedIn,
  handlerFollowing,
  handlerFollow,
  handlerAddFeed,
  handlerUnfollow,
  handlerBrowse,
} from "./commands.js";
import { handlerFeeds } from "./handlers/feeds";
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error("Not enough arguments provided");
    process.exit(1);
  }

  const [cmdName, ...cmdArgs] = args;

  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "feeds", handlerFeeds);
  registerCommand(
  registry,
  "addfeed",
  middlewareLoggedIn(handlerAddFeed)
);

registerCommand(
  registry,
  "follow",
  middlewareLoggedIn(handlerFollow)
);

registerCommand(
  registry,
  "following",
  middlewareLoggedIn(handlerFollowing)
);
registerCommand(
  registry,
  "unfollow",
  middlewareLoggedIn(handlerUnfollow)
);
registerCommand(
  registry,
  "browse",
  middlewareLoggedIn(handlerBrowse)
);
  try {
    await runCommand(registry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    }
    process.exit(1);
  }

  process.exit(0);
}

main();
