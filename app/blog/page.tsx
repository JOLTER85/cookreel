import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  Globe,
  BookOpen,
  Sparkles,
  ExternalLink,
  Film,
  ArrowUpRight,
} from 'lucide-react';
import { SITE_ORIGIN } from '@/lib/cookreel-data';
import {
  BLOG_SUBDOMAIN_ORIGIN,
  WORLD_CUISINES_BLOG_ARTICLES,
} from '@/lib/world-cuisines-data';
import { SiteHeader, SiteFooter } from '@/components/SiteHeaderFooter';
import { WorldCuisinesBlogClient } from '@/components/WorldCuisinesBlogClient';

const ogImg = `${SITE_ORIGIN}/images/recipe_moroccan_chicken_tagine.jpg`;

export const metadata: Metadata = {
  title:
    'blog.cookreel.com — CookReel Culinary Blog, World Dishes & Food Science Articles',
  description:
    'Welcome to blog.cookreel.com — the official CookReel Culinary Blog featuring in-depth articles on Moroccan tagines and Harira soup, cast-iron shrimp searing, Levantine red lentil soup, 70% dark chocolate ganache emulsions, Italian pasta, and global cooking techniques.',
  alternates: {
    canonical: 'https://cookreel.com/blog',
  },
  openGraph: {
    title:
      'blog.cookreel.com — CookReel Culinary Blog, World Dishes & Food Science Articles',
    description:
      'Read all 14 in-depth culinary articles, frame-by-frame cooking video breakdowns, spice profiles, and 1:1 home pantry substitutions on the CookReel Culinary Blog (blog.cookreel.com).',
    url: `${SITE_ORIGIN}/blog`,
    type: 'website',
    siteName: 'CookReel Culinary Blog (blog.cookreel.com)',
    images: [
      {
        url: ogImg,
        width: 1200,
        height: 630,
        alt: 'blog.cookreel.com — CookReel Culinary Blog & World Dish Articles',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title:
      'blog.cookreel.com — CookReel Culinary Blog, World Dishes & Food Science Articles',
    description:
      'Explore all culinary articles, Moroccan cooking video breakdowns, and food science guides on blog.cookreel.com.',
    images: [ogImg],
  },
};

export default function CookReelBlogSubdomainHubPage() {
  const newArticles = WORLD_CUISINES_BLOG_ARTICLES.slice(0, 3);

  const blogSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${BLOG_SUBDOMAIN_ORIGIN}/#blog`,
        mainEntityOfPage: `${SITE_ORIGIN}/blog`,
        name: 'CookReel Culinary Blog (blog.cookreel.com)',
        alternateName: 'blog.cookreel.com',
        description:
          'Official CookReel Culinary Blog featuring in-depth articles on world dishes, Moroccan tagines & Harira video breakdowns, cast-iron searing science, and 1:1 ingredient substitutions.',
        url: `${SITE_ORIGIN}/blog`,
        sameAs: [BLOG_SUBDOMAIN_ORIGIN, `${SITE_ORIGIN}/world-cuisines`],
        publisher: {
          '@type': 'Organization',
          name: 'CookReel',
          url: SITE_ORIGIN,
        },
        blogPost: WORLD_CUISINES_BLOG_ARTICLES.map((art) => ({
          '@type': 'BlogPosting',
          '@id': `${SITE_ORIGIN}/blog/${art.slug}#article`,
          url: `${SITE_ORIGIN}/blog/${art.slug}`,
          headline: art.titleEn,
          description: art.subtitleEn,
          image: [`${SITE_ORIGIN}${art.heroImage}`],
          datePublished: art.publishedDate,
          dateModified: art.updatedDate,
          author: {
            '@type': 'Organization',
            name: 'CookReel Editorial',
            url: `${SITE_ORIGIN}/about`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'CookReel',
            url: SITE_ORIGIN,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home (cookreel.com)',
            item: SITE_ORIGIN,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Culinary Blog (blog.cookreel.com)',
            item: `${SITE_ORIGIN}/blog`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <SiteHeader activePath="/blog" />

      <main className="flex-1">
        {/* Hero Banner for blog.cookreel.com */}
        <div className="bg-slate-950 text-white border-b border-slate-800 py-10">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-4"
            >
              <Link href="/" className="hover:text-amber-300 font-semibold">
                cookreel.com
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-amber-300 font-mono font-bold">
                blog.cookreel.com
              </span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-mono uppercase tracking-widest mb-3">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    Official Culinary Publication · blog.cookreel.com ·{' '}
                    {WORLD_CUISINES_BLOG_ARTICLES.length} Complete Articles
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
                  CookReel Culinary Blog{' '}
                  <span className="text-amber-400 font-mono text-xl sm:text-2xl font-normal">
                    (blog.cookreel.com)
                  </span>
                </h1>

                <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
                  Explore all {WORLD_CUISINES_BLOG_ARTICLES.length} in-depth culinary articles on{' '}
                  <strong className="text-white">blog.cookreel.com</strong>—including our{' '}
                  <strong className="text-amber-300">3 brand-new food science articles</strong>{' '}
                  (Cast-Iron Garlic Lemon Shrimp Maillard Science, Levantine Golden-Red Lentil Soup &amp; Cumin Blooming, and 70% Dark Chocolate Ganache Emulsions &amp; Skillet Fruit Crisps), our{' '}
                  <strong className="text-amber-300">3 Moroccan Cooking Video Deep Dives</strong>, and 8 classic world cuisine guides.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2 shrink-0 max-w-sm">
                <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Direct Blog Portal Address</span>
                </div>
                <div className="font-mono text-xs sm:text-sm font-bold text-white bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
                  <span>https://blog.cookreel.com</span>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Accessible directly via <code className="text-amber-200">blog.cookreel.com</code> or{' '}
                  <code className="text-amber-200">cookreel.com/blog</code> with standalone article links below.
                </p>
              </div>
            </div>

            {/* Spotlight on the 3 Brand-New Articles Added to blog.cookreel.com */}
            <div className="mt-8 pt-6 border-t border-slate-800/90">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Newly Published on blog.cookreel.com (3 Latest Culinary Articles)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {newArticles.map((art, index) => (
                  <div
                    key={art.id}
                    className="rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 p-4 flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                          NEW ARTICLE #{index + 1}
                        </span>
                        <span className="text-amber-300 flex items-center gap-1">
                          <Film className="w-3 h-3" />
                          <span>With 0:12 Video</span>
                        </span>
                      </div>
                      <h2 className="font-serif text-base font-bold text-white leading-snug">
                        <Link
                          href={`/blog/${art.slug}`}
                          className="hover:text-amber-300 transition-colors"
                        >
                          {art.titleEn}
                        </Link>
                      </h2>
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {art.subtitleEn}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <Link
                        href={`/blog/${art.slug}`}
                        className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200"
                      >
                        <span>Read Full Article</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/recipes/${art.relatedRecipeSlug}`}
                        className="text-slate-400 hover:text-white font-mono text-[11px]"
                      >
                        Open Recipe →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Full Interactive Blog Reader & Directory containing all 14 articles */}
        <WorldCuisinesBlogClient />
      </main>

      <SiteFooter />
    </div>
  );
}
