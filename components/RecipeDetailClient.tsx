'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Clock,
  Flame,
  Play,
  Pause,
  Volume2,
  VolumeX,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  Users,
  ChevronRight,
  Timer,
  RotateCcw,
  Star,
  BookOpen,
  Repeat,
  HelpCircle,
  Printer,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ExternalLink,
  Check,
} from 'lucide-react';
import {
  CulinaryRecipe,
  SITE_ARCHITECTURE,
  SITE_ORIGIN,
  getAuthorProfile,
} from '@/lib/cookreel-data';
import { RecipeReview } from '@/lib/server-db';
import { RecipeCard } from '@/components/RecipeCard';
import { CookReelBrandLogo } from '@/components/CookReelBrandLogo';
import TurnstileVerificationWidget, {
  VerificationChallengeState,
} from '@/components/TurnstileVerificationWidget';

function formatIngredientMeasurement(
  amount: number,
  unit: string,
  item: string,
  system: 'metric' | 'us'
): string {
  const scaled = Number(amount.toFixed(1));
  if (system === 'metric') {
    return `${scaled} ${unit}`;
  }

  const u = unit.trim().toLowerCase();
  const itemLower = item.toLowerCase();

  if (u === 'g') {
    if (scaled < 15) {
      const tsp = Math.max(0.25, Math.round((scaled / 5) * 4) / 4);
      return `${tsp} tsp (${scaled}g)`;
    }
    if (scaled < 45) {
      const tbsp = (scaled / 14.2).toFixed(1).replace(/\.0$/, '');
      const oz = (scaled / 28.3495).toFixed(1).replace(/\.0$/, '');
      return `${tbsp} tbsp / ${oz} oz`;
    }
    const oz = (scaled / 28.3495).toFixed(1).replace(/\.0$/, '');
    const isDryCupItem =
      itemLower.includes('flour') ||
      itemLower.includes('sugar') ||
      itemLower.includes('oat') ||
      itemLower.includes('cheese') ||
      itemLower.includes('spinach') ||
      itemLower.includes('kale') ||
      itemLower.includes('lentil') ||
      itemLower.includes('rice') ||
      itemLower.includes('berry') ||
      itemLower.includes('berries') ||
      itemLower.includes('pecan') ||
      itemLower.includes('walnut') ||
      itemLower.includes('butter') ||
      itemLower.includes('yogurt');
    if (isDryCupItem) {
      const gramsPerCup = itemLower.includes('spinach') || itemLower.includes('kale')
        ? 30
        : itemLower.includes('flour') || itemLower.includes('cheese') || itemLower.includes('pecan') || itemLower.includes('walnut')
          ? 120
          : itemLower.includes('oat')
            ? 90
            : 225;
      const cups = (scaled / gramsPerCup).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
      return `${oz} oz (~${cups} cups)`;
    }
    if (scaled >= 450) {
      const lbs = (scaled / 453.592).toFixed(2).replace(/\.00$/, '');
      return `${oz} oz (${lbs} lb)`;
    }
    return `${oz} oz (${scaled}g)`;
  }

  if (u === 'ml') {
    if (scaled <= 15) {
      const tbsp = (scaled / 14.787).toFixed(1).replace(/\.0$/, '');
      return `${tbsp} tbsp (${scaled}ml)`;
    }
    if (scaled < 60) {
      const tbsp = Math.round((scaled / 14.787) * 2) / 2;
      const flOz = (scaled / 29.5735).toFixed(1).replace(/\.0$/, '');
      return `${tbsp} tbsp (${flOz} fl oz)`;
    }
    const cups = (scaled / 236.588).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    const flOz = (scaled / 29.5735).toFixed(1).replace(/\.0$/, '');
    return `${cups} cups (${flOz} fl oz)`;
  }

  return `${scaled} ${unit}`;
}

