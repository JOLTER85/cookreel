import {
  CulinaryRecipe,
  SITE_ARCHITECTURE,
  SITE_ORIGIN,
  getAuthorProfile,
} from '@/lib/cookreel-data';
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
