// Shared catalog seed: used by the browser demo and by the server seed (db/seed.ts).
import type { Branch, Product } from "../lib/types";

export const OCCASIONS = ["Birthday", "Graduation", "Family gathering", "Gift", "Pasalubong"];
export const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
export const GREETING_MAX = 40;

export const SEED_PRODUCTS: Product[] = [
  {
    id: "yema-roll",
    name: "Yema Roll",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "yemaRoll",
    occasions: ["Pasalubong", "Gift"],
    variants: [
      { id: "full", label: "Full roll with Yema Filling", price: 650 },
      { id: "half", label: "Half roll with Yema Filling", price: 440 }
    ],
    available: true,
  },
  {
    id: "heart-classic",
    name: "Heart Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "heartClassic",
    occasions: ["Birthday", "Gift"],
    variants: [
      { id: "small", label: "Small Heart Classic, 4 inch", price: 410 },
      { id: "medium", label: "Medium Heart Classic, 6 inch", price: 490 }
    ],
    available: true,
  },
  {
    id: "heart-choco-delight",
    name: "Heart Choco Delight",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "heartChoco",
    occasions: ["Birthday", "Gift", "Family gathering"],
    variants: [
      { id: "8in", label: "Heart Choco Delight, 8 inch", price: 760 }
    ],
    available: true,
  },
  {
    id: "round-choco-yema",
    name: "Round Choco with Yema",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "roundYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "8in", label: "Round Choco with Yema, 8 inch", price: 780 }
    ],
    available: true,
  },
  {
    id: "round-choco-classic",
    name: "Round Choco Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "roundClassic",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "8in", label: "Round Choco Classic, 8 inch", price: 630 }
    ],
    available: true,
  },
  {
    id: "rectangle-choco-classic",
    name: "Rectangle Choco Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "rectangleChoco",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "9x13", label: "Rectangle Choco Classic, 9 x 13 inch", price: 1100 }
    ],
    available: true,
  },
  {
    id: "blitz-torte",
    name: "Blitz Torte",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "blitzTorte",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "choco-caramel",
    name: "Choco Caramel",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoCaramel",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "black-forest",
    name: "Black Forest",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "blackForest",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "choco-strawberry-cream",
    name: "Choco Strawberry Cream",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoStrawberry",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "lavender-ube",
    name: "Lavender Ube",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "lavenderUbe",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "strawberry-gateau",
    name: "Strawberry Gateau",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "strawberryGateau",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "choco-rhum-balls",
    name: "Choco Rhum Balls",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoRhumBalls",
    occasions: ["Gift", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mocha-mucho",
    name: "Mocha Mucho",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mochaMucho",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "yema-creme",
    name: "Yema Creme",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "yemaCreme",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mango-yema",
    name: "Mango Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mangoYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "strawberry-yema",
    name: "Strawberry Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "strawberryYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "ube-yema",
    name: "Ube Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "ubeYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "pandan-yema",
    name: "Pandan Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "pandanYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mocha-yema",
    name: "Mocha Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mochaYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "vanilla-yema",
    name: "Vanilla Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "vanillaYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
];

export const SEED_BRANCHES: Branch[] = [
  {
    id: "los-banos",
    name: "Los Baños",
    address: "The Grove Ave., Los Baños, Laguna (founding address per HICAPS, to be confirmed)",
    active: true,
    dailyCapacity: 12,
    slotCapacity: 3,
    note: "Demo capacity. Not a real production limit.",
  },
  {
    id: "canlubang",
    name: "iMall Canlubang",
    address: "Listed on foodpanda, address to be confirmed",
    active: true,
    dailyCapacity: 8,
    slotCapacity: 2,
    note: "Demo capacity. Not a real production limit.",
  },
  {
    id: "lipa",
    name: "Lipa",
    address: "Listed on foodpanda, address to be confirmed",
    active: false,
    dailyCapacity: 8,
    slotCapacity: 2,
    note: "Switched off in the demo until the branch is confirmed.",
  },
];