export function RecipeDetailClient({
  recipe,
  initialReviews,
  relatedRecipes,
}: {
  recipe: CulinaryRecipe;
  initialReviews: RecipeReview[];
  relatedRecipes: CulinaryRecipe[];
}) {
  const [reviews, setReviews] = useState<RecipeReview[]>(initialReviews);
  const [servingsMultiplier, setServingsMultiplier] = useState<number>(1);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'us'>('metric');
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, boolean>
  >({});
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(
    recipe.stepsEn[0]?.timerSeconds || 90
  );
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Anti-spam review submission state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [verificationState, setVerificationState] =
    useState<VerificationChallengeState>({
      numA: 7,
      numB: 6,
      answer: '',
      verified: false,
      turnstileToken: '',
    });
  const [resetSignal, setResetSignal] = useState(0);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [reviewTermsAccepted, setReviewTermsAccepted] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/recipes')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const handleSelectStep = (idx: number, seconds: number) => {
    setActiveStepIndex(idx);
    setTimerRunning(false);
    setTimeLeft(seconds);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const toggleIngredient = (key: string) => {
    setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopyShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewFeedback(null);

    if (!verificationState.verified) {
      setReviewFeedback({
        type: 'error',
        message: 'Please complete the human verification check before posting.',
      });
      return;
    }

    if (!reviewTermsAccepted) {
      setReviewFeedback({
        type: 'error',
        message:
          'Please confirm that your review reflects your honest cooking experience.',
      });
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipeId: recipe.id,
          authorName: reviewAuthor || 'Home Cook',
          rating: reviewRating,
          comment: reviewComment,
          captchaA: verificationState.numA,
          captchaB: verificationState.numB,
          captchaAnswer: verificationState.answer,
          websiteHoneypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewFeedback({
          type: 'error',
          message: data.error || 'Could not submit review.',
        });
      } else if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setReviewComment('');
        setReviewAuthor('');
        setReviewTermsAccepted(false);
        setResetSignal((prev) => prev + 1);
        setReviewFeedback({
          type: 'success',
          message: 'Thank you! Your review has been verified and published below.',
        });
      }
    } catch {
      setReviewFeedback({
        type: 'error',
        message: 'Network error while submitting your review.',
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const recipeReviews = reviews.filter((r) => r.recipeId === recipe.id);
  const reviewCount = recipeReviews.length;
  const averageRating =
    reviewCount > 0
      ? (
          recipeReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
        ).toFixed(1)
      : null;

  const categoryObj = SITE_ARCHITECTURE.find((c) => c.slug === recipe.category);
  const authorProfile = getAuthorProfile(recipe.authorName);
  const canonicalRecipeUrl = `${SITE_ORIGIN}/recipes/${recipe.slug}`;
  const canonicalRecipeImageUrl = `${SITE_ORIGIN}${recipe.image}`;
  const pinterestShareUrl = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(
    canonicalRecipeUrl
  )}&media=${encodeURIComponent(
    canonicalRecipeImageUrl
  )}&description=${encodeURIComponent(`${recipe.titleEn} — ${recipe.subtitleEn}`)}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${recipe.titleEn} (${canonicalRecipeUrl})`
  )}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    canonicalRecipeUrl
  )}`;

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-8 py-5 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-500 mb-4 sm:mb-6 overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        <Link href="/" className="hover:text-amber-800 font-semibold shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <Link
          href={`/category/${recipe.category}`}
          className="hover:text-amber-800 font-semibold shrink-0"
        >
          {categoryObj?.labelEn || 'Recipes'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-800 font-bold truncate max-w-[210px] sm:max-w-md">
          {recipe.titleEn}
        </span>
      </nav>

      <article className="rounded-2xl border border-slate-200/90 bg-white shadow-lg overflow-hidden">
        {/* Top Article Banner — Split Two-Column Layout with Appetizing Dish Photo First on Mobile */}
        <div className="bg-slate-900 text-white px-4 sm:px-10 py-5 sm:py-8 border-b border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
            {/* Left Column (Order 2 on Mobile so Dish Photo is seen first immediately): Category, Share Actions, Title, Subtitle & Author Meta */}
            <div className="order-2 lg:order-1 lg:col-span-7 space-y-3.5 sm:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/category/${recipe.category}`}
                    className="px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] sm:text-xs font-mono uppercase tracking-widest hover:bg-amber-500/30 transition-colors"
                  >
                    {recipe.categoryLabelEn}
                  </Link>
                  <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[11px] sm:text-xs font-mono">
                    Step-by-Step Guide
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <a
                    href={pinterestShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 active:scale-95 text-white text-xs font-bold transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Pin to Pinterest</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-semibold transition-all"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      typeof window !== 'undefined' && window.print()
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-semibold transition-all"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-400" />
                    <span>Print Recipe</span>
                  </button>
                </div>
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
                {recipe.titleEn}
              </h1>
              <p className="text-slate-300 text-xs sm:text-base max-w-2xl leading-relaxed">
                {recipe.subtitleEn}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-3.5 border-t border-slate-800/80 text-xs text-slate-300">
                <div>
                  By{' '}
                  <a
                    href="#author-verification-card"
                    className="font-bold text-amber-300 underline hover:text-amber-200"
                  >
                    {authorProfile.name}
                  </a>{' '}
                  <span className="text-slate-400">({authorProfile.roleEn})</span>
                </div>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="font-mono text-slate-300">
                  Updated: Nov 28, 2026
                </span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="font-mono">
                  Prep: {recipe.prepMinutes}m · Cook: {recipe.cookMinutes}m · Total:{' '}
                  {recipe.prepMinutes + recipe.cookMinutes}m
                </span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                {averageRating && reviewCount > 0 ? (
                  <a
                    href="#reader-reviews"
                    className="inline-flex items-center gap-1 text-amber-300 font-bold hover:underline"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>
                      {averageRating} ({reviewCount} verified{' '}
                      {reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </a>
                ) : (
                  <a
                    href="#reader-reviews"
                    className="text-slate-400 hover:text-amber-300 underline"
                  >
                    0 Reader Reviews — Leave a review
                  </a>
                )}
              </div>
            </div>

            {/* Right Column (Order 1 on Mobile): Appetizing Hero Dish Photo & Quick Video Preview Above the Fold */}
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 aspect-[16/10] shadow-2xl group">
                <Image
                  src={recipe.image}
                  alt={recipe.titleEn}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  referrerPolicy="no-referrer"
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-black/75 backdrop-blur-md text-amber-300 text-[11px] font-mono font-semibold border border-amber-400/30">
                    Ready in {recipe.prepMinutes + recipe.cookMinutes} Mins
                  </span>
                  {recipe.videoUrl && (
                    <a
                      href="#step-by-step-visuals"
                      className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-md transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Watch {recipe.videoDuration || '0:12'} Clip</span>
                    </a>
                  )}
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                  <span className="font-serif font-bold truncate pr-2">
                    {recipe.titleEn}
                  </span>
                  <span className="font-mono text-[11px] text-amber-300 shrink-0">
                    {recipe.calories} kcal · {recipe.proteinGrams}g Protein
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-10 space-y-8 sm:space-y-12">
          {/* QUICK SUMMARY BAR (Prep Time, Cook Time, Servings, Calories + Jump to Recipe) */}
          <div className="rounded-xl border border-amber-300/80 bg-[#FAF9F6] p-3.5 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 sm:gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 flex-1">
              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-slate-200/90">
                <div className="text-[11px] font-mono uppercase text-slate-500">
                  Prep Time
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                  <Clock className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{recipe.prepMinutes} mins</span>
                </div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-slate-200/90">
                <div className="text-[11px] font-mono uppercase text-slate-500">
                  Cook Time
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                  <Timer className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{recipe.cookMinutes} mins</span>
                </div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-slate-200/90">
                <div className="text-[11px] font-mono uppercase text-slate-500">
                  Yield / Servings
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                  <Users className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>{2 * servingsMultiplier} Servings</span>
                </div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-slate-200/90">
                <div className="text-[11px] font-mono uppercase text-slate-500">
                  Calories &amp; Protein
                </div>
                <div className="font-mono text-xs sm:text-sm font-bold text-amber-900 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                  <Flame className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>
                    {recipe.calories} kcal · {recipe.proteinGrams}g P
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="#structured-recipe-card"
                className="min-h-[42px] px-4 py-2.5 rounded-lg bg-amber-800 hover:bg-amber-700 active:scale-[0.99] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center whitespace-nowrap"
              >
                Jump to Recipe ↓
              </a>
              {recipe.videoUrl && (
                <a
                  href="#step-by-step-visuals"
                  className="min-h-[42px] px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-amber-800 active:scale-[0.99] text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 text-amber-800 fill-current shrink-0" />
                  <span>Watch Short Video</span>
                </a>
              )}
            </div>
          </div>

          {/* USDA Food Safety Callout Banner */}
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
              <strong className="font-bold">
                USDA Food Safety &amp; Temperature Guidance:
              </strong>{' '}
              {recipe.usdaSafetyNoteEn}
            </div>
          </div>

          {/* SECTION 1: ENGAGING INTRODUCTION & WHY THIS WORKS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                <BookOpen className="w-4 h-4" />
                <span>1. Culinary Overview &amp; Flavor Profile</span>
              </div>
              {recipe.introParagraphsEn.map((para, idx) => (
                <p
                  key={idx}
                  className="text-slate-700 text-sm sm:text-base leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 rounded-xl bg-amber-50/60 border border-amber-200/80 p-6">
              <h2 className="font-serif text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-800" />
                <span>Why This Method Works</span>
              </h2>
              <ul className="space-y-3">
                {recipe.whyThisWorksEn.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* SECTION 2: STEP-BY-STEP VISUALS (Unique Video Clip OR Step Photography) */}
          <div id="step-by-step-visuals" className="pt-8 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                <Play className="w-4 h-4" />
                <span>
                  2. Visual Reference Gallery{' '}
                  {recipe.videoUrl
                    ? `(${recipe.videoDuration || '0:12'} Visual Technique Clip + Illustrated Reference Gallery)`
                    : '(AI-Assisted Culinary Illustrations)'}
                </span>
              </div>
              <span className="text-xs text-slate-500 font-mono">
                Visual Reference Gallery ({recipe.stepGalleryImages.length} Views)
              </span>
            </div>

            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-xs text-slate-600 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong className="text-slate-800 font-bold">
                  Editorial &amp; Visual Media Disclosure:
                </strong>{' '}
                Recipe measurements, gram-to-cup conversions, and USDA safe minimum internal temperatures are compiled and verified by {authorProfile.name}. Dish images and short motion technique clips include AI-assisted culinary illustrations created for visual reference.
              </div>
              <Link
                href="/about#editorial-testing-disclosure"
                className="text-amber-800 font-bold hover:underline shrink-0"
              >
                Editorial Standards →
              </Link>
            </div>

            {recipe.shortVideoConceptEn && (
              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  <strong className="text-amber-950 font-bold">
                    Visual Technique Focus:
                  </strong>{' '}
                  {recipe.shortVideoConceptEn}
                </div>
                {recipe.targetKeywordEn && (
                  <span className="px-2.5 py-1 rounded bg-white border border-amber-300 text-[11px] font-mono text-amber-900 font-semibold shrink-0">
                    Focus: {recipe.targetKeywordEn}
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {recipe.videoUrl ? (
                <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-slate-950 aspect-[16/10] border border-slate-200">
                  <video
                    key={recipe.videoUrl}
                    src={recipe.videoUrl}
                    poster={recipe.image}
                    loop
                    muted={isVideoMuted}
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                    onClick={(e) => {
                      const v = e.currentTarget;
                      if (v.paused) {
                        v.play().catch(() => {});
                      } else {
                        v.pause();
                      }
                    }}
                    className="w-full h-full object-cover cursor-pointer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded bg-black/75 text-white text-xs font-mono">
                      Visual Technique Clip ({recipe.videoDuration || '0:12'})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const videoEl = e.currentTarget
                            .closest('div.relative')
                            ?.querySelector('video');
                          if (videoEl) {
                            if (videoEl.paused) {
                              videoEl.play().catch(() => {});
                            } else {
                              videoEl.pause();
                            }
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        {isVideoPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Play Clip</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsVideoMuted(!isVideoMuted)}
                        className="p-2 rounded-lg bg-black/75 text-white hover:bg-black"
                        aria-label="Toggle Mute"
                      >
                        {isVideoMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white text-xs">
                    <p className="font-bold">
                      Step {activeStepIndex + 1}:{' '}
                      {recipe.stepsEn[activeStepIndex]?.title}
                    </p>
                  </div>
                </div>
              ) : null}

              <div
                className={`${
                  recipe.videoUrl ? 'lg:col-span-6' : 'lg:col-span-12'
                } flex sm:grid sm:grid-cols-3 gap-3.5 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar pb-1 sm:pb-0`}
              >
                {recipe.stepGalleryImages.map((imgSrc, i) => (
                  <div
                    key={i}
                    className="relative min-w-[78%] sm:min-w-0 snap-center rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/11] sm:aspect-[4/5] flex flex-col justify-end p-3 shrink-0"
                  >
                    <Image
                      src={imgSrc}
                      alt={`${recipe.titleEn} - Visual Reference ${i + 1}`}
                      fill
                      sizes="(max-width: 768px) 80vw, (max-width: 1200px) 33vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="relative z-10 text-white">
                      <span className="inline-block px-2 py-0.5 rounded bg-amber-600 text-[10px] font-mono uppercase font-bold mb-1">
                        Visual Reference {i + 1} of {recipe.stepGalleryImages.length}
                      </span>
                      <p className="text-xs font-semibold leading-snug">
                        {recipe.stepsEn[i]?.title || 'Plating & Presentation Reference'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3: CHEF TIPS & INGREDIENT SUBSTITUTIONS */}
          <div className="pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                <Sparkles className="w-4 h-4" />
                <span>3. Kitchen Tips for Best Results</span>
              </div>
              <div className="space-y-3">
                {recipe.chefTipsEn.map((tip, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/90 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-amber-800 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                  <Repeat className="w-4 h-4" />
                  <span>1:1 Ingredient Substitutions Table</span>
                </div>
                <Link
                  href="/substitutions"
                  className="text-xs font-bold text-amber-800 hover:underline"
                >
                  Open Master Substitutions Guide →
                </Link>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold">
                        Original Ingredient
                      </th>
                      <th className="py-3 px-4 font-bold">
                        Recommended 1:1 Substitute
                      </th>
                      <th className="py-3 px-4 font-bold">Culinary Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {recipe.substitutions.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {sub.originalEn}
                        </td>
                        <td className="py-3 px-4 text-amber-900 font-medium">
                          {sub.substituteEn}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {sub.chefNoteEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* INTERNAL CROSS-LINKING: PAIR WITH & RELATED COOKREEL GUIDES */}
          {recipe.internalLinks && recipe.internalLinks.length > 0 && (
            <div className="pt-8 border-t border-slate-200">
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-6">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                  Pair With &amp; Related Weeknight Recipes
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-1 mb-4">
                  Recommended Companion Recipes from Our Kitchen
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recipe.internalLinks.map((linkItem, idx) => (
                    <Link
                      key={idx}
                      href={`/recipes/${linkItem.slug}`}
                      className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-amber-800 transition-colors flex flex-col justify-between group"
                    >
                      <div>
                        <div className="font-serif text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors mb-1 flex items-center justify-between gap-2">
                          <span>{linkItem.titleEn}</span>
                          <ChevronRight className="w-4 h-4 text-amber-800 shrink-0" />
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {linkItem.contextEn}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: STRUCTURED RECIPE CARD */}
          <div id="structured-recipe-card" className="pt-8 border-t border-slate-200">
            <div className="rounded-2xl border-2 border-amber-800/30 bg-[#FAF9F6] p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-2.5">
                    <CookReelBrandLogo
                      theme="light"
                      size="sm"
                      showDomain={true}
                      showTagline={false}
                    />
                    <span className="inline-block px-2.5 py-0.5 rounded bg-amber-800 text-white text-[11px] font-mono uppercase tracking-widest">
                      4. Official Recipe Card
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    {recipe.titleEn}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Author: {authorProfile.name} ({authorProfile.roleEn}) · Updated: Nov 28, 2026 · Prep: {recipe.prepMinutes}{' '}
                    mins · Cook: {recipe.cookMinutes} mins
                  </p>
                </div>

                {/* Unit Converter Toggle (Metric vs US) + Portion Scaler */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Measurement Unit System"
                    className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1"
                  >
                    <span className="text-xs text-slate-500 px-2 font-medium">
                      Units:
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnitSystem('metric')}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors cursor-pointer ${
                        unitSystem === 'metric'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Metric (g / ml)
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnitSystem('us')}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors cursor-pointer ${
                        unitSystem === 'us'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      US (oz / cups)
                    </button>
                  </div>

                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                    <span className="text-xs text-slate-500 px-2 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-800" />
                      Yield:
                    </span>
                    {[1, 2, 4].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => setServingsMultiplier(mult)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors cursor-pointer ${
                          servingsMultiplier === mult
                            ? 'bg-amber-800 text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {mult}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Nutrition Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-slate-200 text-center">
                <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 uppercase font-mono">
                    Total Time
                  </div>
                  <div className="font-mono text-sm font-bold text-slate-900">
                    {recipe.prepMinutes + recipe.cookMinutes} mins
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 uppercase font-mono">
                    Calories (USDA)
                  </div>
                  <div className="font-mono text-sm font-bold text-amber-800">
                    {recipe.calories} kcal
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 uppercase font-mono">
                    Protein
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-800">
                    {recipe.proteinGrams}g
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-slate-200/80">
                  <div className="text-[11px] text-slate-500 uppercase font-mono">
                    Net Carbs
                  </div>
                  <div className="font-mono text-sm font-bold text-slate-900">
                    {recipe.netCarbsGrams}g
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
                {/* Ingredients Checklist */}
                <div className="lg:col-span-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="font-serif text-lg font-bold text-slate-900">
                      Measured Ingredients ({servingsMultiplier}x Batch)
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500">
                      {unitSystem === 'metric' ? 'Metric Weights' : 'US Customary'}
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {recipe.ingredientsEn.map((ing, idx) => {
                      const key = `${recipe.id}-ing-${idx}`;
                      const isChecked = !!checkedIngredients[key];
                      const formattedAmount = formatIngredientMeasurement(
                        ing.amount * servingsMultiplier,
                        ing.unit,
                        ing.item,
                        unitSystem
                      );
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => toggleIngredient(key)}
                            className={`w-full min-h-[44px] flex items-center justify-between gap-3 p-3 rounded-lg border text-left active:scale-[0.99] transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-emerald-50/60 border-emerald-200 text-slate-400 line-through'
                                : 'bg-white border-slate-200/90 hover:border-amber-800/40 text-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                  isChecked
                                    ? 'bg-emerald-700 border-emerald-700 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {isChecked && (
                                  <CheckCircle2 className="w-3 h-3" />
                                )}
                              </div>
                              <span className="text-xs sm:text-sm font-medium truncate">
                                {ing.item}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-semibold text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded shrink-0">
                              {formattedAmount}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Non-Commercial Recommended Kitchen Equipment Note */}
                  <div className="mt-6 p-4 rounded-xl bg-white border border-slate-200/90">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold mb-1">
                      Recommended Kitchen Equipment
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      {recipe.gearItem.nameEn}
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-600 leading-relaxed">
                      Unsponsored editorial equipment note: Any heavy-bottomed 10-to-12-inch skillet, sheet pan, or baking vessel of similar capacity works reliably for this recipe. CookReel does not sell cookware or attach commercial affiliate store links here.
                    </p>
                  </div>
                </div>

                {/* Interactive Timed Cooking Steps */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-serif text-lg font-bold text-slate-900">
                        Step-by-Step Instructions &amp; Timers
                      </h3>
                      <span className="text-xs font-mono text-slate-500">
                        Click a step to load its timer
                      </span>
                    </div>

                    <div className="space-y-2.5 mb-5">
                      {recipe.stepsEn.map((step, idx) => {
                        const isCurrent = activeStepIndex === idx;
                        return (
                          <div
                            key={idx}
                            onClick={() =>
                              handleSelectStep(idx, step.timerSeconds)
                            }
                            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-white border-amber-800 shadow-xs'
                                : 'bg-white/60 border-slate-200/80 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-5 h-5 rounded-full text-xs font-mono font-bold flex items-center justify-center ${
                                    isCurrent
                                      ? 'bg-amber-800 text-white'
                                      : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <span className="font-bold text-xs sm:text-sm text-slate-900">
                                  {step.title}
                                </span>
                              </div>
                              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 flex items-center gap-1">
                                <Timer className="w-3 h-3 text-amber-800" />
                                {formatTimer(step.timerSeconds)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed pl-7">
                              {step.instruction}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Step Countdown Timer */}
                  <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                        <Timer className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Step {activeStepIndex + 1} Timer
                        </div>
                        <div className="font-mono text-2xl font-bold text-amber-300">
                          {formatTimer(timeLeft)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTimerRunning(!timerRunning)}
                        className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors"
                      >
                        {timerRunning ? 'Pause' : 'Start Timer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setTimeLeft(
                            recipe.stepsEn[activeStepIndex]?.timerSeconds || 90
                          );
                        }}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        aria-label="Reset Timer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: FREQUENTLY ASKED QUESTIONS (FAQ) */}
          <div className="pt-8 border-t border-slate-200">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold mb-4">
              <HelpCircle className="w-4 h-4" />
              <span>5. Frequently Asked Questions (Storage &amp; Reheating)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recipe.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200/90 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-serif text-base font-bold text-slate-900 mb-2">
                      {faq.questionEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {faq.answerEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AUTHOR BIO, CREDENTIALS & E-E-A-T TESTING STANDARDS CARD */}
          <div
            id="author-verification-card"
            className="pt-8 border-t border-slate-200"
          >
            <div className="rounded-2xl border border-slate-200/90 bg-[#FAF9F6] p-6 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-2.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-amber-800 text-white text-[11px] font-mono uppercase tracking-wider font-bold">
                    Editorial Attribution &amp; Standards
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    Published: November 24, 2026 · Last Updated: November 28, 2026
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  {authorProfile.name}{' '}
                  <span className="text-sm font-sans font-normal text-amber-900">
                    — {authorProfile.roleEn}
                  </span>
                </h3>
                <p className="text-xs font-mono text-emerald-800 font-semibold">
                  {authorProfile.credentialsEn}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {authorProfile.bioEn}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed pt-1 border-t border-slate-200/80">
                  <strong className="text-slate-700">Editorial Methodology:</strong>{' '}
                  {authorProfile.testingProtocolEn}
                </p>
              </div>
              <div className="shrink-0 flex flex-col gap-2">
                <Link
                  href="/about"
                  className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors text-center"
                >
                  About CookReel Editorial →
                </Link>
                <Link
                  href="/contact"
                  className="px-4 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition-colors text-center"
                >
                  Contact Editorial Desk
                </Link>
              </div>
            </div>
          </div>

          {/* SECTION 6: SAVE OR SHARE THIS RECIPE (PER-RECIPE CANONICAL SHARE URLS) */}
          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-amber-50/50 p-5 rounded-xl border border-amber-200/70">
            <div>
              <h3 className="font-serif text-base font-bold text-slate-900">
                Save or Share This Recipe
              </h3>
              <p className="text-xs text-slate-600">
                Pin this specific recipe card and dish photo to your weeknight cooking board or send the direct recipe link to your kitchen.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={pinterestShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors"
              >
                <span>Pin Recipe to Pinterest</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors"
              >
                <span>Send via WhatsApp</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors"
              >
                <span>Share on Facebook</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-amber-800 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <span>{copiedUrl ? 'Recipe Link Copied!' : 'Copy Recipe URL'}</span>
              </button>
            </div>
          </div>

          {/* SECTION 7: VERIFIED READER REVIEWS WITH TURNSTILE HUMAN VERIFICATION */}
          <div
            id="reader-reviews"
            className="pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-6">
              <h3 className="font-serif text-lg font-bold text-slate-900 mb-1">
                Reader Reviews ({reviewCount})
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                We only display authentic reviews submitted by readers. We never display fabricated review counts.
              </p>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {recipeReviews.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#FAF9F6] border border-slate-200 text-xs text-slate-600">
                    No reader reviews have been submitted for this recipe yet. Try making it and share your honest feedback using the form!
                  </div>
                ) : (
                  recipeReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200/80"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">
                          {rev.authorName}
                        </span>
                        <span className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-3 h-3 fill-current"
                            />
                          ))}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="lg:col-span-6 p-6 rounded-xl bg-[#FAF9F6] border border-slate-200/90 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-base font-bold text-slate-900">
                  Leave an Honest Recipe Review
                </h4>
              </div>

              {reviewFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs font-semibold ${
                    reviewFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {reviewFeedback.message}
                </div>
              )}

              {/* Hidden Honeypot input against automated bots */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Leave this field blank
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your Name"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:border-amber-800"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  aria-label="Star Rating"
                  className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:border-amber-800"
                >
                  <option value={5}>★★★★★ (5/5 — Tried &amp; Loved)</option>
                  <option value={4}>★★★★☆ (4/5 — Very Good)</option>
                  <option value={3}>★★★☆☆ (3/5 — Good)</option>
                  <option value={2}>★★☆☆☆ (2/5 — Needs Tweaking)</option>
                </select>
              </div>

              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Did you try this recipe or use one of the ingredient substitutions? Share your results..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:border-amber-800"
              />

              <TurnstileVerificationWidget
                onChange={setVerificationState}
                resetSignal={resetSignal}
                compact
              />

              <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewTermsAccepted}
                  onChange={(e) => setReviewTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-amber-800 focus:ring-amber-800"
                />
                <span>
                  I confirm this review is my own genuine feedback and agrees with CookReel&apos;s{' '}
                  <Link href="/terms" className="underline text-amber-800">
                    Community Moderation &amp; Content Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="px-4 py-2.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingReview
                  ? 'Verifying & Posting...'
                  : 'Post Verified Review'}
              </button>
            </form>
          </div>
        </div>
      </article>

      {/* Special Comprehensive Reference Tables & Practice Recipes Showcase for the Essential Cooking Tips Guide */}
      {recipe.slug ===
        'essential-cooking-tips-internal-meat-temperatures-pan-deglazing-herb-storage' && (
        <section className="mt-12 space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                Complete Kitchen Reference Matrices
              </span>
              <h2 className="font-serif text-2xl font-bold text-slate-900 mt-1">
                USDA Internal Meat Temperature Chart, 60-Second Pan Deglazing &amp; 14-Day Herb Storage
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Bookmark or print these three tables for instant reference when searing steaks, roasting poultry, deglazing skillet sauces, or storing weekly grocery herbs.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Table 1: USDA Internal Meat Temperatures + Practice Recipes */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>1. Official USDA Safe Minimum Internal Temperatures</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-emerald-200 text-emerald-950 font-mono uppercase">
                        <th className="py-2 pr-2">Protein / Cut</th>
                        <th className="py-2 px-2">USDA Target</th>
                        <th className="py-2 pl-2">Practice Recipe</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-200/70 text-slate-800">
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          All Poultry (Chicken, Turkey, Duck &amp; Ground)
                        </td>
                        <td className="py-2.5 px-2 font-mono font-bold text-emerald-900">
                          74°C (165°F)
                        </td>
                        <td className="py-2.5 pl-2">
                          <Link
                            href="/recipes/air-fryer-or-skillet-golden-lemon-herb-chicken-thighs"
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Lemon Herb Chicken →
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Whole Beef, Veal, Lamb &amp; Pork Steaks/Chops
                        </td>
                        <td className="py-2.5 px-2 font-mono font-bold text-emerald-900">
                          63°C (145°F) + 3m rest
                        </td>
                        <td className="py-2.5 pl-2">
                          <Link
                            href="/recipes/keto-garlic-herb-butter-ribeye-steak-high-protein"
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Garlic Butter Ribeye →
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Salmon, Trout, Cod &amp; Fin Fish
                        </td>
                        <td className="py-2.5 px-2 font-mono font-bold text-emerald-900">
                          63°C (145°F)
                        </td>
                        <td className="py-2.5 pl-2">
                          <Link
                            href="/recipes/15-minute-crispy-cast-iron-salmon-lemon-caper"
                            className="text-amber-800 font-bold hover:underline"
                          >
                            15-Min Crispy Salmon →
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Ground Beef, Pork &amp; Lamb
                        </td>
                        <td className="py-2.5 px-2 font-mono font-bold text-emerald-900">
                          71°C (160°F)
                        </td>
                        <td className="py-2.5 pl-2">
                          <Link
                            href="/recipes/keto-crispy-smashed-burger-bowls-special-sauce"
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Smashed Burger Bowls →
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Egg Dishes &amp; Reheated Leftovers
                        </td>
                        <td className="py-2.5 px-2 font-mono font-bold text-emerald-900">
                          71–74°C (160–165°F)
                        </td>
                        <td className="py-2.5 pl-2">
                          <Link
                            href="/recipes/one-pan-mediterranean-shakshuka-spiced-poached-eggs"
                            className="text-amber-800 font-bold hover:underline"
                          >
                            Skillet Shakshuka →
                          </Link>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Table 2: 14-Day Fresh Herb Storage Matrix */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-3">
                <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-800 shrink-0" />
                  <span>2. Fresh Herb Storage Matrix (Up to 14 Days Crisp)</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-amber-200 text-amber-950 font-mono uppercase">
                        <th className="py-2 pr-2">Herb Variety</th>
                        <th className="py-2 px-2">Storage Method</th>
                        <th className="py-2 pl-2">Shelf Life</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-200/70 text-slate-800">
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Parsley, Cilantro, Dill &amp; Mint (Soft Tender Stems)
                        </td>
                        <td className="py-2.5 px-2">
                          Trim 1cm off stems, stand upright in jar with 2cm cold water, cover loosely, refrigerate at 4°C (40°F).
                        </td>
                        <td className="py-2.5 pl-2 font-mono font-bold text-amber-900">
                          12–14 Days
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Rosemary, Thyme, Sage &amp; Oregano (Woody Stems)
                        </td>
                        <td className="py-2.5 px-2">
                          Wrap loosely in a barely damp paper towel inside a zip-top bag in the refrigerator crisper drawer.
                        </td>
                        <td className="py-2.5 pl-2 font-mono font-bold text-amber-900">
                          14–21 Days
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Fresh Sweet Basil (Cold-Sensitive Tropical)
                        </td>
                        <td className="py-2.5 px-2">
                          Trim stems and stand in a glass of water on the kitchen counter at room temperature (20°C / 68°F)—never refrigerate.
                        </td>
                        <td className="py-2.5 pl-2 font-mono font-bold text-amber-900">
                          7–10 Days
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-2 font-bold">
                          Chives &amp; Green Scallions
                        </td>
                        <td className="py-2.5 px-2">
                          Stand roots in 2cm water in the fridge or wrap dry in paper towel inside an airtight container.
                        </td>
                        <td className="py-2.5 pl-2 font-mono font-bold text-amber-900">
                          10–14 Days
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Quick Links to Recipes Using Pan Deglazing & Fresh Herbs */}
            <div className="pt-4 border-t border-slate-200">
              <h3 className="font-serif text-lg font-bold text-slate-900 mb-3">
                Practice Pan Deglazing, Skillet Searing &amp; Fresh Herb Finishing with These Recipes:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    slug: '15-minute-crispy-cast-iron-salmon-lemon-caper',
                    title: '15-Min Crispy Cast-Iron Salmon (Lemon-Caper Pan Deglaze)',
                    badge: 'USDA 63°C · Dill & Parsley',
                  },
                  {
                    slug: 'pan-seared-herb-butter-turkey-cutlets-with-cranberry-shallot-jus',
                    title: 'Pan-Seared Herb Butter Turkey Cutlets & Cranberry Shallot Jus',
                    badge: 'USDA 74°C · 60-Sec Fond Jus',
                  },
                  {
                    slug: 'rosemary-garlic-butter-steak-bites-and-caramelized-mushrooms',
                    title: 'Rosemary Garlic Butter Steak Bites & Caramelized Mushrooms',
                    badge: 'USDA 63°C · Fresh Rosemary',
                  },
                  {
                    slug: '15-minute-garlic-butter-shrimp-scampi-linguine',
                    title: '15-Min Garlic Butter Shrimp Scampi Linguine (Broth-Lemon Deglaze)',
                    badge: 'USDA 63°C · Fresh Parsley',
                  },
                ].map((item) => (
                  <Link
                    key={item.slug}
                    href={`/recipes/${item.slug}`}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200 hover:border-amber-800 transition-all flex flex-col justify-between gap-2 group"
                  >
                    <span className="text-[11px] font-mono font-bold text-amber-800 uppercase">
                      {item.badge}
                    </span>
                    <span className="font-serif text-sm font-bold text-slate-900 group-hover:text-amber-800 leading-snug">
                      {item.title}
                    </span>
                    <span className="text-xs font-bold text-amber-800 inline-flex items-center gap-1">
                      <span>Open Recipe</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Related Recipes in the Same Pillar */}
      {relatedRecipes.length > 0 && (
        <section className="mt-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
                More from {categoryObj?.labelEn || 'CookReel'}
              </span>
              <h2 className="font-serif text-2xl font-bold text-slate-900 mt-1">
                Related Step-by-Step Recipes &amp; Guides
              </h2>
            </div>
            <Link
              href={`/category/${recipe.category}`}
              className="text-xs font-bold text-amber-800 hover:underline flex items-center gap-1"
            >
              <span>View All in {categoryObj?.labelEn}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedRecipes.map((rel) => (
              <RecipeCard key={rel.id} recipe={rel} reviews={reviews} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
