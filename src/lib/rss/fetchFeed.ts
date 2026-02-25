import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  
  const response = await fetch(feedURL, {
    headers: { "User-Agent": "gator" },
  });
  const xmlText = await response.text();


  const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: true });
  const parsed = parser.parse(xmlText);


  if (!parsed.rss?.channel) {
    throw new Error("Invalid RSS feed: missing channel");
  }

  const channel = parsed.rss.channel;


  const title = channel.title;
  const link = channel.link;
  const description = channel.description;

  if (!title || !link || !description) {
    throw new Error("Invalid RSS feed: missing channel metadata");
  }

 
  let items: RSSItem[] = [];

  if (channel.item) {
    const rawItems = Array.isArray(channel.item) ? channel.item : [channel.item];

    items = rawItems
      .map((i: any) => {
        if (!i.title || !i.link || !i.description || !i.pubDate) return null;
        return {
          title: i.title,
          link: i.link,
          description: i.description,
          pubDate: i.pubDate,
        };
      })
      .filter(Boolean) as RSSItem[];
  }


  return {
    channel: {
      title,
      link,
      description,
      item: items,
    },
  };
}