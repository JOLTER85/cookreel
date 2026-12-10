import { NextResponse } from 'next/server';
import {
  SITE_ARCHITECTURE,
  COOKREEL_RECIPES,
  SITE_ORIGIN,
  HERO_FEATURED_VIDEO_URL,
} from '@/lib/cookreel-data';
import { WORLD_CUISINES_BLOG_ARTICLES } from '@/lib/world-cuisines-data';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface SitemapVideoItem {
  title: string;
  description: string;
  thumbnail_loc: string;
  content_loc: string;
  duration: number;
  publication_date: string;
  family_friendly: 'yes' | 'no';
}

interface SitemapUrlItem {
  url: string;
  lastModified: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: string;
  images?: string[];
  videos?: SitemapVideoItem[];
}

function renderUrlEntry(item: SitemapUrlItem): string {
  const imageTags = (item.images || [])
    .map(
      (imgUrl) => `    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
    </image:image>`
    )
    .join('\n');

  const videoTags = (item.videos || [])
    .map(
      (v) => `    <video:video>
      <video:thumbnail_loc>${escapeXml(v.thumbnail_loc)}</video:thumbnail_loc>
      <video:title>${escapeXml(v.title)}</video:title>
      <video:description>${escapeXml(v.description)}</video:description>
      <video:content_loc>${escapeXml(v.content_loc)}</video:content_loc>
      <video:duration>${v.duration}</video:duration>
      <video:publication_date>${escapeXml(v.publication_date)}</video:publication_date>
      <video:family_friendly>${escapeXml(v.family_friendly)}</video:family_friendly>
    </video:video>`
    )
    .join('\n');

  const parts = [
    '  <url>',
    `    <loc>${escapeXml(item.url)}</loc>`,
    `    <lastmod>${escapeXml(item.lastModified)}</lastmod>`,
    `    <changefreq>${escapeXml(item.changeFrequency)}</changefreq>`,
    `    <priority>${escapeXml(item.priority)}</priority>`,
  ];

  if (imageTags) {
    parts.push(imageTags);
  }
  if (videoTags) {
    parts.push(videoTags);
  }

  parts.push('  </url>');
  return parts.join('\n');
}

