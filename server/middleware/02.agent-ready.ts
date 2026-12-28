const PUBLIC_MARKDOWN_PATHS = new Set(['/auth/signIn', '/personal/auth/signUp']);
const STATIC_ASSET_EXT = /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff2?|json|xml|txt|map)$/i;

function htmlToSafeMarkdown(html: string): string {
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const content = mainMatch?.[1] ?? html;

  return content
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n$1\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    // Segurança (XSS indireto): NÃO decodificar &lt; &gt; &quot; &#39;
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const pathname = url.pathname;

  // Regra de segurança: pular /api/**, /_nuxt/**, /.well-known/** e assets estáticos
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_nuxt/') ||
    pathname.startsWith('/.well-known/') ||
    pathname.startsWith('/_openapi') ||
    STATIC_ASSET_EXT.test(pathname)
  ) {
    return;
  }

  // RFC 8288 Link headers anunciando apenas superfícies reais existentes
  appendHeader(event, 'Link', '</.well-known/api-catalog>; rel="api-catalog"');
  appendHeader(event, 'Link', '</.well-known/agent-skills/index.json>; rel="describedby"');
  appendHeader(event, 'Link', '</_openapi.json>; rel="service-desc"');

  const acceptHeader = getHeader(event, 'accept') || '';
  if (
    event.method === 'GET' &&
    acceptHeader.includes('text/markdown') &&
    PUBLIC_MARKDOWN_PATHS.has(pathname)
  ) {
    const html = await event.$fetch<string>(pathname, {
      headers: { Accept: 'text/html' },
    });

    const markdown = htmlToSafeMarkdown(typeof html === 'string' ? html : '');

    setHeader(event, 'Content-Type', 'text/markdown; charset=utf-8');
    setHeader(event, 'Vary', 'Accept');
    setHeader(event, 'X-Content-Type-Options', 'nosniff');

    return markdown || `# Gym Workout\n\nRota pública: ${pathname}\n`;
  }
});
