// Photo assets from Mer-Nel's menu references and the supplied box clip (provenance: docs/ASSET_MANIFEST.md).
// The product names/sizes/prices in the shop are taken from those menu references; entries without a price are inquiry-only.
import heroHeart from "./images/hero-heart-cake.jpg";
import chocBerries from "./images/choc-cake-berries.jpg";
import chocNuts from "./images/choc-cake-nuts.jpg";
import pastelCandles from "./images/blue-pink-candle-cake.jpg";
import landscape from "./places/mount-makiling.webp";

import seqClosed from "./unboxing/seq-01-closed.jpg";
import seqOpening from "./unboxing/seq-02-opening.jpg";
import seqOpenTop from "./unboxing/seq-03-open-top.jpg";
import seqReclosed from "./unboxing/seq-04-reclosed.jpg";
import hiClosed from "./unboxing/hi-closed-white.jpg";
import hiOpen from "./unboxing/hi-open-white.jpg";
import hiMacro from "./unboxing/hi-macro.jpg";

export type PhotoKey =
  | "hero" | "berries" | "nuts" | "pastel" | "landscape"
  | "seqClosed" | "seqOpening" | "seqOpenTop" | "seqReclosed" | "hiClosed" | "hiOpen" | "hiMacro"
  | "yemaRoll" | "heartClassic" | "heartChoco" | "roundYema" | "roundClassic" | "rectangleChoco" | "blitzTorte" | "chocoCaramel" | "blackForest" | "chocoStrawberry" | "lavenderUbe" | "strawberryGateau" | "chocoRhumBalls" | "mochaMucho" | "yemaCreme" | "mangoYema" | "strawberryYema" | "ubeYema" | "pandanYema" | "mochaYema" | "vanillaYema";
export type ProductPhotoKey = "yemaRoll" | "heartClassic" | "heartChoco" | "roundYema" | "roundClassic" | "rectangleChoco" | "blitzTorte" | "chocoCaramel" | "blackForest" | "chocoStrawberry" | "lavenderUbe" | "strawberryGateau" | "chocoRhumBalls" | "mochaMucho" | "yemaCreme" | "mangoYema" | "strawberryYema" | "ubeYema" | "pandanYema" | "mochaYema" | "vanillaYema";

export interface PhotoAsset { src: string; alt: string; width: number; height: number; credit: string; standIn?: string; }

