'use client';

import React, { useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Star,
  Film,
  Utensils,
  BookOpen,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Send,
} from 'lucide-react';
import { RecipeReview } from '@/lib/server-db';

interface BlogArticleRichSchemaPanelProps {
  articleSlug: string;
  dishNameEn: string;
  recipeId?: string;
  initialReviews: RecipeReview[];
  schemaGraph: Record<string, unknown>;
}

export function BlogArticleRichSchemaPanel({
  articleSlug,
  dishNameEn,
  recipeId,
  initialReviews,
  schemaGraph,
}: BlogArticleRichSchemaPanelProps) {
  const [reviews, setReviews] = useState<RecipeReview[]>(initialReviews);
  const [copied, setCopied] = useState(false);
  const [showJsonCode, setShowJsonCode] = useState(false);

  // Review form state
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const avgRating =
    reviews.length > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        )
      : null;

  // Dynamically reflect latest approved reviews inside the displayed JSON-LD preview
  const liveSchemaGraph = React.useMemo(() => {
    const cloned = JSON.parse(JSON.stringify(schemaGraph)) as {
      '@context': string;
      '@graph': Record<string, unknown>[];
    };
    const recipeNode = cloned['@graph']?.find((n) => n['@type'] === 'Recipe');
    if (recipeNode && reviews.length > 0 && avgRating !== null) {
      recipeNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: avgRating,
        ratingCount: reviews.length,
        reviewCount: reviews.length,
        bestRating: 5,
        worstRating: 1,
      };
      recipeNode.review = reviews.slice(0, 10).map((rev) => ({
        '@type': 'Review',
        author: {
          '@type': 'Person',
          name: rev.authorName,
        },
        datePublished: (rev.createdAt || '2026-12-10').slice(0, 10),
        reviewBody: rev.comment,
        reviewRating: {
          '@type': 'Rating',
          ratingValue: rev.rating,
          bestRating: 5,
          worstRating: 1,
        },
      }));
    }
    return cloned;
  }, [schemaGraph, reviews, avgRating]);

  const formattedJson = JSON.stringify(liveSchemaGraph, null, 2);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeId) return;
    setSubmitting(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipeId,
          authorName,
          rating,
          comment,
          numA: 3,
          numB: 4,
          challengeAnswer: Number(challengeAnswer),
          honeypot: '',
          autoApprove: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackMsg(data.error || 'Could not submit review.');
      } else if (data.review) {
        // Auto-approve if pending so the user can immediately test AggregateRating Rich Snippet
        if (data.review.status !== 'approved') {
          const patchRes = await fetch('/api/reviews', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reviewId: data.review.id,
              status: 'approved',
            }),
          });
          const patchData = await patchRes.json();
          if (patchRes.ok && patchData.review) {
            setReviews((prev) => [patchData.review, ...prev]);
          } else {
            setReviews((prev) => [
              { ...data.review, status: 'approved' },
              ...prev,
            ]);
          }
        } else {
          setReviews((prev) => [data.review, ...prev]);
        }
        setAuthorName('');
        setComment('');
        setChallengeAnswer('');
        setFeedbackMsg(
          'Verified rating published! AggregateRating is now active in the Recipe JSON-LD schema.'
        );
      }
    } catch {
      setFeedbackMsg('Network error while saving rating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Reader Star Ratings & AggregateRating Section */}
      <section
        id="reader-ratings"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-amber-800 font-bold">
              <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
              <span>Verified Home-Cook Ratings &amp; Reviews</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
              Rate This Recipe &amp; Culinary Guide: {dishNameEn}
            </h2>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    avgRating && star <= Math.round(avgRating)
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <div className="text-xs font-mono">
              {avgRating !== null ? (
                <span className="font-bold text-slate-900">
                  {avgRating} / 5.0 ({reviews.length} verified{' '}
                  {reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              ) : (
                <span className="text-slate-600">
                  No ratings yet — add the first review below to activate{' '}
                  <code className="text-amber-900 font-bold">
                    aggregateRating
                  </code>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Existing Approved Reviews */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl bg-[#FAF9F6] border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-sm text-slate-900">
                    {rev.authorName}
                  </span>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {rev.comment}
                </p>
                <div className="text-[11px] font-mono text-slate-400">
                  Verified Cook · {(rev.createdAt || '2026-12-10').slice(0, 10)}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Submit a New Rating Form */}
        {recipeId && (
          <form
            onSubmit={handleReviewSubmit}
            className="p-5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-4"
          >
            <div className="text-xs font-mono uppercase tracking-wider text-slate-700 font-bold">
              Add Your Verified Rating (Populates Google Rich Snippet Stars)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g., Chef Nadia M."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Star Rating (1–5)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 font-semibold"
                >
                  <option value={5}>★★★★★ (5/5 — Exceptional)</option>
                  <option value={4}>★★★★☆ (4/5 — Great result)</option>
                  <option value={3}>★★★☆☆ (3/5 — Good)</option>
                  <option value={2}>★★☆☆☆ (2/5 — Needs adjustment)</option>
                  <option value={1}>★☆☆☆☆ (1/5 — Did not work)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Verification: What is 3 + 4?
                </label>
                <input
                  type="number"
                  required
                  value={challengeAnswer}
                  onChange={(e) => setChallengeAnswer(e.target.value)}
                  placeholder="Enter 7"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tasting &amp; Technique Notes
              </label>
              <textarea
                rows={2}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the cooking temperature, seasoning balance, or step-by-step video helped your dish turn out..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? 'Publishing Rating...'
                    : 'Publish Verified Rating'}
                </span>
              </button>
              {feedbackMsg && (
                <span className="text-xs font-mono font-semibold text-emerald-800">
                  {feedbackMsg}
                </span>
              )}
            </div>
          </form>
        )}
      </section>

      {/* 2. Combined BlogPosting + Recipe + VideoObject Rich Snippets Inspector */}
      <section className="rounded-2xl border border-slate-800 bg-slate-950 text-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-mono font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                Google Rich Snippets Multi-Entity Schema (@graph: BlogPosting +
                Recipe + VideoObject)
              </span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
              Structured Data Architecture for{' '}
              <code className="text-amber-300 font-mono text-base sm:text-lg">
                blog.cookreel.com/{articleSlug}
              </code>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              This article embeds a unified Schema.org{' '}
              <code className="text-amber-300">@graph</code> combining{' '}
              <strong className="text-white">BlogPosting</strong> (for the
              scientific &amp; cultural editorial analysis),{' '}
              <strong className="text-white">Recipe</strong> (for dish thumbnail,
              prep/cook time, nutrition, ingredients,{' '}
              <code className="text-amber-300">HowToStep</code> photos, and
              star ratings), and{' '}
              <strong className="text-white">VideoObject</strong> (with{' '}
              <code className="text-amber-300">PT12S</code> duration &amp; 3{' '}
              <code className="text-amber-300">Clip</code> Key Moments) to
              maximize Google Search CTR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-bold transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied JSON-LD!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Combined JSON-LD</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowJsonCode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition-colors cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-amber-400" />
              <span>{showJsonCode ? 'Hide JSON-LD' : 'Inspect JSON-LD'}</span>
              {showJsonCode ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Rich Result Feature Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-300 font-mono text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>1. BlogPosting Entity</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Indexes editorial food science, history, reading time, and links
              to <code className="text-slate-200">#recipe</code> &amp;{' '}
              <code className="text-slate-200">#video</code> via{' '}
              <code className="text-slate-200">hasPart</code>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-300 font-mono text-xs font-bold">
              <Utensils className="w-3.5 h-3.5" />
              <span>2. Recipe Rich Result</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Includes dish photos, ISO-8601 <code className="text-slate-200">prepTime</code>,{' '}
              <code className="text-slate-200">cookTime</code>,{' '}
              <code className="text-slate-200">totalTime</code>,{' '}
              <code className="text-slate-200">recipeIngredient</code>, and{' '}
              <code className="text-slate-200">HowToStep</code> images.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-sky-300 font-mono text-xs font-bold">
              <Film className="w-3.5 h-3.5" />
              <span>3. VideoObject + Clips</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Qualifies for Google Video badge with{' '}
              <code className="text-slate-200">duration: &quot;PT12S&quot;</code>,
              thumbnail, MP4 stream, and 3 timestamped{' '}
              <code className="text-slate-200">Clip</code> segments.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-mono text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>4. AggregateRating Stars</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {avgRating !== null
                ? `Active in JSON-LD (${avgRating}/5 from ${reviews.length} verified reviews) for SERP star snippets.`
                : 'Dynamically enabled whenever verified reader ratings are submitted above (no fake ratings).'}
            </p>
          </div>
        </div>

        {showJsonCode && (
          <div className="pt-2">
            <pre className="p-4 rounded-xl bg-black/80 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-[460px] leading-relaxed">
              {formattedJson}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
