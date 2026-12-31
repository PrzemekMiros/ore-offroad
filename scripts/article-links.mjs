import rehypeRaw from 'rehype-raw';
import { visit } from 'unist-util-visit';

const domain = (url) => url.hostname.replace(/^www\./, '');

export default function articleLinks({ siteUrl }) {
  const site = new URL(siteUrl);
  const parseHtml = rehypeRaw();

  return (tree, file) => {
    if (!file.path?.replaceAll('\\', '/').includes('src/content/artykuly/')) return;

    // Astro normally parses inline HTML after custom rehype plugins.
    const root = /<a\s/i.test(file.toString()) ? parseHtml(tree, file) : tree;
    visit(root, 'element', ({ tagName, properties }) => {
      if (tagName !== 'a' || !properties.href) return;
      let url;
      try {
        url = new URL(properties.href, site);
      } catch {
        return;
      }
      if (!['http:', 'https:'].includes(url.protocol) || domain(url) === domain(site)) return;

      properties.target = '_blank';
      const rel = new Set(properties.rel ?? []);
      rel.delete('opener');
      rel.add('noopener');
      properties.rel = [...rel];
    });
    return root;
  };
}
