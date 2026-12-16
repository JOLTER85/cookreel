import {
  CulinaryRecipe,
  SITE_ARCHITECTURE,
  SITE_ORIGIN,
  getAuthorProfile,
  findRecipeBySlug,
} from '@/lib/cookreel-data';
import {
  WorldCuisineArticle,
  BLOG_SUBDOMAIN_ORIGIN,
} from '@/lib/world-cuisines-data';
import { RecipeReview } from '@/lib/server-db';

export function inferRecipeCuisine(recipe: CulinaryRecipe): string {
  const text = `${recipe.titleEn} ${recipe.subtitleEn}`.toLowerCase();
  if (
    text.includes('tagliatelle') ||
    text.includes('linguine') ||
    text.includes('tuscan') ||
    text.includes('parmesan') ||
    text.includes('pasta')
  ) {
    return 'Italian & Mediterranean';
  }
  if (
    text.includes('moroccan') ||
    text.includes('tagine') ||
    text.includes('harira') ||
    text.includes('chermoula') ||
    text.includes('ras el hanout')
  ) {
    return 'Moroccan & North African';
  }
  if (
    text.includes('shakshuka') ||
    text.includes('mediterranean') ||
    text.includes('lentil')
  ) {
    return 'Mediterranean & Middle Eastern';
  }
  if (text.includes('quesadilla') || text.includes('fajita') || text.includes('taco')) {
    return 'Mexican & Tex-Mex';
  }
  if (text.includes('fried rice') || text.includes('teriyaki') || text.includes('sesame')) {
    return 'East Asian';
  }
  if (
    text.includes('ribeye') ||
    text.includes('bistro') ||
    text.includes('shallot jus') ||
    text.includes('brie')
  ) {
    return 'French & European Bistro';
  }
  return 'American & International';
}

export function buildRecipeJsonLdNode(
  recipe: CulinaryRecipe,
  approvedReviews: RecipeReview[] = []
): Record<string, unknown> {
  const categoryObj = SITE_ARCHITECTURE.find((c) => c.slug === recipe.category);
  const fullImageUrl = recipe.image.startsWith('http')
    ? recipe.image
    : `${SITE_ORIGIN}${recipe.image}`;

  const galleryUrls = (recipe.stepGalleryImages || []).map((img) =>
    img.startsWith('http') ? img : `${SITE_ORIGIN}${img}`
  );

  const authorProfile = getAuthorProfile(recipe.authorName);

  const recipeNode: Record<string, unknown> = {
    '@type': 'Recipe',
    '@id': `${SITE_ORIGIN}/recipes/${recipe.slug}#recipe`,
    url: `${SITE_ORIGIN}/recipes/${recipe.slug}`,
    name: recipe.titleEn,
    description: recipe.subtitleEn,
    image: Array.from(new Set([fullImageUrl, ...galleryUrls])),
    author: {
      '@type': 'Organization',
      name: authorProfile.name,
      description: authorProfile.credentialsEn,
      url: `${SITE_ORIGIN}/about`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'CookReel',
      url: SITE_ORIGIN,
    },
    datePublished: '2026-11-24',
    dateModified: '2026-11-28',
    prepTime: `PT${recipe.prepMinutes}M`,
    cookTime: `PT${recipe.cookMinutes}M`,
    totalTime: `PT${recipe.prepMinutes + recipe.cookMinutes}M`,
    recipeYield: '2 servings',
    recipeCategory: categoryObj?.labelEn || 'Main Course',
    recipeCuisine: inferRecipeCuisine(recipe),
    keywords: `${recipe.titleEn}, ${recipe.categoryLabelEn}, step-by-step recipe, 1:1 ingredient substitutions, USDA safe internal temperature`,
    nutrition: {
      '@type': 'NutritionInformation',
      calories: `${recipe.calories} calories`,
      proteinContent: `${recipe.proteinGrams} g`,
      carbohydrateContent: `${recipe.netCarbsGrams} g`,
      servingSize: '1 serving (recipe yields 2 servings)',
    },
    recipeIngredient: (recipe.ingredientsEn || []).map(
      (i) => `${i.amount} ${i.unit} ${i.item}`
    ),
    recipeInstructions: (recipe.stepsEn || []).map((s, index) => {
      const stepImg =
        galleryUrls[index] ||
        galleryUrls[galleryUrls.length - 1] ||
        fullImageUrl;
      return {
        '@type': 'HowToStep',
        position: index + 1,
        name: s.title,
        text: s.instruction,
        url: `${SITE_ORIGIN}/recipes/${recipe.slug}#step-${index + 1}`,
        image: stepImg,
      };
    }),
  };

  // Only include aggregateRating & review array when authentic approved reader reviews exist
  if (approvedReviews.length > 0) {
    const avgRating = Number(
      (
        approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
        approvedReviews.length
      ).toFixed(1)
    );
    recipeNode.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: avgRating,
      ratingCount: approvedReviews.length,
      reviewCount: approvedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    recipeNode.review = approvedReviews.slice(0, 10).map((rev) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: rev.authorName,
      },
      datePublished: (rev.createdAt || '2026-11-28').slice(0, 10),
      reviewBody: rev.comment,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: rev.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }

  // Only include VideoObject when the recipe has a matching dedicated video clip
  if (recipe.videoUrl) {
    recipeNode.video = {
      '@type': 'VideoObject',
      name: `${recipe.titleEn} — Step-by-Step Video Clip`,
      description: recipe.subtitleEn,
      thumbnailUrl: [fullImageUrl],
      contentUrl: `${SITE_ORIGIN}${recipe.videoUrl}`,
      embedUrl: `${SITE_ORIGIN}/recipes/${recipe.slug}#step-by-step-visuals`,
      uploadDate: '2026-11-24T08:00:00Z',
      duration: 'PT12S',
    };
  }

  return recipeNode;
}

