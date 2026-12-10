'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Globe,
  Search,
  BookOpen,
  Clock,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
  Repeat,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Flame,
  Utensils,
  Film,
  Play,
} from 'lucide-react';
import {
  WORLD_REGIONS,
  WORLD_CUISINES_BLOG_ARTICLES,
  WorldCuisineArticle,
  WorldRegionSlug,
} from '@/lib/world-cuisines-data';
import { COOKREEL_RECIPES } from '@/lib/cookreel-data';
import { TurnstileVerificationWidget } from '@/components/TurnstileVerificationWidget';

const LOCAL_STORAGE_WORLD_POSTS_KEY = 'cookreel_world_cuisine_user_posts_v1';

export function WorldCuisinesBlogClient() {
  const [articles, setArticles] = useState<WorldCuisineArticle[]>(
    WORLD_CUISINES_BLOG_ARTICLES
  );
  const [selectedRegion, setSelectedRegion] = useState<'all' | WorldRegionSlug>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticleId, setActiveArticleId] = useState<string>(
    WORLD_CUISINES_BLOG_ARTICLES[0]?.id || 'wc-01'
  );

  // Interactive "Write a World Cuisine Blog Article" modal state
  const [writeModalOpen, setWriteModalOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postSubtitle, setPostSubtitle] = useState('');
  const [postDishName, setPostDishName] = useState('');
  const [postCountryOrigin, setPostCountryOrigin] = useState('');
  const [postRegion, setPostRegion] = useState<WorldRegionSlug>(
    'mediterranean-europe'
  );
  const [postHistoryBody, setPostHistoryBody] = useState('');
  const [postSpicesList, setPostSpicesList] = useState('');
  const [postTechniqueTitle, setPostTechniqueTitle] = useState('');
  const [postTechniqueDetail, setPostTechniqueDetail] = useState('');
  const [postOriginalIng, setPostOriginalIng] = useState('');
  const [postSubstituteIng, setPostSubstituteIng] = useState('');
  const [postRelatedRecipeSlug, setPostRelatedRecipeSlug] = useState(
    COOKREEL_RECIPES[0]?.slug || '15-minute-crispy-cast-iron-salmon-lemon-caper'
  );
  const [antiSpamToken, setAntiSpamToken] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [rightsAccepted, setRightsAccepted] = useState(false);
  const [formError, setFormError] = useState('');
  const [publishSuccessBanner, setPublishSuccessBanner] = useState('');

  // Load any user-authored blog posts from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedRaw = window.localStorage.getItem(
        LOCAL_STORAGE_WORLD_POSTS_KEY
      );
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTimeout(() => {
            setArticles([...parsed, ...WORLD_CUISINES_BLOG_ARTICLES]);
          }, 0);
        }
      }
      const params = new URLSearchParams(window.location.search);
      const topicParam = params.get('topic');
      if (topicParam) {
        const matched = WORLD_CUISINES_BLOG_ARTICLES.find(
          (a) => a.slug === topicParam || a.id === topicParam || a.relatedRecipeSlug === topicParam
        );
        if (matched) {
          setTimeout(() => {
            setActiveArticleId(matched.id);
          }, 0);
        }
      }
    } catch {
      // ignore malformed localStorage
    }
  }, []);

  const filteredArticles = articles.filter((art) => {
    const matchesRegion =
      selectedRegion === 'all' || art.regionSlug === selectedRegion;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      art.titleEn.toLowerCase().includes(q) ||
      art.subtitleEn.toLowerCase().includes(q) ||
      art.dishNameEn.toLowerCase().includes(q) ||
      art.countryOriginEn.toLowerCase().includes(q) ||
      art.regionLabelEn.toLowerCase().includes(q) ||
      art.flavorProfileAndSpicesEn.keyAromatics.some((a) =>
        a.toLowerCase().includes(q)
      );
    return matchesRegion && matchesSearch;
  });

  const activeArticle =
    filteredArticles.find((a) => a.id === activeArticleId) ||
    filteredArticles[0] ||
    articles[0];

  const handlePublishArticle = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (honeypot.trim().length > 0) {
      setFormError('Automated spam submission blocked.');
      return;
    }
    if (!antiSpamToken) {
      setFormError('Please complete the anti-spam human verification check.');
      return;
    }
    if (!rightsAccepted) {
      setFormError(
        'Please confirm that your blog article is your own original culinary writing.'
      );
      return;
    }
    if (
      postTitle.trim().length < 10 ||
      postDishName.trim().length < 3 ||
      postHistoryBody.trim().length < 30
    ) {
      setFormError(
        'Please provide a descriptive article title, dish name, and cultural/culinary story (at least 30 characters).'
      );
      return;
    }

    const regionMeta =
      WORLD_REGIONS.find((r) => r.slug === postRegion) || WORLD_REGIONS[0];
    const linkedRecipe =
      COOKREEL_RECIPES.find((r) => r.slug === postRelatedRecipeSlug) ||
      COOKREEL_RECIPES[0];

    const paragraphs = postHistoryBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const aromatics = postSpicesList
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const slugBase = postTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

    const newArticle: WorldCuisineArticle = {
      id: `wc-user-${Date.now()}`,
      slug: `${slugBase || 'world-dish'}-${Date.now().toString().slice(-4)}`,
      titleEn: postTitle.trim(),
      subtitleEn:
        postSubtitle.trim() ||
        `Exploring the culinary heritage, authentic spice balance, and home-kitchen technique behind ${postDishName.trim()} from ${postCountryOrigin.trim() || regionMeta.shortLabelEn}.`,
      dishNameEn: postDishName.trim(),
      countryOriginEn: postCountryOrigin.trim() || regionMeta.shortLabelEn,
      regionSlug: postRegion,
      regionLabelEn: regionMeta.shortLabelEn,
      heroImage: linkedRecipe.image,
      readingMinutes: Math.max(
        4,
        Math.round(postHistoryBody.trim().split(/\s+/).length / 120) + 3
      ),
      prepAndCookSummaryEn: 'Traditional Home-Kitchen Method',
      usdaSafetyTempEn:
        'Verify USDA safe minimum internal temperatures with a calibrated digital food thermometer (74°C / 165°F poultry; 63°C / 145°F fish & whole meat cuts).',
      publishedDate: '2026-11-30',
      updatedDate: '2026-11-30',
      authorName: 'CookReel Editorial',
      culturalHistoryParagraphsEn:
        paragraphs.length >= 2
          ? paragraphs
          : [
              paragraphs[0] || postHistoryBody.trim(),
              `When recreating ${postDishName.trim()} in a modern home kitchen, balancing aromatic spices, pan heat, and ingredient freshness preserves the soul of the traditional regional dish while keeping weeknight prep practical.`,
            ],
      flavorProfileAndSpicesEn: {
        keyAromatics:
          aromatics.length > 0
            ? aromatics
            : [
                'Toasted Regional Whole & Ground Spices',
                'Fresh Aromatics (Garlic, Onion, Ginger, or Herbs)',
                'Balanced Acid & Savory Umami Finish',
              ],
        flavorBalanceNoteEn: `Layered regional aromatics and traditional seasoning tailored for ${postDishName.trim()}.`,
      },
      signatureTechniqueStepsEn: [
        {
          title:
            postTechniqueTitle.trim() ||
            `Core Regional Technique for ${postDishName.trim()}`,
          detail:
            postTechniqueDetail.trim() ||
            'Bloom spices in warm cooking fat before adding liquids, control skillet heat for an even sear, and taste for acid-salt balance before serving.',
        },
      ],
      pantrySubstitutionsEn: [
        {
          traditionalIngredient:
            postOriginalIng.trim() || 'Specialty Regional Ingredient',
          homeKitchenSwap:
            postSubstituteIng.trim() || 'Accessible Supermarket 1:1 Swap',
          ratioAndNote:
            'Use a 1:1 gram-for-gram ratio to preserve the dish’s signature flavor profile.',
        },
      ],
      servingAndPairingNoteEn: `Serve ${postDishName.trim()} warm with traditional regional accompaniments and fresh herbs.`,
      relatedRecipeSlug: linkedRecipe.slug,
      relatedRecipeTitleEn: linkedRecipe.titleEn,
    };

    const updatedList = [newArticle, ...articles];
    setArticles(updatedList);
    setSelectedRegion('all');
    setSearchQuery('');
    setActiveArticleId(newArticle.id);

    if (typeof window !== 'undefined') {
      try {
        const userOnly = updatedList.filter((a) => a.id.startsWith('wc-user-'));
        window.localStorage.setItem(
          LOCAL_STORAGE_WORLD_POSTS_KEY,
          JSON.stringify(userOnly)
        );
      } catch {
        // ignore storage quota errors
      }
    }

    setPostTitle('');
    setPostSubtitle('');
    setPostDishName('');
    setPostCountryOrigin('');
    setPostHistoryBody('');
    setPostSpicesList('');
    setPostTechniqueTitle('');
    setPostTechniqueDetail('');
    setPostOriginalIng('');
    setPostSubstituteIng('');
    setAntiSpamToken('');
    setRightsAccepted(false);
    setWriteModalOpen(false);
    setPublishSuccessBanner(
      `Your article "${newArticle.titleEn}" has been published to the World Cuisines Blog!`
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 space-y-10">
      {/* Top Action & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold mb-1">
              <Globe className="w-4 h-4" />
              <span>
                Global Culinary Blog · {articles.length} In-Depth World Dish Articles
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Explore Famous World Dishes, Culinary History &amp; Techniques
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Italy, Shakshuka, Pad Thai, spices..."
                aria-label="Search world cuisine blog articles"
                className="w-full pl-10 pr-8 py-2.5 rounded-xl sm:rounded-lg border border-slate-300 bg-[#FAF9F6] text-base sm:text-xs text-slate-900 focus:outline-none focus:border-amber-800"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Write a World Cuisine Blog Article CTA */}
            <button
              type="button"
              onClick={() => {
                setPublishSuccessBanner('');
                setWriteModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl sm:rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold transition-colors shadow-sm shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Write World Cuisine Article</span>
            </button>
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setSelectedRegion('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedRegion === 'all'
                ? 'bg-amber-800 text-white'
                : 'bg-[#FAF9F6] border border-slate-200 text-slate-700 hover:bg-amber-50'
            }`}
          >
            All World Regions ({articles.length})
          </button>
          {WORLD_REGIONS.map((reg) => {
            const count = articles.filter(
              (a) => a.regionSlug === reg.slug
            ).length;
            const isSelected = selectedRegion === reg.slug;
            return (
              <button
                key={reg.slug}
                type="button"
                onClick={() =>
                  setSelectedRegion(isSelected ? 'all' : reg.slug)
                }
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-800 text-white'
                    : 'bg-[#FAF9F6] border border-slate-200 text-slate-700 hover:bg-amber-50'
                }`}
              >
                {reg.shortLabelEn} ({count})
              </button>
            );
          })}
        </div>

        {/* Dedicated Moroccan Cooking Videos & Companion Topics Bar */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-amber-900 font-bold">
              <Film className="w-3.5 h-3.5 text-amber-800" />
              <span>
                Featured Moroccan Cooking Video Series (3 Videos + 3 In-Depth Companion Topics)
              </span>
            </div>
            <Link
              href="/videos"
              className="text-xs font-bold text-amber-800 hover:underline inline-flex items-center gap-1"
            >
              <span>Open Video Theater Hub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {articles
              .filter((a) => Boolean(a.videoUrl))
              .map((moroccanArt, index) => {
                const isSelected = activeArticle?.id === moroccanArt.id;
                return (
                  <button
                    key={moroccanArt.id}
                    type="button"
                    onClick={() => {
                      setSelectedRegion('all');
                      setSearchQuery('');
                      setActiveArticleId(moroccanArt.id);
                      const el = document.getElementById(
                        'featured-world-article-reader'
                      );
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-900 text-white border-amber-950 shadow-sm'
                        : 'bg-[#FAF9F6] hover:bg-amber-50/70 text-slate-900 border-amber-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-amber-800 text-white'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                          isSelected ? 'text-amber-200' : 'text-amber-800'
                        }`}
                      >
                        Moroccan Video Topic #{index + 1} · 0:12 Clip
                      </div>
                      <div className="font-serif text-xs sm:text-sm font-bold leading-snug line-clamp-1">
                        {moroccanArt.dishNameEn}
                      </div>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      {publishSuccessBanner && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-950 font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{publishSuccessBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setPublishSuccessBanner('')}
            className="text-emerald-800 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* FEATURED / ACTIVE FULL BLOG ARTICLE READER */}
      {activeArticle && (
        <article
          id="featured-world-article-reader"
          className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
        >
          {/* Article Header Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200">
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-950 border border-amber-300 text-xs font-mono uppercase tracking-wider font-bold">
                    {activeArticle.regionLabelEn}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-amber-800" />
                    {activeArticle.countryOriginEn}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-amber-800" />
                    {activeArticle.readingMinutes} min read
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
                  {activeArticle.titleEn}
                </h2>

                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {activeArticle.subtitleEn}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <div className="font-mono">
                  <span>By </span>
                  <Link
                    href="/about"
                    className="font-bold text-slate-900 hover:text-amber-800 underline"
                  >
                    {activeArticle.authorName}
                  </Link>
                  <span>
                    {' '}
                    · Published {activeArticle.publishedDate} · Updated{' '}
                    {activeArticle.updatedDate}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 font-mono text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{activeArticle.usdaSafetyTempEn}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[340px] bg-slate-950 flex flex-col justify-between">
              {activeArticle.videoUrl ? (
                <div className="relative w-full h-full min-h-[280px] sm:min-h-[360px] flex flex-col">
                  <video
                    key={activeArticle.videoUrl}
                    src={activeArticle.videoUrl}
                    poster={activeArticle.heroImage}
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
                      <span>Companion Cooking Video · 0:12</span>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-amber-800/95 text-white text-[11px] font-mono font-bold">
                      {activeArticle.countryOriginEn}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <Image
                    src={activeArticle.heroImage}
                    alt={activeArticle.dishNameEn}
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
                      {activeArticle.dishNameEn}
                    </div>
                    <div className="text-xs text-slate-200 font-mono mt-0.5">
                      {activeArticle.prepAndCookSummaryEn}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Article Body Grid */}
          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Cultural History & Technique Steps */}
            <div className="lg:col-span-7 space-y-8">
              <section className="space-y-4">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-800 shrink-0" />
                  <span>
                    1. Culinary Origins &amp; Food Science of{' '}
                    {activeArticle.dishNameEn}
                  </span>
                </h3>
                <div className="space-y-3.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {activeArticle.culturalHistoryParagraphsEn.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>

              {activeArticle.videoBreakdownStagesEn &&
                activeArticle.videoBreakdownStagesEn.length > 0 && (
                  <section className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Film className="w-5 h-5 text-amber-800 shrink-0" />
                        <span>
                          Companion Video Stage-by-Stage Breakdown (0:00 – 0:12)
                        </span>
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-amber-800 text-white text-[11px] font-mono font-bold">
                        3 Visual Stages
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {activeArticle.videoBreakdownStagesEn.map((st, idx) => (
                        <div
                          key={idx}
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
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-800 shrink-0" />
                  <span>2. Signature Regional Technique Step-by-Step</span>
                </h3>
                <div className="space-y-3">
                  {activeArticle.signatureTechniqueStepsEn.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/90 flex items-start gap-3.5"
                    >
                      <span className="w-7 h-7 rounded-full bg-amber-800 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <h4 className="font-serif text-base font-bold text-slate-900">
                          {step.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Spice Profile, 1:1 Pantry Swaps & Linked CookReel Recipe */}
            <div className="lg:col-span-5 space-y-6">
              {/* Spice & Aromatic Profile Box */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-amber-900 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-800" />
                  <span>Essential Aromatics &amp; Flavor Balance</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-800">
                  {activeArticle.flavorProfileAndSpicesEn.keyAromatics.map(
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
                  {activeArticle.flavorProfileAndSpicesEn.flavorBalanceNoteEn}
                </p>
              </div>

              {/* 1:1 Home Pantry Substitutions for International Ingredients */}
              <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-slate-800 font-bold flex items-center gap-1.5">
                  <Repeat className="w-4 h-4 text-amber-800" />
                  <span>1:1 Home-Kitchen Ingredient Swaps</span>
                </div>
                <div className="space-y-3">
                  {activeArticle.pantrySubstitutionsEn.map((sub, idx) => (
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

              {/* Traditional Serving Note & Direct Link to Full Recipe Card */}
              <div className="rounded-xl border-2 border-amber-800/20 bg-white p-5 space-y-3 shadow-xs">
                <div className="text-xs font-mono uppercase tracking-widest text-amber-800 font-bold flex items-center gap-1.5">
                  <Utensils className="w-4 h-4" />
                  <span>Cook This Dish Tonight</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Serving Tradition:</strong>{' '}
                  {activeArticle.servingAndPairingNoteEn}
                </p>
                <div className="pt-2 space-y-2">
                  <Link
                    href={`/recipes/${activeArticle.relatedRecipeSlug}`}
                    className="w-full py-3 px-4 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <span>
                      Open Recipe: {activeArticle.relatedRecipeTitleEn}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href={`/blog/${activeArticle.slug}`}
                    className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-mono font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>
                      Standalone URL: blog.cookreel.com/{activeArticle.slug.slice(0, 28)}...
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* BLOG DIRECTORY GRID: ALL WORLD CUISINE ARTICLES */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-serif text-2xl font-bold text-slate-900">
            All Blog Articles on blog.cookreel.com ({filteredArticles.length})
          </h3>
          <span className="text-xs font-mono text-slate-500">
            Click any article card to read above or open its standalone blog.cookreel.com page
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredArticles.map((article) => {
            const isCurrentlyReading = activeArticle?.id === article.id;
            return (
              <div
                key={article.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all bg-white ${
                  isCurrentlyReading
                    ? 'border-amber-800 ring-2 ring-amber-800/15 shadow-md'
                    : 'border-slate-200/90 hover:border-amber-800/50 shadow-xs'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/10] w-full bg-slate-100">
                    <Image
                      src={article.heroImage}
                      alt={article.dishNameEn}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-white/95 text-slate-900 text-[10px] font-mono font-bold">
                        {article.countryOriginEn}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-800 text-white text-[10px] font-mono font-bold">
                        {article.readingMinutes} min read
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                        {article.dishNameEn}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-serif text-base font-bold text-slate-900 leading-snug line-clamp-2">
                      <Link
                        href={`/blog/${article.slug}`}
                        className="hover:text-amber-800 transition-colors"
                      >
                        {article.titleEn}
                      </Link>
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {article.subtitleEn}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveArticleId(article.id);
                      const el = document.getElementById(
                        'featured-world-article-reader'
                      );
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isCurrentlyReading
                        ? 'bg-amber-100 text-amber-950'
                        : 'bg-amber-800 hover:bg-amber-700 text-white'
                    }`}
                  >
                    {isCurrentlyReading ? 'Reading Above' : 'Read Here'}
                  </button>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/blog/${article.slug}`}
                      className="text-xs font-mono font-bold text-slate-700 hover:text-amber-800 hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Article URL</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                    <Link
                      href={`/recipes/${article.relatedRecipeSlug}`}
                      className="text-xs font-bold text-amber-800 hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>Recipe</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* MODAL: WRITE & PUBLISH A WORLD CUISINE BLOG ARTICLE */}
      {writeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-amber-800 font-bold">
                  CookReel World Cuisines Blog Studio
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  Write an Article About a Famous World Dish
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWriteModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handlePublishArticle} className="space-y-4">
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Article Headline *
                </label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g., Moroccan Lamb & Apricot Tagine: The Clay-Pot Steam Circulation Secret"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-amber-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Famous Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={postDishName}
                    onChange={(e) => setPostDishName(e.target.value)}
                    placeholder="e.g., Moroccan Tagine / Paella"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Country / City of Origin *
                  </label>
                  <input
                    type="text"
                    required
                    value={postCountryOrigin}
                    onChange={(e) => setPostCountryOrigin(e.target.value)}
                    placeholder="e.g., Morocco (Marrakech)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    World Region
                  </label>
                  <select
                    value={postRegion}
                    onChange={(e) =>
                      setPostRegion(e.target.value as WorldRegionSlug)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  >
                    {WORLD_REGIONS.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.shortLabelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Article Summary / Subtitle
                </label>
                <input
                  type="text"
                  value={postSubtitle}
                  onChange={(e) => setPostSubtitle(e.target.value)}
                  placeholder="Brief 1-sentence summary of what makes this global dish iconic..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cultural History, Culinary Story &amp; Food Science *
                </label>
                <textarea
                  rows={4}
                  required
                  value={postHistoryBody}
                  onChange={(e) => setPostHistoryBody(e.target.value)}
                  placeholder="Write your article paragraphs about the dish's history, regional variations, and why traditional cooking methods work..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Key Spices &amp; Aromatics (Comma-Separated)
                  </label>
                  <input
                    type="text"
                    value={postSpicesList}
                    onChange={(e) => setPostSpicesList(e.target.value)}
                    placeholder="e.g., Saffron threads, Ras el Hanout, Preserved lemon"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Link to Related CookReel Recipe
                  </label>
                  <select
                    value={postRelatedRecipeSlug}
                    onChange={(e) => setPostRelatedRecipeSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  >
                    {COOKREEL_RECIPES.slice(0, 18).map((rec) => (
                      <option key={rec.slug} value={rec.slug}>
                        {rec.titleEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Signature Technique Step Title
                  </label>
                  <input
                    type="text"
                    value={postTechniqueTitle}
                    onChange={(e) => setPostTechniqueTitle(e.target.value)}
                    placeholder="e.g., Bloom Saffron in Warm Broth First"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Technique Step Explanation
                  </label>
                  <input
                    type="text"
                    value={postTechniqueDetail}
                    onChange={(e) => setPostTechniqueDetail(e.target.value)}
                    placeholder="Explain how to execute the key step..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Traditional Specialty Ingredient
                  </label>
                  <input
                    type="text"
                    value={postOriginalIng}
                    onChange={(e) => setPostOriginalIng(e.target.value)}
                    placeholder="e.g., Preserved Lemon Rind (30g)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    1:1 Home Kitchen Substitute
                  </label>
                  <input
                    type="text"
                    value={postSubstituteIng}
                    onChange={(e) => setPostSubstituteIng(e.target.value)}
                    placeholder="e.g., Fresh Lemon Zest + 1/2 tsp flaky sea salt"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <TurnstileVerificationWidget
                onVerify={(token) => setAntiSpamToken(token)}
              />

              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rightsAccepted}
                  onChange={(e) => setRightsAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-amber-800"
                />
                <span>
                  I confirm this world cuisine blog article is original writing and includes accurate food-handling guidance.
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWriteModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Publish Blog Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