import yemaRollImg from "./products/yema-roll.jpg";
const yemaRoll: PhotoAsset = { src: yemaRollImg, alt: "Mer-Nel's yema roll cake", width: 473, height: 420, credit: "Mer-Nel's menu photograph" };
import heartClassicImg from "./products/three-heart-cakes-original.jpg";
const heartClassic: PhotoAsset = { src: heartClassicImg, alt: "Mer-Nel's three heart cakes original cake", width: 1080, height: 1080, credit: "Mer-Nel's menu photograph" };
import heartChocoImg from "./products/heart-choco-delight.jpg";
const heartChoco: PhotoAsset = { src: heartChocoImg, alt: "Mer-Nel's heart choco delight cake", width: 455, height: 430, credit: "Mer-Nel's menu photograph" };
import roundYemaImg from "./products/round-choco-yema.jpg";
const roundYema: PhotoAsset = { src: roundYemaImg, alt: "Mer-Nel's round choco yema cake", width: 465, height: 450, credit: "Mer-Nel's menu photograph" };
import roundClassicImg from "./products/round-choco-classic.jpg";
const roundClassic: PhotoAsset = { src: roundClassicImg, alt: "Mer-Nel's round choco classic cake", width: 610, height: 455, credit: "Mer-Nel's menu photograph" };
import rectangleChocoImg from "./products/rectangle-choco-classic.jpg";
const rectangleChoco: PhotoAsset = { src: rectangleChocoImg, alt: "Mer-Nel's Rectangle Choco Classic cake with the 9 by 13 size marking", width: 350, height: 255, credit: "Mer-Nel's menu photograph" };
import blitzTorteImg from "./products/blitz-torte.jpg";
const blitzTorte: PhotoAsset = { src: blitzTorteImg, alt: "Mer-Nel's blitz torte cake", width: 250, height: 260, credit: "Mer-Nel's menu photograph" };
import chocoCaramelImg from "./products/choco-caramel.jpg";
const chocoCaramel: PhotoAsset = { src: chocoCaramelImg, alt: "Mer-Nel's choco caramel cake", width: 255, height: 250, credit: "Mer-Nel's menu photograph" };
import blackForestImg from "./products/black-forest.jpg";
const blackForest: PhotoAsset = { src: blackForestImg, alt: "Mer-Nel's black forest cake", width: 264, height: 185, credit: "Mer-Nel's menu photograph" };
import chocoStrawberryImg from "./products/choco-strawberry-cream.jpg";
const chocoStrawberry: PhotoAsset = { src: chocoStrawberryImg, alt: "Mer-Nel's choco strawberry cream cake", width: 245, height: 260, credit: "Mer-Nel's menu photograph" };
import lavenderUbeImg from "./products/lavender-ube.jpg";
const lavenderUbe: PhotoAsset = { src: lavenderUbeImg, alt: "Mer-Nel's lavender ube cake", width: 248, height: 235, credit: "Mer-Nel's menu photograph" };
import strawberryGateauImg from "./products/strawberry-gateau.jpg";
const strawberryGateau: PhotoAsset = { src: strawberryGateauImg, alt: "Mer-Nel's strawberry gateau cake", width: 249, height: 240, credit: "Mer-Nel's menu photograph" };
import chocoRhumBallsImg from "./products/choco-rhum-balls.jpg";
const chocoRhumBalls: PhotoAsset = { src: chocoRhumBallsImg, alt: "Mer-Nel's choco rhum balls cake", width: 483, height: 405, credit: "Mer-Nel's menu photograph" };
import mochaMuchoImg from "./products/mocha-mucho.jpg";
const mochaMucho: PhotoAsset = { src: mochaMuchoImg, alt: "Mer-Nel's mocha mucho cake", width: 510, height: 585, credit: "Mer-Nel's menu photograph" };
import yemaCremeImg from "./products/yema-creme.jpg";
const yemaCreme: PhotoAsset = { src: yemaCremeImg, alt: "Mer-Nel's yema creme cake", width: 525, height: 415, credit: "Mer-Nel's menu photograph" };
import mangoYemaImg from "./products/mango-yema.jpg";
const mangoYema: PhotoAsset = { src: mangoYemaImg, alt: "Mer-Nel's mango yema cake", width: 425, height: 240, credit: "Mer-Nel's menu photograph" };
import strawberryYemaImg from "./products/strawberry-yema.jpg";
const strawberryYema: PhotoAsset = { src: strawberryYemaImg, alt: "Mer-Nel's strawberry yema cake", width: 375, height: 280, credit: "Mer-Nel's menu photograph" };
import ubeYemaImg from "./products/ube-yema.jpg";
const ubeYema: PhotoAsset = { src: ubeYemaImg, alt: "Mer-Nel's ube yema cake", width: 388, height: 295, credit: "Mer-Nel's menu photograph" };
import pandanYemaImg from "./products/pandan-yema.jpg";
const pandanYema: PhotoAsset = { src: pandanYemaImg, alt: "Mer-Nel's pandan yema cake", width: 420, height: 315, credit: "Mer-Nel's menu photograph" };
import mochaYemaImg from "./products/mocha-yema.jpg";
const mochaYema: PhotoAsset = { src: mochaYemaImg, alt: "Mer-Nel's mocha yema cake", width: 370, height: 240, credit: "Mer-Nel's menu photograph" };
import vanillaYemaImg from "./products/vanilla-yema.jpg";
const vanillaYema: PhotoAsset = { src: vanillaYemaImg, alt: "Mer-Nel's vanilla yema cake", width: 450, height: 225, credit: "Mer-Nel's menu photograph" };

