export type CakeCategory =
  | 'Signature Chocolate'
  | 'Classic Floral'
  | 'Specialty & Fruit'
  | 'Yema-Filled Series'
  | 'Celebration & Party Sizes';

export type CakeFormFactor =
  | 'heart'
  | 'round'
  | 'rectangle'
  | 'roll-and-round';

export interface CakePlateItem {
  id: string;
  index: string;
  name: string;
  category: CakeCategory;
  editorialNote: string;
  sizeLabel: string;
  availableSizes: string[];
  /** Strictly optional — populated only from verified counter records or Drive notes */
  pricePhp?: number;
  /** Optional formatted range/tier string when verified */
  priceLabel?: string;
  /** Real transparent-cutout studio photograph (preloaded in /assets/cakes/ or synced from Google Drive) */
  photoSrc?: string;
  photoAlt?: string;
  photoObjectPosition?: string;
  /** Optional metadata when refreshed live from Google Drive */
  driveFileName?: string;
  featuredTier: 'flagship' | 'standard' | 'collection';
  formFactor: CakeFormFactor;
  /** Subtle flavor-accurate pigment used strictly for architectural fallback SVG lines */
  plateAccent: string;
  secondaryAccent?: string;
  variants?: string[];
  aspectClass: string;
  /** Keywords & filename stems used to match Google Drive cake photos and descriptions accurately */
  matchAliases?: readonly string[];
}

export const CAKE_CATEGORIES: readonly ('All' | CakeCategory)[] = [
  'All',
  'Signature Chocolate',
  'Classic Floral',
  'Specialty & Fruit',
  'Yema-Filled Series',
  'Celebration & Party Sizes',
] as const;

export const YEMA_VERIFIED_VARIANTS = [
  'Choco Yema Round',
  'Chocolate Roll',
  'Yema Creme Round',
  'Mango',
  'Strawberry',
  'Ube',
  'Pandan',
  'Mocha',
  'Vanilla',
] as const;

export const QUICK_SIZE_LEGEND = [
  { format: '4” / 5” / 6” Heart', note: 'Classic floral & specialty hearts' },
  { format: '8” Heart', note: 'Flagship Mer-Nel’s Choco Delight format' },
  { format: '8” / 10” Round', note: 'Signature, floral, & Yema-Filled rounds' },
  { format: '9×13” Rectangle', note: 'Family gathering & party sheet format' },
  { format: 'Half / Whole Roll', note: 'Chocolate Roll with Yema Filling' },
] as const;

/**
 * Complete 21-cake catalog of Mer-Nel’s Cake House (Los Baños, Laguna),
 * hydrated directly with all 21 real studio photographs and verified descriptions
 * from the supplied "Complete 21 Cakes" Google Drive archive.
 */
