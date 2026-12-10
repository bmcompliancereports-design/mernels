export interface FoundersTimelinePhoto {
  id: string;
  era: string;
  src: string;
  plateCode: string;
  caption: string;
  alt: string;
}

export const PROJECT_ASSETS = {
  opening: {
    closedRedBox: '/assets/aistudio/Closed_Red_Box_959bae02.JPG',
    heartCake: '/assets/aistudio/Heart_Cake_35b59f7c.JPG',
    openRedBox: '/assets/aistudio/Open_Red_Box_c2f78d88.JPG',
    storefrontVideo: '/assets/aistudio/storefront_timelapse_v2.mp4',
    storefrontVideoMov: '/assets/aistudio/0440DB93-082D-4F5F-AFD4-2F7D914C2EC1_fcf57697.mov',
    storefrontPoster1996: '/assets/aistudio/storefront_timelapse_v2_poster_1996.jpg',
    storefrontPosterNight: '/assets/aistudio/storefront_timelapse_v2_poster_night.jpg',
  },
  placeBoards: {
    mtMakiling: '/assets/aistudio/place_mt_makiling_1796845656086.jpg',
    aerialLosBanos: '/assets/aistudio/place_aerial_los_banos_1796845657937.jpg',
    elevationMap: '/assets/aistudio/place_elevation_map_1796845657401.jpg',
  },
  dedication: {
    rectangleTopDown: '/assets/cakes/dedication-9x13-topdown.webp',
  },
  founders: {
    merlePortrait: '/assets/aistudio/IMG_6613_3b1ddfd9.JPG',
    nelsonPortrait: '/assets/aistudio/IMG_6614_84c74929.JPG',
    timelinePhotos: [
      {
        id: 'kitchen-craft',
        era: '1971',
        src: '/assets/founders/founders-era1-kitchen.jpg',
        plateCode: 'Plate IV-01',
        caption:
          'Merle Mendoza Balicao glazing chocolate cakes while Nelson Balicao ties a plain cake box with twine, under a single lamp in a modest early kitchen.',
        alt: 'Merle Mendoza Balicao spreading chocolate glaze on round cakes while Nelson Balicao ties a cake box with twine in a rustic kitchen',
      },
      {
        id: 'three-cakes',
        era: '1977',
        src: '/assets/founders/founders-era2-three-cakes.jpg',
        plateCode: 'Plate IV-02',
        caption:
          'Hands-on cake-house preparation—honoring the discipline that began with a modest oven, a hand mixer, and three hoped-for orders a day.',
        alt: 'Merle Balicao piping chocolate trim on a heart cake while Nelson Balicao sets another into a red box beside stacked red boxes',
      },
      {
        id: 'valentines-heart',
        era: '1980',
        src: '/assets/founders/founders-era3-valentines-heart.jpg',
        plateCode: 'Plate IV-03',
        caption:
          'Piping and boxing a tray of chocolate heart cakes for an institutional order—recalling the 1980 IRRI order that defined Mer-Nel’s signature form.',
        alt: 'Merle Balicao piping a heart cake while Nelson Balicao lifts a glazed heart cake into a red box, beside an institutional order clipboard',
      },
      {
        id: 'lopez-avenue',
        era: '1996',
        src: '/assets/founders/founders-era4-lopez-avenue.jpg',
        plateCode: 'Plate IV-04',
        caption:
          'Opening the doors on Lopez Avenue—Nelson at the shop door, Merle behind the glass counter of red boxes and chocolate cakes.',
        alt: 'Nelson Balicao opening the shop door at night while Merle Balicao smiles behind a glass counter of chocolate cakes and red boxes',
      },
      {
        id: 'growth-bakery',
        era: '500+',
        src: '/assets/founders/founders-era5-growth-bakery.jpg',
        plateCode: 'Plate IV-05',
        caption:
          'A full production floor in Los Baños—from three orders a day to over 500 cakes baked daily across Laguna.',
        alt: 'Merle and Nelson Balicao boxing a heart cake on a busy production floor lined with cake racks, red boxes and staff',
      },
    ] as readonly FoundersTimelinePhoto[],
  },
} as const;

export const OPENING_ATTRIBUTION =
  'Original Concept and Art Direction of G. Studio by Bons. Not (yet) the official Mer-Nel’s website app.';

export const PERSISTENT_ATTRIBUTION =
  'Original Concept and Art Direction of G. Studio by Bons. Not (yet) the official Mer-Nel’s website app.';

