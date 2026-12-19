import type { PhotoKey } from "../assets/images";

export interface Variant {
  id: string;
  label: string;
  price: number;
}
export interface Product {
  id: string;
  name: string;
  blurb: string;
  photo: PhotoKey;
  occasions: string[];
  variants: Variant[];
  available: boolean;
}
export interface Branch {
  id: string;
  name: string;
  address: string;
  active: boolean;
  dailyCapacity: number;
  slotCapacity: number;
  note: string;
}
export interface CartLine {
  lineId: string;
  productId: string;
  variantId: string;
  qty: number;
  occasion: string;
  greeting: string;
}
export type OrderStatus = "placed" | "confirmed" | "ready" | "picked-up" | "cancelled";
export interface OrderLine {
  name: string;
  variant: string;
  qty: number;
  unit: number;
  occasion: string;
  greeting: string;
}
export interface Order {
  ref: string;
  createdAt: string;
  lines: OrderLine[];
  total: number;
  branchId: string;
  pickupDate: string;
  pickupTime: string;
  name: string;
  contact: string;
  status: OrderStatus;
  demo: true;
  seeded?: boolean;
}
export interface Inquiry {
  ref: string;
  createdAt: string;
  name: string;
  contact: string;
  message: string;
  orderRef: string;
  status: "new" | "answered" | "closed";
  reply: string;
}
export interface PickupDraft {
  branchId: string;
  date: string;
  time: string;
}