/**
 * Parses prep and cook minutes from an article summary like "Prep 15m · Cook 25m · Serves 4"
 * or falls back to the linked CulinaryRecipe timing.
 */
function resolveBlogArticleTimings(
  article: WorldCuisineArticle,
  linkedRecipe?: CulinaryRecipe
): { prepMinutes: number; cookMinutes: number; totalMinutes: number; yieldText: string } {
  const prepMatch = article.prepAndCookSummaryEn.match(/Prep\s+(\d+)\s*m/i);
  const cookMatch = article.prepAndCookSummaryEn.match(/Cook\s+(\d+)\s*m/i);
  const servesMatch = article.prepAndCookSummaryEn.match(/Serves\s+([0-9–-]+)/i);

  const prepMinutes = prepMatch
    ? Number(prepMatch[1])
    : linkedRecipe?.prepMinutes || 15;
  const cookMinutes = cookMatch
    ? Number(cookMatch[1])
    : linkedRecipe?.cookMinutes || 20;
  const totalMinutes = prepMinutes + cookMinutes;
  const yieldText = servesMatch
    ? `${servesMatch[1]} servings`
    : '2 servings';

  return { prepMinutes, cookMinutes, totalMinutes, yieldText };
}

/**
 * Builds the combined BlogPosting + Recipe + VideoObject + BreadcrumbList JSON-LD @graph
 * for an individual blog article page (/blog/[slug] / blog.cookreel.com/[slug]).
 *
 * This dual-entity architecture preserves BlogPosting for editorial & food-science indexing
 * while embedding and cross-linking a full Recipe + VideoObject (with Key Moments Clips)
 * so the article qualifies for Google Recipe Rich Snippets (dish thumbnail, cooking time,
 * video badge & duration, and star ratings when authentic user reviews are present).
 */
