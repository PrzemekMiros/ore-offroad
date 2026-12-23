import { getCollection } from "astro:content";
import { slugifyTitle } from "../lib/slugifyTitle";
import { normalizeSearch, type SearchItem } from "../lib/search";

export async function GET() {
  const [articles, events, results] = await Promise.all([
    getCollection("artykuly"), getCollection("imprezy"), getCollection("wyniki"),
  ]);
  const items: SearchItem[] = [];
  function add(title: string, url: string, section: string, ...fields: unknown[]) {
    const words = normalizeSearch([section, ...fields].join(" ")
      .replace(/<[^>]*>|\]\([^)]*\)|https?:\/\/\S+/g, " ")).split(" ");
    items.push({ title, url, section, keywords: [...new Set(words)].join(" ") });
  }
  for (const { id, data, body } of articles) {
    if (data.unlisted || data.robots === "noindex") continue;
    const category = Array.isArray(data.category) ? data.category[0] : data.category;
    const slug = id.replace(/\.md$/, "");
    const route = slug.includes("/") ? slug : slugifyTitle(category || "artykuly") + "/" + slug;
    add(data.title, "/artykuly/" + route + "/", category || "Artykuły", data.description, data.tags, body);
  }
  for (const { slug, data, body } of events) {
    if (data.robots !== "noindex") add(data.title, "/kalendarz-imprez/" + slug + "/",
      "Kalendarz imprez", data.location, data.region, data.organizer, data.description, body);
  }
  for (const { slug, data, body } of results) {
    if (data.robots !== "noindex") add(data.title, "/wyniki/" + slug + "/",
      "Wyniki", data.location, data.series, data.description, body);
  }
  add("Przelicznik opon", "/aplikacje/przelicznik-opon/", "Aplikacje");
  return Response.json(items);
}
