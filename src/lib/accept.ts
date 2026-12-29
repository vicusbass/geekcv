/**
 * Whether an `Accept` header prefers Markdown over HTML (RFC 9110 quality
 * values). Markdown has to be named explicitly: wildcards, which browsers and
 * plain HTTP clients send, keep getting HTML. A tie goes to Markdown, since only
 * agents ask for it by name.
 */
export function prefersMarkdown(accept: string | null): boolean {
  const quality = new Map<string, number>();
  for (const range of (accept ?? '').toLowerCase().split(',')) {
    const [type, ...params] = range.split(';').map((s) => s.trim());
    const q = params.find((p) => p.startsWith('q='));
    const value = q ? Number(q.slice(2)) : 1;
    quality.set(type, Number.isNaN(value) ? 0 : value);
  }
  const markdown = quality.get('text/markdown') ?? 0;
  const html = quality.get('text/html') ?? quality.get('text/*') ?? quality.get('*/*') ?? 0;
  return markdown > 0 && markdown >= html;
}