export async function GET() {
  const videoRecipes = COOKREEL_RECIPES.filter((r) => Boolean(r.videoUrl));
  const heroThumb = `${SITE_ORIGIN}/images/hero_cookreel_studio_1795527112508.jpg`;
  const featuredSalmonRecipe = COOKREEL_RECIPES[0];

  const staticPages: SitemapUrlItem[] = [
    {
      url: SITE_ORIGIN,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'daily',
      priority: '1.0',
      images: [heroThumb],
      videos: [
        {
          title: `${featuredSalmonRecipe.titleEn} — Step-by-Step Visual Clip`,
          description: featuredSalmonRecipe.subtitleEn,
          thumbnail_loc: `${SITE_ORIGIN}${featuredSalmonRecipe.image}`,
          content_loc: `${SITE_ORIGIN}${featuredSalmonRecipe.videoUrl}`,
          duration: 12,
          publication_date: '2026-11-24T08:00:00Z',
          family_friendly: 'yes',
        },
      ],
    },
    {
      url: `${SITE_ORIGIN}/videos`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'weekly',
      priority: '0.95',
      images: [
        heroThumb,
        ...videoRecipes.map((r) => `${SITE_ORIGIN}${r.image}`),
      ],
      videos: [
        {
          title: 'CookReel Studio — Step-by-Step Visual Cooking Technique Reel',
          description:
            'Short-form 12-second culinary technique clips demonstrating cast-iron pan searing, butter basting, pasta emulsification, and cupcake piping on CookReel.',
          thumbnail_loc: heroThumb,
          content_loc: `${SITE_ORIGIN}${HERO_FEATURED_VIDEO_URL}`,
          duration: 12,
          publication_date: '2026-11-24T08:00:00Z',
          family_friendly: 'yes',
        },
        ...videoRecipes.map((recipe) => ({
          title: `${recipe.titleEn} — Step-by-Step Visual Clip`,
          description: recipe.subtitleEn,
          thumbnail_loc: `${SITE_ORIGIN}${recipe.image}`,
          content_loc: `${SITE_ORIGIN}${recipe.videoUrl}`,
          duration: 12,
          publication_date: '2026-11-24T08:00:00Z',
          family_friendly: 'yes' as const,
        })),
      ],
    },
    {
      url: `${SITE_ORIGIN}/blog`,
      lastModified: '2026-12-10T08:00:00.000Z',
      changeFrequency: 'daily',
      priority: '0.95',
      images: [
        `${SITE_ORIGIN}/images/recipe_moroccan_chicken_tagine.jpg`,
      ],
    },
    {
      url: `${SITE_ORIGIN}/world-cuisines`,
      lastModified: '2026-12-10T08:00:00.000Z',
      changeFrequency: 'weekly',
      priority: '0.9',
      images: [
        `${SITE_ORIGIN}/images/recipe_mediterranean_shakshuka_1795529480892.jpg`,
      ],
    },
    {
      url: `${SITE_ORIGIN}/substitutions`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'weekly',
      priority: '0.9',
    },
    {
      url: `${SITE_ORIGIN}/qa`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'weekly',
      priority: '0.85',
    },
    {
      url: `${SITE_ORIGIN}/about`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'monthly',
      priority: '0.7',
    },
    {
      url: `${SITE_ORIGIN}/contact`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'monthly',
      priority: '0.7',
    },
    {
      url: `${SITE_ORIGIN}/privacy`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'monthly',
      priority: '0.6',
    },
    {
      url: `${SITE_ORIGIN}/terms`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'monthly',
      priority: '0.6',
    },
  ];

  const categoryUrls: SitemapUrlItem[] = SITE_ARCHITECTURE.map((cat) => ({
    url: `${SITE_ORIGIN}/category/${cat.slug}`,
    lastModified: '2026-11-28T08:00:00.000Z',
    changeFrequency: 'weekly',
    priority: '0.9',
  }));

  const recipeUrls: SitemapUrlItem[] = COOKREEL_RECIPES.map((recipe) => {
    const entry: SitemapUrlItem = {
      url: `${SITE_ORIGIN}/recipes/${encodeURIComponent(recipe.slug)}`,
      lastModified: '2026-11-28T08:00:00.000Z',
      changeFrequency: 'weekly',
      priority: '0.9',
      images: [
        `${SITE_ORIGIN}${recipe.image}`,
        ...(recipe.stepGalleryImages || []).map((img) => `${SITE_ORIGIN}${img}`),
      ],
    };

    if (recipe.videoUrl) {
      entry.videos = [
        {
          title: `${recipe.titleEn} — Step-by-Step Visual Clip`,
          description: recipe.subtitleEn,
          thumbnail_loc: `${SITE_ORIGIN}${recipe.image}`,
          content_loc: `${SITE_ORIGIN}${recipe.videoUrl}`,
          duration: 12,
          publication_date: '2026-11-24T08:00:00Z',
          family_friendly: 'yes',
        },
      ];
    }

    return entry;
  });

  const blogArticleUrls: SitemapUrlItem[] = WORLD_CUISINES_BLOG_ARTICLES.map((art) => {
    const entry: SitemapUrlItem = {
      url: `${SITE_ORIGIN}/blog/${encodeURIComponent(art.slug)}`,
      lastModified: `${art.publishedDate}T08:00:00.000Z`,
      changeFrequency: 'weekly',
      priority: '0.88',
      images: [`${SITE_ORIGIN}${art.heroImage}`],
    };

    if (art.videoUrl) {
      entry.videos = [
        {
          title: `${art.titleEn} — Step-by-Step Cooking Video`,
          description: art.subtitleEn,
          thumbnail_loc: `${SITE_ORIGIN}${art.heroImage}`,
          content_loc: `${SITE_ORIGIN}${art.videoUrl}`,
          duration: 12,
          publication_date: `${art.publishedDate}T08:00:00Z`,
          family_friendly: 'yes',
        },
      ];
    }

    return entry;
  });

  const allEntries = [...staticPages, ...categoryUrls, ...recipeUrls, ...blogArticleUrls]
    .map(renderUrlEntry)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${allEntries}
</urlset>`;

  return new NextResponse(xml.trimStart(), {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
