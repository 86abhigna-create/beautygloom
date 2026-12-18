import type { CategoryItem, CustomerReview, Product } from '../types/store';

export const IMAGES = {
  heroGlowDesktop:
    'https://res.cloudinary.com/jn4npnn4/image/upload/v1797582855/Beauty_Bloom__Glow_Naturally_1.png',
  heroGlowMobile:
    'https://res.cloudinary.com/jn4npnn4/image/upload/v1797582870/Beauty_Bloom__Glow_Naturally.png',
  heroFacesDesktop:
    'https://res.cloudinary.com/jn4npnn4/image/upload/v1797583839/Faces_Canada_Beauty_Beyond_Limits.png',
  heroFacesMobile:
    'https://res.cloudinary.com/jn4npnn4/image/upload/v1797583727/FACES_Canada_Luxury_Beauty_Collection.png',
  hero: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797521566/Pastel_Pink_Beauty_Product_Collage.png',
  heroSlide2:
    'https://res.cloudinary.com/jn4npnn4/image/upload/v1797521943/Glamorous_Rose-Kissed_Beauty_Flat_Lay.png',
  catSkincare:
    'https://lh3.googleusercontent.com/aida/ALJJyrCo7ZvGQ3vQ3nuG5KZ2RaOrIio3vVOVCVKxuwYOmLDowuFwNWpsTjqlpIr28AVdFDIoWCFSwNut_p2-mjIDV4gcK5q-8Cm6q_vU9I76bnh9vxDvTZ8AoVgc1DOqfWiNTGOUzA-QD6xRaQOnjFofdnnXMQYhmOANbWavh6R_49dwGuxa_Kd8eIeplIsRjYwSBzUrjf3NXMO4wLsHUxOQITws7BnMSVmFenTxxWdRJhKwihKdcb66',
  catHaircare:
    'https://lh3.googleusercontent.com/aida/ALJJyrBnoI40WpzyH2SvdBgBmwSPcBakffE3PjXSjk9xiQgI94vBek2O-2FOXuKUZGInO9F7WrhQl8NcfWtf_w7kwKIF1bZUJ3hPENQJ_JPVFZ6lNXxTmrZmJSxsmOidn7X0Az0JfI9JEnZFoUDECuVfOfizRF5xMgqgkth6jsHLPW1tM7wHUsMXg1Pg3Jb-j9meIBG1kaRFcOCl71OteaGB8iQRTeF_KBX773G3jE4Oq6BQzlbRhtkFvA',
  catMakeup:
    'https://lh3.googleusercontent.com/aida/ALJJyrCW2e7yk8cHG083DLB45PaqBiBh71e2NBxOWYkacAuOVCJmc7K0IXGnjP3YpsUsvi4XitYnOk9yADTTTToDPL6AdUZoMQIMToLi1-auQMPc2sdP2fvN1zC6fsAsum_NY5WaQI9YencVnAFRqnnKXnS8mGhla_HkG4xQLJ9WtcLfU7aGeQinZtWkCJtA-CoQZERDJG_VbzFsEny3t6i6UrWKnYjW-0EPjMzvCp_cKCaXfJY-rmg',
  catBodycare:
    'https://lh3.googleusercontent.com/aida/ALJJyrDf_CkfRNNkeHQl6ZB9zrN8gkt_-btCmYkuNYIwnd5X2DVBvfaGA8DR9o3qp4YIBjEz611_A06b4dTvqnRhA0norI6FULPLo62VfJedhUaIrcp_zGlEKSAA0wzUtlBzYXh3TInN_B8T1soucIcLT9qB4dMu1YMsMPhxloALlv-R_59zKfVW3crKk8cSZuMXIwN4_e9rKzaovbUPCn-TGj0jXumht39O0VBr72XIwv1zClYYRc3B',
  catEssentials:
    'https://lh3.googleusercontent.com/aida/ALJJyrCOLO97m6nSWIq1X72w2NcDbSC1SvzOptVRwtxWb6E5iK220A5kK_Ko4pxhB_vgF4eagh592sxI-JGw4fMwxn1KUuUy6YiXZh4EdBepxkK9zbZF1IyaUiYyv3lGeuNp7KI06AtOlDWn5zUBFhgMMz7doNKriJ3OR2vo_liE1wEtR7a68VkiTtXX5-Wn-A0wj3_UKVYw22IVifBbBwqlfCFcm-y7v-6z3T6oLCLZlG9AK_wDbjnBbLxtJA',
  prodGlowSerum:
    'https://lh3.googleusercontent.com/aida/ALJJyrDyEWitZeMwDDNGAUZTBuqD45jO3XpWXrWu-0ODNQoVhOwehMNAvoFRhWZuje8QNF1McdTsN6257cQBqRmhuRWglUMRoqZ0nKUfgpGTsgxgTON9HUY9pe_nmBei4cIPP473V747dotxt8ngVZi7ijaPj5_PBdxvPxvBNWhrNNzBY5acNb7ItVKImHclUQXf-HnTL_BmTVU74uWWG12XzP8UZbdxHzwRl3M-rgfZO54bAh1nUunUr4My_yM',
  prodBarrierCream:
    'https://lh3.googleusercontent.com/aida/ALJJyrDCUn4TetWLwDEgiwcNVxn43-jj2WolGa1-qVQ6YawUC8-4KC6OTnlMU4qW03hb9NkdFU253di8AhT1APHz0UQzVTcfDHW0X-Sh6kj4ofGxqsbrzsVSSjGqgxfDGaDBibKD6uSMvet49OUUXTQlAe0Zbe8D3Hp2qjk9yJswxWk4Q-i7zMfACiwUllBv3mspHgofyAaWdJKSRlIP_k7FjWwcHxb9fXjfBLYMzr45fncFE9YTPEBD3CNKiXKlvIg',
  prodSunscreenFluid:
    'https://lh3.googleusercontent.com/aida/ALJJyrBQcjAI9f_bZoMOtCIxmxwurmiM6Yly3NO1iY-1mCx-BCcyeCl7WZmh1iWQPo5LhwHx6FWpGpA2ClWHhCoVnfbAgtW5kXpLIpOt4FE5FbEfq2KwPWpf1HBB5feowH7JrDUgmqx4x5fkOvSrmzLt77MvWOn_C-UBUC34pUOqnA8XpdXPXhEHsQYuJnq-RJaHcXn_kDvOTnvpyuntnDe_INZdqY7QdAl7eZSfK3z8EzEr2Rtk3x5zYKDdsyQCc7S0uA',
  prodVelvetLip:
    'https://lh3.googleusercontent.com/aida/ALJJyrDw7jrODBMrFvPJ5CeEyiq52mP58IQIbTypDCUA3hDg8RbW1Yyfu7XYn3sBcFh5Zmd2xcxs7Xfwq9LhdFOc-SDMc5nQoJ1w71Vc20erZkp5BBsZDUpg1xbS--3qFzXJrV78KyBQxA9QU4q-TyC4dYfKvAwP9PivLtW1hK8HF3oeN_2IIwfhCZHcmR8DC7CVanDopVIwgIOvbgmY3xx2dv2IerWinXztud4tJYIjeoVyUU47rwhzfaubjAQ',
  prodHairElixir:
    'https://lh3.googleusercontent.com/aida/ALJJyrCiiXfENH6D-e76dz34ara4aaXsTUnSS19lefkXn9sCZ-gqWmGRTtrc_Fq22Hm6fOwvkc0yvwv-q6yUQSKFGe2nqoNRTG6R6zI7azb2NOwzbfevmdGfxLTNiEeUARwMQaesWWSQ-TRyWL7unWYows_NnOwA8Y7CPrS8tejpKr4a9vhNJ7QvQyt1Q8LwQ5M7HK3kkj5RHCAlw5Ji7RjvSX_hZZseKo2jYCjpetmrd8h_aKKUYGS95z2_z676',
  prodPeptideEye:
    'https://lh3.googleusercontent.com/aida/ALJJyrAc1pK_EOAWzx3TywV9deMpMQSFoThrulfpZYVPoebJx1feJZc-Kb8vcbKgjscHa3vfd3QKIU8oelY1-vQbnaNvCk6iBjSbtOo63AM0jqi54L7mBbNxPtIkQ8Hjk_SZCdQk4UNQqnWtZyWjM7BObOppcGT48XIzB0x2h_9BgxxCH9i3nvDiR114d_jRspqVZ1jXzQ4Pv8Fs0kOuzchJ7n0nxV-OIg_5-hjhNR02QiUSt_TILyMkbmegb-3X',
  promoBanner:
    'https://lh3.googleusercontent.com/aida/ALJJyrC59563UeUDr5UIVSEB3aSPhszSpHqBzGCXAPTP_rzLuQMWxu_5_mYkw-8oCN2hDpesr5M2rnegBblO6kLHhXHJvEqaCHfXxn6M-E6MNoBxr2QYrmuCHKftYJefnTSLvh8ckB3_9GJEEJXgvRTyDJ9LXeSG4suwIBZBYjeqYFyPpw6zymh9ZrgKrfJSj2aw99iGpFuFfHIfu9oWEhMxiOg0xHmsl0irqqYhcTlgeL24PGmWhGjE1vtfY56itMA',
};

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'skincare',
    name: 'Skincare',
    countLabel: '42 essentials',
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515654/Anti-Aging_Firming_Power__medicube_NAD_EGF_Serum.jpg',
    alt: 'Beauty Bloom Skincare serums and creams',
    description: 'Clinically backed serums, barrier creams, and zero-cast daily sunscreens.',
  },
  {
    id: 'haircare',
    name: 'Haircare',
    countLabel: '28 essentials',
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515641/Best_Hair_Care_Products_for_Healthy_Shiny_Hair___Hair_Growth_Repair_Essentials.jpg',
    alt: 'Beauty Bloom Haircare oils and conditioners',
    description: 'Cold-pressed botanical elixirs and scalp rituals for humid Indian weather.',
  },
  {
    id: 'makeup',
    name: 'Makeup',
    countLabel: '36 shades',
    image: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515623/Nice_Meakup.jpg',
    alt: 'Beauty Bloom Makeup lipsticks and compacts',
    description: 'Weightless, skin-nourishing pigments calibrated for Indian undertones.',
  },
  {
    id: 'bodycare',
    name: 'Body Care',
    countLabel: '19 essentials',
    image: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797515598/download_7.jpg',
    alt: 'Beauty Bloom Body Care whipped butter and bath oils',
    description: 'Whipped kokum butters and aromatic bath oils for soft, supple skin.',
  },
  {
    id: 'essentials',
    name: 'Beauty Essentials',
    countLabel: '14 tools',
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797516148/Professional_Makeup_Tools_Flat_Lay___Beauty_Kit.jpg',
    alt: 'Beauty Bloom Beauty Essentials facial roller and gua sha',
    description: 'Hand-carved stone gua sha, lymphatic rollers, and mindful apothecary tools.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'niacinamide-serum',
    brand: '',
    name: 'Niacinamide Serum',
    shortName: 'Niacinamide Serum',
    category: 'skincare',
    price: 300,
    rating: 4.9,
    reviewCount: 512,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797516463/Minimalist_10_Niacinamide_Serum___Affordable_Skincare_Find.jpg',
    alt: 'Niacinamide Serum',
    badge: 'Best Seller',
    featured: true,
    bestseller: true,
    shortDescription:
      '10% Niacinamide + Zinc clarifying serum to balance oil, tighten pores, and visibly smooth skin texture. Available in 10 ml (₹300) & 30 ml (₹650).',
    fullDescription:
      'A lightweight daily clarifying serum powered by 10% Niacinamide (Vitamin B3) and Zinc PCA to visibly minimize enlarged pores, regulate excess sebum, and fade post-acne marks without stickiness. Gentle enough for everyday morning and evening layering.',
    keyActives: [
      { name: 'Niacinamide (Vitamin B3)', percentage: '10%', benefit: 'Balances oil and refines visible pores' },
      { name: 'Zinc PCA', percentage: '1%', benefit: 'Calms blemishes and controls shine' },
      { name: 'Matmarine & Hyaluronic Acid', percentage: '1.5%', benefit: 'Keeps skin hydrated and smooth' },
    ],
    skinTypes: ['All Skin Types', 'Oily & Combination', 'Acne-Prone'],
    howToUse: 'Apply 2–3 drops onto clean, slightly damp skin morning and evening before moisturizer.',
    variants: [
      { label: '10 ml', price: 300 },
      { label: '30 ml', price: 650 },
    ],
  },
  {
    id: 'mamaearth-lip-care',
    brand: 'Mamaearth',
    name: 'Mamaearth',
    shortName: 'Mamaearth',
    category: 'makeup',
    price: 499,
    rating: 4.9,
    reviewCount: 342,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797516813/Keeps_your_lips_comfortably_hydrated_all_day_.jpg',
    alt: 'Mamaearth hydrating lip care',
    badge: 'Best Seller',
    featured: true,
    bestseller: true,
    shortDescription:
      'Deeply nourishing everyday lip hydration enriched with natural plant butters to keep lips soft and supple all day.',
    fullDescription:
      'Formulated to keep your lips comfortably hydrated all day, this cushiony botanical lip formula locks in moisture, softens dry patches, and leaves a healthy natural sheen without feeling sticky.',
    keyActives: [
      { name: 'Shea & Kokum Butter', percentage: '8%', benefit: 'Locks in long-lasting lip moisture' },
      { name: 'Vitamin E', percentage: '1.5%', benefit: 'Softens and protects dry lips' },
      { name: 'Natural Plant Oils', percentage: '5%', benefit: 'Smooth, comfortable everyday glide' },
    ],
    skinTypes: ['All Skin Types', 'Dry & Chapped Lips'],
    howToUse: 'Glide evenly onto clean lips whenever extra hydration and softness are needed.',
    variants: [{ label: 'Standard Pack', price: 499 }],
  },
  {
    id: 'plum-niacinamide-gel-cream',
    brand: 'Plum',
    name: 'Plum',
    shortName: 'Plum',
    category: 'skincare',
    price: 314,
    rating: 4.8,
    reviewCount: 468,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797517151/Plum_2_Niacinamide_Rice_Water_Superlight_Gel_Cream_Moisturizer_for_Face___Oil-Free_Hydration__.jpg',
    alt: 'Plum 2% Niacinamide & Rice Water Superlight Gel Cream Moisturizer',
    badge: 'Best Seller',
    featured: true,
    bestseller: true,
    shortDescription:
      'Superlight oil-free gel cream moisturizer with 2% Niacinamide and fermented Rice Water for bright, non-greasy hydration. 25 gm (₹314) & 50 gm (₹494).',
    fullDescription:
      'A featherlight, quick-absorbing gel-cream moisturizer formulated with 2% Niacinamide and amino-rich fermented Rice Water to hydrate deeply, fade blemishes, and leave a fresh matte-dewy finish without clogging pores.',
    keyActives: [
      { name: 'Niacinamide (Vitamin B3)', percentage: '2%', benefit: 'Brightens skin tone and controls excess oil' },
      { name: 'Fermented Rice Water', percentage: '5%', benefit: 'Delivers soothing amino acids and radiance' },
      { name: 'Cactus Water', percentage: '2%', benefit: 'Lightweight oil-free moisture retention' },
    ],
    skinTypes: ['Oily', 'Combination', 'Blemish-Prone', 'All Skin Types'],
    howToUse: 'Massage gently onto cleansed face and neck morning and night after serum.',
    variants: [
      { label: '25 gm', price: 314 },
      { label: '50 gm', price: 494 },
    ],
  },
  {
    id: 'loreal-paris-conditioner',
    brand: "L'Oreal Paris",
    name: "L'Oreal Paris",
    shortName: "L'Oreal Paris",
    category: 'haircare',
    price: 175,
    rating: 4.8,
    reviewCount: 394,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797517313/L_Or%C3%A9al_Paris_Hyaluron_Moisture_Conditioner___72H_Moisture_for_Dehydrated_Hair.jpg',
    alt: "L'Oreal Paris Hyaluron Moisture 72H Conditioner",
    badge: 'Best Seller',
    featured: true,
    bestseller: true,
    shortDescription:
      'Hyaluron Moisture 72H conditioner infused with Hyaluronic Acid to detangle, smooth, and lock in weightless bounce for dehydrated hair. 175 gm (₹175) & 340 ml (₹231).',
    fullDescription:
      "Formulated for dry, dehydrated strands, L'Oreal Paris Hyaluron Moisture Conditioner wraps hair fibers in moisture for up to 72 hours without weighing hair down—leaving hair soft, glossy, and effortlessly manageable.",
    keyActives: [
      { name: 'Hyaluronic Acid', percentage: 'Moisture Complex', benefit: 'Plumps hair fiber and locks in 72H hydration' },
      { name: 'Conditioning Emollients', percentage: 'Silky Finish', benefit: 'Detangles knots and tames frizz' },
    ],
    skinTypes: ['Dry & Dehydrated Hair', 'Frizzy Hair', 'All Hair Types'],
    howToUse: 'After shampooing, apply evenly through damp mid-lengths to ends, leave for 2–3 minutes, then rinse thoroughly.',
    variants: [
      { label: '175 gm', price: 175 },
      { label: '340 ml', price: 231 },
    ],
  },
  {
    id: 'spf-50-gel-sunscreen',
    brand: '',
    name: 'Lightweight SPF 50 Gel Sunscreen',
    shortName: 'SPF 50 Gel Sunscreen',
    category: 'skincare',
    price: 399,
    rating: 4.9,
    reviewCount: 328,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797517880/Lightweight_SPF_50_gel_for_oil-free_protected_skin_no_white_cast_just_glow.jpg',
    alt: 'Lightweight SPF 50 Gel Sunscreen for oil-free protection and zero white cast',
    bestseller: false,
    shortDescription:
      'Lightweight oil-free SPF 50 gel sunscreen with broad-spectrum protection, zero white cast, and a breathable glowy finish. 30 gm (₹399).',
    fullDescription:
      'A refreshing, oil-free gel sunscreen engineered with SPF 50 broad-spectrum protection that melts seamlessly into skin with zero white cast or greasiness—leaving only a clean, healthy daily glow.',
    keyActives: [
      { name: 'Broad-Spectrum UV Filters', percentage: 'SPF 50 PA++++', benefit: 'Shields against UVA and UVB rays without white cast' },
      { name: 'Hyaluronic Acid', percentage: '1%', benefit: 'Maintains lightweight oil-free hydration' },
      { name: 'Niacinamide', percentage: '2%', benefit: 'Supports an even, calm skin barrier' },
    ],
    skinTypes: ['All Skin Types', 'Oily & Combination', 'Acne-Prone'],
    howToUse: 'Apply generously across face and neck 15 minutes before sun exposure. Reapply every 3 hours when outdoors.',
    variants: [{ label: '30 gm', price: 399 }],
  },
  {
    id: 'dot-and-key-moisturizer',
    brand: '',
    name: 'Dot & Key Moisturizer',
    shortName: 'Dot & Key Moisturizer',
    category: 'skincare',
    price: 350,
    rating: 4.8,
    reviewCount: 412,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797518065/Dot_Key_Vitamin_C_E_Sorbet_Face_Moisturizer_Review___Lightweight_Oil-Free_Daily_Hydrating.jpg',
    alt: 'Dot & Key Vitamin C + E Sorbet Face Moisturizer',
    bestseller: false,
    shortDescription:
      'Vitamin C + E sorbet face moisturizer for lightweight, oil-free daily hydration and radiant, glowing skin. 25 ml (₹350) & 60 ml (₹495).',
    fullDescription:
      'Dot & Key Vitamin C + E Super Bright Sorbet Face Moisturizer delivers burst-on-contact oil-free hydration while visibly brightening dullness and evening out skin tone for fresh, bouncy skin all day.',
    keyActives: [
      { name: 'Triple Vitamin C', percentage: 'Brightening Complex', benefit: 'Boosts radiance and fades dullness' },
      { name: 'Vitamin E', percentage: '1%', benefit: 'Nourishes and protects the skin moisture barrier' },
      { name: 'Sicilian Blood Orange', percentage: 'Botanical Extract', benefit: 'Provides antioxidant glow without oiliness' },
    ],
    skinTypes: ['All Skin Types', 'Oily & Combination', 'Dull Skin'],
    howToUse: 'Smooth evenly onto cleansed face and neck morning and evening after serum.',
    variants: [
      { label: '25 ml', price: 350 },
      { label: '60 ml', price: 495 },
    ],
  },
  {
    id: 'maybelline-fit-me-foundation',
    brand: '',
    name: 'Maybelline Fit Me Matte Foundation',
    shortName: 'Maybelline Fit Me Foundation',
    category: 'makeup',
    price: 999,
    rating: 4.9,
    reviewCount: 368,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797519433/Warm_Nude_Matte_Foundation_That_Blurs_Pores__Maybelline_Fit_Me_in_128_Warm_Nude.jpg',
    alt: 'Maybelline Fit Me Matte + Poreless Foundation in 128 Warm Nude',
    bestseller: false,
    shortDescription:
      'Matte + Poreless liquid foundation in 128 Warm Nude that blurs visible pores and controls shine for a smooth, natural finish. ₹999.',
    fullDescription:
      'Lightweight, breathable matte foundation with micro-powders that visibly erase pores and absorb excess oil—leaving warm nude undertones natural, even, and comfortable all day.',
    keyActives: [
      { name: 'Micro-Blurring Powders', percentage: 'Pore-Refining', benefit: 'Softens texture and minimizes visible pores' },
      { name: 'Oil-Control Matte Complex', percentage: '16H Wear', benefit: 'Balances midday shine without caking' },
    ],
    skinTypes: ['Normal to Oily Skin', 'Combination', 'Warm Undertones'],
    howToUse: 'Dot evenly across forehead, cheeks, nose, and chin, then blend smoothly using a damp makeup sponge or fingertips.',
    variants: [{ label: '128 Warm Nude', price: 999, swatchHex: '#D8A67D' }],
  },
  {
    id: 'rosemary-oil',
    brand: '',
    name: 'Rosemary Oil',
    shortName: 'Rosemary Oil',
    category: 'haircare',
    price: 175,
    rating: 4.9,
    reviewCount: 284,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797518408/Navai_Harmani_Rosemary_Oil_30ml.jpg',
    alt: 'Navai Harmani Rosemary Hair Oil',
    bestseller: false,
    shortDescription:
      'Pure botanical rosemary hair oil formulated to nourish the scalp, strengthen roots, and support healthy hair growth. 100 ml (₹175).',
    fullDescription:
      'A lightweight, nutrient-rich Rosemary Oil crafted to stimulate scalp circulation, reduce breakage, and restore natural softness and shine without heavy build-up.',
    keyActives: [
      { name: 'Rosemary Leaf Extract', percentage: 'Pure Infusion', benefit: 'Supports fuller-looking hair and scalp vitality' },
      { name: 'Botanical Carrier Oils', percentage: 'Cold-Pressed', benefit: 'Nourishes roots and seals moisture' },
    ],
    skinTypes: ['All Hair Types', 'Dry Scalp', 'Weak & Thinning Hair'],
    howToUse: 'Massage a few drops gently into the scalp and lengths, leave for at least 1 hour or overnight, then wash off with a mild shampoo.',
    variants: [{ label: '100 ml', price: 175 }],
  },
  {
    id: 'plum-shampoo',
    brand: '',
    name: 'Plum Shampoo',
    shortName: 'Plum Shampoo',
    category: 'haircare',
    price: 179,
    rating: 4.8,
    reviewCount: 319,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797518420/Plum_Coconut_Milk_Peptides_Shampoo.jpg',
    alt: 'Plum Coconut Milk & Peptides Strength & Shine Shampoo',
    bestseller: false,
    shortDescription:
      'Coconut Milk & Peptides nourishing shampoo that gently cleanses while boosting strand strength and silky shine. 100 ml (₹179) & 250 ml (₹329).',
    fullDescription:
      'Enriched with creamy coconut milk and hair-strengthening peptides, this sulphate-free daily shampoo removes scalp build-up gently while keeping strands soft, bouncy, and frizz-free.',
    keyActives: [
      { name: 'Coconut Milk', percentage: 'Nourishing Base', benefit: 'Softens dry lengths and adds natural gloss' },
      { name: 'Plant Peptides', percentage: 'Strength Complex', benefit: 'Fortifies hair fibers against breakage' },
    ],
    skinTypes: ['All Hair Types', 'Dry & Brittle Hair', 'Frizzy Hair'],
    howToUse: 'Apply to wet scalp and hair, massage into a gentle lather, and rinse thoroughly with water.',
    variants: [
      { label: '100 ml', price: 179 },
      { label: '250 ml', price: 329 },
    ],
  },
  {
    id: 'chemist-at-play-body-wash',
    brand: '',
    name: 'Chemist at Play Body Wash',
    shortName: 'Chemist at Play Body Wash',
    category: 'bodycare',
    price: 320,
    rating: 4.9,
    reviewCount: 354,
    image: 'https://res.cloudinary.com/jn4npnn4/image/upload/v1797519901/Chemist_at_play_body_wash.jpg',
    alt: 'Chemist at Play Exfoliating Body Wash',
    bestseller: false,
    shortDescription:
      'Gentle daily exfoliating body wash enriched with Lactic Acid, Salicylic Acid, and Ceramides for smooth, glowing skin. ₹320.',
    fullDescription:
      'Powered by 4% AHA + BHA exfoliating actives and barrier-friendly ceramides, Chemist at Play Body Wash gently buffs away rough skin texture and bumps while keeping skin hydrated and soft.',
    keyActives: [
      { name: 'Lactic Acid (AHA)', percentage: '4%', benefit: 'Gently smooths bumpy texture and brightens tone' },
      { name: 'Salicylic Acid (BHA)', percentage: '1%', benefit: 'Unclogs pores and keeps skin clear' },
      { name: 'Ceramide Complex', percentage: 'Moisture Barrier', benefit: 'Prevents post-wash dryness' },
    ],
    skinTypes: ['All Skin Types', 'Rough & Bumpy Skin', 'Body Care'],
    howToUse: 'Pour a coin-sized amount onto a wet loofah or palms, lather gently over damp skin, and rinse thoroughly.',
    variants: [{ label: 'Standard Bottle', price: 320 }],
  },
  {
    id: 'makeup-sponge-blender',
    brand: '',
    name: 'Original Makeup Sponge',
    shortName: 'Original Makeup Sponge',
    category: 'essentials',
    price: 80,
    rating: 4.9,
    reviewCount: 410,
    image:
      'https://res.cloudinary.com/jn4npnn4/image/upload/v1797519204/beautyblender_Original_Makeup_Sponge_Pink___Flawless_Foundation_Blender.jpg',
    alt: 'Original Pink Makeup Sponge Foundation Blender',
    bestseller: false,
    shortDescription:
      'Ultra-soft latex-free foundation blending sponge for seamless, streak-free cream and liquid makeup application. ₹80.',
    fullDescription:
      'Designed with an open-cell aqua-activated structure that expands when dampened to minimize product absorption, this teardrop makeup blender bounces effortlessly across contours for an airbrushed finish.',
    keyActives: [
      { name: 'Latex-Free Hydrophilic Foam', percentage: 'Ultra-Soft', benefit: 'Gentle on sensitive skin with zero streaking' },
      { name: 'Precision Teardrop Shape', percentage: '360° Edge', benefit: 'Blends under-eyes, nose contours, and cheeks smoothly' },
    ],
    skinTypes: ['All Skin Types', 'Liquid & Cream Makeup'],
    howToUse: 'Wet the sponge thoroughly, squeeze out excess water with a towel, and bounce foundation or concealer gently onto skin.',
    variants: [{ label: 'Single Sponge', price: 80 }],
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Ananya Deshmukh',
    location: 'Mumbai',
    rating: '4.9',
    quote:
      '"The Niacinamide Serum absorbed within seconds and left my skin calm and luminous all day without feeling sticky."',
    purchasedItem: 'Niacinamide Serum',
    productId: 'niacinamide-serum',
  },
  {
    id: 'rev-2',
    author: 'Priya Nair',
    location: 'Bengaluru',
    rating: '5.0',
    quote:
      '"Finally a sunscreen gel that leaves zero white cast on medium-deep skin and sits effortlessly under my daily compact powder."',
    purchasedItem: 'SPF 50 Gel Sunscreen',
    productId: 'spf-50-gel-sunscreen',
  },
  {
    id: 'rev-3',
    author: 'Riya Kapoor',
    location: 'New Delhi',
    rating: '4.8',
    quote:
      '"The Maybelline Fit Me foundation blurs pores effortlessly and stays matte through humid commutes. Delivery arrived in two days in recyclable packaging."',
    purchasedItem: 'Maybelline Fit Me Foundation',
    productId: 'maybelline-fit-me-foundation',
  },
];

