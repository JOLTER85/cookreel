import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  BookOpen,
  Flame,
  Sparkles,
  Repeat,
  Utensils,
  ArrowUpRight,
  ArrowLeft,
  Film,
  Play,
  CheckCircle2,
} from 'lucide-react';
import { SITE_ORIGIN, findRecipeBySlug } from '@/lib/cookreel-data';
import { WORLD_CUISINES_BLOG_ARTICLES } from '@/lib/world-cuisines-data';
import { readDatabase } from '@/lib/server-db';
import { buildBlogArticleRichSchemaGraph } from '@/lib/recipe-schema';
import { SiteHeader, SiteFooter } from '@/components/SiteHeaderFooter';
import { BlogArticleRichSchemaPanel } from '@/components/BlogArticleRichSchemaPanel';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return WORLD_CUISINES_BLOG_ARTICLES.map((art) => ({
    slug: art.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = WORLD_CUISINES_BLOG_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return {
      title: 'Article Not Found | blog.cookreel.com',
    };
  }

  const ogImg = `${SITE_ORIGIN}${article.heroImage}`;

  return {
    title: `${article.titleEn} | blog.cookreel.com`,
    description: article.subtitleEn,
    alternates: {
      canonical: `${SITE_ORIGIN}/blog/${article.slug}`,
    },
    openGraph: {
      title: `${article.titleEn} | blog.cookreel.com`,
      description: article.subtitleEn,
      url: `${SITE_ORIGIN}/blog/${article.slug}`,
      type: 'article',
      siteName: 'CookReel Culinary Blog (blog.cookreel.com)',
      publishedTime: article.publishedDate,
      modifiedTime: article.updatedDate,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: article.dishNameEn,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.titleEn} | blog.cookreel.com`,
      description: article.subtitleEn,
      images: [ogImg],
    },
  };
}

export default async function SingleBlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const article = WORLD_CUISINES_BLOG_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const linkedRecipe = findRecipeBySlug(article.relatedRecipeSlug);
  const effectiveVideoUrl = article.videoUrl || linkedRecipe?.videoUrl;

  const db = readDatabase();
  const approvedReviews = linkedRecipe
    ? (db.reviews || []).filter(
        (rev) => rev.recipeId === linkedRecipe.id && rev.status === 'approved'
      )
    : [];

  const relatedArticles = WORLD_CUISINES_BLOG_ARTICLES.filter(
    (a) => a.id !== article.id
  ).slice(0, 4);

  // Unified @graph combining BlogPosting + Recipe + VideoObject (with Clips) + BreadcrumbList
  const articleSchema = buildBlogArticleRichSchemaGraph(
    article,
    approvedReviews
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <SiteHeader activePath="/blog" />

      <main className="flex-1 mx-auto max-w-[1440px] w-full px-4 sm:px-8 py-8 space-y-10">
        {/* Top Breadcrumb & Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-amber-800 font-semibold">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link
              href="/blog"
              className="hover:text-amber-800 font-mono font-bold text-amber-900"
            >
              blog.cookreel.com
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold truncate max-w-xs sm:max-w-md">
              {article.dishNameEn}
            </span>
          </nav>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-800" />
            <span>Back to All Blog Articles (blog.cookreel.com)</span>
          </Link>
        </div>

        {/* Full Article & Practical Recipe Card */}
        <article className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-amber-300 text-xs font-mono font-bold">
                    blog.cookreel.com
                  </span>
                  <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-950 border border-amber-300 text-xs font-mono uppercase tracking-wider font-bold">
                    {article.regionLabelEn}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-amber-800" />
                    {article.countryOriginEn}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-amber-800" />
                    {article.readingMinutes} min read · {article.prepAndCookSummaryEn}
                  </span>
                </div>

                <h1 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
                  {article.titleEn}
                </h1>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {article.subtitleEn}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <div className="font-mono">
                  <span>By </span>
                  <Link
                    href="/about"
                    className="font-bold text-slate-900 hover:text-amber-800 underline"
                  >
                    {article.authorName}
                  </Link>
                  <span>
                    {' '}
                    · Published {article.publishedDate} · Updated{' '}
                    {article.updatedDate}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 font-mono text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{article.usdaSafetyTempEn}</span>
                </div>
              </div>
            </div>

            <div
              id="companion-video"
              className="lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] bg-slate-950 flex flex-col justify-between"
            >
              {effectiveVideoUrl ? (
                <div className="relative w-full h-full min-h-[280px] sm:min-h-[360px] flex flex-col">
                  <video
                    src={effectiveVideoUrl}
                    poster={article.heroImage}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover flex-1"
                  />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="px-2.5 py-1 rounded bg-slate-950/90 text-amber-300 border border-amber-400/30 text-[11px] font-mono font-bold inline-flex items-center gap-1.5">
                      <Play className="w-3 h-3 fill-current" />
                      <span>Companion Cooking Video · 0:12 (PT12S)</span>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-amber-800/95 text-white text-[11px] font-mono font-bold">
                      {article.countryOriginEn}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <Image
                    src={article.heroImage}
                    alt={article.dishNameEn}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-[11px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                      Iconic Dish Spotlight
                    </div>
                    <div className="font-serif text-xl font-bold">
                      {article.dishNameEn}
                    </div>
                    <div className="text-xs text-slate-200 font-mono mt-0.5">
                      {article.prepAndCookSummaryEn}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-8">
              <section className="space-y-4">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-800 shrink-0" />
                  <span>
                    1. Culinary Origins &amp; Food Science of {article.dishNameEn}
                  </span>
                </h2>
                <div className="space-y-3.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {article.culturalHistoryParagraphsEn.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>

              {article.videoBreakdownStagesEn &&
                article.videoBreakdownStagesEn.length > 0 && (
                  <section className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Film className="w-5 h-5 text-amber-800 shrink-0" />
                        <span>
                          Companion Video Stage-by-Stage Breakdown (0:00 – 0:12)
                        </span>
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-amber-800 text-white text-[11px] font-mono font-bold">
                        3 Visual Key Moments
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {article.videoBreakdownStagesEn.map((st, idx) => (
                        <div
                          key={idx}
                          id={`video-stage-${idx + 1}`}
                          className="p-3.5 rounded-lg bg-white border border-amber-200/90 flex items-start gap-3"
                        >
                          <span className="px-2 py-1 rounded bg-slate-900 text-amber-300 font-mono text-[11px] font-bold shrink-0">
                            {st.timeRange}
                          </span>
                          <div className="space-y-0.5">
                            <div className="font-serif text-sm font-bold text-slate-900">
                              {st.title}
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {st.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              <section className="space-y-4 pt-6 border-t border-slate-200">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-800 shrink-0" />
                  <span>
                    2. Practical Step-by-Step Recipe Instructions (HowToStep)
                  </span>
                </h2>
                <div className="space-y-3">
                  {article.signatureTechniqueStepsEn.map((step, idx) => (
                    <div
                      key={idx}
                      id={`step-${idx + 1}`}
                      className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/90 flex items-start gap-3.5"
                    >
                      <span className="w-7 h-7 rounded-full bg-amber-800 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-serif text-base font-bold text-slate-900">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Practical Measured Recipe Card (backs the Recipe JSON-LD node) */}
              {linkedRecipe && (
                <div
                  id="recipe"
                  className="rounded-xl border-2 border-amber-800/30 bg-white p-5 space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="text-xs font-mono uppercase tracking-widest text-amber-900 font-bold flex items-center gap-1.5">
                      <Utensils className="w-4 h-4 text-amber-800" />
                      <span>Practical Recipe Specs &amp; Measured Ingredients</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-bold">
                      Schema: Recipe
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-slate-200">
                      <div className="text-[10px] font-mono uppercase text-slate-500">
                        Prep Time
                      </div>
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {linkedRecipe.prepMinutes} mins
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-slate-200">
                      <div className="text-[10px] font-mono uppercase text-slate-500">
                        Cook Time
                      </div>
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {linkedRecipe.cookMinutes} mins
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-slate-200">
                      <div className="text-[10px] font-mono uppercase text-slate-500">
                        Nutrition
                      </div>
                      <div className="font-mono text-xs font-bold text-slate-900">
                        {linkedRecipe.calories} kcal · {linkedRecipe.proteinGrams}g P
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-900 font-serif">
                      Measured Ingredients ({linkedRecipe.titleEn}):
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {linkedRecipe.ingredientsEn.map((ing, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-2 py-1 border-b border-slate-100 last:border-0"
                        >
                          <span className="font-medium text-slate-800">
                            {ing.item}
                          </span>
                          <span className="font-mono font-bold text-amber-900 shrink-0">
                            {ing.amount} {ing.unit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-amber-900 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-800" />
                  <span>Essential Aromatics &amp; Flavor Balance</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-800">
                  {article.flavorProfileAndSpicesEn.keyAromatics.map(
                    (item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
                <p className="text-xs text-slate-700 pt-2 border-t border-amber-200/80 leading-relaxed">
                  <strong>Flavor Equilibrium:</strong>{' '}
                  {article.flavorProfileAndSpicesEn.flavorBalanceNoteEn}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-slate-800 font-bold flex items-center gap-1.5">
                  <Repeat className="w-4 h-4 text-amber-800" />
                  <span>1:1 Home-Kitchen Ingredient Swaps</span>
                </div>
                <div className="space-y-3">
                  {article.pantrySubstitutionsEn.map((sub, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs space-y-1"
                    >
                      <div className="font-bold text-slate-900">
                        Traditional: {sub.traditionalIngredient}
                      </div>
                      <div className="font-semibold text-amber-900">
                        1:1 Swap: {sub.homeKitchenSwap}
                      </div>
                      <div className="text-slate-600 leading-relaxed">
                        {sub.ratioAndNote}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border-2 border-amber-800/20 bg-white p-5 space-y-3 shadow-xs">
                <div className="text-xs font-mono uppercase tracking-widest text-amber-800 font-bold flex items-center gap-1.5">
                  <Utensils className="w-4 h-4" />
                  <span>Cook This Dish Tonight</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Serving Tradition:</strong>{' '}
                  {article.servingAndPairingNoteEn}
                </p>
                <div className="pt-2">
                  <Link
                    href={`/recipes/${article.relatedRecipeSlug}`}
                    className="w-full py-3 px-4 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <span>Open Interactive Recipe: {article.relatedRecipeTitleEn}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Verified Reader Ratings + Combined BlogPosting/Recipe/VideoObject JSON-LD Inspector */}
        <BlogArticleRichSchemaPanel
          articleSlug={article.slug}
          dishNameEn={article.dishNameEn}
          recipeId={linkedRecipe?.id}
          initialReviews={approvedReviews}
          schemaGraph={articleSchema}
        />

        {/* Related Blog Articles on blog.cookreel.com */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              More Articles on blog.cookreel.com
            </h2>
            <Link
              href="/blog"
              className="text-xs font-bold text-amber-800 hover:underline"
            >
              View All {WORLD_CUISINES_BLOG_ARTICLES.length} Blog Articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.slug}`}
                className="rounded-xl border border-slate-200 bg-white hover:border-amber-800/60 overflow-hidden shadow-xs flex flex-col justify-between transition-all group"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-100">
                    <Image
                      src={rel.heroImage}
                      alt={rel.dishNameEn}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold">
                      {rel.countryOriginEn}
                    </div>
                    <h3 className="font-serif text-base font-bold text-slate-900 group-hover:text-amber-800 line-clamp-2 leading-snug">
                      {rel.titleEn}
                    </h3>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-slate-100 text-xs font-bold text-amber-800 flex items-center justify-between">
                  <span>Read on blog.cookreel.com</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
