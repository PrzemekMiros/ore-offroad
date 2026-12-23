export function normalizeSearch(text: string) {
  return text.toLowerCase().replace(/ł/g, "l").normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

export type SearchItem = { title: string; url: string; section: string; keywords: string };

export function findMatches(items: SearchItem[], query: string) {
  const phrase = normalizeSearch(query);
  if (!phrase) return [];
  const words = phrase.split(" ");
  return items.flatMap(item => {
    const title = normalizeSearch(item.title);
    const text = title + " " + item.keywords;
    if (!words.every(word => text.includes(word))) return [];
    const score = title.startsWith(phrase) ? 4 : title.includes(phrase) ? 3 :
      words.every(word => title.includes(word)) ? 2 : words.some(word => title.includes(word)) ? 1 : 0;
    return [{ item, score }];
  }).sort((a, b) => b.score - a.score).map(match => match.item);
}
