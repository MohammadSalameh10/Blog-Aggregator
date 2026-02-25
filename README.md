# 🐊 Gator — RSS Feed Aggregator CLI

Gator is a command-line RSS feed aggregator written in **TypeScript**. It allows you to:

* Register and log in users
* Add and follow RSS feeds
* Periodically fetch (aggregate) posts from feeds
* Store posts in a PostgreSQL database
* Browse the latest posts from feeds you follow

This project is built as part of the **Boot.dev guided projects**, but it is structured as a real-world, developer-friendly CLI tool.

---

## ✨ Features

* 📡 Fetch RSS feeds safely on an interval
* 🗄 Persist feeds, follows, and posts in PostgreSQL
* 👤 Multi-user support
* 🔁 Continuous background aggregation (`agg` command)
* 📖 Browse posts directly from the terminal

---

## 🛠 Requirements

To run Gator locally, you will need:

* **Node.js** v22 or later
* **npm**
* **PostgreSQL** (local or remote)
* **Git**

Check your Node version:

```bash
node -v
```

---

## 📦 Installation

Clone the repository:

```bash
git clone https://github.com/<your-username>/gator.git
cd gator
```

Install dependencies:

```bash
npm install
```

---

## ⚙️ Configuration

Gator uses a config file stored in your home directory:

```
~/.gatorconfig.json
```

Create the file manually with the following structure:

```json
{
  "db_url": "postgres://username:password@localhost:5432/gator"
}
```

* Replace the database URL with your actual PostgreSQL credentials
* The `current_user_name` field will be added automatically when you log in

---

## 🗄 Database Setup

Run migrations to create the database tables:

```bash
npm run generate
npm run migrate
```

---

## 🚀 Running the CLI

### Development mode

```bash
npm start -- <command>
```

Example:

```bash
npm start -- register mohammad
```

### Install as a global CLI (recommended)

```bash
npm run build
npm link
```

Now you can run:

```bash
gator <command>
```

---

## 📘 Commands

### Register a user

```bash
gator register <username>
```

### Log in

```bash
gator login <username>
```

### List users

```bash
gator users
```

### Add a feed

```bash
gator addfeed "Feed Name" <feed-url>
```

### Follow a feed

```bash
gator follow <feed-url>
```

### Unfollow a feed

```bash
gator unfollow <feed-url>
```

### List followed feeds

```bash
gator following
```

### Aggregate feeds (run in background)

```bash
gator agg 1m
```

* Runs continuously
* Fetches one feed per interval
* Press **Ctrl + C** to stop

### Browse posts

```bash
gator browse
```

Optional limit:

```bash
gator browse 10
```

---

## 🧪 Example RSS Feeds

* [https://techcrunch.com/feed/](https://techcrunch.com/feed/)
* [https://news.ycombinator.com/rss](https://news.ycombinator.com/rss)
* [https://blog.boot.dev/index.xml](https://blog.boot.dev/index.xml)

---

## 🧱 Tech Stack

* TypeScript
* Node.js (ESM)
* PostgreSQL
* Drizzle ORM
* fast-xml-parser

---

## 📌 Notes

* Gator respects feed servers by fetching **one feed per interval**
* Duplicate posts are automatically ignored
* Designed to be left running in the background

---

## 📜 License

ISC

---

## 👨‍💻 Author

Mohammad Salameh

Built with ❤️ as part of the Boot.dev backend curriculum.