export function buildBlogArticleRichSchemaGraph(
  article: WorldCuisineArticle,
  approvedReviews: RecipeReview[] = []
): Record<string, unknown> {
  const linkedRecipe = findRecipeBySlug(article.relatedRecipeSlug);
  const articleCanonicalUrl = `${SITE_ORIGIN}/blog/${article.slug}`;
  const blogSubdomainUrl = `${BLOG_SUBDOMAIN_ORIGIN}/${article.slug}`;

  const heroImageUrl = article.heroImage.startsWith('http')
    ? article.heroImage
    : `${SITE_ORIGIN}${article.heroImage}`;

  const galleryUrls = (linkedRecipe?.stepGalleryImages || []).map((img) =>
    img.startsWith('http') ? img : `${SITE_ORIGIN}${img}`
  );
  const allImages = Array.from(new Set([heroImageUrl, ...galleryUrls]));

  const effectiveVideoPath = article.videoUrl || linkedRecipe?.videoUrl;
  const effectiveVideoUrl = effectiveVideoPath
    ? effectiveVideoPath.startsWith('http')
      ? effectiveVideoPath
      : `${SITE_ORIGIN}${effectiveVideoPath}`
    : undefined;

  const { prepMinutes, cookMinutes, totalMinutes, yieldText } =
    resolveBlogArticleTimings(article, linkedRecipe);

  const authorProfile = getAuthorProfile(article.authorName);

  // Build VideoObject with Key Moments (Clip) when video exists
  const stageClips = (
    article.videoBreakdownStagesEn && article.videoBreakdownStagesEn.length > 0
      ? article.videoBreakdownStagesEn
      : article.signatureTechniqueStepsEn.slice(0, 3).map((s, idx) => ({
          timeRange: `${idx * 4}s - ${(idx + 1) * 4}s`,
          title: s.title,
          detail: s.detail,
        }))
  ).map((stage, idx) => ({
    '@type': 'Clip',
    name: stage.title,
    startOffset: idx * 4,
    endOffset: (idx + 1) * 4,
    url: `${articleCanonicalUrl}#video-stage-${idx + 1}`,
  }));

  const videoObjectNode: Record<string, unknown> | undefined = effectiveVideoUrl
    ? {
        '@type': 'VideoObject',
        '@id': `${articleCanonicalUrl}#video`,
        name: `${article.dishNameEn} — Culinary Science & Step-by-Step Cooking Video`,
        description: article.subtitleEn,
        thumbnailUrl: allImages,
        contentUrl: effectiveVideoUrl,
        embedUrl: `${articleCanonicalUrl}#companion-video`,
        uploadDate: `${article.publishedDate}T08:00:00Z`,
        duration: 'PT12S',
        hasPart: stageClips,
      }
    : undefined;

  // Build combined recipeIngredient array (measured ingredients from linked recipe + article key aromatics)
  const measuredIngredients = (linkedRecipe?.ingredientsEn || []).map(
    (i) => `${i.amount} ${i.unit} ${i.item}`
  );
  const recipeIngredients =
    measuredIngredients.length > 0
      ? measuredIngredients
      : article.flavorProfileAndSpicesEn.keyAromatics;

  // Build HowToStep instructions combining the article's signature technique steps and step photos/video clips
  const recipeInstructions = article.signatureTechniqueStepsEn.map(
    (step, index) => {
      const stepImg =
        galleryUrls[index] ||
        galleryUrls[galleryUrls.length - 1] ||
        heroImageUrl;
      const stepNode: Record<string, unknown> = {
        '@type': 'HowToStep',
        position: index + 1,
        name: step.title,
        text: step.detail,
        url: `${articleCanonicalUrl}#step-${index + 1}`,
        image: stepImg,
      };
      if (videoObjectNode && stageClips[index]) {
        stepNode.video = {
          '@id': `${articleCanonicalUrl}#video`,
        };
      }
      return stepNode;
    }
  );

  const categoryObj = linkedRecipe
    ? SITE_ARCHITECTURE.find((c) => c.slug === linkedRecipe.category)
    : undefined;

  const recipeNode: Record<string, unknown> = {
    '@type': 'Recipe',
    '@id': `${articleCanonicalUrl}#recipe`,
    mainEntityOfPage: articleCanonicalUrl,
    url: articleCanonicalUrl,
    name: article.dishNameEn,
    headline: article.titleEn,
    description: article.subtitleEn,
    image: allImages,
    author: {
      '@type': 'Organization',
      name: authorProfile.name,
      description: authorProfile.credentialsEn,
      url: `${SITE_ORIGIN}/about`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'CookReel',
      url: SITE_ORIGIN,
    },
    datePublished: article.publishedDate,
    dateModified: article.updatedDate,
    prepTime: `PT${prepMinutes}M`,
    cookTime: `PT${cookMinutes}M`,
    totalTime: `PT${totalMinutes}M`,
    recipeYield: yieldText,
    recipeCategory: categoryObj?.labelEn || 'Main Course',
    recipeCuisine: article.countryOriginEn,
    keywords: `${article.dishNameEn}, ${article.countryOriginEn}, ${article.regionLabelEn}, food science, step-by-step recipe, 1:1 ingredient substitutions`,
    nutrition: {
      '@type': 'NutritionInformation',
      calories: `${linkedRecipe?.calories || 440} calories`,
      proteinContent: `${linkedRecipe?.proteinGrams || 28} g`,
      carbohydrateContent: `${linkedRecipe?.netCarbsGrams || 24} g`,
      servingSize: `1 serving (recipe yields ${yieldText})`,
    },
    recipeIngredient: recipeIngredients,
    recipeInstructions,
  };

  if (videoObjectNode) {
    recipeNode.video = videoObjectNode;
  }

  // Only include aggregateRating & review array when authentic approved reader reviews exist
  if (approvedReviews.length > 0) {
    const avgRating = Number(
      (
        approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
        approvedReviews.length
      ).toFixed(1)
    );
    recipeNode.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: avgRating,
      ratingCount: approvedReviews.length,
      reviewCount: approvedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    recipeNode.review = approvedReviews.slice(0, 10).map((rev) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: rev.authorName,
      },
      datePublished: (rev.createdAt || article.updatedDate).slice(0, 10),
      reviewBody: rev.comment,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: rev.rating,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }

  const blogPostingNode: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': `${articleCanonicalUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleCanonicalUrl,
    },
    url: articleCanonicalUrl,
    sameAs: blogSubdomainUrl,
    headline: article.titleEn,
    name: article.titleEn,
    alternativeHeadline: `${article.dishNameEn} — Food Science, Technique & Practical Recipe`,
    description: article.subtitleEn,
    image: allImages,
    datePublished: article.publishedDate,
    dateModified: article.updatedDate,
    articleSection: article.regionLabelEn,
    inLanguage: 'en-US',
    timeRequired: `PT${article.readingMinutes}M`,
    author: {
      '@type': 'Organization',
      name: authorProfile.name,
      description: authorProfile.credentialsEn,
      url: `${SITE_ORIGIN}/about`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'CookReel',
      url: SITE_ORIGIN,
    },
    // Explicitly connect BlogPosting to the embedded Recipe and VideoObject
    about: {
      '@id': `${articleCanonicalUrl}#recipe`,
    },
    hasPart: [
      {
        '@id': `${articleCanonicalUrl}#recipe`,
      },
      ...(videoObjectNode ? [{ '@id': `${articleCanonicalUrl}#video` }] : []),
    ],
    ...(videoObjectNode ? { video: { '@id': `${articleCanonicalUrl}#video` } } : {}),
  };

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': `${articleCanonicalUrl}#breadcrumb`,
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
        name: 'blog.cookreel.com',
        item: `${SITE_ORIGIN}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.dishNameEn,
        item: articleCanonicalUrl,
      },
    ],
  };

  const graphNodes: Record<string, unknown>[] = [
    blogPostingNode,
    recipeNode,
    ...(videoObjectNode ? [videoObjectNode] : []),
    breadcrumbNode,
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };
}

/**
 * Builds the combined Blog + BlogPosting + Recipe + VideoObject + ItemList JSON-LD @graph
 * for the blog hub pages (/blog and /world-cuisines).
 */
export function buildBlogHubRichSchemaGraph(
  articles: WorldCuisineArticle[],
  allApprovedReviews: RecipeReview[] = [],
  hubPath: '/blog' | '/world-cuisines' = '/blog'
): Record<string, unknown> {
  const hubUrl = `${SITE_ORIGIN}${hubPath}`;

  const blogPosts = articles.map((art) => {
    const linkedRecipe = findRecipeBySlug(art.relatedRecipeSlug);
    const articleReviews = linkedRecipe
      ? allApprovedReviews.filter((r) => r.recipeId === linkedRecipe.id)
      : [];

    const fullGraph = buildBlogArticleRichSchemaGraph(art, articleReviews) as {
      '@graph': Record<string, unknown>[];
    };
    const blogPostingNode = fullGraph['@graph'].find(
      (n) => n['@type'] === 'BlogPosting'
    );
    const recipeNode = fullGraph['@graph'].find((n) => n['@type'] === 'Recipe');
    const videoNode = fullGraph['@graph'].find(
      (n) => n['@type'] === 'VideoObject'
    );

    return {
      ...blogPostingNode,
      // Embed the Recipe and VideoObject directly inside each BlogPosting entry on the hub
      about: recipeNode,
      ...(videoNode ? { video: videoNode } : {}),
    };
  });

  const itemListElements = articles.map((art, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: art.titleEn,
    url: `${SITE_ORIGIN}/blog/${art.slug}`,
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id':
          hubPath === '/blog'
            ? `${BLOG_SUBDOMAIN_ORIGIN}/#blog`
            : `${SITE_ORIGIN}/world-cuisines#blog`,
        mainEntityOfPage: hubUrl,
        name:
          hubPath === '/blog'
            ? 'CookReel Culinary Blog (blog.cookreel.com)'
            : 'CookReel Famous World Cuisines & Global Culinary Blog',
        alternateName: 'blog.cookreel.com',
        description:
          'Official CookReel Culinary Blog combining editorial food science, regional culinary history, practical measured recipes, and 12-second step-by-step cooking videos.',
        url: hubUrl,
        sameAs: [BLOG_SUBDOMAIN_ORIGIN, `${SITE_ORIGIN}/world-cuisines`],
        publisher: {
          '@type': 'Organization',
          name: 'CookReel',
          url: SITE_ORIGIN,
        },
        blogPost: blogPosts,
      },
      {
        '@type': 'ItemList',
        '@id': `${hubUrl}#itemlist`,
        name: 'CookReel Culinary Blog Articles & Recipes',
        numberOfItems: articles.length,
        itemListElement: itemListElements,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${hubUrl}#breadcrumb`,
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
            name:
              hubPath === '/blog'
                ? 'Culinary Blog (blog.cookreel.com)'
                : 'World Cuisines Blog',
            item: hubUrl,
          },
        ],
      },
    ],
  };
}