export const FAQS = [
  {
    q: 'Are Beauty Bloom formulations suitable for sensitive and acne-prone skin?',
    a: 'Yes. Every Beauty Bloom product is dermatologically tested, non-comedogenic, and free from drying alcohols, parabens, and harsh sulfates. Full active percentages are listed on every product page.',
  },
  {
    q: 'Does the Invisible Dewy SPF 50 leave a white cast on deeper Indian skin tones?',
    a: 'No. It is formulated with next-generation organic UV filters that turn completely transparent on all skin tones from fair to deep rich.',
  },
  {
    q: 'How long does pan-India delivery take and what is the free shipping threshold?',
    a: 'Orders above ₹999 ship free across 18,000+ PIN codes. Metro orders typically arrive within 2–3 business days; pan-India orders arrive in 3–5 business days.',
  },
  {
    q: 'Can I return or exchange a product if a shade is not right for me?',
    a: 'We offer a 14-day hassle-free return and shade-exchange policy on unopened items or products that cause any skin sensitivity.',
  },
];

export const PROMO_CODES: Record<string, { discountPercent: number; label: string }> = {
  BLOOM10: { discountPercent: 10, label: '10% Welcome Journal Discount' },
  GLOW20: { discountPercent: 20, label: '20% Seasonal Ritual Offer' },
};