export const photos: Record<PhotoKey, PhotoAsset> = {
  seqClosed: { src: seqClosed, alt: "Closed Mer-Nel's red cake box on a deep red background", width: 367, height: 512, credit: "Mer-Nel's" },
  seqOpening: { src: seqOpening, alt: "Red box with front and side flaps opened, heart chocolate cake visible inside", width: 367, height: 512, credit: "Mer-Nel's" },
  seqOpenTop: { src: seqOpenTop, alt: "Top-down view inside the open Mer-Nel's box showing the heart cake", width: 367, height: 512, credit: "Mer-Nel's" },
  seqReclosed: { src: seqReclosed, alt: "Mer-Nel's box closed again, top-down view on red background", width: 367, height: 512, credit: "Mer-Nel's" },
  hiClosed: { src: hiClosed, alt: "Mer-Nel's closed red box on a white seamless background", width: 1856, height: 2304, credit: "Mer-Nel's" },
  hiOpen: { src: hiOpen, alt: "Open red box holding the heart-shaped chocolate cake", width: 1856, height: 2304, credit: "Mer-Nel's" },
  hiMacro: { src: hiMacro, alt: "Close-up of the chocolate glaze and piped roses on the heart cake", width: 1856, height: 2304, credit: "Mer-Nel's" },
  hero: { src: heroHeart, alt: "Mer-Nel's heart chocolate cake", width: 455, height: 430, credit: "Mer-Nel's menu photograph" },
  berries: { src: chocBerries, alt: "Mer-Nel's chocolate strawberry cream cake", width: 245, height: 260, credit: "Mer-Nel's menu photograph" },
  nuts: { src: chocNuts, alt: "Mer-Nel's chocolate cake", width: 255, height: 250, credit: "Mer-Nel's menu photograph" },
  pastel: { src: pastelCandles, alt: "Mer-Nel's lavender ube cake", width: 248, height: 235, credit: "Mer-Nel's menu photograph" },
  landscape: { src: landscape, alt: "Mount Makiling rising over the Los Baños landscape under a cloudy sky", width: 1080, height: 1010, credit: "Landscape photograph" },
  yemaRoll: yemaRoll,
  heartClassic: heartClassic,
  heartChoco: heartChoco,
  roundYema: roundYema,
  roundClassic: roundClassic,
  rectangleChoco: rectangleChoco,
  blitzTorte: blitzTorte,
  chocoCaramel: chocoCaramel,
  blackForest: blackForest,
  chocoStrawberry: chocoStrawberry,
  lavenderUbe: lavenderUbe,
  strawberryGateau: strawberryGateau,
  chocoRhumBalls: chocoRhumBalls,
  mochaMucho: mochaMucho,
  yemaCreme: yemaCreme,
  mangoYema: mangoYema,
  strawberryYema: strawberryYema,
  ubeYema: ubeYema,
  pandanYema: pandanYema,
  mochaYema: mochaYema,
  vanillaYema: vanillaYema,
};

// ── New in the G. Studio rebuild ─────────────────────────────────────────────────────────────
import reelWebm from "./reel/mernels-red-box-transparent.webm";
import reelClosed from "./reel/box-closed.webp";
import reelOpen from "./reel/box-open.webp";
import wordmarkImg from "./brand/mernels-wordmark.webp";
import losBanosPlate from "./places/los-banos-home-of-mernels.jpg";
import elevationMap from "./places/makiling-forest-reserve-elevation-map.webp";

const frameModules = import.meta.glob("./reel/frames/f*.webp", { eager: true, import: "default" }) as Record<string, string>;
/** Fallback frame sequence (0 to 4.90 s of the clip, every 2nd frame) for browsers without VP9 alpha. */
export const reelFrames: string[] = Object.keys(frameModules).sort().map((k) => frameModules[k]);

export const reelAsset = {
  webm: reelWebm,
  closed: reelClosed,
  open: reelOpen,
  width: 640,
  height: 852,
  openTime: 4.9,
  alt: "Mer-Nel's red cake box opening to reveal a heart-shaped chocolate cake",
};
export const wordmark = { src: wordmarkImg, width: 720, height: 403, alt: "Mer-Nel's" };
export const placeAssets = {
  makiling: { src: landscape, width: 1080, height: 1010, alt: "Mount Makiling rising out of morning mist above the Los Baños landscape" },
  plate: { src: losBanosPlate, width: 2576, height: 1446, alt: "Aerial view of the Los Baños shoreline on Laguna de Bay with the title Los Baños, Home of Mer-Nel's Cake House" },
  elevation: { src: elevationMap, width: 1024, height: 768, alt: "Elevation map of the Mt. Makiling Forest Reserve showing contours, streams and the reserve boundary" },
};
