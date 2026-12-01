export type WorldRegionSlug =
  | 'mediterranean-europe'
  | 'middle-east-north-africa'
  | 'east-southeast-asia'
  | 'south-central-asia'
  | 'americas-latin';

export interface WorldRegionMeta {
  slug: WorldRegionSlug;
  labelEn: string;
  shortLabelEn: string;
  descriptionEn: string;
}

export const WORLD_REGIONS: WorldRegionMeta[] = [
  {
    slug: 'mediterranean-europe',
    labelEn: 'Mediterranean & European Classics',
    shortLabelEn: 'Mediterranean & Europe',
    descriptionEn:
      'Italian pasta emulsions, Spanish rice dishes, French bistro searing, and Greek olive-oil techniques.',
  },
  {
    slug: 'middle-east-north-africa',
    labelEn: 'Middle Eastern & North African Heritage',
    shortLabelEn: 'Middle East & North Africa',
    descriptionEn:
      'Moroccan tagines, spiced Maghrebi shakshuka, Levantine warm spice blends, and slow-simmered sauces.',
  },
  {
    slug: 'east-southeast-asia',
    labelEn: 'East & Southeast Asian Street & Wok',
    shortLabelEn: 'East & Southeast Asia',
    descriptionEn:
      'High-heat wok hei rice noodles, Japanese dashi & umami glazes, and Thai aromatic curry balances.',
  },
  {
    slug: 'south-central-asia',
    labelEn: 'South Asian Spiced & Tandoor Traditions',
    shortLabelEn: 'South Asia',
    descriptionEn:
      'Whole-spice blooming (tadka), yogurt marinades, fragrant basmati biryanis, and velvety tomato-butter gravies.',
  },
  {
    slug: 'americas-latin',
    labelEn: 'Latin American & New World Favorites',
    shortLabelEn: 'The Americas',
    descriptionEn:
      'Charred Mexican chilies, slow-braised tacos, Peruvian citrus marinades, and crispy cast-iron searing.',
  },
];

export interface WorldCuisineArticle {
  id: string;
  slug: string;
  titleEn: string;
  subtitleEn: string;
  dishNameEn: string;
  countryOriginEn: string;
  regionSlug: WorldRegionSlug;
  regionLabelEn: string;
  heroImage: string;
  readingMinutes: number;
  prepAndCookSummaryEn: string;
  usdaSafetyTempEn: string;
  publishedDate: string;
  updatedDate: string;
  authorName: 'CookReel Editorial';
  culturalHistoryParagraphsEn: string[];
  flavorProfileAndSpicesEn: {
    keyAromatics: string[];
    flavorBalanceNoteEn: string;
  };
  signatureTechniqueStepsEn: {
    title: string;
    detail: string;
  }[];
  pantrySubstitutionsEn: {
    traditionalIngredient: string;
    homeKitchenSwap: string;
    ratioAndNote: string;
  }[];
  servingAndPairingNoteEn: string;
  relatedRecipeSlug: string;
  relatedRecipeTitleEn: string;
}

