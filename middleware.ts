import { NextRequest, NextResponse } from 'next/server';

const SHARED_APP_PREFIXES = [
  '/blog',
  '/recipes',
  '/category',
  '/videos',
  '/world-cuisines',
  '/substitutions',
  '/qa',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/api',
  '/_next',
  '/images',
  '/media-clips',
  '/sitemap.xml',
  '/video-sitemap.xml',
  '/robots.txt',
];

export function middleware(req: NextRequest) {
  const rawHost =
    req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const firstHost = rawHost.split(',')[0].trim();
  const hostname = firstHost.split(':')[0].toLowerCase();
  const pathname = req.nextUrl.pathname;

  // 1. Subdomain Routing for blog.cookreel.com (and www.blog.cookreel.com)
  if (
    hostname === 'blog.cookreel.com' ||
    hostname === 'www.blog.cookreel.com' ||
    hostname.startsWith('blog.cookreel.')
  ) {
    if (pathname === '/' || pathname === '') {
      const blogHubUrl = req.nextUrl.clone();
      blogHubUrl.pathname = '/blog';
      return NextResponse.rewrite(blogHubUrl);
    }

    const isSharedPrefix = SHARED_APP_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (!isSharedPrefix) {
      const blogArticleUrl = req.nextUrl.clone();
      blogArticleUrl.pathname = `/blog${pathname}`;
      return NextResponse.rewrite(blogArticleUrl);
    }

    return NextResponse.next();
  }

  // 2. Handle accidental path visits like /blog.cookreel.com or /blog.cookreel.com/slug on the main domain
  if (
    pathname === '/blog.cookreel.com' ||
    pathname.startsWith('/blog.cookreel.com/')
  ) {
    const rest = pathname.replace(/^\/blog\.cookreel\.com/, '');
    const targetUrl = req.nextUrl.clone();
    targetUrl.pathname = `/blog${rest}`;
    return NextResponse.redirect(targetUrl, { status: 301 });
  }

  // 3. Permanent 301 Redirect from www.cookreel.com to canonical https://cookreel.com
  if (hostname === 'www.cookreel.com') {
    const targetUrl = `https://cookreel.com${pathname}${req.nextUrl.search}`;
    return NextResponse.redirect(targetUrl, {
      status: 301,
    });
  }

  // 4. Permanent 301 Redirect from http(s)://tv.cookreel.com/ and http(s)://tv.cookreel.com/today (and any tv.cookreel.com path) to the Homepage
  if (hostname === 'tv.cookreel.com') {
    return NextResponse.redirect('https://cookreel.com/', {
      status: 301,
    });
  }

  // 5. Permanent 301 Redirect for /today, /tv, and /tv/today on main domain directly to the Homepage (/)
  if (
    pathname === '/today' ||
    pathname.startsWith('/today/') ||
    pathname === '/tv' ||
    pathname.startsWith('/tv/')
  ) {
    const homeUrl = new URL('/', req.url);
    return NextResponse.redirect(homeUrl, {
      status: 301,
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|media-clips/|googlebf7d373e6f63afbc.html).*)',
  ],
};