export const CAKE_COLLECTION: readonly CakePlateItem[] = [
  {
    id: 'heart-choco-delight-8-inch',
    index: '01',
    name: '8” Heart Choco Delight',
    category: 'Signature Chocolate',
    editorialNote:
      'Heart-shaped chocolate cake with dark, finely ridged frosting, red-orange piped roses, green icing vines and orange-red base piping.',
    sizeLabel: '8” Heart',
    availableSizes: ['8” Heart'],
    photoSrc: '/assets/cakes/heart-choco-delight-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Heart Choco Delight heart-shaped chocolate cake with dark finely ridged frosting and red-orange piped roses',
    featuredTier: 'flagship',
    formFactor: 'heart',
    plateAccent: '#3D231B',
    secondaryAccent: '#C4161C',
    aspectClass: 'aspect-square',
    matchAliases: [
      'heart-choco-delight-8-inch',
      '8-inch heart choco delight',
      'heart choco delight',
      'choco delight',
    ],
  },
  {
    id: 'medium-classic-floral-heart-6-inch',
    index: '02',
    name: '6” Medium Classic Floral Heart Cake',
    category: 'Classic Floral',
    editorialNote:
      'Classic heart-shaped chocolate cake with white shell borders, pastel piping, colorful icing roses and a clear center for a greeting.',
    sizeLabel: '4” / 5” / 6” Heart',
    availableSizes: ['4” Heart', '5” Heart', '6” Heart'],
    photoSrc: '/assets/cakes/medium-classic-floral-heart-6-inch.webp',
    photoAlt:
      'Mer-Nel’s 6-inch Medium Classic Floral Heart chocolate cake with white shell borders, pastel piping, and colorful icing roses',
    featuredTier: 'flagship',
    formFactor: 'heart',
    plateAccent: '#C4161C',
    secondaryAccent: '#3D231B',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'medium-classic-floral-heart-6-inch',
      '6-inch medium classic floral heart cake',
      'classic floral heart',
      'floral heart',
    ],
  },
  {
    id: 'classic-floral-round-8-inch',
    index: '03',
    name: '8” Classic Floral Round Cake',
    category: 'Classic Floral',
    editorialNote:
      'Classic round chocolate cake with white shell borders, pastel piping, colorful icing roses and a clear center for a personalized greeting.',
    sizeLabel: '8” / 10” Round',
    availableSizes: ['8” Round', '10” Round'],
    photoSrc: '/assets/cakes/classic-floral-round-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Classic Floral Round chocolate cake with white shell borders, pastel piping, and colorful icing roses',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#C4161C',
    secondaryAccent: '#4A2C23',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'classic-floral-round-8-inch',
      '8-inch classic floral round cake',
      'classic floral round',
      'floral round',
    ],
  },
  {
    id: 'rectangle-classic-9x13-inch',
    index: '04',
    name: '9×13” Rectangle Choco Classic',
    category: 'Celebration & Party Sizes',
    editorialNote:
      'Rectangular chocolate celebration cake with white and pastel piped borders, floral corner decorations and a clear chocolate center for a personalized greeting.',
    sizeLabel: '9×13” Rectangle',
    availableSizes: ['9×13” Rectangle'],
    photoSrc: '/assets/cakes/rectangle-classic-9x13-inch.webp',
    photoAlt:
      'Mer-Nel’s 9x13-inch Rectangle Choco Classic rectangular chocolate celebration cake with white and pastel piped borders and floral corners',
    featuredTier: 'standard',
    formFactor: 'rectangle',
    plateAccent: '#4A2C23',
    secondaryAccent: '#C4161C',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'rectangle-classic-9x13-inch',
      '9x13-inch rectangle choco classic',
      'rectangle classic 9x13',
      '9x13 rectangle',
    ],
  },
  {
    id: 'round-choco-caramel-8-inch',
    index: '05',
    name: '8” Round Choco Caramel',
    category: 'Signature Chocolate',
    editorialNote:
      'Round chocolate-coated cake with caramel-colored piped swirls, red accents and looping chocolate ribbons.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-choco-caramel-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Choco Caramel chocolate-coated cake with caramel piped swirls, red accents, and looping chocolate ribbons',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#8F5624',
    secondaryAccent: '#3D231B',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-choco-caramel-8-inch',
      '8-inch round choco caramel',
      'choco caramel',
      'chocolate caramel',
    ],
  },
  {
    id: 'round-black-forest-8-inch',
    index: '06',
    name: '8” Round Black Forest',
    category: 'Signature Chocolate',
    editorialNote:
      'Chocolate cake with white whipped cream, red accents, chocolate lattice sides and curled chocolate decorations.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-black-forest-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Black Forest chocolate cake with white whipped cream, red accents, and chocolate lattice sides',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#7A1622',
    secondaryAccent: '#2C1B17',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-black-forest-8-inch',
      '8-inch round black forest',
      'black forest',
      'blackforest',
    ],
  },
  {
    id: 'round-choco-strawberry-cream-8-inch',
    index: '07',
    name: '8” Round Choco Strawberry Cream',
    category: 'Signature Chocolate',
    editorialNote:
      'Chocolate cake with strawberry cream filling, pale vanilla topping, brown piped swirls and pointed chocolate decorations.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-choco-strawberry-cream-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Choco Strawberry Cream chocolate cake with pale vanilla topping, brown piped swirls, and pointed chocolate decorations',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#B8334E',
    secondaryAccent: '#3D231B',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-choco-strawberry-cream-8-inch',
      '8-inch round choco strawberry cream',
      'choco strawberry cream',
    ],
  },
  {
    id: 'round-choco-rhumballs-8-inch',
    index: '08',
    name: '8” Round Choco Rhumballs Cake',
    category: 'Signature Chocolate',
    editorialNote:
      'Round chocolate cake with caramel-colored rosettes and assorted chocolate rhum balls, including striped and crumb-coated pieces.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-choco-rhumballs-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Choco Rhumballs Cake with caramel rosettes and assorted striped and crumb-coated chocolate rhum balls',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#3A231C',
    secondaryAccent: '#6B4639',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-choco-rhumballs-8-inch',
      '8-inch round choco rhumballs cake',
      'choco rhumballs',
      'rhumballs',
    ],
  },
  {
    id: 'round-mocha-mucho-8-inch',
    index: '09',
    name: '8” Round Mocha Mucho',
    category: 'Signature Chocolate',
    editorialNote:
      'Mocha-frosted round cake with dark chocolate drips, mocha rosettes and small dark and white toppings.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-mocha-mucho-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Mocha Mucho mocha-frosted cake with dark chocolate drips and mocha rosettes',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#6E4B3A',
    secondaryAccent: '#3E271E',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-mocha-mucho-8-inch',
      '8-inch round mocha mucho',
      'mocha mucho',
    ],
  },
  {
    id: 'lavender-ube-cake',
    index: '10',
    name: 'Lavender Ube Cake',
    category: 'Specialty & Fruit',
    editorialNote:
      'Heart-shaped ube cake with lavender cream, a curved dark crumb accent, white chocolate shavings and purple icing roses.',
    sizeLabel: 'Heart',
    availableSizes: ['Heart'],
    photoSrc: '/assets/cakes/lavender-ube-cake.webp',
    photoAlt:
      'Mer-Nel’s Lavender Ube Cake heart-shaped ube cake with lavender cream, white chocolate shavings, and purple icing roses',
    featuredTier: 'standard',
    formFactor: 'heart',
    plateAccent: '#7C5FA6',
    secondaryAccent: '#5B4084',
    aspectClass: 'aspect-[4/3]',
    matchAliases: ['lavender-ube-cake', 'lavender ube cake', 'lavender ube'],
  },
  {
    id: 'strawberry-gateau',
    index: '11',
    name: 'Strawberry Gateau',
    category: 'Specialty & Fruit',
    editorialNote:
      'Heart-shaped strawberry cake with pink frosting, red and pink piped roses and green icing leaves, pairing vanilla cake and strawberry cream.',
    sizeLabel: 'Heart',
    availableSizes: ['Heart'],
    photoSrc: '/assets/cakes/strawberry-gateau.webp',
    photoAlt:
      'Mer-Nel’s Strawberry Gateau heart-shaped pink strawberry cake with red and pink piped roses and green icing leaves',
    featuredTier: 'standard',
    formFactor: 'heart',
    plateAccent: '#C83B52',
    secondaryAccent: '#8F2134',
    aspectClass: 'aspect-[4/3]',
    matchAliases: ['strawberry-gateau', 'strawberry gateau'],
  },
  {
    id: 'round-blitz-torte-8-inch',
    index: '12',
    name: '8” Round Blitz Torte',
    category: 'Specialty & Fruit',
    editorialNote:
      'Golden round torte with an irregular meringue-like top and visible soft cake and vanilla custard layers.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-blitz-torte-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Blitz Torte golden torte with baked meringue top and visible soft cake and vanilla custard layers',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#9E7B4F',
    secondaryAccent: '#634A2D',
    aspectClass: 'aspect-[4/3]',
    matchAliases: ['round-blitz-torte-8-inch', '8-inch round blitz torte', 'blitz torte'],
  },
  {
    id: 'round-choco-yema-8-inch',
    index: '13',
    name: '8” Round Choco with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round chocolate cake with yema filling, dark glossy frosting, yellow piped rosettes and small red accents.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-choco-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Choco with Yema Filling featuring dark glossy chocolate frosting, yellow piped rosettes, and red accents',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#5B3420',
    secondaryAccent: '#C28426',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-choco-yema-8-inch',
      '8-inch round choco with yema filling',
      'round choco yema',
      'choco yema',
    ],
  },
  {
    id: 'chocolate-roll-with-yema',
    index: '14',
    name: 'Chocolate Roll with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Chocolate sponge roll with a yema filling, dark chocolate coating, curved piping and red icing roses. Available in half and whole roll.',
    sizeLabel: 'Half / Whole Roll',
    availableSizes: ['Half Roll', 'Whole Roll'],
    photoSrc: '/assets/cakes/chocolate-roll-with-yema.webp',
    photoAlt:
      'Mer-Nel’s Chocolate Roll with Yema Filling dark chocolate-coated sponge roll with curved piping and red icing roses',
    featuredTier: 'standard',
    formFactor: 'roll-and-round',
    plateAccent: '#4B2A1E',
    secondaryAccent: '#C4161C',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'chocolate-roll-with-yema',
      'chocolate roll with yema filling',
      'chocolate roll',
      'yema roll',
    ],
  },
  {
    id: 'round-yema-creme-8-inch',
    index: '15',
    name: '8” Round Yema Creme Cake',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round vanilla cake with pale yellow frosting, yellow piped roses, white frosting dollops and white shavings over part of the cake.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-yema-creme-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Yema Creme Cake with pale yellow frosting, yellow piped roses, white dollops, and white chocolate shavings',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#C4912B',
    secondaryAccent: '#865B12',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-yema-creme-8-inch',
      '8-inch round yema creme cake',
      'yema creme',
      'yema creme cake',
    ],
  },
  {
    id: 'round-mango-yema-8-inch',
    index: '16',
    name: '8” Round Mango with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round mango cake with yema filling, pale yellow frosting, white shell borders and red, pink and yellow icing roses.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-mango-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Mango with Yema Filling with pale yellow frosting, white shell borders, and red, pink, and yellow icing roses',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#D98E1F',
    secondaryAccent: '#9A5E08',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-mango-yema-8-inch',
      '8-inch round mango with yema filling',
      'mango yema',
      'yema mango',
    ],
  },
  {
    id: 'round-strawberry-yema-8-inch',
    index: '17',
    name: '8” Round Strawberry with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round strawberry cake with yema filling, pink ridged frosting, white borders and colorful piped icing roses.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-strawberry-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Strawberry with Yema Filling with pink ridged frosting, white borders, and colorful piped icing roses',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#C94865',
    secondaryAccent: '#8F2940',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-strawberry-yema-8-inch',
      '8-inch round strawberry with yema filling',
      'strawberry yema',
      'yema strawberry',
    ],
  },
  {
    id: 'round-ube-yema-8-inch',
    index: '18',
    name: '8” Round Ube with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round ube cake with yema filling, purple frosting, white shell borders and red, pink and yellow icing roses.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-ube-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Ube with Yema Filling with purple frosting, white shell borders, and colorful icing roses',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#7C5AA8',
    secondaryAccent: '#52367A',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-ube-yema-8-inch',
      '8-inch round ube with yema filling',
      'ube yema',
      'yema ube',
    ],
  },
  {
    id: 'round-pandan-yema-8-inch',
    index: '19',
    name: '8” Round Pandan with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round pandan cake with yema filling, mint-green frosting, white shell borders and colorful piped icing flowers.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-pandan-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Pandan with Yema Filling with mint-green frosting, white shell borders, and colorful piped icing flowers',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#4D8B55',
    secondaryAccent: '#2F6036',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-pandan-yema-8-inch',
      '8-inch round pandan with yema filling',
      'pandan yema',
      'yema pandan',
    ],
  },
  {
    id: 'round-mocha-yema-8-inch',
    index: '20',
    name: '8” Round Mocha with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round mocha cake with yema filling, coffee-brown frosting, white piped borders and red, pink and yellow icing roses.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-mocha-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Mocha with Yema Filling with coffee-brown frosting, white piped borders, and colorful icing roses',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#785038',
    secondaryAccent: '#4B2E1E',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-mocha-yema-8-inch',
      '8-inch round mocha with yema filling',
      'mocha yema',
      'yema mocha',
    ],
  },
  {
    id: 'round-vanilla-yema-8-inch',
    index: '21',
    name: '8” Round Vanilla with Yema Filling',
    category: 'Yema-Filled Series',
    editorialNote:
      'Round vanilla cake with yema filling, white frosting, yellow piped borders and colorful icing roses with green vines.',
    sizeLabel: '8” Round',
    availableSizes: ['8” Round'],
    photoSrc: '/assets/cakes/round-vanilla-yema-8-inch.webp',
    photoAlt:
      'Mer-Nel’s 8-inch Round Vanilla with Yema Filling with white frosting, yellow piped borders, and colorful icing roses with green vines',
    featuredTier: 'standard',
    formFactor: 'round',
    plateAccent: '#B98C47',
    secondaryAccent: '#7F5C24',
    aspectClass: 'aspect-[4/3]',
    matchAliases: [
      'round-vanilla-yema-8-inch',
      '8-inch round vanilla with yema filling',
      'vanilla yema',
      'yema vanilla',
    ],
  },
] as const;