export const WORLD_CUISINES_BLOG_ARTICLES: WorldCuisineArticle[] = [
  {
    id: 'wc-01',
    slug: 'italian-pasta-emulsion-cacio-e-pepe-and-truffle-tagliatelle',
    titleEn:
      'The Science of Roman & Northern Italian Pasta Emulsions: From Cacio e Pepe to Truffle Tagliatelle',
    subtitleEn:
      'How starchy pasta cooking water, finely grated aged cheeses, and controlled pan temperatures create glossy restaurant-grade sauces without heavy cream.',
    dishNameEn: 'Roman Pasta Emulsion & Truffle Tagliatelle',
    countryOriginEn: 'Italy (Rome & Piedmont)',
    regionSlug: 'mediterranean-europe',
    regionLabelEn: 'Mediterranean & Europe',
    heroImage: '/images/recipe_truffle_pasta_1795527116427.jpg',
    readingMinutes: 6,
    prepAndCookSummaryEn: '20 Mins Total · Skillet Emulsion Technique',
    usdaSafetyTempEn: 'Simmer sauce at 74°C (165°F); toss cheese off direct heat below 68°C (155°F)',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'Across Italy’s culinary regions—from the shepherd trails of Lazio where Cacio e Pepe was born to the woodland truffle kitchens of Piedmont and Umbria—great pasta sauces rely on technique rather than long ingredient lists. Historically, Roman pastoral cooks carried shelf-stable aged Pecorino Romano, black peppercorns, and dried pasta, relying on the starch released during boiling to bind fat and cheese into a velvety coating.',
      'In Northern Italy, rich egg-yolk ribbons of tagliatelle and tajarin evolved alongside local dairy butter, wild Porcini or Cremini mushrooms, and shaved truffle. When home cooks attempt these iconic Italian dishes, the most common pitfall is overheating the cheese, which causes the milk proteins (casein) to clump into stringy threads rather than forming a smooth emulsion.',
      'By pulling the skillet off the burner for 45 seconds before whisking in finely microplaned Parmigiano-Reggiano or Pecorino together with starchy pasta water (around 60–65°C / 140–150°F), you create a stable oil-in-water emulsion that clings to every strand.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        '24-Month Aged Parmigiano-Reggiano or Pecorino Romano',
        'Toasted Tellicherry Black Peppercorns',
        'Earthy Cremini / Porcini Mushrooms & White Truffle Infused Oil',
        'Fresh Flat-Leaf Italian Parsley & Garlic Cloves',
      ],
      flavorBalanceNoteEn:
        'Deep savory umami (glutamates from aged cheese and browned mushrooms) balanced by toasted peppercorn warmth and starchy silkiness.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Boil Pasta in Less Water to Concentrate Starch',
        detail:
          'Use roughly 2.5 liters (10 cups) of salted water per 250g (8.8 oz) of pasta instead of a huge pot. Higher starch concentration in the water acts as a natural emulsifier when whisked with butter or olive oil.',
      },
      {
        title: 'Transfer Pasta 2 Minutes Before Al Dente',
        detail:
          'Move the ribbons directly into the warm skillet with 90ml (6 tbsp) of starchy cooking water so the pasta absorbs flavor while finishing its hydration in the pan.',
      },
      {
        title: 'Emulsify Off the Heat ("Mantecatura")',
        detail:
          'Remove the skillet completely from the burner, add cold cubed butter and finely grated cheese, and toss vigorously for 45 seconds until glossy.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Fresh Tagliatelle or Tonnarelli (250g)',
        homeKitchenSwap: 'Dried Fettuccine or Spaghetti',
        ratioAndNote: 'Use 1:1 by weight (250g); boil 2 minutes longer before pan-finishing.',
      },
      {
        traditionalIngredient: 'Pecorino Romano DOP (60g)',
        homeKitchenSwap: 'Aged Parmigiano-Reggiano or Grana Padano',
        ratioAndNote: 'Use 1:1 by weight (60g) plus 1/4 tsp extra flaky sea salt.',
      },
    ],
    servingAndPairingNoteEn:
      'Serve immediately in warmed shallow bowls topped with freshly cracked black pepper and a crisp bitter-green salad dressed with lemon and extra-virgin olive oil.',
    relatedRecipeSlug: '20-minute-creamy-black-truffle-mushroom-tagliatelle',
    relatedRecipeTitleEn: '20-Minute Creamy Truffle & Wild Mushroom Tagliatelle',
  },
  {
    id: 'wc-02',
    slug: 'north-african-and-levantine-shakshuka-spiced-tomato-poached-eggs',
    titleEn:
      'North African & Levantine Shakshuka: The Heritage of Spiced Tomato & Bell Pepper Skillet Eggs',
    subtitleEn:
      'Tracing the journey of Shakshuka from Maghrebi Tunisia and Morocco across the eastern Mediterranean—and how to poach jammy eggs in a cumin-paprika tomato reduction.',
    dishNameEn: 'Maghrebi & Levantine Shakshuka',
    countryOriginEn: 'Tunisia, Morocco & The Levant',
    regionSlug: 'middle-east-north-africa',
    regionLabelEn: 'Middle East & North Africa',
    heroImage: '/images/recipe_mediterranean_shakshuka_1795529480892.jpg',
    readingMinutes: 6,
    prepAndCookSummaryEn: '20 Mins Total · One-Skillet Simmer & Poach',
    usdaSafetyTempEn:
      'Cook eggs until whites are firmly set (71°C / 160°F for firm eggs; or serve immediately if runny yolks are preferred)',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'The word "Shakshuka" derives from North African Arabic slang meaning "a mixture" or "shaken together." Originating in the Maghreb region—particularly Tunisia, Algeria, and Morocco—after Columbian-exchange tomatoes and sweet capsicum peppers became staples of Mediterranean agriculture, the dish began as a hearty working-class stew of charred peppers, garlic, olive oil, and warm spices.',
      'Over generations, Shakshuka traveled across Egypt and the Levant, becoming one of the world’s most celebrated all-day skillet meals. In Tunisian kitchens, it is often spiked with fiery harissa paste and caraway seed, whereas Levantine and Moroccan variations frequently incorporate sweet smoked paprika, ground cumin, fresh coriander leaf (cilantro), and tangy crumbled sheep’s milk feta.',
      'The culinary secret to authentic Shakshuka lies in reducing the crushed tomato and roasted red pepper base until thick enough to hold distinct indentations with the back of a spoon before cracking in the eggs. If the sauce is too watery, the egg whites disperse instead of poaching neatly into tender pockets.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Toasted Ground Cumin & Sweet Smoked Paprika',
        'North African Harissa or Pinch of Cayenne Pepper',
        'Sweet Red Bell Peppers, Yellow Onion & Crushed Garlic',
        'Tangy Sheep-Milk Feta & Fresh Cilantro / Parsley',
      ],
      flavorBalanceNoteEn:
        'Sweet caramelized bell peppers and acidic tomatoes rounded by earthy cumin, gentle chili heat, and rich egg yolks.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Bloom Cumin & Paprika in Olive Oil',
        detail:
          'Add ground cumin and smoked paprika directly to the softened onions and peppers for 45 seconds before adding tomatoes so their fat-soluble aroma compounds open up.',
      },
      {
        title: 'Reduce the Tomato Sauce Until Spoon-Thick',
        detail:
          'Simmer the crushed tomatoes uncovered for 6–8 minutes until excess liquid evaporates and a spoon drawn across the skillet leaves a brief trail.',
      },
      {
        title: 'Steam-Poach Under a Fitted Lid',
        detail:
          'Make shallow wells, slide in the eggs from a small ramekin, and cover the skillet on low heat for 4–5 minutes so steam cooks the top of the whites without over-hardening the yolks.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'North African Harissa Paste (15g / 1 tbsp)',
        homeKitchenSwap: 'Smoked Paprika + Pinch of Red Chili Flakes',
        ratioAndNote: 'Use 1 tsp smoked paprika + 1/4 tsp crushed red pepper flakes.',
      },
      {
        traditionalIngredient: 'Brined Sheep-Milk Feta (60g)',
        homeKitchenSwap: 'Goat Cheese (Chèvre) or Halloumi Cubes',
        ratioAndNote: 'Use 1:1 by weight (60g) scattered over the sauce before covering.',
      },
    ],
    servingAndPairingNoteEn:
      'Serve straight from the skillet with crusty warm sourdough bread, Moroccan khobz, or toasted pita for scooping up the spiced tomato sauce.',
    relatedRecipeSlug: 'one-pan-mediterranean-shakshuka-spiced-poached-eggs',
    relatedRecipeTitleEn: 'One-Pan Mediterranean Shakshuka with Spiced Tomato & Feta',
  },
  {
    id: 'wc-03',
    slug: 'french-bistro-steak-au-poivre-and-arroser-herb-butter-basting',
    titleEn:
      'French Bistro Steakcraft: Mastering the Cast-Iron Maillard Crust & "Arroser" Herb-Butter Basting',
    subtitleEn:
      'Inside the classic Parisian brasserie technique for searing thick-cut ribeye or strip steaks in cast iron and basting with foaming thyme-garlic butter.',
    dishNameEn: 'French Bistro Ribeye & Beurre Aromatisé',
    countryOriginEn: 'France (Paris & Normandy)',
    regionSlug: 'mediterranean-europe',
    regionLabelEn: 'Mediterranean & Europe',
    heroImage: '/images/recipe_garlic_butter_steak_1795529483479.jpg',
    readingMinutes: 5,
    prepAndCookSummaryEn: '15 Mins Total · Cast-Iron Sear & Arroser Baste',
    usdaSafetyTempEn:
      'USDA Safe Minimum for whole beef steaks: 63°C (145°F) followed by a 3-minute rest',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'In traditional French bistro cooking—from neighborhood Parisian brasseries to the dairy-rich kitchens of Normandy—searing a steak in a heavy pan (la poêle) is treated as an exact thermal craft. Rather than relying solely on open-flame grilling, French line cooks perfected the art of "arroser": tilting the skillet and continuously spooning foaming, herb-infused butter over the upper surface of the meat.',
      'This technique solves a fundamental physics problem in pan-searing. While the bottom of the steak contacts the 230°C (450°F) cast-iron surface to build a deeply savory Maillard crust, spooning hot foaming butter (around 155°C / 310°F) over the top cooks the steak evenly from both sides while infusing the beef fat with crushed garlic, fresh thyme, and rosemary.',
      'Equally important in French steakcraft is surface dryness and resting. Removing surface moisture with paper towels before the steak hits the pan ensures immediate browning rather than gray steaming, while resting the steak on a warm board allows muscle fibers to relax and reabsorb juices.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Unsalted European-Style Cultured Butter',
        'Fresh Thyme Sprigs, Rosemary & Crushed Garlic Cloves',
        'Coarsely Cracked Black Peppercorns & Flaky Sea Salt',
        'High-Smoke-Point Avocado Oil for Initial Sear',
      ],
      flavorBalanceNoteEn:
        'Nutty browned milk solids (beurre noisette) and resinous piney herbs enveloping rich, savory seared beef.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Desiccate the Steak Surface Before Searing',
        detail:
          'Pat the steak bone-dry with paper towels and season generously with coarse kosher salt immediately before placing into the smoking-hot skillet.',
      },
      {
        title: 'Flip Every 90 Seconds for Minimal Gray Band',
        detail:
          'Turning the steak two or three times during a 6-minute sear builds a crisp mahogany crust without overcooking the interior.',
      },
      {
        title: 'Tilt & Baste ("Arroser") for the Final 90 Seconds',
        detail:
          'Add 30g (2 tbsp) butter, smashed garlic cloves, and thyme sprigs; tilt the pan slightly and spoon foaming butter over the steak 15–20 times.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Boneless Ribeye / Entrecôte (340g)',
        homeKitchenSwap: 'New York Strip (Contre-Filet) or Sirloin',
        ratioAndNote: 'Use 1:1 by weight (340g) cut to at least 3cm (1.25-inch) thickness.',
      },
      {
        traditionalIngredient: 'Unsalted Dairy Butter (30g / 2 tbsp)',
        homeKitchenSwap: 'Clarified Butter (Ghee) or Olive Oil',
        ratioAndNote: 'Use 1:1 (30g) for dairy-sensitive kitchens.',
      },
    ],
    servingAndPairingNoteEn:
      'Slice against the grain after resting and spoon the warm garlic-herb pan juices over the medallions alongside roasted asparagus or crispy potatoes.',
    relatedRecipeSlug: 'keto-garlic-herb-butter-ribeye-steak-high-protein',
    relatedRecipeTitleEn: 'Keto Garlic-Herb Butter Basted Ribeye Steak',
  },
  {
    id: 'wc-04',
    slug: 'thai-pad-thai-and-southeast-asian-high-heat-wok-noodle-balance',
    titleEn:
      'Bangkok Street Wok Mastery: The 4-Flavor Balance Behind Authentic Pad Thai & Rice Noodles',
    subtitleEn:
      'Why soaking—never boiling—flat rice noodles and balancing tamarind sourness, palm sugar sweetness, and umami fish sauce prevents clumpy homemade stir-fries.',
    dishNameEn: 'Thai Street-Style Pad Thai (Guay Teow Pad Thai)',
    countryOriginEn: 'Thailand (Bangkok & Central Plains)',
    regionSlug: 'east-southeast-asia',
    regionLabelEn: 'East & Southeast Asia',
    heroImage: '/images/action_tossing_pasta_pan_1795530070327.jpg',
    readingMinutes: 6,
    prepAndCookSummaryEn: '20 Mins Total · High-Heat Wok Stir-Fry',
    usdaSafetyTempEn:
      'Cook shrimp/prawns to 63°C (145°F) or chicken to 74°C (165°F) and eggs until set',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'Few dishes represent national culinary identity as vividly as Pad Thai (Guay Teow Pad Thai). Standardized and promoted in Thailand during the late 1930s and 1940s as a nutritious, economical national rice-noodle dish, Pad Thai quickly evolved into the centerpiece of Bangkok’s bustling street-cart culture.',
      'What separates an authentic Bangkok street wok Pad Thai from heavy, overly sweet takeaway versions is the precise four-cornered Thai flavor equilibrium: sour (from tangy tamarind pulp rather than ketchup), salty-umami (from fermented fish sauce and dried shrimp), sweet (from caramelized palm sugar), and spicy-fresh (from roasted chili flakes, garlic chives, and crisp bean sprouts).',
      'From a food-science standpoint, the single biggest mistake in home kitchens is boiling flat rice noodles (Sen Lek) in hot water before stir-frying. Boiling gelatinizes the surface rice starch prematurely, causing the noodles to mash together in the pan. Instead, soaking the dried rice noodles in room-temperature water for 25–30 minutes until pliable allows them to finish hydrating directly inside the savory tamarind-palm sugar sauce in the hot skillet.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Tamarind Concentrate, Fish Sauce (Nam Pla) & Palm Sugar',
        'Shallots, Garlic Cloves & Pressed Firm Tofu',
        'Roasted Crushed Peanuts & Dried Chili Flakes',
        'Fresh Bean Sprouts, Garlic Chives & Lime Wedges',
      ],
      flavorBalanceNoteEn:
        'Bright fruity acidity from tamarind balanced by savory fish sauce, caramel sweetness, and crunchy roasted peanuts.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Cold-Soak Rice Noodles Until Pliable (Never Boil)',
        detail:
          'Soak 200g (7 oz) flat rice noodles in room-temperature water for 25 minutes until bendable around your finger, then drain thoroughly.',
      },
      {
        title: 'Whisk the 1:1:1 Tamarind-Fish Sauce-Sugar Base First',
        detail:
          'Combine 3 tbsp tamarind water, 2.5 tbsp fish sauce, and 2.5 tbsp palm or brown sugar in a bowl before heating the pan—wok cooking moves too fast to measure mid-fry.',
      },
      {
        title: 'Hydrate Noodles Directly in the Wok Sauce',
        detail:
          'Toss the drained noodles with the sauce over high heat for 90 seconds until absorbed, push noodles to one side, scramble the eggs in the clear space, and fold together with bean sprouts.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Tamarind Paste Concentrate (45ml / 3 tbsp)',
        homeKitchenSwap: 'Fresh Lime Juice + Rice Vinegar + Brown Sugar',
        ratioAndNote: 'Use 2 tbsp fresh lime juice + 1 tbsp rice vinegar + 1 tsp brown sugar.',
      },
      {
        traditionalIngredient: 'Thai Palm Sugar (35g)',
        homeKitchenSwap: 'Dark Brown Sugar or Coconut Sugar',
        ratioAndNote: 'Use 1:1 by weight (35g) dissolved into the warm sauce.',
      },
    ],
    servingAndPairingNoteEn:
      'Plate immediately with extra crushed roasted peanuts, raw crisp bean sprouts, lime wedges, and a side dish of toasted Thai chili flakes.',
    relatedRecipeSlug: '15-minute-garlic-butter-shrimp-scampi-linguine',
    relatedRecipeTitleEn: '15-Minute Garlic Butter Shrimp & Citrus Skillet Noodles',
  },
  {
    id: 'wc-05',
    slug: 'indian-butter-chicken-murgh-makhani-and-spice-blooming-tadka',
    titleEn:
      'Old Delhi Murgh Makhani (Butter Chicken) & The Art of Blooming Spices ("Tadka")',
    subtitleEn:
      'How a two-stage yogurt-garam masala marinade and strained tomato-cashew-butter gravy deliver tender charred chicken without dry breast meat.',
    dishNameEn: 'Old Delhi Murgh Makhani (Butter Chicken)',
    countryOriginEn: 'India (Delhi & Punjab)',
    regionSlug: 'south-central-asia',
    regionLabelEn: 'South Asia',
    heroImage: '/images/recipe_lemon_herb_chicken_1795529480309.jpg',
    readingMinutes: 6,
    prepAndCookSummaryEn: '25 Mins Active · Charred Skillet & Spiced Gravy',
    usdaSafetyTempEn:
      'USDA Safe Minimum for all poultry: 74°C (165°F) verified in the thickest piece',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'Born in the 1950s in Old Delhi’s Daryaganj neighborhood, Murgh Makhani (Butter Chicken) emerged when Punjabi restaurateurs sought a way to keep leftover tandoor-roasted chicken juicy by simmering the smoky pieces in a velvety gravy of ripe tomatoes, butter (makhan), aromatic spices, and cream.',
      'Unlike oil-heavy curries, classic Murgh Makhani relies on two distinct layers of culinary chemistry. First, boneless chicken thighs are marinated in thick yogurt (dahi), ginger-garlic paste, lemon juice, and Kashmiri chili powder. The lactic acid and calcium in yogurt gently tenderize muscle proteins without turning the meat mushy like harsh vinegar marinades can.',
      'Second, the tomato gravy gets its signature floral aroma from "tadka" (tempering whole and ground spices in warm ghee or butter) and a pinch of crushed dried fenugreek leaves (kasuri methi) rubbed between the palms at the very end of cooking.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Garam Masala, Ground Cumin, Coriander & Green Cardamom',
        'Kashmiri Chili Powder or Sweet Paprika for Vibrant Red Color',
        'Fresh Grated Ginger, Garlic Paste & Dried Fenugreek (Kasuri Methi)',
        'Whole-Milk Yogurt, Ripe Tomatoes & Cultured Butter',
      ],
      flavorBalanceNoteEn:
        'Velvety, mildly spiced tomato sweetness layered with smoky charred chicken, warm cardamom-clove aromatics, and rich dairy finish.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Marinate Chicken Thighs in Thick Strained Yogurt',
        detail:
          'Coat bite-sized chicken thighs in Greek yogurt, grated ginger, garlic, lemon juice, and garam masala for at least 15 minutes so lactic acid tenderizes the exterior.',
      },
      {
        title: 'High-Heat Cast-Iron Sear for Tandoor-Style Char',
        detail:
          'Sear the marinated chicken in a hot cast-iron skillet until blistered golden-brown spots form on the yogurt coating before simmering in the sauce.',
      },
      {
        title: 'Finish With Crushed Kasuri Methi & Cold Butter',
        detail:
          'Swirl in cold butter and crushed dried fenugreek leaves off high heat for a restaurant-style glossy sheen.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Kashmiri Red Chili Powder (10g / 1 tbsp)',
        homeKitchenSwap: 'Sweet Smoked Paprika + Pinch of Cayenne',
        ratioAndNote: 'Use 2.5 tsp sweet paprika + 1/2 tsp cayenne for bright color and mild heat.',
      },
      {
        traditionalIngredient: 'Heavy Cream in Makhani Gravy (80ml)',
        homeKitchenSwap: 'Full-Fat Coconut Milk or Blended Cashew Cream',
        ratioAndNote: 'Use 1:1 by volume (80ml) for a dairy-free velvety texture.',
      },
    ],
    servingAndPairingNoteEn:
      'Serve over steamed aged basmati rice or with warm garlic naan and a cooling cucumber-mint yogurt raita.',
    relatedRecipeSlug: 'air-fryer-or-skillet-golden-lemon-herb-chicken-thighs',
    relatedRecipeTitleEn: 'Air Fryer or Skillet Golden Herb Chicken Thighs',
  },
  {
    id: 'wc-06',
    slug: 'japanese-teriyaki-and-nordic-pan-seared-crispy-skin-salmon',
    titleEn:
      'From Tokyo Izakayas to Nordic Coastal Kitchens: The Global Craft of Crispy-Skin Pan-Seared Salmon',
    subtitleEn:
      'Comparing Japanese tare glazing and European cast-iron skin rendering—and why 90% of salmon cooking should happen skin-side down.',
    dishNameEn: 'Crispy-Skin Salmon & Umami Citrus Glaze',
    countryOriginEn: 'Japan & Nordic Europe',
    regionSlug: 'east-southeast-asia',
    regionLabelEn: 'East & Southeast Asia',
    heroImage: '/images/recipe_crispy_salmon_1795527113114.jpg',
    readingMinutes: 5,
    prepAndCookSummaryEn: '15 Mins Total · 90% Skin-Side Down Method',
    usdaSafetyTempEn:
      'USDA Safe Minimum for salmon & fin fish: 63°C (145°F) or until flesh flakes easily with a fork',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'Across both Nordic coastal cuisines (Norway, Sweden, and Scotland) and Japanese culinary traditions (where Shiozake salted grilled salmon and glossy Teriyaki glazes are everyday staples), cooks share a deep respect for the natural fat layer seated directly beneath salmon skin.',
      'Between the silver-scaled skin and the pink muscle fibers lies a thin subcutaneous layer of omega-3-rich fat. When cooked properly, that fat renders out like duck skin, basting the fillet from underneath and transforming the skin into a shatteringly crisp wafer while insulating the delicate flesh from overcooking.',
      'Whether you finish the fillet with a Mediterranean lemon-caper butter emulsion or a Japanese-inspired soy-mirin-ginger glaze, the universal rule remains identical: press the skin flat for the first 15 seconds so it does not buckle, cook 85–90% of the total time skin-side down over medium-high heat, and flip for only the final 60–90 seconds.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Wild-Caught or Cold-Water Skin-On Salmon Fillets',
        'Flaky Sea Salt & Freshly Cracked White or Black Pepper',
        'Fresh Lemon Zest, Briny Capers or Soy-Mirin-Ginger Glaze',
        'Cold Unsalted Butter & Fresh Dill / Chives',
      ],
      flavorBalanceNoteEn:
        'Crispy, savory rendered fish skin contrasted against buttery, flaky salmon flesh and a bright acidic glaze.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Score & Dry the Salmon Skin Thoroughly',
        detail:
          'Blot both sides of the salmon fillets with paper towels and salt the skin immediately before searing so moisture does not trap steam under the fillet.',
      },
      {
        title: 'Press Flat for 15 Seconds Upon Pan Contact',
        detail:
          'Salmon skin contracts rapidly when heated; pressing gently with a flexible fish spatula ensures 100% contact with the cast-iron skillet.',
      },
      {
        title: 'Watch the Opaque Heat Line Rise 75% Up the Sides',
        detail:
          'Leave the fillet undisturbed skin-side down for 5–6 minutes until the opaque cooked line reaches three-quarters up the side, then flip for 60 seconds.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Skin-On Atlantic or King Salmon (340g)',
        homeKitchenSwap: 'Skin-On Steelhead Trout or Arctic Char',
        ratioAndNote: 'Use 1:1 by weight (340g); reduce skin-side sear by 60 seconds for thinner fillets.',
      },
      {
        traditionalIngredient: 'Non-Pareil Brined Capers (15g / 1 tbsp)',
        homeKitchenSwap: 'Finely Chopped Green Castelvetrano Olives',
        ratioAndNote: 'Use 1:1 (15g) for the same briny Mediterranean acidity.',
      },
    ],
    servingAndPairingNoteEn:
      'Always plate salmon skin-side up so the crispy skin never sits in the pan sauce and loses its crunch.',
    relatedRecipeSlug: '15-minute-crispy-cast-iron-salmon-lemon-caper',
    relatedRecipeTitleEn: '15-Minute Crispy Cast-Iron Salmon with Lemon-Caper Butter',
  },
  {
    id: 'wc-07',
    slug: 'mexican-charred-skillet-quesadillas-and-taco-seasoning-craft',
    titleEn:
      'Mexican Comal & Skillet Traditions: Charred Chili Aromatics, Crispy Tortillas & Melted Queso',
    subtitleEn:
      'Why toasting cumin, coriander, and chili powders with seared chicken and melting low-moisture cheese on a dry comal or cast-iron skillet builds authentic taqueria crunch.',
    dishNameEn: 'Mexican Comal Chicken Quesadillas & Charred Peppers',
    countryOriginEn: 'Mexico (Central & Northern Mexico)',
    regionSlug: 'americas-latin',
    regionLabelEn: 'The Americas',
    heroImage: '/images/action_searing_skillet_butter_1795530068462.jpg',
    readingMinutes: 5,
    prepAndCookSummaryEn: '15 Mins Total · Dry Cast-Iron Comal Toast',
    usdaSafetyTempEn:
      'USDA Safe Minimum for chicken fillings: 74°C (165°F); reheat pre-cooked chicken to 74°C (165°F)',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'At the heart of Mexican home and street cooking sits the comal—a flat, heavy griddle traditionally made of clay or seasoned cast iron used to blister chilies, toast tortillas, and sear seasoned meats. In Northern Mexico, where wheat flour tortillas and ranching dairy culture flourish alongside corn masa traditions, griddled quesadillas and sincronizadas are prized for their contrast between a shattering exterior tortilla and a molten, savory interior.',
      'When making Mexican-inspired skillet quesadillas or fajita fillings at home, pre-packaged seasoning packets often overload the dish with cornstarch fillers and excess sodium. Blending your own warm spice mix—ground cumin, ancho or mild chili powder, smoked paprika, dried Mexican oregano, and garlic—takes 60 seconds and allows the spices to toast directly in the pan drippings.',
      'To prevent soggy tortillas, always sauté bell peppers and onions over high heat until their moisture evaporates before folding them into the tortilla, and sandwich the filling between two thin layers of freshly shredded low-moisture Monterey Jack or Oaxaca cheese.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Mild Ancho Chili Powder, Ground Cumin & Smoked Paprika',
        'Dried Oregano, Garlic Powder & Fresh Lime Juice',
        'Charred Red & Green Bell Peppers with Sweet Onion',
        'Freshly Grated Monterey Jack, Oaxaca, or Sharp Cheddar Cheese',
      ],
      flavorBalanceNoteEn:
        'Smoky toasted chili warmth and blistered sweet peppers wrapped in a crisp golden tortilla with rich melted cheese.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Shred Cheese Freshly From a Block',
        detail:
          'Pre-shredded bagged cheeses are coated in cellulose anti-caking powder that prevents smooth melting; grating block Monterey Jack or Cheddar takes 1 minute and melts evenly.',
      },
      {
        title: 'Evaporate Vegetable Moisture Before Assembly',
        detail:
          'Sauté sliced bell peppers and onions over medium-high heat for 4 minutes until charred at the edges and dry so they never steam the tortilla from inside.',
      },
      {
        title: 'Use the Half-Fold Method in Cast Iron',
        detail:
          'Fill half of a single warm tortilla and fold the empty half over like a half-moon; it flips cleanly in one motion without spilling filling.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Oaxaca or Monterey Jack Cheese (115g)',
        homeKitchenSwap: 'Low-Moisture Mozzarella + Mild Cheddar (50/50)',
        ratioAndNote: 'Use 60g low-moisture mozzarella + 55g cheddar for stretch and flavor.',
      },
      {
        traditionalIngredient: 'Ancho Chili Powder (1 tbsp)',
        homeKitchenSwap: 'Sweet Paprika + Cumin + Pinch of Cayenne',
        ratioAndNote: 'Use 2 tsp sweet paprika + 1 tsp ground cumin + 1/8 tsp cayenne.',
      },
    ],
    servingAndPairingNoteEn:
      'Let the quesadilla rest on a wire rack or cutting board for 90 seconds before cutting into wedges so the molten cheese sets slightly, and serve with pico de gallo and lime crema.',
    relatedRecipeSlug: '15-minute-crispy-skillet-chicken-fajita-quesadillas',
    relatedRecipeTitleEn: '15-Minute Crispy Skillet Chicken Fajita Quesadillas',
  },
  {
    id: 'wc-08',
    slug: 'french-and-tropical-patisserie-fruit-curd-emulsions-and-buttercream',
    titleEn:
      'World Patisserie & Tropical Baking: Balancing Acidic Fruit Reductions With Vanilla Bean Buttercream',
    subtitleEn:
      'How French creaming technique and concentrated tropical mango-berry fruit reductions create bakery-tall cupcakes and stable frostings without curdling.',
    dishNameEn: 'Tropical Mango-Berry Patisserie Cupcakes',
    countryOriginEn: 'France & Tropical Caribbean / Southeast Asia',
    regionSlug: 'mediterranean-europe',
    regionLabelEn: 'Mediterranean & Europe',
    heroImage: '/images/recipe_mango_cupcakes_1795527116791.jpg',
    readingMinutes: 5,
    prepAndCookSummaryEn: '35 Mins Total · Patisserie Creaming & Fruit Swirl',
    usdaSafetyTempEn:
      'Bake sponge center to 96°C–98°C (205°F–208°F) until a toothpick emerges clean',
    publishedDate: '2026-11-24',
    updatedDate: '2026-11-30',
    authorName: 'CookReel Editorial',
    culturalHistoryParagraphsEn: [
      'Modern patisserie brings together classical European sponge-cake aeration with vibrant tropical fruit reductions inspired by Caribbean, Latin American, and Southeast Asian mango and berry desserts. In French baking, achieving a fine, velvety crumb relies on the creaming method (crémage)—beating softened butter (19°C / 67°F) with sugar crystals to trap thousands of microscopic air pockets that expand in the oven.',
      'When pairing a rich vanilla-bean buttercream with bright tropical mango and raspberry or strawberry purées, pastry chefs must manage water activity and acidity. Adding raw, unreduced fruit juice directly to buttercream causes the fat-and-water emulsion to break and look grainy.',
      'By simmering the fruit purée on the stove for 5–6 minutes until reduced by half into a jammy coulis—and cooling it completely before swirling it into the whipped buttercream—you get intense tropical fruit aroma and natural jewel-toned color while keeping the piped swirl tall and stable.',
    ],
    flavorProfileAndSpicesEn: {
      keyAromatics: [
        'Madagascar Bourbon Vanilla Bean Paste',
        'Ripe Alphonso or Ataulfo Mango Purée & Fresh Berries',
        'Room-Temperature Cultured Unsalted Butter',
        'Fresh Lemon Juice to Brighten Fruit Pectin',
      ],
      flavorBalanceNoteEn:
        'Floral vanilla bean and rich dairy buttercream cut by the bright, tangy acidity of reduced mango and red berries.',
    },
    signatureTechniqueStepsEn: [
      {
        title: 'Bring Butter, Eggs & Milk to 19–21°C (67–70°F)',
        detail:
          'Cold eggs curdle creamed butter; place cold eggs in a bowl of warm tap water for 5 minutes before mixing to guarantee a smooth cake batter emulsion.',
      },
      {
        title: 'Reduce Fruit Purée Into a Thick Coulis Before Swirling',
        detail:
          'Simmer mango and berry purée with a squeeze of lemon juice until thick enough to coat a spoon, then chill to room temperature so it never melts the frosting.',
      },
      {
        title: 'Fill Liners Exactly Two-Thirds Full (45g Batter Each)',
        detail:
          'Weighing 45g of batter into each cupcake liner ensures uniform domed tops that bake in the exact same 18-minute window.',
      },
    ],
    pantrySubstitutionsEn: [
      {
        traditionalIngredient: 'Cake Flour (180g)',
        homeKitchenSwap: 'All-Purpose Flour + Cornstarch',
        ratioAndNote: 'For every 120g (1 cup) AP flour, remove 2 tbsp flour and add 2 tbsp (16g) cornstarch.',
      },
      {
        traditionalIngredient: 'Whole Buttermilk (120ml / 1/2 cup)',
        homeKitchenSwap: 'Whole Milk + Fresh Lemon Juice',
        ratioAndNote: 'Stir 1/2 tbsp (7ml) lemon juice into 120ml milk and rest 5 minutes.',
      },
    ],
    servingAndPairingNoteEn:
      'Serve at cool room temperature (around 20°C / 68°F) paired with espresso, Earl Grey tea, or sparkling water with lime.',
    relatedRecipeSlug: 'tropical-mango-berry-swirl-vanilla-bean-cupcakes',
    relatedRecipeTitleEn: 'Tropical Mango & Berry Swirl Vanilla Bean Cupcakes',
  },
];
