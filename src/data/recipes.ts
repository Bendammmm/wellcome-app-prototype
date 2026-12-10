import type { RecipeCategory, RecipeItem } from '../types';

export const RECIPE_CATEGORIES: {
  id: RecipeCategory;
  label: string;
  labelTc: string;
}[] = [
  { id: 'Recommend', label: 'Recommend', labelTc: '精選推薦' },
  { id: 'One-person meal', label: 'One-person meal', labelTc: '一人輕食' },
  { id: 'Quick dish', label: 'Quick dish', labelTc: '快手料理' },
  { id: 'Healthy eating', label: 'Healthy eating', labelTc: '健康飲食' },
];

export const RECIPES: RecipeItem[] = [
  {
    id: 'grilled-chicken-avocado-salad',
    title: 'Grilled Chicken & Avocado Salad',
    titleTc: '香烤雞胸牛油果沙律',
    category: 'One-person meal',
    categories: ['Recommend', 'One-person meal', 'Quick dish', 'Healthy eating'],
    heroImage: '/assets/figma/recipes-hd/recipe-salad-hd.png',
    prepTime: '15min',
    prepTimeTc: '15分鐘',
    cookTime: '15min',
    cookTimeTc: '15分鐘',
    calories: '425 kcal',
    caloriesTc: '425 千卡',
    difficulty: 'Easy',
    difficultyTc: '簡易',
    servingsTag: 'One-person meal',
    servingsTagTc: '一人份',
    tags: ['15min', 'Easy', 'One-person meal'],
    tagsTc: ['15分鐘', '簡易', '一人份'],
    summary:
      'Juicy pan-grilled free-range chicken breast layered over buttery Australian Hass avocado, sweet vine cherry tomatoes, and crisp baby greens tossed in cold-pressed extra virgin olive oil.',
    summaryTc:
      '以冷壓特級初榨橄欖油香煎有機走地雞胸至金黃鎖汁，配搭綿密澳洲哈斯牛油果、陽光熟成串茄及嫩葉沙律菜，清爽均衡、高蛋白低負擔。',
    ingredients: [
      {
        productId: 'organic-chicken-breast',
        qty: 1,
        amountLabel: '1 pack (300g)',
        amountLabelTc: '1 包（300克）',
      },
      {
        productId: 'aus-hass-avocado',
        qty: 1,
        amountLabel: '1 ripe avocado',
        amountLabelTc: '1 個即食牛油果',
      },
      {
        productId: 'organic-vine-tomatoes',
        qty: 1,
        amountLabel: '150g tomatoes & greens',
        amountLabelTc: '150克 串茄及嫩葉菜',
      },
    ],
    seasonings: [
      {
        productId: 'extra-virgin-olive-oil',
        qty: 1,
        amountLabel: '2 tbsp olive oil',
        amountLabelTc: '2 湯匙 特級初榨橄欖油',
      },
      {
        productId: 'sea-salt-black-pepper',
        qty: 1,
        amountLabel: '1 tsp salt & cracked pepper',
        amountLabelTc: '1 茶匙 海鹽及現磨黑椒',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Marinate the Chicken Fillet',
        titleTc: '醃製有機雞胸柳',
        description:
          'Pat the organic chicken breast dry, rub evenly with 1 tbsp extra virgin olive oil, flaky sea salt, and freshly cracked Tellicherry black pepper, and rest for 10 minutes.',
        descriptionTc:
          '將有機走地雞胸印乾水份，均勻抹上 1 湯匙特級初榨橄欖油、海鹽及現磨黑胡椒，靜置醃製 10 分鐘入味。',
        image: '/assets/figma/mp/cat-meat.png',
      },
      {
        stepNumber: 2,
        title: 'Prep Avocado & Vine Tomatoes',
        titleTc: '切配牛油果與串茄沙律菜',
        description:
          'Halve and thinly slice the ripe Australian Hass avocado, halve the sweet organic vine cherry tomatoes, and rinse the crisp baby greens.',
        descriptionTc:
          '將即食澳洲哈斯牛油果去核切成薄片，有機串茄對半切開，嫩葉沙律菜瀝乾備用。',
        image: '/assets/figma/mp/cat-vegetable.jpg',
      },
      {
        stepNumber: 3,
        title: 'Pan-Grill Until Golden & Juicy',
        titleTc: '香煎鎖汁至金黃熟透',
        description:
          'Sear the chicken breast over medium-high heat for 5–6 minutes per side until deeply golden. Transfer to a warm board and rest for 3 minutes before slicing.',
        descriptionTc:
          '中大火熱鍋，將雞胸每面香煎 5 至 6 分鐘至表面金黃焦香，盛起靜置 3 分鐘鎖住肉汁後斜切成厚片。',
        image: '/assets/figma/mp/hero-steak.png',
      },
      {
        stepNumber: 4,
        title: 'Whisk the Olive Oil Vinaigrette',
        titleTc: '調製初榨橄欖油黑椒醬汁',
        description:
          'Emulsify the remaining cold-pressed extra virgin olive oil with pan juices, a pinch of sea salt, and cracked black pepper until glossy.',
        descriptionTc:
          '將餘下 1 湯匙冷壓特級初榨橄欖油與少許海鹽、現磨黑胡椒拌勻成清亮油醋汁。',
        image: '/assets/figma/mp/cat-snacks.jpg',
      },
      {
        stepNumber: 5,
        title: 'Assemble & Serve Fresh',
        titleTc: '層次擺盤即可享用',
        description:
          'Arrange baby greens and tomatoes in a wide bowl, fan out the avocado slices and warm grilled chicken on top, and drizzle with the olive oil dressing.',
        descriptionTc:
          '於寬口碗內鋪上嫩葉沙律菜及串茄，依序擺上扇形牛油果片與溫熱烤雞胸，淋上橄欖油醬汁即可上桌。',
        image: '/assets/figma/recipes-hd/recipe-salad-hd.png',
      },
    ],
    pairingProductIds: [
      'whispering-angel-rose',
      'bouchard-meursault-white',
      'shiny-meadow-fresh-milk',
    ],
  },
  {
    id: 'creamy-shrimp-pasta',
    title: 'Creamy Shrimp Pasta',
    titleTc: '蒜香忌廉黑虎蝦意粉',
    category: 'Quick dish',
    categories: ['Recommend', 'Quick dish'],
    heroImage: '/assets/figma/recipes-hd/recipe-pasta-hd.png',
    prepTime: '10min',
    prepTimeTc: '10分鐘',
    cookTime: '20min',
    cookTimeTc: '20分鐘',
    calories: '560 kcal',
    caloriesTc: '560 千卡',
    difficulty: 'Easy',
    difficultyTc: '簡易',
    servingsTag: 'Quick dish',
    servingsTagTc: '快手晚餐',
    tags: ['30min', 'Easy', 'Quick dish'],
    tagsTc: ['30分鐘', '簡易', '快手料理'],
    summary:
      'Succulent wild black tiger prawns seared in extra virgin olive oil and folded into a velvety Farmhouse full-cream & cream-cheese sauce.',
    summaryTc:
      '爽彈野生黑虎蝦仁以初榨橄欖油快炒鎖鮮，融入特濃全脂牛奶與軟滑芝士煮成的絲滑忌廉白汁，30 分鐘完成餐廳級意粉。',
    ingredients: [
      {
        productId: 'black-tiger-shrimp',
        qty: 1,
        amountLabel: '1 pack (300g)',
        amountLabelTc: '1 包（300克）',
      },
      {
        productId: 'pauls-farmhouse-milk',
        qty: 1,
        amountLabel: '250ml full cream milk',
        amountLabelTc: '250毫升 特濃全脂牛奶',
      },
      {
        productId: 'emina-cheese',
        qty: 1,
        amountLabel: '2 pcs cream cheese',
        amountLabelTc: '2 粒 軟滑芝士',
      },
    ],
    seasonings: [
      {
        productId: 'extra-virgin-olive-oil',
        qty: 1,
        amountLabel: '1.5 tbsp olive oil',
        amountLabelTc: '1.5 湯匙 特級初榨橄欖油',
      },
      {
        productId: 'sea-salt-black-pepper',
        qty: 1,
        amountLabel: 'Cracked black pepper to taste',
        amountLabelTc: '現磨黑胡椒及海鹽 適量',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Season the Black Tiger Prawns',
        titleTc: '黑虎蝦仁調味備用',
        description:
          'Pat thawed wild black tiger prawns dry and toss lightly with sea salt, cracked black pepper, and a drizzle of olive oil.',
        descriptionTc:
          '將解凍後的野生黑虎蝦仁吸乾水份，加入海鹽、現磨黑胡椒及少許橄欖油拌勻。',
        image: '/assets/figma/mp/cat-seafood.png',
      },
      {
        stepNumber: 2,
        title: 'Sear Prawns Until Coral Pink',
        titleTc: '猛火快煎蝦仁鎖鮮',
        description:
          'Heat olive oil in a skillet and sear the prawns for 90 seconds per side until golden-pink and springy, then set aside.',
        descriptionTc:
          '熱鍋下特級初榨橄欖油，將黑虎蝦仁每面快煎約 90 秒至金紅爽彈，盛起備用。',
        image: '/assets/figma/recipes-hd/recipe-pasta-video-cover.png',
      },
      {
        stepNumber: 3,
        title: 'Simmer the Velvety Dairy Base',
        titleTc: '慢煮香濃奶香白汁',
        description:
          'Pour Farmhouse 4.5% full cream milk into the warm skillet, melt in the cream cheese over low heat, and whisk until silky smooth.',
        descriptionTc:
          '原鍋倒入保利 4.5 特濃全脂牛奶及軟滑芝士，轉小火慢慢攪拌至完全融化呈絲滑濃稠狀。',
        image: '/assets/figma/mp/cat-dairy.jpg',
      },
      {
        stepNumber: 4,
        title: 'Toss Al Dente Pasta & Prawns',
        titleTc: '拌入彈牙意粉與蝦仁',
        description:
          'Fold cooked al dente pasta and seared tiger prawns into the simmering sauce so every strand is evenly coated.',
        descriptionTc:
          '將煮至彈牙的意粉與煎香的黑虎蝦仁回鍋，快速翻拌令每條意粉掛滿忌廉醬汁。',
        image: '/assets/figma/mp/cat-snacks.jpg',
      },
      {
        stepNumber: 5,
        title: 'Finish with Cracked Pepper',
        titleTc: '現磨黑椒點綴上碟',
        description:
          'Twirl into warm pasta bowls and finish generously with Tellicherry cracked black pepper and a drop of cold-pressed olive oil.',
        descriptionTc:
          '捲起意粉盛入溫熱深盤，灑上現磨黑胡椒及少許初榨橄欖油提香即成。',
        image: '/assets/figma/recipes-hd/recipe-pasta-hd.png',
      },
    ],
    tutorialVideo: {
      coverImage: '/assets/figma/recipes-hd/recipe-pasta-video-cover.png',
      duration: '02:15',
    },
    pairingProductIds: [
      'bouchard-meursault-white',
      'whispering-angel-rose',
      'ruinart-rose-champagne',
    ],
  },
  {
    id: 'margherita-pizza',
    title: 'Margherita Pizza',
    titleTc: '石窯酸種瑪格麗特薄餅',
    category: 'Healthy eating',
    categories: ['Recommend', 'Healthy eating', 'Quick dish'],
    heroImage: '/assets/figma/recipes-hd/recipe-pizza-hd.png',
    prepTime: '15min',
    prepTimeTc: '15分鐘',
    cookTime: '15min',
    cookTimeTc: '15分鐘',
    calories: '510 kcal',
    caloriesTc: '510 千卡',
    difficulty: 'Easy',
    difficultyTc: '簡易',
    servingsTag: 'Healthy eating',
    servingsTagTc: '意式輕食',
    tags: ['30min', 'Easy', 'Healthy eating'],
    tagsTc: ['30分鐘', '簡易', '健康飲食'],
    summary:
      'Crisp 48-hour fermented sourdough pizza topped with sweet roasted vine cherry tomatoes, melted Fior di Latte, basil, and optional Parma ham ribbons.',
    summaryTc:
      '48 小時慢發酵石窯酸種薄餅底，鋪滿清甜有機串茄與拉絲水牛芝士，出爐後可隨喜好綴上意大利 18 個月帕爾瑪火腿與初榨橄欖油。',
    ingredients: [
      {
        productId: 'artisan-sourdough-pizza-base',
        qty: 1,
        amountLabel: '1 sourdough crust & cheese kit',
        amountLabelTc: '1 套 酸種餅底及水牛芝士',
      },
      {
        productId: 'organic-vine-tomatoes',
        qty: 1,
        amountLabel: '120g organic vine tomatoes',
        amountLabelTc: '120克 有機串茄',
      },
      {
        productId: 'ferrarini-ham',
        qty: 1,
        amountLabel: '1 pack (90g) Parma ham',
        amountLabelTc: '1 包（90克）帕爾瑪火腿',
      },
    ],
    seasonings: [
      {
        productId: 'extra-virgin-olive-oil',
        qty: 1,
        amountLabel: '1 tbsp olive oil drizzle',
        amountLabelTc: '1 湯匙 特級初榨橄欖油',
      },
      {
        productId: 'sea-salt-black-pepper',
        qty: 1,
        amountLabel: 'Pinch of sea salt & pepper',
        amountLabelTc: '海鹽及黑胡椒 少許',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Preheat Oven & Brush Sourdough Base',
        titleTc: '預熱焗爐並掃上橄欖油',
        description:
          'Preheat oven to 230°C and brush the stone-baked sourdough crust edge lightly with extra virgin olive oil for a blistered golden rim.',
        descriptionTc:
          '將焗爐預熱至 230°C，於手工石窯酸種餅底邊緣輕掃一層特級初榨橄欖油，烤出酥脆金邊。',
        image: '/assets/figma/mp/cat-bakery.jpg',
      },
      {
        stepNumber: 2,
        title: 'Layer Vine Tomatoes & Mozzarella',
        titleTc: '鋪上有機串茄與水牛芝士',
        description:
          'Scatter halved organic vine cherry tomatoes and torn Fior di Latte mozzarella evenly across the sourdough base.',
        descriptionTc:
          '將對切有機串茄與手撕水牛芝士均勻鋪滿餅面，灑上少許海鹽提鮮。',
        image: '/assets/figma/mp/cat-vegetable.jpg',
      },
      {
        stepNumber: 3,
        title: 'Bake Until Bubbling & Crisp',
        titleTc: '高溫烘烤至芝士微焦拉絲',
        description:
          'Bake on the middle rack for 12–14 minutes until the crust is crisp and the mozzarella bubbles with golden spots.',
        descriptionTc:
          '放入焗爐中層高溫烘烤 12 至 14 分鐘，直至餅邊酥脆、芝士融化微焦起泡。',
        image: '/assets/figma/recipes-hd/recipe-pizza-hd.png',
      },
      {
        stepNumber: 4,
        title: 'Drape Parma Ham & Basil Leaves',
        titleTc: '綴以帕爾瑪火腿與羅勒葉',
        description:
          'Remove from the oven and drape delicate 18-month Ferrarini Parma ham slices and fresh basil leaves over the hot pizza.',
        descriptionTc:
          '出爐後趁餘溫鋪上意大利 18 個月帕爾瑪火腿薄片及新鮮甜羅勒葉。',
        image: '/assets/figma/c0044.png',
      },
      {
        stepNumber: 5,
        title: 'Drizzle Olive Oil & Slice Warm',
        titleTc: '淋上初榨橄欖油切件享用',
        description:
          'Finish with a fragrant thread of cold-pressed olive oil and freshly cracked black pepper before slicing.',
        descriptionTc:
          '最後淋上少許冷壓特級初榨橄欖油及現磨黑胡椒，趁熱切件即可享用。',
        image: '/assets/figma/recipes-hd/recipe-pizza-hd.png',
      },
    ],
    pairingProductIds: [
      'belena-shiraz',
      'whispering-angel-rose',
      'bin-180-wine',
    ],
  },
  {
    id: 'pan-seared-a5-wagyu-ribeye',
    title: 'Pan-Seared A5 Wagyu Ribeye',
    titleTc: '香煎日本山形 A5 和牛肉眼扒',
    category: 'Recommend',
    categories: ['Recommend', 'One-person meal', 'Quick dish'],
    heroImage: '/assets/figma/mp/hero-steak.png',
    prepTime: '10min',
    prepTimeTc: '10分鐘',
    cookTime: '8min',
    cookTimeTc: '8分鐘',
    calories: '640 kcal',
    caloriesTc: '640 千卡',
    difficulty: 'Easy',
    difficultyTc: '簡易',
    servingsTag: 'One-person meal',
    servingsTagTc: '主廚私房',
    tags: ['18min', 'Easy', 'Recommend'],
    tagsTc: ['18分鐘', '簡易', '精選推薦'],
    summary:
      'Chilled Yamagata A5 Wagyu ribeye seared to medium-rare perfection in 8 minutes, finished with flaky sea salt and served alongside crisp baby greens.',
    summaryTc:
      '日本山形冰鮮 A5 級和牛肉眼扒油花細膩如霜，猛火香煎 90 秒鎖住豐腴脂香，佐以海鹽黑椒及清爽有機沙律菜，在家享受星級鐵板盛宴。',
    ingredients: [
      {
        productId: 'wagyu-ribeye-200g',
        qty: 1,
        amountLabel: '1 steak (200g)',
        amountLabelTc: '1 塊（200克）A5 和牛肉眼',
      },
      {
        productId: 'organic-vine-tomatoes',
        qty: 1,
        amountLabel: '100g vine tomatoes & greens',
        amountLabelTc: '100克 串茄及嫩葉菜',
      },
      {
        productId: 'aus-hass-avocado',
        qty: 1,
        amountLabel: '1/2 sliced avocado',
        amountLabelTc: '半個 切片牛油果',
      },
    ],
    seasonings: [
      {
        productId: 'sea-salt-black-pepper',
        qty: 1,
        amountLabel: 'Flaky sea salt & pepper',
        amountLabelTc: '海鹽晶及現磨黑椒 適量',
      },
      {
        productId: 'extra-virgin-olive-oil',
        qty: 1,
        amountLabel: '1 tsp finishing olive oil',
        amountLabelTc: '1 茶匙 初榨橄欖油',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Temper Wagyu to Room Temperature',
        titleTc: '和牛回溫並印乾表面',
        description:
          'Remove the chilled Yamagata A5 Wagyu ribeye from the fridge 15 minutes ahead, pat dry, and season lightly with sea salt.',
        descriptionTc:
          '烹調前 15 分鐘取出山形冰鮮 A5 和牛肉眼扒回溫，以廚紙輕印表面水份並灑上少許海鹽。',
        image: '/assets/figma/mp/preorder-wagyu-2.png',
      },
      {
        stepNumber: 2,
        title: 'High-Heat Cast-Iron Sear',
        titleTc: '鑄鐵鍋猛火焦香封邊',
        description:
          'Sear in a smoking-hot dry skillet for 75–90 seconds per side — A5 Wagyu renders its own rich marbling without extra pan oil.',
        descriptionTc:
          '燒熱鑄鐵鍋（無需額外落油，利用 A5 和牛天然脂香），每面猛火煎 75 至 90 秒至外層微焦酥脆。',
        image: '/assets/figma/mp/hero-steak.png',
      },
      {
        stepNumber: 3,
        title: 'Rest for Melt-in-Mouth Juiciness',
        titleTc: '靜置回汁保留粉嫩肉心',
        description:
          'Rest the seared steak on a warm plate for 4 minutes so the delicate marbling redistributes evenly throughout the center.',
        descriptionTc:
          '將煎好的牛扒移至溫熱瓷盤靜置 4 分鐘，讓豐腴油脂均勻回流鎖於粉嫩肉心。',
        image: '/assets/figma/mp/hero-steak.png',
      },
      {
        stepNumber: 4,
        title: 'Dress the Crisp Side Salad',
        titleTc: '拌製清爽串茄牛油果配菜',
        description:
          'Toss baby greens, blistered vine tomatoes, and avocado slices with a light touch of cold-pressed extra virgin olive oil.',
        descriptionTc:
          '將有機串茄、嫩葉沙律菜與牛油果片以少許冷壓初榨橄欖油輕拌作解膩配菜。',
        image: '/assets/figma/mp/cat-vegetable.jpg',
      },
      {
        stepNumber: 5,
        title: 'Slice & Finish with Cracked Pepper',
        titleTc: '厚切擺盤佐海鹽黑椒',
        description:
          'Slice against the grain into bite-size strips, crown with flaky sea salt and Tellicherry black pepper, and pair with Cabernet Shiraz.',
        descriptionTc:
          '逆紋切成適口厚片，灑上地中海海鹽晶與現磨黑胡椒，配搭設拉子紅酒風味絕佳。',
        image: '/assets/figma/mp/hero-steak.png',
      },
    ],
    pairingProductIds: [
      'belena-shiraz',
      'ruinart-rose-champagne',
      'bouchard-meursault-white',
    ],
  },
];

export function getRecipeById(recipeId: string): RecipeItem {
  return RECIPES.find((r) => r.id === recipeId) ?? RECIPES[0];
}

export function getRecipesByCategory(
  category: RecipeCategory | 'All'
): RecipeItem[] {
  if (category === 'All') return RECIPES;
  return RECIPES.filter(
    (recipe) =>
      recipe.category === category || recipe.categories?.includes(category)
  );
}