export const UNIFIED_THEME_STATEMENT =
  'Every Celebration Has a Name — The Red Box of Los Baños, Carried from One Generation to the Next.';

export const FOUNDERS_VERIFIED_STATEMENT =
  'Mer-Nel’s Cake House began long before its official establishment in 1996. Founders Merle Mendoza Balicao and Nelson Balicao built the business from financial necessity, hard work, and commitment to their family. The name Mer-Nel’s combines Merle and Nelson.';

export type FoundersBeatMotionStyle =
  | 'shutter'
  | 'tilt-plate'
  | 'red-box-portal'
  | 'editorial-parallax'
  | 'dual-odometer'
  | 'legacy-union';

export interface FoundersMilestoneBeat {
  readonly id: string;
  readonly storyAnchor: string;
  readonly index: string;
  readonly yearTag: string;
  readonly watermarkYear: string;
  readonly label: string;
  readonly shortNavLabel: string;
  readonly stage: 'merle' | 'nelson' | 'diptych';
  readonly motionStyle: FoundersBeatMotionStyle;
  readonly photoIndex: number | null;
  readonly statement: string;
  readonly monographParagraphs: readonly string[];
}

export const FOUNDERS_VERIFIED_BEATS: readonly FoundersMilestoneBeat[] = [
  {
    id: 'uplb-1971',
    storyAnchor: 'story-uplb-1971',
    index: '01',
    yearTag: '1971',
    watermarkYear: '1971',
    label: '1971 · UPLB Student Union Cafeteria',
    shortNavLabel: '1971 · UPLB Cafeteria',
    stage: 'merle',
    motionStyle: 'shutter',
    photoIndex: 0,
    statement:
      'At age 20, following her father’s unexpected passing, Merle Mendoza stepped up to support her mother and four younger siblings. Working at the UPLB Student Union Cafeteria, she learned baking, cake decorating, and delivery—and met Nelson Balicao, a baker and occasional driver.',
    monographParagraphs: [
      'In 1971, at twenty years old, Merle Mendoza assumed responsibility for helping support her mother and four younger siblings following her father’s unexpected passing.',
      'Taking work at the University of the Philippines Los Baños (UPLB) Student Union Cafeteria, she learned the full cadence of bakery work—mixing batter, decorating cakes, and making deliveries across campus—where she met Nelson Balicao, a fellow baker and occasional driver.',
    ],
  },
  {
    id: 'irri-1977',
    storyAnchor: 'story-irri-1977',
    index: '02',
    yearTag: '1977',
    watermarkYear: '1977',
    label: '1977 · Marriage, IRRI & Three Cakes a Day',
    shortNavLabel: '1977 · Three Cakes a Day',
    stage: 'merle',
    motionStyle: 'tilt-plate',
    photoIndex: 1,
    statement:
      'Merle and Nelson married in 1977 and raised three children. While Nelson baked full-time at the International Rice Research Institute (IRRI) cafeteria, Merle started baking at home with a modest oven, hand mixer, and pans funded by her father’s mourning benefits—praying for just three cake orders a day so she could stay close to her children.',
    monographParagraphs: [
      'Merle and Nelson married in 1977 and began raising their three children in Los Baños. While Nelson worked full-time as a baker at the International Rice Research Institute (IRRI) cafeteria, Merle turned toward home-based baking so she could remain close to her children.',
      'Using her father’s mourning benefits to acquire a modest oven, a hand mixer, and baking pans, she worked from their family kitchen—hoping and praying for just three cake orders each day to sustain their household.',
    ],
  },
  {
    id: 'heart-1980',
    storyAnchor: 'story-heart-1980',
    index: '03',
    yearTag: '1980',
    watermarkYear: '1980',
    label: '1980 · The Valentine’s Heart-Shaped Breakthrough',
    shortNavLabel: '1980 · Valentine’s Heart',
    stage: 'nelson',
    motionStyle: 'red-box-portal',
    photoIndex: 2,
    statement:
      'On Valentine’s Day 1980, the Association of Secretaries at IRRI placed an order for heart-shaped cakes—igniting word-of-mouth acclaim across UPLB and Los Baños that defined the Mer-Nel’s signature heart cake.',
    monographParagraphs: [
      'A decisive turning point arrived on Valentine’s Day 1980, when the Association of Secretaries at IRRI placed an order for heart-shaped chocolate cakes.',
      'Delivered across offices and homes around IRRI and UPLB, those heart-shaped cakes sparked enduring word-of-mouth recognition throughout Los Baños—establishing the silhouette that generations still recognize immediately inside the red box.',
    ],
  },
  {
    id: 'lopez-1996',
    storyAnchor: 'story-lopez-1996',
    index: '04',
    yearTag: 'January 1996',
    watermarkYear: '1996',
    label: 'January 1996 · Mer-Nel’s Cake House Opens on Lopez Avenue',
    shortNavLabel: '1996 · Lopez Avenue',
    stage: 'nelson',
    motionStyle: 'editorial-parallax',
    photoIndex: 3,
    statement:
      'Combining Merle and Nelson, the founders formally opened Mer-Nel’s Cake House along Lopez Avenue in Los Baños—turning a family kitchen into a hometown landmark known on sight by its rigid red box.',
    monographParagraphs: [
      'In January 1996, after years of steady home-kitchen demand, Merle and Nelson formally opened Mer-Nel’s Cake House along Lopez Avenue in Los Baños, joining the first syllables of Merle and Nelson into a single family name above the door.',
      'What began in a family kitchen became a lasting Los Baños landmark—carried home on birthdays, graduations, and holidays inside its unmistakable rigid red box.',
    ],
  },
  {
    id: 'growth-500',
    storyAnchor: 'story-growth-500',
    index: '05',
    yearTag: '500+ Daily',
    watermarkYear: '500+',
    label: 'Growth & Mer-Nel’s Place · 500+ Cakes Daily',
    shortNavLabel: 'Growth · 500+ Daily',
    stage: 'diptych',
    motionStyle: 'dual-odometer',
    photoIndex: 4,
    statement:
      'From praying for three orders a day, Mer-Nel’s grew to produce over 500 cakes daily, expand across Laguna, open the three-story Mer-Nel’s Place restaurant and events venue in Brgy. Maahas, and employ over 100 staff—giving dignified opportunities to Los Baños locals who could not finish schooling due to financial hardship.',
    monographParagraphs: [
      'From praying for three cake orders a day, Mer-Nel’s grew to bake over 500 cakes daily, expand to additional branches across Laguna, and open the three-story Mer-Nel’s Place restaurant and events venue in Brgy. Maahas, Los Baños.',
      'As the cake house grew to employ over 100 staff, Merle and Nelson prioritized extending dignified work to Los Baños residents who were unable to finish schooling due to financial hardship—turning personal necessity into shared community livelihood.',
    ],
  },
  {
    id: 'living-legacy',
    storyAnchor: 'story-living-legacy',
    index: '06',
    yearTag: 'Living Legacy',
    watermarkYear: '1996',
    label: 'Every Celebration Has a Name · The Living Legacy',
    shortNavLabel: 'Living Legacy',
    stage: 'diptych',
    motionStyle: 'legacy-union',
    photoIndex: null,
    statement:
      'Nearly three decades since 1996, Merle and Nelson’s commitment to family endures in every glossy chocolate cake carried home beneath Mount Makiling.',
    monographParagraphs: [
      'Nearly three decades since opening on Lopez Avenue in 1996, the discipline that carried Merle and Nelson from the UPLB Student Union Cafeteria and IRRI remains unchanged: honest ingredients, unhurried care, and a family-first commitment to Los Baños.',
      'Every celebration has a name—and for families across Los Baños and Laguna, that celebration still arrives inside the red box carried home beneath Mount Makiling.',
    ],
  },
] as const;

export interface FoundersPublishedSource {
  readonly index: string;
  readonly publication: string;
  readonly title: string;
  readonly meta: string;
}

export const FOUNDERS_PUBLISHED_SOURCES: readonly FoundersPublishedSource[] = [
  {
    index: '01',
    publication: 'The Philippine Star',
    title: '“From cakes to riches”',
    meta: 'August 15, 2011',
  },
  {
    index: '02',
    publication: 'Rising Tigers Magazine',
    title: '“Ms. Merle Balicao, MerNel’s” & “Mer-Nel’s Famous Chocolate Cake is Love”',
    meta: 'March 2022',
  },
  {
    index: '03',
    publication: 'Asia Leaders Awards',
    title: '“All about having her cake”',
    meta: 'by Grace Bondad Nicolas',
  },
  {
    index: '04',
    publication: 'HICAPS Marketing Corporation',
    title: '“MerNels Cake House: A Peek Behind Its Success”',
    meta: 'February 7, 2024',
  },
] as const;

export const FOUNDERS_ARCHIVAL_NOTE =
  'All historical details on this page are drawn strictly from published editorial records. Original Concept and Art Direction of G. Studio by Bons. Not (yet) the official Mer-Nel’s website app.';
