import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageMeta } from './pageMeta';

const setMeta = (selector: string, attribute: 'content' | 'href', value: string) => document.head.querySelector(selector)?.setAttribute(attribute, value);

/** Browser-side half of the shared page metadata; the publish step writes the same values into each page's HTML. */
export default function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = pageMeta(pathname) ?? pageMeta('/');
    if (!meta) return;
    document.title = meta.title;
    document.documentElement.lang = meta.lang;
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) setMeta(selector, 'content', meta.description);
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) setMeta(selector, 'content', meta.title);
    setMeta('meta[property="og:url"]', 'content', meta.url);
    setMeta('meta[property="og:locale"]', 'content', meta.lang === 'es' ? 'es_US' : 'en_US');
    setMeta('link[rel="canonical"]', 'href', meta.url);
    setMeta('meta[property="og:image"]', 'content', meta.image);
    setMeta('meta[property="og:image:alt"]', 'content', meta.imageAlt);
    setMeta('meta[name="twitter:image"]', 'content', meta.image);
  }, [pathname]);
  return null;
}
