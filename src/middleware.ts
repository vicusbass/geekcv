import { defineMiddleware } from 'astro:middleware';
import { prefersMarkdown } from './lib/accept';
import { MARKDOWN_PAGES, notFoundMarkdown } from './lib/markdown';

const markdown = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept' },
  });

/**
 * Content negotiation for agents: pages in MARKDOWN_PAGES and 404s answer in
 * Markdown when the request prefers it, and in HTML otherwise.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, isPrerendered } = context;
  // Prerendered pages have no request to negotiate with, and the API speaks JSON.
  if (isPrerendered || url.pathname.startsWith('/api/')) return next();
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  const site = context.site?.origin ?? url.origin;
  const wantsMarkdown = prefersMarkdown(request.headers.get('accept'));
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const page = Object.hasOwn(MARKDOWN_PAGES, path) ? MARKDOWN_PAGES[path] : undefined;

  if (page && wantsMarkdown) return markdown(page(site));

  const response = await next();
  if (response.status === 404 && wantsMarkdown) return markdown(notFoundMarkdown(site), 404);
  if (page || response.status === 404) response.headers.append('vary', 'Accept');
  return response;
});
