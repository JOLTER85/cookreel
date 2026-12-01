import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Globe } from 'lucide-react';
import { SITE_ORIGIN } from '@/lib/cookreel-data';
import { WORLD_CUISINES_BLOG_ARTICLES } from '@/lib/world-cuisines-data';
import { SiteHeader, SiteFooter } from '@/components/SiteHeaderFooter';
import { WorldCuisinesBlogClient } from '@/components/WorldCuisinesBlogClient';

const ogImg = `${SITE_ORIGIN}/images/recipe_mediterranean_shakshuka_1795529480892.jpg`;

export const metadata: Metadata = {
  title:
    'Famous World Cuisines & Global Culinary Blog — Iconic Dishes & Techniques | CookReel',
  description:
    'Explore famous international dishes and culinary articles on the CookReel World Cuisines Blog—covering Italian pasta emulsions, Maghrebi & Levantine Shakshuka, French bistro steak basting, Thai street-wok Pad Thai, Old Delhi Murgh Makhani, and Mexican comal traditions.',
  alternates: {
    canonical: 'https://cookreel.com/world-cuisines',
  },
  openGraph: {
    title:
      'Famous World Cuisines & Global Culinary Blog — Iconic Dishes & Techniques | CookReel',
    description:
      'In-depth culinary articles on the history, aromatic spice profiles, signature techniques, and 1:1 ingredient swaps behind the world’s most famous dishes.',
    url: `${SITE_ORIGIN}/world-cuisines`,
    type: 'website',
    siteName: 'CookReel',
    images: [
      {
        url: ogImg,
        width: 1200,
        height: 630,
        alt: 'CookReel Famous World Cuisines & Global Culinary Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title:
      'Famous World Cuisines & Global Culinary Blog — Iconic Dishes & Techniques | CookReel',
    description:
      'Explore the culinary history, spice profiles, and cooking techniques of famous international dishes on CookReel.',
    images: [ogImg],
  },
};

export default function WorldCuisinesPage() {
  const blogSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_ORIGIN}/world-cuisines#blog`,
        name: 'CookReel Famous World Cuisines & Global Culinary Blog',
        description:
          'Editorial articles exploring the history, regional spice balances, food science, and home-kitchen adaptations of famous international dishes.',
        url: `${SITE_ORIGIN}/world-cuisines`,
        publisher: {
          '@type': 'Organization',
          name: 'CookReel',
          url: SITE_ORIGIN,
        },
        blogPost: WORLD_CUISINES_BLOG_ARTICLES.map((art) => ({
          '@type': 'BlogPosting',
          '@id': `${SITE_ORIGIN}/world-cuisines#${art.slug}`,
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
            name: 'Home',
            item: SITE_ORIGIN,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'World Cuisines Blog',
            item: `${SITE_ORIGIN}/world-cuisines`,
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
      <SiteHeader activePath="/world-cuisines" />

      <main className="flex-1">
        {/* Hero Header */}
        <div className="bg-slate-900 text-white border-b border-slate-800 py-10">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-slate-400 mb-4"
            >
              <Link href="/" className="hover:text-amber-300 font-semibold">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="text-white font-bold">
                World Cuisines &amp; Global Food Blog
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-mono uppercase tracking-widest mb-3">
              <Globe className="w-3.5 h-3.5" />
              <span>
                Global Culinary Heritage · Mediterranean, North Africa, Asia &amp; The Americas
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-3">
              Famous World Cuisines &amp; Global Culinary Blog
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
              Discover the culinary stories, aromatic spice balances, authentic cooking techniques, and practical 1:1 home-pantry substitutions behind the world&apos;s most celebrated dishes—from Roman pasta emulsions and Maghrebi Shakshuka to Bangkok street-wok Pad Thai and Old Delhi Murgh Makhani. You can also write and publish your own global dish articles below.
            </p>
          </div>
        </div>

        <WorldCuisinesBlogClient />
      </main>

      <SiteFooter />
    </div>
  );
}
